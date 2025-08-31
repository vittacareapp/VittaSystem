import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, ShoppingBag, FileText, Users, TrendingUp, LayoutGrid } from 'lucide-react';
import QuoteToContractForm from './QuoteToContractForm';
import KanbanBoard from './KanbanBoard';
import NFSePage from '../NFSe/NFSePage';
import type { Quote, Sale, Service } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';
import { useLogger } from '@/lib/logger';

export default function Sales() {
  const logger = useLogger('SalesPage');
  const [activeTab, setActiveTab] = useState('kanban'); // Sprint 1: Iniciar com kanban
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showQuoteToContract, setShowQuoteToContract] = useState(false);
  const [selectedQuote, setSelectedQuote] = useState<Quote | null>(null);
  const [showQuoteModal, setShowQuoteModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);
  const [quoteFormData, setQuoteFormData] = useState({
    patient_name: '',
    patient_document: '',
    patient_phone: '',
    patient_email: '',
    payment_terms: 'À vista',
    installments_count: 1,
    validity_date: '',
    observations: '',
    items: [
      {
        service_id: '',
        quantity: 1,
        unit_price: 0,
        discount_percent: 0
      }
    ]
  });

  // Mock data para vendas
  const mockServices: Service[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      code: 'CONS-001',
      name: 'Consulta Cardiologia',
      description: 'Consulta médica especializada em cardiologia',
      type: 'CONSULTA',
      category: 'Especialidades',
      unit_price: 350.00,
      duration_minutes: 60,
      requires_authorization: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      code: 'EXAM-001',
      name: 'Hemograma Completo',
      description: 'Exame laboratorial - hemograma completo',
      type: 'EXAME',
      category: 'Laboratório',
      unit_price: 45.00,
      duration_minutes: 15,
      requires_authorization: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      code: 'PROC-001',
      name: 'Ultrassom Abdominal',
      description: 'Procedimento de ultrassonografia abdominal',
      type: 'PROCEDIMENTO',
      category: 'Imagem',
      unit_price: 180.00,
      duration_minutes: 30,
      requires_authorization: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '4',
      tenant_id: CURRENT_TENANT_ID,
      code: 'PAC-001',
      name: 'Pacote Check-up Executivo',
      description: 'Pacote completo de exames preventivos',
      type: 'PACOTE',
      category: 'Preventivo',
      unit_price: 850.00,
      duration_minutes: 240,
      requires_authorization: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  const mockQuotes: Quote[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      quote_number: 'ORC-2024-001',
      customer_id: 'cust-1',
      patient_name: 'Maria Santos',
      patient_document: '987.654.321-00',
      patient_phone: '(11) 9123-4567',
      patient_email: 'maria.santos@email.com',
      total_amount: 1200.00,
      discount_amount: 50.00,
      net_amount: 1150.00,
      payment_terms: '3x sem juros',
      installments_count: 3,
      validity_date: '2024-02-15',
      status: 'ENVIADO',
      observations: 'Paciente interessada em iniciar tratamento',
      created_by: 'user-1',
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z',
      quote_items: [
        {
          id: 'qi-1',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: '1',
          service_id: '1',
          quantity: 2,
          unit_price: 350.00,
          discount_percent: 0,
          total_price: 700.00,
          created_at: '2024-01-15T00:00:00Z'
        },
        {
          id: 'qi-2',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: '1',
          service_id: '3',
          quantity: 1,
          unit_price: 180.00,
          discount_percent: 0,
          total_price: 180.00,
          created_at: '2024-01-15T00:00:00Z'
        },
        {
          id: 'qi-3',
          tenant_id: CURRENT_TENANT_ID,
          quote_id: '1',
          service_id: '4',
          quantity: 1,
          unit_price: 850.00,
          discount_percent: 25,
          total_price: 637.50,
          created_at: '2024-01-15T00:00:00Z'
        }
      ]
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      quote_number: 'ORC-2024-002',
      customer_id: 'cust-2',
      patient_name: 'Pedro Oliveira',
      patient_document: '876.543.210-90',
      patient_phone: '(11) 9234-5678',
      patient_email: 'pedro.oliveira@email.com',
      total_amount: 525.00,
      discount_amount: 0,
      net_amount: 525.00,
      payment_terms: 'À vista',
      installments_count: 1,
      validity_date: '2024-02-20',
      status: 'APROVADO',
      observations: 'Orçamento aprovado - agendar procedimentos',
      created_by: 'user-1',
      created_at: '2024-01-20T00:00:00Z',
      updated_at: '2024-01-22T00:00:00Z'
    }
  ];

  const mockSales: Sale[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      sale_number: 'VEN-2024-001',
      customer_id: 'cust-2',
      patient_name: 'Pedro Oliveira',
      sale_date: '2024-01-22',
      total_amount: 525.00,
      discount_amount: 0,
      net_amount: 525.00,
      payment_method: 'CARTAO_CREDITO',
      installments_count: 1,
      status: 'CONFIRMADO',
      professional_id: 'prof-1',
      observations: 'Venda originada do orçamento ORC-2024-002',
      created_by: 'user-1',
      created_at: '2024-01-22T00:00:00Z',
      updated_at: '2024-01-22T00:00:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setServices(mockServices);
      setQuotes(mockQuotes);
      setSales(mockSales);
      setLoading(false);
    }, 500);
  }, []);

  const handleConvertToContract = (quote: Quote) => {
    setSelectedQuote(quote);
    setShowQuoteToContract(true);
  };

  const handleContractCreated = async () => {
    setShowQuoteToContract(false);
    setSelectedQuote(null);
    // Recarregar dados se necessário
    setTimeout(() => {
      setServices(mockServices);
      setQuotes(mockQuotes);
      setSales(mockSales);
    }, 500);
  };

  const handleNewQuote = () => {
    setEditingQuote(null);
    setQuoteFormData({
      patient_name: '',
      patient_document: '',
      patient_phone: '',
      patient_email: '',
      payment_terms: 'À vista',
      installments_count: 1,
      validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      observations: '',
      items: [
        {
          service_id: '',
          quantity: 1,
          unit_price: 0,
          discount_percent: 0
        }
      ]
    });
    setShowQuoteModal(true);
  };

  const handleQuoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const quoteData = {
        ...quoteFormData,
        quote_number: `ORC-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        total_amount: quoteFormData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0),
        discount_amount: 0,
        net_amount: quoteFormData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price * (1 - item.discount_percent / 100)), 0),
        status: 'RASCUNHO'
      };

      if (editingQuote) {
        await FinancialService.updateQuote(editingQuote.id, quoteData);
      } else {
        await FinancialService.createQuote(quoteData);
      }

      // Recarregar dados
      setTimeout(() => {
        setServices(mockServices);
        setQuotes(mockQuotes);
        setSales(mockSales);
      }, 500);
      
      setShowQuoteModal(false);
    } catch (error) {
      console.error('Erro ao salvar orçamento:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'APROVADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'REJEITADO':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'EXPIRADO':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'CONFIRMADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const tabs = [
    { id: 'kanban', label: 'Funil de Vendas', icon: LayoutGrid }, // Sprint 1: Nova aba
    { id: 'quotes', label: 'Orçamentos', icon: FileText },
    { id: 'sales', label: 'Vendas', icon: ShoppingBag },
    { id: 'services', label: 'Serviços', icon: Users },
    { id: 'analytics', label: 'Análises', icon: TrendingUp }
  ];

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Sistema de Vendas</h2>
            <p className="text-gray-600">Gestão de orçamentos, vendas e serviços médicos</p>
          </div>
          <button 
            onClick={handleNewQuote}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Orçamento</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Orçamentos Ativos</h3>
          <p className="text-2xl font-bold text-blue-600">{quotes.filter(q => q.status === 'ENVIADO').length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Vendas do Mês</h3>
          <p className="text-2xl font-bold text-green-600">{sales.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Faturamento</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(sales.reduce((acc, s) => acc + s.net_amount, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Ticket Médio</h3>
          <p className="text-2xl font-bold text-orange-600">
            {formatCurrency(sales.length > 0 ? sales.reduce((acc, s) => acc + s.net_amount, 0) / sales.length : 0)}
          </p>
        </div>
      </div>

      {/* Conteúdo das tabs */}
      {activeTab === 'kanban' && (
        <div className="space-y-6">
          {/* Sprint 1: Funil de Vendas Kanban */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Funil de Vendas - Sprint 1 MVP</h3>
                <p className="text-gray-600">Gerencie orçamentos através do quadro kanban</p>
              </div>
              
              {/* Indicador Sprint 1 */}
              <div className="bg-blue-100 border border-blue-200 rounded-lg px-3 py-2">
                <span className="text-blue-800 text-sm font-medium">🚀 Sprint 1 - ASAAS + Kanban</span>
              </div>
            </div>
            
            <KanbanBoard 
              onQuoteSelect={(quoteId) => {
                logger.info('Quote selected from kanban', { quoteId });
                // TODO: Implementar detalhes do orçamento na Sprint 2
                alert(`Sprint 1: Orçamento ${quoteId} selecionado. Detalhes na Sprint 2.`);
              }}
              className="w-full"
            />
          </div>
        </div>
      )}

      {activeTab === 'quotes' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Orçamentos</h3>
              <div className="flex space-x-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar orçamentos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                  <Filter className="h-5 w-5" />
                  <span>Filtrar</span>
                </button>
              </div>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {quotes.map((quote) => (
              <div key={quote.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-mono text-sm font-medium text-blue-600">
                        {quote.quote_number}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(quote.status)}`}>
                        {quote.status}
                      </span>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-1">{quote.patient_name}</h4>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                      <span>Documento: {quote.patient_document}</span>
                      <span>Valor: <strong>{formatCurrency(quote.net_amount)}</strong></span>
                      <span>Validade: {formatDate(quote.validity_date)}</span>
                      <span>Parcelas: {quote.installments_count}x</span>
                    </div>
                    
                    {quote.observations && (
                      <p className="text-sm text-gray-600">{quote.observations}</p>
                    )}
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button className="text-blue-600 hover:text-blue-800 px-3 py-1 text-sm border border-blue-200 rounded hover:bg-blue-50 transition-colors">
                      Ver Detalhes
                    </button>
                    {quote.status === 'APROVADO' && (
                      <button 
                        onClick={() => handleConvertToContract(quote)}
                        className="text-green-600 hover:text-green-800 px-3 py-1 text-sm border border-green-200 rounded hover:bg-green-50 transition-colors"
                      >
                        Converter em Contrato
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'sales' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Vendas Realizadas</h3>
          </div>
          
          <div className="divide-y divide-gray-200">
            {sales.map((sale) => (
              <div key={sale.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <span className="font-mono text-sm font-medium text-green-600">
                        {sale.sale_number}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(sale.status)}`}>
                        {sale.status}
                      </span>
                    </div>
                    
                    <h4 className="font-semibold text-gray-900 mb-1">{sale.patient_name}</h4>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                      <span>Data: {formatDate(sale.sale_date)}</span>
                      <span>Valor: <strong>{formatCurrency(sale.net_amount)}</strong></span>
                      <span>Pagamento: {sale.payment_method.replace('_', ' ')}</span>
                      <span>Parcelas: {sale.installments_count}x</span>
                    </div>
                    
                    {sale.observations && (
                      <p className="text-sm text-gray-600">{sale.observations}</p>
                    )}
                  </div>
                  
                  <div className="flex space-x-2 ml-4">
                    <button className="text-blue-600 hover:text-blue-800 px-3 py-1 text-sm border border-blue-200 rounded hover:bg-blue-50 transition-colors">
                      Ver Detalhes
                    </button>
                    <button className="text-green-600 hover:text-green-800 px-3 py-1 text-sm border border-green-200 rounded hover:bg-green-50 transition-colors">
                      Gerar NF
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'services' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Catálogo de Serviços</h3>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                <Plus className="h-5 w-5" />
                <span>Novo Serviço</span>
              </button>
            </div>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left p-4 font-semibold text-gray-900">Código</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Serviço</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Categoria</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Preço</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Duração</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Autorização</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {services.map((service) => (
                  <tr key={service.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <span className="font-mono text-sm font-medium text-blue-600">
                        {service.code}
                      </span>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className="font-medium text-gray-900">{service.name}</p>
                        <p className="text-sm text-gray-600">{service.description}</p>
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        service.type === 'CONSULTA' ? 'bg-blue-100 text-blue-800' :
                        service.type === 'EXAME' ? 'bg-green-100 text-green-800' :
                        service.type === 'PROCEDIMENTO' ? 'bg-purple-100 text-purple-800' :
                        'bg-orange-100 text-orange-800'
                      }`}>
                        {service.type}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-gray-600">{service.category}</span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(service.unit_price)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-gray-600">
                        {service.duration_minutes ? `${service.duration_minutes} min` : 'N/A'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        service.requires_authorization 
                          ? 'bg-yellow-100 text-yellow-800' 
                          : 'bg-green-100 text-green-800'
                      }`}>
                        {service.requires_authorization ? 'Requer' : 'Não requer'}
                      </span>
                    </td>
                    <td className="p-4">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-800 p-1">
                          Editar
                        </button>
                        <button className="text-green-600 hover:text-green-800 p-1">
                          Preços
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Vendas por Tipo de Serviço</h3>
              <div className="space-y-3">
                {['CONSULTA', 'EXAME', 'PROCEDIMENTO', 'PACOTE'].map((type) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-gray-600">{type}</span>
                    <span className="font-semibold text-gray-900">
                      {services.filter(s => s.type === type).length}
                    </span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Taxa de Conversão</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Orçamentos Enviados</span>
                  <span className="font-semibold text-blue-600">{quotes.filter(q => q.status === 'ENVIADO').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Orçamentos Aprovados</span>
                  <span className="font-semibold text-green-600">{quotes.filter(q => q.status === 'APROVADO').length}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Taxa de Conversão</span>
                  <span className="font-semibold text-purple-600">
                    {quotes.length > 0 ? Math.round((quotes.filter(q => q.status === 'APROVADO').length / quotes.length) * 100) : 0}%
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo Financeiro</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">
                  {formatCurrency(quotes.reduce((acc, q) => acc + q.net_amount, 0))}
                </p>
                <p className="text-sm text-gray-600">Valor em Orçamentos</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(sales.reduce((acc, s) => acc + s.net_amount, 0))}
                </p>
                <p className="text-sm text-gray-600">Vendas Realizadas</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">
                  {formatCurrency(quotes.reduce((acc, q) => acc + q.net_amount, 0) - sales.reduce((acc, s) => acc + s.net_amount, 0))}
                </p>
                <p className="text-sm text-gray-600">Pipeline de Vendas</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de conversão para contrato */}
      {showQuoteToContract && selectedQuote && (
        <QuoteToContractForm
          isOpen={showQuoteToContract}
          onClose={() => {
            setShowQuoteToContract(false);
            setSelectedQuote(null);
          }}
          onSave={handleContractCreated}
          quote={selectedQuote}
        />
      )}

      {/* Modal de orçamento */}
      {showQuoteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingQuote ? 'Editar Orçamento' : 'Novo Orçamento'}
            </h3>
            
            <form onSubmit={handleQuoteSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Paciente *
                  </label>
                  <input
                    type="text"
                    value={quoteFormData.patient_name}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, patient_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CPF/CNPJ *
                  </label>
                  <input
                    type="text"
                    value={quoteFormData.patient_document}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, patient_document: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={quoteFormData.patient_phone}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, patient_phone: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={quoteFormData.patient_email}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, patient_email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Condições de Pagamento
                  </label>
                  <input
                    type="text"
                    value={quoteFormData.payment_terms}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, payment_terms: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Validade do Orçamento
                  </label>
                  <input
                    type="date"
                    value={quoteFormData.validity_date}
                    onChange={(e) => setQuoteFormData(prev => ({ ...prev, validity_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações
                </label>
                <textarea
                  value={quoteFormData.observations}
                  onChange={(e) => setQuoteFormData(prev => ({ ...prev, observations: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowQuoteModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingQuote ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}