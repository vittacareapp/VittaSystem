import { supabase } from './supabase';

export interface UserPermission {
  moduleCode: string;
  moduleName: string;
  operations: {
    code: string;
    type: string;
    allowed: boolean;
    conditions?: any;
  }[];
}

export interface AccessProfile {
  id: string;
  name: string;
  description: string;
}

/**
 * Serviço de gerenciamento de permissões
 */
export class PermissionsService {

  /**
   * Obter todas as permissões de um usuário
   */
  async getUserPermissions(userId: string): Promise<UserPermission[]> {
    const { data: assignments } = await supabase
      .from('user_access_assignments')
      .select(`
        access_profiles:access_profile_id (
          name,
          profile_permissions (
            is_granted,
            conditions,
            system_modules (code, name),
            module_operations (code, operation_type)
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_active', true);

    if (!assignments) return [];

    // Agrupar permissões por módulo
    const permissionsMap = new Map<string, UserPermission>();

    assignments.forEach(assignment => {
      const profile = assignment.access_profiles;
      if (!profile?.profile_permissions) return;

      profile.profile_permissions.forEach(perm => {
        const moduleCode = perm.system_modules?.code;
        const moduleName = perm.system_modules?.name;
        
        if (!moduleCode || !moduleName) return;

        if (!permissionsMap.has(moduleCode)) {
          permissionsMap.set(moduleCode, {
            moduleCode,
            moduleName,
            operations: []
          });
        }

        const module = permissionsMap.get(moduleCode)!;
        const existingOp = module.operations.find(op => op.code === perm.module_operations?.code);
        
        if (!existingOp && perm.module_operations) {
          module.operations.push({
            code: perm.module_operations.code,
            type: perm.module_operations.operation_type,
            allowed: perm.is_granted,
            conditions: perm.conditions
          });
        }
      });
    });

    return Array.from(permissionsMap.values());
  }

  /**
   * Verificar se usuário pode acessar módulo específico
   */
  async canAccessModule(userId: string, moduleCode: string): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId);
    return permissions.some(p => p.moduleCode === moduleCode);
  }

  /**
   * Verificar se usuário pode executar operação específica
   */
  async canPerformOperation(
    userId: string, 
    moduleCode: string, 
    operationCode: string
  ): Promise<boolean> {
    const permissions = await this.getUserPermissions(userId);
    const modulePermission = permissions.find(p => p.moduleCode === moduleCode);
    
    if (!modulePermission) return false;

    const operation = modulePermission.operations.find(op => op.code === operationCode);
    return operation?.allowed || false;
  }

  /**
   * Obter perfis disponíveis para um tenant
   */
  async getAvailableProfiles(tenantId: string): Promise<AccessProfile[]> {
    const { data: profiles } = await supabase
      .from('access_profiles')
      .select('id, name, description')
      .eq('tenant_id', tenantId)
      .eq('is_system_default', true)
      .order('name');

    return profiles || [];
  }

  /**
   * Atribuir perfil a um usuário
   */
  async assignProfileToUser(
    userId: string, 
    profileId: string, 
    assignedBy: string
  ): Promise<boolean> {
    const { error } = await supabase
      .from('user_access_assignments')
      .upsert({
        user_id: userId,
        access_profile_id: profileId,
        assigned_by: assignedBy,
        is_active: true
      });

    return !error;
  }

  /**
   * Remover perfil de um usuário
   */
  async removeProfileFromUser(userId: string, profileId: string): Promise<boolean> {
    const { error } = await supabase
      .from('user_access_assignments')
      .update({ is_active: false })
      .eq('user_id', userId)
      .eq('access_profile_id', profileId);

    return !error;
  }
}

export const permissionsService = new PermissionsService();
