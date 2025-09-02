export interface SystemModule {
  id: string;
  name: string;
  code: string;
  description?: string;
  parent_module_id?: string;
  icon?: string;
  route?: string;
  order_index: number;
  is_active: boolean;
  created_at: string;
}

export interface ModuleOperation {
  id: string;
  module_id: string;
  name: string;
  code: string;
  description?: string;
  operation_type: 'read' | 'create' | 'update' | 'delete' | 'execute' | 'approve';
  is_active: boolean;
  created_at: string;
}

export interface AccessProfile {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  is_system_default: boolean;
  created_by?: string;
  created_at: string;
  updated_at: string;
  // Computed fields
  users_count?: number;
  permissions_count?: number;
}

export interface ProfilePermission {
  id: string;
  access_profile_id: string;
  module_id: string;
  operation_id: string;
  is_granted: boolean;
  conditions?: any;
  created_at: string;
  // Relations
  system_module?: SystemModule;
  module_operation?: ModuleOperation;
}

export interface UserAccessAssignment {
  id: string;
  user_id: string;
  access_profile_id: string;
  assigned_by?: string;
  assigned_at: string;
  is_active: boolean;
  valid_from?: string;
  valid_until?: string;
  notes?: string;
  // Relations
  access_profile?: AccessProfile;
  assigned_by_user?: {
    first_name: string;
    last_name: string;
  };
}

export interface UserWithPermissions {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  active: boolean;
  created_at: string;
  updated_at: string;
  // Permissions data
  access_assignments?: UserAccessAssignment[];
  effective_permissions?: UserPermissionSummary[];
}

export interface UserPermissionSummary {
  module_code: string;
  module_name: string;
  permissions: {
    read: boolean;
    create: boolean;
    update: boolean;
    delete: boolean;
    execute: boolean;
    approve: boolean;
  };
  source_profile?: string;
}

export interface PermissionMatrix {
  user_id: string;
  user_name: string;
  modules: {
    [moduleCode: string]: {
      module_name: string;
      operations: {
        [operationCode: string]: {
          operation_name: string;
          granted: boolean;
          source_profile?: string;
        };
      };
    };
  };
}

export interface PermissionAuditLog {
  id: string;
  tenant_id: string;
  action_type: 'assign_profile' | 'remove_profile' | 'create_user' | 'deactivate_user' | 'create_profile' | 'modify_permissions';
  target_user_id: string;
  target_user_name: string;
  performed_by: string;
  performed_by_name: string;
  details: {
    profile_name?: string;
    changes?: any;
    reason?: string;
  };
  timestamp: string;
  ip_address?: string;
}

export interface PermissionsDashboardMetrics {
  total_users: number;
  active_users: number;
  inactive_users: number;
  users_without_profiles: number;
  total_profiles: number;
  custom_profiles: number;
  system_profiles: number;
  recent_changes: number;
  profile_distribution: {
    profile_name: string;
    user_count: number;
    percentage: number;
  }[];
  module_usage: {
    module_name: string;
    users_with_access: number;
    percentage: number;
  }[];
}

export interface BulkUserOperation {
  operation: 'assign_profile' | 'remove_profile' | 'activate' | 'deactivate';
  user_ids: string[];
  profile_id?: string;
  reason?: string;
}

export interface CreateUserRequest {
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  specialty_type?: string;
  license_number?: string;
  license_state?: string;
  phone?: string;
  cpf?: string;
  access_profile_id?: string;
  send_invite_email?: boolean;
}
