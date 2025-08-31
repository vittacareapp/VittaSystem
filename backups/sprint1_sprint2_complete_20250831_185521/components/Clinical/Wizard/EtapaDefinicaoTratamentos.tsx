import React, { useState, useEffect } from 'react';
import { 
  Plus, 
  Trash2, 
  ArrowUp, 
  ArrowDown, 
  Clock, 
  DollarSign, 
  AlertTriangle,
  CheckCircle,
  Target,
  Calendar,
  FileText
} from 'lucide-react';
import { TreatmentPlan, SelectedTreatment, TreatmentPhase } from '../../../types/wizardAvaliacao';
import { FinancialService } from '../../../services/financialService';

interface Service {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  specialty_category: string;
  reference_price: number;
  clinic_price: number;
  duration_minutes: number;
  complexity_level: string;
}

interface OdontogramFinding {
  id: string;
  tooth_number: number;
  condition: string;
  surface?: string;
  treatment_description?: string;
  notes?: string;
  service_id?: string;
  date_recorded: string;
}

interface EtapaDefinicaoTratamentosProps {
  data: TreatmentPlan;
  odontogramFindings: OdontogramFinding[];
  onComplete: (data: TreatmentPlan) => void;
}

export default function EtapaDefinicaoTratamentos({ data, odontogramFindings, onComplete }: EtapaDefinicaoTratamentosProps) {
  const [treatmentPlan, setTreatmentPlan] = useState<TreatmentPlan>(data);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddTreatment, setShowAddTreatment] = useState(false);
  const [selectedFinding, setSelectedFinding] = useState<OdontogramFinding | null>(null);
  const [treatmentForm, setTreatmentForm] = useState({
    service_id: '',
    tooth_number: 0,
    surface: '',
    description: '',
    sessions_needed: 1,
    phase: 1,
    urgency: 'short_term' as 'immediate' | 'short_term' | 'long_term'
  });

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoading(true);
        const servicesData = await FinancialService.getServicesCatalog();
        const odontologyServices = servicesData.filter((s: Service) => 
          s.specialty_category === 'odontologia'
        );
        setServices(odontologyServices);
      } catch (error) {
        console.error('Erro ao carregar catálogo de serviços:', error);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, []);

  // Inicializar plano de tratamento se vazio
  useEffect(() => {
    if (!treatmentPlan.treatments || treatmentPlan.treatments.length === 0) {
      setTreatmentPlan({
        treatments: [],
        phases: [
          {
            phase: 1,
            name: 'Fase Inicial',
            treatments: [],
            estimated_cost: 0,
            estimated_sessions: 0,
            description: 'Tratamentos imediatos e urgentes'
          }
        ],
        total_sessions: 0,
        estimated_duration: '0 semanas',
        priority_order: []
      });
    }
  }, [treatmentPlan]);

  const handleAddTreatmentFromFinding = (finding: OdontogramFinding) => {
    setSelectedFinding(finding);
    setTreatmentForm({
      service_id: finding.service_id || '',
      tooth_number: finding.tooth_number,
      surface: finding.surface || '',
      description: finding.treatment_description || '',
      sessions_needed: 1,
      phase: 1,
      urgency: finding.condition === 'Cárie' ? 'immediate' : 'short_term'
    });
    setShowAddTreatment(true);
  };

  const handleAddNewTreatment = () => {
    setSelectedFinding(null);
    setTreatmentForm({
      service_id: '',
      tooth_number: 0,
      surface: '',
      description: '',
      sessions_needed: 1,
      phase: 1,
      urgency: 'short_term'
    });
    setShowAddTreatment(true);
  };

  const handleSaveTreatment = () => {
    if (!treatmentForm.service_id) return;

    const service = services.find(s => s.id === treatmentForm.service_id);
    if (!service) return;

    const newTreatment: SelectedTreatment = {
      id: `treatment-${Date.now()}`,
      service_id: treatmentForm.service_id,
      tooth_number: treatmentForm.tooth_number || undefined,
      surface: treatmentForm.surface || undefined,
      description: treatmentForm.description || service.name,
      price: service.clinic_price || service.reference_price,
      sessions_needed: treatmentForm.sessions_needed,
      phase: treatmentForm.phase,
      urgency: treatmentForm.urgency
    };

    const updatedTreatments = [...treatmentPlan.treatments, newTreatment];
    const updatedPhases = updatePhases(updatedTreatments);

    setTreatmentPlan({
      ...treatmentPlan,
      treatments: updatedTreatments,
      phases: updatedPhases,
      total_sessions: calculateTotalSessions(updatedTreatments),
      estimated_duration: calculateDuration(updatedTreatments),
      priority_order: updatedTreatments.map(t => t.id)
    });

    setShowAddTreatment(false);
  };

  const handleRemoveTreatment = (treatmentId: string) => {
    const updatedTreatments = treatmentPlan.treatments.filter(t => t.id !== treatmentId);
    const updatedPhases = updatePhases(updatedTreatments);

    setTreatmentPlan({
      ...treatmentPlan,
      treatments: updatedTreatments,
      phases: updatedPhases,
      total_sessions: calculateTotalSessions(updatedTreatments),
      estimated_duration: calculateDuration(updatedTreatments),
      priority_order: updatedTreatments.map(t => t.id)
    });
  };

  const updatePhases = (treatments: SelectedTreatment[]): TreatmentPhase[] => {
    const phases: { [key: number]: TreatmentPhase } = {};

    treatments.forEach(treatment => {
      if (!phases[treatment.phase]) {
        phases[treatment.phase] = {
          phase: treatment.phase,
          name: `Fase ${treatment.phase}`,
          treatments: [],
          estimated_cost: 0,
          estimated_sessions: 0,
          description: ''
        };
      }

      phases[treatment.phase].treatments.push(treatment.id);
      phases[treatment.phase].estimated_cost += treatment.price;
      phases[treatment.phase].estimated_sessions += treatment.sessions_needed;
    });

    return Object.values(phases).sort((a, b) => a.phase - b.phase);
  };

  const calculateTotalSessions = (treatments: SelectedTreatment[]): number => {
    return treatments.reduce((total, treatment) => total + treatment.sessions_needed, 0);
  };

  const calculateDuration = (treatments: SelectedTreatment[]): string => {
    const totalSessions = calculateTotalSessions(treatments);
    const weeks = Math.ceil(totalSessions / 2); // Estimativa de 2 sessões por semana
    return `${weeks} semana(s)`;
  };

  const calculateTotalCost = (): number => {
    return treatmentPlan.treatments.reduce((total, treatment) => total + treatment.price, 0);
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'immediate': return 'bg-red-100 text-red-800 border-red-200';
      case 'short_term': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'long_term': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getUrgencyText = (urgency: string) => {
    switch (urgency) {
      case 'immediate': return 'Imediato';
      case 'short_term': return 'Curto Prazo';
      case 'long_term': return 'Longo Prazo';
      default: return 'Não definido';
    }
  };

  const handleContinue = () => {
    onComplete(treatmentPlan);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Definição de Tratamentos
          </h3>
          <p className="text-gray-600">
            Carregando catálogo de serviços...
          </p>
        </div>
        <div className="animate-pulse">
          <div className="h-32 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Definição de Tratamentos
        </h3>
        <p className="text-gray-600">
          Defina os tratamentos baseados na avaliação clínica e achados do odontograma.
        </p>
      </div>

      {/* Achados do odontograma */}
      {odontogramFindings && odontogramFindings.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h4 className="font-medium text-blue-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2" />
            Achados do Odontograma ({odontogramFindings.length})
          </h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {odontogramFindings.map(finding => (
              <div key={finding.id} className="bg-white rounded-lg p-4 border border-blue-200">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <span className="font-medium text-gray-900">
                        Dente {finding.tooth_number}
                      </span>
                      {finding.surface && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          {finding.surface}
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded text-xs font-medium ${
                        finding.condition === 'Cárie' ? 'bg-red-100 text-red-800' :
                        finding.condition === 'Restauração' ? 'bg-blue-100 text-blue-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        {finding.condition}
                      </span>
                    </div>
                    {finding.treatment_description && (
                      <p className="text-sm text-gray-600 mb-2">
                        {finding.treatment_description}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => handleAddTreatmentFromFinding(finding)}
                    className="ml-3 px-3 py-1 bg-blue-600 text-white rounded-lg text-sm hover:bg-blue-700 transition-colors"
                    title="Adicionar tratamento baseado neste achado"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Plano de tratamento atual */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Target className="h-5 w-5 mr-2" />
            Plano de Tratamento
          </h4>
          <button
            onClick={handleAddNewTreatment}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center space-x-2"
          >
            <Plus className="h-4 w-4" />
            <span>Adicionar Tratamento</span>
          </button>
        </div>

        {treatmentPlan.treatments.length === 0 ? (
          <div className="text-center py-8">
            <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
              <Target className="h-6 w-6 text-gray-400" />
            </div>
            <p className="text-gray-500 mb-2">Nenhum tratamento definido ainda</p>
            <p className="text-sm text-gray-400">
              Adicione tratamentos baseados nos achados clínicos
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {treatmentPlan.treatments.map((treatment, index) => {
              const service = services.find(s => s.id === treatment.service_id);
              return (
                <div key={treatment.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <span className="font-medium text-gray-900">
                          {service?.name || treatment.description}
                        </span>
                        {treatment.tooth_number && (
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                            Dente {treatment.tooth_number}
                          </span>
                        )}
                        {treatment.surface && (
                          <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                            {treatment.surface}
                          </span>
                        )}
                        <span className={`px-2 py-1 rounded text-xs font-medium border ${getUrgencyColor(treatment.urgency)}`}>
                          {getUrgencyText(treatment.urgency)}
                        </span>
                      </div>
                      
                      <div className="flex items-center space-x-4 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <DollarSign className="h-4 w-4" />
                          <span>R$ {treatment.price.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-4 w-4" />
                          <span>{treatment.sessions_needed} sessão(ões)</span>
                        </div>
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4" />
                          <span>Fase {treatment.phase}</span>
                        </div>
                      </div>
                      
                      {treatment.description && treatment.description !== service?.name && (
                        <p className="text-sm text-gray-500 mt-2">{treatment.description}</p>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-1 ml-3">
                      <button
                        onClick={() => handleRemoveTreatment(treatment.id)}
                        className="p-1 text-red-400 hover:text-red-600"
                        title="Remover"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Resumo do plano */}
      {treatmentPlan.treatments.length > 0 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-6">
          <h4 className="font-medium text-green-900 mb-4 flex items-center">
            <CheckCircle className="h-5 w-5 mr-2" />
            Resumo do Plano de Tratamento
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-gray-600">Total de Tratamentos</div>
              <div className="text-2xl font-bold text-green-600">{treatmentPlan.treatments.length}</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-gray-600">Sessões Estimadas</div>
              <div className="text-2xl font-bold text-green-600">{treatmentPlan.total_sessions}</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-gray-600">Duração Estimada</div>
              <div className="text-2xl font-bold text-green-600">{treatmentPlan.estimated_duration}</div>
            </div>
            <div className="bg-white rounded-lg p-4 border border-green-200">
              <div className="text-sm font-medium text-gray-600">Valor Total</div>
              <div className="text-2xl font-bold text-green-600">R$ {calculateTotalCost().toFixed(2)}</div>
            </div>
          </div>
        </div>
      )}

      {/* Modal de adicionar tratamento */}
      {showAddTreatment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h4 className="text-xl font-bold mb-4">
              {selectedFinding ? `Adicionar Tratamento - Dente ${selectedFinding.tooth_number}` : 'Adicionar Novo Tratamento'}
            </h4>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Procedimento/Serviço *
                </label>
                <select
                  value={treatmentForm.service_id}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, service_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  aria-label="Selecione um procedimento"
                  title="Selecione um procedimento"
                >
                  <option value="">Selecione um procedimento</option>
                  {services.map(service => (
                    <option key={service.id} value={service.id}>
                      {service.name} - R$ {service.clinic_price.toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dente (opcional)
                  </label>
                  <input
                    type="number"
                    value={treatmentForm.tooth_number || ''}
                    onChange={(e) => setTreatmentForm(prev => ({ ...prev, tooth_number: parseInt(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 11, 21, 36..."
                    title="Número do dente"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Superfície (opcional)
                  </label>
                  <input
                    type="text"
                    value={treatmentForm.surface}
                    onChange={(e) => setTreatmentForm(prev => ({ ...prev, surface: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: M, D, V, L, O"
                    title="Superfície do dente"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição Adicional
                </label>
                <textarea
                  value={treatmentForm.description}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Observações específicas sobre o tratamento..."
                />
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sessões Necessárias
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={treatmentForm.sessions_needed}
                    onChange={(e) => setTreatmentForm(prev => ({ ...prev, sessions_needed: parseInt(e.target.value) || 1 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    title="Número de sessões necessárias"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Fase do Tratamento
                  </label>
                  <select
                    value={treatmentForm.phase}
                    onChange={(e) => setTreatmentForm(prev => ({ ...prev, phase: parseInt(e.target.value) }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Selecione a fase do tratamento"
                    title="Selecione a fase do tratamento"
                  >
                    <option value={1}>Fase 1 - Inicial</option>
                    <option value={2}>Fase 2 - Intermediária</option>
                    <option value={3}>Fase 3 - Final</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Urgência
                  </label>
                  <select
                    value={treatmentForm.urgency}
                    onChange={(e) => setTreatmentForm(prev => ({ ...prev, urgency: e.target.value as 'immediate' | 'short_term' | 'long_term' }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    aria-label="Selecione a urgência"
                    title="Selecione a urgência"
                  >
                    <option value="immediate">Imediato</option>
                    <option value="short_term">Curto Prazo</option>
                    <option value="long_term">Longo Prazo</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end space-x-3 pt-6">
              <button
                onClick={() => setShowAddTreatment(false)}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTreatment}
                disabled={!treatmentForm.service_id}
                className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Tratamento</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="flex justify-between">
        <div className="text-sm text-gray-500">
          {treatmentPlan.treatments.length > 0 ? (
            <span>✅ {treatmentPlan.treatments.length} tratamento(s) definido(s)</span>
          ) : (
            <span className="flex items-center text-yellow-600">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Nenhum tratamento definido ainda
            </span>
          )}
        </div>
        <button
          onClick={handleContinue}
          disabled={treatmentPlan.treatments.length === 0}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2"
        >
          <CheckCircle className="h-4 w-4" />
          <span>Continuar para Orçamento</span>
        </button>
      </div>
    </div>
  );
}
