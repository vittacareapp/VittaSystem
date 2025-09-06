import React, { useState, useEffect } from 'react';
import { Search, Filter, Shield, User, Calendar, Eye } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface AuditLog {
  id: string;
  user_id: string;
  user_name: string;
  action: string;
  table_name?: string;
  record_id?: string;
  timestamp: string;
  ip_address?: string;
  additional_data?: any;
}

export default function AuditLogs() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('today');
  const [selectedLog, setSelectedLog] = useState<AuditLog | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  useEffect(() => {
    loadAuditLogs();
  }, [actionFilter, dateFilter]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getAuditLogs({
        action: actionFilter === 'ALL' ? undefined : actionFilter,
        date_filter: dateFilter,
        search: searchTerm
      });
      setLogs(data);
    } catch (error) {
      console.error('Erro ao carregar logs de auditoria:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getActionColor = (action: string) => {
    switch (action.toLowerCase()) {
      case 'create':
      case 'insert':
        return 'bg-green-100 text-green-800';
      case 'update':
        return 'bg-blue-100 text-blue-800';
      case 'delete':
        return 'bg-red-100 text-red-800';
      case 'login':
        return 'bg-purple-100 text-purple-800';
      case 'logout':
        return 'bg-gray-100 text-gray-800';
      case 'payment':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getActionText = (action: string) => {
    switch (action.toLowerCase()) {
      case 'insert': return 'Criação';
      case 'update': return 'Atualização';
      case 'delete': return 'Exclusão';
      case 'login': return 'Login';
      case 'logout': return 'Logout';
      case 'payment': return 'Pagamento';
      default: return action;
    }
  };

  const getTableText = (tableName: string) => {
    const tableMap: { [key: string]: string } = {
      'accounts_payable': 'Contas a Pagar',
      'accounts_receivable': 'Contas a Receber',
      'payments': 'Pagamentos',
      'contracts': 'Contratos',
      'patients': 'Pacientes',
      'appointments': 'Agendamentos',
      'suppliers': 'Fornecedores',
      'customers': 'Clientes'
    };
    return tableMap[tableName] || tableName;
  };

  const filteredLogs = logs.filter(log =>
    log.user_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (log.table_name && getTableText(log.table_name).toLowerCase().includes(searchTerm.toLowerCase()))
  );

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Logs de Auditoria</h2>
            <p className="text-gray-600">Rastreamento completo de ações no sistema</p>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por usuário, ação ou tabela..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={actionFilter}
              onChange={(e) => setActionFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todas as Ações</option>
              <option value="INSERT">Criações</option>
              <option value="UPDATE">Atualizações</option>
              <option value="DELETE">Exclusões</option>
              <option value="login">Logins</option>
              <option value="payment">Pagamentos</option>
            </select>

            <select
              value={dateFilter}
              onChange={(e) => setDateFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="today">Hoje</option>
              <option value="week">Esta Semana</option>
              <option value="month">Este Mês</option>
              <option value="all">Todos</option>
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Logs</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredLogs.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Ações Hoje</h3>
          <p className="text-2xl font-bold text-blue-600">
            {filteredLogs.filter(log => 
              new Date(log.timestamp).toDateString() === new Date().toDateString()
            ).length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Usuários Ativos</h3>
          <p className="text-2xl font-bold text-green-600">
            {new Set(filteredLogs.map(log => log.user_id)).size}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Operações Críticas</h3>
          <p className="text-2xl font-bold text-red-600">
            {filteredLogs.filter(log => 
              ['DELETE', 'payment'].includes(log.action.toLowerCase())
            ).length}
          </p>
        </div>
      </div>

      {/* Lista de logs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <Shield className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Histórico de Ações</h3>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredLogs.map((log) => (
            <div key={log.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getActionColor(log.action)}`}>
                      {getActionText(log.action)}
                    </span>
                    {log.table_name && (
                      <span className="text-sm text-gray-600">
                        {getTableText(log.table_name)}
                      </span>
                    )}
                    <span className="text-xs text-gray-500">
                      {formatDateTime(log.timestamp)}
                    </span>
                  </div>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <User className="h-4 w-4" />
                      <span>{log.user_name}</span>
                    </div>
                    {log.ip_address && (
                      <span>IP: {log.ip_address}</span>
                    )}
                    {log.record_id && (
                      <span>ID: {log.record_id.slice(-8)}</span>
                    )}
                  </div>
                </div>
                
                <button 
                  onClick={() => {
                    setSelectedLog(log);
                    setShowDetails(true);
                  }}
                  className="text-blue-600 hover:text-blue-800 p-2"
                  title="Ver Detalhes"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de detalhes */}
      {showDetails && selectedLog && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Detalhes do Log</h3>
              <button
                onClick={() => setShowDetails(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Usuário</label>
                  <p className="text-gray-900">{selectedLog.user_name}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Ação</label>
                  <p className="text-gray-900">{getActionText(selectedLog.action)}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Tabela</label>
                  <p className="text-gray-900">{selectedLog.table_name ? getTableText(selectedLog.table_name) : 'N/A'}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Data/Hora</label>
                  <p className="text-gray-900">{formatDateTime(selectedLog.timestamp)}</p>
                </div>
              </div>
              
              {selectedLog.additional_data && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Dados Adicionais</label>
                  <pre className="bg-gray-50 p-3 rounded-lg text-xs overflow-auto">
                    {JSON.stringify(selectedLog.additional_data, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {filteredLogs.length === 0 && !loading && (
        <div className="text-center py-12">
          <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum log encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            Ajuste os filtros para visualizar os logs de auditoria
          </p>
        </div>
      )}
    </div>
  );
}