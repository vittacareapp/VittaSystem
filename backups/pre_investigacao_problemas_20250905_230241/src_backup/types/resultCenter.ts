// Result Centers & Cost Centers Types - Multi-tenant Enterprise
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

export interface ResultCenter {
  id: string;
  tenant_id: string;
  workspace_id?: string;
  name: string;
  code: string;
  description?: string;
  
  // Specialty and TUSS Integration
  specialty: 'odontologia' | 'medicina' | 'fisioterapia' | 'fonoaudiologia' | 'radiologia';
  tuss_category?: string;
  tuss_subcategory?: string;
  
  // Financial Configuration
  revenue_account_id?: string;
  cost_account_id?: string;
  profit_margin_target?: number; // Percentage 0-100
  
  // Management
  manager_id?: string; // Professional responsible
  responsible_professional_ids?: string[]; // Multiple professionals
  
  // Auto-classification Rules
  service_classification_rules: ServiceClassificationRule[];
  
  // Metrics and Analysis
  is_cost_center: boolean;
  is_profit_center: boolean;
  cost_allocation_method?: 'direct' | 'activity_based' | 'proportional';
  
  // System
  active: boolean;
  is_default: boolean; // For new tenant seeding
  created_at: string;
  updated_at: string;
}

export interface ServiceClassificationRule {
  id: string;
  result_center_id: string;
  tenant_id: string;
  
  // Classification Criteria
  rule_type: 'tuss_code' | 'service_name' | 'specialty' | 'procedure_type' | 'custom';
  criteria_value: string;
  criteria_operator: 'equals' | 'contains' | 'starts_with' | 'regex';
  
  // Auto-assignment Configuration
  auto_assign: boolean;
  priority: number; // Higher number = higher priority
  
  // Conditions
  conditions?: {
    min_value?: number;
    max_value?: number;
    professional_types?: string[];
    time_constraints?: {
      start_time?: string;
      end_time?: string;
      days_of_week?: number[];
    };
  };
  
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ResultCenterMetrics {
  result_center_id: string;
  period_start: string;
  period_end: string;
  
  // Revenue Metrics
  total_revenue: number;
  revenue_by_service: Array<{
    service_id: string;
    service_name: string;
    quantity: number;
    total_value: number;
  }>;
  
  // Cost Metrics
  total_costs: number;
  direct_costs: number;
  indirect_costs: number;
  cost_by_category: Array<{
    category: string;
    amount: number;
  }>;
  
  // Profitability Analysis
  gross_profit: number;
  profit_margin: number;
  target_margin: number;
  variance: number;
  
  // Productivity Metrics
  appointments_count: number;
  average_appointment_value: number;
  professional_utilization: Array<{
    professional_id: string;
    professional_name: string;
    appointments: number;
    revenue: number;
    utilization_percentage: number;
  }>;
  
  // Comparison Metrics
  previous_period_revenue?: number;
  revenue_growth?: number;
  previous_period_margin?: number;
  margin_improvement?: number;
  
  created_at: string;
  updated_at: string;
}

export interface ResultCenterFilters {
  specialty?: string;
  active?: boolean;
  is_cost_center?: boolean;
  is_profit_center?: boolean;
  manager_id?: string;
  search_term?: string;
  tuss_category?: string;
}

export interface CreateResultCenterRequest {
  name: string;
  code: string;
  description?: string;
  specialty: ResultCenter['specialty'];
  tuss_category?: string;
  tuss_subcategory?: string;
  revenue_account_id?: string;
  cost_account_id?: string;
  profit_margin_target?: number;
  manager_id?: string;
  responsible_professional_ids?: string[];
  is_cost_center: boolean;
  is_profit_center: boolean;
  cost_allocation_method?: ResultCenter['cost_allocation_method'];
  service_classification_rules?: Omit<ServiceClassificationRule, 'id' | 'result_center_id' | 'tenant_id' | 'created_at' | 'updated_at'>[];
}

export interface UpdateResultCenterRequest extends Partial<CreateResultCenterRequest> {
  id: string;
}

export interface ResultCenterDashboardMetrics {
  total_centers: number;
  active_centers: number;
  cost_centers: number;
  profit_centers: number;
  
  // Financial Overview
  total_revenue: number;
  total_costs: number;
  overall_profit_margin: number;
  
  // Top Performers
  top_profitable_centers: Array<{
    id: string;
    name: string;
    revenue: number;
    profit_margin: number;
    growth: number;
  }>;
  
  // Specialty Distribution
  specialty_distribution: Array<{
    specialty: string;
    centers_count: number;
    total_revenue: number;
    average_margin: number;
  }>;
  
  // Period Comparison
  period_comparison: {
    current_period: {
      start: string;
      end: string;
      revenue: number;
      costs: number;
      margin: number;
    };
    previous_period: {
      start: string;
      end: string;
      revenue: number;
      costs: number;
      margin: number;
    };
    growth_rates: {
      revenue_growth: number;
      cost_growth: number;
      margin_improvement: number;
    };
  };
  
  // Alerts and Issues
  alerts: Array<{
    type: 'low_margin' | 'high_costs' | 'underperforming' | 'missing_classification';
    result_center_id: string;
    result_center_name: string;
    message: string;
    severity: 'low' | 'medium' | 'high';
  }>;
}

// Default Result Centers for new tenants (seeding data)
export interface DefaultResultCenterTemplate {
  name: string;
  code: string;
  description: string;
  specialty: ResultCenter['specialty'];
  tuss_category?: string;
  tuss_subcategory?: string;
  is_cost_center: boolean;
  is_profit_center: boolean;
  profit_margin_target: number;
  service_classification_rules: Array<{
    rule_type: ServiceClassificationRule['rule_type'];
    criteria_value: string;
    criteria_operator: ServiceClassificationRule['criteria_operator'];
    auto_assign: boolean;
    priority: number;
  }>;
}

// Pre-defined templates for different clinic types
export const defaultResultCenterTemplates: DefaultResultCenterTemplate[] = [
  // Odontologia
  {
    name: 'Ortodontia',
    code: 'ODO-001',
    description: 'Centro de resultado para tratamentos ortodônticos',
    specialty: 'odontologia',
    tuss_category: 'Ortodontia e Ortopedia Funcional',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 45.0,
    service_classification_rules: [
      {
        rule_type: 'tuss_code',
        criteria_value: '31401',
        criteria_operator: 'starts_with',
        auto_assign: true,
        priority: 100
      }
    ]
  },
  {
    name: 'Implantodontia',
    code: 'ODO-002', 
    description: 'Centro de resultado para implantes dentários',
    specialty: 'odontologia',
    tuss_category: 'Cirurgia e Traumatologia Buco-Maxilo-Faciais',
    tuss_subcategory: 'Implantodontia',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 55.0,
    service_classification_rules: [
      {
        rule_type: 'service_name',
        criteria_value: 'implante',
        criteria_operator: 'contains',
        auto_assign: true,
        priority: 90
      }
    ]
  },
  {
    name: 'Endodontia',
    code: 'ODO-003',
    description: 'Centro de resultado para tratamentos endodônticos',
    specialty: 'odontologia', 
    tuss_category: 'Endodontia',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 40.0,
    service_classification_rules: [
      {
        rule_type: 'tuss_code',
        criteria_value: '31501',
        criteria_operator: 'starts_with',
        auto_assign: true,
        priority: 95
      }
    ]
  },
  {
    name: 'Periodontia', 
    code: 'ODO-004',
    description: 'Centro de resultado para tratamentos periodontais',
    specialty: 'odontologia',
    tuss_category: 'Periodontia',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 38.0,
    service_classification_rules: [
      {
        rule_type: 'tuss_code',
        criteria_value: '31601',
        criteria_operator: 'starts_with',
        auto_assign: true,
        priority: 85
      }
    ]
  },
  
  // Medicina
  {
    name: 'Clínica Médica',
    code: 'MED-001',
    description: 'Centro de resultado para consultas de clínica médica',
    specialty: 'medicina',
    tuss_category: 'Consultas Médicas',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 35.0,
    service_classification_rules: [
      {
        rule_type: 'specialty',
        criteria_value: 'medicina',
        criteria_operator: 'equals',
        auto_assign: true,
        priority: 50
      }
    ]
  },
  
  // Fisioterapia
  {
    name: 'Fisioterapia Ortopédica',
    code: 'FIS-001',
    description: 'Centro de resultado para fisioterapia ortopédica e traumatológica',
    specialty: 'fisioterapia',
    tuss_category: 'Fisioterapia Ortopédica',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 42.0,
    service_classification_rules: [
      {
        rule_type: 'specialty',
        criteria_value: 'fisioterapia',
        criteria_operator: 'equals',
        auto_assign: true,
        priority: 60
      }
    ]
  },
  
  // Fonoaudiologia
  {
    name: 'Fonoaudiologia Clínica',
    code: 'FON-001',
    description: 'Centro de resultado para terapias fonoaudiológicas',
    specialty: 'fonoaudiologia',
    tuss_category: 'Fonoaudiologia',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 40.0,
    service_classification_rules: [
      {
        rule_type: 'specialty',
        criteria_value: 'fonoaudiologia',
        criteria_operator: 'equals',
        auto_assign: true,
        priority: 55
      }
    ]
  },
  
  // Radiologia
  {
    name: 'Radiologia Diagnóstica',
    code: 'RAD-001',
    description: 'Centro de resultado para exames radiológicos',
    specialty: 'radiologia',
    tuss_category: 'Radiologia Diagnóstica',
    is_cost_center: true,
    is_profit_center: true,
    profit_margin_target: 50.0,
    service_classification_rules: [
      {
        rule_type: 'specialty',
        criteria_value: 'radiologia',
        criteria_operator: 'equals',
        auto_assign: true,
        priority: 70
      }
    ]
  }
];

// Export utility types
export type ResultCenterSpecialty = ResultCenter['specialty'];
export type ClassificationRuleType = ServiceClassificationRule['rule_type'];
export type ClassificationOperator = ServiceClassificationRule['criteria_operator'];
export type CostAllocationMethod = ResultCenter['cost_allocation_method'];
