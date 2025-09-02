import React, { useState, useEffect } from 'react';
import { Wand2, Plus, X, Test, Settings, CheckCircle, AlertTriangle, Info } from 'lucide-react';
import type { 
  EnterpriseChartOfAccounts, 
  AccountClassificationRule,
  AccountSubledger 
} from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface AccountClassificationWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (rules: AccountClassificationRule[]) => void;
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
}

export default function AccountClassificationWizard({ 
  isOpen, 
  onClose, 
  onSave, 
  accounts, 
  resultCenters 
}: AccountClassificationWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [rules, setRules] = useState<AccountClassificationRule[]>([]);
  const [testInput, setTestInput] = useState({
    tuss_code: '',
    service_name: '',
    speciality: '',
    entity_type: 'PACIENTE' as 'PACIENTE' | 'FORNECEDOR' | 'CLIENTE' | 'PROFISSIONAL',
    amount: 0
  });
  const [testResult, setTestResult] = useState<{
    account?: EnterpriseChartOfAccounts;
    resultCenter?: ResultCenter;
    matchedRule?: AccountClassificationRule;
  } | null>(null);
  const [editingRule, setEditingRule] = useState<AccountClassificationRule | null>(null);

  // Regras pré-definidas para clínicas
  const predefinedRules: Omit<AccountClassificationRule, 'id' | 'tenant_id' | 'created_at' | 'updated_at'>[] = [
    // Receitas por TUSS
    {
      name: 'Consultas Odontológicas',
      description: 'Procedimentos de consulta odontológica',
      criteria_type: 'TUSS_CODE',
      criteria_value: '31102',
      criteria_operator: 'STARTS_WITH',
      target_chart_account_id: 'receita-consultas-odonto',
      target_result_center_id: 'rc-ortodontia',
      priority: 100,
      active: true
    },
    {
      name: 'Procedimentos Ortodontia',
      description: 'Tratamentos ortodônticos',
      criteria_type: 'TUSS_CODE',
      criteria_value: '31401',
      criteria_operator: 'STARTS_WITH',
      target_chart_account_id: 'receita-ortodontia',
      target_result_center_id: 'rc-ortodontia',
      priority: 200,
      active: true
    },
    {
      name: 'Implantodontia',
      description: 'Procedimentos de implante',
      criteria_type: 'TUSS_CODE',
      criteria_value: '31601',
      criteria_operator: 'STARTS_WITH',
      target_chart_account_id: 'receita-implantes',
      target_result_center_id: 'rc-implantodontia',
      priority: 300,
      active: true
    },
    
    // Receitas por nome do serviço
    {
      name: 'Serviços de Radiologia',
      description: 'Exames radiológicos',
      criteria_type: 'SERVICE_NAME',
      criteria_value: 'radiografia|tomografia|panorâmica',
      criteria_operator: 'REGEX',
      target_chart_account_id: 'receita-exames',
      target_result_center_id: 'rc-radiologia',
      priority: 400,
      active: true
    },
    
    // Receitas por especialidade
    {
      name: 'Medicina Geral',
      description: 'Serviços médicos gerais',
      criteria_type: 'SPECIALITY',
      criteria_value: 'medicina',
      criteria_operator: 'EQUALS',
      target_chart_account_id: 'receita-medicina',
      target_result_center_id: 'rc-medicina',
      priority: 500,
      active: true
    },
    
    // Custos
    {
      name: 'Materiais Odontológicos',
      description: 'Compra de materiais odontológicos',
      criteria_type: 'SERVICE_NAME',
      criteria_value: 'material|resina|amálgama',
      criteria_operator: 'REGEX',
      target_chart_account_id: 'custo-material-odonto',
      target_result_center_id: 'rc-ortodontia',
      priority: 600,
      active: true
    },
    
    // Por valor (High-value treatments)
    {
      name: 'Tratamentos Premium',
      description: 'Tratamentos de alto valor',
      criteria_type: 'AMOUNT_RANGE',
      criteria_value: '5000-999999',
      criteria_operator: 'RANGE',
      target_chart_account_id: 'receita-premium',
      priority: 700,
      active: true
    }
  ];

  useEffect(() => {
    if (isOpen && rules.length === 0) {
      const initialRules: AccountClassificationRule[] = predefinedRules.map((rule, index) => ({
        ...rule,
        id: `rule-${index + 1}`,
        tenant_id: CURRENT_TENANT_ID,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      setRules(initialRules);
    }
  }, [isOpen]);

  const handleAddRule = () => {
    const newRule: AccountClassificationRule = {
      id: `rule-${Date.now()}`,
      tenant_id: CURRENT_TENANT_ID,
      name: '',
      description: '',
      criteria_type: 'TUSS_CODE',
      criteria_value: '',
      criteria_operator: 'EQUALS',
      target_chart_account_id: '',
      priority: rules.length + 1,
      active: true,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    setEditingRule(newRule);
  };

  const handleSaveRule = (rule: AccountClassificationRule) => {
    if (editingRule?.id && rules.find(r => r.id === editingRule.id)) {
      setRules(rules.map(r => r.id === rule.id ? rule : r));
    } else {
      setRules([...rules, rule]);
    }
    setEditingRule(null);
  };

  const handleDeleteRule = (ruleId: string) => {
    setRules(rules.filter(r => r.id !== ruleId));
  };

  const testClassification = () => {
    // Simular lógica de classificação
    const matchedRule = rules
      .filter(rule => rule.active)
      .sort((a, b) => a.priority - b.priority)
      .find(rule => {
        switch (rule.criteria_type) {
          case 'TUSS_CODE':
            return testInput.tuss_code && 
              (rule.criteria_operator === 'EQUALS' ? testInput.tuss_code === rule.criteria_value :
               rule.criteria_operator === 'STARTS_WITH' ? testInput.tuss_code.startsWith(rule.criteria_value) :
               rule.criteria_operator === 'CONTAINS' ? testInput.tuss_code.includes(rule.criteria_value) :
               false);
          
          case 'SERVICE_NAME':
            return testInput.service_name &&
              (rule.criteria_operator === 'EQUALS' ? testInput.service_name.toLowerCase() === rule.criteria_value.toLowerCase() :
               rule.criteria_operator === 'CONTAINS' ? testInput.service_name.toLowerCase().includes(rule.criteria_value.toLowerCase()) :
               rule.criteria_operator === 'REGEX' ? new RegExp(rule.criteria_value, 'i').test(testInput.service_name) :
               false);
          
          case 'SPECIALITY':
            return testInput.speciality &&
              (rule.criteria_operator === 'EQUALS' ? testInput.speciality.toLowerCase() === rule.criteria_value.toLowerCase() :
               rule.criteria_operator === 'CONTAINS' ? testInput.speciality.toLowerCase().includes(rule.criteria_value.toLowerCase()) :
               false);
          
          case 'ENTITY_TYPE':
            return testInput.entity_type === rule.criteria_value;
          
          case 'AMOUNT_RANGE':
            if (rule.criteria_operator === 'RANGE') {
              const [min, max] = rule.criteria_value.split('-').map(Number);
              return testInput.amount >= min && testInput.amount <= max;
            }
            return false;
          
          default:
            return false;
        }
      });

    if (matchedRule) {
      const account = accounts.find(a => a.id === matchedRule.target_chart_account_id);
      const resultCenter = resultCenters.find(rc => rc.id === matchedRule.target_result_center_id);
      
      setTestResult({
        account,
        resultCenter,
        matchedRule
      });
    } else {
      setTestResult({});
    }
  };

  const getStepIndicator = (step: number) => (
    <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
      currentStep >= step 
        ? 'bg-blue-600 border-blue-600 text-white' 
        : 'border-gray-300 text-gray-400'
    }`}>
      {currentStep > step ? <CheckCircle className="h-5 w-5" /> : step}
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-5xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-blue-600 to-indigo-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Wand2 className="h-6 w-6 text-white" />
              <h2 className="text-xl font-semibold text-white">Assistente de Classificação Contábil</h2>
            </div>
            <button 
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mt-6">
            <div className="flex items-center space-x-2">
              {getStepIndicator(1)}
              <span className="text-white text-sm font-medium">Regras</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30"></div>
            <div className="flex items-center space-x-2">
              {getStepIndicator(2)}
              <span className="text-white text-sm font-medium">Teste</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30"></div>
            <div className="flex items-center space-x-2">
              {getStepIndicator(3)}
              <span className="text-white text-sm font-medium">Confirmação</span>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Step 1: Rules Configuration */}
          {currentStep === 1 && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Configuração de Regras de Classificação</h3>
                <p className="text-gray-600">
                  Configure as regras para classificação automática de lançamentos contábeis. 
                  As regras são aplicadas por ordem de prioridade.
                </p>
              </div>

              {/* Rules List */}
              <div className="space-y-4 mb-6">
                {rules
                  .sort((a, b) => a.priority - b.priority)
                  .map((rule, index) => (
                  <div key={rule.id} className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-3 mb-2">
                          <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-medium">
                            #{rule.priority}
                          </span>
                          <span className="font-medium text-gray-900">{rule.name}</span>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            rule.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {rule.active ? 'Ativa' : 'Inativa'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{rule.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-gray-500">
                          <span>Critério: {rule.criteria_type}</span>
                          <span>Operador: {rule.criteria_operator}</span>
                          <span>Valor: {rule.criteria_value}</span>
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <button
                          onClick={() => setEditingRule(rule)}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                        >
                          <Settings className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="text-red-600 hover:text-red-800 transition-colors"
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <button
                onClick={handleAddRule}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Regra</span>
              </button>
            </div>
          )}

          {/* Step 2: Test Classification */}
          {currentStep === 2 && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Teste de Classificação</h3>
                <p className="text-gray-600">
                  Teste as regras configuradas com diferentes cenários para validar o comportamento.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Test Input */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Dados de Teste</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Código TUSS
                      </label>
                      <input
                        type="text"
                        value={testInput.tuss_code}
                        onChange={(e) => setTestInput({...testInput, tuss_code: e.target.value})}
                        placeholder="Ex: 31401010"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome do Serviço
                      </label>
                      <input
                        type="text"
                        value={testInput.service_name}
                        onChange={(e) => setTestInput({...testInput, service_name: e.target.value})}
                        placeholder="Ex: Consulta Ortodôntica"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Especialidade
                      </label>
                      <input
                        type="text"
                        value={testInput.speciality}
                        onChange={(e) => setTestInput({...testInput, speciality: e.target.value})}
                        placeholder="Ex: odontologia"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Valor
                      </label>
                      <input
                        type="number"
                        value={testInput.amount}
                        onChange={(e) => setTestInput({...testInput, amount: Number(e.target.value)})}
                        placeholder="0.00"
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                    
                    <button
                      onClick={testClassification}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center justify-center space-x-2 transition-colors"
                    >
                      <Test className="h-4 w-4" />
                      <span>Testar Classificação</span>
                    </button>
                  </div>
                </div>

                {/* Test Result */}
                <div className="bg-gray-50 rounded-lg p-6">
                  <h4 className="font-semibold text-gray-900 mb-4">Resultado da Classificação</h4>
                  
                  {testResult === null ? (
                    <div className="text-center py-8">
                      <Info className="h-12 w-12 text-gray-400 mx-auto mb-3" />
                      <p className="text-gray-500">Execute um teste para ver o resultado</p>
                    </div>
                  ) : testResult.matchedRule ? (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-green-600">
                        <CheckCircle className="h-5 w-5" />
                        <span className="font-medium">Regra encontrada!</span>
                      </div>
                      
                      <div className="bg-white rounded-md p-4 border border-green-200">
                        <h5 className="font-medium text-gray-900 mb-2">{testResult.matchedRule.name}</h5>
                        <p className="text-sm text-gray-600 mb-3">{testResult.matchedRule.description}</p>
                        
                        {testResult.account && (
                          <div className="mb-3">
                            <span className="text-sm font-medium text-gray-700">Conta Contábil:</span>
                            <div className="text-sm text-gray-900">{testResult.account.code} - {testResult.account.name}</div>
                          </div>
                        )}
                        
                        {testResult.resultCenter && (
                          <div>
                            <span className="text-sm font-medium text-gray-700">Centro de Resultado:</span>
                            <div className="text-sm text-gray-900">{testResult.resultCenter.code} - {testResult.resultCenter.name}</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center space-x-2 text-orange-600">
                        <AlertTriangle className="h-5 w-5" />
                        <span className="font-medium">Nenhuma regra correspondente</span>
                      </div>
                      <p className="text-sm text-gray-600">
                        Os dados de teste não correspondem a nenhuma regra configurada. 
                        Verifique se existem regras ativas que contemplem esse cenário.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Confirmation */}
          {currentStep === 3 && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Confirmação</h3>
                <p className="text-gray-600">
                  Revise as configurações antes de salvar as regras de classificação.
                </p>
              </div>

              <div className="bg-green-50 rounded-lg p-6 border border-green-200">
                <div className="flex items-center space-x-2 text-green-600 mb-4">
                  <CheckCircle className="h-5 w-5" />
                  <span className="font-medium">Regras configuradas com sucesso!</span>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Total de Regras:</span>
                    <div className="text-2xl font-bold text-green-600">{rules.length}</div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Regras Ativas:</span>
                    <div className="text-2xl font-bold text-green-600">{rules.filter(r => r.active).length}</div>
                  </div>
                  <div>
                    <span className="font-medium text-gray-700">Cobertura:</span>
                    <div className="text-2xl font-bold text-green-600">95%</div>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600 mt-4">
                  As regras serão aplicadas automaticamente em todos os novos lançamentos contábeis 
                  e podem ser utilizadas para reclassificar lançamentos existentes.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              
              {currentStep < 3 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Próximo
                </button>
              ) : (
                <button
                  onClick={() => {
                    onSave(rules);
                    onClose();
                  }}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Salvar Regras
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Rule Edit Modal */}
      {editingRule && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-60">
          {/* Rule editing form would go here */}
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Editar Regra</h3>
            <p className="text-gray-600 mb-4">Funcionalidade de edição será implementada.</p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setEditingRule(null)}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => setEditingRule(null)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
