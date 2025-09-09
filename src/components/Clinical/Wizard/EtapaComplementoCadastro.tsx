import React, { useState, useEffect } from 'react';
import { User, Phone, Shield, CreditCard, MapPin } from 'lucide-react';
import { FinancialService } from '../../../services/financialService';
import { ComplementaryData } from '../../../types/wizardAvaliacao';

interface EtapaComplementoCadastroProps {
  data: ComplementaryData;
  patientId: string;
  onComplete: (data: ComplementaryData) => void;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  phone?: string;
  email?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  insurance_info?: any;
  address?: any;
}

export default function EtapaComplementoCadastro({ 
  data, 
  patientId, 
  onComplete 
}: EtapaComplementoCadastroProps) {
  const [loading, setLoading] = useState(false);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [formData, setFormData] = useState<ComplementaryData>({
    emergency_contact: String(data.emergency_contact || ''),
    emergency_phone: String(data.emergency_phone || ''),
    insurance_provider: String(data.insurance_provider || ''),
    insurance_number: String(data.insurance_number || ''),
    additional_notes: String(data.additional_notes || '')
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (patientId) {
      loadPatientData();
    }
  }, [patientId]);

  // Helper para validação segura de string
  const safeString = (value: any): string => {
    if (typeof value === 'string') return value;
    if (value === null || value === undefined) return '';
    return String(value);
  };

  // Auto-completar etapa (campos opcionais)
  useEffect(() => {
    if (!loading) {
      // Completar etapa automaticamente quando componente carrega
      // (campos são opcionais)
      onComplete(formData);
    }
  }, [loading]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const patientData = await FinancialService.getPatient(patientId);
      setPatient(patientData);

      // Preencher dados existentes se disponíveis
      if (patientData.emergency_contact || patientData.emergency_phone) {
        setFormData(prev => ({
          ...prev,
          emergency_contact: patientData.emergency_contact || prev.emergency_contact,
          emergency_phone: patientData.emergency_phone || prev.emergency_phone
        }));
      }

      if (patientData.insurance_info) {
        setFormData(prev => ({
          ...prev,
          insurance_provider: patientData.insurance_info.provider || prev.insurance_provider,
          insurance_number: patientData.insurance_info.number || prev.insurance_number
        }));
      }
    } catch (error) {
      console.error('Erro ao carregar dados do paciente:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Validação de formato apenas se preenchido
    const phone = safeString(formData.emergency_phone).trim();
    if (phone && !/^\(\d{2}\)\s\d{4,5}-\d{4}$/.test(phone)) {
      newErrors.emergency_phone = 'Formato do telefone inválido. Use (XX) XXXXX-XXXX';
    }

    if (formData.insurance_provider && !formData.insurance_number) {
      newErrors.insurance_number = 'Número do convênio é obrigatório quando convênio informado';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field: keyof ComplementaryData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: String(value || '') }));
    
    // Limpar erro do campo ao digitar
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const formatPhone = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 2) return `(${digits}`;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10) return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7, 11)}`;
  };

  const handlePhoneChange = (field: 'emergency_phone', value: string) => {
    const formatted = formatPhone(value);
    handleInputChange(field, formatted);
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Completar etapa com dados do formulário
      // Os dados serão salvos no wizard, não diretamente no paciente
      onComplete(formData);
    } catch (error) {
      console.error('Erro ao completar etapa:', error);
      setErrors({ general: 'Erro ao salvar dados. Tente novamente.' });
    } finally {
      setLoading(false);
    }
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
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Complementação do Cadastro
        </h3>
        <p className="text-gray-600">
          Complete as informações essenciais do paciente para prosseguir com a avaliação.
        </p>
      </div>

      {/* Dados do Paciente (Resumo) */}
      {patient && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center space-x-3 mb-3">
            <User className="h-5 w-5 text-blue-600" />
            <h4 className="font-medium text-blue-900">Paciente Selecionado</h4>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium text-blue-800">Nome:</span>
              <span className="ml-2 text-blue-700">
                {patient.first_name} {patient.last_name}
              </span>
            </div>
            <div>
              <span className="font-medium text-blue-800">CPF:</span>
              <span className="ml-2 text-blue-700">{patient.cpf}</span>
            </div>
            {patient.phone && (
              <div>
                <span className="font-medium text-blue-800">Telefone:</span>
                <span className="ml-2 text-blue-700">{patient.phone}</span>
              </div>
            )}
            {patient.email && (
              <div>
                <span className="font-medium text-blue-800">Email:</span>
                <span className="ml-2 text-blue-700">{patient.email}</span>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Formulário de Complementação */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Contato de Emergência */}
        <div className="md:col-span-2">
          <div className="flex items-center space-x-2 mb-4">
            <Shield className="h-5 w-5 text-red-500" />
            <h4 className="font-medium text-gray-900">Contato de Emergência</h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Contato *
              </label>
              <input
                type="text"
                value={formData.emergency_contact}
                onChange={(e) => handleInputChange('emergency_contact', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.emergency_contact ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Nome completo do contato"
                aria-label="Nome do contato de emergência"
                title="Nome completo da pessoa para contato em emergências"
              />
              {errors.emergency_contact && (
                <p className="mt-1 text-sm text-red-600">{errors.emergency_contact}</p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Telefone de Emergência *
              </label>
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <input
                  type="text"
                  value={formData.emergency_phone}
                  onChange={(e) => handlePhoneChange('emergency_phone', e.target.value)}
                  className={`w-full pl-10 pr-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.emergency_phone ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="(11) 99999-9999"
                  maxLength={15}
                  aria-label="Telefone do contato de emergência"
                  title="Telefone para contato em situações de emergência"
                />
              </div>
              {errors.emergency_phone && (
                <p className="mt-1 text-sm text-red-600">{errors.emergency_phone}</p>
              )}
            </div>
          </div>
        </div>

        {/* Informações do Convênio */}
        <div className="md:col-span-2">
          <div className="flex items-center space-x-2 mb-4">
            <CreditCard className="h-5 w-5 text-green-500" />
            <h4 className="font-medium text-gray-900">Informações do Convênio</h4>
            <span className="text-sm text-gray-500">(Opcional)</span>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Convênio/Plano de Saúde
              </label>
              <select
                value={formData.insurance_provider || ''}
                onChange={(e) => handleInputChange('insurance_provider', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                aria-label="Selecionar convênio"
                title="Selecione o convênio ou plano de saúde"
              >
                <option value="">Particular (sem convênio)</option>
                <option value="unimed">Unimed</option>
                <option value="bradesco_saude">Bradesco Saúde</option>
                <option value="sulamerica">SulAmérica</option>
                <option value="amil">Amil</option>
                <option value="golden_cross">Golden Cross</option>
                <option value="porto_seguro">Porto Seguro</option>
                <option value="outros">Outros</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número da Carteirinha
              </label>
              <input
                type="text"
                value={formData.insurance_number || ''}
                onChange={(e) => handleInputChange('insurance_number', e.target.value)}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.insurance_number ? 'border-red-300' : 'border-gray-300'
                }`}
                placeholder="Número da carteirinha"
                aria-label="Número da carteirinha do convênio"
                title="Número identificador na carteirinha do convênio"
              />
              {errors.insurance_number && (
                <p className="mt-1 text-sm text-red-600">{errors.insurance_number}</p>
              )}
            </div>
          </div>
        </div>

        {/* Observações Adicionais */}
        <div className="md:col-span-2">
          <div className="flex items-center space-x-2 mb-4">
            <MapPin className="h-5 w-5 text-purple-500" />
            <h4 className="font-medium text-gray-900">Observações Adicionais</h4>
            <span className="text-sm text-gray-500">(Opcional)</span>
          </div>
          
          <textarea
            value={formData.additional_notes || ''}
            onChange={(e) => handleInputChange('additional_notes', e.target.value)}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            placeholder="Informações adicionais relevantes sobre o paciente..."
            aria-label="Observações adicionais"
            title="Informações complementares sobre o paciente"
          />
        </div>
      </div>

      {/* Error Display */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{errors.general}</p>
        </div>
      )}

      {/* Status da Etapa */}
      <div className="mt-6">
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
          <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
            <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
          <p className="text-green-700 text-sm font-medium">
            Etapa completa! Dados complementares são opcionais. Use "Próximo" para continuar.
          </p>
        </div>
      </div>
    </div>
  );
}
