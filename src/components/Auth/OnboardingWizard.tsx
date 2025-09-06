import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, User, Settings, CheckCircle, ArrowRight, ArrowLeft, Calculator, FileText, Stethoscope, CreditCard } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import { validateCNPJ, formatCNPJ } from '../../utils/validators';
import { OnboardingAutomationService } from '../../services/OnboardingAutomationService';
import AutoFillCNPJInput from '../Common/AutoFillCNPJInput';
import CertificateUpload from './CertificateUpload';
import SpecialtySelector from './SpecialtySelector';

interface OnboardingData {
  // Dados da clínica
  clinicName: string;
  cnpj: string;
  email: string;
  phone: string;
  address: {
    street: string;
    number: string;
    neighborhood: string;
    city: string;
    state: string;
    zipCode: string;
  };
  
  // Dados do responsável
  firstName: string;
  lastName: string;
  professionalType: string;
  licenseNumber: string;
  licenseState: string;
  
  // Configurações iniciais
  specializations: string[];
  operatingHours: any;
}

export default function OnboardingWizard() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [data, setData] = useState<OnboardingData>({
    clinicName: '',
    cnpj: '',
    email: user?.email || '',
    phone: '',
    address: {
      street: '',
      number: '',
      neighborhood: '',
      city: '',
      state: 'SP',
      zipCode: ''
    },
    firstName: '',
    lastName: '',
    professionalType: 'dentist',
    licenseNumber: '',
    licenseState: 'SP',
    specializations: [],
    operatingHours: {
      monday: { start: '08:00', end: '18:00', active: true },
      tuesday: { start: '08:00', end: '18:00', active: true },
      wednesday: { start: '08:00', end: '18:00', active: true },
      thursday: { start: '08:00', end: '18:00', active: true },
      friday: { start: '08:00', end: '18:00', active: true },
      saturday: { start: '08:00', end: '12:00', active: false },
      sunday: { start: '08:00', end: '12:00', active: false }
    }
  });

  const steps = [
    { id: 1, title: 'Consulta CNPJ', icon: Building2, automated: true },
    { id: 2, title: 'Configuração Fiscal', icon: Calculator, automated: true },
    { id: 3, title: 'Certificado Digital', icon: FileText, manual: true },
    { id: 4, title: 'Especialidades', icon: Stethoscope, automated: true },
    { id: 5, title: 'Usuário Admin', icon: User, manual: true },
    { id: 6, title: 'Configuração Bancária', icon: CreditCard, manual: true },
    { id: 7, title: 'Finalização', icon: CheckCircle, automated: true }
  ];

  const professionalTypes = [
    { value: 'dentist', label: 'Dentista' },
    { value: 'doctor', label: 'Médico' },
    { value: 'physiotherapist', label: 'Fisioterapeuta' },
    { value: 'speech_therapist', label: 'Fonoaudiólogo' },
    { value: 'radiologist', label: 'Radiologista' },
    { value: 'massage_therapist', label: 'Massoterapeuta' }
  ];

  const states = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  const specializations = {
    dentist: ['Ortodontia', 'Implantodontia', 'Endodontia', 'Periodontia', 'Prótese', 'Cirurgia'],
    doctor: ['Clínica Geral', 'Cardiologia', 'Dermatologia', 'Ginecologia', 'Pediatria'],
    physiotherapist: ['Ortopédica', 'Neurológica', 'Respiratória', 'Esportiva'],
    speech_therapist: ['Linguagem', 'Voz', 'Motricidade Orofacial', 'Audiologia'],
    radiologist: ['Radiologia Geral', 'Tomografia', 'Ressonância', 'Ultrassom'],
    massage_therapist: ['Relaxante', 'Terapêutica', 'Esportiva', 'Estética']
  };

  const validateStep = (step: number) => {
    switch (step) {
      case 1:
        if (!data.clinicName.trim()) {
          setError('Nome da clínica é obrigatório');
          return false;
        }
        if (data.cnpj && !validateCNPJ(data.cnpj)) {
          setError('CNPJ inválido');
          return false;
        }
        break;
      case 2:
        if (!data.firstName.trim() || !data.lastName.trim()) {
          setError('Nome e sobrenome são obrigatórios');
          return false;
        }
        break;
    }
    setError('');
    return true;
  };

  const handleNext = () => {
    if (validateStep(currentStep)) {
      setCurrentStep(prev => Math.min(prev + 1, 3));
    }
  };

  const handlePrevious = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1));
  };

  const handleFinish = async () => {
    if (!validateStep(currentStep)) {
      return;
    }

    setLoading(true);
    setError('');

    try {
      // Criar tenant com template aplicado automaticamente
      const { data: newTenantId, error } = await supabase.rpc('create_tenant_with_template', {
        tenant_name: data.clinicName,
        tenant_cnpj: data.cnpj || null,
        admin_email: data.email,
        admin_first_name: data.firstName,
        admin_last_name: data.lastName,
        admin_professional_type: data.professionalType
      });

      if (error) {
        setError(error.message);
        return;
      }

      // Atualizar dados específicos do tenant (endereço, horários, etc.)
      await supabase
        .from('tenants')
        .update({
          phone: data.phone,
          address: JSON.stringify(data.address),
          settings: JSON.stringify({
            specialty_focus: data.specializations,
            operating_hours: data.operatingHours,
            onboarding_completed: true,
            template_applied: true
          })
        })
        .eq('id', newTenantId);

      // Atualizar dados específicos do perfil do admin
      await supabase
        .from('profiles')
        .update({
          additional_info: JSON.stringify({
            phone: data.phone,
            license_number: data.licenseNumber,
            license_state: data.licenseState,
            specializations: data.specializations,
            work_schedule: data.operatingHours
          })
        })
        .eq('id', user?.id);

      navigate('/dashboard');
    } catch (error) {
      console.error('Erro no onboarding:', error);
      setError('Erro ao finalizar configuração');
    } finally {
      setLoading(false);
    }
  };

  const updateData = (field: string, value: any) => {
    setData(prev => {
      const keys = field.split('.');
      const newData = { ...prev };
      let current: any = newData;
      
      for (let i = 0; i < keys.length - 1; i++) {
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newData;
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Configuração Inicial</h1>
          <p className="text-gray-600">Vamos configurar sua clínica em poucos passos</p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {steps.map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isCompleted 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : isActive 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                  {index < steps.length - 1 && (
                    <ArrowRight className="h-4 w-4 text-gray-300 mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Conteúdo */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          {/* Passo 1: Dados da Clínica */}
          {currentStep === 1 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Dados da Clínica</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Clínica *
                  </label>
                  <input
                    type="text"
                    value={data.clinicName}
                    onChange={(e) => updateData('clinicName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: Clínica Odontológica São João"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CNPJ (opcional)
                  </label>
                  <input
                    type="text"
                    value={data.cnpj}
                    onChange={(e) => updateData('cnpj', e.target.value.replace(/\D/g, ''))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Digite apenas números"
                  />
                  {data.cnpj && (
                    <p className="text-xs text-gray-500 mt-1">
                      Formatado: {formatCNPJ(data.cnpj)}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={data.phone}
                    onChange={(e) => updateData('phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="(11) 99999-9999"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CEP
                  </label>
                  <input
                    type="text"
                    value={data.address.zipCode}
                    onChange={(e) => updateData('address.zipCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="00000-000"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Logradouro
                  </label>
                  <input
                    type="text"
                    value={data.address.street}
                    onChange={(e) => updateData('address.street', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Rua, Avenida..."
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número
                  </label>
                  <input
                    type="text"
                    value={data.address.number}
                    onChange={(e) => updateData('address.number', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="123"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={data.address.neighborhood}
                    onChange={(e) => updateData('address.neighborhood', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Centro"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={data.address.city}
                    onChange={(e) => updateData('address.city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="São Paulo"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={data.address.state}
                    onChange={(e) => updateData('address.state', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* Passo 2: Dados Pessoais */}
          {currentStep === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Seus Dados Profissionais</h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome *
                  </label>
                  <input
                    type="text"
                    value={data.firstName}
                    onChange={(e) => updateData('firstName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="João"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Sobrenome *
                  </label>
                  <input
                    type="text"
                    value={data.lastName}
                    onChange={(e) => updateData('lastName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Silva"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Profissional
                  </label>
                  <select
                    value={data.professionalType}
                    onChange={(e) => updateData('professionalType', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {professionalTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número do Registro (CRO, CRM, etc.)
                  </label>
                  <input
                    type="text"
                    value={data.licenseNumber}
                    onChange={(e) => updateData('licenseNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Ex: 12345"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado do Registro
                  </label>
                  <select
                    value={data.licenseState}
                    onChange={(e) => updateData('licenseState', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Especializações */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Especializações
                </label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {specializations[data.professionalType as keyof typeof specializations]?.map(spec => (
                    <label key={spec} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={data.specializations.includes(spec)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            updateData('specializations', [...data.specializations, spec]);
                          } else {
                            updateData('specializations', data.specializations.filter(s => s !== spec));
                          }
                        }}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{spec}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Passo 3: Configurações */}
          {currentStep === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Horário de Funcionamento</h2>
              
              <div className="space-y-4">
                {Object.entries(data.operatingHours).map(([day, hours]: [string, any]) => {
                  const dayNames: { [key: string]: string } = {
                    monday: 'Segunda-feira',
                    tuesday: 'Terça-feira',
                    wednesday: 'Quarta-feira',
                    thursday: 'Quinta-feira',
                    friday: 'Sexta-feira',
                    saturday: 'Sábado',
                    sunday: 'Domingo'
                  };

                  return (
                    <div key={day} className="flex items-center space-x-4 p-4 border border-gray-200 rounded-lg">
                      <div className="w-32">
                        <label className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={hours.active}
                            onChange={(e) => updateData(`operatingHours.${day}.active`, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm font-medium text-gray-700">
                            {dayNames[day]}
                          </span>
                        </label>
                      </div>
                      
                      {hours.active && (
                        <div className="flex items-center space-x-2">
                          <input
                            type="time"
                            value={hours.start}
                            onChange={(e) => updateData(`operatingHours.${day}.start`, e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <span className="text-gray-500">às</span>
                          <input
                            type="time"
                            value={hours.end}
                            onChange={(e) => updateData(`operatingHours.${day}.end`, e.target.value)}
                            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h3 className="font-medium text-blue-900 mb-2">Próximos Passos</h3>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Você será o administrador da clínica</li>
                  <li>• Poderá convidar outros profissionais</li>
                  <li>• Terá acesso a todos os módulos do sistema</li>
                  <li>• Poderá configurar permissões personalizadas</li>
                </ul>
              </div>
            </div>
          )}

          {/* Erro */}
          {error && (
            <div className="mt-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
              <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={handlePrevious}
              disabled={currentStep === 1}
              className="px-6 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors flex items-center space-x-2"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>

            {currentStep < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <span>Próximo</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                disabled={loading}
                className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                {loading ? (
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
  );
}