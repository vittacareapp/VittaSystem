import { useState, useEffect, useCallback } from 'react';
import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import { permissionsService } from '../lib/permissionsService';
import type { 
  AccessProfile, 
  UserWithPermissions, 
  PermissionMatrix, 
  SystemModule, 
  ModuleOperation,
  UserPermissionSummary 
} from '../types/permissions';

export const usePermissions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para dados de permissões
  const [users, setUsers] = useState<UserWithPermissions[]>([]);
  const [profiles, setProfiles] = useState<AccessProfile[]>([]);
  const [modules, setModules] = useState<SystemModule[]>([]);
  const [operations, setOperations] = useState<ModuleOperation[]>([]);
  const [permissionMatrix, setPermissionMatrix] = useState<PermissionMatrix[]>([]);

  /**
   * Carregar todos os usuários com suas permissões
   */
  const loadUsers = useCallback(async (tenantId: string = CURRENT_TENANT_ID) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select(`
          id, tenant_id, first_name, last_name, email, role, active,
          created_at, updated_at,
          user_access_assignments (
            id, access_profile_id, assigned_at, is_active,
            access_profiles (
              id, name, description
            )
          )
        `)
        .eq('tenant_id', tenantId)
        .order('first_name');

      if (error) throw error;

      // Transformar dados para incluir informações de permissões
      const usersWithPermissions = await Promise.all(
        (data || []).map(async (user) => {
          const permissions = await permissionsService.getUserPermissions(user.id);
          return {
            ...user,
            access_assignments: user.user_access_assignments,
            effective_permissions: permissions
          };
        })
      );

      setUsers(usersWithPermissions as UserWithPermissions[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar usuários');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carregar perfis de acesso
   */
  const loadProfiles = useCallback(async (tenantId: string = CURRENT_TENANT_ID) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('access_profiles')
        .select(`
          id, tenant_id, name, description, is_system_default,
          created_at, updated_at,
          user_access_assignments (count)
        `)
        .eq('tenant_id', tenantId)
        .order('name');

      if (error) throw error;

      const profilesWithCounts = (data || []).map(profile => ({
        ...profile,
        users_count: profile.user_access_assignments?.[0]?.count || 0
      }));

      setProfiles(profilesWithCounts as AccessProfile[]);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar perfis');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carregar módulos do sistema
   */
  const loadModules = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('system_modules')
        .select('*')
        .eq('is_active', true)
        .order('order_index');

      if (error) throw error;
      setModules(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar módulos');
    }
  }, []);

  /**
   * Carregar operações dos módulos
   */
  const loadOperations = useCallback(async () => {
    try {
      const { data, error } = await supabase
        .from('module_operations')
        .select('*')
        .eq('is_active', true)
        .order('code');

      if (error) throw error;
      setOperations(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar operações');
    }
  }, []);

  /**
   * Atribuir perfil a usuário
   */
  const assignProfile = useCallback(async (
    userId: string, 
    profileId: string,
    assignedBy: string
  ): Promise<boolean> => {
    try {
      const success = await permissionsService.assignProfileToUser(userId, profileId, assignedBy);
      
      if (success) {
        // Recarregar usuários para atualizar a interface
        await loadUsers();
      }
      
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atribuir perfil');
      return false;
    }
  }, [loadUsers]);

  /**
   * Remover perfil de usuário
   */
  const removeProfile = useCallback(async (
    userId: string, 
    profileId: string
  ): Promise<boolean> => {
    try {
      const success = await permissionsService.removeProfileFromUser(userId, profileId);
      
      if (success) {
        await loadUsers();
      }
      
      return success;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover perfil');
      return false;
    }
  }, [loadUsers]);

  /**
   * Criar novo usuário
   */
  const createUser = useCallback(async (userData: {
    first_name: string;
    last_name: string;
    email: string;
    role: string;
    tenant_id?: string;
    access_profile_id?: string;
  }) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert({
          ...userData,
          tenant_id: userData.tenant_id || CURRENT_TENANT_ID,
          active: true
        })
        .select()
        .single();

      if (error) throw error;

      // Se foi especificado um perfil, atribuir
      if (userData.access_profile_id && data) {
        await assignProfile(data.id, userData.access_profile_id, 'system');
      }

      await loadUsers();
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar usuário');
      return null;
    } finally {
      setLoading(false);
    }
  }, [loadUsers, assignProfile]);

  /**
   * Ativar/desativar usuário
   */
  const toggleUserStatus = useCallback(async (userId: string, active: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ active })
        .eq('id', userId);

      if (error) throw error;
      
      await loadUsers();
      return true;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status do usuário');
      return false;
    }
  }, [loadUsers]);

  /**
   * Verificar se usuário atual tem permissão para uma operação
   */
  const hasPermission = useCallback(async (
    userId: string,
    moduleCode: string,
    operationCode: string
  ): Promise<boolean> => {
    try {
      return await permissionsService.canPerformOperation(userId, moduleCode, operationCode);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar permissão');
      return false;
    }
  }, []);

  /**
   * Carregar matriz completa de permissões
   */
  const loadPermissionMatrix = useCallback(async (tenantId: string = CURRENT_TENANT_ID) => {
    setLoading(true);
    try {
      const matrix: PermissionMatrix[] = [];
      
      for (const user of users) {
        const userMatrix: PermissionMatrix = {
          user_id: user.id,
          user_name: `${user.first_name} ${user.last_name}`,
          modules: {}
        };

        for (const module of modules) {
          const moduleOps = operations.filter(op => op.module_id === module.id);
          userMatrix.modules[module.code] = {
            module_name: module.name,
            operations: {}
          };

          for (const operation of moduleOps) {
            const hasAccess = await hasPermission(user.id, module.code, operation.code);
            userMatrix.modules[module.code].operations[operation.code] = {
              operation_name: operation.name,
              granted: hasAccess
            };
          }
        }

        matrix.push(userMatrix);
      }

      setPermissionMatrix(matrix);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar matriz de permissões');
    } finally {
      setLoading(false);
    }
  }, [users, modules, operations, hasPermission]);

  // Carregar dados iniciais
  useEffect(() => {
    loadUsers();
    loadProfiles();
    loadModules();
    loadOperations();
  }, [loadUsers, loadProfiles, loadModules, loadOperations]);

  return {
    // Estado
    loading,
    error,
    users,
    profiles,
    modules,
    operations,
    permissionMatrix,
    
    // Ações
    loadUsers,
    loadProfiles,
    loadModules,
    loadOperations,
    loadPermissionMatrix,
    assignProfile,
    removeProfile,
    createUser,
    toggleUserStatus,
    hasPermission,
    
    // Utilitários
    clearError: () => setError(null)
  };
};
