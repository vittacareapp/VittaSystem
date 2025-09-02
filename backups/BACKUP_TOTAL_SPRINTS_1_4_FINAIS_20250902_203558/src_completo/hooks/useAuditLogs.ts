import { useState, useCallback } from 'react';
import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import type { PermissionAuditLog } from '../types/permissions';

export interface AuditLogFilters {
  startDate?: string;
  endDate?: string;
  userId?: string;
  actionType?: string;
  performedBy?: string;
}

export const useAuditLogs = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<PermissionAuditLog[]>([]);

  /**
   * Carregar logs de auditoria com filtros
   */
  const loadAuditLogs = useCallback(async (
    tenantId: string = CURRENT_TENANT_ID,
    filters?: AuditLogFilters,
    limit: number = 100
  ) => {
    setLoading(true);
    try {
      let query = supabase
        .from('permission_audit_logs')
        .select(`
          id, tenant_id, action_type, target_user_id, target_user_name,
          performed_by, performed_by_name, details, timestamp, ip_address,
          target_user:target_user_id (first_name, last_name, email),
          performer:performed_by (first_name, last_name, email)
        `)
        .eq('tenant_id', tenantId)
        .order('timestamp', { ascending: false })
        .limit(limit);

      if (filters?.startDate) {
        query = query.gte('timestamp', filters.startDate);
      }
      
      if (filters?.endDate) {
        query = query.lte('timestamp', filters.endDate);
      }
      
      if (filters?.userId) {
        query = query.eq('target_user_id', filters.userId);
      }
      
      if (filters?.actionType) {
        query = query.eq('action_type', filters.actionType);
      }
      
      if (filters?.performedBy) {
        query = query.eq('performed_by', filters.performedBy);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setAuditLogs(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar logs de auditoria');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Registrar log de auditoria
   */
  const logAuditEvent = useCallback(async (
    actionType: PermissionAuditLog['action_type'],
    targetUserId: string,
    targetUserName: string,
    performedBy: string,
    performedByName: string,
    details: any,
    tenantId: string = CURRENT_TENANT_ID
  ) => {
    try {
      const { error } = await supabase
        .from('permission_audit_logs')
        .insert({
          tenant_id: tenantId,
          action_type: actionType,
          target_user_id: targetUserId,
          target_user_name: targetUserName,
          performed_by: performedBy,
          performed_by_name: performedByName,
          details,
          timestamp: new Date().toISOString(),
          ip_address: await getCurrentUserIP()
        });

      if (error) throw error;
    } catch (err) {
      console.error('Erro ao registrar log de auditoria:', err);
    }
  }, []);

  /**
   * Log para atribuição de perfil
   */
  const logProfileAssignment = useCallback(async (
    userId: string,
    userName: string,
    profileName: string,
    performedBy: string,
    performedByName: string,
    reason?: string
  ) => {
    await logAuditEvent(
      'assign_profile',
      userId,
      userName,
      performedBy,
      performedByName,
      {
        profile_name: profileName,
        reason: reason || 'Atribuição de perfil'
      }
    );
  }, [logAuditEvent]);

  /**
   * Log para remoção de perfil
   */
  const logProfileRemoval = useCallback(async (
    userId: string,
    userName: string,
    profileName: string,
    performedBy: string,
    performedByName: string,
    reason?: string
  ) => {
    await logAuditEvent(
      'remove_profile',
      userId,
      userName,
      performedBy,
      performedByName,
      {
        profile_name: profileName,
        reason: reason || 'Remoção de perfil'
      }
    );
  }, [logAuditEvent]);

  /**
   * Log para criação de usuário
   */
  const logUserCreation = useCallback(async (
    userId: string,
    userName: string,
    userEmail: string,
    userRole: string,
    profileName: string,
    performedBy: string,
    performedByName: string
  ) => {
    await logAuditEvent(
      'create_user',
      userId,
      userName,
      performedBy,
      performedByName,
      {
        user_email: userEmail,
        user_role: userRole,
        initial_profile: profileName
      }
    );
  }, [logAuditEvent]);

  /**
   * Log para desativação de usuário
   */
  const logUserDeactivation = useCallback(async (
    userId: string,
    userName: string,
    performedBy: string,
    performedByName: string,
    reason?: string
  ) => {
    await logAuditEvent(
      'deactivate_user',
      userId,
      userName,
      performedBy,
      performedByName,
      {
        reason: reason || 'Usuário desativado'
      }
    );
  }, [logAuditEvent]);

  /**
   * Log para criação de perfil personalizado
   */
  const logProfileCreation = useCallback(async (
    profileId: string,
    profileName: string,
    performedBy: string,
    performedByName: string,
    permissions: any
  ) => {
    await logAuditEvent(
      'create_profile',
      profileId,
      `Perfil: ${profileName}`,
      performedBy,
      performedByName,
      {
        profile_name: profileName,
        permissions
      }
    );
  }, [logAuditEvent]);

  /**
   * Log para modificação de permissões
   */
  const logPermissionModification = useCallback(async (
    targetId: string,
    targetName: string,
    performedBy: string,
    performedByName: string,
    changes: any
  ) => {
    await logAuditEvent(
      'modify_permissions',
      targetId,
      targetName,
      performedBy,
      performedByName,
      {
        changes
      }
    );
  }, [logAuditEvent]);

  /**
   * Exportar logs para CSV
   */
  const exportLogsToCSV = useCallback((logs: PermissionAuditLog[]): string => {
    const headers = [
      'Data/Hora',
      'Ação',
      'Usuário Afetado',
      'Executado Por',
      'Detalhes',
      'IP'
    ];

    const rows = logs.map(log => [
      new Date(log.timestamp).toLocaleString('pt-BR'),
      getActionTypeLabel(log.action_type),
      log.target_user_name,
      log.performed_by_name,
      getDetailsString(log.details),
      log.ip_address || 'N/A'
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
    ].join('\n');

    return csvContent;
  }, []);

  /**
   * Download de arquivo CSV
   */
  const downloadCSV = useCallback((logs: PermissionAuditLog[], filename?: string) => {
    const csvContent = exportLogsToCSV(logs);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename || `audit-logs-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }, [exportLogsToCSV]);

  /**
   * Obter estatísticas dos logs
   */
  const getLogStatistics = useCallback((logs: PermissionAuditLog[]) => {
    const stats = {
      total_actions: logs.length,
      actions_by_type: {} as Record<string, number>,
      actions_by_user: {} as Record<string, number>,
      actions_by_date: {} as Record<string, number>
    };

    logs.forEach(log => {
      // Por tipo
      stats.actions_by_type[log.action_type] = 
        (stats.actions_by_type[log.action_type] || 0) + 1;

      // Por usuário executor
      stats.actions_by_user[log.performed_by_name] = 
        (stats.actions_by_user[log.performed_by_name] || 0) + 1;

      // Por data
      const date = new Date(log.timestamp).toDateString();
      stats.actions_by_date[date] = 
        (stats.actions_by_date[date] || 0) + 1;
    });

    return stats;
  }, []);

  /**
   * Utilitário para obter IP atual
   */
  const getCurrentUserIP = useCallback(async (): Promise<string> => {
    // Em produção, seria obtido do servidor
    return '127.0.0.1';
  }, []);

  return {
    // Estado
    loading,
    error,
    auditLogs,
    
    // Ações principais
    loadAuditLogs,
    logAuditEvent,
    
    // Logs específicos
    logProfileAssignment,
    logProfileRemoval,
    logUserCreation,
    logUserDeactivation,
    logProfileCreation,
    logPermissionModification,
    
    // Utilitários
    exportLogsToCSV,
    downloadCSV,
    getLogStatistics,
    clearError: () => setError(null)
  };
};

// Funções auxiliares
const getActionTypeLabel = (actionType: string): string => {
  const labels: Record<string, string> = {
    assign_profile: 'Atribuir Perfil',
    remove_profile: 'Remover Perfil',
    create_user: 'Criar Usuário',
    deactivate_user: 'Desativar Usuário',
    create_profile: 'Criar Perfil',
    modify_permissions: 'Modificar Permissões'
  };
  
  return labels[actionType] || actionType;
};

const getDetailsString = (details: any): string => {
  if (!details) return '';
  
  if (details.profile_name) {
    return `Perfil: ${details.profile_name}`;
  }
  
  if (details.reason) {
    return details.reason;
  }
  
  return JSON.stringify(details);
};
