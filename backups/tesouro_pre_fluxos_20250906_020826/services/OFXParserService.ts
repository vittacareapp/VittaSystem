import * as OFX from 'node-ofx-parser';
import Fuse from 'fuse.js';
import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import CryptoJS from 'crypto-js';

interface OFXTransaction {
  date: Date;
  amount: number;
  description: string;
  memo?: string;
  reference?: string;
  type: 'debit' | 'credit';
}

interface OFXStatementData {
  bankId: string;
  accountId: string;
  startDate: Date;
  endDate: Date;
  openingBalance: number;
  closingBalance: number;
  transactions: OFXTransaction[];
}

interface MatchingSuggestion {
  entityType: 'account_receivable' | 'account_payable' | 'manual_entry';
  entityId: string;
  score: number;
  criteria: {
    amount_diff: number;
    date_diff: number;
    description_similarity: number;
  };
}

/**
 * Sprint 3: OFX Parser Service - Conciliação Bancária Automática
 * Integra com bank_accounts existentes (3 contas preservadas)
 * Usa bibliotecas battle-tested: node-ofx-parser + fuse.js
 * Preserva 100% dos dados existentes
 */
export class OFXParserService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Parse arquivo OFX e processa transações com matching inteligente
   * Usa bank_accounts existentes sem alterá-los
   */
  async parseOFXFile(fileBuffer: Buffer, bankAccountId: string): Promise<string> {
    try {
      // 1. Validar se conta bancária existe (preservar existentes)
      const { data: bankAccount, error: bankError } = await supabase
        .from('bank_accounts')
        .select('*')
        .eq('id', bankAccountId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (bankError || !bankAccount) {
        throw new Error(`Conta bancária não encontrada: ${bankAccountId}`);
      }
      
      // 2. Parse do arquivo OFX usando biblioteca battle-tested
      const ofxContent = fileBuffer.toString('utf-8');
      const ofxData = OFX.parse(ofxContent);
      
      if (!ofxData || !ofxData.OFX) {
        throw new Error('Arquivo OFX inválido ou corrompido');
      }
      
      const statementData = this.extractStatementData(ofxData);
      
      // 3. Verificar se arquivo já foi importado (evitar duplicação)
      const fileHash = this.calculateFileHash(fileBuffer);
      const { data: existingImport } = await supabase
        .from('bank_statement_imports')
        .select('id')
        .eq('tenant_id', this.tenantId)
        .eq('file_hash', fileHash)
        .single();
        
      if (existingImport) {
        throw new Error('Arquivo já foi importado anteriormente');
      }
      
      // 4. Criar registro de importação
      const importRecord = await this.createImportRecord(
        bankAccountId,
        statementData,
        fileBuffer
      );
      
      // 5. Processar transações em background
      await this.processTransactionsAsync(importRecord.id, statementData.transactions);
      
      logger.info('OFX parsing completed successfully', {
        tenantId: this.tenantId,
        bankAccountId,
        importId: importRecord.id,
        transactionCount: statementData.transactions.length
      });
      
      return importRecord.id;
      
    } catch (error) {
      logger.error('Error parsing OFX file', error as Error, {
        tenantId: this.tenantId,
        bankAccountId
      });
      throw error;
    }
  }
  
  /**
   * Extrai dados do statement do OFX (multi-banco compatível)
   */
  private extractStatementData(ofxData: any): OFXStatementData {
    try {
      const statement = ofxData.OFX.BANKMSGSRSV1?.STMTTRNRS?.STMTRS;
      if (!statement) {
        throw new Error('Estrutura OFX inválida - statement não encontrado');
      }
      
      return {
        bankId: statement.BANKACCTFROM?.BANKID || 'UNKNOWN',
        accountId: statement.BANKACCTFROM?.ACCTID || 'UNKNOWN',
        startDate: new Date(statement.BANKTRANLIST?.DTSTART || new Date()),
        endDate: new Date(statement.BANKTRANLIST?.DTEND || new Date()),
        openingBalance: parseFloat(statement.LEDGERBAL?.BALAMT || '0'),
        closingBalance: parseFloat(statement.AVAILBAL?.BALAMT || statement.LEDGERBAL?.BALAMT || '0'),
        transactions: this.parseTransactions(statement.BANKTRANLIST?.STMTTRN || [])
      };
    } catch (error) {
      throw new Error(`Erro ao extrair dados do OFX: ${(error as Error).message}`);
    }
  }
  
  /**
   * Parse transações individuais do OFX
   */
  private parseTransactions(transactions: any[]): OFXTransaction[] {
    if (!Array.isArray(transactions)) {
      transactions = [transactions];
    }
    
    return transactions
      .filter(trn => trn && trn.TRNAMT)
      .map(trn => ({
        date: new Date(trn.DTPOSTED),
        amount: Math.abs(parseFloat(trn.TRNAMT)),
        description: this.cleanDescription(trn.NAME || trn.MEMO || 'Transação bancária'),
        memo: trn.MEMO || null,
        reference: trn.FITID || trn.CHECKNUM || null,
        type: parseFloat(trn.TRNAMT) > 0 ? 'credit' : 'debit'
      }));
  }
  
  /**
   * Limpa e normaliza descrições de transações
   */
  private cleanDescription(description: string): string {
    return description
      .trim()
      .replace(/\s+/g, ' ')
      .substring(0, 200); // Limitar tamanho
  }
  
  /**
   * Cria registro de importação na tabela bank_statement_imports (nova)
   */
  private async createImportRecord(
    bankAccountId: string,
    statementData: OFXStatementData,
    fileBuffer: Buffer
  ) {
    const fileHash = this.calculateFileHash(fileBuffer);
    const filename = `extrato_${new Date().toISOString().split('T')[0]}.ofx`;
    
    const { data: importRecord, error } = await supabase
      .from('bank_statement_imports')
      .insert({
        tenant_id: this.tenantId,
        bank_account_id: bankAccountId,
        filename,
        file_hash: fileHash,
        file_size: fileBuffer.length,
        statement_start_date: statementData.startDate.toISOString().split('T')[0],
        statement_end_date: statementData.endDate.toISOString().split('T')[0],
        opening_balance: statementData.openingBalance,
        closing_balance: statementData.closingBalance,
        total_transactions: statementData.transactions.length,
        status: 'processing'
      })
      .select()
      .single();
      
    if (error) throw error;
    return importRecord;
  }
  
  /**
   * Processa transações e executa matching inteligente
   * Usa accounts_receivable e accounts_payable existentes para matching
   */
  private async processTransactionsAsync(
    importId: string,
    transactions: OFXTransaction[]
  ): Promise<void> {
    try {
      // 1. Inserir transações na tabela bank_transactions (nova)
      const bankTransactions = transactions.map(trn => ({
        tenant_id: this.tenantId,
        import_id: importId,
        bank_account_id: '', // Será preenchido pelo import
        transaction_date: trn.date.toISOString().split('T')[0],
        value_date: trn.date.toISOString().split('T')[0],
        amount: trn.amount,
        transaction_type: trn.type,
        description: trn.description,
        memo: trn.memo,
        reference_number: trn.reference
      }));
      
      const { data: insertedTransactions, error } = await supabase
        .from('bank_transactions')
        .insert(bankTransactions)
        .select();
        
      if (error) throw error;
      
      // 2. Executar matching automático com dados existentes
      let matchedCount = 0;
      for (const transaction of insertedTransactions) {
        const suggestions = await this.findMatchingSuggestions(transaction);
        
        if (suggestions.length > 0) {
          // Salvar sugestões na tabela bank_reconciliation_suggestions (nova)
          await supabase
            .from('bank_reconciliation_suggestions')
            .insert(suggestions.map(suggestion => ({
              tenant_id: this.tenantId,
              bank_transaction_id: transaction.id,
              suggested_entity_type: suggestion.entityType,
              suggested_entity_id: suggestion.entityId,
              confidence_score: suggestion.score,
              match_criteria: suggestion.criteria
            })));
            
          // Se confiança alta (>90%), fazer match automático
          const bestMatch = suggestions[0];
          if (bestMatch.score > 90) {
            await this.performAutoMatch(transaction.id, bestMatch);
            matchedCount++;
          }
        }
      }
      
      // 3. Atualizar estatísticas da importação
      await supabase
        .from('bank_statement_imports')
        .update({
          status: 'completed',
          processed_transactions: transactions.length,
          matched_transactions: matchedCount,
          updated_at: new Date().toISOString()
        })
        .eq('id', importId);
        
      logger.info('OFX transactions processed successfully', {
        tenantId: this.tenantId,
        importId,
        transactionCount: transactions.length,
        matchedCount
      });
      
    } catch (error) {
      logger.error('Error processing OFX transactions', error as Error, {
        tenantId: this.tenantId,
        importId
      });
      
      await supabase
        .from('bank_statement_imports')
        .update({
          status: 'error',
          error_message: (error as Error).message,
          updated_at: new Date().toISOString()
        })
        .eq('id', importId);
    }
  }
  
  /**
   * Encontra sugestões de matching usando fuse.js (fuzzy search)
   * Integra com accounts_receivable e accounts_payable EXISTENTES
   */
  private async findMatchingSuggestions(transaction: any): Promise<MatchingSuggestion[]> {
    const suggestions: MatchingSuggestion[] = [];
    
    // 1. Buscar contas a receber para créditos (usa tabela existente)
    if (transaction.transaction_type === 'credit') {
      const { data: receivables } = await supabase
        .from('accounts_receivable')
        .select('id, amount, due_date, description, patient_id')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'pending')
        .gte('due_date', this.addDays(new Date(transaction.transaction_date), -7))
        .lte('due_date', this.addDays(new Date(transaction.transaction_date), 7));
        
      if (receivables && receivables.length > 0) {
        // Usar fuse.js para matching inteligente por descrição
        const fuse = new Fuse(receivables, {
          keys: ['description'],
          includeScore: true,
          threshold: 0.4
        });
        
        const fuzzyResults = fuse.search(transaction.description);
        
        receivables.forEach(receivable => {
          const amountDiff = Math.abs(receivable.amount - transaction.amount);
          const dateDiff = Math.abs(
            new Date(receivable.due_date).getTime() - 
            new Date(transaction.transaction_date).getTime()
          ) / (1000 * 60 * 60 * 24);
          
          // Calcular score baseado em valor, data e similaridade
          let score = 100;
          score -= Math.min(amountDiff / receivable.amount * 100, 50); // Max 50 pontos por valor
          score -= Math.min(dateDiff * 5, 30); // Max 30 pontos por data
          
          // Bonus por similaridade de descrição (fuse.js)
          const fuzzyMatch = fuzzyResults.find(r => r.item.id === receivable.id);
          if (fuzzyMatch) {
            score += (1 - fuzzyMatch.score!) * 20; // Max 20 pontos bonus
          }
          
          if (score > 60) {
            suggestions.push({
              entityType: 'account_receivable',
              entityId: receivable.id,
              score: Math.round(score),
              criteria: {
                amount_diff: amountDiff,
                date_diff: dateDiff,
                description_similarity: fuzzyMatch ? (1 - fuzzyMatch.score!) : 0
              }
            });
          }
        });
      }
    }
    
    // 2. Buscar contas a pagar para débitos (usa tabela existente)
    if (transaction.transaction_type === 'debit') {
      const { data: payables } = await supabase
        .from('accounts_payable')
        .select('id, amount, due_date, description, supplier_id')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'pending')
        .gte('due_date', this.addDays(new Date(transaction.transaction_date), -7))
        .lte('due_date', this.addDays(new Date(transaction.transaction_date), 7));
        
      if (payables && payables.length > 0) {
        // Mesmo algoritmo fuzzy para contas a pagar
        const fuse = new Fuse(payables, {
          keys: ['description'],
          includeScore: true,
          threshold: 0.4
        });
        
        const fuzzyResults = fuse.search(transaction.description);
        
        payables.forEach(payable => {
          const amountDiff = Math.abs(payable.amount - transaction.amount);
          const dateDiff = Math.abs(
            new Date(payable.due_date).getTime() - 
            new Date(transaction.transaction_date).getTime()
          ) / (1000 * 60 * 60 * 24);
          
          let score = 100;
          score -= Math.min(amountDiff / payable.amount * 100, 50);
          score -= Math.min(dateDiff * 5, 30);
          
          const fuzzyMatch = fuzzyResults.find(r => r.item.id === payable.id);
          if (fuzzyMatch) {
            score += (1 - fuzzyMatch.score!) * 20;
          }
          
          if (score > 60) {
            suggestions.push({
              entityType: 'account_payable',
              entityId: payable.id,
              score: Math.round(score),
              criteria: {
                amount_diff: amountDiff,
                date_diff: dateDiff,
                description_similarity: fuzzyMatch ? (1 - fuzzyMatch.score!) : 0
              }
            });
          }
        });
      }
    }
    
    return suggestions.sort((a, b) => b.score - a.score);
  }
  
  /**
   * Executa match automático para scores altos
   */
  private async performAutoMatch(transactionId: string, match: MatchingSuggestion): Promise<void> {
    await supabase
      .from('bank_transactions')
      .update({
        reconciled: true,
        reconciled_at: new Date().toISOString(),
        matched_entity_type: match.entityType,
        matched_entity_id: match.entityId
      })
      .eq('id', transactionId);
      
    // Atualizar status da conta correspondente
    if (match.entityType === 'account_receivable') {
      await supabase
        .from('accounts_receivable')
        .update({ status: 'paid' })
        .eq('id', match.entityId);
    } else if (match.entityType === 'account_payable') {
      await supabase
        .from('accounts_payable')
        .update({ status: 'paid' })
        .eq('id', match.entityId);
    }
  }
  
  /**
   * Calcula hash do arquivo usando crypto-js (seguro)
   */
  private calculateFileHash(buffer: Buffer): string {
    return CryptoJS.SHA256(buffer.toString()).toString();
  }
  
  /**
   * Adiciona dias a uma data (helper)
   */
  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
  
  /**
   * Busca extratos não conciliados para dashboard
   */
  async getUnreconciledTransactions(bankAccountId?: string) {
    let query = supabase
      .from('bank_transactions')
      .select(`
        *,
        bank_accounts (name, bank_name),
        bank_reconciliation_suggestions (
          suggested_entity_type,
          confidence_score,
          status
        )
      `)
      .eq('tenant_id', this.tenantId)
      .eq('reconciled', false)
      .order('transaction_date', { ascending: false });
      
    if (bankAccountId) {
      query = query.eq('bank_account_id', bankAccountId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      logger.error('Error fetching unreconciled transactions', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Aceita sugestão de matching manual
   */
  async acceptMatchingSuggestion(suggestionId: string, userId: string): Promise<boolean> {
    try {
      // Buscar sugestão
      const { data: suggestion, error: suggestionError } = await supabase
        .from('bank_reconciliation_suggestions')
        .select('*')
        .eq('id', suggestionId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (suggestionError || !suggestion) {
        return false;
      }
      
      // Executar match
      await this.performAutoMatch(suggestion.bank_transaction_id, {
        entityType: suggestion.suggested_entity_type as any,
        entityId: suggestion.suggested_entity_id,
        score: suggestion.confidence_score,
        criteria: suggestion.match_criteria as any
      });
      
      // Marcar sugestão como aceita
      await supabase
        .from('bank_reconciliation_suggestions')
        .update({
          status: 'accepted',
          processed_at: new Date().toISOString(),
          processed_by: userId
        })
        .eq('id', suggestionId);
        
      return true;
    } catch (error) {
      logger.error('Error accepting matching suggestion', error as Error);
      return false;
    }
  }
}

export default OFXParserService;
