export interface UserSession {
  user_id: string;
  session_id: string;
  tenant_id: string;
  ip_address: string;
  user_agent: string;
  created_at: string;
  last_activity: string;
  expires_at: string;
  is_active: boolean;
}

export interface AccessAttempt {
  id: string;
  user_id?: string;
  email?: string;
  ip_address: string;
  user_agent: string;
  success: boolean;
  failure_reason?: 'invalid_credentials' | 'account_disabled' | 'no_permissions' | 'session_expired';
  attempted_at: string;
  tenant_id?: string;
}

export interface UserActivity {
  id: string;
  user_id: string;
  tenant_id: string;
  action_type: string;
  resource_type?: string;
  resource_id?: string;
  details?: any;
  ip_address: string;
  user_agent: string;
  timestamp: string;
}

export interface SecurityAlert {
  id: string;
  tenant_id: string;
  alert_type: 'multiple_failed_logins' | 'suspicious_activity' | 'permission_escalation' | 'bulk_changes' | 'after_hours_access';
  severity: 'low' | 'medium' | 'high' | 'critical';
  user_id?: string;
  description: string;
  details: any;
  status: 'active' | 'investigating' | 'resolved' | 'false_positive';
  created_at: string;
  resolved_at?: string;
  resolved_by?: string;
}

export interface AccessRule {
  id: string;
  tenant_id: string;
  rule_name: string;
  rule_type: 'time_restriction' | 'ip_whitelist' | 'module_restriction' | 'data_scope';
  target_type: 'user' | 'profile' | 'module';
  target_id: string;
  conditions: {
    allowed_hours?: string[];
    allowed_ips?: string[];
    allowed_modules?: string[];
    data_filters?: any;
  };
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface ComplianceReport {
  tenant_id: string;
  report_period: {
    start_date: string;
    end_date: string;
  };
  metrics: {
    total_users: number;
    users_with_proper_access: number;
    users_without_profiles: number;
    dormant_accounts: number;
    excessive_permissions: number;
    compliance_score: number;
  };
  recommendations: {
    priority: 'high' | 'medium' | 'low';
    category: string;
    description: string;
    affected_users?: number;
  }[];
  generated_at: string;
  generated_by: string;
}

export interface DataAccessLog {
  id: string;
  user_id: string;
  tenant_id: string;
  resource_type: 'patient' | 'appointment' | 'financial_record' | 'report';
  resource_id: string;
  access_type: 'view' | 'create' | 'update' | 'delete' | 'export';
  success: boolean;
  denied_reason?: string;
  sensitive_data_accessed?: boolean;
  timestamp: string;
  ip_address: string;
}
