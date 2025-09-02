import React, { useState, useEffect, useCallback } from 'react';
import { 
  CheckSquare, 
  XCircle, 
  Clock, 
  ArrowRight, 
  MessageSquare, 
  User, 
  Calendar,
  AlertTriangle,
  RotateCcw,
  Filter,
  Search,
  Bell,
  CheckCheck,
  RefreshCw
} from 'lucide-react';
import { preInvoiceService } from '../../services/preInvoiceService';
import type { 
  ProfessionalPreInvoice, 
  ApprovalActionRequest,
  BulkApprovalRequest,
  PreInvoiceApprovalHistory 
} from '../../types/preInvoices';

interface PreInvoiceApprovalWorkflowProps {
  userId: string;
  tenantId: string;
  className?: string;
  onNotification?: (message: string, type: 'success' | 'error' | 'info') => void;
}

interface NotificationBannerProps {
  message: string;
  type: 'success' | 'error' | 'info';
  onClose: () => void;
}

const NotificationBanner: React.FC<NotificationBannerProps> = ({ message, type, onClose }) => {
  const bgColor = {
    success: 'bg-green-50 border-green-200',
    error: 'bg-red-50 border-red-200', 
    info: 'bg-blue-50 border-blue-200'
  };
  
  const textColor = {
    success: 'text-green-800',
    error: 'text-red-800',
    info: 'text-blue-800'
  };

  return (
    <div className={`border rounded-lg p-4 mb-4 ${bgColor[type]}`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center">
          <Bell className={`h-5 w-5 mr-2 ${textColor[type]}`} />
          <span className={textColor[type]}>{message}</span>
        </div>
        <button
          onClick={onClose}
          className={`${textColor[type]} hover:opacity-70 transition-opacity`}
        >
          <XCircle className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const PreInvoiceApprovalWorkflow: React.FC<PreInvoiceApprovalWorkflowProps> = ({
  userId,
  tenantId,
  className = '',
  onNotification
}) => {
  const [pendingPreInvoices, setPendingPreInvoices] = useState<ProfessionalPreInvoice[]>([]);
  const [selectedPreInvoices, setSelectedPreInvoices] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [notification, setNotification] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<'all' | 'submitted' | 'under_review'>('submitted');
  const [showBulkActions, setShowBulkActions] = useState(false);
  const [bulkAction, setBulkAction] = useState<'approve' | 'reject' | null>(null);
  const [bulkComments, setBulkComments] = useState('');
  const [approvalHistory, setApprovalHistory] = useState<Record<string, PreInvoiceApprovalHistory[]>>({});

  const showNotification = useCallback((message: string, type: 'success' | 'error' | 'info') => {
    setNotification({ message, type });
    if (onNotification) {
      onNotification(message, type);
    }
    
    // Auto-close after 5 seconds
    setTimeout(() => {
      setNotification(null);
    }, 5000);
  }, [onNotification]);

  const loadPendingPreInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const statuses = filterStatus === 'all' 
        ? ['submitted', 'under_review'] 
        : [filterStatus];

      // Load pre-invoices for each status
      const results = await Promise.all(
        statuses.map(status => 
          preInvoiceService.getPreInvoices(
            { status: status as any },
            userId,
            tenantId,
            50, // Limit to 50 for performance
            0
          )
        )
      );

      // Flatten and combine results
      const allPreInvoices = results.flatMap(result => result.data);
      
      // Filter by search term if provided
      let filteredPreInvoices = allPreInvoices;
      if (searchTerm) {
        const lowercaseSearch = searchTerm.toLowerCase();
        filteredPreInvoices = allPreInvoices.filter(pi => 
          pi.id.toLowerCase().includes(lowercaseSearch) ||
          (pi.professional?.first_name + ' ' + pi.professional?.last_name).toLowerCase().includes(lowercaseSearch)
        );
      }

      setPendingPreInvoices(filteredPreInvoices);

      // Load approval history for visible pre-invoices
      const historyPromises = filteredPreInvoices.map(async (pi) => {
        // This would require implementing a getApprovalHistory method in the service
        // For now, we'll use an empty array
        return { id: pi.id, history: [] };
      });
      
      const historyResults = await Promise.all(historyPromises);
      const historyMap = historyResults.reduce((acc, { id, history }) => {
        acc[id] = history;
        return acc;
      }, {} as Record<string, PreInvoiceApprovalHistory[]>);
      
      setApprovalHistory(historyMap);

    } catch (err) {
      console.error('Erro ao carregar pré-faturas pendentes:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
      showNotification('Erro ao carregar pré-faturas pendentes', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus, searchTerm, userId, tenantId, showNotification]);

  useEffect(() => {
    loadPendingPreInvoices();
  }, [loadPendingPreInvoices]);

  const handleApprove = async (preInvoiceId: string, comments?: string) => {
    try {
      const request: ApprovalActionRequest = {
        pre_invoice_id: preInvoiceId,
        action: 'approve',
        comments
      };
      
      await preInvoiceService.approvePreInvoice(request, userId, tenantId);
      await loadPendingPreInvoices();
      showNotification('Pré-fatura aprovada com sucesso!', 'success');
    } catch (err) {
      console.error('Erro ao aprovar pré-fatura:', err);
      showNotification('Erro ao aprovar pré-fatura', 'error');
    }
  };

  const handleReject = async (preInvoiceId: string, comments: string) => {
    try {
      const request: ApprovalActionRequest = {
        pre_invoice_id: preInvoiceId,
        action: 'reject',
        comments
      };
      
      await preInvoiceService.rejectPreInvoice(request, userId, tenantId);
      await loadPendingPreInvoices();
      showNotification('Pré-fatura rejeitada', 'info');
    } catch (err) {
      console.error('Erro ao rejeitar pré-fatura:', err);
      showNotification('Erro ao rejeitar pré-fatura', 'error');
    }
  };

  const handleBulkAction = async () => {
    if (!bulkAction || selectedPreInvoices.length === 0) return;

    try {
      const request: BulkApprovalRequest = {
        pre_invoice_ids: selectedPreInvoices,
        action: bulkAction,
        comments: bulkComments
      };

      const result = await preInvoiceService.bulkApproval(request, userId, tenantId);
      
      if (result.successful.length > 0) {
        showNotification(
          `${result.successful.length} pré-faturas processadas com sucesso`,
          'success'
        );
      }
      
      if (result.failed.length > 0) {
        showNotification(
          `${result.failed.length} pré-faturas falharam no processamento`,
          'error'
        );
      }

      // Reset selection and reload data
      setSelectedPreInvoices([]);
      setBulkAction(null);
      setBulkComments('');
      setShowBulkActions(false);
      await loadPendingPreInvoices();

    } catch (err) {
      console.error('Erro na ação em lote:', err);
      showNotification('Erro ao processar ação em lote', 'error');
    }
  };

  const togglePreInvoiceSelection = (preInvoiceId: string) => {
    setSelectedPreInvoices(prev => 
      prev.includes(preInvoiceId)
        ? prev.filter(id => id !== preInvoiceId)
        : [...prev, preInvoiceId]
    );
  };

  const selectAll = () => {
    setSelectedPreInvoices(
      selectedPreInvoices.length === pendingPreInvoices.length
        ? []
        : pendingPreInvoices.map(pi => pi.id)
    );
  };

  const getStatusBadge = (status: ProfessionalPreInvoice['status']) => {
    const badges = {
      submitted: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Submetida', icon: Clock },
      under_review: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Em Revisão', icon: RefreshCw },
    };

    const config = badges[status as keyof typeof badges];
    if (!config) return null;

    const IconComponent = config.icon;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        <IconComponent className="h-3 w-3 mr-1" />
        {config.label}
      </span>
    );
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-80 mb-6"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Notification Banner */}
      {notification && (
        <NotificationBanner
          message={notification.message}
          type={notification.type}
          onClose={() => setNotification(null)}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workflow de Aprovações</h1>
          <p className="text-gray-600 mt-1">
            Aprove ou rejeite pré-faturas profissionais pendentes
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {selectedPreInvoices.length > 0 && (
            <button
              onClick={() => setShowBulkActions(!showBulkActions)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
            >
              <CheckCheck className="h-4 w-4 mr-2" />
              Ações em Lote ({selectedPreInvoices.length})
            </button>
          )}
          <button
            onClick={loadPendingPreInvoices}
            className="border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </button>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por ID ou profissional..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex gap-2">
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="submitted">Apenas Submetidas</option>
              <option value="under_review">Apenas Em Revisão</option>
              <option value="all">Todas Pendentes</option>
            </select>
            
            <button
              onClick={selectAll}
              className="border border-gray-300 hover:bg-gray-50 px-3 py-2 rounded-lg transition-colors text-sm"
            >
              {selectedPreInvoices.length === pendingPreInvoices.length ? 'Desselecionar' : 'Selecionar'} Todas
            </button>
          </div>
        </div>
      </div>

      {/* Bulk Actions Panel */}
      {showBulkActions && selectedPreInvoices.length > 0 && (
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <h3 className="text-lg font-semibold text-purple-900 mb-4">
            Ações em Lote ({selectedPreInvoices.length} selecionadas)
          </h3>
          
          {!bulkAction && (
            <div className="flex gap-3">
              <button
                onClick={() => setBulkAction('approve')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                Aprovar Todas
              </button>
              <button
                onClick={() => setBulkAction('reject')}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Rejeitar Todas
              </button>
            </div>
          )}

          {bulkAction && (
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-purple-900 mb-2">
                  {bulkAction === 'approve' ? 'Comentários da aprovação:' : 'Motivo da rejeição:'}
                </label>
                <textarea
                  value={bulkComments}
                  onChange={(e) => setBulkComments(e.target.value)}
                  placeholder={bulkAction === 'approve' 
                    ? 'Comentários opcionais para todas as aprovações...' 
                    : 'Motivo da rejeição em lote...'
                  }
                  required={bulkAction === 'reject'}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                  rows={3}
                />
              </div>
              <div className="flex gap-3">
                <button
                  onClick={handleBulkAction}
                  disabled={bulkAction === 'reject' && !bulkComments.trim()}
                  className={`px-4 py-2 rounded-lg transition-colors text-sm ${
                    bulkAction === 'approve'
                      ? 'bg-green-600 hover:bg-green-700 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white disabled:bg-red-400'
                  }`}
                >
                  Confirmar {bulkAction === 'approve' ? 'Aprovações' : 'Rejeições'}
                </button>
                <button
                  onClick={() => {
                    setBulkAction(null);
                    setBulkComments('');
                  }}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Cancelar
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Pre-invoices List */}
      <div className="space-y-4">
        {pendingPreInvoices.map((preInvoice) => (
          <ApprovalCard
            key={preInvoice.id}
            preInvoice={preInvoice}
            isSelected={selectedPreInvoices.includes(preInvoice.id)}
            onToggleSelection={() => togglePreInvoiceSelection(preInvoice.id)}
            onApprove={handleApprove}
            onReject={handleReject}
            approvalHistory={approvalHistory[preInvoice.id] || []}
            formatCurrency={formatCurrency}
            formatDate={formatDate}
            getStatusBadge={getStatusBadge}
          />
        ))}
      </div>

      {pendingPreInvoices.length === 0 && !loading && (
        <div className="text-center py-12 bg-white rounded-lg border">
          <CheckSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Nenhuma pré-fatura pendente
          </h3>
          <p className="text-gray-500">
            Todas as pré-faturas foram processadas ou não há itens para revisão.
          </p>
        </div>
      )}
    </div>
  );
};

// Separate component for individual approval card
interface ApprovalCardProps {
  preInvoice: ProfessionalPreInvoice;
  isSelected: boolean;
  onToggleSelection: () => void;
  onApprove: (id: string, comments?: string) => void;
  onReject: (id: string, comments: string) => void;
  approvalHistory: PreInvoiceApprovalHistory[];
  formatCurrency: (value: number) => string;
  formatDate: (dateString: string) => string;
  getStatusBadge: (status: ProfessionalPreInvoice['status']) => JSX.Element | null;
}

const ApprovalCard: React.FC<ApprovalCardProps> = ({
  preInvoice,
  isSelected,
  onToggleSelection,
  onApprove,
  onReject,
  approvalHistory,
  formatCurrency,
  formatDate,
  getStatusBadge
}) => {
  const [showDetails, setShowDetails] = useState(false);
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [comments, setComments] = useState('');

  const handleAction = () => {
    if (action === 'approve') {
      onApprove(preInvoice.id, comments);
    } else if (action === 'reject') {
      onReject(preInvoice.id, comments);
    }
    setAction(null);
    setComments('');
  };

  return (
    <div className={`bg-white rounded-lg border transition-all ${
      isSelected ? 'border-purple-300 ring-2 ring-purple-100' : 'border-gray-200'
    } hover:shadow-md`}>
      <div className="p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-4">
            <input
              type="checkbox"
              checked={isSelected}
              onChange={onToggleSelection}
              className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded"
            />
            
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h3 className="text-lg font-semibold text-gray-900">
                  #{preInvoice.id.substring(0, 8).toUpperCase()}
                </h3>
                {getStatusBadge(preInvoice.status)}
              </div>
              
              <div className="text-sm text-gray-600 space-y-1">
                <p className="flex items-center">
                  <User className="h-4 w-4 mr-2" />
                  {preInvoice.professional?.first_name} {preInvoice.professional?.last_name}
                </p>
                <p className="flex items-center">
                  <Calendar className="h-4 w-4 mr-2" />
                  {formatDate(preInvoice.period_start)} - {formatDate(preInvoice.period_end)}
                </p>
              </div>
            </div>
          </div>

          <div className="text-right">
            <div className="text-sm text-gray-600">Valor Líquido</div>
            <div className="text-2xl font-bold text-gray-900">
              {formatCurrency(preInvoice.total_net)}
            </div>
            <div className="text-xs text-gray-500 mt-1">
              Retido: {formatCurrency(preInvoice.total_retained)}
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="mt-6 flex items-center justify-between">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
          >
            <MessageSquare className="h-4 w-4 mr-1" />
            {showDetails ? 'Ocultar Detalhes' : 'Ver Detalhes'}
          </button>

          {!action && (
            <div className="flex gap-2">
              <button
                onClick={() => setAction('approve')}
                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center text-sm"
              >
                <CheckSquare className="h-4 w-4 mr-2" />
                Aprovar
              </button>
              <button
                onClick={() => setAction('reject')}
                className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center text-sm"
              >
                <XCircle className="h-4 w-4 mr-2" />
                Rejeitar
              </button>
            </div>
          )}

          {action && (
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={comments}
                onChange={(e) => setComments(e.target.value)}
                placeholder={action === 'approve' ? 'Comentários opcionais...' : 'Motivo da rejeição...'}
                required={action === 'reject'}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
              />
              <button
                onClick={handleAction}
                disabled={action === 'reject' && !comments.trim()}
                className={`px-4 py-2 rounded-lg transition-colors text-sm ${
                  action === 'approve'
                    ? 'bg-green-600 hover:bg-green-700 text-white'
                    : 'bg-red-600 hover:bg-red-700 text-white disabled:bg-red-400'
                }`}
              >
                Confirmar
              </button>
              <button
                onClick={() => {
                  setAction(null);
                  setComments('');
                }}
                className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                Cancelar
              </button>
            </div>
          )}
        </div>

        {/* Expanded details */}
        {showDetails && (
          <div className="mt-6 pt-6 border-t border-gray-200">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Resumo Financeiro</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Valor Bruto:</span>
                    <span className="font-medium">{formatCurrency(preInvoice.total_gross)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Retenção:</span>
                    <span className="font-medium text-red-600">-{formatCurrency(preInvoice.total_retained)}</span>
                  </div>
                  <div className="flex justify-between border-t pt-2">
                    <span className="font-medium text-gray-900">Valor Líquido:</span>
                    <span className="font-bold text-gray-900">{formatCurrency(preInvoice.total_net)}</span>
                  </div>
                </div>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-3">Informações</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p>Criada em: {formatDate(preInvoice.created_at)}</p>
                  {preInvoice.submitted_at && (
                    <p>Submetida em: {formatDate(preInvoice.submitted_at)}</p>
                  )}
                  <p>Itens: {preInvoice.items?.length || 0} serviços</p>
                  {preInvoice.notes && (
                    <div className="mt-2">
                      <span className="font-medium">Observações:</span>
                      <p className="mt-1 text-gray-800">{preInvoice.notes}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Approval History */}
            {approvalHistory.length > 0 && (
              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-3">Histórico de Aprovações</h4>
                <div className="space-y-2">
                  {approvalHistory.map((history, index) => (
                    <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg text-sm">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-3 ${
                          history.action === 'approved' ? 'bg-green-400' : 
                          history.action === 'rejected' ? 'bg-red-400' : 'bg-blue-400'
                        }`} />
                        <span className="font-medium">{history.performed_by_name}</span>
                        <span className="mx-2 text-gray-400">•</span>
                        <span className="text-gray-600">
                          {history.action === 'approved' ? 'Aprovou' :
                           history.action === 'rejected' ? 'Rejeitou' : 'Comentou'}
                        </span>
                      </div>
                      <span className="text-gray-500">{formatDate(history.timestamp)}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
