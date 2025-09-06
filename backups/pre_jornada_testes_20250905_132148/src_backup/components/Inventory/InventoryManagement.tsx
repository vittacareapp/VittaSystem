import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Package, AlertTriangle, TrendingDown, TrendingUp, Download, Edit, Trash2, Link } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';
import ServiceMaterialComposition from './ServiceMaterialComposition';

interface InventoryItem {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  category: 'MATERIAL_ODONTO' | 'MEDICAMENTO' | 'CONSUMIVEL' | 'LABORATORIO';
  unit: 'UN' | 'ML' | 'G' | 'CX' | 'PCT';
  current_stock: number;
  minimum_stock: number;
  maximum_stock: number;
  average_cost: number;
  last_purchase_price: number;
  supplier_id?: string;
  storage_location: string;
  expiry_date?: string;
  batch_number?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

/**
 * Sprint 9: Gestão de Estoque - Materiais Consumíveis
 * Separado de AssetManagement (ativos fixos)
 * Foco em materiais odontológicos, medicamentos, consumíveis
 */
const InventoryManagement: React.FC = () => {
  const { profile } = useAuth();
  const [items, setItems] = useState<InventoryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [activeTab, setActiveTab] = useState<'inventory' | 'compositions'>('inventory');

  useEffect(() => {
    if (profile?.tenant_id) {
      loadInventoryItems();
    }
  }, [profile]);

  /**
   * Carrega itens do estoque do banco real
   */
  const loadInventoryItems = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('inventory_items')
        .select(`
          *,
          suppliers(name)
        `)
        .eq('tenant_id', profile?.tenant_id)
        .eq('active', true)
        .order('name');

      if (error) {
        console.error('Erro ao carregar estoque:', error);
        // Mock data para demonstração enquanto tabela não existe
        setItems([
          {
            id: '1',
            tenant_id: profile?.tenant_id || '',
            code: 'MAT001',
            name: 'Resina Composta A2',
            category: 'MATERIAL_ODONTO',
            unit: 'UN',
            current_stock: 15,
            minimum_stock: 5,
            maximum_stock: 50,
            average_cost: 45.50,
            last_purchase_price: 48.00,
            storage_location: 'Consultório 1',
            batch_number: 'LOT2025001',
            expiry_date: '2026-12-31',
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          },
          {
            id: '2',
            tenant_id: profile?.tenant_id || '',
            code: 'MED001',
            name: 'Anestésico Lidocaína 2%',
            category: 'MEDICAMENTO',
            unit: 'ML',
            current_stock: 25,
            minimum_stock: 10,
            maximum_stock: 100,
            average_cost: 12.30,
            last_purchase_price: 13.50,
            storage_location: 'Farmácia',
            batch_number: 'LOT2025002',
            expiry_date: '2025-06-30',
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
          }
        ]);
      } else {
        setItems(data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar itens estoque:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = categoryFilter === 'ALL' || item.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const lowStockItems = items.filter(item => item.current_stock <= item.minimum_stock);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Estoque</h1>
            <p className="text-gray-600 mt-2">
              Controle de materiais + composição serviços x materiais
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Novo Item
          </button>
        </div>
      </div>

      {/* Abas */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            <button
              onClick={() => setActiveTab('inventory')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'inventory'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Package className="w-4 h-4 inline mr-2" />
              Itens Estoque ({items.length})
            </button>
            <button
              onClick={() => setActiveTab('compositions')}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === 'compositions'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <Link className="w-4 h-4 inline mr-2" />
              Composição Serviços x Materiais
            </button>
          </nav>
        </div>
      </div>

      {/* Renderizar conteúdo baseado na aba */}
      {activeTab === 'compositions' ? (
        <ServiceMaterialComposition />
      ) : (
        <>
          {/* Alertas Estoque Baixo */}
      {lowStockItems.length > 0 && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="w-5 h-5 text-red-600 mr-2" />
            <h3 className="text-red-900 font-medium">
              {lowStockItems.length} item(ns) com estoque baixo
            </h3>
          </div>
          <div className="mt-2 text-sm text-red-700">
            {lowStockItems.map(item => (
              <span key={item.id} className="inline-block bg-red-100 rounded px-2 py-1 mr-2 mb-1">
                {item.name} ({item.current_stock}/{item.minimum_stock})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Buscar Item
          </label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nome ou código do item..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Categoria
          </label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Todas as categorias</option>
            <option value="MATERIAL_ODONTO">Material Odontológico</option>
            <option value="MEDICAMENTO">Medicamentos</option>
            <option value="CONSUMIVEL">Consumíveis</option>
            <option value="LABORATORIO">Material Laboratório</option>
          </select>
        </div>
      </div>

      {/* Lista de Itens */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Item
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estoque Atual
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Min/Max
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor Médio
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Localização
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{item.name}</div>
                      <div className="text-sm text-gray-500">{item.code}</div>
                      {item.expiry_date && (
                        <div className="text-xs text-gray-400">
                          Vence: {new Date(item.expiry_date).toLocaleDateString('pt-BR')}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {item.category.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <span className={`text-sm font-medium ${
                        item.current_stock <= item.minimum_stock ? 'text-red-600' : 'text-gray-900'
                      }`}>
                        {item.current_stock} {item.unit}
                      </span>
                      {item.current_stock <= item.minimum_stock && (
                        <AlertTriangle className="w-4 h-4 text-red-500 ml-2" />
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.minimum_stock} / {item.maximum_stock} {item.unit}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ {item.average_cost.toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {item.storage_location}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button
                      onClick={() => setEditingItem(item)}
                      className="text-blue-600 hover:text-blue-900 mr-3"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredItems.length === 0 && !loading && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum item encontrado</h3>
              <p className="mt-1 text-sm text-gray-500">
                Adicione itens ao estoque para começar.
              </p>
            </div>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
};

export default InventoryManagement;
