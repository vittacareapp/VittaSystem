import React, { useState, useEffect, useCallback } from 'react';
import { 
  Plus,
  ArrowLeft,
  ArrowRight,
  Calendar,
  User,
  DollarSign,
  FileText,
  CheckCircle,
  AlertTriangle,
  Eye,
  X,
  Save,
  Send,
  RefreshCw,
  Calculator
} from 'lucide-react';
import { preInvoiceService } from '../../services/preInvoiceService';
import { retentionService } from '../../services/retentionService';
import type { 
  CreatePreInvoiceRequest,
  ProfessionalPreInvoice
} from '../../types/preInvoices';

interface PreInvoiceFormProps {
  userId: string;
  tenantId: string;
  professionalId?: string; // Se especificado, força o profissional
  onClose: () => void;
  onSuccess: (preInvoice: ProfessionalPreInvoice) => void;
  className?: string;
}

interface WizardStep {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
  isActive: boolean;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  specialty_type: string;
}

interface RetentionCalculation {
  id: string;
  appointment_id: string;
  service_name: string;
  patient_name: string;
  appointment_date: string;
  gross_amount: number;
  retention_amount: number;
  net_amount: number;
  retention_percentage: number;
  selected: boolean;
}

export const PreInvoiceForm: React.FC<PreInvoiceFormProps> = ({
  userId,
  tenantId,
  professionalId,
  onClose,
  onSuccess,
  className = ''
}) => {
  // Form state
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // Form data
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [periodStart, setPeriodStart] = useState('');
  const [periodEnd, setPeriodEnd] = useState('');
  const [notes, setNotes] = useState('');
  const [retentionCalculations, setRetentionCalculations] = useState<RetentionCalculation[]>([]);
  const [selectedCalculations, setSelectedCalculations] = useState<string[]>([]);

  // Wizard steps configuration
  const [wizardSteps, setWizardSteps] = useState<WizardStep[]>([
    { id: 1, title: 'Profissional', description: 'Selecionar profissional', isCompleted: false, isActive: true },
    { id: 2, title: 'Período', description: 'Definir período da pré-fatura', isCompleted: false, isActive: false },
    { id: 3, title: 'Serviços', description: 'Selecionar serviços', isCompleted: false, isActive: false },
    { id: 4, title: 'Revisão', description: 'Revisar e finalizar', isCompleted: false, isActive: false }
  ]);

  // Load professionals on mount
  useEffect(() => {
    loadProfessionals();
  }, []);

  // Auto-select professional if provided
  useEffect(() => {
    if (professionalId && professionals.length > 0) {
      const prof = professionals.find(p => p.id === professionalId);
      if (prof) {
        setSelectedProfessional(prof);
        completeStep(1);
        setCurrentStep(2);
      }
    }
  }, [professionalId, professionals]);

  // Load retention calculations when professional and period are selected
  useEffect(() => {
    if (selectedProfessional && periodStart && periodEnd) {
      loadRetentionCalculations();
    }
  }, [selectedProfessional, periodStart, periodEnd]);

  const loadProfessionals = async () => {
    try {
      setLoading(true);
      // This would use a professionals service
      // For now, we'll simulate it
      const response = await fetch('/api/professionals'); // Placeholder
      // Simulated data
      const mockProfessionals = [
        { id: '1', first_name: 'Profissional', last_name: 'Odonto 1A', email: 'odonto1a@clinica.com', specialty_type: 'odontologia' },
        { id: '2', first_name: 'Profissional', last_name: 'Médico 1A', email: 'medico1a@clinica.com', specialty_type: 'medicina' }
      ];
      setProfessionals(mockProfessionals);
    } catch (err) {
      console.error('Erro ao carregar profissionais:', err);
      setError('Erro ao carregar lista de profissionais');
    } finally {
      setLoading(false);
    }
  };

  const loadRetentionCalculations = async () => {
    if (!selectedProfessional) return;

    try {
      setLoading(true);
      // This would use the retention service to get calculations for the period
      // For now, we'll simulate the data
      const mockCalculations: RetentionCalculation[] = [
        {
          id: '1',
          appointment_id: 'apt-1',
          service_name: 'Limpeza Dental',
          patient_name: 'Paciente Odonto 1A',
          appointment_date: '2025-01-05',
          gross_amount: 150.00,
          retention_amount: 37.50,
          net_amount: 112.50,
          retention_percentage: 25.0,
          selected: true
        },
        {
          id: '2',
          appointment_id: 'apt-2',
          service_name: 'Restauração',
          patient_name: 'Paciente Odonto 2A',
          appointment_date: '2025-01-08',
          gross_amount: 300.00,
          retention_amount: 75.00,
          net_amount: 225.00,
          retention_percentage: 25.0,
          selected: true
        }
      ];

      setRetentionCalculations(mockCalculations);
      setSelectedCalculations(mockCalculations.map(c => c.id));
    } catch (err) {
      console.error('Erro ao carregar cálculos de retenção:', err);
      setError('Erro ao carregar serviços do período');
    } finally {
      setLoading(false);
    }
  };

  const completeStep = (stepId: number) => {
    setWizardSteps(prev => prev.map(step => 
      step.id === stepId 
        ? { ...step, isCompleted: true, isActive: false }
        : step.id === stepId + 1 
          ? { ...step, isActive: true }
          : step
    ));
  };

  const goToStep = (stepId: number) => {
    setWizardSteps(prev => prev.map(step => ({
      ...step,
      isActive: step.id === stepId
    })));
    setCurrentStep(stepId);
  };

  const handleNext = () => {
    if (validateCurrentStep()) {
      completeStep(currentStep);
      setCurrentStep(prev => Math.min(prev + 1, 4));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const validateCurrentStep = (): boolean => {
    switch (currentStep) {
      case 1:
        if (!selectedProfessional) {
          setError('Por favor, selecione um profissional');
          return false;
        }
        break;
      case 2:
        if (!periodStart || !periodEnd) {
          setError('Por favor, defina o período da pré-fatura');
          return false;
        }
        if (new Date(periodStart) >= new Date(periodEnd)) {
          setError('A data de início deve ser anterior à data de fim');
          return false;
        }
        break;
      case 3:
        if (selectedCalculations.length === 0) {
          setError('Por favor, selecione pelo menos um serviço');
          return false;
        }
        break;
    }
    setError(null);
    return true;
  };

  const toggleCalculationSelection = (calculationId: string) => {
    setSelectedCalculations(prev => 
      prev.includes(calculationId)
        ? prev.filter(id => id !== calculationId)
        : [...prev, calculationId]
    );
  };

  const selectAllCalculations = () => {
    setSelectedCalculations(
      selectedCalculations.length === retentionCalculations.length
        ? []
        : retentionCalculations.map(c => c.id)
    );
  };

  const handleSubmit = async (asDraft: boolean = false) => {
    if (!selectedProfessional || !periodStart || !periodEnd) {
      setError('Dados obrigatórios não preenchidos');
      return;
    }

    try {
      setLoading(true);
      setError(null);

      const request: CreatePreInvoiceRequest = {
        professional_id: selectedProfessional.id,
        period_start: periodStart,
        period_end: periodEnd,
        notes: notes.trim() || undefined,
        retention_calculation_ids: selectedCalculations.length > 0 ? selectedCalculations : undefined,
        include_all_items: selectedCalculations.length === 0
      };

      const preInvoice = await preInvoiceService.generatePreInvoice(request, userId, tenantId);
      
      // If not draft, submit for approval
      if (!asDraft) {
        await preInvoiceService.submitForApproval(preInvoice.id, userId, tenantId);
      }

      onSuccess(preInvoice);
    } catch (err) {
      console.error('Erro ao criar pré-fatura:', err);
      setError(err instanceof Error ? err.message : 'Erro ao criar pré-fatura');
    } finally {
      setLoading(false);
    }
  };

  const getTotalAmounts = () => {
    const selectedCalcs = retentionCalculations.filter(c => selectedCalculations.includes(c.id));
    return {
      gross: selectedCalcs.reduce((sum, c) => sum + c.gross_amount, 0),
      retained: selectedCalcs.reduce((sum, c) => sum + c.retention_amount, 0),
      net: selectedCalcs.reduce((sum, c) => sum + c.net_amount, 0)
    };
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

  return (
    <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
      <div className="relative top-20 mx-auto p-5 border w-11/12 max-w-6xl shadow-lg rounded-md bg-white">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h3 className="text-2xl font-bold text-gray-900">Nova Pré-fatura</h3>
            <p className="text-gray-600 mt-1">Gere uma pré-fatura profissional em etapas</p>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Wizard Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {wizardSteps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div
                  className={`relative flex items-center justify-center w-10 h-10 rounded-full border-2 cursor-pointer transition-colors ${
                    step.isCompleted
                      ? 'bg-green-500 border-green-500 text-white'
                      : step.isActive
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'bg-white border-gray-300 text-gray-500'
                  }`}
                  onClick={() => step.isCompleted && goToStep(step.id)}
                >
                  {step.isCompleted ? (
                    <CheckCircle className="h-5 w-5" />
                  ) : (
                    <span className="text-sm font-medium">{step.id}</span>
                  )}
                </div>
                <div className="ml-3">
                  <p className={`text-sm font-medium ${
                    step.isActive ? 'text-blue-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </p>
                  <p className="text-xs text-gray-400">{step.description}</p>
                </div>
                {index < wizardSteps.length - 1 && (
                  <div className="flex-1 mx-4">
                    <div className={`h-0.5 ${
                      step.isCompleted ? 'bg-green-500' : 'bg-gray-300'
                    }`} />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          </div>
        )}

        {/* Step Content */}
        <div className="mb-8" style={{ minHeight: '400px' }}>
          {currentStep === 1 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-900">Selecionar Profissional</h4>
              
              {professionalId ? (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-blue-800">
                    Profissional pré-selecionado: <strong>{selectedProfessional?.first_name} {selectedProfessional?.last_name}</strong>
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {professionals.map((professional) => (
                    <div
                      key={professional.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedProfessional?.id === professional.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedProfessional(professional)}
                    >
                      <div className="flex items-center mb-3">
                        <User className="h-5 w-5 text-gray-400 mr-2" />
                        <div>
                          <p className="font-medium text-gray-900">
                            {professional.first_name} {professional.last_name}
                          </p>
                          <p className="text-sm text-gray-500">{professional.email}</p>
                        </div>
                      </div>
                      <div className="text-xs text-gray-600 capitalize">
                        {professional.specialty_type}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-900">Definir Período</h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de Início
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="date"
                      value={periodStart}
                      onChange={(e) => setPeriodStart(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data de Fim
                  </label>
                  <div className="relative">
                    <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                    <input
                      type="date"
                      value={periodEnd}
                      onChange={(e) => setPeriodEnd(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Observações (opcional)
                </label>
                <textarea
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Adicione observações sobre esta pré-fatura..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  rows={4}
                />
              </div>

              {periodStart && periodEnd && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <p className="text-green-800">
                    <strong>Período selecionado:</strong> {formatDate(periodStart)} até {formatDate(periodEnd)}
                  </p>
                </div>
              )}
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h4 className="text-lg font-semibold text-gray-900">Selecionar Serviços</h4>
                <div className="flex gap-2">
                  <button
                    onClick={selectAllCalculations}
                    className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    {selectedCalculations.length === retentionCalculations.length 
                      ? 'Desselecionar Todos' 
                      : 'Selecionar Todos'
                    }
                  </button>
                  <button
                    onClick={loadRetentionCalculations}
                    className="text-sm text-blue-600 hover:text-blue-800 transition-colors flex items-center"
                  >
                    <RefreshCw className="h-4 w-4 mr-1" />
                    Atualizar
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="animate-pulse space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
                  ))}
                </div>
              ) : retentionCalculations.length === 0 ? (
                <div className="text-center py-12 bg-gray-50 rounded-lg">
                  <Calculator className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhum serviço encontrado
                  </h3>
                  <p className="text-gray-500">
                    Não há serviços com cálculos de retenção para o período selecionado.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {retentionCalculations.map((calculation) => (
                    <div
                      key={calculation.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-all ${
                        selectedCalculations.includes(calculation.id)
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => toggleCalculationSelection(calculation.id)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <input
                            type="checkbox"
                            checked={selectedCalculations.includes(calculation.id)}
                            onChange={() => toggleCalculationSelection(calculation.id)}
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <div>
                            <h5 className="font-medium text-gray-900">
                              {calculation.service_name}
                            </h5>
                            <div className="text-sm text-gray-600 space-x-4">
                              <span>Paciente: {calculation.patient_name}</span>
                              <span>Data: {formatDate(calculation.appointment_date)}</span>
                              <span>Retenção: {calculation.retention_percentage}%</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="text-lg font-medium text-gray-900">
                            {formatCurrency(calculation.net_amount)}
                          </div>
                          <div className="text-sm text-gray-500">
                            Bruto: {formatCurrency(calculation.gross_amount)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Totals Summary */}
              {selectedCalculations.length > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-medium text-blue-900 mb-3">Resumo dos Serviços Selecionados</h5>
                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700">Valor Bruto:</span>
                      <p className="font-medium text-blue-900">{formatCurrency(getTotalAmounts().gross)}</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Retenção:</span>
                      <p className="font-medium text-red-600">-{formatCurrency(getTotalAmounts().retained)}</p>
                    </div>
                    <div>
                      <span className="text-blue-700">Valor Líquido:</span>
                      <p className="text-lg font-bold text-blue-900">{formatCurrency(getTotalAmounts().net)}</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {currentStep === 4 && (
            <div className="space-y-6">
              <h4 className="text-lg font-semibold text-gray-900">Revisar e Finalizar</h4>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-6">
                  <div className="bg-gray-50 rounded-lg p-4">
                    <h5 className="font-medium text-gray-900 mb-3">Informações Gerais</h5>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Profissional:</span>
                        <span className="font-medium">
                          {selectedProfessional?.first_name} {selectedProfessional?.last_name}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Período:</span>
                        <span className="font-medium">
                          {formatDate(periodStart)} - {formatDate(periodEnd)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Serviços:</span>
                        <span className="font-medium">{selectedCalculations.length} itens</span>
                      </div>
                    </div>
                    
                    {notes && (
                      <div className="mt-4">
                        <span className="text-gray-600 text-sm">Observações:</span>
                        <p className="mt-1 text-sm text-gray-800">{notes}</p>
                      </div>
                    )}
                  </div>

                  <div className="bg-green-50 rounded-lg p-4">
                    <h5 className="font-medium text-green-900 mb-3">Resumo Financeiro</h5>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-green-700">Valor Bruto:</span>
                        <span className="font-medium">{formatCurrency(getTotalAmounts().gross)}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-green-700">Retenção:</span>
                        <span className="font-medium text-red-600">-{formatCurrency(getTotalAmounts().retained)}</span>
                      </div>
                      <div className="border-t border-green-200 pt-2 flex justify-between">
                        <span className="font-medium text-green-900">Valor Líquido:</span>
                        <span className="text-lg font-bold text-green-900">
                          {formatCurrency(getTotalAmounts().net)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Serviços Incluídos</h5>
                  <div className="max-h-96 overflow-y-auto space-y-2">
                    {retentionCalculations
                      .filter(c => selectedCalculations.includes(c.id))
                      .map((calculation) => (
                        <div key={calculation.id} className="border border-gray-200 rounded-lg p-3">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="font-medium text-sm text-gray-900">
                                {calculation.service_name}
                              </p>
                              <p className="text-xs text-gray-500">
                                {calculation.patient_name} • {formatDate(calculation.appointment_date)}
                              </p>
                            </div>
                            <div className="text-right text-sm">
                              <p className="font-medium text-gray-900">
                                {formatCurrency(calculation.net_amount)}
                              </p>
                              <p className="text-xs text-gray-500">
                                -{formatCurrency(calculation.retention_amount)}
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="flex justify-between items-center pt-6 border-t border-gray-200">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-gray-700"
          >
            Cancelar
          </button>

          <div className="flex items-center space-x-3">
            {currentStep > 1 && (
              <button
                onClick={handlePrevious}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Anterior
              </button>
            )}

            {currentStep < 4 && (
              <button
                onClick={handleNext}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                Próximo
                <ArrowRight className="h-4 w-4 ml-2" />
              </button>
            )}

            {currentStep === 4 && (
              <div className="flex gap-2">
                <button
                  onClick={() => handleSubmit(true)}
                  disabled={loading}
                  className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors flex items-center disabled:opacity-50"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {loading ? 'Salvando...' : 'Salvar Rascunho'}
                </button>
                <button
                  onClick={() => handleSubmit(false)}
                  disabled={loading}
                  className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center disabled:opacity-50"
                >
                  <Send className="h-4 w-4 mr-2" />
                  {loading ? 'Enviando...' : 'Criar e Enviar'}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
