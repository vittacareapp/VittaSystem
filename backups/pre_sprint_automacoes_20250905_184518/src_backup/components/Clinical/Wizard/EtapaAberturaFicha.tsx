import React, { useState, useEffect } from 'react';
import { FileText, Calendar, User, Stethoscope, AlertTriangle, Target, Clock, CheckCircle } from 'lucide-react';
import { EvaluationRecord } from '../../../types/wizardAvaliacao';
import { FinancialService } from '../../../services/financialService';
import { useAuth } from '../../../contexts/AuthContext';

interface EtapaAberturaFichaProps {
  data: EvaluationRecord;
  patientId: string;
  onComplete: (data: EvaluationRecord) => void;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  birth_date?: string;
  phone?: string;
  email?: string;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  professional_type: string;
  specialties: string[];
}

export default function EtapaAberturaFicha({ data, patientId, onComplete }: EtapaAberturaFichaProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const [formData, setFormData] = useState<EvaluationRecord>({
    patient_id: patientId,
    dentist_id: data.dentist_id || user?.id || '',
    evaluation_date: data.evaluation_date || new Date().toISOString().split('T')[0],
    evaluation_type: data.evaluation_type || 'initial',
    findings: data.findings || '',
    diagnosis: data.diagnosis || '',
    treatment_plan: data.treatment_plan || '',
    urgency_level: data.urgency_level || 'medium',
    follow_up_needed: data.follow_up_needed || false,
    follow_up_date: data.follow_up_date || '',
    ...data
  });

  useEffect(() => {
    loadInitialData();
  }, [patientId]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      const [patientData, professionalsData] = await Promise.all([
        FinancialService.getPatient(patientId),
        FinancialService.getProfessionals()
      ]);
      
      setPatient(patientData);
      setProfessionals(professionalsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setErrors({ general: 'Erro ao carregar dados iniciais' });
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof EvaluationRecord, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    
    // Limpar erro do campo
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.evaluation_type) {
      newErrors.evaluation_type = 'Tipo de avaliação é obrigatório';
    }

    if (!formData.findings.trim()) {
      newErrors.findings = 'Achados clínicos são obrigatórios';
    }

    if (!formData.diagnosis.trim()) {
      newErrors.diagnosis = 'Diagnóstico é obrigatório';
    }

    if (!formData.treatment_plan.trim()) {
      newErrors.treatment_plan = 'Plano de tratamento é obrigatório';
    }

    if (!formData.dentist_id) {
      newErrors.dentist_id = 'Profissional responsável deve ser selecionado';
    }

    if (formData.follow_up_needed && !formData.follow_up_date) {
      newErrors.follow_up_date = 'Data de retorno é obrigatória quando retorno necessário';
    }

    // Validar data de retorno não pode ser anterior a hoje
    if (formData.follow_up_date) {
      const today = new Date().toISOString().split('T')[0];
      if (formData.follow_up_date < today) {
        newErrors.follow_up_date = 'Data de retorno não pode ser anterior a hoje';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      onComplete(formData);
    } catch (error) {
      console.error('Erro ao salvar ficha:', error);
      setErrors({ general: 'Erro ao salvar ficha de avaliação. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const getSelectedProfessional = () => {
    return professionals.find(p => p.id === formData.dentist_id);
  };

  const calculateAge = (birthDate: string): number => {
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  if (loading && !patient) {
    return (
      <div className="text-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
        <p className="mt-2 text-gray-500">Carregando dados do paciente...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-3 mb-2">
          <FileText className="h-5 w-5 text-blue-600" />
          <h3 className="text-lg font-semibold text-gray-900">
            Abertura da Ficha de Avaliação
          </h3>
        </div>
        <p className="text-gray-600">
          Crie uma nova ficha de avaliação clínica estruturada para o paciente.
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
            5
          </div>
          <div>
            <div className="font-medium text-blue-900">Etapa 5 de 11</div>
            <div className="text-sm text-blue-700">
              Criação da ficha de avaliação clínica estruturada
            </div>
          </div>
        </div>
      </div>

      {/* Dados do Paciente */}
      {patient && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <User className="h-5 w-5 text-green-600" />
            <h4 className="font-medium text-green-900">Dados do Paciente</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div>
              <span className="font-medium text-green-800">Nome:</span>
              <span className="ml-2 text-green-700">
                {patient.first_name} {patient.last_name}
              </span>
            </div>
            <div>
              <span className="font-medium text-green-800">CPF:</span>
              <span className="ml-2 text-green-700">{patient.cpf}</span>
            </div>
            {patient.birth_date && (
              <div>
                <span className="font-medium text-green-800">Idade:</span>
                <span className="ml-2 text-green-700">
                  {calculateAge(patient.birth_date)} anos
                </span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Formulário Básico */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Data da Avaliação *
          </label>
          <input
            type="date"
            value={formData.evaluation_date}
            onChange={(e) => handleInputChange('evaluation_date', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.evaluation_date ? 'border-red-300' : 'border-gray-300'
            }`}
            aria-label="Data da avaliação"
            title="Data em que a avaliação está sendo realizada"
          />
          {errors.evaluation_date && (
            <p className="mt-1 text-sm text-red-600">{errors.evaluation_date}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Tipo de Avaliação *
          </label>
          <select
            value={formData.evaluation_type}
            onChange={(e) => handleInputChange('evaluation_type', e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors.evaluation_type ? 'border-red-300' : 'border-gray-300'
            }`}
            aria-label="Tipo de avaliação"
            title="Selecione o tipo de avaliação"
          >
            <option value="">Selecione...</option>
            <option value="initial">Avaliação Inicial</option>
            <option value="follow_up">Reavaliação</option>
            <option value="emergency">Emergência</option>
            <option value="routine">Rotina</option>
          </select>
          {errors.evaluation_type && (
            <p className="mt-1 text-sm text-red-600">{errors.evaluation_type}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Nível de Urgência *
          </label>
          <select
            value={formData.urgency_level}
            onChange={(e) => handleInputChange('urgency_level', e.target.value as any)}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            aria-label="Nível de urgência"
            title="Selecione o nível de urgência do caso"
          >
            <option value="low">Baixa</option>
            <option value="medium">Média</option>
            <option value="high">Alta</option>
            <option value="emergency">Emergência</option>
          </select>
        </div>
      </div>

      {/* Achados e Diagnóstico */}
      <div className="space-y-4">
        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <Stethoscope className="h-4 w-4 text-gray-600" />
            <span>Achados Clínicos *</span>
          </label>
          <textarea
            value={formData.findings}
            onChange={(e) => handleInputChange('findings', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
              errors.findings ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Descreva os achados clínicos observados durante o exame..."
            aria-label="Achados clínicos"
            title="Descreva detalhadamente os achados do exame clínico"
          />
          {errors.findings && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertTriangle className="h-4 w-4" />
              <span>{errors.findings}</span>
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <Target className="h-4 w-4 text-gray-600" />
            <span>Diagnóstico *</span>
          </label>
          <textarea
            value={formData.diagnosis}
            onChange={(e) => handleInputChange('diagnosis', e.target.value)}
            rows={3}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
              errors.diagnosis ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Estabeleça o diagnóstico baseado nos achados clínicos e anamnese..."
            aria-label="Diagnóstico"
            title="Diagnóstico clínico baseado na avaliação"
          />
          {errors.diagnosis && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertTriangle className="h-4 w-4" />
              <span>{errors.diagnosis}</span>
            </p>
          )}
        </div>

        <div>
          <label className="flex items-center space-x-2 text-sm font-medium text-gray-700 mb-2">
            <CheckCircle className="h-4 w-4 text-gray-600" />
            <span>Plano de Tratamento Inicial *</span>
          </label>
          <textarea
            value={formData.treatment_plan}
            onChange={(e) => handleInputChange('treatment_plan', e.target.value)}
            rows={4}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
              errors.treatment_plan ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder="Descreva o plano de tratamento proposto baseado no diagnóstico..."
            aria-label="Plano de tratamento"
            title="Plano de tratamento inicial proposto"
          />
          {errors.treatment_plan && (
            <p className="mt-1 text-sm text-red-600 flex items-center space-x-1">
              <AlertTriangle className="h-4 w-4" />
              <span>{errors.treatment_plan}</span>
            </p>
          )}
        </div>
      </div>

      {/* Follow-up */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="flex items-center space-x-2 mb-3">
            <input
              type="checkbox"
              checked={formData.follow_up_needed}
              onChange={(e) => handleInputChange('follow_up_needed', e.target.checked)}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <span className="text-sm font-medium text-gray-700">Retorno necessário</span>
          </label>
        </div>
        
        {formData.follow_up_needed && (
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data do Retorno *
            </label>
            <input
              type="date"
              value={formData.follow_up_date || ''}
              onChange={(e) => handleInputChange('follow_up_date', e.target.value)}
              min={new Date().toISOString().split('T')[0]}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.follow_up_date ? 'border-red-300' : 'border-gray-300'
              }`}
              aria-label="Data do retorno"
              title="Data prevista para o retorno"
            />
            {errors.follow_up_date && (
              <p className="mt-1 text-sm text-red-600">{errors.follow_up_date}</p>
            )}
          </div>
        )}
      </div>

      {/* Error Display */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4" />
            <span>{errors.general}</span>
          </p>
        </div>
      )}

      {/* Continue Button */}
      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg transition-colors flex items-center space-x-2"
          aria-label="Continuar para próxima etapa"
          title="Salvar ficha de avaliação e continuar"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>Continuar</span>
          )}
        </button>
      </div>
    </div>
  );
}