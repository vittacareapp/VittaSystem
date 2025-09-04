import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Package, Calculator, Link, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface ServiceComposition {
  id: string;
  service_id: string;
  inventory_item_id: string;
  quantity_per_service: number;
  unit: string;
  estimated_cost: number;
  service_name: string;
  service_code: string;
  item_name: string;
  item_code: string;
  current_stock: number;
}

interface Service {
  id: string;
  tuss_code: string;
  name: string;
  category: string;
  clinic_price: number;
}

interface InventoryItem {
  id: string;
  code: string;
  name: string;
  unit: string;
  average_cost: number;
  current_stock: number;
}

/**
 * Sprint 9: Composição Materiais por Serviço
 * Relaciona serviços TUSS com materiais e quantidades
 * Base para baixa automática estoque + provisionamento
 */
const ServiceMaterialComposition: React.FC = () => {
  const { profile } = useAuth();
  const [compositions, setCompositions] = useState<ServiceComposition[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [inventoryItems, setInventoryItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [selectedService, setSelectedService] = useState<string>('');
  const [searchTerm, setSearchTerm] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    service_id: '',
    inventory_item_id: '',
    quantity_per_service: 0,
    estimated_cost: 0
  });

  useEffect(() => {
    if (profile?.tenant_id) {
      loadData();
    }
  }, [profile]);

  /**
   * Carrega todos os dados necessários
   */
  const loadData = async () => {
    try {
      setLoading(true);

      const [compositionsRes, servicesRes, inventoryRes] = await Promise.all([
        // Composições existentes
        supabase
          .from('service_material_composition')
          .select(`
            *,
            services(tuss_code, name, category, clinic_price),
            inventory_items(code, name, unit, average_cost, current_stock)
          `)
          .eq('tenant_id', profile?.tenant_id)
          .eq('active', true),

        // Serviços TUSS (190 preservados)
        supabase
          .from('services')
          .select('id, tuss_code, name, category, clinic_price')
          .eq('tenant_id', profile?.tenant_id)
          .eq('active', true)
          .order('name'),

        // Itens estoque
        supabase
          .from('inventory_items')
          .select('id, code, name, unit, average_cost, current_stock')
          .eq('tenant_id', profile?.tenant_id)
          .eq('active', true)
          .order('name')
      ]);

      if (compositionsRes.error) console.error('Erro compositions:', compositionsRes.error);
      if (servicesRes.error) console.error('Erro services:', servicesRes.error);
      if (inventoryRes.error) console.error('Erro inventory:', inventoryRes.error);

      // Mapear composições com dados relacionados
      const mappedCompositions = (compositionsRes.data || []).map(comp => ({
        id: comp.id,
        service_id: comp.service_id,
        inventory_item_id: comp.inventory_item_id,
        quantity_per_service: comp.quantity_per_service,
        unit: comp.unit,
        estimated_cost: comp.estimated_cost || 0,
        service_name: comp.services?.name || 'Serviço não encontrado',
        service_code: comp.services?.tuss_code || '',
        item_name: comp.inventory_items?.name || 'Item não encontrado',
        item_code: comp.inventory_items?.code || '',
        current_stock: comp.inventory_items?.current_stock || 0
      }));

      setCompositions(mappedCompositions);
      setServices(servicesRes.data || []);
      setInventoryItems(inventoryRes.data || []);

      console.log('✅ Dados carregados:', {
        compositions: mappedCompositions.length,
        services: servicesRes.data?.length,
        inventory: inventoryRes.data?.length
      });

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Salva nova composição serviço x material
   */
  const handleSaveComposition = async () => {
    try {
      if (!formData.service_id || !formData.inventory_item_id || formData.quantity_per_service <= 0) {
        alert('Preencha todos os campos obrigatórios');
        return;
      }

      const selectedServiceData = services.find(s => s.id === formData.service_id);
      const selectedItemData = inventoryItems.find(i => i.id === formData.inventory_item_id);

      const { data, error } = await supabase
        .from('service_material_composition')
        .insert({
          tenant_id: profile?.tenant_id,
          service_id: formData.service_id,
          inventory_item_id: formData.inventory_item_id,
          quantity_per_service: formData.quantity_per_service,
          unit: selectedItemData?.unit || 'UN',
          estimated_cost: formData.estimated_cost || (selectedItemData?.average_cost || 0) * formData.quantity_per_service,
          active: true
        })
        .select()
        .single();

      if (error) throw error;

      console.log('✅ Composição criada:', data);
      await loadData(); // Recarregar dados
      
      // Reset form
      setFormData({
        service_id: '',
        inventory_item_id: '',
        quantity_per_service: 0,
        estimated_cost: 0
      });
      setShowForm(false);

    } catch (error) {
      console.error('Erro ao salvar composição:', error);
      alert('Erro ao salvar composição');
    }
  };

  /**
   * Calcula provisionamento para contratos vendidos
   */
  const calculateProvisioningNeeds = async () => {
    try {
      // TODO: Implementar cálculo baseado em contratos ativos
      const { data: activeContracts } = await supabase
        .from('contracts')
        .select(`
          *,
          quotes(
            quote_items(service_id, quantity)
          )
        `)
        .eq('tenant_id', profile?.tenant_id)
        .eq('status', 'ATIVO');

      console.log('📊 Contratos ativos para provisionamento:', activeContracts?.length);
      
    } catch (error) {
      console.error('Erro ao calcular provisionamento:', error);
    }
  };

  const filteredCompositions = compositions.filter(comp =>
    comp.service_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    comp.service_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
    comp.item_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Composição Materiais por Serviço</h1>
            <p className="text-gray-600 mt-2">
              Relacione serviços TUSS com materiais e quantidades consumidas
            </p>
          </div>
          <div className="flex space-x-3">
            <button
              onClick={calculateProvisioningNeeds}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors"
            >
              <Calculator className="w-4 h-4 inline mr-2" />
              Calcular Provisionamento
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
            >
              <Plus className="w-4 h-4 inline mr-2" />
              Nova Composição
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Link className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Composições</p>
              <p className="text-2xl font-semibold text-gray-900">{compositions.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Package className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Serviços TUSS</p>
              <p className="text-2xl font-semibold text-gray-900">{services.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Calculator className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Itens Estoque</p>
              <p className="text-2xl font-semibold text-gray-900">{inventoryItems.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <AlertTriangle className="h-8 w-8 text-red-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Estoque Baixo</p>
              <p className="text-2xl font-semibold text-gray-900">
                {inventoryItems.filter(i => i.current_stock <= 5).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Formulário Nova Composição */}
      {showForm && (
        <div className="mb-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-medium text-gray-900 mb-4">Nova Composição Serviço x Material</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Serviço TUSS</label>
              <select
                value={formData.service_id}
                onChange={(e) => setFormData(prev => ({ ...prev, service_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecione um serviço...</option>
                {services.map(service => (
                  <option key={service.id} value={service.id}>
                    {service.tuss_code} - {service.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Material/Medicamento</label>
              <select
                value={formData.inventory_item_id}
                onChange={(e) => setFormData(prev => ({ ...prev, inventory_item_id: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              >
                <option value="">Selecione um item...</option>
                {inventoryItems.map(item => (
                  <option key={item.id} value={item.id}>
                    {item.code} - {item.name} ({item.unit})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Quantidade por Serviço</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={formData.quantity_per_service}
                onChange={(e) => setFormData(prev => ({ ...prev, quantity_per_service: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Ex: 2.5"
              />
            </div>

            <div className="flex items-end space-x-2">
              <button
                onClick={handleSaveComposition}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
              >
                <Plus className="w-4 h-4 inline mr-2" />
                Adicionar
              </button>
              <button
                onClick={() => setShowForm(false)}
                className="bg-gray-600 text-white px-4 py-2 rounded-md hover:bg-gray-700 transition-colors"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Filtro */}
      <div className="mb-6">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por serviço ou material..."
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
      </div>

      {/* Lista de Composições */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h3 className="text-lg font-medium text-gray-900">
            Composições Cadastradas ({filteredCompositions.length})
          </h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Serviço TUSS
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Material/Medicamento
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Quantidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Custo Estimado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estoque Atual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredCompositions.map((comp) => (
                <tr key={comp.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{comp.service_name}</div>
                      <div className="text-sm text-gray-500">{comp.service_code}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{comp.item_name}</div>
                      <div className="text-sm text-gray-500">{comp.item_code}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">
                      {comp.quantity_per_service} {comp.unit}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">
                      R$ {comp.estimated_cost.toFixed(2)}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`text-sm font-medium ${
                      comp.current_stock <= 5 ? 'text-red-600' : 'text-gray-900'
                    }`}>
                      {comp.current_stock} {comp.unit}
                    </span>
                    {comp.current_stock <= 5 && (
                      <AlertTriangle className="w-4 h-4 text-red-500 inline ml-1" />
                    )}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button className="text-red-600 hover:text-red-900">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredCompositions.length === 0 && !loading && (
            <div className="text-center py-12">
              <Link className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                Nenhuma composição cadastrada
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Relacione serviços com materiais para controle automático de estoque.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServiceMaterialComposition;
