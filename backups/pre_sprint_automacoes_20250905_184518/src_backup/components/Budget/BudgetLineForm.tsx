import React, { useState, useEffect } from 'react';
import { X, Save, Calculator, Target } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { BudgetLine } from '../../types/enterprise';

interface BudgetLineFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  budgetId: string;
  editingLine?: BudgetLine | null;
  costCenters: any[];
}

export default function BudgetLineForm({ 
  isOpen, 
  onClose, 
  onSave, 
  budgetId, 
  editingLine, 
  costCenters 
}: BudgetLineFormProps) {
  const [loading, setLoading] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    cost_center_id: '',
    account_id: '',
    category_id: '',
    line_type: 'DESPESA' as 'RECEITA' | 'DESPESA' | 'INVESTIMENTO',
    description: '',
    // Valores mensais
    jan_budget: 0, feb_budget: 0, mar_budget: 0, apr_budget: 0,
    may_budget: 0, jun_budget: 0, jul_budget: 0, aug_budget: 0,
    sep_budget: 0, oct_budget: 0, nov_budget: 0, dec_budget: 0,
    // Controles
    responsible_user_id: '',
    approval_required: false,
    approval_limit: 0,
    notes: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (editingLine) {
        populateForm(editingLine);
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingLine]);

  const loadFormData = async () => {
    try {
      const [accountsData, categoriesData] = await Promise.all([
        FinancialService.getChartOfAccounts(),
        FinancialService.getFinancialCategories()
      ]);
      
      setAccounts(accountsData);
      setCategories(categoriesData);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const populateForm = (line: BudgetLine) => {
    setFormData({
      cost_center_id: line.cost_center_id,
      account_id: line.account_id,
      category_id: line.category_id || '',
      line_type: line.line_type,
      description: line.description,
      jan_budget: line.jan_budget,
      feb_budget: line.feb_budget,
      mar_budget: line.mar_budget,
      apr_budget: line.apr_budget,
      may_budget: line.may_budget,
      jun_budget: line.jun_budget,
      jul_budget: line.jul_budget,
      aug_budget: line.aug_budget,
      sep_budget: line.sep_budget,
      oct_budget: line.oct_budget,
      nov_budget: line.nov_budget,
      dec_budget: line.dec_budget,
      responsible_user_id: line.responsible_user_id || '',
      approval_required: line.approval_required,
      approval_limit: line.approval_limit || 0,
      notes: line.notes || ''
    });
  };

  const resetForm = () => {
    setFormData({
      cost_center_id: '',
      account_id: '',
      category_id: '',
      line_type: 'DESPESA',
      description: '',
      jan_budget: 0, feb_budget: 0, mar_budget: 0, apr_budget: 0,
      may_budget: 0, jun_budget: 0, jul_budget: 0, aug_budget: 0,
      sep_budget: 0, oct_budget: 0, nov_budget: 0, dec_budget: 0,
      responsible_user_id: '',
      approval_required: false,
      approval_limit: 0,
      notes: ''
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.description.trim()) {
      newErrors.description = 'Descrição é obrigatória';
    }

    if (!formData.cost_center_id) {
      newErrors.cost_center_id = 'Centro de custo é obrigatório';
    }

    if (!formData.account_id) {
      newErrors.account_id = 'Conta contábil é obrigatória';
    }

    const totalBudget = Object.keys(formData)
      .filter(key => key.endsWith('_budget'))
      .reduce((acc, key) => acc + (formData as any)[key], 0);

    if (totalBudget <= 0) {
      newErrors.budget_values = 'Pelo menos um mês deve ter valor orçado';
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
      setLoading(true);

      // Calcular totais
      const totalBudget = Object.keys(formData)
        .filter(key => key.endsWith('_budget'))
        .reduce((acc, key) => acc + (formData as any)[key], 0);

      const lineData = {
        ...formData,
        budget_id: budgetId,
        total_budget: totalBudget,
        total_actual: 0,
        variance_amount: -totalBudget,
        variance_percent: -100,
        // Valores realizados zerados (serão preenchidos conforme execução)
        jan_actual: 0, feb_actual: 0, mar_actual: 0, apr_actual: 0,
        may_actual: 0, jun_actual: 0, jul_actual: 0, aug_actual: 0,
        sep_actual: 0, oct_actual: 0, nov_actual: 0, dec_actual: 0
      };

      if (editingLine) {
        await FinancialService.updateBudgetLine(editingLine.id, lineData);
      } else {
        await FinancialService.createBudgetLine(lineData);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao salvar linha orçamentária:', error);
      setErrors({ general: 'Erro ao salvar linha orçamentária' });
    } finally {
      setLoading(false);
    }
  };

  const distributeEqually = () => {
    const totalBudget = Object.keys(formData)
      .filter(key => key.endsWith('_budget'))
      .reduce((acc, key) => acc + (formData as any)[key], 0);
    
    const monthlyValue = Math.round(totalBudget / 12 * 100) / 100;
    
    setFormData(prev => ({
      ...prev,
      jan_budget: monthlyValue, feb_budget: monthlyValue, mar_budget: monthlyValue,
      apr_budget: monthlyValue, may_budget: monthlyValue, jun_budget: monthlyValue,
      jul_budget: monthlyValue, aug_budget: monthlyValue, sep_budget: monthlyValue,
      oct_budget: monthlyValue, nov_budget: monthlyValue, dec_budget: monthlyValue
    }));
  };

  const copyFromPreviousMonth = (month: string) => {
    const months = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
    const currentIndex = months.indexOf(month);
    
    if (currentIndex > 0) {
      const previousMonth = months[currentIndex - 1];
      const previousValue = (formData as any)[`${previousMonth}_budget`];
      
      setFormData(prev => ({
        ...prev,
        [`${month}_budget`]: previousValue
      }));
    }
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const monthFields = [
    'jan', 'feb', 'mar', 'apr', 'may', 'jun',
    'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
  ];

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingLine ? 'Editar Linha Orçamentária' : 'Nova Linha Orçamentária'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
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
                  Descrição *
                </label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.description ? 'border-red-500' : 'border-gray-300'
                  }`}
                  placeholder="Ex: Salários e Encargos Sociais"
                  required
                />
                {errors.description && <p className="text-red-500 text-xs mt-1">{errors.description}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo *
                </label>
                <select
                  value={formData.line_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, line_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="RECEITA">Receita</option>
                  <option value="DESPESA">Despesa</option>
                  <option value="INVESTIMENTO">Investimento</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Centro de Custo *
                </label>
                <select
                  value={formData.cost_center_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, cost_center_id: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.cost_center_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione o centro de custo</option>
                  {costCenters.map(center => (
                    <option key={center.id} value={center.id}>
                      {center.code} - {center.name}
                    </option>
                  ))}
                </select>
                {errors.cost_center_id && <p className="text-red-500 text-xs mt-1">{errors.cost_center_id}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conta Contábil *
                </label>
                <select
                  value={formData.account_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, account_id: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.account_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione a conta contábil</option>
                  {accounts
                    .filter(account => account.accepts_entry)
                    .map(account => (
                      <option key={account.id} value={account.id}>
                        {account.code} - {account.name}
                      </option>
                    ))}
                </select>
                {errors.account_id && <p className="text-red-500 text-xs mt-1">{errors.account_id}</p>}
              </div>
            </div>
          </div>

          {/* Valores mensais */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h4 className="font-medium text-gray-900">Valores Mensais</h4>
              <div className="flex space-x-2">
                <button
                  type="button"
                  onClick={distributeEqually}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm"
                >
                  Distribuir Igualmente
                </button>
              </div>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {monthFields.map((month, index) => (
                <div key={month}>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {monthNames[index]}
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      step="0.01"
                      value={(formData as any)[`${month}_budget`]}
                      onChange={(e) => setFormData(prev => ({
                        ...prev,
                        [`${month}_budget`]: parseFloat(e.target.value) || 0
                      }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                    {index > 0 && (
                      <button
                        type="button"
                        onClick={() => copyFromPreviousMonth(month)}
                        className="absolute right-1 top-1 text-gray-400 hover:text-gray-600 p-1"
                        title="Copiar do mês anterior"
                      >
                        <Calculator className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
            
            {errors.budget_values && <p className="text-red-500 text-xs mt-1">{errors.budget_values}</p>}
            
            <div className="mt-4 p-3 bg-blue-50 rounded-lg">
              <div className="flex justify-between items-center">
                <span className="font-medium text-blue-900">Total Anual:</span>
                <span className="text-xl font-bold text-blue-600">
                  {new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(
                    Object.keys(formData)
                      .filter(key => key.endsWith('_budget'))
                      .reduce((acc, key) => acc + (formData as any)[key], 0)
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Controles e aprovações */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Controles e Aprovações</h4>
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="approval_required"
                  checked={formData.approval_required}
                  onChange={(e) => setFormData(prev => ({ ...prev, approval_required: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="approval_required" className="text-sm text-gray-700">
                  Requer aprovação para execução
                </label>
              </div>

              {formData.approval_required && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Limite para Aprovação Automática
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.approval_limit}
                    onChange={(e) => setFormData(prev => ({ ...prev, approval_limit: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="Valor acima do qual requer aprovação manual"
                  />
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Observações sobre esta linha orçamentária..."
                />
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
                  <span>{editingLine ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}