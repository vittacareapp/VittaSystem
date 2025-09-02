// Service Classification Rules - Multi-tenant Enterprise
// Advanced management for automatic service classification rules
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

import React, { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  Plus,
  Edit,
  Trash2,
  Search,
  Filter,
  AlertCircle,
  CheckCircle,
  Target,
  Zap,
  ArrowUp,
  ArrowDown,
  PlayCircle,
  PauseCircle
} from 'lucide-react';
import { resultCenterService } from '../../services/resultCenterService';
import type {
  ServiceClassificationRule,
  ResultCenter,
  ClassificationRuleType,
  ClassificationOperator
} from '../../types/resultCenter';

interface ServiceClassificationRulesProps {
  userId: string;
  tenantId: string;
  className?: string;
}

interface RuleWithCenter extends ServiceClassificationRule {
  result_center?: ResultCenter;
}

export const ServiceClassificationRules: React.FC<ServiceClassificationRulesProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [rules, setRules] = useState<RuleWithCenter[]>([]);
  const [resultCenters, setResultCenters] = useState<ResultCenter[]>([]);
  
  // UI States
  const [searchTerm, setSearchTerm] = useState('');
  const [filterByCenter, setFilterByCenter] = useState<string>('');
  const [filterByType, setFilterByType] = useState<ClassificationRuleType | ''>('');
  const [filterByStatus, setFilterByStatus] = useState<'all' | 'active' | 'inactive'>('all');
  const [selectedRule, setSelectedRule] = useState<RuleWithCenter | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [testResults, setTestResults] = useState<Array<{
    rule_id: string;
    test_input: string;
    is_match: boolean;
  }>>([]);

  // Form state for rule creation/editing
  const [formData, setFormData] = useState<{
    result_center_id: string;
    rule_type: ClassificationRuleType;
    criteria_value: string;
    criteria_operator: ClassificationOperator;
    auto_assign: boolean;
    priority: number;
    active: boolean;
  }>({
    result_center_id: '',
    rule_type: 'service_name',
    criteria_value: '',
    criteria_operator: 'contains',
    auto_assign: true,
    priority: 50,
    active: true
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Load result centers and rules
      const [centersResponse] = await Promise.all([
        resultCenterService.getResultCenters({}, userId, tenantId, 1000, 0)
      ]);

      setResultCenters(centersResponse.data);

      // Mock classification rules data for now
      // In real implementation, this would come from a specific endpoint
      const mockRules: RuleWithCenter[] = [
        {
          id: 'rule-1',
          result_center_id: centersResponse.data[0]?.id || '',
          tenant_id: tenantId,
          rule_type: 'tuss_code',
          criteria_value: '31401',
          criteria_operator: 'starts_with',
          auto_assign: true,
          priority: 100,
          active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          result_center: centersResponse.data[0]
        },
        {
          id: 'rule-2',
          result_center_id: centersResponse.data[1]?.id || '',
          tenant_id: tenantId,
          rule_type: 'service_name',
          criteria_value: 'implante',
          criteria_operator: 'contains',
          auto_assign: true,
          priority: 90,
          active: true,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          result_center: centersResponse.data[1]
        }
      ];

      setRules(mockRules);
    } catch (err) {
      console.error('Error loading classification rules:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar regras');
    } finally {
      setLoading(false);
    }
  };

  const filteredRules = rules.filter(rule => {
    if (searchTerm && !rule.criteria_value.toLowerCase().includes(searchTerm.toLowerCase())) {
      return false;
    }
    if (filterByCenter && rule.result_center_id !== filterByCenter) {
      return false;
    }
    if (filterByType && rule.rule_type !== filterByType) {
      return false;
    }
    if (filterByStatus === 'active' && !rule.active) {
      return false;
    }
    if (filterByStatus === 'inactive' && rule.active) {
      return false;
    }
    return true;
  });

  const getRuleTypeLabel = (type: ClassificationRuleType): string => {
    const labels = {
      tuss_code: 'Código TUSS',
      service_name: 'Nome Serviço',
      specialty: 'Especialidade',
      procedure_type: 'Tipo Procedimento',
      custom: 'Customizada'
    };
    return labels[type] || type;
  };

  const getOperatorLabel = (operator: ClassificationOperator): string => {
    const labels = {
      equals: 'Igual',
      contains: 'Contém',
      starts_with: 'Inicia com',
      regex: 'Regex'
    };
    return labels[operator] || operator;
  };

  const testRule = async (rule: RuleWithCenter, testInput: string) => {
    // Simulate rule testing logic
    let isMatch = false;
    
    switch (rule.rule_type) {
      case 'tuss_code':
        if (rule.criteria_operator === 'starts_with') {
          isMatch = testInput.startsWith(rule.criteria_value);
        } else if (rule.criteria_operator === 'contains') {
          isMatch = testInput.includes(rule.criteria_value);
        } else if (rule.criteria_operator === 'equals') {
          isMatch = testInput === rule.criteria_value;
        }
        break;
      case 'service_name':
        const normalizedInput = testInput.toLowerCase();
        const normalizedCriteria = rule.criteria_value.toLowerCase();
        
        if (rule.criteria_operator === 'contains') {
          isMatch = normalizedInput.includes(normalizedCriteria);
        } else if (rule.criteria_operator === 'starts_with') {
          isMatch = normalizedInput.startsWith(normalizedCriteria);
        } else if (rule.criteria_operator === 'equals') {
          isMatch = normalizedInput === normalizedCriteria;
        }
        break;
      // Add other rule types as needed
    }

    setTestResults(prev => [
      ...prev.filter(r => r.rule_id !== rule.id),
      {
        rule_id: rule.id,
        test_input: testInput,
        is_match: isMatch
      }
    ]);
  };

  const toggleRuleStatus = async (ruleId: string, active: boolean) => {
    try {
      // In real implementation, this would call the API
      setRules(prev => prev.map(rule => 
        rule.id === ruleId ? { ...rule, active } : rule
      ));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar status da regra');
    }
  };

  const updateRulePriority = async (ruleId: string, direction: 'up' | 'down') => {
    try {
      // In real implementation, this would call the API
      setRules(prev => prev.map(rule => {
        if (rule.id === ruleId) {
          const newPriority = direction === 'up' ? rule.priority + 10 : rule.priority - 10;
          return { ...rule, priority: Math.max(1, Math.min(999, newPriority)) };
        }
        return rule;
      }));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao alterar prioridade da regra');
    }
  };

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Regras de Classificação</h1>
          <p className="text-gray-600 mt-1">
            Configure regras automáticas para classificação de serviços nos centros de resultado
          </p>
        </div>
        
        <button
          onClick={() => {
            setSelectedRule(null);
            setShowForm(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
        >
          <Plus className="h-4 w-4 mr-2" />
          Nova Regra
        </button>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Buscar
            </label>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <input
                type="text"
                placeholder="Buscar por critério..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Centro de Resultado
            </label>
            <select
              value={filterByCenter}
              onChange={(e) => setFilterByCenter(e.target.value)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="">Todos os centros</option>
              {resultCenters.map(center => (
                <option key={center.id} value={center.id}>
                  {center.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Regra
            </label>
            <select
              value={filterByType}
              onChange={(e) => setFilterByType(e.target.value as ClassificationRuleType)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="">Todos os tipos</option>
              <option value="tuss_code">Código TUSS</option>
              <option value="service_name">Nome Serviço</option>
              <option value="specialty">Especialidade</option>
              <option value="procedure_type">Tipo Procedimento</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Status
            </label>
            <select
              value={filterByStatus}
              onChange={(e) => setFilterByStatus(e.target.value as any)}
              className="w-full border border-gray-300 rounded-lg px-3 py-2"
            >
              <option value="all">Todos</option>
              <option value="active">Ativas</option>
              <option value="inactive">Inativas</option>
            </select>
          </div>
        </div>
      </div>

      {/* Rules List */}
      <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
        {filteredRules.length === 0 ? (
          <div className="text-center py-12">
            <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              Nenhuma regra encontrada
            </h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterByCenter || filterByType
                ? 'Tente ajustar os filtros'
                : 'Comece criando sua primeira regra de classificação'
              }
            </p>
            <button
              onClick={() => {
                setSelectedRule(null);
                setShowForm(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Criar Primeira Regra
            </button>
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            {filteredRules
              .sort((a, b) => b.priority - a.priority)
              .map((rule) => {
                const testResult = testResults.find(r => r.rule_id === rule.id);
                
                return (
                  <div key={rule.id} className="p-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-3 h-3 rounded-full ${rule.active ? 'bg-green-500' : 'bg-gray-400'}`} />
                          <h3 className="text-lg font-medium text-gray-900">
                            {rule.result_center?.name || 'Centro não encontrado'}
                          </h3>
                          <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded font-medium">
                            {getRuleTypeLabel(rule.rule_type)}
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded">
                            Prioridade {rule.priority}
                          </span>
                          {rule.auto_assign && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded flex items-center">
                              <Zap className="h-3 w-3 mr-1" />
                              Auto
                            </span>
                          )}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>
                            <strong>{getOperatorLabel(rule.criteria_operator)}</strong>: "{rule.criteria_value}"
                          </span>
                          {testResult && (
                            <div className={`flex items-center ${testResult.is_match ? 'text-green-600' : 'text-red-600'}`}>
                              {testResult.is_match ? (
                                <CheckCircle className="h-4 w-4 mr-1" />
                              ) : (
                                <AlertCircle className="h-4 w-4 mr-1" />
                              )}
                              Teste: {testResult.is_match ? 'Match' : 'No match'}
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 ml-4">
                        {/* Test Input */}
                        <div className="flex items-center gap-1">
                          <input
                            type="text"
                            placeholder="Testar..."
                            className="w-24 text-xs border border-gray-300 rounded px-2 py-1"
                            onKeyPress={(e) => {
                              if (e.key === 'Enter') {
                                testRule(rule, (e.target as HTMLInputElement).value);
                              }
                            }}
                          />
                          <button
                            onClick={() => {
                              const input = (document.querySelector(`input[placeholder="Testar..."]`) as HTMLInputElement);
                              if (input?.value) {
                                testRule(rule, input.value);
                              }
                            }}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="Testar regra"
                          >
                            <PlayCircle className="h-4 w-4" />
                          </button>
                        </div>

                        {/* Priority Controls */}
                        <div className="flex flex-col">
                          <button
                            onClick={() => updateRulePriority(rule.id, 'up')}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="Aumentar prioridade"
                          >
                            <ArrowUp className="h-3 w-3" />
                          </button>
                          <button
                            onClick={() => updateRulePriority(rule.id, 'down')}
                            className="p-1 text-gray-400 hover:text-blue-600"
                            title="Diminuir prioridade"
                          >
                            <ArrowDown className="h-3 w-3" />
                          </button>
                        </div>

                        {/* Status Toggle */}
                        <button
                          onClick={() => toggleRuleStatus(rule.id, !rule.active)}
                          className={`p-2 rounded-lg transition-colors ${
                            rule.active 
                              ? 'text-green-600 hover:bg-green-50' 
                              : 'text-gray-400 hover:bg-gray-50'
                          }`}
                          title={rule.active ? 'Desativar regra' : 'Ativar regra'}
                        >
                          {rule.active ? (
                            <PauseCircle className="h-4 w-4" />
                          ) : (
                            <PlayCircle className="h-4 w-4" />
                          )}
                        </button>

                        {/* Edit */}
                        <button
                          onClick={() => {
                            setSelectedRule(rule);
                            setShowForm(true);
                          }}
                          className="p-2 text-gray-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
                          title="Editar regra"
                        >
                          <Edit className="h-4 w-4" />
                        </button>

                        {/* Delete */}
                        <button
                          onClick={() => {
                            if (confirm('Tem certeza que deseja excluir esta regra?')) {
                              setRules(prev => prev.filter(r => r.id !== rule.id));
                            }
                          }}
                          className="p-2 text-gray-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                          title="Excluir regra"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-gray-900">{rules.length}</div>
          <div className="text-sm text-gray-500">Total de Regras</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-green-600">
            {rules.filter(r => r.active).length}
          </div>
          <div className="text-sm text-gray-500">Regras Ativas</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-blue-600">
            {rules.filter(r => r.auto_assign).length}
          </div>
          <div className="text-sm text-gray-500">Auto-atribuição</div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-purple-600">
            {Math.round(rules.reduce((sum, r) => sum + r.priority, 0) / rules.length || 0)}
          </div>
          <div className="text-sm text-gray-500">Prioridade Média</div>
        </div>
      </div>
    </div>
  );
};
