import { useState, useEffect, useCallback } from 'react';
import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import { dataSegregation } from '../lib/dataSegregation';
import type { 
  UserActivity, 
  AccessAttempt, 
  SecurityAlert, 
  UserSession,
  ComplianceReport 
} from '../types/userAccess';

export const useUserAccess = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Estado para controle de acesso
  const [userActivities, setUserActivities] = useState<UserActivity[]>([]);
  const [accessAttempts, setAccessAttempts] = useState<AccessAttempt[]>([]);
  const [securityAlerts, setSecurityAlerts] = useState<SecurityAlert[]>([]);
  const [activeSessions, setActiveSessions] = useState<UserSession[]>([]);

  /**
   * Carregar atividades dos usuários
   */
  const loadUserActivities = useCallback(async (
    tenantId: string = CURRENT_TENANT_ID,
    filters?: {
      userId?: string;
      startDate?: string;
      endDate?: string;
      actionType?: string;
    }
  ) => {
    setLoading(true);
    try {
      let query = supabase
        .from('user_activities')
        .select(`
          id, user_id, tenant_id, action_type, resource_type, resource_id,
          details, ip_address, user_agent, timestamp,
          user:profiles (first_name, last_name, email)
        `)
        .eq('tenant_id', tenantId)
        .order('timestamp', { ascending: false })
        .limit(1000);

      if (filters?.userId) {
        query = query.eq('user_id', filters.userId);
      }
      
      if (filters?.startDate) {
        query = query.gte('timestamp', filters.startDate);
      }
      
      if (filters?.endDate) {
        query = query.lte('timestamp', filters.endDate);
      }
      
      if (filters?.actionType) {
        query = query.eq('action_type', filters.actionType);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setUserActivities(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar atividades');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carregar tentativas de acesso
   */
  const loadAccessAttempts = useCallback(async (
    tenantId: string = CURRENT_TENANT_ID,
    onlyFailed: boolean = false
  ) => {
    setLoading(true);
    try {
      let query = supabase
        .from('access_attempts')
        .select('*')
        .order('attempted_at', { ascending: false })
        .limit(500);

      if (tenantId) {
        query = query.eq('tenant_id', tenantId);
      }

      if (onlyFailed) {
        query = query.eq('success', false);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setAccessAttempts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar tentativas de acesso');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carregar alertas de segurança
   */
  const loadSecurityAlerts = useCallback(async (
    tenantId: string = CURRENT_TENANT_ID,
    status?: 'active' | 'resolved'
  ) => {
    setLoading(true);
    try {
      let query = supabase
        .from('security_alerts')
        .select(`
          id, tenant_id, alert_type, severity, user_id, description,
          details, status, created_at, resolved_at, resolved_by,
          user:profiles (first_name, last_name, email),
          resolver:resolved_by (first_name, last_name, email)
        `)
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (status) {
        query = query.eq('status', status);
      }

      const { data, error } = await query;
      
      if (error) throw error;
      setSecurityAlerts(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar alertas de segurança');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Carregar sessões ativas
   */
  const loadActiveSessions = useCallback(async (tenantId: string = CURRENT_TENANT_ID) => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_sessions')
        .select(`
          session_id, user_id, tenant_id, ip_address, user_agent,
          created_at, last_activity, expires_at, is_active,
          user:profiles (first_name, last_name, email, role)
        `)
        .eq('tenant_id', tenantId)
        .eq('is_active', true)
        .gt('expires_at', new Date().toISOString())
        .order('last_activity', { ascending: false });

      if (error) throw error;
      setActiveSessions(data || []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar sessões ativas');
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Registrar atividade do usuário
   */
  const logUserActivity = useCallback(async (
    userId: string,
    actionType: string,
    details?: any,
    resourceType?: string,
    resourceId?: string
  ) => {
    try {
      const { error } = await supabase
        .from('user_activities')
        .insert({
          user_id: userId,
          tenant_id: CURRENT_TENANT_ID,
          action_type: actionType,
          resource_type: resourceType,
          resource_id: resourceId,
          details,
          ip_address: await getCurrentUserIP(),
          user_agent: navigator.userAgent,
          timestamp: new Date().toISOString()
        });

      if (error) throw error;
    } catch (err) {
      console.error('Erro ao registrar atividade:', err);
    }
  }, []);

  /**
   * Criar alerta de segurança
   */
  const createSecurityAlert = useCallback(async (
    alertType: string,
    severity: 'low' | 'medium' | 'high' | 'critical',
    description: string,
    userId?: string,
    details?: any
  ) => {
    try {
      const { error } = await supabase
        .from('security_alerts')
        .insert({
          tenant_id: CURRENT_TENANT_ID,
          alert_type: alertType,
          severity,
          user_id: userId,
          description,
          details,
          status: 'active',
          created_at: new Date().toISOString()
        });

      if (error) throw error;
      
      // Recarregar alertas
      await loadSecurityAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar alerta de segurança');
    }
  }, [loadSecurityAlerts]);

  /**
   * Resolver alerta de segurança
   */
  const resolveSecurityAlert = useCallback(async (
    alertId: string,
    resolvedBy: string,
    resolution: string
  ) => {
    try {
      const { error } = await supabase
        .from('security_alerts')
        .update({
          status: 'resolved',
          resolved_at: new Date().toISOString(),
          resolved_by: resolvedBy,
          details: { resolution }
        })
        .eq('id', alertId);

      if (error) throw error;
      
      await loadSecurityAlerts();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao resolver alerta');
    }
  }, [loadSecurityAlerts]);

  /**
   * Invalidar sessão de usuário
   */
  const invalidateUserSession = useCallback(async (sessionId: string) => {
    try {
      const { error } = await supabase
        .from('user_sessions')
        .update({ is_active: false })
        .eq('session_id', sessionId);

      if (error) throw error;
      
      await loadActiveSessions();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao invalidar sessão');
    }
  }, [loadActiveSessions]);

  /**
   * Gerar relatório de compliance
   */
  const generateComplianceReport = useCallback(async (
    tenantId: string = CURRENT_TENANT_ID,
    startDate: string,
    endDate: string
  ): Promise<ComplianceReport | null> => {
    try {
      // Buscar dados necessários para o relatório
      const { data: users } = await supabase
        .from('profiles')
        .select(`
          id, active, created_at,
          user_access_assignments (access_profile_id)
        `)
        .eq('tenant_id', tenantId);

      if (!users) return null;

      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.active).length;
      const usersWithoutProfiles = users.filter(u => !u.user_access_assignments?.length).length;
      
      // Calcular score de compliance
      const complianceScore = Math.round(
        ((totalUsers - usersWithoutProfiles) / totalUsers) * 100
      );

      const report: ComplianceReport = {
        tenant_id: tenantId,
        report_period: { start_date: startDate, end_date: endDate },
        metrics: {
          total_users: totalUsers,
          users_with_proper_access: totalUsers - usersWithoutProfiles,
          users_without_profiles: usersWithoutProfiles,
          dormant_accounts: totalUsers - activeUsers,
          excessive_permissions: 0, // TODO: Implementar lógica
          compliance_score: complianceScore
        },
        recommendations: [
          {
            priority: 'high' as const,
            category: 'Acesso',
            description: `${usersWithoutProfiles} usuários sem perfis de acesso definidos`,
            affected_users: usersWithoutProfiles
          }
        ],
        generated_at: new Date().toISOString(),
        generated_by: 'system'
      };

      return report;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório de compliance');
      return null;
    }
  }, []);

  /**
   * Verificar se usuário pode acessar dados de outros profissionais
   */
  const canAccessOthersData = useCallback(async (
    userId: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<boolean> => {
    try {
      return await dataSegregation.canAccessOtherProfessionalData(userId, tenantId);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao verificar acesso');
      return false;
    }
  }, []);

  /**
   * Obter IP atual do usuário (simulado)
   */
  const getCurrentUserIP = useCallback(async (): Promise<string> => {
    // Em produção, isso seria obtido do servidor
    return '127.0.0.1';
  }, []);

  // Carregar dados iniciais
  useEffect(() => {
    loadUserActivities();
    loadAccessAttempts();
    loadSecurityAlerts();
    loadActiveSessions();
  }, [loadUserActivities, loadAccessAttempts, loadSecurityAlerts, loadActiveSessions]);

  return {
    // Estado
    loading,
    error,
    userActivities,
    accessAttempts,
    securityAlerts,
    activeSessions,
    
    // Ações de carregamento
    loadUserActivities,
    loadAccessAttempts,
    loadSecurityAlerts,
    loadActiveSessions,
    
    // Ações de controle
    logUserActivity,
    createSecurityAlert,
    resolveSecurityAlert,
    invalidateUserSession,
    
    // Relatórios
    generateComplianceReport,
    
    // Utilitários
    canAccessOthersData,
    clearError: () => setError(null)
  };
};
