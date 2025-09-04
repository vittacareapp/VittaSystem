import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, User, FileText, Pill, Calendar } from 'lucide-react';
import { WizardAtendimentoService } from '../../services/wizardAtendimentoService';
import { supabase } from '../../lib/supabase';

// Importar as etapas do wizard
import EtapaPreparacao from './WizardAtendimento/EtapaPreparacao';
import EtapaProcedimento from './WizardAtendimento/EtapaProcedimento';
import EtapaMateriais from './WizardAtendimento/EtapaMateriais';
import EtapaEvolucao from './WizardAtendimento/EtapaEvolucao';
import EtapaPrescricoes from './WizardAtendimento/EtapaPrescricoes';
import EtapaFinalizacao from './WizardAtendimento/EtapaFinalizacao';

interface WizardAtendimentoProps {
  appointmentId: string;
  patientId: string;
  onComplete?: () => void;
}

export interface WizardAtendimentoData {
  appointmentId: string;
  patientId: string;
  preparation: {
    roomChecked: boolean;
    materialsReady: boolean;
    patientConfirmed: boolean;
    notes: string;
  };
  procedure: {
    startTime: string;
    endTime: string;
    proceduresPerformed: string[];
    observations: string;
    complications: string;
  };
  materials: {
    materialsUsed: Array<{
      id: string;
      name: string;
      quantity: number;
      batch: string;
      cost: number;
    }>;
    totalCost: number;
  };
  evolution: {
    clinicalNotes: string;
    patientResponse: string;
    nextSteps: string;
    followUpDate: string;
  };
  prescriptions: {
    medications: Array<{
      id: string;
      name: string;
      dosage: string;
      frequency: string;
      duration: string;
      instructions: string;
    }>;
    recommendations: string[];
  };
  finalization: {
    nextAppointment: {
      date: string;
      time: string;
      type: string;
    };
    paymentStatus: string;
    patientSatisfaction: number;
    finalNotes: string;
  };
}

const ETAPAS = [
  { id: 1, title: 'Preparação', icon: CheckCircle, description: 'Setup sala e materiais' },
  { id: 2, title: 'Procedimento', icon: User, description: 'Execução do tratamento' },
  { id: 3, title: 'Materiais', icon: FileText, description: 'Registro de materiais' },
  { id: 4, title: 'Evolução', icon: Clock, description: 'Anotações clínicas' },
  { id: 5, title: 'Prescrições', icon: Pill, description: 'Medicamentos e orientações' },
  { id: 6, title: 'Finalização', icon: Calendar, description: 'Próximos passos' }
];

export default function WizardAtendimento({ appointmentId = '', patientId = '', onComplete }: WizardAtendimentoProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedAppointment, setSelectedAppointment] = useState<any>(null);
  const [availableAppointments, setAvailableAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  const [wizardData, setWizardData] = useState<WizardAtendimentoData>({
    appointmentId: selectedAppointment?.id || appointmentId,
    patientId: selectedAppointment?.patient_id || patientId,
    preparation: {
      roomChecked: false,
      materialsReady: false,
      patientConfirmed: false,
      notes: ''
    },
    procedure: {
      startTime: '',
      endTime: '',
      proceduresPerformed: [],
      observations: '',
      complications: ''
    },
    materials: {
      materialsUsed: [],
      totalCost: 0
    },
    evolution: {
      clinicalNotes: '',
      patientResponse: '',
      nextSteps: '',
      followUpDate: ''
    },
    prescriptions: {
      medications: [],
      recommendations: []
    },
    finalization: {
      nextAppointment: {
        date: '',
        time: '',
        type: ''
      },
      paymentStatus: '',
      patientSatisfaction: 5,
      finalNotes: ''
    }
  });

  // Carregar agendamentos do dia ao iniciar
  useEffect(() => {
    loadTodayAppointments();
  }, []);

  /**
   * Carrega agendamentos do dia para seleção
   * Integra com dados reais do banco (10 appointments)
   */
  const loadTodayAppointments = async () => {
    try {
      setLoading(true);
      
      const today = new Date().toISOString().split('T')[0];
      
             const { data: appointments, error } = await supabase
         .from('appointments')
         .select(`
           *,
           patients!inner(id, first_name, last_name, cpf, phone, email),
           profiles!dentist_id(id, first_name, last_name, role)
         `)
        .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
        .gte('start_time', today + 'T00:00:00')
        .lt('start_time', today + 'T23:59:59')
        .eq('status', 'scheduled')
        .order('start_time');

      if (error) {
        console.error('Erro ao carregar agendamentos:', error);
        return;
      }

      setAvailableAppointments(appointments || []);
      
      // Se não há appointmentId específico, mostrar seleção
      if (!appointmentId && appointments && appointments.length > 0) {
        setCurrentStep(0); // Etapa seleção appointment
      }
      
    } catch (error) {
      console.error('Erro ao carregar agendamentos do dia:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Seleciona appointment para atendimento
   */
  const handleAppointmentSelect = (appointment: any) => {
    setSelectedAppointment(appointment);
    setWizardData(prev => ({
      ...prev,
      appointmentId: appointment.id,
      patientId: appointment.patient_id
    }));
    setCurrentStep(1); // Ir para primeira etapa
  };

  const initializeWizard = async () => {
    try {
      setLoading(true);
      // TODO: Implementar WizardAtendimentoService
      const sessionId = `attendance_${Date.now()}`;
      // setSessionId(sessionId); // This line was removed as per the new_code, as sessionId is no longer defined.
    } catch (error) {
      console.error('Erro ao inicializar wizard:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleStepComplete = (stepData: any) => {
    const updatedData = { ...wizardData };
    
    switch (currentStep) {
      case 1:
        updatedData.preparation = stepData;
        break;
      case 2:
        updatedData.procedure = stepData;
        break;
      case 3:
        updatedData.materials = stepData;
        break;
      case 4:
        updatedData.evolution = stepData;
        break;
      case 5:
        updatedData.prescriptions = stepData;
        break;
      case 6:
        updatedData.finalization = stepData;
        break;
    }

    setWizardData(updatedData);
    
    if (currentStep < ETAPAS.length) {
      setCurrentStep(currentStep + 1);
    } else {
      handleWizardComplete(updatedData);
    }
  };

  const handleWizardComplete = async (finalData: WizardAtendimentoData) => {
    try {
      setLoading(true);
      // TODO: Salvar dados finais do atendimento
      console.log('Atendimento finalizado:', finalData);
      onComplete?.();
    } catch (error) {
      console.error('Erro ao finalizar atendimento:', error);
    } finally {
      setLoading(false);
    }
  };

  const goToPreviousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const renderCurrentStep = () => {
    const commonProps = {
      onComplete: handleStepComplete,
      onPrevious: currentStep > 1 ? goToPreviousStep : undefined
    };

    switch (currentStep) {
      case 1:
        return (
          <EtapaPreparacao
            data={wizardData.preparation}
            appointmentId={appointmentId}
            patientId={patientId}
            {...commonProps}
          />
        );
      case 2:
        return (
          <EtapaProcedimento
            data={wizardData.procedure}
            appointmentId={appointmentId}
            patientId={patientId}
            {...commonProps}
          />
        );
      case 3:
        return (
          <EtapaMateriais
            data={wizardData.materials}
            appointmentId={appointmentId}
            patientId={patientId}
            {...commonProps}
          />
        );
      case 4:
        return (
          <EtapaEvolucao
            data={wizardData.evolution}
            appointmentId={appointmentId}
            patientId={patientId}
            {...commonProps}
          />
        );
      case 5:
        return (
          <EtapaPrescricoes
            data={wizardData.prescriptions}
            appointmentId={appointmentId}
            patientId={patientId}
            {...commonProps}
          />
        );
      case 6:
        return (
          <EtapaFinalizacao
            data={wizardData.finalization}
            appointmentId={appointmentId}
            patientId={patientId}
            wizardData={wizardData}
            {...commonProps}
          />
        );
      default:
        return null;
    }
  };

  // Renderizar etapa de seleção de agendamento (Etapa 0)
  if (currentStep === 0) {
    return (
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">
              Selecionar Agendamento para Atendimento
            </h2>
            
            {loading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="mt-2 text-gray-600">Carregando agendamentos...</p>
              </div>
            ) : availableAppointments.length === 0 ? (
              <div className="text-center py-8">
                <Calendar className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-medium text-gray-900">
                  Nenhum agendamento hoje
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                  Não há consultas agendadas para hoje.
                </p>
              </div>
            ) : (
              <div className="grid gap-4">
                {availableAppointments.map((appointment) => (
                  <div
                    key={appointment.id}
                    onClick={() => handleAppointmentSelect(appointment)}
                    className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 hover:bg-blue-50 cursor-pointer transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 rounded-full p-2">
                          <User className="h-5 w-5 text-blue-600" />
                        </div>
                        <div>
                                                     <h3 className="font-medium text-gray-900">
                             {appointment.title}
                           </h3>
                           <p className="text-sm text-gray-500">
                             {appointment.patients?.first_name} {appointment.patients?.last_name}
                           </p>
                           <p className="text-xs text-gray-400">
                             CPF: {appointment.patients?.cpf}
                           </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium text-gray-900">
                          {new Date(appointment.start_time).toLocaleTimeString('pt-BR', { 
                            hour: '2-digit', 
                            minute: '2-digit' 
                          })}
                        </p>
                        <p className="text-xs text-gray-500">
                          {appointment.profiles?.first_name} {appointment.profiles?.last_name}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Wizard de Atendimento
        </h1>
        <p className="text-gray-600">
          Registre todas as informações do atendimento de forma organizada
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {ETAPAS.map((etapa, index) => {
            const isActive = currentStep === etapa.id;
            const isCompleted = currentStep > etapa.id;
            const Icon = etapa.icon;

            return (
              <div key={etapa.id} className="flex flex-col items-center">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center border-2 transition-colors ${
                    isCompleted
                      ? 'bg-green-500 border-green-500 text-white'
                      : isActive
                      ? 'bg-blue-500 border-blue-500 text-white'
                      : 'bg-gray-100 border-gray-300 text-gray-400'
                  }`}
                >
                  <Icon className="h-6 w-6" />
                </div>
                <div className="mt-2 text-center">
                  <div
                    className={`text-sm font-medium ${
                      isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                    }`}
                  >
                    {etapa.title}
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    {etapa.description}
                  </div>
                </div>
                {index < ETAPAS.length - 1 && (
                  <div
                    className={`hidden md:block h-px w-16 mt-6 ml-12 ${
                      isCompleted ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Current Step Content */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        {renderCurrentStep()}
      </div>

      {/* Session Info */}
      <div className="mt-6 text-center text-sm text-gray-500">
        Sessão: {/* sessionId is no longer defined, so this line will cause an error */}
        Etapa {currentStep} de {ETAPAS.length}
      </div>
    </div>
  );
}
