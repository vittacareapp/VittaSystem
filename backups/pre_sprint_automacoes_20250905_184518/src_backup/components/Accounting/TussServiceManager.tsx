import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, FileText, Download, Upload, Eye, Edit, 
  Trash2, Tag, Clock, DollarSign, Users, Activity, Stethoscope,
  Brain, Heart, Zap, Microscope, Camera, Building2
} from 'lucide-react';
import type { TussService, TussImportTemplate, EnterpriseChartOfAccounts } from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface TussServiceManagerProps {
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
}

export default function TussServiceManager({ accounts, resultCenters }: TussServiceManagerProps) {
  const [services, setServices] = useState<TussService[]>([]);
  const [importTemplates, setImportTemplates] = useState<TussImportTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [complexityFilter, setComplexityFilter] = useState('ALL');
  const [procedureTypeFilter, setProcedureTypeFilter] = useState('ALL');
  const [showImportModal, setShowImportModal] = useState(false);
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());

  // Mock TUSS services - Expandido para múltiplas especialidades
  const mockTussServices: TussService[] = [
    // ODONTOLOGIA
    {
      id: 'tuss-1',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '31102030',
      name: 'Consulta odontológica inicial',
      description: 'Primeira consulta para avaliação e diagnóstico',
      category: 'Consultas',
      subcategory: 'Consulta inicial',
      specialty: 'ODONTOLOGIA',
      procedure_type: 'CONSULTA',
      complexity_level: 'BAIXA',
      reference_price: 80.00,
      clinic_price: 120.00,
      duration_minutes: 60,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-ortodontia',
      chart_account_mapping: 'receita-consultas-odonto',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'tuss-2',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '31401010',
      name: 'Instalação de aparelho ortodôntico fixo',
      description: 'Procedimento de instalação de aparelho ortodôntico fixo metálico',
      category: 'Ortodontia',
      subcategory: 'Aparelhos fixos',
      specialty: 'ODONTOLOGIA',
      procedure_type: 'PROCEDIMENTO',
      complexity_level: 'ALTA',
      reference_price: 1200.00,
      clinic_price: 1800.00,
      duration_minutes: 120,
      requires_authorization: true,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-ortodontia',
      chart_account_mapping: 'receita-ortodontia',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'tuss-3',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '31601010',
      name: 'Implante dentário osteointegrado',
      description: 'Instalação de implante dentário com material de titânio',
      category: 'Implantodontia',
      subcategory: 'Implantes unitários',
      specialty: 'ODONTOLOGIA',
      procedure_type: 'CIRURGIA',
      complexity_level: 'MUITO_ALTA',
      reference_price: 2500.00,
      clinic_price: 3500.00,
      duration_minutes: 180,
      requires_authorization: true,
      requires_anesthesia: true,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-implantodontia',
      chart_account_mapping: 'receita-implantes',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },

    // MEDICINA
    {
      id: 'tuss-4',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '10101012',
      name: 'Consulta médica em consultório',
      description: 'Consulta médica de rotina em ambiente ambulatorial',
      category: 'Consultas',
      subcategory: 'Consulta médica',
      specialty: 'MEDICINA',
      procedure_type: 'CONSULTA',
      complexity_level: 'BAIXA',
      reference_price: 120.00,
      clinic_price: 180.00,
      duration_minutes: 30,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-medicina',
      chart_account_mapping: 'receita-medicina',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'tuss-5',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '20104049',
      name: 'Eletrocardiograma',
      description: 'Exame de eletrocardiograma com 12 derivações',
      category: 'Exames cardiológicos',
      subcategory: 'Eletrocardiografia',
      specialty: 'MEDICINA',
      procedure_type: 'EXAME',
      complexity_level: 'BAIXA',
      reference_price: 45.00,
      clinic_price: 80.00,
      duration_minutes: 15,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-medicina',
      chart_account_mapping: 'receita-exames',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },

    // FISIOTERAPIA
    {
      id: 'tuss-6',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '50101010',
      name: 'Avaliação fisioterapêutica',
      description: 'Avaliação inicial completa do paciente fisioterapêutico',
      category: 'Avaliações',
      subcategory: 'Avaliação inicial',
      specialty: 'FISIOTERAPIA',
      procedure_type: 'CONSULTA',
      complexity_level: 'MEDIA',
      reference_price: 90.00,
      clinic_price: 140.00,
      duration_minutes: 60,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-fisioterapia',
      chart_account_mapping: 'receita-fisioterapia',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'tuss-7',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '50102010',
      name: 'Sessão de fisioterapia motora',
      description: 'Sessão individual de fisioterapia motora e funcional',
      category: 'Fisioterapia motora',
      subcategory: 'Sessão individual',
      specialty: 'FISIOTERAPIA',
      procedure_type: 'TERAPIA',
      complexity_level: 'MEDIA',
      reference_price: 60.00,
      clinic_price: 95.00,
      duration_minutes: 45,
      frequency_limit: 20,
      requires_authorization: true,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-fisioterapia',
      chart_account_mapping: 'receita-fisioterapia',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },

    // FONOAUDIOLOGIA
    {
      id: 'tuss-8',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '60101010',
      name: 'Avaliação fonoaudiológica',
      description: 'Avaliação completa das habilidades fonoaudiológicas',
      category: 'Avaliações',
      subcategory: 'Avaliação inicial',
      specialty: 'FONOAUDIOLOGIA',
      procedure_type: 'CONSULTA',
      complexity_level: 'MEDIA',
      reference_price: 100.00,
      clinic_price: 150.00,
      duration_minutes: 60,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-fonoaudiologia',
      chart_account_mapping: 'receita-fonoaudiologia',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },

    // RADIOLOGIA
    {
      id: 'tuss-9',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '40301010',
      name: 'Radiografia panorâmica',
      description: 'Radiografia panorâmica dos maxilares',
      category: 'Radiologia odontológica',
      subcategory: 'Radiografias extra-orais',
      specialty: 'RADIOLOGIA',
      procedure_type: 'EXAME',
      complexity_level: 'BAIXA',
      reference_price: 80.00,
      clinic_price: 120.00,
      duration_minutes: 15,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-radiologia',
      chart_account_mapping: 'receita-exames',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'tuss-10',
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: '40401050',
      name: 'Tomografia computadorizada de face',
      description: 'Tomografia computadorizada de face e seios da face',
      category: 'Tomografia',
      subcategory: 'Tomografia de face',
      specialty: 'RADIOLOGIA',
      procedure_type: 'EXAME',
      complexity_level: 'ALTA',
      reference_price: 350.00,
      clinic_price: 500.00,
      duration_minutes: 30,
      requires_authorization: true,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: 'rc-radiologia',
      chart_account_mapping: 'receita-exames',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  const mockImportTemplates: TussImportTemplate[] = [
    {
      id: 'it-1',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Odontologia Completo',
      specialty: 'ODONTOLOGIA',
      total_services: 1250,
      imported_services: 1250,
      status: 'CONCLUIDO',
      import_date: '2024-01-01',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'it-2',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Medicina Geral',
      specialty: 'MEDICINA',
      total_services: 2800,
      imported_services: 1400,
      status: 'PROCESSANDO',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'it-3',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Fisioterapia',
      specialty: 'FISIOTERAPIA',
      total_services: 450,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setServices(mockTussServices);
      setImportTemplates(mockImportTemplates);
      setLoading(false);
    }, 800);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getSpecialtyIcon = (specialty: string) => {
    switch (specialty) {
      case 'ODONTOLOGIA':
        return <Stethoscope className="h-5 w-5 text-blue-600" />;
      case 'MEDICINA':
        return <Heart className="h-5 w-5 text-red-600" />;
      case 'FISIOTERAPIA':
        return <Activity className="h-5 w-5 text-green-600" />;
      case 'FONOAUDIOLOGIA':
        return <Users className="h-5 w-5 text-purple-600" />;
      case 'PSICOLOGIA':
        return <Brain className="h-5 w-5 text-indigo-600" />;
      case 'RADIOLOGIA':
        return <Camera className="h-5 w-5 text-orange-600" />;
      case 'LABORATORIO':
        return <Microscope className="h-5 w-5 text-yellow-600" />;
      default:
        return <Building2 className="h-5 w-5 text-gray-600" />;
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'BAIXA':
        return 'bg-green-100 text-green-800';
      case 'MEDIA':
        return 'bg-blue-100 text-blue-800';
      case 'ALTA':
        return 'bg-orange-100 text-orange-800';
      case 'MUITO_ALTA':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getProcedureTypeIcon = (type: string) => {
    switch (type) {
      case 'CONSULTA':
        return <Users className="h-4 w-4" />;
      case 'PROCEDIMENTO':
        return <Activity className="h-4 w-4" />;
      case 'EXAME':
        return <Eye className="h-4 w-4" />;
      case 'CIRURGIA':
        return <Zap className="h-4 w-4" />;
      case 'TERAPIA':
        return <Heart className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getImportStatusBadge = (status: string) => {
    const styles = {
      PENDENTE: 'bg-yellow-100 text-yellow-800',
      PROCESSANDO: 'bg-blue-100 text-blue-800',
      CONCLUIDO: 'bg-green-100 text-green-800',
      ERRO: 'bg-red-100 text-red-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          service.tuss_code.includes(searchTerm) ||
                          service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = specialtyFilter === 'ALL' || service.specialty === specialtyFilter;
    const matchesComplexity = complexityFilter === 'ALL' || service.complexity_level === complexityFilter;
    const matchesProcedureType = procedureTypeFilter === 'ALL' || service.procedure_type === procedureTypeFilter;
    
    return matchesSearch && matchesSpecialty && matchesComplexity && matchesProcedureType;
  });

  const toggleServiceSelection = (serviceId: string) => {
    const newSelected = new Set(selectedServices);
    if (newSelected.has(serviceId)) {
      newSelected.delete(serviceId);
    } else {
      newSelected.add(serviceId);
    }
    setSelectedServices(newSelected);
  };

  const selectAllFiltered = () => {
    setSelectedServices(new Set(filteredServices.map(s => s.id)));
  };

  const clearSelection = () => {
    setSelectedServices(new Set());
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Catálogo TUSS Completo</h2>
            <p className="text-gray-600 mt-1">
              Gestão completa de serviços multidisciplinares com classificação automática
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowImportModal(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Upload className="h-4 w-4" />
              <span>Importar TUSS</span>
            </button>
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Plus className="h-4 w-4" />
              <span>Novo Serviço</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, código TUSS ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={specialtyFilter}
            onChange={(e) => setSpecialtyFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Especialidades</option>
            <option value="ODONTOLOGIA">Odontologia</option>
            <option value="MEDICINA">Medicina</option>
            <option value="FISIOTERAPIA">Fisioterapia</option>
            <option value="FONOAUDIOLOGIA">Fonoaudiologia</option>
            <option value="PSICOLOGIA">Psicologia</option>
            <option value="RADIOLOGIA">Radiologia</option>
            <option value="LABORATORIO">Laboratório</option>
          </select>
          
          <select
            value={complexityFilter}
            onChange={(e) => setComplexityFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Complexidades</option>
            <option value="BAIXA">Baixa</option>
            <option value="MEDIA">Média</option>
            <option value="ALTA">Alta</option>
            <option value="MUITO_ALTA">Muito Alta</option>
          </select>
          
          <select
            value={procedureTypeFilter}
            onChange={(e) => setProcedureTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todos os Tipos</option>
            <option value="CONSULTA">Consulta</option>
            <option value="PROCEDIMENTO">Procedimento</option>
            <option value="EXAME">Exame</option>
            <option value="CIRURGIA">Cirurgia</option>
            <option value="TERAPIA">Terapia</option>
            <option value="DIAGNOSTICO">Diagnóstico</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total de Serviços</h3>
            <FileText className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{services.length}</p>
          <p className="text-sm text-gray-500">Multidisciplinares</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Especialidades</h3>
            <Building2 className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {new Set(services.map(s => s.specialty)).size}
          </p>
          <p className="text-sm text-gray-500">Ativas</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Preço Médio</h3>
            <DollarSign className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {formatCurrency(services.reduce((sum, s) => sum + (s.clinic_price || 0), 0) / services.length)}
          </p>
          <p className="text-sm text-gray-500">Por procedimento</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Mapeamento Auto</h3>
            <Tag className="h-5 w-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {services.filter(s => s.result_center_mapping && s.chart_account_mapping).length}
          </p>
          <p className="text-sm text-gray-500">Configurados</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Selecionados</h3>
            <Users className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{selectedServices.size}</p>
          <p className="text-sm text-gray-500">Para ação em lote</p>
        </div>
      </div>

      {/* Bulk Actions */}
      {selectedServices.size > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-sm font-medium text-blue-800">
                {selectedServices.size} serviços selecionados
              </span>
              <button
                onClick={clearSelection}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
              >
                Limpar seleção
              </button>
            </div>
            <div className="flex space-x-3">
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Configurar Mapeamento
              </button>
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Ativar/Desativar
              </button>
              <button className="bg-orange-600 hover:bg-orange-700 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                Atualizar Preços
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Services Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Serviços TUSS</h3>
            <div className="flex items-center space-x-3">
              <button
                onClick={selectAllFiltered}
                className="text-blue-600 hover:text-blue-800 text-sm underline"
              >
                Selecionar todos visíveis
              </button>
              <span className="text-sm text-gray-500">
                {filteredServices.length} de {services.length} serviços
              </span>
            </div>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <input
                    type="checkbox"
                    checked={filteredServices.length > 0 && filteredServices.every(s => selectedServices.has(s.id))}
                    onChange={(e) => {
                      if (e.target.checked) {
                        selectAllFiltered();
                      } else {
                        clearSelection();
                      }
                    }}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Código / Serviço
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Especialidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo / Complexidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Preços
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Mapeamento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredServices.map((service) => {
                const resultCenter = resultCenters.find(rc => rc.id === service.result_center_mapping);
                const chartAccount = accounts.find(acc => acc.id === service.chart_account_mapping);
                
                return (
                  <tr key={service.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <input
                        type="checkbox"
                        checked={selectedServices.has(service.id)}
                        onChange={() => toggleServiceSelection(service.id)}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-medium text-blue-600">
                            {service.tuss_code}
                          </span>
                          {service.is_official && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                              Oficial
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 mt-1">{service.name}</p>
                        <p className="text-sm text-gray-500 mt-1">{service.description}</p>
                        {service.duration_minutes && (
                          <div className="flex items-center space-x-1 mt-2">
                            <Clock className="h-3 w-3 text-gray-400" />
                            <span className="text-xs text-gray-500">{service.duration_minutes} min</span>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2">
                        {getSpecialtyIcon(service.specialty)}
                        <span className="text-sm text-gray-900">{service.specialty}</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">{service.category}</p>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center space-x-2 mb-2">
                        {getProcedureTypeIcon(service.procedure_type)}
                        <span className="text-sm text-gray-900">{service.procedure_type}</span>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(service.complexity_level)}`}>
                        {service.complexity_level}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-right">
                        <p className="text-sm font-semibold text-gray-900">
                          {formatCurrency(service.clinic_price || 0)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Ref: {formatCurrency(service.reference_price || 0)}
                        </p>
                        {service.clinic_price && service.reference_price && (
                          <p className="text-xs text-green-600">
                            +{(((service.clinic_price - service.reference_price) / service.reference_price) * 100).toFixed(0)}%
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm">
                        {resultCenter && (
                          <div className="flex items-center space-x-1 mb-1">
                            <Tag className="h-3 w-3 text-purple-600" />
                            <span className="text-purple-600">{resultCenter.name}</span>
                          </div>
                        )}
                        {chartAccount && (
                          <div className="flex items-center space-x-1">
                            <DollarSign className="h-3 w-3 text-green-600" />
                            <span className="text-green-600 text-xs">{chartAccount.code}</span>
                          </div>
                        )}
                        {(!resultCenter || !chartAccount) && (
                          <span className="text-xs text-orange-600">Não mapeado</span>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex space-x-2">
                        <button className="text-blue-600 hover:text-blue-800 transition-colors">
                          <Eye className="h-4 w-4" />
                        </button>
                        <button className="text-green-600 hover:text-green-800 transition-colors">
                          <Edit className="h-4 w-4" />
                        </button>
                        <button className="text-red-600 hover:text-red-800 transition-colors">
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Import Templates Summary */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Templates de Importação</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {importTemplates.map((template) => (
            <div key={template.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">{template.name}</h4>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${getImportStatusBadge(template.status)}`}>
                  {template.status}
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Especialidade:</span>
                  <span className="font-medium text-gray-900">{template.specialty}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Progresso:</span>
                  <span className="font-medium text-gray-900">
                    {template.imported_services} / {template.total_services}
                  </span>
                </div>
                
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${(template.imported_services / template.total_services) * 100}%` }}
                  ></div>
                </div>
                
                {template.import_date && (
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Importado em:</span>
                    <span className="font-medium text-gray-900">
                      {new Date(template.import_date).toLocaleDateString('pt-BR')}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
