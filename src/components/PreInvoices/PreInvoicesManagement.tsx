import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  Filter, 
  Download, 
  Plus, 
  Eye, 
  CheckSquare, 
  XCircle, 
  Clock,
  FileText,
  MoreHorizontal,
  Calendar,
  User,
  DollarSign,
  AlertTriangle
} from 'lucide-react';
import { preInvoiceService } from '../../services/preInvoiceService';
import type { 
  ProfessionalPreInvoice, 
  PreInvoiceFilters,
  ApprovalActionRequest 
} from '../../types/preInvoices';

interface PreInvoicesManagementProps {
  userId: string;
  tenantId: string;
  className?: string;
}

interface ViewModalProps {
  preInvoice: ProfessionalPreInvoice | null;
  isOpen: boolean;
  onClose: () => void;
  onApprove: (preInvoiceId: string, comments?: string) => void;
  onReject: (preInvoiceId: string, comments: string) => void;
}

const ViewModal: React.FC<ViewModalProps> = ({
  preInvoice,
  isOpen,
  onClose,
  onApprove,
  onReject
}) => {
  const [comments, setComments] = useState('');
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  
  if (!isOpen || !preInvoice) return null;

  const getStatusBadge = (status: ProfessionalPreInvoice['status']) => {
    const badges = {
      draft: 'bg-gray-100 text-gray-800',
      submitted: 'bg-yellow-100 text-yellow-800',
      under_review: 'bg-blue-100 text-blue-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      paid: 'bg-purple-100 text-purple-800',
      cancelled: 'bg-gray-100 text-gray-800'
    };
    
    const labels = {
      draft: 'Rascunho',
      submitted: 'Submetida',
      under_review: 'Em Revisão',
      approved: 'Aprovada',
      rejected: 'Rejeitada',
      paid: 'Paga',
      cancelled: 'Cancelada'
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badges[status]}`}>
        {labels[status]}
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
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handleAction = () => {
    if (action === 'approve') {
      onApprove(preInvoice.id, comments);
    } else if (action === 'reject') {
      onReject(preInvoice.id, comments);
    }
    setAction(null);
    setComments('');
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-4xl shadow-lg rounded-md bg-white">
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-lg font-bold text-gray-900">
              Pré-fatura #{preInvoice.id.substring(0, 8).toUpperCase()}
            </h3>
            <p className="text-gray-600 mt-1">
              {preInvoice.professional?.first_name} {preInvoice.professional?.last_name}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {getStatusBadge(preInvoice.status)}
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <XCircle className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Informações principais */}
            <div className="bg-gray-50 rounded-lg p-4">
              <h4 className="font-semibold text-gray-900 mb-4">Informações da Pré-fatura</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-600">Período:</span>
                  <p className="font-medium">
                    {formatDate(preInvoice.period_start)} - {formatDate(preInvoice.period_end)}
                  </p>
                </div>
                <div>
                  <span className="text-gray-600">Criada em:</span>
                  <p className="font-medium">{formatDate(preInvoice.created_at)}</p>
                </div>
                {preInvoice.submitted_at && (
                  <div>
                    <span className="text-gray-600">Submetida em:</span>
                    <p className="font-medium">{formatDate(preInvoice.submitted_at)}</p>
                  </div>
                )}
                {preInvoice.approved_at && (
                  <div>
                    <span className="text-gray-600">Aprovada em:</span>
                    <p className="font-medium">{formatDate(preInvoice.approved_at)}</p>
                  </div>
                )}
              </div>
              {preInvoice.notes && (
                <div className="mt-4">
                  <span className="text-gray-600 text-sm">Observações:</span>
                  <p className="mt-1 text-sm text-gray-800">{preInvoice.notes}</p>
                </div>
              )}
            </div>

            {/* Itens da pré-fatura */}
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Itens da Pré-fatura</h4>
              <div className="bg-white border rounded-lg overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Data
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Serviço
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Paciente
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Valor Bruto
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Retenção
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Valor Líquido
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {preInvoice.items?.map((item) => (
                        <tr key={item.id}>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                            {formatDate(item.appointment_date)}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {item.service_name}
                          </td>
                          <td className="px-6 py-4 text-sm text-gray-900">
                            {item.patient_name}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                            {formatCurrency(item.gross_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-red-600 text-right">
                            -{formatCurrency(item.retention_amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                            {formatCurrency(item.net_amount)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          <div className="space-y-6">
            {/* Resumo financeiro */}
            <div className="bg-blue-50 rounded-lg p-4">
              <h4 className="font-semibold text-blue-900 mb-4">Resumo Financeiro</h4>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-blue-700">Valor Bruto:</span>
                  <span className="font-medium text-blue-900">
                    {formatCurrency(preInvoice.total_gross)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-blue-700">Retenção:</span>
                  <span className="font-medium text-red-600">
                    -{formatCurrency(preInvoice.total_retained)}
                  </span>
                </div>
                <div className="border-t border-blue-200 pt-2 flex justify-between">
                  <span className="font-semibold text-blue-900">Valor Líquido:</span>
                  <span className="font-bold text-blue-900">
                    {formatCurrency(preInvoice.total_net)}
                  </span>
                </div>
              </div>
            </div>

            {/* Ações de aprovação */}
            {(['submitted', 'under_review'] as const).includes(preInvoice.status) && (
              <div className="bg-white border rounded-lg p-4">
                <h4 className="font-semibold text-gray-900 mb-4">Ações</h4>
                
                {!action && (
                  <div className="space-y-2">
                    <button
                      onClick={() => setAction('approve')}
                      className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <CheckSquare className="h-4 w-4 mr-2" />
                      Aprovar
                    </button>
                    <button
                      onClick={() => setAction('reject')}
                      className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center justify-center"
                    >
                      <XCircle className="h-4 w-4 mr-2" />
                      Rejeitar
                    </button>
                  </div>
                )}

                {action && (
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        {action === 'approve' ? 'Comentários da aprovação:' : 'Motivo da rejeição:'}
                      </label>
                      <textarea
                        value={comments}
                        onChange={(e) => setComments(e.target.value)}
                        placeholder={action === 'approve' 
                          ? 'Comentários opcionais...' 
                          : 'Descreva o motivo da rejeição...'
                        }
                        required={action === 'reject'}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        rows={3}
                      />
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={handleAction}
                        disabled={action === 'reject' && !comments.trim()}
                        className={`flex-1 px-4 py-2 rounded-lg transition-colors text-sm ${
                          action === 'approve'
                            ? 'bg-green-600 hover:bg-green-700 text-white'
                            : 'bg-red-600 hover:bg-red-700 text-white disabled:bg-red-400'
                        }`}
                      >
                        Confirmar {action === 'approve' ? 'Aprovação' : 'Rejeição'}
                      </button>
                      <button
                        onClick={() => {
                          setAction(null);
                          setComments('');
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

            {/* Histórico de aprovação (se existir) */}
            {preInvoice.approval_comments && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <h4 className="font-semibold text-green-900 mb-2">Comentários da Aprovação</h4>
                <p className="text-sm text-green-800">{preInvoice.approval_comments}</p>
                {preInvoice.approver && (
                  <p className="text-xs text-green-600 mt-2">
                    Por: {preInvoice.approver.first_name} {preInvoice.approver.last_name}
                  </p>
                )}
              </div>
            )}

            {preInvoice.rejection_reason && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-900 mb-2">Motivo da Rejeição</h4>
                <p className="text-sm text-red-800">{preInvoice.rejection_reason}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export const PreInvoicesManagement: React.FC<PreInvoicesManagementProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [preInvoices, setPreInvoices] = useState<ProfessionalPreInvoice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize] = useState(10);
  const [selectedPreInvoice, setSelectedPreInvoice] = useState<ProfessionalPreInvoice | null>(null);
  const [showViewModal, setShowViewModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<PreInvoiceFilters>({});
  const [showFilters, setShowFilters] = useState(false);

  const loadPreInvoices = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const searchFilters: PreInvoiceFilters = {
        ...filters,
      };

      const { data, count } = await preInvoiceService.getPreInvoices(
        searchFilters,
        userId,
        tenantId,
        pageSize,
        (currentPage - 1) * pageSize
      );

      setPreInvoices(data);
      setTotalCount(count);
    } catch (err) {
      console.error('Erro ao carregar pré-faturas:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }, [filters, currentPage, pageSize, userId, tenantId]);

  useEffect(() => {
    loadPreInvoices();
  }, [loadPreInvoices]);

  const handleApprove = async (preInvoiceId: string, comments?: string) => {
    try {
      const request: ApprovalActionRequest = {
        pre_invoice_id: preInvoiceId,
        action: 'approve',
        comments
      };
      
      await preInvoiceService.approvePreInvoice(request, userId, tenantId);
      await loadPreInvoices(); // Recarregar lista
      setShowViewModal(false);
    } catch (err) {
      console.error('Erro ao aprovar pré-fatura:', err);
      // TODO: Mostrar erro em toast/modal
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
      await loadPreInvoices(); // Recarregar lista
      setShowViewModal(false);
    } catch (err) {
      console.error('Erro ao rejeitar pré-fatura:', err);
      // TODO: Mostrar erro em toast/modal
    }
  };

  const getStatusBadge = (status: ProfessionalPreInvoice['status']) => {
    const badges = {
      draft: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Rascunho' },
      submitted: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Submetida' },
      under_review: { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Em Revisão' },
      approved: { bg: 'bg-green-100', text: 'text-green-800', label: 'Aprovada' },
      rejected: { bg: 'bg-red-100', text: 'text-red-800', label: 'Rejeitada' },
      paid: { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Paga' },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelada' }
    };

    const config = badges[status];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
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
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const totalPages = Math.ceil(totalCount / pageSize);

  if (loading && preInvoices.length === 0) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="space-y-4">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="h-16 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Gestão de Pré-faturas</h1>
          <p className="text-gray-600 mt-1">Gerencie todas as pré-faturas profissionais</p>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center">
            <Plus className="h-4 w-4 mr-2" />
            Nova Pré-fatura
          </button>
          <button className="border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors flex items-center">
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Filtros e busca */}
      <div className="bg-white rounded-lg shadow-sm border p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Buscar por profissional, ID ou período..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
                showFilters ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
              }`}
            >
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </button>
            
            <select
              value={filters.status || ''}
              onChange={(e) => setFilters({ ...filters, status: e.target.value as any || undefined })}
              className="border border-gray-300 rounded-lg px-3 py-2 bg-white"
            >
              <option value="">Todos os status</option>
              <option value="draft">Rascunho</option>
              <option value="submitted">Submetida</option>
              <option value="approved">Aprovada</option>
              <option value="rejected">Rejeitada</option>
              <option value="paid">Paga</option>
            </select>
          </div>
        </div>

        {/* Filtros expandidos */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Período início
                </label>
                <input
                  type="date"
                  value={filters.period_start || ''}
                  onChange={(e) => setFilters({ ...filters, period_start: e.target.value || undefined })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Período fim
                </label>
                <input
                  type="date"
                  value={filters.period_end || ''}
                  onChange={(e) => setFilters({ ...filters, period_end: e.target.value || undefined })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor mínimo
                </label>
                <input
                  type="number"
                  placeholder="R$ 0,00"
                  value={filters.min_amount || ''}
                  onChange={(e) => setFilters({ ...filters, min_amount: Number(e.target.value) || undefined })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor máximo
                </label>
                <input
                  type="number"
                  placeholder="R$ 0,00"
                  value={filters.max_amount || ''}
                  onChange={(e) => setFilters({ ...filters, max_amount: Number(e.target.value) || undefined })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Lista de pré-faturas */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID / Profissional
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Período
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Bruto
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Líquido
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Criada em
                </th>
                <th className="relative px-6 py-3">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {preInvoices.map((preInvoice) => (
                <tr key={preInvoice.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">
                        #{preInvoice.id.substring(0, 8).toUpperCase()}
                      </div>
                      <div className="text-sm text-gray-500">
                        {preInvoice.professional?.first_name} {preInvoice.professional?.last_name}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {formatDate(preInvoice.period_start)} - {formatDate(preInvoice.period_end)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(preInvoice.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900 text-right">
                    {formatCurrency(preInvoice.total_gross)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                    {formatCurrency(preInvoice.total_net)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(preInvoice.created_at)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => {
                        setSelectedPreInvoice(preInvoice);
                        setShowViewModal(true);
                      }}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      <MoreHorizontal className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {preInvoices.length === 0 && !loading && (
          <div className="text-center py-12">
            <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma pré-fatura encontrada
            </h3>
            <p className="text-gray-500">
              Não há pré-faturas que correspondam aos filtros selecionados.
            </p>
          </div>
        )}
      </div>

      {/* Paginação */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between bg-white px-4 py-3 sm:px-6 border rounded-lg">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Anterior
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Próximo
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Mostrando{' '}
                <span className="font-medium">{(currentPage - 1) * pageSize + 1}</span>
                {' '}até{' '}
                <span className="font-medium">
                  {Math.min(currentPage * pageSize, totalCount)}
                </span>
                {' '}de{' '}
                <span className="font-medium">{totalCount}</span>
                {' '}resultados
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Anterior
                </button>
                {[...Array(totalPages)].map((_, index) => {
                  const page = index + 1;
                  if (
                    page === 1 ||
                    page === totalPages ||
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  ) {
                    return (
                      <button
                        key={page}
                        onClick={() => setCurrentPage(page)}
                        className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                          page === currentPage
                            ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                            : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                        }`}
                      >
                        {page}
                      </button>
                    );
                  } else if (
                    page === currentPage - 2 ||
                    page === currentPage + 2
                  ) {
                    return (
                      <span
                        key={page}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700"
                      >
                        ...
                      </span>
                    );
                  }
                  return null;
                })}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  Próximo
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}

      {/* Modal de visualização */}
      <ViewModal
        preInvoice={selectedPreInvoice}
        isOpen={showViewModal}
        onClose={() => {
          setShowViewModal(false);
          setSelectedPreInvoice(null);
        }}
        onApprove={handleApprove}
        onReject={handleReject}
      />
    </div>
  );
};
