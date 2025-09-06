import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Edit, Trash2, User, Stethoscope, Calendar } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { validateCPF, formatCPF } from '../../utils/validators';

interface Professional {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  email: string;
  phone?: string;
  professional_type: 'dentist' | 'doctor' | 'radiologist' | 'physiotherapist' | 'speech_therapist' | 'massage_therapist';
  council_number: string;
  council_state: string;
  specialties: string[];
  work_schedule: any;
  commission_rate?: number;
  status: 'active' | 'inactive' | 'suspended';
  created_at: string;
  updated_at: string;
}

export default function ProfessionalManagement() {
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingProfessional, setEditingProfessional] = useState<Professional | null>(null);
  
  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    cpf: '',
    email: '',
    phone: '',
    professional_type: 'dentist' as Professional['professional_type'],
    council_number: '',
    council_state: 'SP',
    specialties: [] as string[],
    commission_rate: 10,
    work_schedule: {
      monday: { start: '08:00', end: '18:00', active: true },
      tuesday: { start: '08:00', end: '18:00', active: true },
      wednesday: { start: '08:00', end: '18:00', active: true },
      thursday: { start: '08:00', end: '18:00', active: true },
      friday: { start: '08:00', end: '18:00', active: true },
      saturday: { start: '08:00', end: '12:00', active: false },
      sunday: { start: '08:00', end: '12:00', active: false }
    }
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const professionalTypes = [
    { value: 'dentist', label: 'Dentista', council: 'CRO' },
    { value: 'doctor', label: 'Médico', council: 'CRM' },
    { value: 'radiologist', label: 'Radiologista', council: 'CRM' },
    { value: 'physiotherapist', label: 'Fisioterapeuta', council: 'CREFITO' },
    { value: 'speech_therapist', label: 'Fonoaudiólogo', council: 'CREFONO' },
    { value: 'massage_therapist', label: 'Massoterapeuta', council: 'CRMTC' }
  ];

  const specialtiesByType = {
    dentist: ['Ortodontia', 'Implantodontia', 'Endodontia', 'Periodontia', 'Prótese', 'Cirurgia Oral', 'Dentística', 'Odontopediatria'],
    doctor: ['Clínica Geral', 'Cardiologia', 'Dermatologia', 'Ginecologia', 'Pediatria', 'Ortopedia', 'Neurologia', 'Psiquiatria'],
    radiologist: ['Radiologia Geral', 'Tomografia', 'Ressonância', 'Ultrassom', 'Mamografia', 'Medicina Nuclear'],
    physiotherapist: ['Ortopédica', 'Neurológica', 'Respiratória', 'Esportiva', 'Pediátrica', 'Geriátrica'],
    speech_therapist: ['Linguagem', 'Voz', 'Motricidade Orofacial', 'Audiologia', 'Disfagia', 'Fluência'],
    massage_therapist: ['Relaxante', 'Terapêutica', 'Esportiva', 'Estética', 'Drenagem Linfática', 'Shiatsu']
  };

  const states = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  useEffect(() => {
    loadProfessionals();
  }, []);

  const loadProfessionals = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getProfessionals();
      setProfessionals(data);
    } catch (error) {
      console.error('Erro ao carregar profissionais:', error);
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

    if (!formData.email.trim()) {
      newErrors.email = 'Email é obrigatório';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'Email inválido';
    }

    if (!formData.council_number.trim()) {
      newErrors.council_number = 'Número do conselho é obrigatório';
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
      console.log('Iniciando salvamento do profissional:', formData);
      
      const professionalData = {
        ...formData,
        work_schedule: JSON.stringify(formData.work_schedule),
        specialties: JSON.stringify(formData.specialties),
        status: 'active'
      };

      console.log('Dados do profissional preparados:', professionalData);

      if (editingProfessional) {
        console.log('Atualizando profissional existente:', editingProfessional.id);
        await FinancialService.updateProfessional(editingProfessional.id, professionalData);
      } else {
        console.log('Criando novo profissional');
        await FinancialService.createProfessional(professionalData);
      }

      console.log('Profissional salvo, recarregando lista...');
      await loadProfessionals();
      handleCloseModal();
      console.log('Processo concluído com sucesso');
    } catch (error) {
      console.error('Erro ao salvar profissional:', error);
      setErrors({ general: 'Erro ao salvar profissional: ' + (error as Error).message });
    }
  };

  const handleEdit = (professional: Professional) => {
    console.log('✏️ handleEdit chamado para profissional:', professional);
    setEditingProfessional(professional);
    console.log('📊 setEditingProfessional executado');
    setFormData({
      first_name: professional.first_name,
      last_name: professional.last_name,
      cpf: professional.cpf,
      email: professional.email,
      phone: professional.phone || '',
      professional_type: professional.professional_type,
      council_number: professional.council_number,
      council_state: professional.council_state,
      specialties: professional.specialties || [],
      commission_rate: professional.commission_rate || 10,
      work_schedule: typeof professional.work_schedule === 'string' 
        ? JSON.parse(professional.work_schedule)
        : professional.work_schedule || {
            monday: { start: '08:00', end: '18:00', active: true },
            tuesday: { start: '08:00', end: '18:00', active: true },
            wednesday: { start: '08:00', end: '18:00', active: true },
            thursday: { start: '08:00', end: '18:00', active: true },
            friday: { start: '08:00', end: '18:00', active: true },
            saturday: { start: '08:00', end: '12:00', active: false },
            sunday: { start: '08:00', end: '12:00', active: false }
          }
    });
    console.log('📝 setFormData executado');
    setShowModal(true);
    console.log('🔓 setShowModal(true) executado - modal deve abrir');
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este profissional?')) {
      try {
        await FinancialService.deleteProfessional(id);
        await loadProfessionals();
      } catch (error) {
        console.error('Erro ao excluir profissional:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingProfessional(null);
    setFormData({
      first_name: '',
      last_name: '',
      cpf: '',
      email: '',
      phone: '',
      professional_type: 'dentist',
      council_number: '',
      council_state: 'SP',
      specialties: [],
      commission_rate: 10,
      work_schedule: {
        monday: { start: '08:00', end: '18:00', active: true },
        tuesday: { start: '08:00', end: '18:00', active: true },
        wednesday: { start: '08:00', end: '18:00', active: true },
        thursday: { start: '08:00', end: '18:00', active: true },
        friday: { start: '08:00', end: '18:00', active: true },
        saturday: { start: '08:00', end: '12:00', active: false },
        sunday: { start: '08:00', end: '12:00', active: false }
      }
    });
    setErrors({});
  };

  const updateSpecialty = (specialty: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      specialties: checked 
        ? [...prev.specialties, specialty]
        : prev.specialties.filter(s => s !== specialty)
    }));
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'dentist':
        return 'bg-blue-100 text-blue-800';
      case 'doctor':
        return 'bg-green-100 text-green-800';
      case 'radiologist':
        return 'bg-purple-100 text-purple-800';
      case 'physiotherapist':
        return 'bg-orange-100 text-orange-800';
      case 'speech_therapist':
        return 'bg-pink-100 text-pink-800';
      case 'massage_therapist':
        return 'bg-teal-100 text-teal-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredProfessionals = professionals.filter(professional => {
    const matchesSearch = professional.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         professional.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         professional.cpf.includes(searchTerm) ||
                         professional.council_number.includes(searchTerm);
    
    const matchesType = typeFilter === 'ALL' || professional.professional_type === typeFilter;
    
    return matchesSearch && matchesType;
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

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Cadastro de Profissionais</h2>
            <p className="text-gray-600">Gestão da equipe médica e especialistas</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Profissional</span>
          </button>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, CPF ou registro..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Filtrar por tipo de profissional"
              title="Filtrar por tipo de profissional"
            >
              <option value="ALL">Todas as Especialidades</option>
              {professionalTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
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
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Profissionais</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredProfessionals.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Profissionais Ativos</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredProfessionals.filter(p => p.status === 'active').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Dentistas</h3>
          <p className="text-2xl font-bold text-blue-600">
            {filteredProfessionals.filter(p => p.professional_type === 'dentist').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Médicos</h3>
          <p className="text-2xl font-bold text-purple-600">
            {filteredProfessionals.filter(p => p.professional_type === 'doctor').length}
          </p>
        </div>
      </div>

      {/* Lista de profissionais */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Profissional</th>
                <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                <th className="text-left p-4 font-semibold text-gray-900">Registro</th>
                <th className="text-left p-4 font-semibold text-gray-900">Especialidades</th>
                <th className="text-left p-4 font-semibold text-gray-900">Comissão</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProfessionals.map((professional) => (
                <tr key={professional.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {professional.first_name} {professional.last_name}
                        </p>
                        <p className="text-sm text-gray-600">{professional.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(professional.professional_type)}`}>
                      {professionalTypes.find(t => t.value === professional.professional_type)?.label}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">
                        {professionalTypes.find(t => t.value === professional.professional_type)?.council} {professional.council_number}
                      </p>
                      <p className="text-gray-600">{professional.council_state}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-wrap gap-1">
                      {professional.specialties?.slice(0, 2).map((specialty, index) => (
                        <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          {specialty}
                        </span>
                      ))}
                      {professional.specialties?.length > 2 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                          +{professional.specialties.length - 2}
                        </span>
                      )}

                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">
                      {professional.commission_rate ? `${professional.commission_rate}%` : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(professional.status)}`}>
                      {professional.status === 'active' ? 'Ativo' : 
                       professional.status === 'inactive' ? 'Inativo' : 'Suspenso'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {
                          console.log('📅 Navegando para agenda do profissional:', professional.id);
                          // TODO: Implementar navegação para agenda específica do profissional
                          window.location.href = `/professional-schedule?id=${professional.id}`;
                        }}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Ver Agenda do Profissional"
                        aria-label="Abrir agenda do profissional"
                      >
                        <Calendar className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('✏️ Clique botão Editar - Professional:', professional.id);
                          handleEdit(professional);
                        }}
                        className="text-green-600 hover:text-green-800 p-1"
                        title="Editar Profissional"
                        aria-label="Editar dados do profissional"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(professional.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Excluir Profissional"
                        aria-label="Excluir profissional do sistema"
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

      {/* Modal de cadastro/edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingProfessional ? 'Editar Profissional' : 'Novo Profissional'}
            </h3>
            
            {/* Debug Info */}
            {process.env.NODE_ENV === 'development' && (
              <div className="mb-4 p-2 bg-yellow-100 border border-yellow-300 rounded text-xs">
                <p>Debug: showModal={String(showModal)}, editingProfessional={editingProfessional?.id || 'null'}</p>
                <p>FormData: {JSON.stringify(formData).substring(0, 100)}...</p>
              </div>
            )}
            
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Dados pessoais */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Dados Pessoais</h4>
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
                      aria-label="Nome do profissional"
                      placeholder="Digite o nome"
                      title="Nome do profissional"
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
                      title="Sobrenome do profissional"
                      placeholder="Digite o sobrenome"
                      aria-label="Sobrenome do profissional"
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
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.email ? 'border-red-500' : 'border-gray-300'
                      }`}
                      title="Email do profissional"
                      placeholder="Digite o email"
                      aria-label="Email do profissional"
                      required
                    />
                    {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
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
                </div>
              </div>

              {/* Dados profissionais */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Dados Profissionais</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo de Profissional *
                    </label>
                    <select
                      value={formData.professional_type}
                      onChange={(e) => setFormData(prev => ({ 
                        ...prev, 
                        professional_type: e.target.value as any,
                        specialties: [] // Reset especialidades ao mudar tipo
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      title="Selecione o tipo de profissional"
                      aria-label="Tipo de profissional"
                      required
                    >
                      {professionalTypes.map(type => (
                        <option key={type.value} value={type.value}>
                          {type.label}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Número do Registro *
                    </label>
                    <input
                      type="text"
                      value={formData.council_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, council_number: e.target.value }))}
                      placeholder="Ex: 12345"
                      className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                        errors.council_number ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    />
                    {errors.council_number && <p className="text-red-500 text-xs mt-1">{errors.council_number}</p>}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estado do Registro *
                    </label>
                    <select
                      value={formData.council_state}
                      onChange={(e) => setFormData(prev => ({ ...prev, council_state: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      title="Selecione o estado do registro profissional"
                      aria-label="Estado do registro profissional"
                      required
                    >
                      {states.map(state => (
                        <option key={state} value={state}>{state}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Taxa de Comissão (%)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      min="0"
                      max="100"
                      value={formData.commission_rate}
                      onChange={(e) => setFormData(prev => ({ ...prev, commission_rate: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      title="Taxa de comissão em porcentagem"
                      placeholder="0.0"
                      aria-label="Taxa de comissão"
                    />
                  </div>
                </div>
              </div>

              {/* Especialidades */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Especialidades</h4>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {specialtiesByType[formData.professional_type]?.map(specialty => (
                    <label key={specialty} className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={formData.specialties.includes(specialty)}
                        onChange={(e) => updateSpecialty(specialty, e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">{specialty}</span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Horário de trabalho */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Horário de Trabalho</h4>
                <div className="space-y-3">
                  {Object.entries(formData.work_schedule).map(([day, hours]: [string, any]) => {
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
                      <div key={day} className="flex items-center space-x-4 p-3 border border-gray-200 rounded-lg">
                        <div className="w-32">
                          <label className="flex items-center space-x-2">
                            <input
                              type="checkbox"
                              checked={hours.active}
                              onChange={(e) => setFormData(prev => ({
                                ...prev,
                                work_schedule: {
                                  ...prev.work_schedule,
                                  [day]: { ...hours, active: e.target.checked }
                                }
                              }))}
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
                              onChange={(e) => setFormData(prev => ({
                                ...prev,
                                work_schedule: {
                                  ...prev.work_schedule,
                                  [day]: { ...hours, start: e.target.value }
                                }
                              }))}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              title={`Horário de início - ${day}`}
                              aria-label={`Horário de início para ${day}`}
                            />
                            <span className="text-gray-500">às</span>
                            <input
                              type="time"
                              value={hours.end}
                              onChange={(e) => setFormData(prev => ({
                                ...prev,
                                work_schedule: {
                                  ...prev.work_schedule,
                                  [day]: { ...hours, end: e.target.value }
                                }
                              }))}
                              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                              title={`Horário de término - ${day}`}
                              aria-label={`Horário de término para ${day}`}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="flex justify-end space-x-3 pt-4">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingProfessional ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {filteredProfessionals.length === 0 && !loading && (
        <div className="text-center py-12">
          <Stethoscope className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum profissional encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || typeFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Profissional" para cadastrar o primeiro profissional'
            }
          </p>
        </div>
      )}
    </div>
  );
}