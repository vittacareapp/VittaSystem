# Sprint 3: Conciliação Bancária OFX + Importação Automática NFe

**📅 Duração**: 2 semanas  
**🎯 Objetivo**: Automação completa do controle financeiro e compras  
**👥 Team**: HelixDev + Backend Specialist

---

## 📋 **CONTEXTO OPERACIONAL**

**Situação**: Sprints 1-2 entregaram cobrança digital e conformidade fiscal. Agora precisamos de **controle financeiro real** (conciliação bancária) e **automação de compras** (NFe da SEFAZ).

**Criticidade**: **OPERACIONAL CRÍTICO** - Sem conciliação bancária, o controle financeiro é manual e sujeito a erros. Sem importação NFe, as compras são totalmente manuais.

**Impacto Business**: 
- 🚨 **Descontrole financeiro** - Extratos bancários vs sistema sempre divergentes
- 🚨 **Compras manuais** - Fornecedores e produtos cadastrados manualmente
- 🚨 **Erro de inventário** - Estoque sempre desatualizado

---

## 🎯 **OBJETIVOS FUNCIONAIS**

### **1. Conciliação Bancária OFX**
- **Parser OFX** para ler extratos bancários
- **Matching automático** com contas a pagar/receber
- **Interface de conciliação** com sugestões inteligentes
- **Relatórios** de divergências e conciliação

### **2. Importação Automática NFe SEFAZ**
- **Certificado digital** integração com SEFAZ
- **Download automático** de NFe emitidas contra CNPJ
- **Cadastro automático** de fornecedores e produtos
- **Geração automática** de contas a pagar

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS**

### **CONCILIAÇÃO BANCÁRIA**

#### **Migrações Banco de Dados**
```sql
-- =============================================
-- MIGRAÇÃO: 20250201_sprint3_banking_nfe.sql
-- =============================================

-- Configuração de contas bancárias
CREATE TABLE bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Dados do banco
  bank_code text NOT NULL, -- Código FEBRABAN
  bank_name text NOT NULL,
  agency text NOT NULL,
  account_number text NOT NULL,
  account_type text CHECK (account_type IN ('checking', 'savings', 'investment')) DEFAULT 'checking',
  
  -- Identificação
  account_name text NOT NULL,
  
  -- Configurações
  auto_import boolean DEFAULT false,
  ofx_import_enabled boolean DEFAULT true,
  
  -- Saldos de controle
  current_balance decimal(12,2) DEFAULT 0,
  last_statement_date date,
  last_reconciled_date date,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, bank_code, agency, account_number)
);

-- Importações de extrato bancário
CREATE TABLE bank_statement_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_account_id uuid REFERENCES bank_accounts(id) NOT NULL,
  
  -- Dados do arquivo
  filename text NOT NULL,
  file_hash text NOT NULL,
  file_size integer NOT NULL,
  
  -- Período do extrato
  statement_start_date date NOT NULL,
  statement_end_date date NOT NULL,
  opening_balance decimal(12,2) NOT NULL,
  closing_balance decimal(12,2) NOT NULL,
  
  -- Status do processamento
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'error')),
  total_transactions integer DEFAULT 0,
  processed_transactions integer DEFAULT 0,
  matched_transactions integer DEFAULT 0,
  
  -- Resultados
  error_message text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Evitar re-importação
  UNIQUE(tenant_id, file_hash)
);

-- Transações bancárias do extrato
CREATE TABLE bank_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_account_id uuid REFERENCES bank_accounts(id) NOT NULL,
  import_id uuid REFERENCES bank_statement_imports(id) NOT NULL,
  
  -- Dados da transação
  transaction_date date NOT NULL,
  value_date date NOT NULL,
  amount decimal(12,2) NOT NULL,
  transaction_type text CHECK (transaction_type IN ('debit', 'credit')) NOT NULL,
  
  -- Descrição da transação
  description text NOT NULL,
  memo text,
  reference_number text,
  
  -- Conciliação
  reconciled boolean DEFAULT false,
  reconciled_at timestamptz,
  reconciled_by uuid REFERENCES profiles(id),
  
  -- Matching com sistema
  matched_entity_type text CHECK (matched_entity_type IN ('account_receivable', 'account_payable', 'manual_entry')),
  matched_entity_id uuid,
  
  created_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_bank_transactions_account_date (bank_account_id, transaction_date DESC),
  INDEX idx_bank_transactions_reconciled (tenant_id, reconciled),
  INDEX idx_bank_transactions_amount (amount)
);

-- Sugestões de matching automático
CREATE TABLE bank_reconciliation_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_transaction_id uuid REFERENCES bank_transactions(id) NOT NULL,
  
  -- Entidade sugerida
  suggested_entity_type text NOT NULL,
  suggested_entity_id uuid NOT NULL,
  
  -- Score da sugestão (0-100)
  confidence_score integer CHECK (confidence_score BETWEEN 0 AND 100),
  
  -- Critérios de match
  match_criteria jsonb DEFAULT '{}'::jsonb, -- date_diff, amount_diff, description_similarity
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id),
  
  created_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_reconciliation_suggestions_transaction (bank_transaction_id),
  INDEX idx_reconciliation_suggestions_score (confidence_score DESC)
);
```

#### **OFXParserService**
```typescript
// src/services/OFXParserService.ts
import { parse } from 'ofx-js';
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';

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

class OFXParserService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async parseOFXFile(fileBuffer: Buffer, bankAccountId: string): Promise<string> {
    try {
      // 1. Parse do arquivo OFX
      const ofxData = parse(fileBuffer.toString());
      const statementData = this.extractStatementData(ofxData);
      
      // 2. Criar registro de importação
      const importRecord = await this.createImportRecord(
        bankAccountId,
        statementData,
        fileBuffer
      );
      
      // 3. Processar transações em background
      this.processTransactionsAsync(importRecord.id, statementData.transactions);
      
      return importRecord.id;
      
    } catch (error) {
      logger.error('Error parsing OFX file', error as Error, {
        tenantId: this.tenantId,
        bankAccountId
      });
      throw error;
    }
  }
  
  private extractStatementData(ofxData: any): OFXStatementData {
    const statement = ofxData.OFX.BANKMSGSRSV1.STMTTRNRS.STMTRS;
    
    return {
      bankId: statement.BANKACCTFROM.BANKID,
      accountId: statement.BANKACCTFROM.ACCTID,
      startDate: new Date(statement.BANKTRANLIST.DTSTART),
      endDate: new Date(statement.BANKTRANLIST.DTEND),
      openingBalance: parseFloat(statement.LEDGERBAL.BALAMT),
      closingBalance: parseFloat(statement.AVAILBAL.BALAMT),
      transactions: statement.BANKTRANLIST.STMTTRN.map((trn: any) => ({
        date: new Date(trn.DTPOSTED),
        amount: Math.abs(parseFloat(trn.TRNAMT)),
        description: trn.NAME || trn.MEMO || 'Transação bancária',
        memo: trn.MEMO,
        reference: trn.FITID,
        type: parseFloat(trn.TRNAMT) > 0 ? 'credit' : 'debit'
      }))
    };
  }
  
  private async createImportRecord(
    bankAccountId: string,
    statementData: OFXStatementData,
    fileBuffer: Buffer
  ) {
    const fileHash = this.calculateFileHash(fileBuffer);
    
    const { data: importRecord, error } = await supabase
      .from('bank_statement_imports')
      .insert({
        tenant_id: this.tenantId,
        bank_account_id: bankAccountId,
        filename: `extrato_${Date.now()}.ofx`,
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
  
  private async processTransactionsAsync(
    importId: string,
    transactions: OFXTransaction[]
  ): Promise<void> {
    try {
      // 1. Inserir transações no banco
      const bankTransactions = transactions.map(trn => ({
        tenant_id: this.tenantId,
        import_id: importId,
        transaction_date: trn.date.toISOString().split('T')[0],
        value_date: trn.date.toISOString().split('T')[0],
        amount: trn.amount,
        transaction_type: trn.type,
        description: trn.description,
        memo: trn.memo,
        reference_number: trn.reference
      }));
      
      const { error } = await supabase
        .from('bank_transactions')
        .insert(bankTransactions);
        
      if (error) throw error;
      
      // 2. Executar matching automático
      await this.performAutomaticMatching(importId);
      
      // 3. Atualizar status da importação
      await supabase
        .from('bank_statement_imports')
        .update({
          status: 'completed',
          processed_transactions: transactions.length,
          updated_at: new Date().toISOString()
        })
        .eq('id', importId);
        
      logger.info('OFX transactions processed successfully', {
        tenantId: this.tenantId,
        importId,
        transactionCount: transactions.length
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
  
  private async performAutomaticMatching(importId: string): Promise<void> {
    // Buscar transações da importação
    const { data: bankTransactions } = await supabase
      .from('bank_transactions')
      .select('*')
      .eq('import_id', importId);
      
    if (!bankTransactions) return;
    
    for (const transaction of bankTransactions) {
      const suggestions = await this.findMatchingSuggestions(transaction);
      
      if (suggestions.length > 0) {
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
      }
    }
  }
  
  private async findMatchingSuggestions(transaction: any) {
    const suggestions = [];
    
    // 1. Buscar contas a receber próximas por valor e data
    if (transaction.transaction_type === 'credit') {
      const { data: receivables } = await supabase
        .from('accounts_receivable')
        .select('id, amount, due_date, description, patient_id')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'pending')
        .gte('due_date', this.addDays(new Date(transaction.transaction_date), -7))
        .lte('due_date', this.addDays(new Date(transaction.transaction_date), 7));
        
      receivables?.forEach(receivable => {
        const amountDiff = Math.abs(receivable.amount - transaction.amount);
        const dateDiff = Math.abs(
          new Date(receivable.due_date).getTime() - 
          new Date(transaction.transaction_date).getTime()
        ) / (1000 * 60 * 60 * 24); // dias
        
        let score = 100;
        score -= amountDiff * 10; // Penalizar diferença de valor
        score -= dateDiff * 5;    // Penalizar diferença de data
        
        if (score > 60) {
          suggestions.push({
            entityType: 'account_receivable',
            entityId: receivable.id,
            score: Math.round(score),
            criteria: {
              amount_diff: amountDiff,
              date_diff: dateDiff,
              description_similarity: this.calculateSimilarity(
                transaction.description,
                receivable.description
              )
            }
          });
        }
      });
    }
    
    // 2. Buscar contas a pagar para débitos
    if (transaction.transaction_type === 'debit') {
      const { data: payables } = await supabase
        .from('accounts_payable')
        .select('id, amount, due_date, description, supplier_id')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'pending')
        .gte('due_date', this.addDays(new Date(transaction.transaction_date), -7))
        .lte('due_date', this.addDays(new Date(transaction.transaction_date), 7));
        
      payables?.forEach(payable => {
        const amountDiff = Math.abs(payable.amount - transaction.amount);
        const dateDiff = Math.abs(
          new Date(payable.due_date).getTime() - 
          new Date(transaction.transaction_date).getTime()
        ) / (1000 * 60 * 60 * 24);
        
        let score = 100;
        score -= amountDiff * 10;
        score -= dateDiff * 5;
        
        if (score > 60) {
          suggestions.push({
            entityType: 'account_payable',
            entityId: payable.id,
            score: Math.round(score),
            criteria: {
              amount_diff: amountDiff,
              date_diff: dateDiff,
              description_similarity: this.calculateSimilarity(
                transaction.description,
                payable.description
              )
            }
          });
        }
      });
    }
    
    return suggestions.sort((a, b) => b.score - a.score);
  }
  
  private calculateFileHash(buffer: Buffer): string {
    const crypto = require('crypto');
    return crypto.createHash('sha256').update(buffer).digest('hex');
  }
  
  private addDays(date: Date, days: number): Date {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  }
  
  private calculateSimilarity(str1: string, str2: string): number {
    // Implementação simples de similaridade de strings
    const longer = str1.length > str2.length ? str1 : str2;
    const shorter = str1.length > str2.length ? str2 : str1;
    
    if (longer.length === 0) return 1.0;
    
    const editDistance = this.levenshteinDistance(longer, shorter);
    return (longer.length - editDistance) / longer.length;
  }
  
  private levenshteinDistance(str1: string, str2: string): number {
    const matrix = [];
    
    for (let i = 0; i <= str2.length; i++) {
      matrix[i] = [i];
    }
    
    for (let j = 0; j <= str1.length; j++) {
      matrix[0][j] = j;
    }
    
    for (let i = 1; i <= str2.length; i++) {
      for (let j = 1; j <= str1.length; j++) {
        if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
          matrix[i][j] = matrix[i - 1][j - 1];
        } else {
          matrix[i][j] = Math.min(
            matrix[i - 1][j - 1] + 1,
            matrix[i][j - 1] + 1,
            matrix[i - 1][j] + 1
          );
        }
      }
    }
    
    return matrix[str2.length][str1.length];
  }
}

export { OFXParserService };
```

### **IMPORTAÇÃO NFe SEFAZ**

#### **Migrações NFe**
```sql
-- Continuação da migração anterior...

-- Configuração de certificado digital para SEFAZ
CREATE TABLE sefaz_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- CNPJ da empresa
  cnpj text NOT NULL,
  
  -- Certificado digital A1
  certificate_pfx bytea NOT NULL, -- Arquivo .pfx criptografado
  certificate_password_encrypted text NOT NULL,
  certificate_expires_at date NOT NULL,
  
  -- Configurações de importação
  auto_import_enabled boolean DEFAULT true,
  import_frequency_hours integer DEFAULT 6, -- A cada 6 horas
  last_import_at timestamptz,
  
  -- Estado da última consulta
  last_nsu integer DEFAULT 0, -- Número Sequencial Único
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Importações de NFe
CREATE TABLE nfe_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Dados da consulta
  consultation_date timestamptz DEFAULT now(),
  initial_nsu integer NOT NULL,
  final_nsu integer NOT NULL,
  
  -- Status do processamento
  status text DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'error')),
  total_documents integer DEFAULT 0,
  processed_documents integer DEFAULT 0,
  
  -- Resultados
  new_suppliers integer DEFAULT 0,
  new_products integer DEFAULT 0,
  new_purchases integer DEFAULT 0,
  
  error_message text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_nfe_imports_tenant_date (tenant_id, consultation_date DESC)
);

-- NFe processadas
CREATE TABLE imported_nfe (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  import_id uuid REFERENCES nfe_imports(id) NOT NULL,
  
  -- Dados da NFe
  nfe_key text NOT NULL UNIQUE, -- Chave de 44 dígitos
  nfe_number text NOT NULL,
  nfe_series text NOT NULL,
  emission_date date NOT NULL,
  
  -- Fornecedor
  supplier_cnpj text NOT NULL,
  supplier_name text NOT NULL,
  supplier_id uuid REFERENCES suppliers(id), -- Criado automaticamente
  
  -- Valores
  total_value decimal(12,2) NOT NULL,
  icms_value decimal(12,2) DEFAULT 0,
  ipi_value decimal(12,2) DEFAULT 0,
  
  -- Status de processamento
  processed boolean DEFAULT false,
  purchase_created boolean DEFAULT false,
  purchase_id uuid REFERENCES purchases(id),
  
  -- XML original
  xml_content text NOT NULL,
  
  created_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_imported_nfe_key (nfe_key),
  INDEX idx_imported_nfe_supplier (supplier_cnpj),
  INDEX idx_imported_nfe_date (emission_date DESC)
);

-- Produtos das NFe
CREATE TABLE nfe_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  nfe_id uuid REFERENCES imported_nfe(id) NOT NULL,
  
  -- Dados do produto na NFe
  item_number integer NOT NULL,
  product_code text, -- Código do fornecedor
  product_name text NOT NULL,
  
  -- Classificação
  ncm_code text, -- Nomenclatura Comum do Mercosul
  cest_code text,
  
  -- Quantidades
  quantity decimal(10,3) NOT NULL,
  unit text NOT NULL,
  unit_value decimal(10,4) NOT NULL,
  total_value decimal(12,2) NOT NULL,
  
  -- Impostos
  icms_percentage decimal(5,2) DEFAULT 0,
  ipi_percentage decimal(5,2) DEFAULT 0,
  
  -- Matching com produtos do sistema
  matched_product_id uuid REFERENCES products(id),
  auto_created_product boolean DEFAULT false,
  
  created_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_nfe_products_nfe (nfe_id),
  INDEX idx_nfe_products_ncm (ncm_code)
);
```

#### **SefazNFeService**
```typescript
// src/services/SefazNFeService.ts
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';
import * as forge from 'node-forge';

class SefazNFeService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async importNFeFromSefaz(): Promise<void> {
    try {
      // 1. Buscar configuração
      const config = await this.getSefazConfiguration();
      if (!config) {
        throw new Error('SEFAZ configuration not found');
      }
      
      // 2. Consultar distribuição DFe
      const distributionResult = await this.consultDistributionDFe(config);
      
      if (distributionResult.documents.length === 0) {
        logger.info('No new NFe found', { tenantId: this.tenantId });
        return;
      }
      
      // 3. Criar registro de importação
      const importRecord = await this.createImportRecord(
        config.last_nsu,
        distributionResult.lastNsu,
        distributionResult.documents.length
      );
      
      // 4. Processar documentos
      await this.processNFeDocuments(
        importRecord.id,
        distributionResult.documents
      );
      
      // 5. Atualizar último NSU
      await this.updateLastNsu(config.last_nsu, distributionResult.lastNsu);
      
      logger.info('NFe import completed successfully', {
        tenantId: this.tenantId,
        importId: importRecord.id,
        documentsProcessed: distributionResult.documents.length
      });
      
    } catch (error) {
      logger.error('Error importing NFe from SEFAZ', error as Error, {
        tenantId: this.tenantId
      });
      throw error;
    }
  }
  
  private async getSefazConfiguration() {
    const { data: config } = await supabase
      .from('sefaz_configurations')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .single();
      
    return config;
  }
  
  private async consultDistributionDFe(config: any) {
    // Implementar consulta ao webservice da SEFAZ
    // Por enquanto, simular resultado
    return {
      lastNsu: config.last_nsu + 10,
      documents: [
        {
          nsu: config.last_nsu + 1,
          schema: 'procNFe_v4.00.xsd',
          xmlContent: this.generateMockNFeXML()
        }
        // Mais documentos...
      ]
    };
  }
  
  private async createImportRecord(initialNsu: number, finalNsu: number, totalDocs: number) {
    const { data: importRecord } = await supabase
      .from('nfe_imports')
      .insert({
        tenant_id: this.tenantId,
        initial_nsu: initialNsu,
        final_nsu: finalNsu,
        total_documents: totalDocs,
        status: 'processing'
      })
      .select()
      .single();
      
    return importRecord;
  }
  
  private async processNFeDocuments(importId: string, documents: any[]) {
    let newSuppliers = 0;
    let newProducts = 0;
    let newPurchases = 0;
    
    for (const doc of documents) {
      try {
        const nfeData = this.parseNFeXML(doc.xmlContent);
        
        // 1. Criar/buscar fornecedor
        const supplier = await this.createOrUpdateSupplier(nfeData.supplier);
        if (supplier.isNew) newSuppliers++;
        
        // 2. Salvar NFe
        const nfe = await this.saveImportedNFe(importId, nfeData, supplier.id);
        
        // 3. Processar produtos
        const productResults = await this.processNFeProducts(nfe.id, nfeData.products);
        newProducts += productResults.newProducts;
        
        // 4. Criar pedido de compra
        const purchase = await this.createPurchaseFromNFe(nfe.id, supplier.id, nfeData);
        if (purchase) newPurchases++;
        
      } catch (error) {
        logger.error('Error processing individual NFe', error as Error, {
          tenantId: this.tenantId,
          documentNsu: doc.nsu
        });
      }
    }
    
    // Atualizar estatísticas da importação
    await supabase
      .from('nfe_imports')
      .update({
        status: 'completed',
        processed_documents: documents.length,
        new_suppliers: newSuppliers,
        new_products: newProducts,
        new_purchases: newPurchases,
        updated_at: new Date().toISOString()
      })
      .eq('id', importId);
  }
  
  private parseNFeXML(xmlContent: string) {
    // Implementar parsing do XML da NFe
    // Extrair dados: fornecedor, produtos, valores, etc.
    // Por enquanto, retornar mock data
    return {
      key: '35200814200166000187550010000000046271239729',
      number: '46',
      series: '1',
      emissionDate: new Date(),
      supplier: {
        cnpj: '14.200.166/0001-87',
        name: 'FORNECEDOR EXEMPLO LTDA',
        email: 'contato@fornecedor.com.br',
        phone: '11999999999'
      },
      totalValue: 1500.00,
      products: [
        {
          itemNumber: 1,
          code: 'PROD001',
          name: 'Material Odontológico Exemplo',
          ncmCode: '90184990',
          quantity: 10,
          unit: 'UN',
          unitValue: 150.00,
          totalValue: 1500.00
        }
      ]
    };
  }
  
  private async createOrUpdateSupplier(supplierData: any) {
    // Buscar fornecedor existente
    const { data: existingSupplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('tenant_id', this.tenantId)
      .eq('tax_id', supplierData.cnpj)
      .single();
      
    if (existingSupplier) {
      return { id: existingSupplier.id, isNew: false };
    }
    
    // Criar novo fornecedor
    const { data: newSupplier } = await supabase
      .from('suppliers')
      .insert({
        tenant_id: this.tenantId,
        name: supplierData.name,
        tax_id: supplierData.cnpj,
        email: supplierData.email,
        phone: supplierData.phone,
        supplier_type: 'company',
        auto_created_from_nfe: true
      })
      .select('id')
      .single();
      
    return { id: newSupplier!.id, isNew: true };
  }
  
  private async saveImportedNFe(importId: string, nfeData: any, supplierId: string) {
    const { data: nfe } = await supabase
      .from('imported_nfe')
      .insert({
        tenant_id: this.tenantId,
        import_id: importId,
        nfe_key: nfeData.key,
        nfe_number: nfeData.number,
        nfe_series: nfeData.series,
        emission_date: nfeData.emissionDate.toISOString().split('T')[0],
        supplier_cnpj: nfeData.supplier.cnpj,
        supplier_name: nfeData.supplier.name,
        supplier_id: supplierId,
        total_value: nfeData.totalValue,
        xml_content: 'XML_CONTENT_HERE' // Armazenar XML completo
      })
      .select()
      .single();
      
    return nfe;
  }
  
  private async processNFeProducts(nfeId: string, products: any[]) {
    let newProducts = 0;
    
    for (const product of products) {
      // Buscar produto existente por NCM ou nome
      const { data: existingProduct } = await supabase
        .from('products')
        .select('id')
        .eq('tenant_id', this.tenantId)
        .or(`ncm_code.eq.${product.ncmCode},name.ilike.%${product.name}%`)
        .single();
        
      let productId = existingProduct?.id;
      
      if (!productId) {
        // Criar novo produto
        const { data: newProduct } = await supabase
          .from('products')
          .insert({
            tenant_id: this.tenantId,
            name: product.name,
            sku: product.code || `AUTO_${Date.now()}`,
            ncm_code: product.ncmCode,
            unit: product.unit,
            purchase_price: product.unitValue,
            auto_created_from_nfe: true
          })
          .select('id')
          .single();
          
        productId = newProduct!.id;
        newProducts++;
      }
      
      // Salvar produto da NFe
      await supabase
        .from('nfe_products')
        .insert({
          tenant_id: this.tenantId,
          nfe_id: nfeId,
          item_number: product.itemNumber,
          product_code: product.code,
          product_name: product.name,
          ncm_code: product.ncmCode,
          quantity: product.quantity,
          unit: product.unit,
          unit_value: product.unitValue,
          total_value: product.totalValue,
          matched_product_id: productId,
          auto_created_product: !existingProduct
        });
    }
    
    return { newProducts };
  }
  
  private async createPurchaseFromNFe(nfeId: string, supplierId: string, nfeData: any) {
    // Criar pedido de compra baseado na NFe
    const { data: purchase } = await supabase
      .from('purchases')
      .insert({
        tenant_id: this.tenantId,
        supplier_id: supplierId,
        purchase_order_number: `NFe-${nfeData.number}`,
        total_amount: nfeData.totalValue,
        status: 'received', // NFe já foi recebida
        order_date: nfeData.emissionDate.toISOString().split('T')[0],
        received_date: new Date().toISOString().split('T')[0],
        auto_created_from_nfe: true,
        source_nfe_id: nfeId
      })
      .select()
      .single();
      
    if (purchase) {
      // Criar conta a pagar
      await supabase
        .from('accounts_payable')
        .insert({
          tenant_id: this.tenantId,
          supplier_id: supplierId,
          purchase_id: purchase.id,
          amount: nfeData.totalValue,
          due_date: this.calculateDueDate(nfeData.emissionDate),
          description: `NFe ${nfeData.number} - ${nfeData.supplier.name}`,
          status: 'pending'
        });
    }
    
    return purchase;
  }
  
  private calculateDueDate(emissionDate: Date): string {
    // Assumir 30 dias para pagamento
    const dueDate = new Date(emissionDate);
    dueDate.setDate(dueDate.getDate() + 30);
    return dueDate.toISOString().split('T')[0];
  }
  
  private async updateLastNsu(oldNsu: number, newNsu: number) {
    await supabase
      .from('sefaz_configurations')
      .update({
        last_nsu: newNsu,
        last_import_at: new Date().toISOString()
      })
      .eq('tenant_id', this.tenantId);
  }
  
  private generateMockNFeXML(): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
    <nfeProc xmlns="http://www.portalfiscal.inf.br/nfe">
      <!-- NFe XML Mock Content -->
    </nfeProc>`;
  }
}

export { SefazNFeService };
```

---

## ✅ **CRITÉRIOS DE ACEITE**

### **Conciliação Bancária**
- [ ] Parser OFX funcional para extratos dos principais bancos
- [ ] Interface de upload de extrato com validação de formato
- [ ] Matching automático com contas a pagar/receber (score > 80%)
- [ ] Tela de conciliação com sugestões ordenadas por relevância
- [ ] Confirmação manual de matches com auditoria
- [ ] Relatórios de transações não conciliadas
- [ ] Dashboard de status da conciliação bancária

### **Importação NFe SEFAZ**
- [ ] Certificado digital A1 configurável por tenant
- [ ] Consulta automática à SEFAZ a cada 6 horas
- [ ] Parsing completo de NFe XML (produtos, fornecedores, valores)
- [ ] Criação automática de fornecedores não cadastrados
- [ ] Criação automática de produtos baseada no NCM
- [ ] Geração automática de pedido de compra e conta a pagar
- [ ] Interface para revisão de importações automáticas

---

## 📦 **ENTREGÁVEIS DA SPRINT 3**

### **Backend Services**
- [ ] OFXParserService com matching inteligente
- [ ] SefazNFeService com integração SEFAZ
- [ ] BankReconciliationService para automação
- [ ] Scheduled jobs para importação automática
- [ ] Migrações de banco aplicadas e testadas

### **Frontend Components**
- [ ] Tela de upload e visualização de extratos OFX
- [ ] Interface de conciliação bancária com drag & drop
- [ ] Dashboard de importações NFe automatizadas
- [ ] Configuração de certificados digitais SEFAZ
- [ ] Relatórios de conciliação e divergências

### **Infrastructure**
- [ ] Job scheduler para importações automáticas
- [ ] Storage seguro para certificados digitais
- [ ] Logs estruturados para auditoria fiscal
- [ ] Backup automático de XMLs de NFe

---

## 📈 **MÉTRICAS DE SUCESSO**

### **Técnicas**
- OFX Parsing Success Rate: > 98%
- Automatic Matching Accuracy: > 85%
- NFe Import Success Rate: > 95%
- Certificate Management Uptime: > 99%

### **Operacionais**
- Time to Reconcile Bank Statement: < 30 minutos
- Manual Data Entry Reduction: > 80%
- Supplier Auto-Creation Rate: > 90%
- Purchase Order Automation: > 85%

---

**🎯 SPRINT 3 = AUTOMAÇÃO OPERACIONAL**

Transforma operações manuais em **processos automatizados** com **controle financeiro real**.

**Status**: ✅ Especificações completas - Pronto para execução.

**Próximo**: Continuar com **Sprints 4-6** ou aprovar início da Sprint 3?
