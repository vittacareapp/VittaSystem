import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Download, 
  Filter, 
  Calendar, 
  User, 
  Activity,
  Search,
  Eye,
  Shield,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useAuditLogs, type AuditLogFilters } from '../../../hooks/useAuditLogs';
import type { PermissionAuditLog } from '../../../types/permissions';

interface UserAccessAuditProps {
  tenantId?: string;
}

export const UserAccessAudit: React.FC<UserAccessAuditProps> = ({ tenantId }) => {
  const { 
    loading, 
    error, 
    auditLogs, 
    loadAuditLogs, 
    downloadCSV, 
    getLogStatistics,
    clearError 
  } = useAuditLogs();

  // Estado dos filtros
  const [filters, setFilters] = useState<AuditLogFilters>({
    startDate: '',
    endDate: '',
    userId: '',
    actionType: '',
    performedBy: ''
  });
  
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedLog, setSelectedLog] = useState<PermissionAuditLog | null>(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Carregar logs iniciais
  useEffect(() => {
    loadAuditLogs();
  }, [loadAuditLogs]);

  // Filtrar logs baseado nos critérios
  const filteredLogs = auditLogs.filter(log => {
    const matchesSearch = 
      log.target_user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.performed_by_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action_type.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSearch;
  });

  // Aplicar filtros
  const handleApplyFilters = () => {
    loadAuditLogs(tenantId, filters, 500);
  };

  // Limpar filtros
  const handleClearFilters = () => {
    setFilters({
      startDate: '',
      endDate: '',
      userId: '',
      actionType: '',
      performedBy: ''
    });
    setSearchTerm('');
    loadAuditLogs();
  };

  // Exportar logs
  const handleExportLogs = () => {
    const filename = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    downloadCSV(filteredLogs, filename);
  };

  // Obter cor da ação
  const getActionTypeColor = (actionType: string): string => {
    const colors: Record<string, string> = {
      'assign_profile': 'bg-green-100 text-green-800',
      'remove_profile': 'bg-red-100 text-red-800', 
      'create_user': 'bg-blue-100 text-blue-800',
      'deactivate_user': 'bg-orange-100 text-orange-800',
      'create_profile': 'bg-purple-100 text-purple-800',
      'modify_permissions': 'bg-yellow-100 text-yellow-800'
    };
    
    return colors[actionType] || 'bg-gray-100 text-gray-800';
  };

  // Obter ícone da ação
  const getActionTypeIcon = (actionType: string) => {
    const icons: Record<string, React.ReactNode> = {
      'assign_profile': <Shield className="w-4 h-4" />,
      'remove_profile': <AlertTriangle className="w-4 h-4" />,
      'create_user': <User className="w-4 h-4" />,
      'deactivate_user': <User className="w-4 h-4" />,
      'create_profile': <CheckCircle className="w-4 h-4" />,
      'modify_permissions': <Activity className="w-4 h-4" />
    };
    
    return icons[actionType] || <Activity className="w-4 h-4" />;
  };

  // Obter label da ação
  const getActionTypeLabel = (actionType: string): string => {
    const labels: Record<string, string> = {
      'assign_profile': 'Atribuir Perfil',
      'remove_profile': 'Remover Perfil',
      'create_user': 'Criar Usuário',
      'deactivate_user': 'Desativar Usuário', 
      'create_profile': 'Criar Perfil',
      'modify_permissions': 'Modificar Permissões'
    };
    
    return labels[actionType] || actionType;
  };

  // Calcular estatísticas
  const statistics = getLogStatistics(filteredLogs);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <FileText className="w-6 h-6" />
          <h2 className="text-2xl font-bold">Auditoria de Acesso</h2>
        </div>
        <div className="flex space-x-2">
          <button
            onClick={handleExportLogs}
            disabled={filteredLogs.length === 0}
            className="bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 flex items-center space-x-2"
          >
            <Download className="w-4 h-4" />
            <span>Exportar CSV</span>
          </button>
        </div>
      </div>

      {/* Estatísticas Rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-sm text-gray-500">Total de Ações</p>
              <p className="text-2xl font-bold">{statistics.total_actions}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-sm text-gray-500">Perfis Atribuídos</p>
              <p className="text-2xl font-bold">{statistics.actions_by_type.assign_profile || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <User className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-sm text-gray-500">Usuários Criados</p>
              <p className="text-2xl font-bold">{statistics.actions_by_type.create_user || 0}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-sm text-gray-500">Últimas 24h</p>
              <p className="text-2xl font-bold">
                {Object.entries(statistics.actions_by_date)
                  .filter(([date]) => {
                    const logDate = new Date(date);
                    const yesterday = new Date();
                    yesterday.setDate(yesterday.getDate() - 1);
                    return logDate > yesterday;
                  })
                  .reduce((sum, [, count]) => sum + count, 0)
                }
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-lg border p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          {/* Busca */}
          <div className="lg:col-span-2">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por usuário ou ação..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Data Início */}
          <div>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({...filters, startDate: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Data Fim */}
          <div>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) => setFilters({...filters, endDate: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Tipo de Ação */}
          <div>
            <select
              value={filters.actionType}
              onChange={(e) => setFilters({...filters, actionType: e.target.value})}
              className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Todas as Ações</option>
              <option value="assign_profile">Atribuir Perfil</option>
              <option value="remove_profile">Remover Perfil</option>
              <option value="create_user">Criar Usuário</option>
              <option value="deactivate_user">Desativar Usuário</option>
              <option value="create_profile">Criar Perfil</option>
              <option value="modify_permissions">Modificar Permissões</option>
            </select>
          </div>

          {/* Botões de Ação */}
          <div className="flex space-x-2">
            <button
              onClick={handleApplyFilters}
              className="flex-1 bg-blue-500 text-white px-3 py-2 rounded-lg hover:bg-blue-600 flex items-center justify-center space-x-1"
            >
              <Filter className="w-4 h-4" />
              <span>Filtrar</span>
            </button>
            <button
              onClick={handleClearFilters}
              className="px-3 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              Limpar
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Logs */}
      <div className="bg-white rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Data/Hora
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Ação
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Usuário Afetado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Executado Por
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Detalhes
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  IP
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {new Date(log.timestamp).toLocaleString('pt-BR')}
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActionTypeColor(log.action_type)}`}>
                        {getActionTypeIcon(log.action_type)}
                        <span className="ml-1">{getActionTypeLabel(log.action_type)}</span>
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-2">
                      <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                        <User className="w-4 h-4 text-blue-600" />
                      </div>
                      <span className="text-sm font-medium">{log.target_user_name}</span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {log.performed_by_name}
                  </td>
                  
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {log.details.profile_name && (
                      <span>Perfil: {log.details.profile_name}</span>
                    )}
                    {log.details.reason && (
                      <span>{log.details.reason}</span>
                    )}
                    {!log.details.profile_name && !log.details.reason && (
                      <span>-</span>
                    )}
                  </td>
                  
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {log.ip_address || '-'}
                  </td>
                  
                  <td className="px-6 py-4 text-right">
                    <button
                      onClick={() => {
                        setSelectedLog(log);
                        setShowDetailModal(true);
                      }}
                      className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200"
                    >
                      <Eye className="w-3 h-3 mr-1" />
                      Ver Detalhes
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredLogs.length === 0 && (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Nenhum log de auditoria encontrado</p>
            <p className="text-sm text-gray-400 mt-2">
              Ajuste os filtros para ver mais resultados
            </p>
          </div>
        )}
      </div>

      {/* Estatísticas Detalhadas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ações por Tipo */}
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Ações por Tipo</h3>
          <div className="space-y-3">
            {Object.entries(statistics.actions_by_type).map(([actionType, count]) => (
              <div key={actionType} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActionTypeColor(actionType)}`}>
                    {getActionTypeIcon(actionType)}
                    <span className="ml-1">{getActionTypeLabel(actionType)}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ 
                        width: `${(count / statistics.total_actions) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Atividade por Usuário Executor */}
        <div className="bg-white rounded-lg border p-6">
          <h3 className="text-lg font-semibold mb-4">Atividade por Administrador</h3>
          <div className="space-y-3">
            {Object.entries(statistics.actions_by_user)
              .sort(([,a], [,b]) => b - a)
              .slice(0, 10)
              .map(([userName, count]) => (
              <div key={userName} className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 rounded-full bg-purple-100 flex items-center justify-center">
                    <User className="w-3 h-3 text-purple-600" />
                  </div>
                  <span className="text-sm font-medium">{userName}</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-20 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-purple-500 h-2 rounded-full" 
                      style={{ 
                        width: `${(count / Math.max(...Object.values(statistics.actions_by_user))) * 100}%` 
                      }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium w-8 text-right">{count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal de Detalhes */}
      {showDetailModal && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-6">
              <h3 className="text-lg font-semibold">Detalhes do Log de Auditoria</h3>
              <button
                onClick={() => setShowDetailModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Informações Principais */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Data/Hora</label>
                  <p className="text-sm text-gray-900">
                    {new Date(selectedLog.timestamp).toLocaleString('pt-BR')}
                  </p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Ação</label>
                  <div className="flex items-center space-x-2 mt-1">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getActionTypeColor(selectedLog.action_type)}`}>
                      {getActionTypeIcon(selectedLog.action_type)}
                      <span className="ml-1">{getActionTypeLabel(selectedLog.action_type)}</span>
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-700">Usuário Afetado</label>
                  <p className="text-sm text-gray-900">{selectedLog.target_user_name}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-700">Executado Por</label>
                  <p className="text-sm text-gray-900">{selectedLog.performed_by_name}</p>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium text-gray-700">IP Address</label>
                <p className="text-sm text-gray-900">{selectedLog.ip_address || 'Não registrado'}</p>
              </div>

              {/* Detalhes Específicos */}
              <div>
                <label className="text-sm font-medium text-gray-700">Detalhes da Ação</label>
                <div className="mt-2 p-3 bg-gray-50 rounded-lg">
                  <pre className="text-sm text-gray-700 whitespace-pre-wrap">
                    {JSON.stringify(selectedLog.details, null, 2)}
                  </pre>
                </div>
              </div>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200"
              >
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exibir erros */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={clearError}
            className="text-sm text-red-600 hover:text-red-800 mt-2"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-gray-500 mt-4">Carregando logs de auditoria...</p>
        </div>
      )}
    </div>
  );
};
