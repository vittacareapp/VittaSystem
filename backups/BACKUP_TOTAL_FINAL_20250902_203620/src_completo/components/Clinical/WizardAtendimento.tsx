import React, { useState, useEffect } from 'react';
import { ArrowLeft, ArrowRight, CheckCircle, Clock, User, FileText, Pill, Calendar } from 'lucide-react';
import { WizardAtendimentoService } from '../../services/wizardAtendimentoService';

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

export default function WizardAtendimento({ appointmentId, patientId, onComplete }: WizardAtendimentoProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [wizardData, setWizardData] = useState<WizardAtendimentoData>({
    appointmentId,
    patientId,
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

  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    initializeWizard();
  }, [appointmentId, patientId]);

  const initializeWizard = async () => {
    try {
      setLoading(true);
      // TODO: Implementar WizardAtendimentoService
      const sessionId = `attendance_${Date.now()}`;
      setSessionId(sessionId);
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
        Sessão: {sessionId} | Etapa {currentStep} de {ETAPAS.length}
      </div>
    </div>
  );
}
