import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { evaluate } from 'expr-eval';

interface AccountingRule {
  id: string;
  trigger_event: string;
  event_conditions: any;
  rule_name: string;
  rule_description?: string;
  journal_entries: JournalEntryTemplate[];
  active: boolean;
  priority: number;
}

interface JournalEntryTemplate {
  type: 'debit' | 'credit';
  account_code: string;
  formula: string; // Ex: "amount", "amount * 0.05", "amount / installments"
  description?: string;
  cost_center_code?: string;
}

interface AccountingEvent {
  sourceType: string;
  sourceId: string;
  userId: string;
  amount: number;
  description: string;
  date?: string;
  [key: string]: any; // Dados adicionais do evento
}

interface ChartAccount {
  id: string;
  code: string;
  name: string;
  type: string;
  nature: string;
  normal_balance: 'debit' | 'credit';
}

interface CostCenter {
  id: string;
  code: string;
  name: string;
}

/**
 * Sprint 4: Accounting Engine Service - Motor Contábil Automático
 * Usa chart_of_accounts existente (147 contas) + cost_centers existente (20)
 * Usa accounting_entries existente + novas accounting_entry_lines
 * Fórmulas seguras com expr-eval (sem eval() perigoso)
 */
export class AccountingEngineService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Processa evento contábil usando regras De-Para
   * Usa accounting_entries EXISTENTE como destino
   */
  async processEvent(eventType: string, eventData: AccountingEvent): Promise<void> {
    try {
      // 1. Buscar regras aplicáveis
      const rules = await this.getApplicableRules(eventType, eventData);
      
      if (rules.length === 0) {
        logger.info('No accounting rules found for event', {
          tenantId: this.tenantId,
          eventType
        });
        return;
      }
      
      // 2. Executar cada regra
      for (const rule of rules) {
        await this.executeRule(rule, eventData);
      }
      
      logger.info('Accounting events processed successfully', {
        tenantId: this.tenantId,
        eventType,
        rulesProcessed: rules.length
      });
      
    } catch (error) {
      logger.error('Error processing accounting event', error as Error, {
        tenantId: this.tenantId,
        eventType,
        eventData
      });
      throw error;
    }
  }
  
  /**
   * Busca regras aplicáveis para o evento
   */
  private async getApplicableRules(eventType: string, eventData: AccountingEvent): Promise<AccountingRule[]> {
    const { data: rules, error } = await supabase
      .from('accounting_rules')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('trigger_event', eventType)
      .eq('active', true)
      .order('priority', { ascending: false });
      
    if (error) {
      logger.error('Error fetching accounting rules', error);
      return [];
    }
    
    if (!rules) return [];
    
    // Filtrar regras por condições específicas
    return rules.filter(rule => this.evaluateConditions(rule.event_conditions, eventData));
  }
  
  /**
   * Avalia condições específicas da regra
   */
  private evaluateConditions(conditions: any, eventData: AccountingEvent): boolean {
    if (!conditions || Object.keys(conditions).length === 0) return true;
    
    // Implementar avaliação de condições específicas
    for (const [field, condition] of Object.entries(conditions)) {
      const value = eventData[field];
      
      if (typeof condition === 'string' || typeof condition === 'number') {
        if (value !== condition) return false;
      } else if (typeof condition === 'object') {
        for (const [operator, conditionValue] of Object.entries(condition as any)) {
          switch (operator) {
            case '>=':
              if (!(value >= conditionValue)) return false;
              break;
            case '<=':
              if (!(value <= conditionValue)) return false;
              break;
            case 'in':
              if (!Array.isArray(conditionValue) || !conditionValue.includes(value)) return false;
              break;
            default:
              logger.warn('Unknown condition operator', { operator });
          }
        }
      }
    }
    
    return true;
  }
  
  /**
   * Executa regra contábil criando lançamento balanceado
   * Usa accounting_entries EXISTENTE + nova accounting_entry_lines
   */
  private async executeRule(rule: AccountingRule, eventData: AccountingEvent): Promise<void> {
    try {
      // 1. Gerar número do lançamento sequencial
      const entryNumber = await this.generateEntryNumber();
      
      // 2. Criar cabeçalho do lançamento (usa accounting_entries EXISTENTE)
      const { data: entry, error: entryError } = await supabase
        .from('accounting_entries')
        .insert({
          tenant_id: this.tenantId,
          entry_number: entryNumber,
          entry_date: eventData.date || new Date().toISOString().split('T')[0],
          description: this.buildDescription(rule, eventData),
          entry_type: 'AUTOMATICO',
          source_type: eventData.sourceType,
          source_reference_type: eventData.sourceType,
          source_reference_id: eventData.sourceId,
          generated_by_rule_id: rule.id,
          status: 'RASCUNHO',
          created_by: eventData.userId,
          total_debit: 0, // Será calculado
          total_credit: 0 // Será calculado
        })
        .select()
        .single();
        
      if (entryError || !entry) {
        throw new Error(`Failed to create accounting entry: ${entryError?.message}`);
      }
      
      // 3. Criar linhas do lançamento (nova tabela accounting_entry_lines)
      let totalDebit = 0;
      let totalCredit = 0;
      let lineNumber = 1;
      
      for (const template of rule.journal_entries) {
        // Avaliar fórmula usando expr-eval (SEGURO)
        const amount = this.evaluateFormula(template.formula, eventData);
        
        // Buscar conta contábil (usa chart_of_accounts EXISTENTE)
        const account = await this.getAccountByCode(template.account_code);
        
        // Buscar centro de custo (usa cost_centers EXISTENTE)
        const costCenter = template.cost_center_code 
          ? await this.getCostCenterByCode(template.cost_center_code)
          : null;
        
        const debitAmount = template.type === 'debit' ? amount : 0;
        const creditAmount = template.type === 'credit' ? amount : 0;
        
        // Inserir linha do lançamento
        await supabase
          .from('accounting_entry_lines')
          .insert({
            tenant_id: this.tenantId,
            accounting_entry_id: entry.id,
            line_number: lineNumber++,
            account_id: account.id,
            cost_center_id: costCenter?.id,
            debit_amount: debitAmount,
            credit_amount: creditAmount,
            line_description: template.description || account.name
          });
          
        totalDebit += debitAmount;
        totalCredit += creditAmount;
      }
      
      // 4. Validar balanceamento (partidas dobradas)
      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new Error(`Unbalanced entry: Debit ${totalDebit}, Credit ${totalCredit}`);
      }
      
      // 5. Atualizar totais e confirmar lançamento
      await supabase
        .from('accounting_entries')
        .update({
          total_debit: totalDebit,
          total_credit: totalCredit,
          status: 'CONFIRMADO',
          posted_at: new Date().toISOString(),
          posted_by: eventData.userId
        })
        .eq('id', entry.id);
        
      // 6. Atualizar saldos das contas (account_balances nova)
      await this.updateAccountBalances(entry.id);
      
      logger.info('Accounting rule executed successfully', {
        tenantId: this.tenantId,
        ruleId: rule.id,
        entryId: entry.id,
        entryNumber,
        totalDebit,
        totalCredit
      });
      
    } catch (error) {
      logger.error('Error executing accounting rule', error as Error, {
        tenantId: this.tenantId,
        ruleId: rule.id
      });
      throw error;
    }
  }
  
  /**
   * Avalia fórmula usando expr-eval (SEGURO - sem eval() perigoso)
   */
  private evaluateFormula(formula: string, eventData: AccountingEvent): number {
    try {
      // Casos simples primeiro
      if (formula === 'amount') {
        return parseFloat(eventData.amount.toString()) || 0;
      }
      
      // Substituir variáveis pelos valores reais
      let expression = formula;
      for (const [key, value] of Object.entries(eventData)) {
        if (typeof value === 'number') {
          expression = expression.replace(new RegExp(`\\b${key}\\b`, 'g'), value.toString());
        }
      }
      
      // Usar expr-eval (SEGURO) em vez de eval()
      const parser = evaluate(expression);
      const result = typeof parser === 'function' ? parser({}) : parser;
      
      return parseFloat(result.toString()) || 0;
      
    } catch (error) {
      logger.error('Error evaluating formula', error as Error, { 
        formula, 
        eventData,
        tenantId: this.tenantId 
      });
      return 0;
    }
  }
  
  /**
   * Constrói descrição do lançamento
   */
  private buildDescription(rule: AccountingRule, eventData: AccountingEvent): string {
    const templates = {
      payment_received: `Recebimento - ${eventData.description}`,
      payment_made: `Pagamento - ${eventData.description}`,
      nfse_issued: `Emissão NFS-e - ${eventData.description}`,
      nfe_imported: `Compra NFe - ${eventData.description}`
    };
    
    const template = templates[rule.trigger_event as keyof typeof templates];
    return template || `${rule.rule_name} - ${eventData.description}`;
  }
  
  /**
   * Busca conta contábil por código (usa chart_of_accounts EXISTENTE)
   */
  private async getAccountByCode(accountCode: string): Promise<ChartAccount> {
    const { data: account, error } = await supabase
      .from('chart_of_accounts')
      .select('id, code, name, type, nature')
      .eq('tenant_id', this.tenantId)
      .eq('code', accountCode)
      .eq('active', true)
      .single();
      
    if (error || !account) {
      throw new Error(`Account not found: ${accountCode}`);
    }
    
    return {
      id: account.id,
      code: account.code,
      name: account.name,
      type: account.type,
      nature: account.nature,
      normal_balance: account.nature === 'DEBITO' ? 'debit' : 'credit'
    };
  }
  
  /**
   * Busca centro de custo por código (usa cost_centers EXISTENTE)
   */
  private async getCostCenterByCode(costCenterCode: string): Promise<CostCenter | null> {
    const { data: costCenter, error } = await supabase
      .from('cost_centers')
      .select('id, code, name')
      .eq('tenant_id', this.tenantId)
      .eq('code', costCenterCode)
      .eq('active', true)
      .single();
      
    if (error) {
      logger.warn('Cost center not found', { costCenterCode, tenantId: this.tenantId });
      return null;
    }
    
    return costCenter;
  }
  
  /**
   * Gera número sequencial do lançamento
   */
  private async generateEntryNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    const { count } = await supabase
      .from('accounting_entries')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', this.tenantId)
      .like('entry_number', `${year}${month}%`);
      
    const sequence = String((count || 0) + 1).padStart(4, '0');
    return `${year}${month}${sequence}`;
  }
  
  /**
   * Atualiza saldos das contas (usa account_balances nova)
   */
  private async updateAccountBalances(entryId: string): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      // Buscar linhas do lançamento
      const { data: lines, error } = await supabase
        .from('accounting_entry_lines')
        .select(`
          account_id,
          cost_center_id,
          debit_amount,
          credit_amount,
          chart_of_accounts (
            nature
          )
        `)
        .eq('accounting_entry_id', entryId);
        
      if (error || !lines) return;
      
      // Atualizar saldo de cada conta
      for (const line of lines) {
        const accountNature = line.chart_of_accounts?.nature || 'DEBITO';
        const balanceChange = accountNature === 'DEBITO'
          ? line.debit_amount - line.credit_amount
          : line.credit_amount - line.debit_amount;
          
        // Usar função de upsert otimizada
        await supabase.rpc('update_account_balance', {
          p_tenant_id: this.tenantId,
          p_account_id: line.account_id,
          p_cost_center_id: line.cost_center_id,
          p_balance_date: today,
          p_debit_amount: line.debit_amount,
          p_credit_amount: line.credit_amount,
          p_balance_change: balanceChange
        });
      }
      
    } catch (error) {
      logger.error('Error updating account balances', error as Error, {
        tenantId: this.tenantId,
        entryId
      });
    }
  }
  
  /**
   * Busca lançamentos por período para relatórios
   */
  async getAccountingEntries(filters?: {
    dateStart?: string;
    dateEnd?: string;
    accountId?: string;
    costCenterId?: string;
    status?: string;
  }) {
    let query = supabase
      .from('accounting_entries')
      .select(`
        *,
        accounting_entry_lines (
          *,
          chart_of_accounts (code, name),
          cost_centers (code, name)
        )
      `)
      .eq('tenant_id', this.tenantId)
      .order('entry_date', { ascending: false });
      
    if (filters?.dateStart) {
      query = query.gte('entry_date', filters.dateStart);
    }
    
    if (filters?.dateEnd) {
      query = query.lte('entry_date', filters.dateEnd);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      logger.error('Error fetching accounting entries', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Gera DRE (Demonstração do Resultado do Exercício)
   * Usa chart_of_accounts existente + account_balances nova
   */
  async generateDRE(dateStart: string, dateEnd: string) {
    try {
      // Buscar saldos das contas de receita e despesa
      const { data: balances, error } = await supabase
        .from('account_balances')
        .select(`
          *,
          chart_of_accounts (code, name, type),
          cost_centers (code, name)
        `)
        .eq('tenant_id', this.tenantId)
        .gte('balance_date', dateStart)
        .lte('balance_date', dateEnd)
        .in('chart_of_accounts.type', ['RECEITA', 'DESPESA']);
        
      if (error) throw error;
      
      // Agrupar por tipo de conta
      const receitas = balances?.filter(b => b.chart_of_accounts?.type === 'RECEITA') || [];
      const despesas = balances?.filter(b => b.chart_of_accounts?.type === 'DESPESA') || [];
      
      const totalReceitas = receitas.reduce((sum, r) => sum + (r.credit_total - r.debit_total), 0);
      const totalDespesas = despesas.reduce((sum, d) => sum + (d.debit_total - d.credit_total), 0);
      
      return {
        periodo: { inicio: dateStart, fim: dateEnd },
        receitas: {
          items: receitas,
          total: totalReceitas
        },
        despesas: {
          items: despesas,
          total: totalDespesas
        },
        resultado: totalReceitas - totalDespesas
      };
      
    } catch (error) {
      logger.error('Error generating DRE', error as Error, {
        tenantId: this.tenantId,
        dateStart,
        dateEnd
      });
      throw error;
    }
  }
  
  /**
   * Gera Balancete Patrimonial
   * Usa chart_of_accounts existente + account_balances nova
   */
  async generateBalanceSheet(balanceDate: string) {
    try {
      const { data: balances, error } = await supabase
        .from('account_balances')
        .select(`
          *,
          chart_of_accounts (code, name, type, nature)
        `)
        .eq('tenant_id', this.tenantId)
        .eq('balance_date', balanceDate)
        .in('chart_of_accounts.type', ['ATIVO', 'PASSIVO', 'PATRIMONIO']);
        
      if (error) throw error;
      
      const ativo = balances?.filter(b => b.chart_of_accounts?.type === 'ATIVO') || [];
      const passivo = balances?.filter(b => b.chart_of_accounts?.type === 'PASSIVO') || [];
      const patrimonio = balances?.filter(b => b.chart_of_accounts?.type === 'PATRIMONIO') || [];
      
      const totalAtivo = ativo.reduce((sum, a) => sum + (a.debit_total - a.credit_total), 0);
      const totalPassivo = passivo.reduce((sum, p) => sum + (p.credit_total - p.debit_total), 0);
      const totalPatrimonio = patrimonio.reduce((sum, p) => sum + (p.credit_total - p.debit_total), 0);
      
      return {
        data: balanceDate,
        ativo: {
          items: ativo,
          total: totalAtivo
        },
        passivo: {
          items: passivo,
          total: totalPassivo
        },
        patrimonio: {
          items: patrimonio,
          total: totalPatrimonio
        },
        conferencia: totalAtivo - (totalPassivo + totalPatrimonio)
      };
      
    } catch (error) {
      logger.error('Error generating balance sheet', error as Error, {
        tenantId: this.tenantId,
        balanceDate
      });
      throw error;
    }
  }
  
  /**
   * Lista regras contábeis configuradas
   */
  async getAccountingRules() {
    const { data: rules, error } = await supabase
      .from('accounting_rules')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .order('priority', { ascending: false });
      
    if (error) {
      logger.error('Error fetching accounting rules', error);
      return [];
    }
    
    return rules || [];
  }
  
  /**
   * Testa regra contábil sem confirmar (dry run)
   */
  async testAccountingRule(ruleId: string, eventData: AccountingEvent) {
    try {
      const { data: rule, error } = await supabase
        .from('accounting_rules')
        .select('*')
        .eq('id', ruleId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (error || !rule) {
        throw new Error('Regra não encontrada');
      }
      
      // Simular execução sem gravar
      const simulatedLines = [];
      let totalDebit = 0;
      let totalCredit = 0;
      
      for (const template of rule.journal_entries) {
        const amount = this.evaluateFormula(template.formula, eventData);
        const account = await this.getAccountByCode(template.account_code);
        
        const debitAmount = template.type === 'debit' ? amount : 0;
        const creditAmount = template.type === 'credit' ? amount : 0;
        
        simulatedLines.push({
          account_code: account.code,
          account_name: account.name,
          debit_amount: debitAmount,
          credit_amount: creditAmount,
          description: template.description || account.name
        });
        
        totalDebit += debitAmount;
        totalCredit += creditAmount;
      }
      
      return {
        rule_name: rule.rule_name,
        lines: simulatedLines,
        total_debit: totalDebit,
        total_credit: totalCredit,
        balanced: Math.abs(totalDebit - totalCredit) < 0.01,
        description: this.buildDescription(rule, eventData)
      };
      
    } catch (error) {
      logger.error('Error testing accounting rule', error as Error);
      throw error;
    }
  }
}

export default AccountingEngineService;
