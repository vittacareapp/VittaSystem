import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, BookOpen, Tag, DollarSign, Edit, X, CheckCircle } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { tussCbhpmData, importTUSSData, validateProfessionalService } from '../../data/tussCbhpmData';

interface Service {
  id: string;
  tenant_id?: string;
  tuss_code?: string;
  cbhpm_code?: string;
  sus_code?: string;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  duration_minutes?: number;
  complexity_level?: string;
  requires_authorization: boolean;
  reference_price?: number;
  clinic_price?: number;
  active: boolean;
  is_official: boolean;
}

export default function ServicesCatalog() {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [formData, setFormData] = useState({
    tuss_code: '',
    cbhpm_code: '',
    sus_code: '',
    name: '',
    description: '',
    category: 'odontologia',
    subcategory: '',
    duration_minutes: 30,
    complexity_level: 'low',
    requires_authorization: false,
    reference_price: 0,
    clinic_price: 0,
    specialty_category: 'odontologia'
  });
  const [importLoading, setImportLoading] = useState(false);

  useEffect(() => {
    loadServices();
  }, []);

  const loadServices = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getServicesCatalog();
      setServices(data);
    } catch (error) {
      console.error('Erro ao carregar catálogo de serviços:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (service: Service) => {
    setEditingService(service);
    setFormData({
      tuss_code: service.tuss_code || '',
      cbhpm_code: service.cbhpm_code || '',
      sus_code: service.sus_code || '',
      name: service.name,
      description: service.description || '',
      category: service.category,
      subcategory: service.subcategory || '',
      duration_minutes: service.duration_minutes || 30,
      complexity_level: service.complexity_level || 'low',
      requires_authorization: service.requires_authorization,
      reference_price: service.reference_price || 0,
      clinic_price: service.clinic_price || 0,
      specialty_category: 'odontologia'
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const serviceData = {
        ...formData,
        is_official: false,
        active: true
      };

      if (editingService) {
        await FinancialService.updateService(editingService.id, serviceData);
      } else {
        await FinancialService.createService(serviceData);
      }

      await loadServices();
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar serviço:', error);
    }
  };

  const handleImportTUSS = async () => {
    try {
      setImportLoading(true);
      
      // Importar dados TUSS/CBHPM completos
      const importedServices = await FinancialService.importTUSSData();
      
      await loadServices();
      alert(`${importedServices.length} serviços TUSS/CBHPM importados com sucesso!`);
    } catch (error) {
      console.error('Erro ao importar TUSS/CBHPM:', error);
      alert('Erro ao importar dados TUSS/CBHPM');
    } finally {
      setImportLoading(false);
    }
  };

  const handleNewService = () => {
    setEditingService(null);
    setFormData({
      tuss_code: '',
      cbhpm_code: '',
      sus_code: '',
      name: '',
      description: '',
      category: 'odontologia',
      subcategory: '',
      duration_minutes: 30,
      complexity_level: 'low',
      requires_authorization: false,
      reference_price: 0,
      clinic_price: 0,
      specialty_category: 'odontologia'
    });
    setShowModal(true);
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingService(null);
    setFormData({
      tuss_code: '',
      cbhpm_code: '',
      sus_code: '',
      name: '',
      description: '',
      category: 'odontologia',
      subcategory: '',
      duration_minutes: 30,
      complexity_level: 'low',
      requires_authorization: false,
      reference_price: 0,
      clinic_price: 0,
      specialty_category: 'odontologia'
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'odontologia':
        return 'bg-blue-100 text-blue-800';
      case 'medicina':
        return 'bg-green-100 text-green-800';
      case 'fisioterapia':
        return 'bg-purple-100 text-purple-800';
      case 'radiologia':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryText = (category: string) => {
    switch (category) {
      case 'odontologia': return 'Odontologia';
      case 'medicina': return 'Medicina';
      case 'fisioterapia': return 'Fisioterapia';
      case 'radiologia': return 'Radiologia';
      default: return category;
    }
  };

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'low':
        return 'bg-green-100 text-green-800';
      case 'medium':
        return 'bg-yellow-100 text-yellow-800';
      case 'high':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityText = (level: string) => {
    switch (level) {
      case 'low': return 'Baixa';
      case 'medium': return 'Média';
      case 'high': return 'Alta';
      default: return level;
    }
  };

  const filteredServices = services.filter(service => {
    const matchesSearch = service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         service.tuss_code?.includes(searchTerm) ||
                         service.cbhpm_code?.includes(searchTerm) ||
                         service.description?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'ALL' || service.category === categoryFilter;
    
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(services.map(s => s.category))];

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
            <h2 className="text-3xl font-bold text-gray-900">Catálogo de Serviços</h2>
            <p className="text-gray-600">Tabela TUSS/CBHPM e serviços personalizados</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={handleImportTUSS}
              disabled={importLoading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              {importLoading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Download className="h-5 w-5" />
              )}
              <span>{importLoading ? 'Importando...' : 'Importar TUSS'}</span>
            </button>
            <button 
              onClick={handleNewService}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Novo Serviço</span>
            </button>
          </div>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, código TUSS/CBHPM ou descrição..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todas as Categorias</option>
              {categories.map(category => (
                <option key={category} value={category}>
                  {getCategoryText(category)}
                </option>
              ))}
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Serviços</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredServices.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Códigos TUSS</h3>
          <p className="text-2xl font-bold text-blue-600">
            {filteredServices.filter(s => s.tuss_code).length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Serviços Personalizados</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredServices.filter(s => !s.is_official).length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Ticket Médio</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(
              filteredServices.reduce((acc, s) => acc + (s.clinic_price || 0), 0) / 
              (filteredServices.filter(s => s.clinic_price).length || 1)
            )}
          </p>
        </div>
      </div>

      {/* Tabela de serviços */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Código</th>
                <th className="text-left p-4 font-semibold text-gray-900">Serviço</th>
                <th className="text-left p-4 font-semibold text-gray-900">Categoria</th>
                <th className="text-left p-4 font-semibold text-gray-900">Duração</th>
                <th className="text-left p-4 font-semibold text-gray-900">Complexidade</th>
                <th className="text-left p-4 font-semibold text-gray-900">Especialidade</th>
                <th className="text-left p-4 font-semibold text-gray-900">Preço Referência</th>
                <th className="text-left p-4 font-semibold text-gray-900">Preço Clínica</th>
                <th className="text-left p-4 font-semibold text-gray-900">Autorização</th>
                <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredServices.map((service) => (
                <tr key={service.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="space-y-1">
                      {service.tuss_code && (
                        <div className="font-mono text-sm font-medium text-blue-600">
                          TUSS: {service.tuss_code}
                        </div>
                      )}
                      {service.cbhpm_code && (
                        <div className="font-mono text-sm text-gray-600">
                          CBHPM: {service.cbhpm_code}
                        </div>
                      )}
                      {service.sus_code && (
                        <div className="font-mono text-sm text-gray-600">
                          SUS: {service.sus_code}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">{service.name}</p>
                      {service.description && (
                        <p className="text-sm text-gray-600 mt-1">{service.description}</p>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="space-y-1">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(service.category)}`}>
                        {getCategoryText(service.category)}
                      </span>
                      {service.subcategory && (
                        <p className="text-xs text-gray-600">{service.subcategory}</p>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-600">
                      {service.duration_minutes ? `${service.duration_minutes} min` : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4">
                    {service.complexity_level && (
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(service.complexity_level)}`}>
                        {getComplexityText(service.complexity_level)}
                      </span>
                    )}
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      service.specialty_category === 'odontologia' ? 'bg-blue-100 text-blue-800' :
                      service.specialty_category === 'medicina' ? 'bg-green-100 text-green-800' :
                      service.specialty_category === 'radiologia' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {service.specialty_category === 'odontologia' ? 'Odontologia' :
                       service.specialty_category === 'medicina' ? 'Medicina' :
                       service.specialty_category === 'radiologia' ? 'Radiologia' :
                       'Geral'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-600">
                      {service.reference_price ? formatCurrency(service.reference_price) : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900">
                      {service.clinic_price ? formatCurrency(service.clinic_price) : 'N/A'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      service.requires_authorization 
                        ? 'bg-yellow-100 text-yellow-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {service.requires_authorization ? 'Requer' : 'Não requer'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      service.is_official 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-purple-100 text-purple-800'
                    }`}>
                      {service.is_official ? 'Oficial' : 'Personalizado'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEdit(service)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                      >
                        Editar
                      </button>
                      <button className="text-green-600 hover:text-green-800 p-1">
                        Duplicar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredServices.length === 0 && !loading && (
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum serviço encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || categoryFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Importar TUSS" para carregar a tabela oficial ou "Novo Serviço" para criar um personalizado'
            }
          </p>
        </div>
      )}

      {/* Modal de cadastro/edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingService ? 'Editar Serviço' : 'Novo Serviço'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Serviço *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria *
                  </label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="Consultas">Consultas</option>
                    <option value="Exames">Exames</option>
                    <option value="Procedimentos">Procedimentos</option>
                    <option value="Dentística">Dentística</option>
                    <option value="Endodontia">Endodontia</option>
                    <option value="Ortodontia">Ortodontia</option>
                    <option value="Cirurgia">Cirurgia</option>
                    <option value="Periodontia">Periodontia</option>
                    <option value="Prótese">Prótese</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Especialidade *
                  </label>
                  <select
                    value={formData.specialty_category}
                    onChange={(e) => setFormData(prev => ({ ...prev, specialty_category: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="odontologia">Odontologia</option>
                    <option value="medicina">Medicina</option>
                    <option value="radiologia">Radiologia</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código TUSS
                  </label>
                  <input
                    type="text"
                    value={formData.tuss_code}
                    onChange={(e) => setFormData(prev => ({ ...prev, tuss_code: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código CBHPM
                  </label>
                  <input
                    type="text"
                    value={formData.cbhpm_code}
                    onChange={(e) => setFormData(prev => ({ ...prev, cbhpm_code: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Duração (minutos)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={formData.duration_minutes}
                    onChange={(e) => setFormData(prev => ({ ...prev, duration_minutes: parseInt(e.target.value) || 30 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Complexidade
                  </label>
                  <select
                    value={formData.complexity_level}
                    onChange={(e) => setFormData(prev => ({ ...prev, complexity_level: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="low">Baixa</option>
                    <option value="medium">Média</option>
                    <option value="high">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço de Referência
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.reference_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, reference_price: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Preço da Clínica *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.clinic_price}
                    onChange={(e) => setFormData(prev => ({ ...prev, clinic_price: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategoria
                </label>
                <input
                  type="text"
                  value={formData.subcategory}
                  onChange={(e) => setFormData(prev => ({ ...prev, subcategory: e.target.value }))}
                  placeholder="Ex: Consulta inicial, Restaurações"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="requires_authorization"
                  checked={formData.requires_authorization}
                  onChange={(e) => setFormData(prev => ({ ...prev, requires_authorization: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="requires_authorization" className="text-sm text-gray-700">
                  Requer autorização prévia
                </label>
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
                  {editingService ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}