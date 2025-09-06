import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Eye, Edit, FileText, CheckCircle, Clock, XCircle, 
  Send, Calculator, TrendingUp, Users, DollarSign, Calendar,
  Filter, Download, ArrowRight, AlertTriangle, Zap, ThumbsUp
} from 'lucide-react';
import type { 
  EnterpriseQuote, 
  EnterpriseQuoteItem, 
  QuoteClassificationResult,
  TussService, 
  PaymentMethod,
  EnterpriseChartOfAccounts 
} from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface EnterpriseQuoteManagerProps {
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
  tussServices: TussService[];
  paymentMethods: PaymentMethod[];
}

export default function EnterpriseQuoteManager({ 
  accounts, 
  resultCenters, 
  tussServices, 
  paymentMethods 
}: EnterpriseQuoteManagerProps) {
  const [quotes, setQuotes] = useState<EnterpriseQuote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('ALL');
  const [selectedQuote, setSelectedQuote] = useState<EnterpriseQuote | null>(null);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [showApprovalModal, setShowApprovalModal] = useState(false);

  // Mock quotes data
  const mockQuotes: EnterpriseQuote[] = [
    {
      id: 'quote-1',
      tenant_id: CURRENT_TENANT_ID,
      quote_number: 'ORC-2024-001',
      customer_id: 'customer-1',
      patient_name: 'Ana Silva Santos',
      patient_document: '123.456.789-00',
      patient_phone: '(11) 99999-9999',
      patient_email: 'ana.silva@email.com',
      professional_id: 'prof-1',
      specialty: 'ODONTOLOGIA',
      result_center_id: 'rc-ortodontia',
      total_amount: 5200.00,
      discount_amount: 200.00,
      tax_amount: 0.00,
      net_amount: 5000.00,
      payment_terms: 'Parcelado em 10x de R$ 500,00',
      payment_method_id: 'pm-3',
      installments_count: 10,
      validity_date: '2024-02-15',
      status: 'APROVADO',
      approval_workflow_status: 'APROVADO',
      approved_by: 'admin-1',
      approved_at: '2024-01-16T10:30:00Z',
      observations: 'Tratamento ortodôntico completo com aparelho fixo metálico',
      created_by: 'user-1',
      created_at: '2024-01-15T09:15:00Z',
      updated_at: '2024-01-16T10:30:00Z',
      quote_items: [
        {
          id: 'qi-1',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: 'quote-1',
          tuss_service_id: 'tuss-1',
          quantity: 1,
          unit_price: 120.00,
          discount_percent: 0,
          tax_percent: 0,
          total_price: 120.00,
          chart_account_id: 'receita-consultas-odonto',
          result_center_id: 'rc-ortodontia',
          observations: 'Consulta inicial para avaliação ortodôntica',
          created_at: '2024-01-15T09:15:00Z'
        },
        {
          id: 'qi-2',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: 'quote-1',
          tuss_service_id: 'tuss-2',
          quantity: 1,
          unit_price: 1800.00,
          discount_percent: 0,
          tax_percent: 0,
          total_price: 1800.00,
          chart_account_id: 'receita-ortodontia',
          result_center_id: 'rc-ortodontia',
          observations: 'Instalação de aparelho ortodôntico fixo',
          created_at: '2024-01-15T09:15:00Z'
        }
      ],
      classification_rules: [
        {
          id: 'qcr-1',
          quote_item_id: 'qi-1',
          classification_rule_id: 'rule-1',
          suggested_account_id: 'receita-consultas-odonto',
          suggested_result_center_id: 'rc-ortodontia',
          confidence_score: 0.95,
          applied: true,
          applied_by: 'system',
          applied_at: '2024-01-15T09:15:00Z'
        }
      ]
    },
    {
      id: 'quote-2',
      tenant_id: CURRENT_TENANT_ID,
      quote_number: 'ORC-2024-002',
      customer_id: 'customer-2',
      patient_name: 'Carlos Oliveira',
      patient_document: '987.654.321-00',
      patient_phone: '(11) 88888-8888',
      patient_email: 'carlos.oliveira@email.com',
      professional_id: 'prof-2',
      specialty: 'MEDICINA',
      result_center_id: 'rc-medicina',
      total_amount: 800.00,
      discount_amount: 50.00,
      tax_amount: 0.00,
      net_amount: 750.00,
      payment_terms: 'Parcelado em 3x de R$ 250,00',
      payment_method_id: 'pm-3',
      installments_count: 3,
      validity_date: '2024-02-20',
      status: 'ENVIADO',
      approval_workflow_status: 'APROVADO',
      approved_by: 'admin-1',
      approved_at: '2024-01-18T14:20:00Z',
      observations: 'Consulta médica e exames complementares',
      created_by: 'user-2',
      created_at: '2024-01-18T13:45:00Z',
      updated_at: '2024-01-18T14:20:00Z',
      quote_items: [
        {
          id: 'qi-3',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: 'quote-2',
          tuss_service_id: 'tuss-4',
          quantity: 1,
          unit_price: 180.00,
          discount_percent: 0,
          tax_percent: 0,
          total_price: 180.00,
          chart_account_id: 'receita-medicina',
          result_center_id: 'rc-medicina',
          created_at: '2024-01-18T13:45:00Z'
        },
        {
          id: 'qi-4',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: 'quote-2',
          tuss_service_id: 'tuss-5',
          quantity: 3,
          unit_price: 80.00,
          discount_percent: 0,
          tax_percent: 0,
          total_price: 240.00,
          chart_account_id: 'receita-exames',
          result_center_id: 'rc-medicina',
          created_at: '2024-01-18T13:45:00Z'
        }
      ]
    },
    {
      id: 'quote-3',
      tenant_id: CURRENT_TENANT_ID,
      quote_number: 'ORC-2024-003',
      customer_id: 'customer-3',
      patient_name: 'Maria Fernanda Costa',
      patient_document: '456.789.123-00',
      patient_phone: '(11) 77777-7777',
      patient_email: 'maria.costa@email.com',
      professional_id: 'prof-3',
      specialty: 'IMPLANTODONTIA',
      result_center_id: 'rc-implantodontia',
      total_amount: 12500.00,
      discount_amount: 500.00,
      tax_amount: 0.00,
      net_amount: 12000.00,
      payment_terms: 'Parcelado em 12x de R$ 1.000,00',
      payment_method_id: 'pm-3',
      installments_count: 12,
      validity_date: '2024-02-25',
      status: 'ANALISE',
      approval_workflow_status: 'PENDENTE',
      observations: 'Implante completo com prótese sobre implante',
      created_by: 'user-3',
      created_at: '2024-01-20T16:30:00Z',
      updated_at: '2024-01-20T16:30:00Z',
      quote_items: [
        {
          id: 'qi-5',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: 'quote-3',
          tuss_service_id: 'tuss-3',
          quantity: 2,
          unit_price: 3500.00,
          discount_percent: 0,
          tax_percent: 0,
          total_price: 7000.00,
          chart_account_id: 'receita-implantes',
          result_center_id: 'rc-implantodontia',
          created_at: '2024-01-20T16:30:00Z'
        }
      ]
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setQuotes(mockQuotes);
      setLoading(false);
    }, 800);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      RASCUNHO: 'bg-gray-100 text-gray-800',
      ANALISE: 'bg-yellow-100 text-yellow-800',
      APROVADO: 'bg-green-100 text-green-800',
      REJEITADO: 'bg-red-100 text-red-800',
      ENVIADO: 'bg-blue-100 text-blue-800',
      ACEITO: 'bg-emerald-100 text-emerald-800',
      EXPIRADO: 'bg-orange-100 text-orange-800',
      CONVERTIDO: 'bg-purple-100 text-purple-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return <Edit className="h-4 w-4" />;
      case 'ANALISE':
        return <Clock className="h-4 w-4" />;
      case 'APROVADO':
        return <CheckCircle className="h-4 w-4" />;
      case 'REJEITADO':
        return <XCircle className="h-4 w-4" />;
      case 'ENVIADO':
        return <Send className="h-4 w-4" />;
      case 'ACEITO':
        return <ThumbsUp className="h-4 w-4" />;
      case 'CONVERTIDO':
        return <ArrowRight className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getApprovalBadge = (status?: string) => {
    if (!status) return null;
    
    const styles = {
      PENDENTE: 'bg-yellow-100 text-yellow-800',
      APROVADO: 'bg-green-100 text-green-800',
      REJEITADO: 'bg-red-100 text-red-800'
    };
    
    const icons = {
      PENDENTE: <Clock className="h-3 w-3" />,
      APROVADO: <CheckCircle className="h-3 w-3" />,
      REJEITADO: <XCircle className="h-3 w-3" />
    };
    
    return (
      <span className={`inline-flex items-center space-x-1 px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {icons[status as keyof typeof icons]}
        <span>{status}</span>
      </span>
    );
  };

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = quote.quote_number.includes(searchTerm) ||
                          quote.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          quote.patient_document.includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || quote.status === statusFilter;
    const matchesSpecialty = specialtyFilter === 'ALL' || quote.specialty === specialtyFilter;
    
    return matchesSearch && matchesStatus && matchesSpecialty;
  });

  const handleQuoteAction = (quote: EnterpriseQuote, action: string) => {
    setSelectedQuote(quote);
    
    switch (action) {
      case 'view':
        setShowQuoteModal(true);
        break;
      case 'approve':
        setShowApprovalModal(true);
        break;
      case 'convert':
        // TODO: Implementar conversão para contrato
        alert('Conversão para contrato será implementada na Fase 6');
        break;
      default:
        break;
    }
  };

  const calculateQuoteMetrics = () => {
    const total = quotes.length;
    const approved = quotes.filter(q => q.status === 'APROVADO').length;
    const pending = quotes.filter(q => q.approval_workflow_status === 'PENDENTE').length;
    const totalValue = quotes.reduce((sum, q) => sum + q.net_amount, 0);
    const avgValue = total > 0 ? totalValue / total : 0;
    const conversionRate = total > 0 ? (quotes.filter(q => q.status === 'CONVERTIDO').length / total) * 100 : 0;
    
    return { total, approved, pending, totalValue, avgValue, conversionRate };
  };

  const metrics = calculateQuoteMetrics();

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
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
            <h2 className="text-3xl font-bold text-gray-900">Orçamentos Enterprise</h2>
            <p className="text-gray-600 mt-1">
              Gestão inteligente de orçamentos com classificação automática e workflow de aprovação
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Plus className="h-4 w-4" />
              <span>Novo Orçamento</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por número, paciente ou documento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todos os Status</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="ANALISE">Em Análise</option>
            <option value="APROVADO">Aprovado</option>
            <option value="REJEITADO">Rejeitado</option>
            <option value="ENVIADO">Enviado</option>
            <option value="ACEITO">Aceito</option>
            <option value="CONVERTIDO">Convertido</option>
          </select>
          
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Especialidades</option>
            <option value="ODONTOLOGIA">Odontologia</option>
            <option value="MEDICINA">Medicina</option>
            <option value="FISIOTERAPIA">Fisioterapia</option>
            <option value="FONOAUDIOLOGIA">Fonoaudiologia</option>
            <option value="IMPLANTODONTIA">Implantodontia</option>
          </select>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total</h3>
            <FileText className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{metrics.total}</p>
          <p className="text-sm text-gray-500">Orçamentos</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Aprovados</h3>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{metrics.approved}</p>
          <p className="text-sm text-gray-500">Prontos para envio</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Pendentes</h3>
            <Clock className="h-5 w-5 text-yellow-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{metrics.pending}</p>
          <p className="text-sm text-gray-500">Aguardando análise</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Valor Total</h3>
            <DollarSign className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.totalValue)}</p>
          <p className="text-sm text-gray-500">Em propostas</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Valor Médio</h3>
            <Calculator className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(metrics.avgValue)}</p>
          <p className="text-sm text-gray-500">Por orçamento</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Conversão</h3>
            <TrendingUp className="h-5 w-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{metrics.conversionRate.toFixed(1)}%</p>
          <p className="text-sm text-gray-500">Taxa de fechamento</p>
        </div>
      </div>

      {/* Quotes Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Orçamentos</h3>
            <span className="text-sm text-gray-500">
              {filteredQuotes.length} de {quotes.length} orçamentos
            </span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Orçamento / Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor / Desconto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status / Aprovação
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Validade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredQuotes.map((quote) => {
                const resultCenter = resultCenters.find(rc => rc.id === quote.result_center_id);
                const paymentMethod = paymentMethods.find(pm => pm.id === quote.payment_method_id);
                
                return (
                  <tr key={quote.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-medium text-blue-600">
                            {quote.quote_number}
                          </span>
                          {quote.quote_items && quote.quote_items.length > 0 && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                              {quote.quote_items.length} itens
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 mt-1">{quote.patient_name}</p>
                        <p className="text-sm text-gray-500">{quote.patient_document}</p>
                        {quote.patient_phone && (
                          <p className="text-sm text-gray-500">{quote.patient_phone}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <span className="text-sm font-medium text-gray-900">{quote.specialty}</span>
                        {resultCenter && (
                          <p className="text-sm text-gray-500">{resultCenter.name}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">
                          {formatCurrency(quote.net_amount)}
                        </p>
                        {quote.discount_amount > 0 && (
                          <p className="text-sm text-red-600">
                            Desconto: {formatCurrency(quote.discount_amount)}
                          </p>
                        )}
                        <p className="text-xs text-gray-500">
                          {quote.installments_count}x de {formatCurrency(quote.net_amount / quote.installments_count)}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-1">
                          {getStatusIcon(quote.status)}
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(quote.status)}`}>
                            {quote.status}
                          </span>
                        </div>
                        {getApprovalBadge(quote.approval_workflow_status)}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <p className="text-sm text-gray-900">{formatDate(quote.validity_date)}</p>
                        <p className="text-xs text-gray-500">
                          Criado: {formatDate(quote.created_at)}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleQuoteAction(quote, 'view')}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="Visualizar"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {quote.status === 'ANALISE' && (
                          <button
                            onClick={() => handleQuoteAction(quote, 'approve')}
                            className="text-green-600 hover:text-green-800 transition-colors"
                            title="Aprovar"
                          >
                            <CheckCircle className="h-4 w-4" />
                          </button>
                        )}
                        
                        {quote.status === 'APROVADO' && (
                          <button
                            onClick={() => handleQuoteAction(quote, 'send')}
                            className="text-purple-600 hover:text-purple-800 transition-colors"
                            title="Enviar"
                          >
                            <Send className="h-4 w-4" />
                          </button>
                        )}
                        
                        {quote.status === 'ACEITO' && (
                          <button
                            onClick={() => handleQuoteAction(quote, 'convert')}
                            className="text-orange-600 hover:text-orange-800 transition-colors"
                            title="Converter em Contrato"
                          >
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        )}
                        
                        <button
                          onClick={() => handleQuoteAction(quote, 'edit')}
                          className="text-indigo-600 hover:text-indigo-800 transition-colors"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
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

      {/* Auto-Classification Summary */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Classificação Automática</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Zap className="h-8 w-8 text-yellow-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Classificação Inteligente</h4>
                <p className="text-sm text-gray-600">TUSS → Conta Contábil</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Taxa de sucesso:</span>
                <span className="font-medium text-green-600">94.2%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Itens classificados:</span>
                <span className="font-medium text-gray-900">847</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Revisão manual:</span>
                <span className="font-medium text-orange-600">49</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <Calculator className="h-8 w-8 text-blue-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Centro de Resultado</h4>
                <p className="text-sm text-gray-600">Mapeamento automático</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Odontologia:</span>
                <span className="font-medium text-gray-900">425 itens</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Medicina:</span>
                <span className="font-medium text-gray-900">298 itens</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Outros:</span>
                <span className="font-medium text-gray-900">173 itens</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center space-x-3 mb-4">
              <TrendingUp className="h-8 w-8 text-green-600" />
              <div>
                <h4 className="font-semibold text-gray-900">Performance</h4>
                <p className="text-sm text-gray-600">Últimos 30 dias</p>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Tempo médio:</span>
                <span className="font-medium text-gray-900">0.3s</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Confiança média:</span>
                <span className="font-medium text-green-600">91.7%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Regras ativas:</span>
                <span className="font-medium text-gray-900">24</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
