// Result Center Form - Multi-tenant Enterprise
// Complete form for creating and editing result centers
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

import React, { useState, useEffect } from 'react';
import {
  X,
  Save,
  Building2,
  DollarSign,
  Users,
  Settings,
  Target,
  AlertCircle,
  Plus,
  Trash2
} from 'lucide-react';
import { resultCenterService } from '../../services/resultCenterService';
import type {
  ResultCenter,
  CreateResultCenterRequest,
  UpdateResultCenterRequest,
  ServiceClassificationRule,
  ResultCenterSpecialty
} from '../../types/resultCenter';

interface ResultCenterFormProps {
  userId: string;
  tenantId: string;
  resultCenter?: ResultCenter | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  className?: string;
}

interface FormData {
  name: string;
  code: string;
  description: string;
  specialty: ResultCenterSpecialty | '';
  tuss_category: string;
  tuss_subcategory: string;
  revenue_account_id: string;
  cost_account_id: string;
  profit_margin_target: number;
  manager_id: string;
  responsible_professional_ids: string[];
  is_cost_center: boolean;
  is_profit_center: boolean;
  cost_allocation_method: 'direct' | 'activity_based' | 'proportional';
  service_classification_rules: Array<{
    rule_type: ServiceClassificationRule['rule_type'];
    criteria_value: string;
    criteria_operator: ServiceClassificationRule['criteria_operator'];
    auto_assign: boolean;
    priority: number;
  }>;
}

const initialFormData: FormData = {
  name: '',
  code: '',
  description: '',
  specialty: '',
  tuss_category: '',
  tuss_subcategory: '',
  revenue_account_id: '',
  cost_account_id: '',
  profit_margin_target: 0,
  manager_id: '',
  responsible_professional_ids: [],
  is_cost_center: true,
  is_profit_center: true,
  cost_allocation_method: 'direct',
  service_classification_rules: []
};

export const ResultCenterForm: React.FC<ResultCenterFormProps> = ({
  userId,
  tenantId,
  resultCenter,
  isOpen,
  onClose,
  onSuccess,
  className = ''
}) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [formData, setFormData] = useState<FormData>(initialFormData);
  const [currentTab, setCurrentTab] = useState<'basic' | 'financial' | 'rules'>('basic');

  // Validation state
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (resultCenter) {
      setFormData({
        name: resultCenter.name,
        code: resultCenter.code,
        description: resultCenter.description || '',
        specialty: resultCenter.specialty,
        tuss_category: resultCenter.tuss_category || '',
        tuss_subcategory: resultCenter.tuss_subcategory || '',
        revenue_account_id: resultCenter.revenue_account_id || '',
        cost_account_id: resultCenter.cost_account_id || '',
        profit_margin_target: resultCenter.profit_margin_target || 0,
        manager_id: resultCenter.manager_id || '',
        responsible_professional_ids: resultCenter.responsible_professional_ids || [],
        is_cost_center: resultCenter.is_cost_center,
        is_profit_center: resultCenter.is_profit_center,
        cost_allocation_method: resultCenter.cost_allocation_method || 'direct',
        service_classification_rules: resultCenter.service_classification_rules?.map(rule => ({
          rule_type: rule.rule_type,
          criteria_value: rule.criteria_value,
          criteria_operator: rule.criteria_operator,
          auto_assign: rule.auto_assign,
          priority: rule.priority
        })) || []
      });
    } else {
      setFormData(initialFormData);
    }
    setError(null);
    setFieldErrors({});
  }, [resultCenter, isOpen]);

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Nome é obrigatório';
    }

    if (!formData.code.trim()) {
      errors.code = 'Código é obrigatório';
    } else if (!/^[A-Z0-9-]+$/.test(formData.code)) {
      errors.code = 'Código deve conter apenas letras maiúsculas, números e hifens';
    }

    if (!formData.specialty) {
      errors.specialty = 'Especialidade é obrigatória';
    }

    if (formData.profit_margin_target < 0 || formData.profit_margin_target > 100) {
      errors.profit_margin_target = 'Meta de margem deve estar entre 0% e 100%';
    }

    if (!formData.is_cost_center && !formData.is_profit_center) {
      errors.center_type = 'Selecione pelo menos um tipo de centro';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const requestData = {
        name: formData.name.trim(),
        code: formData.code.trim().toUpperCase(),
        description: formData.description.trim(),
        specialty: formData.specialty as ResultCenterSpecialty,
        tuss_category: formData.tuss_category.trim() || undefined,
        tuss_subcategory: formData.tuss_subcategory.trim() || undefined,
        revenue_account_id: formData.revenue_account_id || undefined,
        cost_account_id: formData.cost_account_id || undefined,
        profit_margin_target: formData.profit_margin_target,
        manager_id: formData.manager_id || undefined,
        responsible_professional_ids: formData.responsible_professional_ids.length > 0 ? formData.responsible_professional_ids : undefined,
        is_cost_center: formData.is_cost_center,
        is_profit_center: formData.is_profit_center,
        cost_allocation_method: formData.cost_allocation_method,
        service_classification_rules: formData.service_classification_rules.length > 0 ? formData.service_classification_rules : undefined
      };

      if (resultCenter) {
        await resultCenterService.updateResultCenter(
          { id: resultCenter.id, ...requestData } as UpdateResultCenterRequest,
          userId,
          tenantId
        );
      } else {
        await resultCenterService.createResultCenter(
          requestData as CreateResultCenterRequest,
          userId,
          tenantId
        );
      }

      onSuccess();
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao salvar centro de resultado');
    } finally {
      setLoading(false);
    }
  };

  const addClassificationRule = () => {
    setFormData({
      ...formData,
      service_classification_rules: [
        ...formData.service_classification_rules,
        {
          rule_type: 'service_name',
          criteria_value: '',
          criteria_operator: 'contains',
          auto_assign: true,
          priority: 50
        }
      ]
    });
  };

  const removeClassificationRule = (index: number) => {
    const rules = [...formData.service_classification_rules];
    rules.splice(index, 1);
    setFormData({ ...formData, service_classification_rules: rules });
  };

  const updateClassificationRule = (index: number, field: string, value: any) => {
    const rules = [...formData.service_classification_rules];
    rules[index] = { ...rules[index], [field]: value };
    setFormData({ ...formData, service_classification_rules: rules });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] overflow-hidden ${className}`}>
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <Building2 className="h-6 w-6 text-blue-600 mr-3" />
            <h2 className="text-xl font-semibold text-gray-900">
              {resultCenter ? 'Editar Centro de Resultado' : 'Novo Centro de Resultado'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="h-5 w-5 text-gray-500" />
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex px-6">
            <button
              onClick={() => setCurrentTab('basic')}
              className={`py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                currentTab === 'basic'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Informações Básicas
            </button>
            <button
              onClick={() => setCurrentTab('financial')}
              className={`py-4 px-1 border-b-2 font-medium text-sm mr-8 ${
                currentTab === 'financial'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Configuração Financeira
            </button>
            <button
              onClick={() => setCurrentTab('rules')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                currentTab === 'rules'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              Regras de Classificação
            </button>
          </nav>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col h-full">
          <div className="flex-1 overflow-y-auto p-6">
            {error && (
              <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
                  <span className="text-red-800">{error}</span>
                </div>
              </div>
            )}

            {/* Basic Information Tab */}
            {currentTab === 'basic' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className={`w-full border rounded-lg px-3 py-2 ${
                        fieldErrors.name ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ex: Ortodontia"
                    />
                    {fieldErrors.name && (
                      <p className="text-red-600 text-sm mt-1">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Código *
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                      className={`w-full border rounded-lg px-3 py-2 ${
                        fieldErrors.code ? 'border-red-300' : 'border-gray-300'
                      }`}
                      placeholder="Ex: ODO-001"
                    />
                    {fieldErrors.code && (
                      <p className="text-red-600 text-sm mt-1">{fieldErrors.code}</p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Descrição
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    placeholder="Descrição detalhada do centro de resultado"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Especialidade *
                    </label>
                    <select
                      value={formData.specialty}
                      onChange={(e) => setFormData({ ...formData, specialty: e.target.value as ResultCenterSpecialty })}
                      className={`w-full border rounded-lg px-3 py-2 ${
                        fieldErrors.specialty ? 'border-red-300' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Selecione...</option>
                      <option value="odontologia">Odontologia</option>
                      <option value="medicina">Medicina</option>
                      <option value="fisioterapia">Fisioterapia</option>
                      <option value="fonoaudiologia">Fonoaudiologia</option>
                      <option value="radiologia">Radiologia</option>
                    </select>
                    {fieldErrors.specialty && (
                      <p className="text-red-600 text-sm mt-1">{fieldErrors.specialty}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Categoria TUSS
                    </label>
                    <input
                      type="text"
                      value={formData.tuss_category}
                      onChange={(e) => setFormData({ ...formData, tuss_category: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      placeholder="Ex: Ortodontia e Ortopedia Funcional"
                    />
                  </div>
                </div>

                {/* Center Types */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Tipo de Centro *
                  </label>
                  <div className="space-y-3">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_cost_center}
                        onChange={(e) => setFormData({ ...formData, is_cost_center: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-3 text-sm text-gray-700">Centro de Custo</span>
                    </label>
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={formData.is_profit_center}
                        onChange={(e) => setFormData({ ...formData, is_profit_center: e.target.checked })}
                        className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="ml-3 text-sm text-gray-700">Centro de Lucro</span>
                    </label>
                  </div>
                  {fieldErrors.center_type && (
                    <p className="text-red-600 text-sm mt-1">{fieldErrors.center_type}</p>
                  )}
                </div>
              </div>
            )}

            {/* Financial Configuration Tab */}
            {currentTab === 'financial' && (
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Meta de Margem de Lucro (%)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.1"
                      value={formData.profit_margin_target}
                      onChange={(e) => setFormData({ ...formData, profit_margin_target: parseFloat(e.target.value) || 0 })}
                      className={`w-full border rounded-lg px-3 py-2 pr-10 ${
                        fieldErrors.profit_margin_target ? 'border-red-300' : 'border-gray-300'
                      }`}
                    />
                    <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500">%</span>
                  </div>
                  {fieldErrors.profit_margin_target && (
                    <p className="text-red-600 text-sm mt-1">{fieldErrors.profit_margin_target}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Método de Alocação de Custos
                  </label>
                  <select
                    value={formData.cost_allocation_method}
                    onChange={(e) => setFormData({ ...formData, cost_allocation_method: e.target.value as any })}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="direct">Alocação Direta</option>
                    <option value="activity_based">Baseado em Atividade (ABC)</option>
                    <option value="proportional">Proporcional</option>
                  </select>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Conta de Receita
                    </label>
                    <select
                      value={formData.revenue_account_id}
                      onChange={(e) => setFormData({ ...formData, revenue_account_id: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      <option value="">Selecionar conta...</option>
                      {/* Would be populated from chart of accounts */}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Conta de Custo
                    </label>
                    <select
                      value={formData.cost_account_id}
                      onChange={(e) => setFormData({ ...formData, cost_account_id: e.target.value })}
                      className="w-full border border-gray-300 rounded-lg px-3 py-2"
                    >
                      <option value="">Selecionar conta...</option>
                      {/* Would be populated from chart of accounts */}
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Classification Rules Tab */}
            {currentTab === 'rules' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900">Regras de Classificação</h3>
                    <p className="text-sm text-gray-600">
                      Configure regras para classificação automática de serviços neste centro
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={addClassificationRule}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    Adicionar Regra
                  </button>
                </div>

                {formData.service_classification_rules.length === 0 ? (
                  <div className="text-center py-8 text-gray-500">
                    <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p>Nenhuma regra configurada</p>
                    <p className="text-sm">Adicione regras para classificação automática de serviços</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {formData.service_classification_rules.map((rule, index) => (
                      <div key={index} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex justify-between items-start mb-4">
                          <h4 className="font-medium text-gray-900">Regra #{index + 1}</h4>
                          <button
                            type="button"
                            onClick={() => removeClassificationRule(index)}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Tipo de Regra
                            </label>
                            <select
                              value={rule.rule_type}
                              onChange={(e) => updateClassificationRule(index, 'rule_type', e.target.value)}
                              className="w-full border border-gray-300 rounded px-3 py-2"
                            >
                              <option value="tuss_code">Código TUSS</option>
                              <option value="service_name">Nome do Serviço</option>
                              <option value="specialty">Especialidade</option>
                              <option value="procedure_type">Tipo de Procedimento</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Operador
                            </label>
                            <select
                              value={rule.criteria_operator}
                              onChange={(e) => updateClassificationRule(index, 'criteria_operator', e.target.value)}
                              className="w-full border border-gray-300 rounded px-3 py-2"
                            >
                              <option value="equals">Igual</option>
                              <option value="contains">Contém</option>
                              <option value="starts_with">Inicia com</option>
                              <option value="regex">Regex</option>
                            </select>
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Valor
                            </label>
                            <input
                              type="text"
                              value={rule.criteria_value}
                              onChange={(e) => updateClassificationRule(index, 'criteria_value', e.target.value)}
                              className="w-full border border-gray-300 rounded px-3 py-2"
                              placeholder="Valor para comparação"
                            />
                          </div>

                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              Prioridade
                            </label>
                            <input
                              type="number"
                              min="1"
                              max="999"
                              value={rule.priority}
                              onChange={(e) => updateClassificationRule(index, 'priority', parseInt(e.target.value) || 1)}
                              className="w-full border border-gray-300 rounded px-3 py-2"
                            />
                          </div>

                          <div className="flex items-center">
                            <label className="flex items-center">
                              <input
                                type="checkbox"
                                checked={rule.auto_assign}
                                onChange={(e) => updateClassificationRule(index, 'auto_assign', e.target.checked)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <span className="ml-2 text-sm text-gray-700">Atribuição Automática</span>
                            </label>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex justify-end items-center gap-3 p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              disabled={loading}
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors flex items-center disabled:opacity-50"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Salvando...
                </>
              ) : (
                <>
                  <Save className="h-4 w-4 mr-2" />
                  {resultCenter ? 'Atualizar' : 'Criar'} Centro
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
