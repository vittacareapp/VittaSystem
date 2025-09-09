import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, DollarSign, Percent, Target, Users } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface Commission {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  type: 'PERCENTAGE' | 'FIXED_AMOUNT' | 'TIERED';
  percentage_rate?: number;
  fixed_amount?: number;
  tier_rules?: any;
  applies_to: 'ALL_SERVICES' | 'SPECIFIC_SERVICES' | 'SPECIFIC_PROFESSIONALS' | 'SERVICE_CATEGORY';
  target_ids?: string[];
  minimum_amount?: number;
  maximum_amount?: number;
  active: boolean;
}

export default function Commissions() {
  const [commissions, setCommissions] = useState<Commission[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingCommission, setEditingCommission] = useState<Commission | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    type: 'PERCENTAGE' as const,
    percentage_rate: 10,
    fixed_amount: 0,
    applies_to: 'ALL_SERVICES' as const,
    target_ids: [] as string[],
    minimum_amount: 0,
    maximum_amount: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [commissionsData, servicesData, professionalsData] = await Promise.all([
        FinancialService.getCommissions(),
        FinancialService.getServicesCatalog(),
        FinancialService.getProfessionals()
      ]);
      
      setCommissions(commissionsData);
      setServices(servicesData);
      setProfessionals(professionalsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const commissionData = {
        ...formData,
        maximum_amount: formData.maximum_amount || null
      };

      if (editingCommission) {
        await FinancialService.updateCommission(editingCommission.id, commissionData);
      } else {
        await FinancialService.createCommission(commissionData);
      }

      await loadData();
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar comissão:', error);
    }
  };

  const handleEdit = (commission: Commission) => {
    setEditingCommission(commission);
    setFormData({
      name: commission.name,
      description: commission.description || '',
      type: commission.type,
      percentage_rate: commission.percentage_rate || 10,
      fixed_amount: commission.fixed_amount || 0,
      applies_to: commission.applies_to,
      target_ids: commission.target_ids || [],
      minimum_amount: commission.minimum_amount || 0,
      maximum_amount: commission.maximum_amount || 0
    });
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta regra de comissão?')) {
      try {
        await FinancialService.deleteCommission(id);
        await loadData();
      } catch (error) {
        console.error('Erro ao excluir comissão:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingCommission(null);
    setFormData({
      name: '',
      description: '',
      type: 'PERCENTAGE',
      percentage_rate: 10,
      fixed_amount: 0,
      applies_to: 'ALL_SERVICES',
      target_ids: [],
      minimum_amount: 0,
      maximum_amount: 0
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const getTypeText = (type: string) => {
    switch (type) {
      case 'PERCENTAGE': return 'Porcentagem';
      case 'FIXED_AMOUNT': return 'Valor Fixo';
      case 'TIERED': return 'Escalonada';
      default: return type;
    }
  };

  const getAppliesText = (appliesTo: string) => {
    switch (appliesTo) {
      case 'ALL_SERVICES': return 'Todos os Serviços';
      case 'SPECIFIC_SERVICES': return 'Serviços Específicos';
      case 'SPECIFIC_PROFESSIONALS': return 'Profissionais Específicos';
      case 'SERVICE_CATEGORY': return 'Categoria de Serviço';
      default: return appliesTo;
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Regras de Comissão</h2>
            <p className="text-gray-600">Configure comissões por serviço e profissional</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Nova Regra</span>
          </button>
        </div>
      </div>

      {/* Lista de comissões */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Nome</th>
                <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                <th className="text-left p-4 font-semibold text-gray-900">Valor</th>
                <th className="text-left p-4 font-semibold text-gray-900">Aplicação</th>
                <th className="text-left p-4 font-semibold text-gray-900">Limites</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {commissions.map((commission) => (
                <tr key={commission.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">{commission.name}</p>
                      {commission.description && (
                        <p className="text-sm text-gray-600">{commission.description}</p>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      commission.type === 'PERCENTAGE' ? 'bg-blue-100 text-blue-800' :
                      commission.type === 'FIXED_AMOUNT' ? 'bg-green-100 text-green-800' :
                      'bg-purple-100 text-purple-800'
                    }`}>
                      {getTypeText(commission.type)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900">
                      {commission.type === 'PERCENTAGE' 
                        ? `${commission.percentage_rate}%`
                        : commission.type === 'FIXED_AMOUNT'
                          ? formatCurrency(commission.fixed_amount || 0)
                          : 'Escalonada'
                      }
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-600">
                      {getAppliesText(commission.applies_to)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="text-sm text-gray-600">
                      {commission.minimum_amount && commission.minimum_amount > 0 && (
                        <div>Mín: {formatCurrency(commission.minimum_amount)}</div>
                      )}
                      {commission.maximum_amount && commission.maximum_amount > 0 && (
                        <div>Máx: {formatCurrency(commission.maximum_amount)}</div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      commission.active 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'
                    }`}>
                      {commission.active ? 'Ativa' : 'Inativa'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handleEdit(commission)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button 
                        onClick={() => handleDelete(commission.id)}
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

      {/* Modal de cadastro/edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingCommission ? 'Editar Regra de Comissão' : 'Nova Regra de Comissão'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome da Regra *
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
                    Tipo de Comissão *
                  </label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value as any }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="PERCENTAGE">Porcentagem</option>
                    <option value="FIXED_AMOUNT">Valor Fixo</option>
                    <option value="TIERED">Escalonada</option>
                  </select>
                </div>

                {formData.type === 'PERCENTAGE' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Porcentagem (%) *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      max="100"
                      value={formData.percentage_rate}
                      onChange={(e) => setFormData(prev => ({ ...prev, percentage_rate: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                )}

                {formData.type === 'FIXED_AMOUNT' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Valor Fixo *
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.fixed_amount}
                      onChange={(e) => setFormData(prev => ({ ...prev, fixed_amount: parseFloat(e.target.value) || 0 }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Aplicar a *
                  </label>
                  <select
                    value={formData.applies_to}
                    onChange={(e) => setFormData(prev => ({ ...prev, applies_to: e.target.value as any, target_ids: [] }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  >
                    <option value="ALL_SERVICES">Todos os Serviços</option>
                    <option value="SPECIFIC_SERVICES">Serviços Específicos</option>
                    <option value="SPECIFIC_PROFESSIONALS">Profissionais Específicos</option>
                    <option value="SERVICE_CATEGORY">Categoria de Serviço</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valor Mínimo
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.minimum_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, minimum_amount: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valor Máximo
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.maximum_amount}
                    onChange={(e) => setFormData(prev => ({ ...prev, maximum_amount: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div className="md:col-span-2">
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

              {/* Seleção específica */}
              {formData.applies_to === 'SPECIFIC_SERVICES' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecionar Serviços
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-3">
                    {services.map(service => (
                      <label key={service.id} className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.target_ids.includes(service.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({ ...prev, target_ids: [...prev.target_ids, service.id] }));
                            } else {
                              setFormData(prev => ({ ...prev, target_ids: prev.target_ids.filter(id => id !== service.id) }));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{service.name}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {formData.applies_to === 'SPECIFIC_PROFESSIONALS' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Selecionar Profissionais
                  </label>
                  <div className="max-h-40 overflow-y-auto border border-gray-300 rounded-lg p-3">
                    {professionals.map(prof => (
                      <label key={prof.id} className="flex items-center space-x-2 mb-2">
                        <input
                          type="checkbox"
                          checked={formData.target_ids.includes(prof.id)}
                          onChange={(e) => {
                            if (e.target.checked) {
                              setFormData(prev => ({ ...prev, target_ids: [...prev.target_ids, prof.id] }));
                            } else {
                              setFormData(prev => ({ ...prev, target_ids: prev.target_ids.filter(id => id !== prof.id) }));
                            }
                          }}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">
                          {prof.first_name} {prof.last_name}
                        </span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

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
                  {editingCommission ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {commissions.length === 0 && (
        <div className="text-center py-12">
          <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhuma regra de comissão configurada</p>
          <p className="text-gray-400 text-sm mt-2">
            Clique em "Nova Regra" para configurar a primeira regra de comissão
          </p>
        </div>
      )}
    </div>
  );
}