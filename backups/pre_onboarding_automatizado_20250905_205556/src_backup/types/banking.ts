// Sprint 3: Banking Types - Conciliação Bancária + NFe
// Integra com estruturas existentes preservadas

export interface BankAccount {
  id: string;
  tenant_id: string;
  chart_account_id?: string;
  name: string;
  bank_code?: string;
  bank_name?: string;
  agency?: string;
  account_number?: string;
  account_type?: 'CORRENTE' | 'POUPANCA' | 'APLICACAO';
  initial_balance: number;
  current_balance: number;
  // Novos campos Sprint 3:
  auto_import?: boolean;
  ofx_import_enabled?: boolean;
  last_statement_date?: string;
  last_reconciled_date?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface BankStatementImport {
  id: string;
  tenant_id: string;
  bank_account_id: string;
  filename: string;
  file_hash: string;
  file_size: number;
  statement_start_date: string;
  statement_end_date: string;
  opening_balance: number;
  closing_balance: number;
  status: 'pending' | 'processing' | 'completed' | 'error';
  total_transactions: number;
  processed_transactions: number;
  matched_transactions: number;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface BankTransaction {
  id: string;
  tenant_id: string;
  bank_account_id: string;
  import_id: string;
  transaction_date: string;
  value_date: string;
  amount: number;
  transaction_type: 'debit' | 'credit';
  description: string;
  memo?: string;
  reference_number?: string;
  reconciled: boolean;
  reconciled_at?: string;
  reconciled_by?: string;
  matched_entity_type?: 'account_receivable' | 'account_payable' | 'manual_entry';
  matched_entity_id?: string;
  created_at: string;
  // Relacionamentos
  bank_account?: BankAccount;
  import_record?: BankStatementImport;
  suggestions?: BankReconciliationSuggestion[];
}

export interface BankReconciliationSuggestion {
  id: string;
  tenant_id: string;
  bank_transaction_id: string;
  suggested_entity_type: string;
  suggested_entity_id: string;
  confidence_score: number;
  match_criteria: {
    amount_diff: number;
    date_diff: number;
    description_similarity: number;
  };
  status: 'pending' | 'accepted' | 'rejected';
  processed_at?: string;
  processed_by?: string;
  created_at: string;
}

export interface OFXUploadRequest {
  file: File;
  bank_account_id: string;
}

export interface OFXUploadResponse {
  success: boolean;
  import_id?: string;
  error?: string;
  summary?: {
    total_transactions: number;
    date_range: {
      start: string;
      end: string;
    };
    balance_change: number;
  };
}

export interface ReconciliationDashboard {
  total_imports: number;
  pending_reconciliation: number;
  auto_matched: number;
  manual_review_needed: number;
  reconciliation_rate: number;
  last_import_date?: string;
  bank_accounts: Array<{
    id: string;
    name: string;
    unreconciled_count: number;
    last_statement_date?: string;
  }>;
}

export interface MatchingCriteria {
  amount_tolerance: number; // %
  date_tolerance: number; // dias
  description_similarity_threshold: number; // 0-1
  auto_match_threshold: number; // score mínimo para match automático
}

// Integração com dados existentes
export interface AccountReceivableMatch {
  id: string;
  amount: number;
  due_date: string;
  description: string;
  patient_id?: string;
  status: string;
}

export interface AccountPayableMatch {
  id: string;
  amount: number;
  due_date: string;
  description: string;
  supplier_id?: string;
  status: string;
}
