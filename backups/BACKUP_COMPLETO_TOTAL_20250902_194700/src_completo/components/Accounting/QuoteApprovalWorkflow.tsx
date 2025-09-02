import React, { useState, useEffect } from 'react';
import { 
  CheckCircle, XCircle, Clock, Users, Settings, AlertTriangle, 
  TrendingUp, DollarSign, Percent, Eye, Edit, Save, X, Plus,
  ArrowRight, Shield, FileText, MessageSquare, Calendar
} from 'lucide-react';
import type { 
  EnterpriseQuote, 
  QuoteApprovalWorkflow as QuoteApprovalWorkflowType
} from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface QuoteApprovalWorkflowProps {
  quotes: EnterpriseQuote[];
  onQuoteUpdate: (quote: EnterpriseQuote) => void;
}

export default function QuoteApprovalWorkflow({ quotes, onQuoteUpdate }: QuoteApprovalWorkflowProps) {
  const [workflows, setWorkflows] = useState<QuoteApprovalWorkflowType[]>([]);
  const [selectedQuote, setSelectedQuote] = useState<EnterpriseQuote | null>(null);
  const [approvalComment, setApprovalComment] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [showApprovalModal, setShowApprovalModal] = useState(false);
  const [showWorkflowConfig, setShowWorkflowConfig] = useState(false);
  const [loading, setLoading] = useState(true);

  // Mock workflow configurations
  const mockWorkflows: QuoteApprovalWorkflowType[] = [
    {
      id: 'wf-1',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Workflow Padrão Odontologia',
      description: 'Workflow para aprovação de orçamentos odontológicos',
      approval_rules: [
        {
          min_amount: 0,
          max_amount: 1000,
          requires_approval: false,
          approver_role: 'ADMIN',
          auto_approve_below: 500
        },
        {
          min_amount: 1000,
          max_amount: 5000,
          margin_threshold: 20,
          requires_approval: true,
          approver_role: 'SUPERVISOR',
          auto_approve_below: 1500
        },
        {
          min_amount: 5000,
          max_amount: 999999,
          margin_threshold: 15,
          requires_approval: true,
          approver_role: 'DIRECTOR',
          auto_approve_below: 0
        }
      ],
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setWorkflows(mockWorkflows);
      setLoading(false);
    }, 500);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getQuotesNeedingApproval = () => {
    return quotes.filter(quote => 
      quote.status === 'ANALISE' || 
      quote.approval_workflow_status === 'PENDENTE'
    );
  };

  const getApprovalRule = (quote: EnterpriseQuote) => {
    const workflow = workflows.find(w => w.active);
    if (!workflow) return null;

    return workflow.approval_rules.find(rule => 
      quote.net_amount >= (rule.min_amount || 0) && 
      quote.net_amount <= (rule.max_amount || Infinity)
    );
  };

  const shouldAutoApprove = (quote: EnterpriseQuote) => {
    const rule = getApprovalRule(quote);
    if (!rule || !rule.auto_approve_below) return false;
    
    return quote.net_amount <= rule.auto_approve_below;
  };

  const calculateMargin = (quote: EnterpriseQuote) => {
    // Mock calculation - in real implementation would use cost data
    const estimatedCost = quote.total_amount * 0.6; // 60% cost assumption
    const profit = quote.net_amount - estimatedCost;
    return (profit / quote.net_amount) * 100;
  };

  const handleApproval = async (quote: EnterpriseQuote, approved: boolean, comment?: string) => {
    const updatedQuote: EnterpriseQuote = {
      ...quote,
      approval_workflow_status: approved ? 'APROVADO' : 'REJEITADO',
      status: approved ? 'APROVADO' : 'REJEITADO',
      approved_by: 'current-user',
      approved_at: new Date().toISOString(),
      rejection_reason: approved ? undefined : (rejectionReason || comment),
      updated_at: new Date().toISOString()
    };

    onQuoteUpdate(updatedQuote);
    setShowApprovalModal(false);
    setSelectedQuote(null);
    setApprovalComment('');
    setRejectionReason('');
  };

  const getApprovalStats = () => {
    const total = quotes.length;
    const pending = quotes.filter(q => q.approval_workflow_status === 'PENDENTE').length;
    const approved = quotes.filter(q => q.approval_workflow_status === 'APROVADO').length;
    const rejected = quotes.filter(q => q.approval_workflow_status === 'REJEITADO').length;
    const autoApproved = quotes.filter(q => shouldAutoApprove(q)).length;

    return { total, pending, approved, rejected, autoApproved };
  };

  const stats = getApprovalStats();
  const pendingQuotes = getQuotesNeedingApproval();

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Workflow de Aprovação</h2>
            <p className="text-gray-600 mt-1">
              Gestão automática de aprovações com regras configuráveis por valor e margem
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowWorkflowConfig(true)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Configurar Workflow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Pendentes</h3>
            <Clock className="h-5 w-5 text-yellow-600" />
          </div>
          <p className="text-2xl font-bold text-yellow-600">{stats.pending}</p>
          <p className="text-sm text-gray-500">Aguardando aprovação</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Aprovados</h3>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-600">{stats.approved}</p>
          <p className="text-sm text-gray-500">Este mês</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Rejeitados</h3>
            <XCircle className="h-5 w-5 text-red-600" />
          </div>
          <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
          <p className="text-sm text-gray-500">Revisão necessária</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Auto-Aprovados</h3>
            <Shield className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-blue-600">{stats.autoApproved}</p>
          <p className="text-sm text-gray-500">Automáticos</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Taxa Aprovação</h3>
            <TrendingUp className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-purple-600">
            {stats.total > 0 ? ((stats.approved / stats.total) * 100).toFixed(1) : 0}%
          </p>
          <p className="text-sm text-gray-500">Últimos 30 dias</p>
        </div>
      </div>

      {/* Pending Approvals */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Orçamentos Pendentes de Aprovação</h3>
        
        {pendingQuotes.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
            <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Nenhum orçamento pendente</h4>
            <p className="text-gray-600">Todos os orçamentos foram processados.</p>
          </div>
        ) : (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Orçamento / Paciente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Valor / Margem
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Regra de Aprovação
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tempo Pendente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Ações
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {pendingQuotes.map((quote) => {
                    const rule = getApprovalRule(quote);
                    const margin = calculateMargin(quote);
                    const hoursPending = Math.floor((Date.now() - new Date(quote.created_at).getTime()) / (1000 * 60 * 60));
                    
                    return (
                      <tr key={quote.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm font-medium text-blue-600">
                                {quote.quote_number}
                              </span>
                              {shouldAutoApprove(quote) && (
                                <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                                  Auto-aprovável
                                </span>
                              )}
                            </div>
                            <p className="font-medium text-gray-900 mt-1">{quote.patient_name}</p>
                            <p className="text-sm text-gray-500">{quote.specialty}</p>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div>
                            <p className="text-lg font-bold text-gray-900">
                              {formatCurrency(quote.net_amount)}
                            </p>
                            <div className="flex items-center space-x-1">
                              <Percent className="h-3 w-3 text-gray-400" />
                              <span className={`text-sm font-medium ${
                                margin >= 20 ? 'text-green-600' : 
                                margin >= 10 ? 'text-yellow-600' : 'text-red-600'
                              }`}>
                                {margin.toFixed(1)}% margem
                              </span>
                            </div>
                            {quote.installments_count > 1 && (
                              <p className="text-xs text-gray-500">
                                {quote.installments_count}x parcelas
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          {rule ? (
                            <div>
                              <p className="text-sm font-medium text-gray-900">
                                {formatCurrency(rule.min_amount || 0)} - {formatCurrency(rule.max_amount || 999999)}
                              </p>
                              <p className="text-sm text-gray-600">Aprovador: {rule.approver_role}</p>
                              {rule.margin_threshold && (
                                <p className="text-xs text-gray-500">
                                  Margem mín: {rule.margin_threshold}%
                                </p>
                              )}
                            </div>
                          ) : (
                            <span className="text-sm text-gray-500">Sem regra definida</span>
                          )}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center space-x-1">
                            <Clock className="h-4 w-4 text-gray-400" />
                            <span className={`text-sm ${
                              hoursPending > 24 ? 'text-red-600 font-medium' :
                              hoursPending > 8 ? 'text-yellow-600' : 'text-gray-600'
                            }`}>
                              {hoursPending}h
                            </span>
                          </div>
                          <p className="text-xs text-gray-500">
                            {formatDate(quote.created_at)}
                          </p>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setSelectedQuote(quote);
                                setShowApprovalModal(true);
                              }}
                              className="text-blue-600 hover:text-blue-800 transition-colors"
                              title="Revisar"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            
                            <button
                              onClick={() => handleApproval(quote, true)}
                              className="text-green-600 hover:text-green-800 transition-colors"
                              title="Aprovar"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </button>
                            
                            <button
                              onClick={() => {
                                setSelectedQuote(quote);
                                setShowApprovalModal(true);
                              }}
                              className="text-red-600 hover:text-red-800 transition-colors"
                              title="Rejeitar"
                            >
                              <XCircle className="h-4 w-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>

      {/* Workflow Configuration */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Configuração de Workflows</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-1 gap-6">
          {workflows.map((workflow) => (
            <div key={workflow.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">{workflow.name}</h4>
                  <p className="text-sm text-gray-600">{workflow.description}</p>
                </div>
                <div className="flex items-center space-x-2">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                    workflow.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                  }`}>
                    {workflow.active ? 'Ativo' : 'Inativo'}
                  </span>
                  <button className="text-blue-600 hover:text-blue-800 transition-colors">
                    <Edit className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                <h5 className="font-medium text-gray-900">Regras de Aprovação</h5>
                
                {workflow.approval_rules.map((rule, index) => (
                  <div key={index} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Faixa de Valor
                        </label>
                        <p className="text-sm text-gray-900">
                          {formatCurrency(rule.min_amount || 0)} - {formatCurrency(rule.max_amount || 999999)}
                        </p>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Aprovação
                        </label>
                        <div className="flex items-center space-x-2">
                          {rule.requires_approval ? (
                            <AlertTriangle className="h-4 w-4 text-yellow-600" />
                          ) : (
                            <CheckCircle className="h-4 w-4 text-green-600" />
                          )}
                          <span className="text-sm text-gray-900">
                            {rule.requires_approval ? 'Obrigatória' : 'Automática'}
                          </span>
                        </div>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Aprovador
                        </label>
                        <p className="text-sm text-gray-900">{rule.approver_role}</p>
                      </div>
                      
                      <div>
                        <label className="block text-xs font-medium text-gray-700 mb-1">
                          Auto-aprovação
                        </label>
                        <p className="text-sm text-gray-900">
                          {rule.auto_approve_below ? `< ${formatCurrency(rule.auto_approve_below)}` : 'Desabilitada'}
                        </p>
                      </div>
                    </div>
                    
                    {rule.margin_threshold && (
                      <div className="mt-3 pt-3 border-t border-gray-200">
                        <div className="flex items-center space-x-2">
                          <Percent className="h-4 w-4 text-blue-600" />
                          <span className="text-sm text-gray-700">
                            Margem mínima: {rule.margin_threshold}%
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Approval Modal */}
      {showApprovalModal && selectedQuote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Revisar Orçamento {selectedQuote.quote_number}
                </h3>
                <button 
                  onClick={() => setShowApprovalModal(false)}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>

            <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
              <div className="space-y-6">
                {/* Quote Details */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Detalhes do Orçamento</h4>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Paciente</label>
                        <p className="text-sm text-gray-900">{selectedQuote.patient_name}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Especialidade</label>
                        <p className="text-sm text-gray-900">{selectedQuote.specialty}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Valor Total</label>
                        <p className="text-lg font-bold text-gray-900">{formatCurrency(selectedQuote.net_amount)}</p>
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700">Margem Estimada</label>
                        <p className="text-lg font-bold text-green-600">{calculateMargin(selectedQuote).toFixed(1)}%</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Approval Actions */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Ação de Aprovação</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Comentários (opcional)
                      </label>
                      <textarea
                        value={approvalComment}
                        onChange={(e) => setApprovalComment(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Adicione observações sobre a aprovação..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Motivo da Rejeição (se aplicável)
                      </label>
                      <textarea
                        value={rejectionReason}
                        onChange={(e) => setRejectionReason(e.target.value)}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Descreva o motivo da rejeição..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 bg-gray-50">
              <div className="flex items-center justify-end space-x-3">
                <button
                  onClick={() => setShowApprovalModal(false)}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => handleApproval(selectedQuote, false, rejectionReason)}
                  className="bg-red-600 hover:bg-red-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <XCircle className="h-4 w-4" />
                  <span>Rejeitar</span>
                </button>
                <button
                  onClick={() => handleApproval(selectedQuote, true, approvalComment)}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>Aprovar</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
