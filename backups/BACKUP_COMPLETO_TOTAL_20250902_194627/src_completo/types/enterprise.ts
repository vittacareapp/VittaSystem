// Tipos para módulos empresariais avançados

// ===== ORÇAMENTO ORGANIZACIONAL =====
export interface OrganizationalBudget {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  fiscal_year: number;
  version: 'ORIGINAL' | 'REVISADO_1' | 'REVISADO_2' | 'REVISADO_3' | 'REALIZADO';
  status: 'RASCUNHO' | 'EM_APROVACAO' | 'APROVADO' | 'ATIVO' | 'ENCERRADO' | 'CANCELADO';
  start_date: string;
  end_date: string;
  total_revenue_budget: number;
  total_expense_budget: number;
  net_result_budget: number;
  approval_workflow: ApprovalWorkflow[];
  created_by: string;
  approved_by?: string;
  approved_at?: string;
  created_at: string;
  updated_at: string;
  budget_lines?: BudgetLine[];
}

export interface BudgetLine {
  id: string;
  tenant_id: string;
  budget_id: string;
  cost_center_id: string;
  account_id: string;
  category_id?: string;
  line_type: 'RECEITA' | 'DESPESA' | 'INVESTIMENTO';
  description: string;
  // Valores mensais
  jan_budget: number;
  feb_budget: number;
  mar_budget: number;
  apr_budget: number;
  may_budget: number;
  jun_budget: number;
  jul_budget: number;
  aug_budget: number;
  sep_budget: number;
  oct_budget: number;
  nov_budget: number;
  dec_budget: number;
  // Valores realizados
  jan_actual: number;
  feb_actual: number;
  mar_actual: number;
  apr_actual: number;
  may_actual: number;
  jun_actual: number;
  jul_actual: number;
  aug_actual: number;
  sep_actual: number;
  oct_actual: number;
  nov_actual: number;
  dec_actual: number;
  // Totais
  total_budget: number;
  total_actual: number;
  variance_amount: number;
  variance_percent: number;
  // Controles
  responsible_user_id?: string;
  approval_required: boolean;
  approval_limit?: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface ApprovalWorkflow {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  workflow_type: 'BUDGET' | 'EXPENSE' | 'PURCHASE' | 'CONTRACT' | 'PAYMENT';
  steps: ApprovalStep[];
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ApprovalStep {
  step_order: number;
  approver_role: string;
  approver_user_id?: string;
  approval_limit?: number;
  is_required: boolean;
  can_delegate: boolean;
  timeout_hours?: number;
}

// ===== PATRIMÔNIO =====
export interface Asset {
  id: string;
  tenant_id: string;
  asset_code: string;
  name: string;
  description?: string;
  category_id: string;
  subcategory?: string;
  acquisition_date: string;
  acquisition_value: number;
  current_value: number;
  depreciation_method: 'LINEAR' | 'ACELERADA' | 'SOMA_DIGITOS' | 'UNIDADES_PRODUCAO';
  useful_life_years: number;
  useful_life_months: number;
  residual_value: number;
  accumulated_depreciation: number;
  monthly_depreciation: number;
  // Localização e responsabilidade
  location_id?: string;
  responsible_user_id?: string;
  department_id?: string;
  // Status
  status: 'ATIVO' | 'INATIVO' | 'VENDIDO' | 'BAIXADO' | 'MANUTENCAO';
  condition: 'NOVO' | 'BOM' | 'REGULAR' | 'RUIM' | 'INUTILIZADO';
  // Dados fiscais
  ncm_code?: string;
  serial_number?: string;
  model?: string;
  brand?: string;
  supplier_id?: string;
  invoice_number?: string;
  // Seguros e garantias
  insurance_value?: number;
  insurance_company?: string;
  insurance_policy?: string;
  warranty_end_date?: string;
  // Manutenção
  last_maintenance_date?: string;
  next_maintenance_date?: string;
  maintenance_cost_ytd: number;
  // Auditoria
  last_inventory_date?: string;
  inventory_status: 'CONFERIDO' | 'PENDENTE' | 'DIVERGENCIA';
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface AssetCategory {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description?: string;
  parent_id?: string;
  depreciation_rate_annual: number;
  useful_life_default_years: number;
  account_asset_id: string; // Conta contábil do ativo
  account_depreciation_id: string; // Conta de depreciação acumulada
  account_expense_id: string; // Conta de despesa de depreciação
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AssetMovement {
  id: string;
  tenant_id: string;
  asset_id: string;
  movement_type: 'AQUISICAO' | 'TRANSFERENCIA' | 'BAIXA' | 'VENDA' | 'MANUTENCAO' | 'INVENTARIO';
  movement_date: string;
  from_location_id?: string;
  to_location_id?: string;
  from_responsible_id?: string;
  to_responsible_id?: string;
  value?: number;
  reason: string;
  document_reference?: string;
  authorized_by: string;
  created_at: string;
}

export interface AssetLocation {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description?: string;
  address?: string;
  responsible_user_id?: string;
  parent_location_id?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

// ===== NFe INTEGRADA =====
export interface NFe {
  id: string;
  tenant_id: string;
  nfe_number: number;
  nfe_series: number;
  nfe_key: string;
  issue_date: string;
  operation_type: 'VENDA' | 'DEVOLUCAO' | 'REMESSA' | 'RETORNO';
  customer_id: string;
  // Valores
  total_products: number;
  total_services: number;
  total_discount: number;
  total_freight: number;
  total_insurance: number;
  total_other_expenses: number;
  total_ipi: number;
  total_icms: number;
  total_pis: number;
  total_cofins: number;
  total_iss: number;
  total_nfe: number;
  // Status SEFAZ
  status: 'RASCUNHO' | 'ASSINADA' | 'ENVIADA' | 'AUTORIZADA' | 'CANCELADA' | 'INUTILIZADA';
  authorization_protocol?: string;
  authorization_date?: string;
  cancellation_reason?: string;
  cancellation_protocol?: string;
  // Dados adicionais
  operation_nature: string;
  payment_method: string;
  payment_condition: string;
  additional_info?: string;
  // Integração financeira
  account_receivable_id?: string;
  sale_id?: string;
  contract_id?: string;
  // XML e PDF
  xml_content?: string;
  pdf_path?: string;
  email_sent: boolean;
  email_sent_at?: string;
  created_by: string;
  created_at: string;
  updated_at: string;
  nfe_items?: NFe_Item[];
}

export interface NFe_Item {
  id: string;
  tenant_id: string;
  nfe_id: string;
  item_sequence: number;
  product_code?: string;
  service_code?: string;
  description: string;
  ncm_code?: string;
  cfop_code: string;
  unit: string;
  quantity: number;
  unit_value: number;
  total_value: number;
  discount_value: number;
  // Impostos
  icms_origin: string;
  icms_cst: string;
  icms_rate: number;
  icms_value: number;
  ipi_cst?: string;
  ipi_rate?: number;
  ipi_value?: number;
  pis_cst: string;
  pis_rate: number;
  pis_value: number;
  cofins_cst: string;
  cofins_rate: number;
  cofins_value: number;
  // ISS (para serviços)
  iss_rate?: number;
  iss_value?: number;
  service_list_code?: string;
  created_at: string;
}

// ===== RELATÓRIOS CONTÁBEIS =====
export interface AccountingReport {
  id: string;
  tenant_id: string;
  report_type: 'BALANCO' | 'DRE' | 'DFC' | 'DMPL' | 'DVA' | 'BALANCETE' | 'RAZAO' | 'DIARIO';
  report_name: string;
  reference_period: string;
  start_date: string;
  end_date: string;
  status: 'GERANDO' | 'CONCLUIDO' | 'ERRO';
  file_path?: string;
  file_size?: number;
  generated_by: string;
  generated_at: string;
  parameters: any;
  created_at: string;
}

export interface BalanceSheetDetailed {
  reference_date: string;
  assets: {
    current_assets: {
      cash_and_equivalents: {
        accounts: AccountBalance[];
        total: number;
      };
      accounts_receivable: {
        accounts: AccountBalance[];
        total: number;
      };
      inventory: {
        accounts: AccountBalance[];
        total: number;
      };
      prepaid_expenses: {
        accounts: AccountBalance[];
        total: number;
      };
      other_current_assets: {
        accounts: AccountBalance[];
        total: number;
      };
      total_current_assets: number;
    };
    non_current_assets: {
      investments: {
        accounts: AccountBalance[];
        total: number;
      };
      property_plant_equipment: {
        accounts: AccountBalance[];
        total: number;
      };
      intangible_assets: {
        accounts: AccountBalance[];
        total: number;
      };
      other_non_current_assets: {
        accounts: AccountBalance[];
        total: number;
      };
      total_non_current_assets: number;
    };
    total_assets: number;
  };
  liabilities: {
    current_liabilities: {
      accounts_payable: {
        accounts: AccountBalance[];
        total: number;
      };
      short_term_debt: {
        accounts: AccountBalance[];
        total: number;
      };
      accrued_expenses: {
        accounts: AccountBalance[];
        total: number;
      };
      taxes_payable: {
        accounts: AccountBalance[];
        total: number;
      };
      other_current_liabilities: {
        accounts: AccountBalance[];
        total: number;
      };
      total_current_liabilities: number;
    };
    non_current_liabilities: {
      long_term_debt: {
        accounts: AccountBalance[];
        total: number;
      };
      deferred_tax_liabilities: {
        accounts: AccountBalance[];
        total: number;
      };
      other_non_current_liabilities: {
        accounts: AccountBalance[];
        total: number;
      };
      total_non_current_liabilities: number;
    };
    total_liabilities: number;
  };
  equity: {
    share_capital: {
      accounts: AccountBalance[];
      total: number;
    };
    capital_reserves: {
      accounts: AccountBalance[];
      total: number;
    };
    retained_earnings: {
      accounts: AccountBalance[];
      total: number;
    };
    other_comprehensive_income: {
      accounts: AccountBalance[];
      total: number;
    };
    total_equity: number;
  };
  total_liabilities_equity: number;
}

export interface AccountBalance {
  account_id: string;
  account_code: string;
  account_name: string;
  debit_balance: number;
  credit_balance: number;
  net_balance: number;
}

export interface IncomeStatementDetailed {
  reference_period: string;
  start_date: string;
  end_date: string;
  revenue: {
    gross_revenue: {
      accounts: AccountBalance[];
      total: number;
    };
    sales_deductions: {
      returns_and_cancellations: {
        accounts: AccountBalance[];
        total: number;
      };
      sales_discounts: {
        accounts: AccountBalance[];
        total: number;
      };
      taxes_on_sales: {
        accounts: AccountBalance[];
        total: number;
      };
      total_deductions: number;
    };
    net_revenue: number;
  };
  costs: {
    cost_of_goods_sold: {
      accounts: AccountBalance[];
      total: number;
    };
    cost_of_services: {
      accounts: AccountBalance[];
      total: number;
    };
    total_costs: number;
    gross_profit: number;
  };
  expenses: {
    selling_expenses: {
      accounts: AccountBalance[];
      total: number;
    };
    administrative_expenses: {
      accounts: AccountBalance[];
      total: number;
    };
    other_operating_expenses: {
      accounts: AccountBalance[];
      total: number;
    };
    total_operating_expenses: number;
    operating_result: number;
  };
  financial_result: {
    financial_revenues: {
      accounts: AccountBalance[];
      total: number;
    };
    financial_expenses: {
      accounts: AccountBalance[];
      total: number;
    };
    net_financial_result: number;
  };
  other_results: {
    other_revenues: {
      accounts: AccountBalance[];
      total: number;
    };
    other_expenses: {
      accounts: AccountBalance[];
      total: number;
    };
    net_other_results: number;
  };
  result_before_taxes: number;
  income_tax_and_contributions: {
    current_tax: number;
    deferred_tax: number;
    total_tax: number;
  };
  net_result: number;
}

// ===== FLUXO DE CAIXA =====
export interface CashFlowStatement {
  reference_period: string;
  start_date: string;
  end_date: string;
  operating_activities: {
    net_income: number;
    adjustments: {
      depreciation_amortization: number;
      provisions: number;
      other_adjustments: number;
      total_adjustments: number;
    };
    working_capital_changes: {
      accounts_receivable_change: number;
      inventory_change: number;
      accounts_payable_change: number;
      other_working_capital_changes: number;
      total_working_capital_changes: number;
    };
    net_cash_from_operating: number;
  };
  investing_activities: {
    property_plant_equipment_purchases: number;
    property_plant_equipment_sales: number;
    investments_purchases: number;
    investments_sales: number;
    other_investing_activities: number;
    net_cash_from_investing: number;
  };
  financing_activities: {
    debt_proceeds: number;
    debt_payments: number;
    equity_proceeds: number;
    dividends_paid: number;
    other_financing_activities: number;
    net_cash_from_financing: number;
  };
  net_cash_change: number;
  cash_beginning_period: number;
  cash_end_period: number;
}

// ===== CONFIGURAÇÕES AVANÇADAS =====
export interface TaxConfiguration {
  id: string;
  tenant_id: string;
  tax_regime: 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  // Simples Nacional
  simples_anexo?: 'I' | 'II' | 'III' | 'IV' | 'V';
  simples_rate?: number;
  // Lucro Presumido
  presumed_profit_rate?: number;
  irpj_rate?: number;
  csll_rate?: number;
  // PIS/COFINS
  pis_rate: number;
  cofins_rate: number;
  pis_cofins_regime: 'CUMULATIVO' | 'NAO_CUMULATIVO';
  // ICMS
  icms_rate_default: number;
  icms_cst_default: string;
  // ISS
  iss_rate: number;
  iss_retention: boolean;
  // Configurações NFe
  nfe_environment: 'HOMOLOGACAO' | 'PRODUCAO';
  nfe_certificate_path: string;
  nfe_certificate_password: string;
  nfe_sequence_number: number;
  nfe_series: number;
  // Obrigações acessórias
  sped_fiscal: boolean;
  sped_contribuicoes: boolean;
  ecd: boolean;
  ecf: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ReportTemplate {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  report_type: string;
  template_content: string;
  parameters: any;
  is_default: boolean;
  active: boolean;
  created_by: string;
  created_at: string;
  updated_at: string;
}

// ===== AUDITORIA E COMPLIANCE =====
export interface ComplianceCheck {
  id: string;
  tenant_id: string;
  check_type: 'SPED' | 'ECD' | 'NFE' | 'FISCAL' | 'TRABALHISTA' | 'AMBIENTAL';
  check_name: string;
  description: string;
  frequency: 'DIARIO' | 'SEMANAL' | 'MENSAL' | 'TRIMESTRAL' | 'ANUAL';
  last_check_date?: string;
  next_check_date: string;
  status: 'CONFORME' | 'NAO_CONFORME' | 'PENDENTE' | 'EM_ANALISE';
  risk_level: 'BAIXO' | 'MEDIO' | 'ALTO' | 'CRITICO';
  responsible_user_id: string;
  findings?: string;
  action_plan?: string;
  due_date?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AuditTrail {
  id: string;
  tenant_id: string;
  user_id: string;
  user_name: string;
  action: 'CREATE' | 'READ' | 'UPDATE' | 'DELETE' | 'LOGIN' | 'LOGOUT' | 'EXPORT' | 'IMPORT';
  resource_type: string;
  resource_id?: string;
  old_values?: any;
  new_values?: any;
  ip_address: string;
  user_agent: string;
  session_id: string;
  timestamp: string;
  risk_score: number;
  additional_data?: any;
}

// ===== DASHBOARDS EXECUTIVOS =====
export interface ExecutiveKPI {
  id: string;
  tenant_id: string;
  kpi_name: string;
  kpi_type: 'FINANCIAL' | 'OPERATIONAL' | 'CLINICAL' | 'COMPLIANCE';
  current_value: number;
  target_value: number;
  previous_value: number;
  unit: 'CURRENCY' | 'PERCENTAGE' | 'NUMBER' | 'DAYS';
  trend: 'UP' | 'DOWN' | 'STABLE';
  status: 'GOOD' | 'WARNING' | 'CRITICAL';
  calculation_method: string;
  update_frequency: 'REAL_TIME' | 'HOURLY' | 'DAILY' | 'WEEKLY' | 'MONTHLY';
  last_updated: string;
  responsible_user_id: string;
  created_at: string;
  updated_at: string;
}

export interface BusinessIntelligence {
  id: string;
  tenant_id: string;
  analysis_type: 'TREND' | 'FORECAST' | 'COMPARISON' | 'VARIANCE' | 'RATIO';
  analysis_name: string;
  description?: string;
  data_source: string;
  parameters: any;
  results: any;
  insights: string[];
  recommendations: string[];
  confidence_level: number;
  generated_at: string;
  valid_until: string;
  created_by: string;
  created_at: string;
}