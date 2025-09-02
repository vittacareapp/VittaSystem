export interface ProfessionalPreInvoice {
  id: string;
  tenant_id: string;
  workspace_id?: string;
  professional_id: string;
  period_start: string;
  period_end: string;
  total_gross: number;
  total_retained: number;
  total_net: number;
  status: 'draft' | 'submitted' | 'under_review' | 'approved' | 'rejected' | 'paid' | 'cancelled';
  submitted_at?: string;
  reviewed_at?: string;
  approved_at?: string;
  rejected_at?: string;
  paid_at?: string;
  approved_by?: string;
  rejected_by?: string;
  rejection_reason?: string;
  approval_comments?: string;
  notes?: string;
  attachments?: string[];
  created_at: string;
  updated_at: string;
  // Relations
  professional?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
    specialty_type: string;
  };
  approver?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
  items?: ProfessionalPreInvoiceItem[];
}

export interface ProfessionalPreInvoiceItem {
  id: string;
  pre_invoice_id: string;
  retention_calculation_id: string;
  appointment_date: string;
  service_name: string;
  patient_name: string;
  gross_amount: number;
  retention_amount: number;
  net_amount: number;
  created_at: string;
  // Relations
  retention_calculation?: {
    id: string;
    appointment_id: string;
    service_id?: string;
    retention_percentage: number;
    applied_rule_id?: string;
  };
}

export interface ProfessionalPayable {
  id: string;
  tenant_id: string;
  workspace_id?: string;
  pre_invoice_id: string;
  accounts_payable_id?: string;
  professional_id: string;
  amount: number;
  due_date: string;
  status: 'pending' | 'paid' | 'cancelled' | 'overdue';
  paid_at?: string;
  payment_method?: string;
  payment_reference?: string;
  created_at: string;
  updated_at: string;
  // Relations
  pre_invoice?: ProfessionalPreInvoice;
  professional?: {
    id: string;
    first_name: string;
    last_name: string;
    email: string;
  };
}

export interface PreInvoiceFilters {
  professional_id?: string;
  status?: ProfessionalPreInvoice['status'];
  period_start?: string;
  period_end?: string;
  created_start?: string;
  created_end?: string;
  min_amount?: number;
  max_amount?: number;
}

export interface PreInvoiceMetrics {
  total_pre_invoices: number;
  total_gross_amount: number;
  total_retained_amount: number;
  total_net_amount: number;
  pending_approval_count: number;
  pending_approval_amount: number;
  approved_count: number;
  approved_amount: number;
  rejected_count: number;
  rejected_amount: number;
  paid_count: number;
  paid_amount: number;
  average_processing_time_hours: number;
  overdue_count: number;
  overdue_amount: number;
}

export interface ProfessionalFinancialSummary {
  professional_id: string;
  professional_name: string;
  period: {
    start: string;
    end: string;
  };
  services: {
    total_appointments: number;
    total_services: number;
    unique_patients: number;
  };
  financial: {
    gross_revenue: number;
    total_retained: number;
    net_revenue: number;
    average_retention_percentage: number;
  };
  pre_invoices: {
    total_count: number;
    draft_count: number;
    pending_count: number;
    approved_count: number;
    paid_count: number;
    rejected_count: number;
  };
  payments: {
    total_paid: number;
    pending_payment: number;
    overdue_payment: number;
    average_payment_time_days: number;
  };
}

export interface PreInvoiceWorkflowStep {
  id: string;
  step_order: number;
  step_name: string;
  required_role?: string;
  required_permissions?: string[];
  auto_approve_conditions?: any;
  escalation_hours?: number;
  escalation_to_role?: string;
  is_active: boolean;
}

export interface PreInvoiceApprovalHistory {
  id: string;
  pre_invoice_id: string;
  action: 'submitted' | 'approved' | 'rejected' | 'returned' | 'cancelled';
  performed_by: string;
  performed_by_name: string;
  comments?: string;
  previous_status: ProfessionalPreInvoice['status'];
  new_status: ProfessionalPreInvoice['status'];
  timestamp: string;
  ip_address?: string;
}

export interface CreatePreInvoiceRequest {
  professional_id: string;
  period_start: string;
  period_end: string;
  notes?: string;
  include_all_items?: boolean;
  retention_calculation_ids?: string[];
}

export interface ApprovalActionRequest {
  pre_invoice_id: string;
  action: 'approve' | 'reject' | 'return';
  comments?: string;
  approved_items?: string[];
  rejected_items?: string[];
}

export interface BulkApprovalRequest {
  pre_invoice_ids: string[];
  action: 'approve' | 'reject';
  comments?: string;
}

export interface FinancialDashboardMetrics {
  current_period: {
    total_revenue: number;
    total_retained: number;
    total_net: number;
    pre_invoices_count: number;
    professionals_count: number;
  };
  previous_period: {
    total_revenue: number;
    total_retained: number;
    total_net: number;
    pre_invoices_count: number;
    professionals_count: number;
  };
  growth_rates: {
    revenue_growth: number;
    retained_growth: number;
    net_growth: number;
    volume_growth: number;
  };
  status_distribution: {
    draft: { count: number; amount: number };
    pending: { count: number; amount: number };
    approved: { count: number; amount: number };
    paid: { count: number; amount: number };
    rejected: { count: number; amount: number };
  };
  top_professionals: {
    professional_id: string;
    professional_name: string;
    total_revenue: number;
    total_net: number;
    retention_percentage: number;
  }[];
  payment_trends: {
    date: string;
    gross_amount: number;
    net_amount: number;
    retained_amount: number;
  }[];
}

export interface ExportOptions {
  format: 'excel' | 'pdf' | 'csv';
  include_items: boolean;
  include_history: boolean;
  date_range?: {
    start: string;
    end: string;
  };
  professional_ids?: string[];
  status_filter?: ProfessionalPreInvoice['status'][];
}

export interface PaymentIntegrationData {
  payable_id: string;
  professional_id: string;
  amount: number;
  due_date: string;
  description: string;
  category: string;
  cost_center?: string;
  account_code?: string;
  supplier_data: {
    name: string;
    document: string;
    email?: string;
    bank_account?: {
      bank: string;
      agency: string;
      account: string;
      account_type: 'current' | 'savings';
    };
  };
}
