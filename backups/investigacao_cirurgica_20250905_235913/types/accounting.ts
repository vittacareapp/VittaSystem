// Tipos para o sistema contábil, orçamentário e de vendas

export interface ChartOfAccounts {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  type: 'SINTETICA' | 'ANALITICA';
  nature: 'DEBITO' | 'CREDITO';
  class: 'ATIVO' | 'PASSIVO' | 'PATRIMONIO' | 'RECEITA' | 'DESPESA';
  group: string;
  subgroup: string;
  parent_id?: string;
  level: number;
  accepts_entry: boolean;
  cosif_code?: string;
  rfb_code?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// Interface expandida para Enterprise Chart of Accounts
export interface EnterpriseChartOfAccounts extends ChartOfAccounts {
  category: 'OPERACIONAL' | 'ADMINISTRATIVA' | 'FINANCEIRA' | 'TRIBUTARIA';
  speciality_mapping?: string[]; // Para mapping automático com especialidades
  tuss_mapping?: string[]; // Para mapping automático com códigos TUSS
  result_center_id?: string; // Vinculação com centro de resultado padrão
  subconta_type?: 'PACIENTE' | 'FORNECEDOR' | 'CLIENTE' | 'PROFISSIONAL' | 'NONE';
  allows_subaccounts: boolean; // Se permite subcontas
  is_consolidation: boolean; // Se é conta de consolidação
  balance_sheet_group?: 'CIRCULANTE' | 'NAO_CIRCULANTE' | 'REALIZAVEL_LONGO_PRAZO';
  dre_group?: 'RECEITA_BRUTA' | 'DEDUCOES' | 'RECEITA_LIQUIDA' | 'CMV' | 'LUCRO_BRUTO' | 'DESPESAS_OPERACIONAIS' | 'EBITDA' | 'DEPRECIACAO' | 'EBIT' | 'RESULTADO_FINANCEIRO' | 'LAIR' | 'IMPOSTOS' | 'LUCRO_LIQUIDO';
}

// Interface para subcontas (pacientes, fornecedores, etc.)
export interface AccountSubledger {
  id: string;
  tenant_id: string;
  chart_account_id: string;
  entity_type: 'PACIENTE' | 'FORNECEDOR' | 'CLIENTE' | 'PROFISSIONAL';
  entity_id: string;
  entity_name: string;
  entity_document: string;
  current_balance: number;
  last_movement_date?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  chart_account?: ChartOfAccounts;
}

// Interface para lançamentos contábeis expandidos
export interface EnhancedJournalEntry extends JournalEntry {
  account_subledger_id?: string; // Referência para subconta
  result_center_id?: string; // Centro de resultado obrigatório
  entity_type?: 'PACIENTE' | 'FORNECEDOR' | 'CLIENTE' | 'PROFISSIONAL';
  entity_id?: string;
  entity_name?: string;
  professional_id?: string; // Para controle de comissões
  speciality?: string; // Para análises por especialidade
  tuss_code?: string; // Para rastreabilidade de procedimentos
  account_subledger?: AccountSubledger;
}

// Interface para relatórios detalhados por subconta
export interface SubledgerReport {
  chart_account_id: string;
  chart_account_code: string;
  chart_account_name: string;
  entity_type: 'PACIENTE' | 'FORNECEDOR' | 'CLIENTE' | 'PROFISSIONAL';
  entity_id: string;
  entity_name: string;
  entity_document: string;
  opening_balance: number;
  total_debits: number;
  total_credits: number;
  closing_balance: number;
  last_movement_date?: string;
  movements: {
    date: string;
    entry_number: string;
    description: string;
    debit_amount: number;
    credit_amount: number;
    balance: number;
    result_center_name?: string;
  }[];
}

// Interface para classificação automática de contas
export interface AccountClassificationRule {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  criteria_type: 'TUSS_CODE' | 'SERVICE_NAME' | 'SPECIALITY' | 'ENTITY_TYPE' | 'AMOUNT_RANGE';
  criteria_value: string;
  criteria_operator: 'EQUALS' | 'CONTAINS' | 'STARTS_WITH' | 'REGEX' | 'RANGE';
  target_chart_account_id: string;
  target_result_center_id?: string;
  priority: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  target_chart_account?: ChartOfAccounts;
}

// FASE 3 - MEIOS DE PAGAMENTO INTERFACES
export interface PaymentMethod {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  type: 'DINHEIRO' | 'PIX' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'TRANSFERENCIA' | 'BOLETO' | 'CHEQUE' | 'FINANCIAMENTO' | 'CONVENIO' | 'OUTROS';
  category: 'VISTA' | 'PRAZO' | 'PARCELADO';
  tax_rate?: number; // Taxa em %
  installments_limit?: number; // Limite de parcelas
  settlement_days: number; // Dias para liquidação
  chart_account_id?: string; // Conta contábil para lançamento
  bank_account_id?: string; // Conta bancária vinculada
  active: boolean;
  is_default: boolean;
  requires_authorization: boolean;
  created_at: string;
  updated_at: string;
  chart_account?: ChartOfAccounts;
}

export interface BankAccount {
  id: string;
  tenant_id: string;
  bank_code: string;
  bank_name: string;
  agency: string;
  account_number: string;
  account_type: 'CORRENTE' | 'POUPANCA' | 'APLICACAO';
  holder_name: string;
  holder_document: string;
  initial_balance: number;
  current_balance: number;
  chart_account_id: string; // Conta contábil vinculada
  is_main: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
  chart_account?: ChartOfAccounts;
}

export interface PaymentTransaction {
  id: string;
  tenant_id: string;
  transaction_number: string;
  payment_method_id: string;
  bank_account_id?: string;
  source_type: 'VENDA' | 'CONTA_RECEBER' | 'CONTA_PAGAR' | 'TRANSFERENCIA' | 'AJUSTE';
  source_id: string;
  transaction_type: 'ENTRADA' | 'SAIDA' | 'TRANSFERENCIA';
  amount: number;
  tax_amount?: number;
  net_amount: number;
  installments?: number;
  installment_number?: number;
  due_date: string;
  payment_date?: string;
  status: 'PENDENTE' | 'PROCESSANDO' | 'CONFIRMADO' | 'REJEITADO' | 'CANCELADO';
  external_id?: string; // ID do gateway de pagamento
  reconciliation_status: 'PENDENTE' | 'CONCILIADO' | 'DIVERGENTE';
  observations?: string;
  created_at: string;
  updated_at: string;
  payment_method?: PaymentMethod;
  bank_account?: BankAccount;
}

export interface PaymentConfiguration {
  id: string;
  tenant_id: string;
  payment_method_id: string;
  gateway_provider?: 'MERCADOPAGO' | 'PAGARME' | 'STONE' | 'CIELO' | 'GETNET' | 'OUTROS';
  gateway_config?: {
    api_key?: string;
    secret_key?: string;
    merchant_id?: string;
    environment: 'SANDBOX' | 'PRODUCTION';
  };
  automatic_reconciliation: boolean;
  notification_webhook?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  payment_method?: PaymentMethod;
}

// FASE 4 - TUSS COMPLETO INTERFACES  
export interface TussService {
  id: string;
  tenant_id?: string;
  tuss_code: string;
  cbhpm_code?: string;
  sus_code?: string;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  specialty: 'ODONTOLOGIA' | 'MEDICINA' | 'FISIOTERAPIA' | 'FONOAUDIOLOGIA' | 'PSICOLOGIA' | 'NUTRIÇÃO' | 'RADIOLOGIA' | 'LABORATORIO' | 'OUTROS';
  procedure_type: 'CONSULTA' | 'PROCEDIMENTO' | 'EXAME' | 'CIRURGIA' | 'TERAPIA' | 'DIAGNOSTICO';
  complexity_level: 'BAIXA' | 'MEDIA' | 'ALTA' | 'MUITO_ALTA';
  reference_price?: number;
  clinic_price?: number;
  duration_minutes?: number;
  age_restriction?: string;
  gender_restriction?: 'M' | 'F' | 'AMBOS';
  frequency_limit?: number;
  requires_authorization: boolean;
  requires_anesthesia: boolean;
  is_official: boolean;
  active: boolean;
  result_center_mapping?: string; // Mapeamento automático para centro resultado
  chart_account_mapping?: string; // Mapeamento automático para conta contábil
  created_at: string;
  updated_at: string;
}

export interface TussImportTemplate {
  id: string;
  tenant_id: string;
  name: string;
  specialty: string;
  total_services: number;
  imported_services: number;
  status: 'PENDENTE' | 'PROCESSANDO' | 'CONCLUIDO' | 'ERRO';
  import_date?: string;
  error_log?: string;
  created_at: string;
  updated_at: string;
}

// FASE 5 - ORÇAMENTO ENTERPRISE INTERFACES
export interface EnterpriseQuote {
  id: string;
  tenant_id: string;
  quote_number: string;
  customer_id: string;
  patient_name: string;
  patient_document: string;
  patient_phone?: string;
  patient_email?: string;
  professional_id: string;
  specialty: string;
  result_center_id: string;
  total_amount: number;
  discount_amount: number;
  tax_amount: number;
  net_amount: number;
  payment_terms: string;
  payment_method_id?: string;
  installments_count: number;
  validity_date: string;
  status: 'RASCUNHO' | 'ANALISE' | 'APROVADO' | 'REJEITADO' | 'ENVIADO' | 'ACEITO' | 'EXPIRADO' | 'CONVERTIDO';
  approval_workflow_status?: 'PENDENTE' | 'APROVADO' | 'REJEITADO';
  approved_by?: string;
  approved_at?: string;
  rejection_reason?: string;
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  quote_items?: EnterpriseQuoteItem[];
  classification_rules?: QuoteClassificationResult[];
}

export interface EnterpriseQuoteItem {
  id: string;
  tenant_id: string;
  quote_id: string;
  tuss_service_id: string;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  tax_percent: number;
  total_price: number;
  chart_account_id?: string; // Classificação automática
  result_center_id?: string; // Centro resultado automático
  observations?: string;
  created_at: string;
  tuss_service?: TussService;
  chart_account?: ChartOfAccounts;
}

export interface QuoteClassificationResult {
  id: string;
  quote_item_id: string;
  classification_rule_id: string;
  original_account_id?: string;
  suggested_account_id: string;
  original_result_center_id?: string;
  suggested_result_center_id: string;
  confidence_score: number;
  applied: boolean;
  applied_by?: string;
  applied_at?: string;
}

export interface QuoteApprovalWorkflow {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  approval_rules: {
    min_amount?: number;
    max_amount?: number;
    margin_threshold?: number;
    requires_approval: boolean;
    approver_role: string;
    auto_approve_below?: number;
  }[];
  active: boolean;
  created_at: string;
  updated_at: string;
}

// FASE 6 - CONTRATOS ENTERPRISE INTERFACES
export interface EnterpriseContract {
  id: string;
  tenant_id: string;
  contract_number: string;
  contract_type: 'TRATAMENTO' | 'MANUTENCAO' | 'ORTODONTICO' | 'IMPLANTE' | 'PROTESE' | 'ESTETICO' | 'OUTROS';
  quote_id?: string;
  customer_id: string;
  patient_name: string;
  patient_document: string;
  patient_birth_date: string;
  legal_representative?: {
    name: string;
    document: string;
    relationship: string;
  };
  professional_id: string;
  specialty: string;
  result_center_id: string;
  total_value: number;
  discount_value: number;
  net_value: number;
  start_date: string;
  end_date: string;
  payment_method_id: string;
  payment_terms: string;
  installments_count: number;
  sessions_total?: number;
  sessions_used?: number;
  status: 'RASCUNHO' | 'ATIVO' | 'SUSPENSO' | 'ENCERRADO' | 'CANCELADO' | 'RESCINDIDO';
  contract_template_id: string;
  contract_content: string; // HTML/Markdown do contrato
  digital_signature_status: 'PENDENTE' | 'ASSINADO_PACIENTE' | 'ASSINADO_RESPONSAVEL' | 'ASSINADO_PROFISSIONAL' | 'COMPLETO' | 'REJEITADO';
  signed_at?: string;
  compliance_checklist: {
    lgpd_consent: boolean;
    cdc_clauses: boolean;
    right_of_withdrawal: boolean;
    warranty_terms: boolean;
    risk_disclosure: boolean;
  };
  automatic_billing: boolean;
  warranty_period_months?: number;
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  contract_items?: EnterpriseContractItem[];
  contract_template?: ContractTemplate;
  payment_method?: PaymentMethod;
}

export interface EnterpriseContractItem {
  id: string;
  tenant_id: string;
  contract_id: string;
  tuss_service_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  sessions_total?: number;
  sessions_used?: number;
  completion_percentage: number;
  warranty_months?: number;
  created_at: string;
  tuss_service?: TussService;
}

export interface ContractTemplate {
  id: string;
  tenant_id: string;
  name: string;
  specialty: string;
  contract_type: 'TRATAMENTO' | 'MANUTENCAO' | 'ORTODONTICO' | 'IMPLANTE' | 'PROTESE' | 'ESTETICO' | 'OUTROS';
  template_content: string; // HTML/Markdown
  variables: {
    name: string;
    type: 'TEXT' | 'NUMBER' | 'DATE' | 'CURRENCY' | 'BOOLEAN';
    required: boolean;
    default_value?: string;
  }[];
  legal_compliance: {
    lgpd_compliant: boolean;
    cdc_compliant: boolean;
    anvisa_compliant: boolean;
    cfo_compliant: boolean;
  };
  version: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface DigitalSignature {
  id: string;
  tenant_id: string;
  contract_id: string;
  signer_type: 'PACIENTE' | 'RESPONSAVEL_LEGAL' | 'PROFISSIONAL' | 'TESTEMUNHA';
  signer_name: string;
  signer_document: string;
  signer_email?: string;
  signature_method: 'DIGITAL' | 'ELETRONICA' | 'MANUSCRITA_DIGITALIZADA';
  signature_data?: string; // Base64 da assinatura
  ip_address: string;
  user_agent: string;
  geolocation?: string;
  signature_timestamp: string;
  certificate_data?: string; // Para assinatura digital com certificado
  verification_status: 'PENDENTE' | 'VALIDA' | 'INVALIDA' | 'EXPIRADA';
  created_at: string;
}

export interface CostCenter {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description?: string;
  type: 'ADMINISTRATIVO' | 'OPERACIONAL' | 'PROJETO' | 'UNIDADE';
  parent_id?: string;
  level: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AccountingEntry {
  id: string;
  tenant_id: string;
  entry_number: string;
  entry_date: string;
  description: string;
  total_debit: number;
  total_credit: number;
  entry_type: 'MANUAL' | 'AUTOMATICO' | 'AJUSTE' | 'ENCERRAMENTO';
  source_type?: 'CONTA_PAGAR' | 'CONTA_RECEBER' | 'PAGAMENTO' | 'VENDA' | 'COMPRA';
  source_id?: string;
  status: 'RASCUNHO' | 'CONFIRMADO' | 'CANCELADO';
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  journal_entries?: JournalEntry[];
}

export interface JournalEntry {
  id: string;
  tenant_id: string;
  accounting_entry_id: string;
  chart_account_id: string;
  cost_center_id?: string;
  debit_amount: number;
  credit_amount: number;
  description: string;
  line_number: number;
  created_at: string;
  chart_account?: ChartOfAccounts;
  cost_center?: CostCenter;
}

export interface Budget {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  year: number;
  version: 'ORIGINAL' | 'REVISADO' | 'REALIZADO';
  status: 'RASCUNHO' | 'APROVADO' | 'ATIVO' | 'ENCERRADO';
  start_date: string;
  end_date: string;
  created_by: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  budget_items?: BudgetItem[];
}

export interface BudgetItem {
  id: string;
  tenant_id: string;
  budget_id: string;
  chart_account_id: string;
  cost_center_id?: string;
  month: number;
  planned_amount: number;
  actual_amount: number;
  variance: number;
  variance_percent: number;
  created_at: string;
  updated_at: string;
  chart_account?: ChartOfAccounts;
  cost_center?: CostCenter;
}

export interface Service {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description?: string;
  type: 'CONSULTA' | 'PROCEDIMENTO' | 'EXAME' | 'PACOTE' | 'PLANO';
  category: string;
  unit_price: number;
  duration_minutes?: number;
  requires_authorization: boolean;
  ncm_code?: string;
  cfop_code?: string;
  tax_rate?: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ServicePrice {
  id: string;
  tenant_id: string;
  service_id: string;
  price_table_id: string;
  price: number;
  discount_percent?: number;
  valid_from: string;
  valid_until?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PriceTable {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  type: 'PARTICULAR' | 'CONVENIO' | 'EMPRESA' | 'PROMOCIONAL';
  customer_id?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  tenant_id: string;
  quote_number: string;
  customer_id: string;
  patient_name: string;
  patient_document: string;
  patient_phone?: string;
  patient_email?: string;
  total_amount: number;
  discount_amount: number;
  net_amount: number;
  payment_terms: string;
  installments_count: number;
  validity_date: string;
  status: 'RASCUNHO' | 'ENVIADO' | 'APROVADO' | 'REJEITADO' | 'EXPIRADO';
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  quote_items?: QuoteItem[];
  customer?: Customer;
}

export interface QuoteItem {
  id: string;
  tenant_id: string;
  quote_id: string;
  service_id: string;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  total_price: number;
  observations?: string;
  created_at: string;
  service?: Service;
}

export interface ServiceContract {
  id: string;
  tenant_id: string;
  contract_number: string;
  quote_id?: string;
  customer_id: string;
  patient_name: string;
  patient_document: string;
  total_value: number;
  start_date: string;
  end_date: string;
  payment_terms: string;
  installments_count: number;
  sessions_total?: number;
  sessions_used?: number;
  status: 'RASCUNHO' | 'ATIVO' | 'SUSPENSO' | 'ENCERRADO' | 'CANCELADO';
  contract_content: string;
  signature_status: 'PENDENTE' | 'ASSINADO' | 'REJEITADO';
  signed_at?: string;
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  contract_items?: ContractItem[];
  customer?: Customer;
}

export interface ContractItem {
  id: string;
  tenant_id: string;
  contract_id: string;
  service_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  sessions_total?: number;
  sessions_used?: number;
  created_at: string;
  service?: Service;
}

export interface Sale {
  id: string;
  tenant_id: string;
  sale_number: string;
  customer_id: string;
  contract_id?: string;
  patient_name: string;
  sale_date: string;
  total_amount: number;
  discount_amount: number;
  net_amount: number;
  payment_method: 'DINHEIRO' | 'PIX' | 'CARTAO_CREDITO' | 'CARTAO_DEBITO' | 'TRANSFERENCIA' | 'BOLETO';
  installments_count: number;
  status: 'PENDENTE' | 'CONFIRMADO' | 'CANCELADO';
  professional_id?: string;
  observations?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  sale_items?: SaleItem[];
  customer?: Customer;
}

export interface SaleItem {
  id: string;
  tenant_id: string;
  sale_id: string;
  service_id: string;
  quantity: number;
  unit_price: number;
  discount_percent: number;
  total_price: number;
  professional_id?: string;
  created_at: string;
  service?: Service;
}

// Relatórios contábeis
export interface BalanceSheet {
  assets: {
    current_assets: {
      cash_and_equivalents: number;
      accounts_receivable: number;
      inventory: number;
      other_current_assets: number;
      total: number;
    };
    non_current_assets: {
      property_plant_equipment: number;
      intangible_assets: number;
      other_non_current_assets: number;
      total: number;
    };
    total_assets: number;
  };
  liabilities: {
    current_liabilities: {
      accounts_payable: number;
      short_term_debt: number;
      accrued_expenses: number;
      other_current_liabilities: number;
      total: number;
    };
    non_current_liabilities: {
      long_term_debt: number;
      other_non_current_liabilities: number;
      total: number;
    };
    total_liabilities: number;
  };
  equity: {
    share_capital: number;
    retained_earnings: number;
    other_equity: number;
    total_equity: number;
  };
  total_liabilities_equity: number;
}

export interface IncomeStatement {
  revenue: {
    gross_revenue: number;
    deductions: number;
    net_revenue: number;
  };
  costs: {
    cost_of_goods_sold: number;
    gross_profit: number;
  };
  expenses: {
    operating_expenses: {
      administrative: number;
      selling: number;
      general: number;
      total: number;
    };
    financial_expenses: number;
    other_expenses: number;
    total_expenses: number;
  };
  ebitda: number;
  depreciation: number;
  ebit: number;
  financial_result: number;
  profit_before_taxes: number;
  taxes: number;
  net_profit: number;
}

export interface TrialBalance {
  account_code: string;
  account_name: string;
  opening_balance_debit: number;
  opening_balance_credit: number;
  period_debit: number;
  period_credit: number;
  closing_balance_debit: number;
  closing_balance_credit: number;
}

export interface GeneralLedger {
  account_code: string;
  account_name: string;
  entries: {
    date: string;
    entry_number: string;
    description: string;
    debit_amount: number;
    credit_amount: number;
    balance: number;
  }[];
  opening_balance: number;
  closing_balance: number;
}

// Configurações do tenant
export interface TenantSettings {
  id?: string;
  tenant_id: string;
  company_name: string;
  trade_name?: string;
  cnpj: string;
  ie?: string;
  im?: string;
  cnae: string;
  tax_regime: 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  address: {
    street: string;
    number: string;
    complement?: string;
    neighborhood: string;
    city: string;
    state: string;
    zip_code: string;
  };
  contact: {
    phone: string;
    email: string;
    website?: string;
  };
  nfe_settings: {
    certificate_path: string;
    certificate_password: string;
    environment: 'HOMOLOGACAO' | 'PRODUCAO';
    sequence_number: number;
  };
  accounting_settings: {
    fiscal_year_start: string;
    depreciation_method: 'LINEAR' | 'ACELERADA';
    inventory_method: 'FIFO' | 'LIFO' | 'MEDIA_PONDERADA';
  };
  created_at?: string;
  updated_at?: string;
}