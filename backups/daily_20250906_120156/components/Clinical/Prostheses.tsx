import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Package, Clock, CheckCircle, AlertTriangle, LayoutGrid, List } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import ProsthesesKanban from './ProsthesesKanban';

interface Prosthesis {
  id: string;
  tenant_id: string;
  patient_id: string;
  dentist_id: string;
  type: string;
  description: string;
  teeth_involved: string[];
  laboratory_name?: string;
  order_date: string;
  expected_delivery?: string;
  actual_delivery?: string;
  status: string;
  cost?: number;
  price?: number;
  patient?: any;
  dentist?: any;
}

export default function Prostheses() {
  const [prostheses, setProstheses] = useState<Prosthesis[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'list' | 'kanban'>('list');
  const [showNewProsthesis, setShowNewProsthesis] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [newProsthesis, setNewProsthesis] = useState({
    patient_id: '',
    type: '',
    description: '',
    teeth_involved: [],
    laboratory_name: '',
    expected_delivery: '',
    cost: 0,
    price: 0
  });

  useEffect(() => {
    loadProstheses();
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      const data = await FinancialService.getPatients();
      setPatients(data);
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error);
    }
  };

  const loadProstheses = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getProstheses();
      setProstheses(data);
    } catch (error) {
      console.error('Erro ao carregar próteses:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const handleSubmitNewProsthesis = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const prosthesisData = {
        ...newProsthesis,
        order_date: new Date().toISOString().split('T')[0],
        status: 'PEDIDO'
      };
      
      const result = await FinancialService.createProsthesis(prosthesisData);
      if (result) {
        setProstheses(prev => [...prev, result]);
        setShowNewProsthesis(false);
        setNewProsthesis({
          patient_id: '',
          type: '',
          description: '',
          teeth_involved: [],
          laboratory_name: '',
          expected_delivery: '',
          cost: 0,
          price: 0
        });
      }
    } catch (error) {
      console.error('Erro ao criar prótese:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ordered':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'in_production':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'ready':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'delivered':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'installed':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'adjustment_needed':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'ordered': return 'Pedido';
      case 'in_production': return 'Em Produção';
      case 'ready': return 'Pronto';
      case 'delivered': return 'Entregue';
      case 'installed': return 'Instalado';
      case 'adjustment_needed': return 'Ajuste Necessário';
      default: return status;
    }
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'partial': return 'Prótese Parcial';
      case 'total': return 'Prótese Total';
      case 'implant': return 'Implante';
      case 'crown': return 'Coroa';
      case 'bridge': return 'Ponte';
      default: return type;
    }
  };

  const getDaysUntilDelivery = (expectedDelivery: string) => {
    const today = new Date();
    const delivery = new Date(expectedDelivery);
    const diffTime = delivery.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const filteredProstheses = prostheses.filter(prosthesis => {
    const matchesSearch = prosthesis.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prosthesis.patient?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prosthesis.patient?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         prosthesis.laboratory_name?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || prosthesis.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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

  // Se modo kanban, renderizar componente específico
  if (viewMode === 'kanban') {
    return <ProsthesesKanban />;
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Controle de Próteses</h2>
            <p className="text-gray-600">Acompanhamento de produção e entrega de próteses</p>
          </div>
          <button 
            onClick={() => setShowNewProsthesis(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Nova Prótese</span>
          </button>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('list')}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                viewMode === 'list' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <List className="h-5 w-5" />
              <span>Lista</span>
            </button>
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                viewMode === 'kanban' 
                  ? 'bg-blue-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <LayoutGrid className="h-5 w-5" />
              <span>Kanban</span>
            </button>
          </div>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por paciente, descrição ou laboratório..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="ordered">Pedido</option>
              <option value="in_production">Em Produção</option>
              <option value="ready">Pronto</option>
              <option value="delivered">Entregue</option>
              <option value="installed">Instalado</option>
              <option value="adjustment_needed">Ajuste Necessário</option>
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
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Próteses</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredProstheses.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Produção</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {filteredProstheses.filter(p => p.status === 'in_production').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Prontas</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredProstheses.filter(p => p.status === 'ready').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Total</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(filteredProstheses.reduce((acc, p) => acc + (p.price || 0), 0))}
          </p>
        </div>
      </div>

      {/* Lista de próteses */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Próteses em Acompanhamento</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredProstheses.map((prosthesis) => (
            <div key={prosthesis.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <Package className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{prosthesis.description}</h4>
                      <p className="text-sm text-gray-600">
                        {prosthesis.patient ? 
                          `${prosthesis.patient.first_name} ${prosthesis.patient.last_name}` : 
                          'Paciente não informado'
                        }
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-2">
                    <span>Tipo: <strong>{getTypeText(prosthesis.type)}</strong></span>
                    <span>Dentes: {prosthesis.teeth_involved.join(', ')}</span>
                    <span>Pedido: {formatDate(prosthesis.order_date)}</span>
                    {prosthesis.expected_delivery && (
                      <span>
                        Entrega: {formatDate(prosthesis.expected_delivery)}
                        {prosthesis.status !== 'delivered' && prosthesis.status !== 'installed' && (
                          <span className={`ml-1 ${
                            getDaysUntilDelivery(prosthesis.expected_delivery) < 0 ? 'text-red-600' :
                            getDaysUntilDelivery(prosthesis.expected_delivery) <= 3 ? 'text-yellow-600' :
                            'text-green-600'
                          }`}>
                            ({getDaysUntilDelivery(prosthesis.expected_delivery)} dias)
                          </span>
                        )}
                      </span>
                    )}
                  </div>
                  
                  <div className="flex items-center space-x-3 mb-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(prosthesis.status)}`}>
                      {getStatusText(prosthesis.status)}
                    </span>
                    {prosthesis.laboratory_name && (
                      <span className="text-sm text-gray-600">
                        Lab: {prosthesis.laboratory_name}
                      </span>
                    )}
                  </div>
                  
                  {prosthesis.price && (
                    <div className="flex items-center space-x-4 text-sm">
                      <span>Custo: <strong>{formatCurrency(prosthesis.cost || 0)}</strong></span>
                      <span>Preço: <strong>{formatCurrency(prosthesis.price)}</strong></span>
                      <span className="text-green-600">
                        Margem: <strong>{formatCurrency((prosthesis.price || 0) - (prosthesis.cost || 0))}</strong>
                      </span>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {prosthesis.status === 'ready' && (
                    <button 
                      onClick={() => {/* Marcar como entregue */}}
                      className="text-green-600 hover:text-green-800 p-2"
                      title="Marcar como Entregue"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </button>
                  )}
                  
                  {prosthesis.status === 'delivered' && (
                    <button 
                      onClick={() => {/* Marcar como instalado */}}
                      className="text-purple-600 hover:text-purple-800 p-2"
                      title="Marcar como Instalado"
                    >
                      <CheckCircle className="h-5 w-5" />
                    </button>
                  )}
                  
                  {prosthesis.expected_delivery && 
                   getDaysUntilDelivery(prosthesis.expected_delivery) < 0 && 
                   prosthesis.status !== 'delivered' && prosthesis.status !== 'installed' && (
                    <div className="flex items-center space-x-1 text-red-600">
                      <AlertTriangle className="h-4 w-4" />
                      <span className="text-xs">Atrasado</span>
                    </div>
                  )}
                  
                  {prosthesis.expected_delivery && 
                   getDaysUntilDelivery(prosthesis.expected_delivery) <= 3 && 
                   getDaysUntilDelivery(prosthesis.expected_delivery) >= 0 &&
                   prosthesis.status !== 'delivered' && prosthesis.status !== 'installed' && (
                    <div className="flex items-center space-x-1 text-yellow-600">
                      <Clock className="h-4 w-4" />
                      <span className="text-xs">Próximo</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {filteredProstheses.length === 0 && !loading && (
        <div className="text-center py-12">
          <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhuma prótese encontrada</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Nova Prótese" para registrar a primeira prótese'
            }
          </p>
        </div>
      )}

      {/* Modal Nova Prótese */}
      {showNewProsthesis && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-2xl max-h-90vh overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Nova Prótese</h3>
            <form onSubmit={handleSubmitNewProsthesis} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Paciente *
                  </label>
                  <select
                    value={newProsthesis.patient_id}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, patient_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Selecione um paciente</option>
                    {patients.map(patient => (
                      <option key={patient.id} value={patient.id}>
                        {patient.first_name} {patient.last_name}
                      </option>
                    ))}
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Prótese *
                  </label>
                  <select
                    value={newProsthesis.type}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="">Selecione o tipo</option>
                    <option value="Prótese Fixa">Prótese Fixa</option>
                    <option value="Prótese Removível">Prótese Removível</option>
                    <option value="Prótese Total">Prótese Total</option>
                    <option value="Prótese Parcial">Prótese Parcial</option>
                    <option value="Coroa">Coroa</option>
                    <option value="Ponte">Ponte</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição *
                </label>
                <textarea
                  value={newProsthesis.description}
                  onChange={(e) => setNewProsthesis(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descreva os detalhes da prótese..."
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Laboratório
                  </label>
                  <input
                    type="text"
                    value={newProsthesis.laboratory_name}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, laboratory_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Nome do laboratório"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Entrega Esperada
                  </label>
                  <input
                    type="date"
                    value={newProsthesis.expected_delivery}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, expected_delivery: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Custo (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProsthesis.cost}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, cost: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0,00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newProsthesis.price}
                    onChange={(e) => setNewProsthesis(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0,00"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowNewProsthesis(false);
                    setNewProsthesis({
                      patient_id: '',
                      type: '',
                      description: '',
                      teeth_involved: [],
                      laboratory_name: '',
                      expected_delivery: '',
                      cost: 0,
                      price: 0
                    });
                  }} 
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Salvando...' : 'Cadastrar Prótese'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}