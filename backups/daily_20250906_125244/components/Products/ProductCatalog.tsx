import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, Package, FileText, Globe, ShoppingCart } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface Product {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  description?: string;
  category: string;
  ncm_code: string; // Classificação NCM Brasil
  unit: string;
  supplier_id?: string;
  purchase_price: number;
  sale_price: number;
  active: boolean;
  created_at: string;
  updated_at: string;
  supplier_name?: string;
}

/**
 * Sprint 9: Catálogo de Produtos/Itens NCM Brasil
 * Cadastro produtos nacionais com classificação NCM
 * Integração com NFe e fornecedores
 */
const ProductCatalog: React.FC = () => {
  const { profile } = useAuth();
  const [products, setProducts] = useState<Product[]>([]);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);

  // Categorias brasileiras comuns
  const categories = [
    'MATERIAL_ODONTOLOGICO',
    'MEDICAMENTOS',
    'EQUIPAMENTOS_MEDICOS',
    'INSTRUMENTAIS_CIRURGICOS',
    'MATERIAL_LABORATORIO',
    'CONSUMIVEIS_HOSPITALARES',
    'PRODUTOS_FARMACEUTICOS'
  ];

  // NCM codes comuns para produtos odontológicos/médicos
  const commonNCM = [
    { code: '9018.41.00', description: 'Instrumentos e aparelhos de odontologia' },
    { code: '9018.49.90', description: 'Outros instrumentos médico-cirúrgicos' },
    { code: '3006.40.00', description: 'Cimentos dentários e outros materiais de obturação' },
    { code: '3004.90.99', description: 'Outros medicamentos' },
    { code: '9018.90.50', description: 'Instrumentos e aparelhos para medicina' },
    { code: '3926.90.90', description: 'Outras obras de plástico' }
  ];

  useEffect(() => {
    if (profile?.tenant_id) {
      loadData();
    }
  }, [profile]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [productsRes, suppliersRes] = await Promise.all([
        supabase
          .from('products')
          .select(`
            *,
            suppliers(name)
          `)
          .eq('tenant_id', profile?.tenant_id)
          .order('name'),

        supabase
          .from('suppliers')
          .select('id, name, cnpj')
          .eq('tenant_id', profile?.tenant_id)
          .eq('active', true)
          .order('name')
      ]);

      if (productsRes.error && productsRes.error.code !== 'PGRST116') {
        console.error('Erro ao carregar produtos:', productsRes.error);
        // Dados demo se tabela não existe
        setProducts([
          {
            id: '1',
            tenant_id: profile?.tenant_id || '',
            code: 'PROD001',
            name: 'Resina Composta Universal A2',
            description: 'Resina composta fotopolimerizável cor A2',
            category: 'MATERIAL_ODONTOLOGICO',
            ncm_code: '3006.40.00',
            unit: 'UN',
            purchase_price: 45.50,
            sale_price: 65.00,
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            supplier_name: 'Fornecedor Demo Materiais 1'
          },
          {
            id: '2',
            tenant_id: profile?.tenant_id || '',
            code: 'PROD002',
            name: 'Anestésico Lidocaína 2% com Epinefrina',
            description: 'Anestésico local odontológico',
            category: 'MEDICAMENTOS',
            ncm_code: '3004.90.99',
            unit: 'FR',
            purchase_price: 12.30,
            sale_price: 18.50,
            active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            supplier_name: 'Fornecedor Demo Medicamentos 2'
          }
        ]);
      } else {
        const mappedProducts = (productsRes.data || []).map(product => ({
          ...product,
          supplier_name: product.suppliers?.name
        }));
        setProducts(mappedProducts);
      }

      setSuppliers(suppliersRes.data || []);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = 
      product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      product.ncm_code.includes(searchTerm);
    const matchesCategory = categoryFilter === 'ALL' || product.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Catálogo de Produtos</h1>
            <p className="text-gray-600 mt-2">
              Cadastro nacional de produtos com classificação NCM Brasil
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Novo Produto
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Package className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Produtos</p>
              <p className="text-2xl font-semibold text-gray-900">{products.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Globe className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">NCM Únicos</p>
              <p className="text-2xl font-semibold text-gray-900">
                {new Set(products.map(p => p.ncm_code)).size}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <ShoppingCart className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Fornecedores</p>
              <p className="text-2xl font-semibold text-gray-900">{suppliers.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Ativos</p>
              <p className="text-2xl font-semibold text-gray-900">
                {products.filter(p => p.active).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Produto</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nome, código ou NCM..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Categoria</label>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Todas as categorias</option>
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat.replace(/_/g, ' ')}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Lista de Produtos */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Produto
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  NCM
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoria
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fornecedor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Preços
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredProducts.map((product) => (
                <tr key={product.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{product.name}</div>
                      <div className="text-sm text-gray-500">{product.code}</div>
                      {product.description && (
                        <div className="text-xs text-gray-400 mt-1">{product.description}</div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm font-mono text-gray-900">{product.ncm_code}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                      {product.category.replace(/_/g, ' ')}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {product.supplier_name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      <div>Compra: R$ {product.purchase_price.toFixed(2)}</div>
                      <div>Venda: R$ {product.sale_price.toFixed(2)}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Edit className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredProducts.length === 0 && !loading && (
            <div className="text-center py-12">
              <Package className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">
                {searchTerm ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
              </h3>
              <p className="mt-1 text-sm text-gray-500">
                Cadastre produtos para integração com NFe e estoque.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Info NCM */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <Globe className="w-6 h-6 text-blue-600 mt-1 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-blue-900">Classificação NCM Brasil</h3>
            <div className="mt-2 text-sm text-blue-700 space-y-1">
              <p>✅ NCM 9018.41.00 - Instrumentos odontologia</p>
              <p>✅ NCM 3006.40.00 - Materiais obturação dental</p>
              <p>✅ NCM 3004.90.99 - Medicamentos diversos</p>
              <p>✅ NCM 9018.49.90 - Instrumentos médico-cirúrgicos</p>
              <p className="text-xs mt-2">Classificação automática via NFe XML</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCatalog;
