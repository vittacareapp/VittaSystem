import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, User, Phone, Mail, Calendar, FileText, Camera, Activity, X, ExternalLink } from 'lucide-react';
import { Tab } from '@headlessui/react';
import { useNavigate } from 'react-router-dom';
import { FinancialService } from '../../services/financialService';
import { validateCPF, formatCPF, validateDocument, formatDocument } from '../../utils/validators';
import { CEPService } from '../../utils/cepService';
import { SecurityUtils } from '../../utils/securityUtils';
import Odontogram from './Odontogram';
import PatientAttachments from './PatientAttachments';

interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  rg?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  email?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  address?: any;
  medical_history?: any;
  allergies?: string;
  medications?: string;
  insurance_info?: any;
  status: string;
  created_at: string;
  updated_at: string;
}

export default function Patients() {
  const navigate = useNavigate();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [activeTab, setActiveTab] = useState(0); // 0: Dados Pessoais, 1: Histórico Médico, 2: Odontograma, 3: Anexos
  
  const [formData, setFormData] = useState({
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
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: 'SP',
      zip_code: ''
    },
    medical_history: {
      chronic_diseases: '',
      previous_surgeries: '',
      family_history: '',
      smoking: false,
      alcohol: false
    },
    allergies: '',
    medications: '',
    insurance_info: {
      has_insurance: false,
      insurance_name: '',
      policy_number: '',
      coverage_type: ''
    }
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadPatients();
  }, []);

  const loadPatients = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatients();
      setPatients(data);
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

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

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      const patientData = {
        ...formData,
        address: JSON.stringify(formData.address),
        medical_history: JSON.stringify(formData.medical_history),
        insurance_info: JSON.stringify(formData.insurance_info),
        status: 'active'
      };

      if (editingPatient) {
        await FinancialService.updatePatient(editingPatient.id, patientData);
      } else {
        await FinancialService.createPatient(patientData);
      }

      await loadPatients();
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar paciente:', error);
    }
  };

  const handleEdit = (patient: Patient) => {
    setEditingPatient(patient);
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
      medical_history: typeof patient.medical_history === 'string'
        ? JSON.parse(patient.medical_history || '{}')
        : patient.medical_history || {},
      allergies: patient.allergies || '',
      medications: patient.medications || '',
      insurance_info: typeof patient.insurance_info === 'string'
        ? JSON.parse(patient.insurance_info || '{}')
        : patient.insurance_info || {}
    });
    setActiveTab(0);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este paciente?')) {
      try {
        await FinancialService.deletePatient(id);
        await loadPatients();
      } catch (error) {
        console.error('Erro ao excluir paciente:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingPatient(null);
    setActiveTab(0);
    setFormData({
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
      address: {
        street: '',
        number: '',
        complement: '',
        neighborhood: '',
        city: '',
        state: 'SP',
        zip_code: ''
      },
      medical_history: {
        chronic_diseases: '',
        previous_surgeries: '',
        family_history: '',
        smoking: false,
        alcohol: false
      },
      allergies: '',
      medications: '',
      insurance_info: {
        has_insurance: false,
        insurance_name: '',
        policy_number: '',
        coverage_type: ''
      }
    });
    setErrors({});
  };

  const handleCEPSearch = async (cep: string) => {
    if (cep.length === 8) {
      try {
        const addressData = await CEPService.searchCEP(cep);
        if (addressData) {
          setFormData(prev => ({
            ...prev,
            address: {
              ...prev.address,
              street: addressData.street,
              neighborhood: addressData.neighborhood,
              city: addressData.city,
              state: addressData.state,
              zip_code: addressData.zip_code
            }
          }));
        }
      } catch (error) {
        console.error('Erro ao buscar CEP:', error);
      }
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

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.cpf.includes(searchTerm) ||
                         (patient.phone && patient.phone.includes(searchTerm));
    
    const matchesStatus = statusFilter === 'ALL' || patient.status === statusFilter;
    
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

  const tabs = [
    { name: 'Dados Pessoais', icon: User },
    { name: 'Histórico Médico', icon: FileText },
    { name: 'Odontograma', icon: Activity },
    { name: 'Anexos', icon: Camera }
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Pacientes</h2>
            <p className="text-gray-600">Gestão completa de pacientes e histórico clínico</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Paciente</span>
          </button>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, CPF ou telefone..."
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
            >
              <option value="ALL">Todos os Status</option>
              <option value="active">Ativo</option>
              <option value="inactive">Inativo</option>
              <option value="treatment">Em Tratamento</option>
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
            
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-5 w-5" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Pacientes</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredPatients.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Pacientes Ativos</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredPatients.filter(p => p.status === 'active').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Tratamento</h3>
          <p className="text-2xl font-bold text-blue-600">
            {filteredPatients.filter(p => p.status === 'treatment').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Novos (30 dias)</h3>
          <p className="text-2xl font-bold text-purple-600">
            {filteredPatients.filter(p => {
              const thirtyDaysAgo = new Date();
              thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
              return new Date(p.created_at) >= thirtyDaysAgo;
            }).length}
          </p>
        </div>
      </div>

      {/* Lista de pacientes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Paciente</th>
                <th className="text-left p-4 font-semibold text-gray-900">CPF</th>
                <th className="text-left p-4 font-semibold text-gray-900">Idade</th>
                <th className="text-left p-4 font-semibold text-gray-900">Contato</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Cadastro</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {patient.first_name} {patient.last_name}
                        </p>
                        {patient.gender && (
                          <p className="text-sm text-gray-600">
                            {patient.gender === 'M' ? 'Masculino' : 'Feminino'}
                          </p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="font-mono text-sm">{SecurityUtils.maskCPF(patient.cpf)}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">
                      {patient.birth_date ? `${calculateAge(patient.birth_date)} anos` : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="text-sm">
                      {patient.phone && (
                        <div className="flex items-center space-x-1">
                          <Phone className="h-3 w-3 text-gray-400" />
                          <span>{SecurityUtils.maskPhone(patient.phone)}</span>
                        </div>
                      )}
                      {patient.email && (
                        <div className="flex items-center space-x-1">
                          <Mail className="h-3 w-3 text-gray-400" />
                          <span>{SecurityUtils.maskEmail(patient.email)}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      patient.status === 'active' 
                        ? 'bg-green-100 text-green-800' 
                        : patient.status === 'treatment'
                          ? 'bg-blue-100 text-blue-800'
                          : 'bg-gray-100 text-gray-800'
                    }`}>
                      {patient.status === 'active' ? 'Ativo' : 
                       patient.status === 'treatment' ? 'Em Tratamento' : 'Inativo'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-600">
                      {new Date(patient.created_at).toLocaleDateString('pt-BR')}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => navigate(`/patients/${patient.id}`)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Ver Detalhes Completos"
                      >
                        <ExternalLink className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleEdit(patient)}
                        className="text-green-600 hover:text-green-800 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(patient.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal de cadastro/edição com abas */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">
                {editingPatient ? 'Editar Paciente' : 'Novo Paciente'}
              </h3>
              <button
                onClick={handleCloseModal}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <Tab.Group selectedIndex={activeTab} onChange={setActiveTab}>
              <Tab.List className="flex space-x-1 rounded-xl bg-blue-900/20 p-1 mb-6">
                {tabs.map((tab, index) => {
                  const Icon = tab.icon;
                  return (
                    <Tab
                      key={tab.name}
                      className={({ selected }) =>
                        `w-full rounded-lg py-2.5 text-sm font-medium leading-5 transition-all flex items-center justify-center space-x-2 ${
                          selected
                            ? 'bg-white shadow text-blue-700'
                            : 'text-blue-600 hover:bg-white/[0.12] hover:text-blue-800'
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
                  <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Nome *
                        </label>
                        <input
                          type="text"
                          value={formData.first_name}
                          onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.first_name ? 'border-red-500' : 'border-gray-300'
                          }`}
                          required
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
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.last_name ? 'border-red-500' : 'border-gray-300'
                          }`}
                          required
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
                          placeholder="Digite apenas números"
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.cpf ? 'border-red-500' : 'border-gray-300'
                          }`}
                          required
                        />
                        {formData.cpf && (
                          <p className="text-xs text-gray-500 mt-1">
                            Formatado: {formatCPF(formData.cpf)}
                          </p>
                        )}
                        {errors.cpf && <p className="text-red-500 text-xs mt-1">{errors.cpf}</p>}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          RG
                        </label>
                        <input
                          type="text"
                          value={formData.rg}
                          onChange={(e) => setFormData(prev => ({ ...prev, rg: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Data de Nascimento
                        </label>
                        <input
                          type="date"
                          value={formData.birth_date}
                          onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        />
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Gênero
                        </label>
                        <select
                          value={formData.gender}
                          onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value }))}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Selecione</option>
                          <option value="M">Masculino</option>
                          <option value="F">Feminino</option>
                          <option value="O">Outro</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Telefone
                        </label>
                        <input
                          type="text"
                          value={formData.phone}
                          onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                          placeholder="(11) 99999-9999"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors.email ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                      </div>
                    </div>

                    {/* Endereço */}
                    <div className="border-t pt-6">
                      <h4 className="font-medium text-gray-900 mb-4">Endereço</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            CEP
                          </label>
                          <input
                            type="text"
                            value={formData.address.zip_code}
                            onChange={(e) => {
                              const cep = e.target.value.replace(/\D/g, '');
                              setFormData(prev => ({
                                ...prev,
                                address: { ...prev.address, zip_code: cep }
                              }));
                              handleCEPSearch(cep);
                            }}
                            placeholder="00000-000"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Logradouro
                          </label>
                          <input
                            type="text"
                            value={formData.address.street}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              address: { ...prev.address, street: e.target.value }
                            }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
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
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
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
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Cidade
                          </label>
                          <input
                            type="text"
                            value={formData.address.city}
                            onChange={(e) => setFormData(prev => ({
                              ...prev,
                              address: { ...prev.address, city: e.target.value }
                            }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contato de emergência */}
                    <div className="border-t pt-6">
                      <h4 className="font-medium text-gray-900 mb-4">Contato de Emergência</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Nome do Contato
                          </label>
                          <input
                            type="text"
                            value={formData.emergency_contact}
                            onChange={(e) => setFormData(prev => ({ ...prev, emergency_contact: e.target.value }))}
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Telefone de Emergência
                          </label>
                          <input
                            type="text"
                            value={formData.emergency_phone}
                            onChange={(e) => setFormData(prev => ({ ...prev, emergency_phone: e.target.value }))}
                            placeholder="(11) 99999-9999"
                            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </form>
                </Tab.Panel>

                {/* Aba 2: Histórico Médico */}
                <Tab.Panel>
                  <div className="space-y-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Doenças Crônicas
                      </label>
                      <textarea
                        value={formData.medical_history.chronic_diseases}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          medical_history: { ...prev.medical_history, chronic_diseases: e.target.value }
                        }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Diabetes, hipertensão, etc."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cirurgias Anteriores
                      </label>
                      <textarea
                        value={formData.medical_history.previous_surgeries}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          medical_history: { ...prev.medical_history, previous_surgeries: e.target.value }
                        }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Descreva cirurgias realizadas..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Alergias
                      </label>
                      <textarea
                        value={formData.allergies}
                        onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Medicamentos, alimentos, materiais..."
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Medicamentos em Uso
                      </label>
                      <textarea
                        value={formData.medications}
                        onChange={(e) => setFormData(prev => ({ ...prev, medications: e.target.value }))}
                        rows={3}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Liste os medicamentos atuais..."
                      />
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="smoking"
                          checked={formData.medical_history.smoking}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            medical_history: { ...prev.medical_history, smoking: e.target.checked }
                          }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="smoking" className="text-sm text-gray-700">
                          Fumante
                        </label>
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id="alcohol"
                          checked={formData.medical_history.alcohol}
                          onChange={(e) => setFormData(prev => ({
                            ...prev,
                            medical_history: { ...prev.medical_history, alcohol: e.target.checked }
                          }))}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <label htmlFor="alcohol" className="text-sm text-gray-700">
                          Consome álcool regularmente
                        </label>
                      </div>
                    </div>
                  </div>
                </Tab.Panel>

                {/* Aba 3: Odontograma */}
                <Tab.Panel>
                  {editingPatient?.id ? (
                    <Odontogram patientId={editingPatient.id} />
                  ) : (
                    <div className="text-center py-12">
                      <Activity className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">Odontograma não disponível</p>
                      <p className="text-gray-400 text-sm mt-2">
                        Salve o paciente primeiro para acessar o odontograma
                      </p>
                    </div>
                  )}
                </Tab.Panel>

                {/* Aba 4: Anexos */}
                <Tab.Panel>
                  {editingPatient?.id ? (
                    <PatientAttachments 
                      patientId={editingPatient.id} 
                      patientName={`${editingPatient.first_name} ${editingPatient.last_name}`}
                    />
                  ) : (
                    <div className="text-center py-12">
                      <Camera className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                      <p className="text-gray-500 text-lg">Anexos não disponíveis</p>
                      <p className="text-gray-400 text-sm mt-2">
                        Salve o paciente primeiro para adicionar anexos
                      </p>
                    </div>
                  )}
                </Tab.Panel>
              </Tab.Panels>
            </Tab.Group>

            {/* Botões de ação (apenas para as abas que precisam salvar) */}
            {(activeTab === 0 || activeTab === 1) && (
              <div className="flex justify-end space-x-3 pt-6 border-t">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSubmit}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingPatient ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {filteredPatients.length === 0 && !loading && (
        <div className="text-center py-12">
          <User className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum paciente encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Paciente" para cadastrar o primeiro paciente'
            }
          </p>
        </div>
      )}
    </div>
  );
}