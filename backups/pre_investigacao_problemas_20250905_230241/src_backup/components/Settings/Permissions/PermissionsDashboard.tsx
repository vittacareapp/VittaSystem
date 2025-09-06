import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  Users, 
  Shield, 
  AlertTriangle, 
  TrendingUp, 
  Activity,
  UserCheck,
  UserX,
  Settings,
  Zap
} from 'lucide-react';
import { usePermissions } from '../../../hooks/usePermissions';
import { useUserAccess } from '../../../hooks/useUserAccess';
import type { PermissionsDashboardMetrics } from '../../../types/permissions';

interface PermissionsDashboardProps {
  tenantId?: string;
}

export const PermissionsDashboard: React.FC<PermissionsDashboardProps> = ({ tenantId }) => {
  const { users, profiles, loading: permissionsLoading } = usePermissions();
  const { 
    userActivities, 
    securityAlerts, 
    activeSessions, 
    loading: accessLoading 
  } = useUserAccess();

  const [metrics, setMetrics] = useState<PermissionsDashboardMetrics | null>(null);

  // Calcular métricas do dashboard
  useEffect(() => {
    if (users.length > 0 && profiles.length > 0) {
      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.active).length;
      const inactiveUsers = totalUsers - activeUsers;
      const usersWithoutProfiles = users.filter(
        u => !u.access_assignments?.length || 
        !u.access_assignments.some(a => a.is_active)
      ).length;

      const totalProfiles = profiles.length;
      const systemProfiles = profiles.filter(p => p.is_system_default).length;
      const customProfiles = totalProfiles - systemProfiles;

      // Calcular distribuição de perfis
      const profileCounts: Record<string, number> = {};
      users.forEach(user => {
        user.access_assignments?.forEach(assignment => {
          if (assignment.is_active && assignment.access_profile) {
            const profileName = assignment.access_profile.name;
            profileCounts[profileName] = (profileCounts[profileName] || 0) + 1;
          }
        });
      });

      const profileDistribution = Object.entries(profileCounts).map(([name, count]) => ({
        profile_name: name,
        user_count: count,
        percentage: Math.round((count / totalUsers) * 100)
      }));

      // Atividade recente (últimas 24 horas)
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      const recentChanges = userActivities.filter(
        activity => new Date(activity.timestamp) > yesterday
      ).length;

      setMetrics({
        total_users: totalUsers,
        active_users: activeUsers,
        inactive_users: inactiveUsers,
        users_without_profiles: usersWithoutProfiles,
        total_profiles: totalProfiles,
        custom_profiles: customProfiles,
        system_profiles: systemProfiles,
        recent_changes: recentChanges,
        profile_distribution: profileDistribution,
        module_usage: [] // TODO: Implementar baseado em logs de acesso
      });
    }
  }, [users, profiles, userActivities]);

  const loading = permissionsLoading || accessLoading;

  // Alertas ativos por severidade
  const criticalAlerts = securityAlerts.filter(
    alert => alert.status === 'active' && alert.severity === 'critical'
  ).length;
  
  const highAlerts = securityAlerts.filter(
    alert => alert.status === 'active' && alert.severity === 'high'
  ).length;

  // Sessões ativas por tipo de usuário
  const sessionsByRole = activeSessions.reduce((acc, session) => {
    const role = session.user?.role || 'unknown';
    acc[role] = (acc[role] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  if (loading || !metrics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
        <p className="ml-4 text-gray-600">Carregando dashboard...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-2">
        <BarChart3 className="w-6 h-6" />
        <h2 className="text-2xl font-bold">Dashboard de Permissões</h2>
      </div>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total de Usuários */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Usuários</p>
              <p className="text-3xl font-bold text-gray-900">{metrics.total_users}</p>
            </div>
            <div className="p-3 rounded-full bg-blue-100">
              <Users className="w-6 h-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-1">
                <UserCheck className="w-4 h-4 text-green-500" />
                <span className="text-green-600">{metrics.active_users} ativos</span>
              </div>
              <div className="flex items-center space-x-1">
                <UserX className="w-4 h-4 text-red-500" />
                <span className="text-red-600">{metrics.inactive_users} inativos</span>
              </div>
            </div>
          </div>
        </div>

        {/* Perfis de Acesso */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Perfis de Acesso</p>
              <p className="text-3xl font-bold text-gray-900">{metrics.total_profiles}</p>
            </div>
            <div className="p-3 rounded-full bg-purple-100">
              <Shield className="w-6 h-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center space-x-4 text-sm">
            <div className="flex items-center space-x-1">
              <Settings className="w-4 h-4 text-gray-500" />
              <span className="text-gray-600">{metrics.system_profiles} padrão</span>
            </div>
            <div className="flex items-center space-x-1">
              <Zap className="w-4 h-4 text-orange-500" />
              <span className="text-orange-600">{metrics.custom_profiles} customizados</span>
            </div>
          </div>
        </div>

        {/* Usuários sem Perfil */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Sem Perfil</p>
              <p className="text-3xl font-bold text-orange-500">{metrics.users_without_profiles}</p>
            </div>
            <div className="p-3 rounded-full bg-orange-100">
              <AlertTriangle className="w-6 h-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-orange-500 h-2 rounded-full" 
                style={{ 
                  width: `${(metrics.users_without_profiles / metrics.total_users) * 100}%` 
                }}
              ></div>
            </div>
            <p className="text-xs text-gray-500 mt-1">
              {Math.round((metrics.users_without_profiles / metrics.total_users) * 100)}% do total
            </p>
          </div>
        </div>

        {/* Atividade Recente */}
        <div className="bg-white rounded-lg border p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Atividade (24h)</p>
              <p className="text-3xl font-bold text-green-600">{metrics.recent_changes}</p>
            </div>
            <div className="p-3 rounded-full bg-green-100">
              <Activity className="w-6 h-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="w-4 h-4 text-green-500 mr-1" />
            <span className="text-sm text-green-600">
              Mudanças nas últimas 24 horas
            </span>
          </div>
        </div>
      </div>

      {/* Alertas de Segurança */}
      {(criticalAlerts > 0 || highAlerts > 0) && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center space-x-2 mb-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <h3 className="text-lg font-semibold text-red-800">Alertas de Segurança</h3>
          </div>
          <div className="flex space-x-6 text-sm">
            {criticalAlerts > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-red-600 rounded-full"></div>
                <span className="text-red-700">
                  {criticalAlerts} alerta{criticalAlerts !== 1 ? 's' : ''} crítico{criticalAlerts !== 1 ? 's' : ''}
                </span>
              </div>
            )}
            {highAlerts > 0 && (
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                <span className="text-orange-700">
                  {highAlerts} alerta{highAlerts !== 1 ? 's' : ''} de alta prioridade
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Gráficos */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Distribuição de Perfis */}
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Distribuição de Perfis</h3>
          <div className="space-y-3">
            {metrics.profile_distribution.map((profile, index) => (
              <div key={profile.profile_name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className={`w-4 h-4 rounded-full ${
                      index === 0 ? 'bg-red-500' :
                      index === 1 ? 'bg-purple-500' :
                      index === 2 ? 'bg-blue-500' :
                      index === 3 ? 'bg-green-500' : 'bg-gray-500'
                    }`}
                  ></div>
                  <span className="text-sm font-medium">{profile.profile_name}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">{profile.user_count} usuários</span>
                  <span className="text-sm font-semibold">{profile.percentage}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Sessões Ativas */}
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Sessões Ativas</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between mb-4">
              <span className="text-sm text-gray-600">Total de sessões ativas:</span>
              <span className="text-lg font-bold">{activeSessions.length}</span>
            </div>
            
            {Object.entries(sessionsByRole).map(([role, count]) => (
              <div key={role} className="flex items-center justify-between">
                <span className="text-sm capitalize">{role}</span>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${(count / activeSessions.length) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-6 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Atividades Recentes */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">Atividades Recentes</h3>
        <div className="space-y-3">
          {userActivities.slice(0, 10).map((activity) => (
            <div key={activity.id} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Activity className="w-4 h-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">{activity.action_type}</p>
                <p className="text-xs text-gray-500">
                  {new Date(activity.timestamp).toLocaleString('pt-BR')}
                </p>
              </div>
              <div className="text-right">
                <p className="text-xs text-gray-400">{activity.user?.first_name}</p>
              </div>
            </div>
          ))}
          
          {userActivities.length === 0 && (
            <p className="text-center text-gray-500 py-8">
              Nenhuma atividade recente registrada
            </p>
          )}
        </div>
      </div>

      {/* Score de Compliance */}
      <div className="bg-white rounded-lg border p-6">
        <h3 className="text-lg font-semibold mb-4">Score de Compliance</h3>
        <div className="flex items-center space-x-4">
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">Usuários com perfis adequados</span>
              <span className="text-sm font-semibold">
                {Math.round(((metrics.total_users - metrics.users_without_profiles) / metrics.total_users) * 100)}%
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div 
                className="bg-green-500 h-3 rounded-full" 
                style={{ 
                  width: `${((metrics.total_users - metrics.users_without_profiles) / metrics.total_users) * 100}%` 
                }}
              ></div>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-green-600">
              {Math.round(((metrics.total_users - metrics.users_without_profiles) / metrics.total_users) * 100)}
            </p>
            <p className="text-sm text-gray-500">Score</p>
          </div>
        </div>
        
        <div className="mt-4 p-3 bg-blue-50 rounded-lg">
          <p className="text-sm text-blue-800">
            <strong>Recomendação:</strong> {
              metrics.users_without_profiles > 0 
                ? `Atribua perfis de acesso aos ${metrics.users_without_profiles} usuários sem perfil para melhorar a segurança.`
                : 'Excelente! Todos os usuários possuem perfis de acesso adequados.'
            }
          </p>
        </div>
      </div>
    </div>
  );
};
