import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Smile, TrendingUp, Calendar, DollarSign } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import './OrthodonticTreatments.css';

interface OrthodonticTreatment {
  id: string;
  tenant_id: string;
  patient_id: string;
  dentist_id: string;
  treatment_type: string;
  start_date: string;
  expected_end_date?: string;
  actual_end_date?: string;
  status: string;
  initial_diagnosis: string;
  treatment_plan: string;
  appliance_type?: string;
  total_sessions: number;
  completed_sessions: number;
  total_cost?: number;
  monthly_fee?: number;
  patient?: any;
  dentist?: any;
}

export default function OrthodonticTreatments() {
  const [treatments, setTreatments] = useState<OrthodonticTreatment[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showNewTreatment, setShowNewTreatment] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [newTreatment, setNewTreatment] = useState({
    patient_id: '',
    treatment_type: '',
    initial_diagnosis: '',
    treatment_plan: '',
    start_date: '',
    expected_end_date: '',
    total_sessions: 24,
    total_cost: 0,
    monthly_fee: 0
  });

  // Função utilitária para obter classe CSS de progresso
  const getProgressClass = (progress: number) => {
    const rounded = Math.round(progress / 10) * 10;
    return `progress-${Math.min(rounded, 100)}`;
  };

  useEffect(() => {
    loadTreatments();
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

  const loadTreatments = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getOrthodonticTreatments();
      setTreatments(data);
    } catch (error) {
      console.error('Erro ao carregar tratamentos ortodônticos:', error);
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

  const handleSubmitNewTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setLoading(true);
      const treatmentData: OrthodonticTreatment = {
        ...newTreatment,
        id: Date.now().toString(),
        tenant_id: 'default',
        dentist_id: 'default',
        status: 'ATIVO',
        completed_sessions: 0
      };
      
      // TODO: Implementar createOrthodonticTreatment no FinancialService
      const result = treatmentData;
      if (result) {
        setTreatments(prev => [...prev, result]);
        setShowNewTreatment(false);
        setNewTreatment({
          patient_id: '',
          treatment_type: '',
          initial_diagnosis: '',
          treatment_plan: '',
          start_date: '',
          expected_end_date: '',
          total_sessions: 24,
          total_cost: 0,
          monthly_fee: 0
        });
      }
    } catch (error) {
      console.error('Erro ao criar tratamento ortodôntico:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'maintenance':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'discontinued':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'planning': return 'Planejamento';
      case 'active': return 'Ativo';
      case 'maintenance': return 'Manutenção';
      case 'completed': return 'Concluído';
      case 'discontinued': return 'Descontinuado';
      default: return status;
    }
  };

  const getTreatmentTypeText = (type: string) => {
    switch (type) {
      case 'fixed': return 'Aparelho Fixo';
      case 'removable': return 'Aparelho Removível';
      case 'invisible': return 'Alinhadores Invisíveis';
      case 'functional': return 'Aparelho Funcional';
      default: return type;
    }
  };

  const calculateProgress = (completed: number, total: number) => {
    if (total === 0) return 0;
    return Math.round((completed / total) * 100);
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-green-500';
    if (progress >= 50) return 'bg-yellow-500';
    return 'bg-blue-500';
  };

  const filteredTreatments = treatments.filter(treatment => {
    const matchesSearch = treatment.initial_diagnosis.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         treatment.patient?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         treatment.patient?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         treatment.appliance_type?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || treatment.status === statusFilter;
    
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

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Tratamentos Ortodônticos</h2>
            <p className="text-gray-600">Acompanhamento de progresso e evolução dos tratamentos</p>
          </div>
          <button 
            onClick={() => setShowNewTreatment(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Tratamento</span>
          </button>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por paciente, diagnóstico ou aparelho..."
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
              title="Filtrar por status do tratamento"
              aria-label="Filtro de status"
            >
              <option value="ALL">Todos os Status</option>
              <option value="planning">Planejamento</option>
              <option value="active">Ativo</option>
              <option value="maintenance">Manutenção</option>
              <option value="completed">Concluído</option>
              <option value="discontinued">Descontinuado</option>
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
          <h3 className="text-sm font-medium text-gray-600 mb-2">Tratamentos Ativos</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredTreatments.filter(t => t.status === 'active').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Planejamento</h3>
          <p className="text-2xl font-bold text-blue-600">
            {filteredTreatments.filter(t => t.status === 'planning').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Concluídos</h3>
          <p className="text-2xl font-bold text-purple-600">
            {filteredTreatments.filter(t => t.status === 'completed').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Receita Mensal</h3>
          <p className="text-2xl font-bold text-orange-600">
            {formatCurrency(
              filteredTreatments
                .filter(t => t.status === 'active')
                .reduce((acc, t) => acc + (t.monthly_fee || 0), 0)
            )}
          </p>
        </div>
      </div>

      {/* Lista de tratamentos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Tratamentos em Andamento</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredTreatments.map((treatment) => {
            const progress = calculateProgress(treatment.completed_sessions, treatment.total_sessions);
            
            return (
              <div key={treatment.id} className="p-6 hover:bg-gray-50 transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <Smile className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <h4 className="font-semibold text-gray-900">
                          {treatment.patient ? 
                            `${treatment.patient.first_name} ${treatment.patient.last_name}` : 
                            'Paciente não informado'
                          }
                        </h4>
                        <p className="text-sm text-gray-600">{getTreatmentTypeText(treatment.treatment_type)}</p>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm text-gray-700 mb-1">
                        <strong>Diagnóstico:</strong> {treatment.initial_diagnosis}
                      </p>
                      <p className="text-sm text-gray-700">
                        <strong>Plano:</strong> {treatment.treatment_plan}
                      </p>
                    </div>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                      <div className="flex items-center space-x-1">
                        <Calendar className="h-4 w-4" />
                        <span>Início: {formatDate(treatment.start_date)}</span>
                      </div>
                      {treatment.expected_end_date && (
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Previsão: {formatDate(treatment.expected_end_date)}</span>
                        </div>
                      )}
                      {treatment.appliance_type && (
                        <span>Aparelho: {treatment.appliance_type}</span>
                      )}
                    </div>
                    
                    {/* Progresso */}
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">Progresso do Tratamento</span>
                        <span className="text-sm text-gray-600">
                          {treatment.completed_sessions}/{treatment.total_sessions} sessões ({progress}%)
                        </span>
                      </div>
                      <div className="progress-bar-container">
                        <div 
                          className={`h-2 rounded-full ${getProgressColor(progress)} ${getProgressClass(progress)}`}
                        ></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(treatment.status)}`}>
                        {getStatusText(treatment.status)}
                      </span>
                      
                      {treatment.monthly_fee && (
                        <div className="flex items-center space-x-1 text-sm text-green-600">
                          <DollarSign className="h-4 w-4" />
                          <span>{formatCurrency(treatment.monthly_fee)}/mês</span>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end space-y-2 ml-4">
                    {treatment.total_cost && (
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Valor Total</p>
                        <p className="font-semibold text-gray-900">{formatCurrency(treatment.total_cost)}</p>
                      </div>
                    )}
                    
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {/* Ver progresso */}}
                        className="text-blue-600 hover:text-blue-800 p-2"
                        title="Ver Progresso"
                      >
                        <TrendingUp className="h-4 w-4" />
                      </button>
                      
                      {treatment.status === 'active' && (
                        <button 
                          onClick={() => {/* Registrar sessão */}}
                          className="text-green-600 hover:text-green-800 p-2"
                          title="Registrar Sessão"
                        >
                          <Plus className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {filteredTreatments.length === 0 && !loading && (
        <div className="text-center py-12">
          <Smile className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum tratamento ortodôntico encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Tratamento" para iniciar o primeiro tratamento ortodôntico'
            }
          </p>
        </div>
      )}

      {/* Modal Novo Tratamento */}
      {showNewTreatment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-2xl max-h-90vh overflow-y-auto">
            <h3 className="text-xl font-bold mb-4">Novo Tratamento Ortodôntico</h3>
            <form onSubmit={handleSubmitNewTreatment} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Paciente *
                  </label>
                  <select
                    value={newTreatment.patient_id}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, patient_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    title="Selecione o paciente para o tratamento"
                    aria-label="Seleção de paciente"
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
                    Tipo de Tratamento *
                  </label>
                  <select
                    value={newTreatment.treatment_type}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, treatment_type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    title="Selecione o tipo de tratamento"
                    aria-label="Tipo de tratamento"
                    required
                  >
                    <option value="">Selecione o tipo</option>
                    <option value="Aparelho Fixo">Aparelho Fixo</option>
                    <option value="Aparelho Móvel">Aparelho Móvel</option>
                    <option value="Alinhadores">Alinhadores</option>
                    <option value="Expansor">Expansor</option>
                    <option value="Contenção">Contenção</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Diagnóstico Inicial *
                </label>
                <textarea
                  value={newTreatment.initial_diagnosis}
                  onChange={(e) => setNewTreatment(prev => ({ ...prev, initial_diagnosis: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descreva o diagnóstico inicial..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Plano de Tratamento *
                </label>
                <textarea
                  value={newTreatment.treatment_plan}
                  onChange={(e) => setNewTreatment(prev => ({ ...prev, treatment_plan: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descreva o plano de tratamento..."
                  required
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Início *
                  </label>
                  <input
                    type="date"
                    value={newTreatment.start_date}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, start_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    title="Data de início do tratamento"
                    aria-label="Data de início do tratamento"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Previsão de Término
                  </label>
                  <input
                    type="date"
                    value={newTreatment.expected_end_date}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, expected_end_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    title="Data prevista para término do tratamento"
                    aria-label="Data prevista para término"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Total de Sessões
                  </label>
                  <input
                    type="number"
                    value={newTreatment.total_sessions}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, total_sessions: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    min="1"
                    placeholder="24"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Custo Total (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newTreatment.total_cost}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, total_cost: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0,00"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Mensalidade (R$)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={newTreatment.monthly_fee}
                    onChange={(e) => setNewTreatment(prev => ({ ...prev, monthly_fee: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0,00"
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowNewTreatment(false);
                    setNewTreatment({
                      patient_id: '',
                      treatment_type: '',
                      initial_diagnosis: '',
                      treatment_plan: '',
                      start_date: '',
                      expected_end_date: '',
                      total_sessions: 24,
                      total_cost: 0,
                      monthly_fee: 0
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
                  <span>{loading ? 'Salvando...' : 'Iniciar Tratamento'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}