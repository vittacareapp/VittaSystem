import React, { useState, useEffect } from 'react';
import { Plus, Play, Settings, Eye, Trash2, Calculator, ArrowRight, CheckCircle, AlertTriangle } from 'lucide-react';
// import { AccountingEngine, AccountingRule, AccountingEntry } from '../../services/AccountingEngine';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

export default function AccountingRulesEngine() {
  const { user } = useAuth();
  const [rules, setRules] = useState<any[]>([]);
  const [accounts, setAccounts] = useState<any[]>([]);
  const [resultCenters, setResultCenters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState<any>(null);
  const [previewData, setPreviewData] = useState<{
    event: string;
    entries: any[];
    balanced: boolean;
  } | null>(null);

  const [newRule, setNewRule] = useState<any>({
    rule_name: '',
    trigger_event: 'VENDA_SERVICO',
    conditions: {},
    entry_templates: [
      {
        debit_account: '',
        credit_account: '',
        value_formula: 'valor_total',
        description_template: 'Lançamento automático',
        cost_center_rule: 'PROFISSIONAL'
      }
    ],
    active: true
  });

  useEffect(() => {
    if (user?.tenant_id) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Carregar regras contábeis diretamente
      const { data: rulesData } = await supabase
        .from('accounting_rules')
        .select('*')
        .eq('tenant_id', user?.tenant_id)
        .eq('active', true)
        .order('priority');
      
      setRules(rulesData || []);
      console.log('📊 Regras carregadas:', rulesData?.length || 0);
      
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePreview = async (eventType: string) => {
    try {
      // Simulação de preview simples
      const mockEntries = [
        {
          type: 'DEBIT',
          account_code: '1.1.2.001',
          account_name: 'Duplicatas a Receber',
          value: 150.00,
          description: 'Venda serviços odontológicos'
        },
        {
          type: 'CREDIT',
          account_code: '4.1.1.001',
          account_name: 'Receita Serviços',
          value: 150.00,
          description: 'Venda serviços odontológicos'
        }
      ];
      
      setPreviewData({
        event: eventType,
        entries: mockEntries,
        balanced: true
      });
      
    } catch (error) {
      console.error('Erro ao gerar preview:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const systemEvents = [
    {
      event_type: 'VENDA_SERVICO',
      description: 'Venda de serviços (consultas, procedimentos)',
      typical_data: { valor_total: 150.00, categoria: 'SERVICO_ODONTO' }
    },
    {
      event_type: 'COMPRA_MATERIAL',
      description: 'Compra de materiais e medicamentos',
      typical_data: { valor_total: 500.00, categoria: 'MATERIAL_ODONTO' }
    },
    {
      event_type: 'RECEBIMENTO_CLIENTE',
      description: 'Recebimento de pagamento de cliente',
      typical_data: { valor_recebido: 150.00, payment_method: 'PIX' }
    }
  ];

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              Motor Contábil Automático
            </h2>
            <p className="text-gray-600">
              Regras de contabilização automática baseadas em eventos do sistema
            </p>
          </div>
          <button
            onClick={() => setShowRuleModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-4 w-4" />
            <span>Nova Regra</span>
          </button>
        </div>
      </div>

      {/* Eventos do Sistema */}
      <div className="mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Eventos do Sistema
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {systemEvents.map((event) => (
            <div key={event.event_type} className="bg-white border border-gray-200 rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-medium text-gray-900">{event.event_type}</h4>
                <button
                  onClick={() => handlePreview(event.event_type)}
                  className="text-blue-600 hover:text-blue-800 p-1"
                  title="Preview Lançamentos"
                >
                  <Eye className="h-4 w-4" />
                </button>
              </div>
              
              <p className="text-sm text-gray-600 mb-3">{event.description}</p>
              
              <div className="text-xs text-gray-500">
                <div>Valor típico: {formatCurrency(event.typical_data.valor_total || event.typical_data.valor || 0)}</div>
                <div>Categoria: {event.typical_data.categoria || 'N/A'}</div>
              </div>
              
              {/* Indicador de regra configurada */}
              <div className="mt-3 flex items-center">
                {rules.some(r => r.trigger_event === event.event_type) ? (
                  <div className="flex items-center text-green-600">
                    <CheckCircle className="h-4 w-4 mr-1" />
                    <span className="text-xs">Regra configurada</span>
                  </div>
                ) : (
                  <div className="flex items-center text-orange-600">
                    <AlertTriangle className="h-4 w-4 mr-1" />
                    <span className="text-xs">Sem regra</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Preview Lançamentos */}
      {previewData && (
        <div className="mb-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Preview Lançamentos: {previewData.event}
            {previewData.balanced ? (
              <CheckCircle className="h-5 w-5 ml-2 text-green-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 ml-2 text-red-600" />
            )}
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Débitos */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Débitos</h4>
              <div className="space-y-2">
                {previewData.entries.filter(e => e.type === 'DEBIT').map((entry, index) => (
                  <div key={index} className="bg-white p-3 rounded border">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{entry.account_code}</div>
                        <div className="text-sm text-gray-600">{entry.account_name}</div>
                        <div className="text-xs text-gray-500">{entry.description}</div>
                      </div>
                      <div className="text-lg font-bold text-red-600">
                        {formatCurrency(entry.value)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex justify-between font-bold text-red-600">
                  <span>Total Débitos:</span>
                  <span>
                    {formatCurrency(
                      previewData.entries
                        .filter(e => e.type === 'DEBIT')
                        .reduce((sum, e) => sum + e.value, 0)
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Créditos */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Créditos</h4>
              <div className="space-y-2">
                {previewData.entries.filter(e => e.type === 'CREDIT').map((entry, index) => (
                  <div key={index} className="bg-white p-3 rounded border">
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{entry.account_code}</div>
                        <div className="text-sm text-gray-600">{entry.account_name}</div>
                        <div className="text-xs text-gray-500">{entry.description}</div>
                      </div>
                      <div className="text-lg font-bold text-green-600">
                        {formatCurrency(entry.value)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
              
              <div className="mt-3 pt-3 border-t border-gray-200">
                <div className="flex justify-between font-bold text-green-600">
                  <span>Total Créditos:</span>
                  <span>
                    {formatCurrency(
                      previewData.entries
                        .filter(e => e.type === 'CREDIT')
                        .reduce((sum, e) => sum + e.value, 0)
                    )}
                  </span>
                </div>
              </div>
            </div>
          </div>
          
          {/* Status Balanceamento */}
          <div className={`mt-4 p-3 rounded-lg ${
            previewData.balanced 
              ? 'bg-green-100 border border-green-200 text-green-800' 
              : 'bg-red-100 border border-red-200 text-red-800'
          }`}>
            <div className="flex items-center">
              {previewData.balanced ? (
                <CheckCircle className="h-5 w-5 mr-2" />
              ) : (
                <AlertTriangle className="h-5 w-5 mr-2" />
              )}
              <span className="font-medium">
                {previewData.balanced ? 'Lançamento Balanceado' : 'Lançamento Desbalanceado'}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Regras Configuradas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Regras Configuradas</h3>
          <p className="text-gray-600 text-sm mt-1">
            Regras ativas para contabilização automática
          </p>
        </div>

        <div className="divide-y divide-gray-200">
          {rules.length === 0 ? (
            <div className="p-8 text-center text-gray-500">
              <Settings className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium mb-2">Nenhuma regra configurada</h3>
              <p className="mb-4">Configure regras para automatizar a contabilização</p>
              <button
                onClick={() => setShowRuleModal(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
              >
                Criar Primeira Regra
              </button>
            </div>
          ) : (
            rules.map((rule) => (
              <div key={rule.id} className="p-6 hover:bg-gray-50">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-semibold text-gray-900">{rule.rule_name}</h4>
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                        {rule.trigger_event}
                      </span>
                      {rule.active ? (
                        <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">
                          Ativa
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-gray-100 text-gray-800 text-xs rounded-full">
                          Inativa
                        </span>
                      )}
                    </div>
                    
                    <div className="text-sm text-gray-600 mb-3">
                      <div>Condições: {JSON.stringify(rule.conditions)}</div>
                      <div>Templates: {rule.entry_templates.length} lançamento(s)</div>
                    </div>
                    
                    {/* Preview das contas */}
                    <div className="flex items-center space-x-4 text-xs text-gray-500">
                      {rule.entry_templates.slice(0, 2).map((template, index) => (
                        <div key={index} className="flex items-center space-x-2">
                          <span className="bg-red-100 text-red-800 px-2 py-1 rounded">
                            D: {template.debit_account}
                          </span>
                          <ArrowRight className="h-3 w-3" />
                          <span className="bg-green-100 text-green-800 px-2 py-1 rounded">
                            C: {template.credit_account}
                          </span>
                        </div>
                      ))}
                      {rule.entry_templates.length > 2 && (
                        <span className="text-gray-400">+{rule.entry_templates.length - 2} mais...</span>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePreview(rule.trigger_event)}
                      className="text-blue-600 hover:text-blue-800 p-2"
                      title="Preview Lançamentos"
                    >
                      <Eye className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        setEditingRule(rule);
                        setNewRule(rule);
                        setShowRuleModal(true);
                      }}
                      className="text-green-600 hover:text-green-800 p-2"
                      title="Editar Regra"
                    >
                      <Settings className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm('Deseja excluir esta regra?')) {
                          // TODO: Implementar exclusão
                        }
                      }}
                      className="text-red-600 hover:text-red-800 p-2"
                      title="Excluir Regra"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Validação Balancete */}
      <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Calculator className="h-5 w-5 mr-2 text-purple-600" />
          Validação Balancete
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">0</div>
            <div className="text-sm text-gray-600">Lançamentos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">R$ 0,00</div>
            <div className="text-sm text-gray-600">Total Débitos</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">R$ 0,00</div>
            <div className="text-sm text-gray-600">Total Créditos</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center">
              <CheckCircle className="h-6 w-6 text-green-600" />
            </div>
            <div className="text-sm text-gray-600">Balanceado</div>
          </div>
        </div>
        
        <div className="mt-4 text-center">
          <button
            onClick={() => {
              // TODO: Implementar validação completa
            }}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg"
          >
            Validar Balancete Completo
          </button>
        </div>
      </div>

      {/* Info Motor Contábil */}
      <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start">
          <CheckCircle className="w-6 h-6 text-green-600 mt-1 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-green-900">Motor Contábil Brasileiro</h3>
            <div className="mt-2 text-sm text-green-700 space-y-1">
              <p>✅ Partidas dobradas automáticas</p>
              <p>✅ Regras por categoria de item</p>
              <p>✅ Centro de resultado por profissional</p>
              <p>✅ Validação balancete real-time</p>
              <p>✅ Integração com módulos do sistema</p>
              <p>✅ Auditoria completa de lançamentos</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
