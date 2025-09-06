import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Tab } from '@headlessui/react';
import { 
  User, 
  Activity, 
  FileText, 
  DollarSign, 
  Calendar, 
  ShoppingBag, 
  Receipt, 
  Edit, 
  Save, 
  AlertTriangle,
  CheckCircle,
  X,
  ArrowLeft,
  Camera,
  Paperclip
} from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { validateCPF, formatCPF, validateDocument } from '../../utils/validators';
import Odontogram from './Odontogram';
import PatientAttachments from './PatientAttachments';
import PatientContracts from './PatientContracts';
import PatientFinancial from './PatientFinancial';
import PatientAppointments from './PatientAppointments';
import PatientQuotes from './PatientQuotes';
import PatientSales from './PatientSales';
import type { Patient } from '../../types/clinical';

export default function PatientDetailView() {
  const { patientId } = useParams<{ patientId: string }>();
  const navigate = useNavigate();
  const [patient, setPatient] = useState<Patient | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [isEditing, setIsEditing] = useState(false);
  const [hasValidFiscalData, setHasValidFiscalData] = useState(false);
  const [hasActiveContract, setHasActiveContract] = useState(false);
  
  const [formData, setFormData] = useState({
    // Dados pessoais
    first_name: '',
    last_name: '',
    cpf: '',
    rg: '',
    birth_date: '',
    gender: '',
    phone: '',
    email: '',
    emergency_contact: '',
    emergency_phone: '',
    
    // Endereço (obrigatório para NF)
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: 'SP',
      zip_code: ''
    },
    
    // Dados fiscais (obrigatórios para NF)
    fiscal_data: {
      full_name: '', // Nome completo para NF
      document_type: 'CPF' as 'CPF' | 'CNPJ',
      document_number: '',
      ie: '', // Inscrição estadual (se CNPJ)
      im: '', // Inscrição municipal (se CNPJ)
      email_nf: '', // Email para envio da NF
      phone_nf: '' // Telefone para contato fiscal
    },
    
    // Histórico médico
    medical_history: {
      chronic_diseases: '',
      previous_surgeries: '',
      family_history: '',
      allergies: '',
      medications: '',
      smoking: false,
      alcohol: false,
      observations: ''
    },
    
    // Informações do convênio
    insurance_info: {
      has_insurance: false,
      insurance_name: '',
      policy_number: '',
      coverage_type: '',
      cardholder_name: '',
      validity_date: ''
    }
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const tabs = [
    { id: 'personal', name: 'Dados Pessoais', icon: User, color: 'blue' },
    { id: 'odontogram', name: 'Odontograma', icon: Activity, color: 'green' },
    { id: 'treatments', name: 'Tratamentos', icon: FileText, color: 'purple' },
    { id: 'contracts', name: 'Contratos', icon: FileText, color: 'indigo' },
    { id: 'financial', name: 'Financeiro', icon: DollarSign, color: 'emerald' },
    { id: 'appointments', name: 'Agendamentos', icon: Calendar, color: 'orange' },
    { id: 'quotes', name: 'Orçamentos', icon: Receipt, color: 'pink' },
    { id: 'sales', name: 'Vendas', icon: ShoppingBag, color: 'cyan' },
    { id: 'attachments', name: 'Anexos', icon: Paperclip, color: 'gray' }
  ];

  useEffect(() => {
    if (patientId) {
      loadPatientData();
    }
  }, [patientId]);

  const loadPatientData = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatient(patientId!);
      
      if (data) {
        setPatient(data);
        populateFormData(data);
        validateFiscalData(data);
        checkActiveContracts(data);
      }
    } catch (error) {
      console.error('Erro ao carregar dados do paciente:', error);
    } finally {
      setLoading(false);
    }
  };

  const populateFormData = (patient: Patient) => {
    setFormData({
      first_name: patient.first_name,
      last_name: patient.last_name,
      cpf: patient.cpf,
      rg: patient.rg || '',
      birth_date: patient.birth_date || '',
      gender: patient.gender || '',
      phone: patient.phone || '',
      email: patient.email || '',
      emergency_contact: patient.emergency_contact || '',
      emergency_phone: patient.emergency_phone || '',
      address: typeof patient.address === 'string' 
        ? JSON.parse(patient.address || '{}')
        : patient.address || {},
      fiscal_data: typeof patient.fiscal_data === 'string'
        ? JSON.parse(patient.fiscal_data || '{}')
        : patient.fiscal_data || {
            full_name: `${patient.first_name} ${patient.last_name}`,
            document_type: 'CPF',
            document_number: patient.cpf,
            ie: '',
            im: '',
            email_nf: patient.email || '',
            phone_nf: patient.phone || ''
          },
      medical_history: typeof patient.medical_history === 'string'
        ? JSON.parse(patient.medical_history || '{}')
        : patient.medical_history || {},
      insurance_info: typeof patient.insurance_info === 'string'
        ? JSON.parse(patient.insurance_info || '{}')
        : patient.insurance_info || {}
    });
  };

  const validateFiscalData = (patient: Patient) => {
    const fiscalData = typeof patient.fiscal_data === 'string' 
      ? JSON.parse(patient.fiscal_data || '{}')
      : patient.fiscal_data || {};
    
    const address = typeof patient.address === 'string'
      ? JSON.parse(patient.address || '{}')
      : patient.address || {};

    const isValid = !!(
      fiscalData.full_name &&
      fiscalData.document_number &&
      fiscalData.email_nf &&
      address.street &&
      address.city &&
      address.state &&
      address.zip_code
    );

    setHasValidFiscalData(isValid);
  };

  const checkActiveContracts = async (patient: Patient) => {
    try {
      const contracts = await FinancialService.getPatientContracts(patient.id);
      const hasActive = contracts.some(c => c.status === 'ATIVO' || c.status === 'ASSINADO');
      setHasActiveContract(hasActive);
    } catch (error) {
      console.error('Erro ao verificar contratos:', error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    // Validações básicas
    if (!formData.first_name.trim()) {
      newErrors.first_name = 'Nome é obrigatório';
    }

    if (!formData.last_name.trim()) {
      newErrors.last_name = 'Sobrenome é obrigatório';
    }

    if (!formData.cpf.trim()) {
      newErrors.cpf = 'CPF é obrigatório';
    } else if (!validateCPF(formData.cpf)) {
      newErrors.cpf = 'CPF inválido';
    }

    // Validações para dados fiscais (obrigatórios para NF)
    if (!formData.fiscal_data.full_name.trim()) {
      newErrors.fiscal_full_name = 'Nome completo é obrigatório para emissão de NF';
    }

    if (!formData.fiscal_data.email_nf.trim()) {
      newErrors.fiscal_email = 'Email é obrigatório para envio de NF';
    }

    if (!formData.address.street.trim()) {
      newErrors.address_street = 'Endereço é obrigatório para emissão de NF';
    }

    if (!formData.address.city.trim()) {
      newErrors.address_city = 'Cidade é obrigatória para emissão de NF';
    }

    if (!formData.address.zip_code.trim()) {
      newErrors.address_zip = 'CEP é obrigatório para emissão de NF';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      
      const patientData = {
        ...formData,
        address: JSON.stringify(formData.address),
        fiscal_data: JSON.stringify(formData.fiscal_data),
        medical_history: JSON.stringify(formData.medical_history),
        insurance_info: JSON.stringify(formData.insurance_info)
      };

      await FinancialService.updatePatient(patientId!, patientData);
      
      // Recarregar dados
      await loadPatientData();
      setIsEditing(false);
      
    } catch (error) {
      console.error('Erro ao salvar paciente:', error);
      setErrors({ general: 'Erro ao salvar dados do paciente' });
    } finally {
      setSaving(false);
    }
  };

  const calculateAge = (birthDate: string) => {
    if (!birthDate) return null;
    const today = new Date();
    const birth = new Date(birthDate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    
    return age;
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  if (!patient) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Paciente não encontrado</h2>
          <p className="text-gray-600 mb-4">O paciente solicitado não foi encontrado.</p>
          <button
            onClick={() => navigate('/patients')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
          >
            Voltar para Lista
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/patients')}
              className="text-gray-600 hover:text-gray-800 p-2"
              title="Voltar para lista de pacientes"
              aria-label="Voltar para lista de pacientes"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div className="flex items-center space-x-4">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-gray-900">
                  {patient.first_name} {patient.last_name}
                </h1>
                <div className="flex items-center space-x-4 text-sm text-gray-600">
                  <span>CPF: {formatCPF(patient.cpf)}</span>
                  {patient.birth_date && (
                    <span>Idade: {calculateAge(patient.birth_date)} anos</span>
                  )}
                  <span>ID: {patient.id.slice(-8)}</span>
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            {/* Indicadores de Status */}
            <div className="flex items-center space-x-2">
              {hasValidFiscalData ? (
                <div className="flex items-center space-x-1 text-green-600">
                  <CheckCircle className="h-4 w-4" />
                  <span className="text-xs">Dados Fiscais OK</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 text-red-600">
                  <AlertTriangle className="h-4 w-4" />
                  <span className="text-xs">Dados Fiscais Incompletos</span>
                </div>
              )}
              
              {hasActiveContract ? (
                <div className="flex items-center space-x-1 text-blue-600">
                  <FileText className="h-4 w-4" />
                  <span className="text-xs">Contrato Ativo</span>
                </div>
              ) : (
                <div className="flex items-center space-x-1 text-gray-500">
                  <FileText className="h-4 w-4" />
                  <span className="text-xs">Sem Contrato</span>
                </div>
              )}
            </div>
            
            {/* Botões de Ação */}
            {isEditing ? (
              <div className="flex space-x-2">
                <button
                  onClick={() => setIsEditing(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving || !hasValidFiscalData}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Save className="h-4 w-4" />
                  )}
                  <span>Salvar</span>
                </button>
              </div>
            ) : (
              <button
                onClick={() => setIsEditing(true)}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Edit className="h-4 w-4" />
                <span>Editar</span>
              </button>
            )}
          </div>
        </div>

        {/* Alertas */}
        {!hasValidFiscalData && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <div className="flex items-center space-x-3">
              <AlertTriangle className="h-5 w-5 text-red-500" />
              <div>
                <h3 className="font-medium text-red-800">Dados Fiscais Incompletos</h3>
                <p className="text-red-700 text-sm">
                  Complete os dados fiscais e de endereço para permitir emissão de notas fiscais.
                </p>
              </div>
            </div>
          </div>
        )}

        {errors.general && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
            <p className="text-red-700 text-sm">{errors.general}</p>
          </div>
        )}
      </div>

      {/* Tabs */}
      <Tab.Group selectedIndex={activeTab} onChange={setActiveTab}>
        <Tab.List className="flex space-x-1 rounded-xl bg-gray-100 p-1 mb-6 overflow-x-auto">
          {tabs.map((tab, index) => {
            const Icon = tab.icon;
            return (
              <Tab
                key={tab.id}
                className={({ selected }) =>
                  `whitespace-nowrap rounded-lg py-2.5 px-4 text-sm font-medium leading-5 transition-all flex items-center space-x-2 ${
                    selected
                      ? `bg-${tab.color}-600 text-white shadow`
                      : `text-${tab.color}-600 hover:bg-${tab.color}-100`
                  }`
                }
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </Tab>
            );
          })}
        </Tab.List>
        
        <Tab.Panels>
          {/* Aba 1: Dados Pessoais */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Informações Pessoais e Fiscais</h3>
              
              <div className="space-y-8">
                {/* Dados Pessoais */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Dados Pessoais</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome *
                      </label>
                      <input
                        type="text"
                        value={formData.first_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.first_name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Nome do paciente"
                        placeholder="Digite o nome"
                        aria-label="Nome do paciente"
                      />
                      {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sobrenome *
                      </label>
                      <input
                        type="text"
                        value={formData.last_name}
                        onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.last_name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Sobrenome do paciente"
                        placeholder="Digite o sobrenome"
                        aria-label="Sobrenome do paciente"
                      />
                      {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CPF *
                      </label>
                      <input
                        type="text"
                        value={formData.cpf}
                        onChange={(e) => setFormData(prev => ({ ...prev, cpf: e.target.value.replace(/\D/g, '') }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.cpf ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="CPF do paciente"
                        placeholder="000.000.000-00"
                        aria-label="CPF do paciente"
                      />
                      {errors.cpf && <p className="text-red-500 text-xs mt-1">{errors.cpf}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Data de Nascimento
                      </label>
                      <input
                        type="date"
                        value={formData.birth_date}
                        onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        title="Data de nascimento do paciente"
                        aria-label="Data de nascimento"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Telefone
                      </label>
                      <input
                        type="text"
                        value={formData.phone}
                        onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        title="Telefone do paciente"
                        placeholder="(00) 00000-0000"
                        aria-label="Telefone do paciente"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        title="Email do paciente"
                        placeholder="email@exemplo.com"
                        aria-label="Email do paciente"
                      />
                    </div>
                  </div>
                </div>

                {/* Dados Fiscais */}
                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">
                    Dados Fiscais (Obrigatórios para Nota Fiscal)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome Completo para NF *
                      </label>
                      <input
                        type="text"
                        value={formData.fiscal_data.full_name}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          fiscal_data: { ...prev.fiscal_data, full_name: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.fiscal_full_name ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Nome completo para nota fiscal"
                        placeholder="Nome completo conforme documento"
                        aria-label="Nome completo para nota fiscal"
                      />
                      {errors.fiscal_full_name && <p className="text-red-500 text-xs mt-1">{errors.fiscal_full_name}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email para NF *
                      </label>
                      <input
                        type="email"
                        value={formData.fiscal_data.email_nf}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          fiscal_data: { ...prev.fiscal_data, email_nf: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.fiscal_email ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Email para recebimento da nota fiscal"
                        placeholder="email@exemplo.com"
                        aria-label="Email para nota fiscal"
                      />
                      {errors.fiscal_email && <p className="text-red-500 text-xs mt-1">{errors.fiscal_email}</p>}
                    </div>
                  </div>
                </div>

                {/* Endereço */}
                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">
                    Endereço (Obrigatório para Nota Fiscal)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        CEP *
                      </label>
                      <input
                        type="text"
                        value={formData.address.zip_code}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          address: { ...prev.address, zip_code: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.address_zip ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="CEP do endereço"
                        placeholder="00000-000"
                        aria-label="CEP"
                      />
                      {errors.address_zip && <p className="text-red-500 text-xs mt-1">{errors.address_zip}</p>}
                    </div>

                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Logradouro *
                      </label>
                      <input
                        type="text"
                        value={formData.address.street}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          address: { ...prev.address, street: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.address_street ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Logradouro do endereço"
                        placeholder="Rua, Avenida, etc."
                        aria-label="Logradouro"
                      />
                      {errors.address_street && <p className="text-red-500 text-xs mt-1">{errors.address_street}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cidade *
                      </label>
                      <input
                        type="text"
                        value={formData.address.city}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          address: { ...prev.address, city: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : errors.address_city ? 'border-red-500' : 'border-gray-300'
                        }`}
                        title="Cidade do endereço"
                        placeholder="Nome da cidade"
                        aria-label="Cidade"
                      />
                      {errors.address_city && <p className="text-red-500 text-xs mt-1">{errors.address_city}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Bairro
                      </label>
                      <input
                        type="text"
                        value={formData.address.neighborhood}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          address: { ...prev.address, neighborhood: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        title="Bairro do endereço"
                        placeholder="Nome do bairro"
                        aria-label="Bairro"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Número
                      </label>
                      <input
                        type="text"
                        value={formData.address.number}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          address: { ...prev.address, number: e.target.value }
                        }))}
                        disabled={!isEditing}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        title="Número do endereço"
                        placeholder="123"
                        aria-label="Número"
                      />
                    </div>
                  </div>
                </div>

                {/* Histórico Médico */}
                <div className="border-t pt-6">
                  <h4 className="font-medium text-gray-900 mb-4">Histórico Médico</h4>
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alergias
                      </label>
                      <textarea
                        value={formData.medical_history.allergies}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          medical_history: { ...prev.medical_history, allergies: e.target.value }
                        }))}
                        disabled={!isEditing}
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        placeholder="Medicamentos, alimentos, materiais..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Medicamentos em Uso
                      </label>
                      <textarea
                        value={formData.medical_history.medications}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          medical_history: { ...prev.medical_history, medications: e.target.value }
                        }))}
                        disabled={!isEditing}
                        rows={3}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        placeholder="Liste os medicamentos atuais..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Observações Médicas
                      </label>
                      <textarea
                        value={formData.medical_history.observations}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          medical_history: { ...prev.medical_history, observations: e.target.value }
                        }))}
                        disabled={!isEditing}
                        rows={4}
                        className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                          !isEditing ? 'bg-gray-50' : 'border-gray-300'
                        }`}
                        placeholder="Observações gerais sobre o histórico médico..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </Tab.Panel>

          {/* Aba 2: Odontograma */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200">
              <Odontogram patientId={patient.id} />
            </div>
          </Tab.Panel>

          {/* Aba 3: Tratamentos */}
          <Tab.Panel>
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-6">Histórico de Tratamentos</h3>
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 text-lg">Histórico de Tratamentos</p>
                <p className="text-gray-400 text-sm mt-2">
                  Visualize todos os tratamentos realizados para este paciente
                </p>
              </div>
            </div>
          </Tab.Panel>

          {/* Aba 4: Contratos */}
          <Tab.Panel>
            <PatientContracts patientId={patient.id} />
          </Tab.Panel>

          {/* Aba 5: Financeiro */}
          <Tab.Panel>
            <PatientFinancial patientId={patient.id} />
          </Tab.Panel>

          {/* Aba 6: Agendamentos */}
          <Tab.Panel>
            <PatientAppointments patientId={patient.id} />
          </Tab.Panel>

          {/* Aba 7: Orçamentos */}
          <Tab.Panel>
            <PatientQuotes patientId={patient.id} />
          </Tab.Panel>

          {/* Aba 8: Vendas */}
          <Tab.Panel>
            <PatientSales patientId={patient.id} />
          </Tab.Panel>

          {/* Aba 9: Anexos */}
          <Tab.Panel>
            <PatientAttachments 
              patientId={patient.id} 
              patientName={`${patient.first_name} ${patient.last_name}`}
            />
          </Tab.Panel>
        </Tab.Panels>
      </Tab.Group>
    </div>
  );
}