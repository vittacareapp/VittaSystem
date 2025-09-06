import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Edit, Trash2, Package, MapPin, User, Calendar, TrendingDown, AlertTriangle, CheckCircle, QrCode, Camera, Calculator, Eye } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import AssetForm from './AssetForm';
import AssetMovementForm from './AssetMovementForm';
import DepreciationCalculator from './DepreciationCalculator';
import type { Asset, AssetCategory, AssetMovement } from '../../types/enterprise';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function AssetManagement() {
  const [assets, setAssets] = useState<Asset[]>([]);
  const [categories, setCategories] = useState<AssetCategory[]>([]);
  const [locations, setLocations] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAssetForm, setShowAssetForm] = useState(false);
  const [showMovementForm, setShowMovementForm] = useState(false);
  const [showDepreciationCalc, setShowDepreciationCalc] = useState(false);
  const [editingAsset, setEditingAsset] = useState<Asset | null>(null);
  const [selectedAsset, setSelectedAsset] = useState<Asset | null>(null);
  const [activeTab, setActiveTab] = useState('assets');

  // Mock data para demonstração
  const mockAssets: Asset[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      asset_code: 'EQ-001',
      name: 'Equipamento de Raio-X Digital',
      description: 'Sistema de radiografia digital para diagnóstico odontológico',
      category_id: 'cat-equipamentos',
      subcategory: 'Equipamentos Médicos',
      acquisition_date: '2023-01-15',
      acquisition_value: 85000.00,
      current_value: 76500.00,
      depreciation_method: 'LINEAR',
      useful_life_years: 10,
      useful_life_months: 120,
      residual_value: 8500.00,
      accumulated_depreciation: 8500.00,
      monthly_depreciation: 708.33,
      location_id: 'loc-consultorio-1',
      responsible_user_id: 'user-1',
      department_id: 'dept-radiologia',
      status: 'ATIVO',
      condition: 'BOM',
      ncm_code: '9022.14.00',
      serial_number: 'RX2023001',
      model: 'Digital Pro X1',
      brand: 'MedTech',
      supplier_id: 'sup-medtech',
      invoice_number: 'NF-001234',
      insurance_value: 90000.00,
      insurance_company: 'Seguradora Medical',
      insurance_policy: 'POL-2023-001',
      warranty_end_date: '2025-01-15',
      last_maintenance_date: '2024-01-10',
      next_maintenance_date: '2024-07-10',
      maintenance_cost_ytd: 2500.00,
      last_inventory_date: '2024-01-01',
      inventory_status: 'CONFERIDO',
      notes: 'Equipamento em excelente estado, manutenção preventiva em dia',
      created_at: '2023-01-15T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      asset_code: 'MOB-001',
      name: 'Cadeira Odontológica Premium',
      description: 'Cadeira odontológica com sistema hidráulico e LED',
      category_id: 'cat-mobiliario',
      subcategory: 'Mobiliário Clínico',
      acquisition_date: '2023-03-20',
      acquisition_value: 25000.00,
      current_value: 22500.00,
      depreciation_method: 'LINEAR',
      useful_life_years: 10,
      useful_life_months: 120,
      residual_value: 2500.00,
      accumulated_depreciation: 2500.00,
      monthly_depreciation: 208.33,
      location_id: 'loc-consultorio-2',
      responsible_user_id: 'user-2',
      department_id: 'dept-clinica',
      status: 'ATIVO',
      condition: 'BOM',
      serial_number: 'CD2023002',
      model: 'Premium Comfort',
      brand: 'DentalChair',
      supplier_id: 'sup-dental',
      invoice_number: 'NF-002345',
      warranty_end_date: '2025-03-20',
      last_maintenance_date: '2024-01-05',
      next_maintenance_date: '2024-06-05',
      maintenance_cost_ytd: 800.00,
      last_inventory_date: '2024-01-01',
      inventory_status: 'CONFERIDO',
      created_at: '2023-03-20T00:00:00Z',
      updated_at: '2024-01-05T00:00:00Z'
    },
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      asset_code: 'TI-001',
      name: 'Servidor Dell PowerEdge',
      description: 'Servidor para sistema de gestão e backup',
      category_id: 'cat-ti',
      subcategory: 'Equipamentos de TI',
      acquisition_date: '2023-06-10',
      acquisition_value: 15000.00,
      current_value: 12750.00,
      depreciation_method: 'LINEAR',
      useful_life_years: 5,
      useful_life_months: 60,
      residual_value: 1500.00,
      accumulated_depreciation: 2250.00,
      monthly_depreciation: 225.00,
      location_id: 'loc-ti',
      responsible_user_id: 'user-ti',
      department_id: 'dept-ti',
      status: 'ATIVO',
      condition: 'BOM',
      serial_number: 'SRV2023001',
      model: 'PowerEdge R740',
      brand: 'Dell',
      supplier_id: 'sup-dell',
      invoice_number: 'NF-003456',
      warranty_end_date: '2026-06-10',
      last_maintenance_date: '2024-01-15',
      next_maintenance_date: '2024-04-15',
      maintenance_cost_ytd: 500.00,
      last_inventory_date: '2024-01-01',
      inventory_status: 'CONFERIDO',
      created_at: '2023-06-10T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    }
  ];

  const mockCategories: AssetCategory[] = [
    {
      id: 'cat-equipamentos',
      tenant_id: CURRENT_TENANT_ID,
      code: 'EQ',
      name: 'Equipamentos Médicos',
      description: 'Equipamentos para diagnóstico e tratamento',
      depreciation_rate_annual: 10.0,
      useful_life_default_years: 10,
      account_asset_id: 'acc-equipamentos',
      account_depreciation_id: 'acc-dep-equipamentos',
      account_expense_id: 'acc-desp-dep-equipamentos',
      active: true,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    },
    {
      id: 'cat-mobiliario',
      tenant_id: CURRENT_TENANT_ID,
      code: 'MOB',
      name: 'Mobiliário',
      description: 'Móveis e utensílios',
      depreciation_rate_annual: 10.0,
      useful_life_default_years: 10,
      account_asset_id: 'acc-mobiliario',
      account_depreciation_id: 'acc-dep-mobiliario',
      account_expense_id: 'acc-desp-dep-mobiliario',
      active: true,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    },
    {
      id: 'cat-ti',
      tenant_id: CURRENT_TENANT_ID,
      code: 'TI',
      name: 'Equipamentos de TI',
      description: 'Computadores, servidores e equipamentos de informática',
      depreciation_rate_annual: 20.0,
      useful_life_default_years: 5,
      account_asset_id: 'acc-equipamentos-ti',
      account_depreciation_id: 'acc-dep-ti',
      account_expense_id: 'acc-desp-dep-ti',
      active: true,
      created_at: '2023-01-01T00:00:00Z',
      updated_at: '2023-01-01T00:00:00Z'
    }
  ];

  useEffect(() => {
    loadAssetData();
  }, []);

  const loadAssetData = async () => {
    try {
      setLoading(true);
      
      const [assetsData, categoriesData, locationsData] = await Promise.all([
        FinancialService.getAssets(),
        FinancialService.getAssetCategories(),
        FinancialService.getAssetLocations()
      ]);
      
      setAssets(assetsData.length > 0 ? assetsData : mockAssets);
      setCategories(categoriesData.length > 0 ? categoriesData : mockCategories);
      setLocations(locationsData);
    } catch (error) {
      console.error('Erro ao carregar dados de patrimônio:', error);
      // Usar dados mock em caso de erro
      setAssets(mockAssets);
      setCategories(mockCategories);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'ATIVO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'INATIVO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'VENDIDO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'BAIXADO':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'MANUTENCAO':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getConditionColor = (condition: string) => {
    switch (condition) {
      case 'NOVO':
        return 'bg-green-100 text-green-800';
      case 'BOM':
        return 'bg-blue-100 text-blue-800';
      case 'REGULAR':
        return 'bg-yellow-100 text-yellow-800';
      case 'RUIM':
        return 'bg-orange-100 text-orange-800';
      case 'INUTILIZADO':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateDepreciationRate = (asset: Asset) => {
    if (asset.acquisition_value === 0) return 0;
    return (asset.accumulated_depreciation / asset.acquisition_value) * 100;
  };

  const getMaintenanceStatus = (asset: Asset) => {
    if (!asset.next_maintenance_date) return 'N/A';
    
    const nextMaintenance = new Date(asset.next_maintenance_date);
    const today = new Date();
    const daysUntil = Math.ceil((nextMaintenance.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysUntil < 0) return 'ATRASADA';
    if (daysUntil <= 30) return 'PROXIMA';
    return 'EM_DIA';
  };

  const getMaintenanceStatusColor = (status: string) => {
    switch (status) {
      case 'ATRASADA':
        return 'text-red-600';
      case 'PROXIMA':
        return 'text-yellow-600';
      case 'EM_DIA':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  const filteredAssets = assets.filter(asset => {
    const matchesSearch = asset.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.asset_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.serial_number?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         asset.brand?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesCategory = categoryFilter === 'ALL' || asset.category_id === categoryFilter;
    const matchesStatus = statusFilter === 'ALL' || asset.status === statusFilter;
    
    return matchesSearch && matchesCategory && matchesStatus;
  });

  const calculateTotals = () => {
    return {
      totalAcquisitionValue: assets.reduce((acc, asset) => acc + asset.acquisition_value, 0),
      totalCurrentValue: assets.reduce((acc, asset) => acc + asset.current_value, 0),
      totalDepreciation: assets.reduce((acc, asset) => acc + asset.accumulated_depreciation, 0),
      totalMaintenanceCost: assets.reduce((acc, asset) => acc + asset.maintenance_cost_ytd, 0)
    };
  };

  const totals = calculateTotals();

  const tabs = [
    { id: 'assets', label: 'Ativos', icon: Package },
    { id: 'categories', label: 'Categorias', icon: Filter },
    { id: 'movements', label: 'Movimentações', icon: TrendingDown },
    { id: 'maintenance', label: 'Manutenção', icon: AlertTriangle },
    { id: 'depreciation', label: 'Depreciação', icon: Calculator }
  ];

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
            <h2 className="text-3xl font-bold text-gray-900">Gestão de Patrimônio</h2>
            <p className="text-gray-600">Controle integrado de ativos, depreciação e manutenção</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowAssetForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Novo Ativo</span>
            </button>
            <button 
              onClick={() => setShowDepreciationCalc(true)}
              className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Calculator className="h-5 w-5" />
              <span>Calcular Depreciação</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor de Aquisição</h3>
          <p className="text-2xl font-bold text-blue-600">{formatCurrency(totals.totalAcquisitionValue)}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Atual</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totals.totalCurrentValue)}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Depreciação Acumulada</h3>
          <p className="text-2xl font-bold text-red-600">{formatCurrency(totals.totalDepreciation)}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Manutenção (Ano)</h3>
          <p className="text-2xl font-bold text-purple-600">{formatCurrency(totals.totalMaintenanceCost)}</p>
        </div>
      </div>

      {/* Aba de Ativos */}
      {activeTab === 'assets' && (
        <div className="space-y-6">
          {/* Filtros */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome, código, série ou marca..."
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
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">Todos os Status</option>
                <option value="ATIVO">Ativo</option>
                <option value="INATIVO">Inativo</option>
                <option value="MANUTENCAO">Manutenção</option>
                <option value="BAIXADO">Baixado</option>
              </select>
              
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                <Download className="h-5 w-5" />
                <span>Exportar</span>
              </button>
            </div>
          </div>

          {/* Lista de ativos */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-900">Ativo</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Categoria</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Localização</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Valor Atual</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Depreciação</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Condição</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Manutenção</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredAssets.map((asset) => {
                    const depreciationRate = calculateDepreciationRate(asset);
                    const maintenanceStatus = getMaintenanceStatus(asset);
                    
                    return (
                      <tr key={asset.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <div className="flex items-center space-x-3">
                            <div className="bg-blue-100 p-2 rounded-lg">
                              <Package className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <p className="font-medium text-gray-900">{asset.name}</p>
                              <p className="text-sm text-gray-600">
                                {asset.asset_code} • {asset.brand} {asset.model}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-900">
                            {categories.find(c => c.id === asset.category_id)?.name || 'N/A'}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center space-x-1">
                            <MapPin className="h-4 w-4 text-gray-400" />
                            <span className="text-gray-600">
                              {locations.find(l => l.id === asset.location_id)?.name || 'N/A'}
                            </span>
                          </div>
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-semibold text-gray-900">{formatCurrency(asset.current_value)}</p>
                            <p className="text-xs text-gray-500">
                              Aquisição: {formatCurrency(asset.acquisition_value)}
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <div>
                            <p className="font-semibold text-red-600">{formatCurrency(asset.accumulated_depreciation)}</p>
                            <p className="text-xs text-gray-500">
                              {depreciationRate.toFixed(1)}% depreciado
                            </p>
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(asset.condition)}`}>
                            {asset.condition}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className={`text-sm ${getMaintenanceStatusColor(maintenanceStatus)}`}>
                            <p className="font-medium">{maintenanceStatus}</p>
                            {asset.next_maintenance_date && (
                              <p className="text-xs">
                                {formatDate(asset.next_maintenance_date)}
                              </p>
                            )}
                          </div>
                        </td>
                        <td className="p-4">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(asset.status)}`}>
                            {asset.status}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex space-x-2">
                            <button 
                              onClick={() => {/* Ver detalhes */}}
                              className="text-blue-600 hover:text-blue-800 p-1"
                              title="Ver Detalhes"
                            >
                              <Eye className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {
                                setEditingAsset(asset);
                                setShowAssetForm(true);
                              }}
                              className="text-green-600 hover:text-green-800 p-1"
                              title="Editar"
                            >
                              <Edit className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {
                                setSelectedAsset(asset);
                                setShowMovementForm(true);
                              }}
                              className="text-purple-600 hover:text-purple-800 p-1"
                              title="Movimentar"
                            >
                              <TrendingDown className="h-4 w-4" />
                            </button>
                            <button 
                              onClick={() => {/* Gerar QR Code */}}
                              className="text-orange-600 hover:text-orange-800 p-1"
                              title="QR Code"
                            >
                              <QrCode className="h-4 w-4" />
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
        </div>
      )}

      {/* Aba de Manutenção */}
      {activeTab === 'maintenance' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <h3 className="font-medium text-red-900 mb-2">Manutenções Atrasadas</h3>
              <p className="text-2xl font-bold text-red-600">
                {assets.filter(a => getMaintenanceStatus(a) === 'ATRASADA').length}
              </p>
            </div>
            
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h3 className="font-medium text-yellow-900 mb-2">Próximas (30 dias)</h3>
              <p className="text-2xl font-bold text-yellow-600">
                {assets.filter(a => getMaintenanceStatus(a) === 'PROXIMA').length}
              </p>
            </div>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h3 className="font-medium text-green-900 mb-2">Em Dia</h3>
              <p className="text-2xl font-bold text-green-600">
                {assets.filter(a => getMaintenanceStatus(a) === 'EM_DIA').length}
              </p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Cronograma de Manutenção</h3>
            
            <div className="space-y-3">
              {assets
                .filter(asset => asset.next_maintenance_date)
                .sort((a, b) => new Date(a.next_maintenance_date!).getTime() - new Date(b.next_maintenance_date!).getTime())
                .map((asset) => {
                  const maintenanceStatus = getMaintenanceStatus(asset);
                  
                  return (
                    <div key={asset.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center space-x-4">
                        <div className={`p-2 rounded-full ${
                          maintenanceStatus === 'ATRASADA' ? 'bg-red-100' :
                          maintenanceStatus === 'PROXIMA' ? 'bg-yellow-100' :
                          'bg-green-100'
                        }`}>
                          <AlertTriangle className={`h-5 w-5 ${
                            maintenanceStatus === 'ATRASADA' ? 'text-red-600' :
                            maintenanceStatus === 'PROXIMA' ? 'text-yellow-600' :
                            'text-green-600'
                          }`} />
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{asset.name}</p>
                          <p className="text-sm text-gray-600">
                            {asset.asset_code} • {locations.find(l => l.id === asset.location_id)?.name}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className={`font-semibold ${getMaintenanceStatusColor(maintenanceStatus)}`}>
                          {formatDate(asset.next_maintenance_date!)}
                        </p>
                        <p className="text-xs text-gray-500">
                          Custo YTD: {formatCurrency(asset.maintenance_cost_ytd)}
                        </p>
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Modais */}
      {showAssetForm && (
        <AssetForm
          isOpen={showAssetForm}
          onClose={() => {
            setShowAssetForm(false);
            setEditingAsset(null);
          }}
          onSave={async () => {
            await loadAssetData();
            setShowAssetForm(false);
            setEditingAsset(null);
          }}
          editingAsset={editingAsset}
          categories={categories}
          locations={locations}
        />
      )}

      {showMovementForm && selectedAsset && (
        <AssetMovementForm
          isOpen={showMovementForm}
          onClose={() => {
            setShowMovementForm(false);
            setSelectedAsset(null);
          }}
          onSave={async () => {
            await loadAssetData();
            setShowMovementForm(false);
            setSelectedAsset(null);
          }}
          asset={selectedAsset}
          locations={locations}
        />
      )}

      {showDepreciationCalc && (
        <DepreciationCalculator
          isOpen={showDepreciationCalc}
          onClose={() => setShowDepreciationCalc(false)}
          assets={assets}
        />
      )}
    </div>
  );
}