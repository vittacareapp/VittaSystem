import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Target, TrendingUp, TrendingDown, AlertTriangle } from 'lucide-react';
import type { Budget, BudgetItem } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function BudgetComponent() {
  const [budgets, setBudgets] = useState<Budget[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<Budget | null>(null);
  const [budgetItems, setBudgetItems] = useState<BudgetItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data para orçamentos
  const mockBudgets: Budget[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Orçamento Anual 2024',
      description: 'Orçamento operacional para o exercício de 2024',
      year: 2024,
      version: 'ORIGINAL',
      status: 'ATIVO',
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      created_by: 'user-1',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Orçamento Revisado 2024',
      description: 'Primeira revisão do orçamento anual',
      year: 2024,
      version: 'REVISADO',
      status: 'RASCUNHO',
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      created_by: 'user-1',
      created_at: '2024-06-01T00:00:00Z',
      updated_at: '2024-06-01T00:00:00Z'
    }
  ];

  const mockBudgetItems: BudgetItem[] = [
    // Receitas
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      chart_account_id: 'acc-receita-consultas',
      cost_center_id: 'cc-consultorio',
      month: 1,
      planned_amount: 50000.00,
      actual_amount: 48500.00,
      variance: -1500.00,
      variance_percent: -3.0,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-31T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      chart_account_id: 'acc-receita-exames',
      cost_center_id: 'cc-laboratorio',
      month: 1,
      planned_amount: 25000.00,
      actual_amount: 27800.00,
      variance: 2800.00,
      variance_percent: 11.2,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-31T00:00:00Z'
    },
    // Despesas
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      chart_account_id: 'acc-salarios',
      cost_center_id: 'cc-admin',
      month: 1,
      planned_amount: 35000.00,
      actual_amount: 36200.00,
      variance: 1200.00,
      variance_percent: 3.4,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-31T00:00:00Z'
    },
    {
      id: '4',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      chart_account_id: 'acc-material-escritorio',
      cost_center_id: 'cc-admin',
      month: 1,
      planned_amount: 2000.00,
      actual_amount: 1850.00,
      variance: -150.00,
      variance_percent: -7.5,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-31T00:00:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setBudgets(mockBudgets);
      setBudgetItems(mockBudgetItems);
      setSelectedBudget(mockBudgets[0]);
      setLoading(false);
    }, 500);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getVarianceColor = (variance: number) => {
    if (variance > 0) return 'text-red-600'; // Acima do orçado (ruim para despesas)
    if (variance < 0) return 'text-green-600'; // Abaixo do orçado (bom para despesas)
    return 'text-gray-600';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'APROVADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ATIVO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ENCERRADO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const calculateTotals = () => {
    const totalPlanned = budgetItems.reduce((acc, item) => acc + item.planned_amount, 0);
    const totalActual = budgetItems.reduce((acc, item) => acc + item.actual_amount, 0);
    const totalVariance = totalActual - totalPlanned;
    const variancePercent = totalPlanned > 0 ? (totalVariance / totalPlanned) * 100 : 0;

    return { totalPlanned, totalActual, totalVariance, variancePercent };
  };

  const { totalPlanned, totalActual, totalVariance, variancePercent } = calculateTotals();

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
            <h2 className="text-3xl font-bold text-gray-900">Controle Orçamentário</h2>
            <p className="text-gray-600">Planejamento e acompanhamento orçamentário por centro de custo</p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Plus className="h-5 w-5" />
            <span>Novo Orçamento</span>
          </button>
        </div>

        {/* Seletor de orçamento */}
        <div className="flex items-center space-x-4 mb-6">
          <select
            value={selectedBudget?.id || ''}
            onChange={(e) => {
              const budget = budgets.find(b => b.id === e.target.value);
              setSelectedBudget(budget || null);
            }}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {budgets.map(budget => (
              <option key={budget.id} value={budget.id}>
                {budget.name} ({budget.version})
              </option>
            ))}
          </select>
          
          {selectedBudget && (
            <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedBudget.status)}`}>
              {selectedBudget.status}
            </span>
          )}
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'overview', label: 'Visão Geral', icon: Target },
              { id: 'details', label: 'Detalhamento', icon: TrendingUp },
              { id: 'analysis', label: 'Análise de Desvios', icon: AlertTriangle }
            ].map((tab) => {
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

      {/* Visão Geral */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPIs */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Orçado Total</h3>
              <p className="text-2xl font-bold text-blue-600">{formatCurrency(totalPlanned)}</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Realizado Total</h3>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(totalActual)}</p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Variação</h3>
              <p className={`text-2xl font-bold ${getVarianceColor(totalVariance)}`}>
                {formatCurrency(Math.abs(totalVariance))}
              </p>
            </div>
            
            <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
              <h3 className="text-sm font-medium text-gray-600 mb-2">Variação %</h3>
              <p className={`text-2xl font-bold ${getVarianceColor(totalVariance)}`}>
                {formatPercent(variancePercent)}
              </p>
            </div>
          </div>

          {/* Resumo por categoria */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Resumo por Categoria</h3>
            
            <div className="space-y-4">
              {/* Receitas */}
              <div className="border-l-4 border-green-400 pl-4">
                <h4 className="font-medium text-gray-900">Receitas</h4>
                <div className="grid grid-cols-3 gap-4 mt-2 text-sm">
                  <div>
                    <span className="text-gray-600">Orçado: </span>
                    <span className="font-medium">{formatCurrency(75000)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Realizado: </span>
                    <span className="font-medium">{formatCurrency(76300)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Variação: </span>
                    <span className="font-medium text-green-600">+{formatCurrency(1300)}</span>
                  </div>
                </div>
              </div>

              {/* Despesas */}
              <div className="border-l-4 border-red-400 pl-4">
                <h4 className="font-medium text-gray-900">Despesas</h4>
                <div className="grid grid-cols-3 gap-4 mt-2 text-sm">
                  <div>
                    <span className="text-gray-600">Orçado: </span>
                    <span className="font-medium">{formatCurrency(37000)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Realizado: </span>
                    <span className="font-medium">{formatCurrency(38050)}</span>
                  </div>
                  <div>
                    <span className="text-gray-600">Variação: </span>
                    <span className="font-medium text-red-600">+{formatCurrency(1050)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Detalhamento */}
      {activeTab === 'details' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Detalhamento por Conta</h3>
          </div>
          
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="text-left p-4 font-semibold text-gray-900">Conta</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Centro de Custo</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Orçado</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Realizado</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Variação</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Variação %</th>
                  <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {budgetItems.map((item) => (
                  <tr key={item.id} className="hover:bg-gray-50">
                    <td className="p-4">
                      <span className="font-medium text-gray-900">
                        {item.chart_account_id.replace('acc-', '').replace(/-/g, ' ')}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-gray-600">
                        {item.cost_center_id?.replace('cc-', '').replace(/-/g, ' ') || 'N/A'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-blue-600">
                        {formatCurrency(item.planned_amount)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="font-semibold text-green-600">
                        {formatCurrency(item.actual_amount)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`font-semibold ${getVarianceColor(item.variance)}`}>
                        {item.variance > 0 ? '+' : ''}{formatCurrency(item.variance)}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className={`font-semibold ${getVarianceColor(item.variance)}`}>
                        {formatPercent(item.variance_percent)}
                      </span>
                    </td>
                    <td className="p-4">
                      {Math.abs(item.variance_percent) > 10 ? (
                        <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                          Atenção
                        </span>
                      ) : Math.abs(item.variance_percent) > 5 ? (
                        <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                          Alerta
                        </span>
                      ) : (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                          OK
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Análise de Desvios */}
      {activeTab === 'analysis' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas e Desvios Significativos</h3>
            
            <div className="space-y-4">
              {budgetItems
                .filter(item => Math.abs(item.variance_percent) > 5)
                .map((item) => (
                  <div key={item.id} className={`p-4 rounded-lg border-l-4 ${
                    Math.abs(item.variance_percent) > 10 
                      ? 'border-red-400 bg-red-50' 
                      : 'border-yellow-400 bg-yellow-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium text-gray-900">
                          {item.chart_account_id.replace('acc-', '').replace(/-/g, ' ')}
                        </h4>
                        <p className="text-sm text-gray-600">
                          Variação de {formatPercent(item.variance_percent)} em relação ao orçado
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">
                          {formatCurrency(Math.abs(item.variance))}
                        </p>
                        <p className="text-sm text-gray-600">
                          {item.variance > 0 ? 'Acima' : 'Abaixo'} do orçado
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recomendações</h3>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <TrendingUp className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Receita de Exames</p>
                  <p className="text-sm text-gray-600">
                    Performance 11,2% acima do orçado. Considere revisar as metas para o próximo período.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <TrendingDown className="h-5 w-5 text-red-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Controle de Despesas</p>
                  <p className="text-sm text-gray-600">
                    Salários 3,4% acima do orçado. Revisar política de horas extras e contratações.
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Monitoramento Contínuo</p>
                  <p className="text-sm text-gray-600">
                    Implementar alertas automáticos para desvios superiores a 5% do orçamento.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}