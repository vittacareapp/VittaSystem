import React, { useState, useEffect } from 'react';
import { X, Save, Package, Calendar, DollarSign, MapPin, User } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { Asset, AssetCategory } from '../../types/enterprise';

interface AssetFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingAsset?: Asset | null;
  categories: AssetCategory[];
  locations: any[];
}

export default function AssetForm({ 
  isOpen, 
  onClose, 
  onSave, 
  editingAsset, 
  categories, 
  locations 
}: AssetFormProps) {
  const [loading, setLoading] = useState(false);
  const [suppliers, setSuppliers] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    asset_code: '',
    name: '',
    description: '',
    category_id: '',
    subcategory: '',
    acquisition_date: new Date().toISOString().split('T')[0],
    acquisition_value: 0,
    depreciation_method: 'LINEAR' as const,
    useful_life_years: 10,
    residual_value: 0,
    location_id: '',
    responsible_user_id: '',
    department_id: '',
    condition: 'NOVO' as const,
    ncm_code: '',
    serial_number: '',
    model: '',
    brand: '',
    supplier_id: '',
    invoice_number: '',
    insurance_value: 0,
    insurance_company: '',
    insurance_policy: '',
    warranty_end_date: '',
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (editingAsset) {
        populateForm(editingAsset);
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingAsset]);

  const loadFormData = async () => {
    try {
      const [suppliersData, usersData] = await Promise.all([
        FinancialService.getSuppliers(),
        FinancialService.getUsers()
      ]);
      
      setSuppliers(suppliersData);
      setUsers(usersData);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const populateForm = (asset: Asset) => {
    setFormData({
      asset_code: asset.asset_code,
      name: asset.name,
      description: asset.description || '',
      category_id: asset.category_id,
      subcategory: asset.subcategory || '',
      acquisition_date: asset.acquisition_date,
      acquisition_value: asset.acquisition_value,
      depreciation_method: asset.depreciation_method,
      useful_life_years: asset.useful_life_years,
      residual_value: asset.residual_value,
      location_id: asset.location_id || '',
      responsible_user_id: asset.responsible_user_id || '',
      department_id: asset.department_id || '',
      condition: asset.condition,
      ncm_code: asset.ncm_code || '',
      serial_number: asset.serial_number || '',
      model: asset.model || '',
      brand: asset.brand || '',
      supplier_id: asset.supplier_id || '',
      invoice_number: asset.invoice_number || '',
      insurance_value: asset.insurance_value || 0,
      insurance_company: asset.insurance_company || '',
      insurance_policy: asset.insurance_policy || '',
      warranty_end_date: asset.warranty_end_date || '',
      notes: asset.notes || ''
    });
  };

  const resetForm = () => {
    setFormData({
      asset_code: '',
      name: '',
      description: '',
      category_id: '',
      subcategory: '',
      acquisition_date: new Date().toISOString().split('T')[0],
      acquisition_value: 0,
      depreciation_method: 'LINEAR',
      useful_life_years: 10,
      residual_value: 0,
      location_id: '',
      responsible_user_id: '',
      department_id: '',
      condition: 'NOVO',
      ncm_code: '',
      serial_number: '',
      model: '',
      brand: '',
      supplier_id: '',
      invoice_number: '',
      insurance_value: 0,
      insurance_company: '',
      insurance_policy: '',
      warranty_end_date: '',
      notes: ''
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.asset_code.trim()) {
      newErrors.asset_code = 'Código é obrigatório';
    }

    if (!formData.category_id) {
      newErrors.category_id = 'Categoria é obrigatória';
    }

    if (formData.acquisition_value <= 0) {
      newErrors.acquisition_value = 'Valor de aquisição deve ser maior que zero';
    }

    if (formData.useful_life_years <= 0) {
      newErrors.useful_life_years = 'Vida útil deve ser maior que zero';
    }

    if (formData.residual_value >= formData.acquisition_value) {
      newErrors.residual_value = 'Valor residual deve ser menor que o valor de aquisição';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateDepreciation = () => {
    const depreciableValue = formData.acquisition_value - formData.residual_value;
    const monthlyDepreciation = depreciableValue / (formData.useful_life_years * 12);
    return monthlyDepreciation;
  };

  const handleCategoryChange = (categoryId: string) => {
    const category = categories.find(c => c.id === categoryId);
    if (category) {
      setFormData(prev => ({
        ...prev,
        category_id: categoryId,
        useful_life_years: category.useful_life_default_years
      }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const monthlyDepreciation = calculateDepreciation();
      const useful_life_months = formData.useful_life_years * 12;
      
      const assetData = {
        ...formData,
        useful_life_months,
        monthly_depreciation: monthlyDepreciation,
        current_value: formData.acquisition_value, // Valor inicial igual ao de aquisição
        accumulated_depreciation: 0, // Inicia zerado
        maintenance_cost_ytd: 0,
        inventory_status: 'PENDENTE' as const,
        status: 'ATIVO' as const
      };

      if (editingAsset) {
        await FinancialService.updateAsset(editingAsset.id, assetData);
      } else {
        await FinancialService.createAsset(assetData);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao salvar ativo:', error);
      setErrors({ general: 'Erro ao salvar ativo' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingAsset ? 'Editar Ativo' : 'Novo Ativo'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados básicos */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados Básicos</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Código do Ativo *
                </label>
                <input
                  type="text"
                  value={formData.asset_code}
                  onChange={(e) => setFormData(prev => ({ ...prev, asset_code: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.asset_code ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: EQ-001"
                  required
                />
                {errors.asset_code && <p className="text-red-500 text-xs mt-1">{errors.asset_code}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Ativo *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: Equipamento de Raio-X"
                  required
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descrição detalhada do ativo..."
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Categoria *
                </label>
                <select
                  value={formData.category_id}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.category_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione a categoria</option>
                  {categories.map(category => (
                    <option key={category.id} value={category.id}>
                      {category.code} - {category.name}
                    </option>
                  ))}
                </select>
                {errors.category_id && <p className="text-red-500 text-xs mt-1">{errors.category_id}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Subcategoria
                </label>
                <input
                  type="text"
                  value={formData.subcategory}
                  onChange={(e) => setFormData(prev => ({ ...prev, subcategory: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: Equipamentos de Diagnóstico"
                />
              </div>
            </div>
          </div>

          {/* Dados financeiros */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados Financeiros</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data de Aquisição *
                </label>
                <input
                  type="date"
                  value={formData.acquisition_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, acquisition_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor de Aquisição *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.acquisition_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, acquisition_value: parseFloat(e.target.value) || 0 }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.acquisition_value ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.acquisition_value && <p className="text-red-500 text-xs mt-1">{errors.acquisition_value}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor Residual
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.residual_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, residual_value: parseFloat(e.target.value) || 0 }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.residual_value ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.residual_value && <p className="text-red-500 text-xs mt-1">{errors.residual_value}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Método de Depreciação
                </label>
                <select
                  value={formData.depreciation_method}
                  onChange={(e) => setFormData(prev => ({ ...prev, depreciation_method: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="LINEAR">Linear</option>
                  <option value="ACELERADA">Acelerada</option>
                  <option value="SOMA_DIGITOS">Soma dos Dígitos</option>
                  <option value="UNIDADES_PRODUCAO">Unidades de Produção</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Vida Útil (anos) *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.useful_life_years}
                  onChange={(e) => setFormData(prev => ({ ...prev, useful_life_years: parseInt(e.target.value) || 1 }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.useful_life_years ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.useful_life_years && <p className="text-red-500 text-xs mt-1">{errors.useful_life_years}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Depreciação Mensal (Calculada)
                </label>
                <input
                  type="text"
                  value={new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(calculateDepreciation())}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
            </div>
          </div>

          {/* Localização e responsabilidade */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Localização e Responsabilidade</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Localização
                </label>
                <select
                  value={formData.location_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, location_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione a localização</option>
                  {locations.map(location => (
                    <option key={location.id} value={location.id}>
                      {location.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Responsável
                </label>
                <select
                  value={formData.responsible_user_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, responsible_user_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione o responsável</option>
                  {users.map(user => (
                    <option key={user.id} value={user.id}>
                      {user.first_name} {user.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condição
                </label>
                <select
                  value={formData.condition}
                  onChange={(e) => setFormData(prev => ({ ...prev, condition: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="NOVO">Novo</option>
                  <option value="BOM">Bom</option>
                  <option value="REGULAR">Regular</option>
                  <option value="RUIM">Ruim</option>
                  <option value="INUTILIZADO">Inutilizado</option>
                </select>
              </div>
            </div>
          </div>

          {/* Dados do produto */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados do Produto</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Marca
                </label>
                <input
                  type="text"
                  value={formData.brand}
                  onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modelo
                </label>
                <input
                  type="text"
                  value={formData.model}
                  onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número de Série
                </label>
                <input
                  type="text"
                  value={formData.serial_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, serial_number: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Código NCM
                </label>
                <input
                  type="text"
                  value={formData.ncm_code}
                  onChange={(e) => setFormData(prev => ({ ...prev, ncm_code: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: 9022.14.00"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fornecedor
                </label>
                <select
                  value={formData.supplier_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, supplier_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione o fornecedor</option>
                  {suppliers.map(supplier => (
                    <option key={supplier.id} value={supplier.id}>
                      {supplier.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número da NF
                </label>
                <input
                  type="text"
                  value={formData.invoice_number}
                  onChange={(e) => setFormData(prev => ({ ...prev, invoice_number: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: NF-001234"
                />
              </div>
            </div>
          </div>

          {/* Seguro e garantia */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Seguro e Garantia</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor do Seguro
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.insurance_value}
                  onChange={(e) => setFormData(prev => ({ ...prev, insurance_value: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Seguradora
                </label>
                <input
                  type="text"
                  value={formData.insurance_company}
                  onChange={(e) => setFormData(prev => ({ ...prev, insurance_company: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Apólice
                </label>
                <input
                  type="text"
                  value={formData.insurance_policy}
                  onChange={(e) => setFormData(prev => ({ ...prev, insurance_policy: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Fim da Garantia
                </label>
                <input
                  type="date"
                  value={formData.warranty_end_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, warranty_end_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Observações sobre o ativo..."
            />
          </div>

          {/* Preview da depreciação */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Cálculo de Depreciação</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Valor Depreciável:</span>
                <p className="font-semibold">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(formData.acquisition_value - formData.residual_value)}
                </p>
              </div>
              <div>
                <span className="text-blue-700">Depreciação Mensal:</span>
                <p className="font-semibold">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(calculateDepreciation())}
                </p>
              </div>
              <div>
                <span className="text-blue-700">Depreciação Anual:</span>
                <p className="font-semibold">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(calculateDepreciation() * 12)}
                </p>
              </div>
              <div>
                <span className="text-blue-700">Vida Útil:</span>
                <p className="font-semibold">{formData.useful_life_years} anos</p>
              </div>
            </div>
          </div>

          {/* Erro geral */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{editingAsset ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}