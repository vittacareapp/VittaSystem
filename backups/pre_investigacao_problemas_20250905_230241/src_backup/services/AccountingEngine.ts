import { supabase } from '../lib/supabase';

/**
 * Motor Contábil Inteligente - VittaSystem
 * Baseado em partidas dobradas e regras brasileiras
 * Inspirado em bibliotecas como medici-money e plain-text-accounting
 */

export interface AccountingEntry {
  type: 'DEBIT' | 'CREDIT';
  account_code: string;
  account_name?: string;
  value: number;
  description: string;
  cost_center_id?: string;
  result_center_id?: string;
}

export interface AccountingTransaction {
  id?: string;
  tenant_id: string;
  transaction_date: string;
  description: string;
  reference_type: 'SALE' | 'PURCHASE' | 'PAYMENT' | 'RECEIPT' | 'NFE' | 'ADJUSTMENT';
  reference_id: string;
  entries: AccountingEntry[];
  total_debit: number;
  total_credit: number;
  balanced: boolean;
}

export interface AccountingRule {
  id?: string;
  tenant_id: string;
  rule_name: string;
  trigger_event: string;
  conditions: Record<string, any>;
  entry_templates: {
    debit_account: string;
    credit_account: string;
    value_formula: string;
    description_template: string;
    cost_center_rule?: string;
  }[];
  active: boolean;
}

export class AccountingEngine {
  private tenantId: string;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  /**
   * Processar evento e criar lançamentos automáticos
   * Baseado em regras pré-configuradas
   */
  async processEvent(
    eventType: string, 
    eventData: Record<string, any>
  ): Promise<AccountingTransaction> {
    console.log(`⚙️ Processando evento contábil: ${eventType}`, eventData);

    try {
      // 1. Buscar regras aplicáveis
      const rules = await this.getApplicableRules(eventType, eventData);
      
      if (rules.length === 0) {
        throw new Error(`Nenhuma regra contábil encontrada para evento: ${eventType}`);
      }

      // 2. Aplicar primeira regra encontrada (por prioridade)
      const rule = rules[0];
      const entries = await this.applyRule(rule, eventData);

      // 3. Validar partidas dobradas
      const transaction = this.validateDoubleEntry(entries, eventType, eventData);

      // 4. Salvar lançamentos
      const savedTransaction = await this.saveTransaction(transaction);

      console.log(`✅ Lançamento contábil criado:`, savedTransaction.id);
      return savedTransaction;

    } catch (error) {
      console.error(`❌ Erro no motor contábil:`, error);
      throw error;
    }
  }

  /**
   * Buscar regras aplicáveis ao evento
   */
  private async getApplicableRules(
    eventType: string, 
    eventData: Record<string, any>
  ): Promise<AccountingRule[]> {
    
    const { data, error } = await supabase
      .from('accounting_rules')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('trigger_event', eventType)
      .eq('active', true)
      .order('priority');

    if (error) throw error;

    // Filtrar por condições específicas
    const applicableRules = (data || []).filter(rule => {
      return this.matchConditions(rule.event_conditions || {}, eventData);
    });

    return applicableRules;
  }

  /**
   * Verificar se condições da regra são atendidas
   */
  private matchConditions(
    conditions: Record<string, any>, 
    eventData: Record<string, any>
  ): boolean {
    
    if (!conditions || Object.keys(conditions).length === 0) {
      return true; // Regra geral
    }

    for (const [key, expectedValue] of Object.entries(conditions)) {
      if (key === 'categoria_item') {
        if (eventData.categoria !== expectedValue) return false;
      } else if (key === 'cfop_codes') {
        if (!expectedValue.includes(eventData.cfop_code)) return false;
      } else if (key === 'valor_minimo') {
        if (eventData.valor < expectedValue) return false;
      } else if (key === 'payment_methods') {
        if (!expectedValue.includes(eventData.payment_method)) return false;
      }
    }

    return true;
  }

  /**
   * Aplicar regra e gerar lançamentos
   */
  private async applyRule(
    rule: AccountingRule, 
    eventData: Record<string, any>
  ): Promise<AccountingEntry[]> {
    
    const entries: AccountingEntry[] = [];

    for (const template of rule.entry_templates) {
      // Calcular valor usando fórmula
      const value = this.calculateValue(template.value_formula, eventData);
      
      // Resolver descrição com template
      const description = this.resolveTemplate(template.description_template, eventData);
      
      // Buscar nome da conta
      const accountName = await this.getAccountName(template.debit_account);

      // Criar lançamento débito
      entries.push({
        type: 'DEBIT',
        account_code: template.debit_account,
        account_name: accountName,
        value: value,
        description: description,
        cost_center_id: eventData.cost_center_id,
        result_center_id: eventData.result_center_id
      });

      // Criar lançamento crédito
      const creditAccountName = await this.getAccountName(template.credit_account);
      entries.push({
        type: 'CREDIT',
        account_code: template.credit_account,
        account_name: creditAccountName,
        value: value,
        description: description,
        cost_center_id: eventData.cost_center_id,
        result_center_id: eventData.result_center_id
      });
    }

    return entries;
  }

  /**
   * Calcular valor usando fórmula
   */
  private calculateValue(formula: string, eventData: Record<string, any>): number {
    // Fórmulas suportadas: valor_total, valor_liquido, iss_valor, etc.
    switch (formula) {
      case 'valor_total':
        return eventData.valor_total || eventData.valor || 0;
      case 'valor_liquido':
        return eventData.valor_liquido || eventData.valor || 0;
      case 'iss_valor':
        return eventData.iss_valor || (eventData.valor * 0.05) || 0;
      case 'icms_valor':
        return eventData.icms_valor || 0;
      case 'valor_produtos':
        return eventData.valor_produtos || eventData.valor || 0;
      case 'valor_recebido':
        return eventData.valor_recebido || eventData.valor || 0;
      case 'valor_pago':
        return eventData.valor_pago || eventData.valor || 0;
      default:
        return eventData[formula] || 0;
    }
  }

  /**
   * Resolver template de descrição
   */
  private resolveTemplate(template: string, eventData: Record<string, any>): string {
    let description = template;
    
    // Substituir placeholders
    description = description.replace(/\{\{patient_name\}\}/g, eventData.patient_name || 'Paciente');
    description = description.replace(/\{\{supplier_name\}\}/g, eventData.supplier_name || 'Fornecedor');
    description = description.replace(/\{\{professional_name\}\}/g, eventData.professional_name || 'Profissional');
    description = description.replace(/\{\{service_category\}\}/g, eventData.categoria || 'Serviço');

    return description;
  }

  /**
   * Buscar nome da conta contábil
   */
  private async getAccountName(accountCode: string): Promise<string> {
    const { data } = await supabase
      .from('chart_of_accounts')
      .select('name')
      .eq('tenant_id', this.tenantId)
      .eq('code', accountCode)
      .single();

    return data?.name || `Conta ${accountCode}`;
  }

  /**
   * Validar partidas dobradas (débito = crédito)
   */
  private validateDoubleEntry(
    entries: AccountingEntry[], 
    eventType: string, 
    eventData: Record<string, any>
  ): AccountingTransaction {
    
    const totalDebit = entries
      .filter(e => e.type === 'DEBIT')
      .reduce((sum, e) => sum + e.value, 0);
    
    const totalCredit = entries
      .filter(e => e.type === 'CREDIT')
      .reduce((sum, e) => sum + e.value, 0);

    const balanced = Math.abs(totalDebit - totalCredit) < 0.01; // Tolerância centavos

    if (!balanced) {
      console.warn(`⚠️ Lançamento desbalanceado: D:${totalDebit} C:${totalCredit}`);
    }

    return {
      tenant_id: this.tenantId,
      transaction_date: new Date().toISOString().split('T')[0],
      description: `${eventType} - ${eventData.description || 'Lançamento automático'}`,
      reference_type: this.mapEventToReferenceType(eventType),
      reference_id: eventData.id || '',
      entries: entries,
      total_debit: totalDebit,
      total_credit: totalCredit,
      balanced: balanced
    };
  }

  /**
   * Mapear tipo de evento para tipo de referência
   */
  private mapEventToReferenceType(eventType: string): AccountingTransaction['reference_type'] {
    const mapping: Record<string, AccountingTransaction['reference_type']> = {
      'VENDA_SERVICO': 'SALE',
      'COMPRA_MATERIAL': 'PURCHASE',
      'RECEBIMENTO_CLIENTE': 'RECEIPT',
      'PAGAMENTO_FORNECEDOR': 'PAYMENT',
      'NFE_ENTRADA': 'NFE'
    };

    return mapping[eventType] || 'ADJUSTMENT';
  }

  /**
   * Salvar transação no banco
   */
  private async saveTransaction(transaction: AccountingTransaction): Promise<AccountingTransaction> {
    // 1. Criar entrada principal
    const { data: entryData, error: entryError } = await supabase
      .from('accounting_entries')
      .insert({
        tenant_id: transaction.tenant_id,
        entry_number: await this.generateEntryNumber(),
        entry_date: transaction.transaction_date,
        description: transaction.description,
        total_debit: transaction.total_debit,
        total_credit: transaction.total_credit,
        entry_type: transaction.reference_type,
        reference_id: transaction.reference_id,
        balanced: transaction.balanced,
        status: 'POSTED'
      })
      .select()
      .single();

    if (entryError) throw entryError;

    // 2. Criar detalhes dos lançamentos
    for (const entry of transaction.entries) {
      await supabase
        .from('accounting_entry_lines')
        .insert({
          tenant_id: transaction.tenant_id,
          entry_id: entryData.id,
          account_code: entry.account_code,
          account_name: entry.account_name,
          entry_type: entry.type,
          amount: entry.value,
          description: entry.description,
          cost_center_id: entry.cost_center_id,
          result_center_id: entry.result_center_id
        });
    }

    return {
      ...transaction,
      id: entryData.id
    };
  }

  /**
   * Gerar número sequencial do lançamento
   */
  private async generateEntryNumber(): Promise<string> {
    const year = new Date().getFullYear();
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    
    const { count } = await supabase
      .from('accounting_entries')
      .select('*', { count: 'exact', head: true })
      .eq('tenant_id', this.tenantId)
      .gte('entry_date', `${year}-${month}-01`)
      .lt('entry_date', `${year}-${month === '12' ? year + 1 : year}-${month === '12' ? '01' : String(parseInt(month) + 1).padStart(2, '0')}-01`);

    const sequencial = String((count || 0) + 1).padStart(4, '0');
    return `LC-${year}${month}-${sequencial}`;
  }

  /**
   * Criar regra contábil personalizada
   */
  async createAccountingRule(rule: Omit<AccountingRule, 'id' | 'tenant_id'>): Promise<string> {
    const { data, error } = await supabase
      .from('accounting_rules')
      .insert({
        tenant_id: this.tenantId,
        trigger_event: rule.trigger_event,
        rule_name: rule.rule_name,
        rule_description: rule.rule_name,
        event_conditions: JSON.stringify(rule.conditions),
        journal_entries: JSON.stringify(rule.entry_templates),
        active: rule.active,
        priority: 1
      })
      .select()
      .single();

    if (error) throw error;
    return data.id;
  }

  /**
   * Buscar regras existentes
   */
  async getAccountingRules(): Promise<AccountingRule[]> {
    const { data, error } = await supabase
      .from('accounting_rules')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .order('priority');

    if (error) throw error;

    return (data || []).map(rule => ({
      id: rule.id,
      tenant_id: rule.tenant_id,
      rule_name: rule.rule_name,
      trigger_event: rule.trigger_event,
      conditions: rule.event_conditions || {},
      entry_templates: JSON.parse(rule.journal_entries || '[]'),
      active: rule.active
    }));
  }

  /**
   * Validar balancete (todos os lançamentos)
   */
  async validateGeneralLedger(dateFrom?: string, dateTo?: string): Promise<{
    balanced: boolean;
    total_debit: number;
    total_credit: number;
    difference: number;
    entries_count: number;
  }> {
    
    const startDate = dateFrom || `${new Date().getFullYear()}-01-01`;
    const endDate = dateTo || new Date().toISOString().split('T')[0];

    const { data, error } = await supabase
      .from('accounting_entries')
      .select('total_debit, total_credit')
      .eq('tenant_id', this.tenantId)
      .gte('entry_date', startDate)
      .lte('entry_date', endDate)
      .eq('status', 'POSTED');

    if (error) throw error;

    const totals = (data || []).reduce(
      (acc, entry) => ({
        debit: acc.debit + (entry.total_debit || 0),
        credit: acc.credit + (entry.total_credit || 0),
        count: acc.count + 1
      }),
      { debit: 0, credit: 0, count: 0 }
    );

    const difference = Math.abs(totals.debit - totals.credit);
    const balanced = difference < 0.01; // Tolerância de 1 centavo

    return {
      balanced: balanced,
      total_debit: totals.debit,
      total_credit: totals.credit,
      difference: difference,
      entries_count: totals.count
    };
  }

  /**
   * Gerar preview de lançamento sem salvar
   */
  async previewTransaction(
    eventType: string,
    eventData: Record<string, any>
  ): Promise<AccountingEntry[]> {
    
    const rules = await this.getApplicableRules(eventType, eventData);
    
    if (rules.length === 0) {
      return [];
    }

    return await this.applyRule(rules[0], eventData);
  }

  /**
   * Buscar plano de contas para dropdown
   */
  async getChartOfAccounts(): Promise<Array<{
    code: string;
    name: string;
    type: string;
    accepts_entry: boolean;
  }>> {
    
    const { data, error } = await supabase
      .from('chart_of_accounts')
      .select('code, name, type, accepts_entry')
      .eq('tenant_id', this.tenantId)
      .eq('accepts_entry', true)
      .eq('active', true)
      .order('code');

    if (error) throw error;
    return data || [];
  }

  /**
   * Buscar centros de resultado para dropdown
   */
  async getResultCenters(): Promise<Array<{
    id: string;
    name: string;
    code: string;
    specialty: string;
  }>> {
    
    const { data, error } = await supabase
      .from('result_centers')
      .select('id, name, code, specialty')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .order('name');

    if (error) throw error;
    return data || [];
  }

  /**
   * Eventos pré-definidos do sistema
   */
  static getSystemEvents(): Array<{
    event_type: string;
    description: string;
    typical_data: Record<string, any>;
  }> {
    return [
      {
        event_type: 'VENDA_SERVICO',
        description: 'Venda de serviços (consultas, procedimentos)',
        typical_data: {
          valor_total: 150.00,
          categoria: 'SERVICO_ODONTO',
          patient_name: 'Paciente Demo',
          professional_name: 'Dr. Dentista Demo'
        }
      },
      {
        event_type: 'COMPRA_MATERIAL',
        description: 'Compra de materiais e medicamentos',
        typical_data: {
          valor_total: 500.00,
          categoria: 'MATERIAL_ODONTO',
          supplier_name: 'Fornecedor Demo',
          cfop_code: '1556'
        }
      },
      {
        event_type: 'RECEBIMENTO_CLIENTE',
        description: 'Recebimento de pagamento de cliente',
        typical_data: {
          valor_recebido: 150.00,
          payment_method: 'PIX',
          patient_name: 'Paciente Demo'
        }
      },
      {
        event_type: 'PAGAMENTO_FORNECEDOR',
        description: 'Pagamento a fornecedor',
        typical_data: {
          valor_pago: 500.00,
          payment_method: 'TRANSFERENCIA',
          supplier_name: 'Fornecedor Demo'
        }
      },
      {
        event_type: 'NFE_ENTRADA',
        description: 'Processamento NFe de entrada',
        typical_data: {
          valor_total: 1000.00,
          valor_produtos: 850.00,
          icms_valor: 150.00,
          supplier_name: 'Fornecedor NFe',
          cfop_code: '1102'
        }
      }
    ];
  }
}
