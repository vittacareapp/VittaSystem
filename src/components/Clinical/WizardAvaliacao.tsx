import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  UserPlus, 
  FileText, 
  Stethoscope, 
  Activity, 
  Zap, 
  Calculator, 
  ShoppingCart, 
  Calendar,
  ArrowRight, 
  ArrowLeft, 
  CheckCircle,
  AlertCircle,
  Save,
  X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { WizardAvaliacaoService } from '../../services/wizardAvaliacaoService';
import { WizardAvaliacaoData, WizardStep } from '../../types/wizardAvaliacao';

// Importar componentes das etapas
import EtapaSelecaoPaciente from './Wizard/EtapaSelecaoPaciente';
import EtapaComplementoCadastro from './Wizard/EtapaComplementoCadastro';
import EtapaSelecaoAnamnese from './Wizard/EtapaSelecaoAnamnese';
import EtapaPreenchimentoAnamnese from './Wizard/EtapaPreenchimentoAnamnese';
import EtapaAberturaFicha from './Wizard/EtapaAberturaFicha';
import EtapaAvaliacaoOdontograma from './Wizard/EtapaAvaliacaoOdontograma';
import EtapaDefinicaoTratamentos from './Wizard/EtapaDefinicaoTratamentos';
import EtapaGeracaoOrcamento from './Wizard/EtapaGeracaoOrcamento';
import EtapaConversaoVenda from './Wizard/EtapaConversaoVenda';
import EtapaGeracaoContrato from './Wizard/EtapaGeracaoContrato';
import EtapaAgendamentoProcedimento from './Wizard/EtapaAgendamentoProcedimento';

interface WizardAvaliacaoProps {
  onClose?: () => void;
  initialData?: Partial<WizardAvaliacaoData>;
}

export default function WizardAvaliacao({ onClose, initialData }: WizardAvaliacaoProps) {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  const [wizardId, setWizardId] = useState<string | null>(null);

  // Estado do wizard
  const [wizardData, setWizardData] = useState<WizardAvaliacaoData>({
    patient_selection: { patient_id: '', patient_type: 'scheduled' },
    complementary_data: { emergency_contact: '', emergency_phone: '' },
    anamnesis_type: { type: 'general', fields: [] },
    anamnesis_data: { 
      medical_history: '', 
      allergies: '', 
      medications: '', 
      previous_treatments: '', 
      chief_complaint: '' 
    },
    evaluation_record: {
      patient_id: '',
      dentist_id: user?.id || '',
      evaluation_date: new Date().toISOString().split('T')[0],
      evaluation_type: 'initial',
      findings: '',
      diagnosis: '',
      treatment_plan: '',
      urgency_level: 'medium',
      follow_up_needed: false
    },
    odontogram_findings: [],
    treatment_plan: { 
      treatments: [], 
      phases: [], 
      total_sessions: 0, 
      estimated_duration: '', 
      priority_order: [] 
    },
    budget_data: {
      treatments: [],
      subtotal: 0,
      discount_percent: 0,
      discount_amount: 0,
      total_amount: 0,
      payment_options: [],
      selected_payment: '',
      validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      observations: ''
    },
    sale_conversion: {
      budget_approved: false,
      payment_method: '',
      installments: 1,
      down_payment: 0,
      contract_needed: false,
      immediate_procedures: [],
      scheduling_needed: false
    },
    contract_generation: {
      template_id: '',
      contract_type: 'general',
      variables: {},
      procedures: [],
      payment_terms: '',
      validity_period: '12',
      special_clauses: []
    },
    procedure_scheduling: {
      procedure_id: '',
      dentist_id: user?.id || '',
      scheduled_date: '',
      estimated_duration: 60,
      room: '',
      special_requirements: '',
      preparation_needed: ''
    },
    status: 'draft',
    current_step: 1,
    completed_steps: [],
    ...initialData
  });

  // Definição das etapas
  const steps: WizardStep[] = [
    { id: 1, title: 'Seleção do Paciente', icon: Users, isComplete: false, hasError: false },
    { id: 2, title: 'Complemento Cadastro', icon: UserPlus, isComplete: false, hasError: false },
    { id: 3, title: 'Tipo de Anamnese', icon: FileText, isComplete: false, hasError: false },
    { id: 4, title: 'Preenchimento Anamnese', icon: Stethoscope, isComplete: false, hasError: false },
    { id: 5, title: 'Ficha de Avaliação', icon: Activity, isComplete: false, hasError: false },
    { id: 6, title: 'Avaliação Odontograma', icon: Zap, isComplete: false, hasError: false },
    { id: 7, title: 'Definição Tratamentos', icon: Calculator, isComplete: false, hasError: false },
    { id: 8, title: 'Geração Orçamento', icon: ShoppingCart, isComplete: false, hasError: false },
    { id: 9, title: 'Conversão Venda', icon: CheckCircle, isComplete: false, hasError: false },
    { id: 10, title: 'Geração Contrato', icon: FileText, isComplete: false, hasError: false },
    { id: 11, title: 'Agendamento', icon: Calendar, isComplete: false, hasError: false }
  ];

  // Atualizar status das etapas baseado nos dados
  const updatedSteps = steps.map(step => ({
    ...step,
    isComplete: wizardData.completed_steps?.includes(step.id) || false,
    hasError: false // TODO: implementar validação de erro por etapa
  }));

  useEffect(() => {
    // Inicializar wizard sempre na primeira renderização
    if (!wizardId) {
      initializeWizard();
    }
  }, []);

  const initializeWizard = async () => {
    try {
      setLoading(true);
      const newWizard = await WizardAvaliacaoService.createWizard(wizardData);
      setWizardId(newWizard.id || newWizard.wizard_id || '');
    } catch (error) {
      console.error('Erro ao inicializar wizard:', error);
      setError('Erro ao inicializar wizard de avaliação');
    } finally {
      setLoading(false);
    }
  };

  const handleStepComplete = async (stepData: any) => {
    if (!wizardId) return;

    try {
      setSaving(true);
      setError('');

      // Validar dados da etapa
      const validation = await WizardAvaliacaoService.validateStep(currentStep, stepData);
      if (!validation.valid) {
        setError(validation.errors.join(', '));
        return;
      }

      // Completar etapa
      await WizardAvaliacaoService.completeStep(wizardId, currentStep, stepData);

      // Atualizar estado local
      setWizardData(prev => {
        const updated = { ...prev };
        
        // Atualizar dados específicos da etapa
        switch (currentStep) {
          case 1:
            updated.patient_selection = stepData;
            break;
          case 2:
            updated.complementary_data = stepData;
            break;
          case 3:
            updated.anamnesis_type = stepData;
            break;
          case 4:
            updated.anamnesis_data = stepData;
            break;
          case 5:
            updated.evaluation_record = stepData;
            break;
          case 6:
            updated.odontogram_findings = stepData;
            break;
          case 7:
            updated.treatment_plan = stepData;
            break;
          case 8:
            updated.budget_data = stepData;
            break;
          case 9:
            updated.sale_conversion = stepData;
            break;
          case 10:
            updated.contract_generation = stepData;
            break;
          case 11:
            updated.procedure_scheduling = stepData;
            break;
        }

        // Atualizar metadados
        const completedSteps = [...(prev.completed_steps || [])];
        if (!completedSteps.includes(currentStep)) {
          completedSteps.push(currentStep);
        }

        updated.completed_steps = completedSteps;
        updated.current_step = Math.max(currentStep + 1, prev.current_step || 1);

        return updated;
      });

    } catch (error) {
      console.error('Erro ao completar etapa:', error);
      setError('Erro ao salvar dados da etapa');
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleFinish = async () => {
    try {
      setSaving(true);
      
      if (wizardId) {
        await WizardAvaliacaoService.updateWizard(wizardId, {
          ...wizardData,
          status: 'completed'
        });
      }

      // Navegar para dashboard ou fechar modal
      if (onClose) {
        onClose();
      } else {
        navigate('/clinical-dashboard');
      }

    } catch (error) {
      console.error('Erro ao finalizar wizard:', error);
      setError('Erro ao finalizar avaliação');
    } finally {
      setSaving(false);
    }
  };

  const renderCurrentStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <EtapaSelecaoPaciente
            data={wizardData.patient_selection}
            onComplete={handleStepComplete}
          />
        );
      case 2:
        return (
          <EtapaComplementoCadastro
            data={wizardData.complementary_data}
            patientId={wizardData.patient_selection.patient_id}
            onComplete={handleStepComplete}
          />
        );
      case 3:
        return (
          <EtapaSelecaoAnamnese
            data={wizardData.anamnesis_type}
            onComplete={handleStepComplete}
          />
        );
      case 4:
        return (
          <EtapaPreenchimentoAnamnese
            data={wizardData.anamnesis_data}
            anamnesisType={wizardData.anamnesis_type}
            onComplete={handleStepComplete}
          />
        );
      case 5:
        return (
          <EtapaAberturaFicha
            data={wizardData.evaluation_record}
            patientId={wizardData.patient_selection.patient_id}
            onComplete={handleStepComplete}
          />
        );
      case 6:
        return (
          <EtapaAvaliacaoOdontograma
            data={wizardData.odontogram_findings}
            patientId={wizardData.patient_selection.patient_id}
            onComplete={handleStepComplete}
          />
        );
      case 7:
        return (
          <EtapaDefinicaoTratamentos
            data={wizardData.treatment_plan}
            odontogramFindings={wizardData.odontogram_findings}
            onComplete={handleStepComplete}
          />
        );
      case 8:
        return (
          <EtapaGeracaoOrcamento
            data={wizardData.budget_data}
            treatments={wizardData.treatment_plan.treatments}
            onComplete={handleStepComplete}
          />
        );
      case 9:
        return (
          <EtapaConversaoVenda
            data={wizardData.sale_conversion}
            budgetData={wizardData.budget_data}
            onComplete={handleStepComplete}
          />
        );
      case 10:
        return (
          <EtapaGeracaoContrato
            data={wizardData.contract_generation}
            saleData={wizardData.sale_conversion}
            patientId={wizardData.patient_selection.patient_id}
            onComplete={handleStepComplete}
          />
        );
      case 11:
        return (
          <EtapaAgendamentoProcedimento
            data={wizardData.procedure_scheduling}
            treatments={wizardData.treatment_plan.treatments}
            patientId={wizardData.patient_selection.patient_id}
            onComplete={handleStepComplete}
          />
        );
      default:
        return <div>Etapa não encontrada</div>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600 text-center">Inicializando Wizard de Avaliação...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Wizard de Avaliação</h1>
              <p className="text-sm text-gray-600">
                Etapa {currentStep} de {steps.length}: {updatedSteps[currentStep - 1]?.title}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              {saving && (
                <div className="flex items-center space-x-2 text-blue-600">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                  <span className="text-sm">Salvando...</span>
                </div>
              )}
              {onClose && (
                <button
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                  aria-label="Fechar wizard"
                  title="Fechar wizard"
                >
                  <X className="h-6 w-6" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            {updatedSteps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = step.isComplete;
              const hasError = step.hasError;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    hasError
                      ? 'bg-red-100 border-red-500 text-red-600'
                      : isCompleted 
                        ? 'bg-green-500 border-green-500 text-white' 
                        : isActive 
                          ? 'bg-blue-600 border-blue-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {hasError ? (
                      <AlertCircle className="h-5 w-5" />
                    ) : isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`ml-2 text-xs font-medium hidden sm:block ${
                    hasError 
                      ? 'text-red-600'
                      : isActive 
                        ? 'text-blue-600' 
                        : isCompleted 
                          ? 'text-green-600' 
                          : 'text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                  {index < updatedSteps.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-gray-300 mx-2 sm:mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-lg">
          <div className="p-6">
            {/* Error Display */}
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Step Content */}
            <div className="min-h-96">
              {renderCurrentStep()}
            </div>

            {/* Navigation Buttons */}
            <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
              <button
                type="button"
                onClick={handlePrevious}
                disabled={currentStep === 1}
                className="px-6 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors flex items-center space-x-2"
                aria-label="Etapa anterior"
                title="Voltar para etapa anterior"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>Anterior</span>
              </button>

              {currentStep < steps.length ? (
                <button
                  type="button"
                  onClick={handleNext}
                  disabled={!updatedSteps[currentStep - 1]?.isComplete}
                  className={`px-8 py-3 rounded-lg transition-all duration-200 flex items-center space-x-2 font-medium ${
                    updatedSteps[currentStep - 1]?.isComplete
                      ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl transform hover:scale-105'
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                  aria-label="Próxima etapa"
                  title={updatedSteps[currentStep - 1]?.isComplete ? "Avançar para próxima etapa" : "Complete a etapa atual para continuar"}
                >
                  <span>{updatedSteps[currentStep - 1]?.isComplete ? "Próximo" : "Complete a etapa"}</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleFinish}
                  disabled={saving || !updatedSteps[currentStep - 1]?.isComplete}
                  className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors flex items-center space-x-2"
                  aria-label="Finalizar avaliação"
                  title="Finalizar wizard de avaliação"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  <span>Finalizar</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
