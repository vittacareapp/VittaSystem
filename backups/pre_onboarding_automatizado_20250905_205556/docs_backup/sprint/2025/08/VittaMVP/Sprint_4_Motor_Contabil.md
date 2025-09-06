# Sprint 4: Motor Contábil + Lançamentos Automáticos

**📅 Duração**: 2 semanas  
**🎯 Objetivo**: Inteligência contábil e automação de lançamentos  
**👥 Team**: HelixDev + Contador Consultor

---

## 📋 **CONTEXTO CONTÁBIL**

**Situação**: Sprints 1-3 automatizaram cobrança, fiscalização e conciliação. Falta a **inteligência contábil** para transformar movimentações em lançamentos contábeis válidos.

**Criticidade**: **COMPLIANCE CRÍTICO** - Sem contabilidade automática, as obrigações acessórias são impossíveis de cumprir.

---

## 🎯 **OBJETIVOS FUNCIONAIS**

### **1. Motor Contábil (De-Para)**
- **Configuração de regras**: Mapear eventos do sistema para lançamentos
- **Plano de contas**: Estrutura brasileira padrão + personalização
- **Lançamentos automáticos**: Débito e crédito balanceados
- **Auditoria**: Rastreabilidade total dos lançamentos

### **2. Centro de Custos**
- **Gestão por departamentos**: Clínico, administrativo, etc.
- **Relatórios por centro**: DRE segmentada
- **Análise de rentabilidade**: Por profissional/serviço

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS**

### **Migrações Contábeis**
```sql
-- =============================================
-- MIGRAÇÃO: 20250208_sprint4_accounting_engine.sql
-- =============================================

-- Plano de contas brasileiro padrão
CREATE TABLE chart_of_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Código contábil
  account_code text NOT NULL,
  account_name text NOT NULL,
  
  -- Hierarquia
  parent_account_id uuid REFERENCES chart_of_accounts(id),
  account_level integer NOT NULL,
  
  -- Classificação
  account_type text CHECK (account_type IN ('asset', 'liability', 'equity', 'revenue', 'expense')) NOT NULL,
  account_subtype text,
  
  -- Comportamento
  normal_balance text CHECK (normal_balance IN ('debit', 'credit')) NOT NULL,
  accepts_posting boolean DEFAULT true,
  
  -- Status
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, account_code)
);

-- Centros de custo/resultado
CREATE TABLE cost_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  code text NOT NULL,
  name text NOT NULL,
  description text,
  
  -- Tipo
  center_type text CHECK (center_type IN ('cost', 'revenue', 'investment')) DEFAULT 'cost',
  
  -- Hierarquia
  parent_center_id uuid REFERENCES cost_centers(id),
  
  -- Responsável
  manager_id uuid REFERENCES profiles(id),
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, code)
);

-- Regras de lançamento automático (De-Para)
CREATE TABLE accounting_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Evento que dispara a regra
  trigger_event text NOT NULL, -- 'payment_received', 'payment_made', 'nfse_issued', etc.
  event_conditions jsonb DEFAULT '{}'::jsonb, -- Condições específicas
  
  -- Descrição
  rule_name text NOT NULL,
  rule_description text,
  
  -- Lançamentos a serem criados (array de débitos/créditos)
  journal_entries jsonb NOT NULL, -- [{"type": "debit", "account_code": "1.1.1.01", "formula": "amount"}]
  
  -- Status
  active boolean DEFAULT true,
  priority integer DEFAULT 0, -- Para ordem de execução
  
  created_at timestamptz DEFAULT now(),
  
  INDEX idx_accounting_rules_event (trigger_event),
  INDEX idx_accounting_rules_active (tenant_id, active)
);

-- Cabeçalho dos lançamentos contábeis
CREATE TABLE accounting_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Numeração e data
  entry_number text NOT NULL,
  entry_date date NOT NULL,
  
  -- Origem do lançamento
  source_type text NOT NULL, -- 'manual', 'automatic', 'adjustment'
  source_reference_type text, -- 'payment_transaction', 'nfse_emission', etc.
  source_reference_id uuid,
  
  -- Regra que gerou (se automático)
  generated_by_rule_id uuid REFERENCES accounting_rules(id),
  
  -- Descrição
  description text NOT NULL,
  
  -- Totais (controle de integridade)
  total_debit decimal(12,2) DEFAULT 0,
  total_credit decimal(12,2) DEFAULT 0,
  
  -- Status
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'cancelled')),
  posted_at timestamptz,
  posted_by uuid REFERENCES profiles(id),
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, entry_number),
  INDEX idx_accounting_entries_date (entry_date DESC),
  INDEX idx_accounting_entries_source (source_reference_type, source_reference_id)
);

-- Linhas dos lançamentos (partidas)
CREATE TABLE accounting_entry_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  accounting_entry_id uuid REFERENCES accounting_entries(id) NOT NULL,
  line_number integer NOT NULL,
  
  -- Conta contábil
  account_id uuid REFERENCES chart_of_accounts(id) NOT NULL,
  
  -- Centro de custo (opcional)
  cost_center_id uuid REFERENCES cost_centers(id),
  
  -- Valores
  debit_amount decimal(12,2) DEFAULT 0,
  credit_amount decimal(12,2) DEFAULT 0,
  
  -- Descrição específica da linha
  line_description text,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(accounting_entry_id, line_number),
  INDEX idx_entry_lines_account (account_id),
  INDEX idx_entry_lines_cost_center (cost_center_id)
);

-- Saldos das contas (materialização para performance)
CREATE TABLE account_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  account_id uuid REFERENCES chart_of_accounts(id) NOT NULL,
  cost_center_id uuid REFERENCES cost_centers(id), -- NULL = consolidado
  
  -- Período
  balance_date date NOT NULL,
  
  -- Saldos
  beginning_balance decimal(12,2) DEFAULT 0,
  debit_total decimal(12,2) DEFAULT 0,
  credit_total decimal(12,2) DEFAULT 0,
  ending_balance decimal(12,2) DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, account_id, cost_center_id, balance_date),
  INDEX idx_account_balances_date (balance_date DESC)
);
```

### **AccountingEngine Service**
```typescript
// src/services/AccountingEngineService.ts
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';

interface AccountingRule {
  id: string;
  triggerEvent: string;
  eventConditions: any;
  journalEntries: JournalEntryTemplate[];
}

interface JournalEntryTemplate {
  type: 'debit' | 'credit';
  accountCode: string;
  formula: string; // Ex: "amount", "amount * 0.05", "amount / installments"
  description?: string;
  costCenterCode?: string;
}

class AccountingEngineService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async processEvent(eventType: string, eventData: any): Promise<void> {
    try {
      // 1. Buscar regras aplicáveis
      const rules = await this.getApplicableRules(eventType, eventData);
      
      for (const rule of rules) {
        await this.executeRule(rule, eventData);
      }
      
      logger.info('Accounting events processed', {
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
  
  private async getApplicableRules(eventType: string, eventData: any): Promise<AccountingRule[]> {
    const { data: rules } = await supabase
      .from('accounting_rules')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('trigger_event', eventType)
      .eq('active', true)
      .order('priority', { ascending: false });
      
    if (!rules) return [];
    
    // Filtrar regras por condições específicas
    return rules.filter(rule => this.evaluateConditions(rule.event_conditions, eventData));
  }
  
  private evaluateConditions(conditions: any, eventData: any): boolean {
    if (!conditions || Object.keys(conditions).length === 0) return true;
    
    // Implementar avaliação de condições específicas
    // Por exemplo: {"payment_method": "PIX", "amount": {">=": 100}}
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
  
  private async executeRule(rule: AccountingRule, eventData: any): Promise<void> {
    try {
      // 1. Criar cabeçalho do lançamento
      const entryNumber = await this.generateEntryNumber();
      
      const { data: entry } = await supabase
        .from('accounting_entries')
        .insert({
          tenant_id: this.tenantId,
          entry_number: entryNumber,
          entry_date: new Date().toISOString().split('T')[0],
          source_type: 'automatic',
          source_reference_type: eventData.sourceType,
          source_reference_id: eventData.sourceId,
          generated_by_rule_id: rule.id,
          description: this.buildDescription(rule, eventData),
          status: 'draft'
        })
        .select()
        .single();
        
      if (!entry) throw new Error('Failed to create accounting entry');
      
      // 2. Criar linhas do lançamento
      let totalDebit = 0;
      let totalCredit = 0;
      let lineNumber = 1;
      
      for (const template of rule.journalEntries) {
        const amount = this.evaluateFormula(template.formula, eventData);
        const account = await this.getAccountByCode(template.accountCode);
        const costCenter = template.costCenterCode 
          ? await this.getCostCenterByCode(template.costCenterCode)
          : null;
        
        const debitAmount = template.type === 'debit' ? amount : 0;
        const creditAmount = template.type === 'credit' ? amount : 0;
        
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
            line_description: template.description || account.account_name
          });
          
        totalDebit += debitAmount;
        totalCredit += creditAmount;
      }
      
      // 3. Validar balanceamento
      if (Math.abs(totalDebit - totalCredit) > 0.01) {
        throw new Error(`Unbalanced entry: Debit ${totalDebit}, Credit ${totalCredit}`);
      }
      
      // 4. Atualizar totais e postar
      await supabase
        .from('accounting_entries')
        .update({
          total_debit: totalDebit,
          total_credit: totalCredit,
          status: 'posted',
          posted_at: new Date().toISOString(),
          posted_by: eventData.userId
        })
        .eq('id', entry.id);
        
      // 5. Atualizar saldos das contas
      await this.updateAccountBalances(entry.id);
      
      logger.info('Accounting rule executed successfully', {
        tenantId: this.tenantId,
        ruleId: rule.id,
        entryId: entry.id,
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
  
  private evaluateFormula(formula: string, eventData: any): number {
    // Implementar avaliador de fórmulas simples
    // Suporta: amount, amount * 0.05, amount / installments, etc.
    
    if (formula === 'amount') {
      return parseFloat(eventData.amount || 0);
    }
    
    // Substituir variáveis pelos valores reais
    let expression = formula;
    for (const [key, value] of Object.entries(eventData)) {
      expression = expression.replace(new RegExp(key, 'g'), String(value));
    }
    
    try {
      // CUIDADO: eval é perigoso em produção!
      // Em produção, usar um parser matemático seguro
      return eval(expression);
    } catch (error) {
      logger.error('Error evaluating formula', error as Error, { formula, eventData });
      return 0;
    }
  }
  
  private buildDescription(rule: AccountingRule, eventData: any): string {
    const templates = {
      payment_received: `Recebimento - ${eventData.customerName} - ${eventData.description}`,
      payment_made: `Pagamento - ${eventData.supplierName} - ${eventData.description}`,
      nfse_issued: `Emissão NFS-e ${eventData.nfseNumber}`,
      nfe_imported: `Compra NFe ${eventData.nfeNumber}`
    };
    
    return templates[rule.triggerEvent as keyof typeof templates] || rule.rule_name;
  }
  
  private async getAccountByCode(accountCode: string) {
    const { data: account } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('account_code', accountCode)
      .eq('active', true)
      .single();
      
    if (!account) {
      throw new Error(`Account not found: ${accountCode}`);
    }
    
    return account;
  }
  
  private async getCostCenterByCode(costCenterCode: string) {
    const { data: costCenter } = await supabase
      .from('cost_centers')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('code', costCenterCode)
      .eq('active', true)
      .single();
      
    return costCenter;
  }
  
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
  
  private async updateAccountBalances(entryId: string): Promise<void> {
    // Implementar atualização de saldos das contas
    // Para cada linha do lançamento, atualizar o saldo da conta
    const today = new Date().toISOString().split('T')[0];
    
    const { data: lines } = await supabase
      .from('accounting_entry_lines')
      .select(`
        account_id,
        cost_center_id,
        debit_amount,
        credit_amount,
        chart_of_accounts (
          normal_balance
        )
      `)
      .eq('accounting_entry_id', entryId);
      
    if (!lines) return;
    
    for (const line of lines) {
      const balanceChange = line.chart_of_accounts.normal_balance === 'debit'
        ? line.debit_amount - line.credit_amount
        : line.credit_amount - line.debit_amount;
        
      // Upsert do saldo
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
  }
}

export { AccountingEngineService };
```

### **Regras Contábeis Padrão**
```sql
-- Inserir regras contábeis básicas para clínicas

-- 1. Recebimento de venda de serviços
INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries) VALUES
('tenant_id_aqui', 'payment_received', 'Recebimento de Serviços', 'Lançamento de recebimento de prestação de serviços', '[
  {"type": "debit", "account_code": "1.1.1.01", "formula": "amount", "description": "Caixa"},
  {"type": "credit", "account_code": "3.1.1.01", "formula": "amount", "description": "Receita de Serviços", "cost_center_code": "CLINICO"}
]');

-- 2. Pagamento de fornecedor
INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries) VALUES
('tenant_id_aqui', 'payment_made', 'Pagamento Fornecedor', 'Pagamento de compras/fornecedores', '[
  {"type": "debit", "account_code": "4.1.1.01", "formula": "amount", "description": "Despesas Operacionais"},
  {"type": "credit", "account_code": "1.1.1.01", "formula": "amount", "description": "Caixa"}
]');

-- 3. Emissão de NFS-e (reconhecimento de receita)
INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries) VALUES
('tenant_id_aqui', 'nfse_issued', 'Reconhecimento de Receita', 'Reconhecimento de receita pela emissão da NFS-e', '[
  {"type": "debit", "account_code": "1.2.1.01", "formula": "amount", "description": "Clientes a Receber"},
  {"type": "credit", "account_code": "3.1.1.01", "formula": "amount", "description": "Receita de Serviços"},
  {"type": "debit", "account_code": "4.2.1.01", "formula": "amount * 0.05", "description": "ISS a Recolher"},
  {"type": "credit", "account_code": "2.1.1.05", "formula": "amount * 0.05", "description": "ISS a Pagar"}
]');
```

---

## ✅ **CRITÉRIOS DE ACEITE**

### **Motor Contábil**
- [ ] Configuração de regras De-Para via interface
- [ ] Lançamentos automáticos balanceados (débito = crédito)
- [ ] Plano de contas brasileiro padrão implementado
- [ ] Centros de custo funcionais
- [ ] Relatórios de balancete e DRE por período
- [ ] Auditoria completa de todos os lançamentos

---

## 📦 **ENTREGÁVEIS DA SPRINT 4**

### **Backend**
- [ ] AccountingEngineService completo
- [ ] Triggers automáticos para eventos financeiros
- [ ] Stored procedures para performance de saldos
- [ ] Migrações com plano de contas padrão

### **Frontend**
- [ ] Interface de configuração de regras contábeis
- [ ] Relatório de balancete interativo
- [ ] DRE por centro de custo
- [ ] Dashboard contábil com métricas

---

**🎯 SPRINT 4 = INTELIGÊNCIA CONTÁBIL**

Sistema com **automação contábil total** e **compliance** fiscal brasileiro.

**Status**: ✅ Pronto para execução.
