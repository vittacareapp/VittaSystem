import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Edit, Trash2, Target, TrendingUp, TrendingDown, AlertTriangle, CheckCircle, Calendar, DollarSign, BarChart3, Users, Building2 } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import BudgetLineForm from './BudgetLineForm';
import BudgetApprovalWorkflow from './BudgetApprovalWorkflow';
import type { OrganizationalBudget, BudgetLine, ApprovalWorkflow } from '../../types/enterprise';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function OrganizationalBudget() {
  const [budgets, setBudgets] = useState<OrganizationalBudget[]>([]);
  const [selectedBudget, setSelectedBudget] = useState<OrganizationalBudget | null>(null);
  const [budgetLines, setBudgetLines] = useState<BudgetLine[]>([]);
  const [costCenters, setCostCenters] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  const [showBudgetForm, setShowBudgetForm] = useState(false);
  const [showLineForm, setShowLineForm] = useState(false);
  const [showApprovalWorkflow, setShowApprovalWorkflow] = useState(false);
  const [editingLine, setEditingLine] = useState<BudgetLine | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedCostCenter, setSelectedCostCenter] = useState('ALL');

  // Mock data para demonstração
  const mockBudgets: OrganizationalBudget[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Orçamento Empresarial 2024',
      description: 'Orçamento anual consolidado para todas as unidades de negócio',
      fiscal_year: 2024,
      version: 'ORIGINAL',
      status: 'ATIVO',
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      total_revenue_budget: 1200000.00,
      total_expense_budget: 950000.00,
      net_result_budget: 250000.00,
      approval_workflow: [],
      created_by: 'user-1',
      approved_by: 'user-admin',
      approved_at: '2024-01-15T00:00:00Z',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Orçamento Revisado Q2 2024',
      description: 'Primeira revisão orçamentária do segundo trimestre',
      fiscal_year: 2024,
      version: 'REVISADO_1',
      status: 'EM_APROVACAO',
      start_date: '2024-04-01',
      end_date: '2024-12-31',
      total_revenue_budget: 1350000.00,
      total_expense_budget: 1050000.00,
      net_result_budget: 300000.00,
      approval_workflow: [],
      created_by: 'user-1',
      created_at: '2024-04-01T00:00:00Z',
      updated_at: '2024-04-01T00:00:00Z'
    }
  ];

  const mockBudgetLines: BudgetLine[] = [
    // Receitas
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      cost_center_id: 'cc-consultorio',
      account_id: 'acc-receita-consultas',
      category_id: 'cat-receitas',
      line_type: 'RECEITA',
      description: 'Receita de Consultas Médicas',
      jan_budget: 80000, feb_budget: 85000, mar_budget: 90000, apr_budget: 95000,
      may_budget: 100000, jun_budget: 105000, jul_budget: 95000, aug_budget: 90000,
      sep_budget: 100000, oct_budget: 110000, nov_budget: 105000, dec_budget: 95000,
      jan_actual: 82000, feb_actual: 87000, mar_actual: 88000, apr_actual: 0,
      may_actual: 0, jun_actual: 0, jul_actual: 0, aug_actual: 0,
      sep_actual: 0, oct_actual: 0, nov_actual: 0, dec_actual: 0,
      total_budget: 1150000,
      total_actual: 257000,
      variance_amount: -893000,
      variance_percent: -77.7,
      responsible_user_id: 'user-1',
      approval_required: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-03-31T00:00:00Z'
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      cost_center_id: 'cc-laboratorio',
      account_id: 'acc-receita-exames',
      category_id: 'cat-receitas',
      line_type: 'RECEITA',
      description: 'Receita de Exames Laboratoriais',
      jan_budget: 15000, feb_budget: 18000, mar_budget: 20000, apr_budget: 22000,
      may_budget: 25000, jun_budget: 28000, jul_budget: 25000, aug_budget: 22000,
      sep_budget: 25000, oct_budget: 30000, nov_budget: 28000, dec_budget: 25000,
      jan_actual: 16500, feb_actual: 19200, mar_actual: 21800, apr_actual: 0,
      may_actual: 0, jun_actual: 0, jul_actual: 0, aug_actual: 0,
      sep_actual: 0, oct_actual: 0, nov_actual: 0, dec_actual: 0,
      total_budget: 283000,
      total_actual: 57500,
      variance_amount: -225500,
      variance_percent: -79.7,
      responsible_user_id: 'user-2',
      approval_required: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-03-31T00:00:00Z'
    },
    // Despesas
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      cost_center_id: 'cc-admin',
      account_id: 'acc-salarios',
      category_id: 'cat-pessoal',
      line_type: 'DESPESA',
      description: 'Salários e Encargos Sociais',
      jan_budget: 45000, feb_budget: 45000, mar_budget: 45000, apr_budget: 47000,
      may_budget: 47000, jun_budget: 47000, jul_budget: 47000, aug_budget: 47000,
      sep_budget: 47000, oct_budget: 50000, nov_budget: 50000, dec_budget: 55000,
      jan_actual: 46200, feb_actual: 45800, mar_actual: 46500, apr_actual: 0,
      may_actual: 0, jun_actual: 0, jul_actual: 0, aug_actual: 0,
      sep_actual: 0, oct_actual: 0, nov_actual: 0, dec_actual: 0,
      total_budget: 572000,
      total_actual: 138500,
      variance_amount: -433500,
      variance_percent: -75.8,
      responsible_user_id: 'user-hr',
      approval_required: true,
      approval_limit: 50000,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-03-31T00:00:00Z'
    },
    {
      id: '4',
      tenant_id: CURRENT_TENANT_ID,
      budget_id: '1',
      cost_center_id: 'cc-consultorio',
      account_id: 'acc-material-medico',
      category_id: 'cat-operacional',
      line_type: 'DESPESA',
      description: 'Material Médico e Hospitalar',
      jan_budget: 12000, feb_budget: 12000, mar_budget: 15000, apr_budget: 15000,
      may_budget: 15000, jun_budget: 18000, jul_budget: 18000, aug_budget: 15000,
      sep_budget: 15000, oct_budget: 18000, nov_budget: 18000, dec_budget: 20000,
      jan_actual: 13200, feb_actual: 11800, mar_actual: 16200, apr_actual: 0,
      may_actual: 0, jun_actual: 0, jul_actual: 0, aug_actual: 0,
      sep_actual: 0, oct_actual: 0, nov_actual: 0, dec_actual: 0,
      total_budget: 191000,
      total_actual: 41200,
      variance_amount: -149800,
      variance_percent: -78.4,
      responsible_user_id: 'user-3',
      approval_required: true,
      approval_limit: 20000,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-03-31T00:00:00Z'
    }
  ];

  useEffect(() => {
    loadBudgetData();
  }, []);

  const loadBudgetData = async () => {
    try {
      setLoading(true);
      
      // Carregar orçamentos, centros de custo
      const [budgetsData, costCentersData] = await Promise.all([
        FinancialService.getOrganizationalBudgets(),
        FinancialService.getCostCenters()
      ]);
      
      setBudgets(budgetsData.length > 0 ? budgetsData : mockBudgets);
      setCostCenters(costCentersData);
      
      // Selecionar primeiro orçamento
      const firstBudget = budgetsData.length > 0 ? budgetsData[0] : mockBudgets[0];
      setSelectedBudget(firstBudget);
      
      // Carregar linhas do orçamento
      if (firstBudget) {
        const linesData = await FinancialService.getBudgetLines(firstBudget.id);
        setBudgetLines(linesData.length > 0 ? linesData : mockBudgetLines);
      }
    } catch (error) {
      console.error('Erro ao carregar dados orçamentários:', error);
      // Usar dados mock em caso de erro
      setBudgets(mockBudgets);
      setSelectedBudget(mockBudgets[0]);
      setBudgetLines(mockBudgetLines);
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

  const formatPercent = (value: number) => {
    return `${value > 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  const getVarianceColor = (variance: number, isRevenue: boolean = false) => {
    if (isRevenue) {
      // Para receitas: positivo é bom, negativo é ruim
      return variance > 0 ? 'text-green-600' : variance < 0 ? 'text-red-600' : 'text-gray-600';
    } else {
      // Para despesas: negativo é bom (gastou menos), positivo é ruim (gastou mais)
      return variance < 0 ? 'text-green-600' : variance > 0 ? 'text-red-600' : 'text-gray-600';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'EM_APROVACAO':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'APROVADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ATIVO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ENCERRADO':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const calculateBudgetSummary = () => {
    const revenues = budgetLines.filter(line => line.line_type === 'RECEITA');
    const expenses = budgetLines.filter(line => line.line_type === 'DESPESA');
    
    const totalRevenueBudget = revenues.reduce((acc, line) => acc + line.total_budget, 0);
    const totalRevenueActual = revenues.reduce((acc, line) => acc + line.total_actual, 0);
    const totalExpenseBudget = expenses.reduce((acc, line) => acc + line.total_budget, 0);
    const totalExpenseActual = expenses.reduce((acc, line) => acc + line.total_actual, 0);
    
    return {
      totalRevenueBudget,
      totalRevenueActual,
      totalExpenseBudget,
      totalExpenseActual,
      netResultBudget: totalRevenueBudget - totalExpenseBudget,
      netResultActual: totalRevenueActual - totalExpenseActual,
      revenueVariance: totalRevenueActual - totalRevenueBudget,
      expenseVariance: totalExpenseActual - totalExpenseBudget
    };
  };

  const getMonthName = (month: number) => {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return months[month - 1];
  };

  const getMonthlyData = (line: BudgetLine, month: number) => {
    const monthFields = [
      'jan', 'feb', 'mar', 'apr', 'may', 'jun',
      'jul', 'aug', 'sep', 'oct', 'nov', 'dec'
    ];
    const monthField = monthFields[month - 1];
    
    return {
      budget: (line as any)[`${monthField}_budget`] || 0,
      actual: (line as any)[`${monthField}_actual`] || 0
    };
  };

  const filteredBudgetLines = budgetLines.filter(line => {
    if (selectedCostCenter !== 'ALL' && line.cost_center_id !== selectedCostCenter) {
      return false;
    }
    return true;
  });

  const summary = calculateBudgetSummary();

  const tabs = [
    { id: 'overview', label: 'Visão Geral', icon: Target },
    { id: 'monthly', label: 'Análise Mensal', icon: Calendar },
    { id: 'cost-centers', label: 'Centros de Custo', icon: Building2 },
    { id: 'variances', label: 'Análise de Desvios', icon: AlertTriangle },
    { id: 'approvals', label: 'Aprovações', icon: CheckCircle }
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
            <h2 className="text-3xl font-bold text-gray-900">Orçamento Organizacional</h2>
            <p className="text-gray-600">Planejamento e controle orçamentário empresarial</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowBudgetForm(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Novo Orçamento</span>
            </button>
            <button 
              onClick={() => setShowLineForm(true)}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-5 w-5" />
              <span>Nova Linha</span>
            </button>
          </div>
        </div>

        {/* Seletor de orçamento */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1">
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
                  {budget.name} ({budget.version}) - {budget.fiscal_year}
                </option>
              ))}
            </select>
          </div>
          
          {selectedBudget && (
            <div className="flex items-center space-x-3">
              <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(selectedBudget.status)}`}>
                {selectedBudget.status}
              </span>
              <span className="text-sm text-gray-600">
                {new Date(selectedBudget.start_date).toLocaleDateString('pt-BR')} - {new Date(selectedBudget.end_date).toLocaleDateString('pt-BR')}
              </span>
            </div>
          )}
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

      {/* Visão Geral */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* KPIs Principais */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium opacity-90 mb-1">Receita Orçada</h3>
                  <p className="text-2xl font-bold">{formatCurrency(summary.totalRevenueBudget)}</p>
                  <p className="text-xs opacity-75 mt-1">
                    Realizado: {formatCurrency(summary.totalRevenueActual)}
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 opacity-80" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium opacity-90 mb-1">Despesa Orçada</h3>
                  <p className="text-2xl font-bold">{formatCurrency(summary.totalExpenseBudget)}</p>
                  <p className="text-xs opacity-75 mt-1">
                    Realizado: {formatCurrency(summary.totalExpenseActual)}
                  </p>
                </div>
                <TrendingDown className="h-8 w-8 opacity-80" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium opacity-90 mb-1">Resultado Orçado</h3>
                  <p className="text-2xl font-bold">{formatCurrency(summary.netResultBudget)}</p>
                  <p className="text-xs opacity-75 mt-1">
                    Realizado: {formatCurrency(summary.netResultActual)}
                  </p>
                </div>
                <Target className="h-8 w-8 opacity-80" />
              </div>
            </div>

            <div className="bg-gradient-to-r from-purple-500 to-purple-600 p-6 rounded-xl text-white">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-medium opacity-90 mb-1">Execução Orçamentária</h3>
                  <p className="text-2xl font-bold">
                    {summary.totalRevenueBudget > 0 
                      ? Math.round((summary.totalRevenueActual / summary.totalRevenueBudget) * 100)
                      : 0
                    }%
                  </p>
                  <p className="text-xs opacity-75 mt-1">
                    {Math.round((new Date().getMonth() + 1) / 12 * 100)}% do ano
                  </p>
                </div>
                <BarChart3 className="h-8 w-8 opacity-80" />
              </div>
            </div>
          </div>

          {/* Resumo por Tipo */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Receitas por Centro de Custo</h3>
              <div className="space-y-3">
                {budgetLines
                  .filter(line => line.line_type === 'RECEITA')
                  .reduce((acc: any[], line) => {
                    const existing = acc.find(item => item.cost_center_id === line.cost_center_id);
                    if (existing) {
                      existing.budget += line.total_budget;
                      existing.actual += line.total_actual;
                    } else {
                      acc.push({
                        cost_center_id: line.cost_center_id,
                        budget: line.total_budget,
                        actual: line.total_actual
                      });
                    }
                    return acc;
                  }, [])
                  .map((item: any) => {
                    const variance = item.actual - item.budget;
                    const variancePercent = item.budget > 0 ? (variance / item.budget) * 100 : 0;
                    
                    return (
                      <div key={item.cost_center_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">
                            {costCenters.find(cc => cc.id === item.cost_center_id)?.name || 'Centro não identificado'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Orçado: {formatCurrency(item.budget)} | Realizado: {formatCurrency(item.actual)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${getVarianceColor(variance, true)}`}>
                            {formatPercent(variancePercent)}
                          </p>
                          <p className="text-xs text-gray-500">variação</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Despesas por Centro de Custo</h3>
              <div className="space-y-3">
                {budgetLines
                  .filter(line => line.line_type === 'DESPESA')
                  .reduce((acc: any[], line) => {
                    const existing = acc.find(item => item.cost_center_id === line.cost_center_id);
                    if (existing) {
                      existing.budget += line.total_budget;
                      existing.actual += line.total_actual;
                    } else {
                      acc.push({
                        cost_center_id: line.cost_center_id,
                        budget: line.total_budget,
                        actual: line.total_actual
                      });
                    }
                    return acc;
                  }, [])
                  .map((item: any) => {
                    const variance = item.actual - item.budget;
                    const variancePercent = item.budget > 0 ? (variance / item.budget) * 100 : 0;
                    
                    return (
                      <div key={item.cost_center_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">
                            {costCenters.find(cc => cc.id === item.cost_center_id)?.name || 'Centro não identificado'}
                          </p>
                          <p className="text-sm text-gray-600">
                            Orçado: {formatCurrency(item.budget)} | Realizado: {formatCurrency(item.actual)}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${getVarianceColor(variance, false)}`}>
                            {formatPercent(variancePercent)}
                          </p>
                          <p className="text-xs text-gray-500">variação</p>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Análise Mensal */}
      {activeTab === 'monthly' && (
        <div className="space-y-6">
          <div className="flex items-center space-x-4 mb-6">
            <label className="block text-sm font-medium text-gray-700">
              Mês de Análise:
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                <option key={month} value={month}>
                  {getMonthName(month)}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                Detalhamento - {getMonthName(selectedMonth)} 2024
              </h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 border-b border-gray-200">
                  <tr>
                    <th className="text-left p-4 font-semibold text-gray-900">Descrição</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Centro de Custo</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Orçado</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Realizado</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Variação</th>
                    <th className="text-left p-4 font-semibold text-gray-900">%</th>
                    <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {filteredBudgetLines.map((line) => {
                    const monthData = getMonthlyData(line, selectedMonth);
                    const variance = monthData.actual - monthData.budget;
                    const variancePercent = monthData.budget > 0 ? (variance / monthData.budget) * 100 : 0;
                    
                    return (
                      <tr key={line.id} className="hover:bg-gray-50">
                        <td className="p-4">
                          <span className="font-medium text-gray-900">{line.description}</span>
                        </td>
                        <td className="p-4">
                          <span className="text-gray-600">
                            {costCenters.find(cc => cc.id === line.cost_center_id)?.name || 'N/A'}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            line.line_type === 'RECEITA' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                          }`}>
                            {line.line_type}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-blue-600">
                            {formatCurrency(monthData.budget)}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className="font-semibold text-green-600">
                            {formatCurrency(monthData.actual)}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`font-semibold ${getVarianceColor(variance, line.line_type === 'RECEITA')}`}>
                            {variance > 0 ? '+' : ''}{formatCurrency(variance)}
                          </span>
                        </td>
                        <td className="p-4">
                          <span className={`font-semibold ${getVarianceColor(variance, line.line_type === 'RECEITA')}`}>
                            {formatPercent(variancePercent)}
                          </span>
                        </td>
                        <td className="p-4">
                          {Math.abs(variancePercent) > 15 ? (
                            <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                              Crítico
                            </span>
                          ) : Math.abs(variancePercent) > 10 ? (
                            <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                              Atenção
                            </span>
                          ) : (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                              OK
                            </span>
                          )}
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

      {/* Análise de Desvios */}
      {activeTab === 'variances' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Desvios Significativos (&gt;10%)</h3>
            
            <div className="space-y-4">
              {budgetLines
                .filter(line => Math.abs(line.variance_percent) > 10)
                .sort((a, b) => Math.abs(b.variance_percent) - Math.abs(a.variance_percent))
                .map((line) => (
                  <div key={line.id} className={`p-4 rounded-lg border-l-4 ${
                    Math.abs(line.variance_percent) > 20 
                      ? 'border-red-400 bg-red-50' 
                      : 'border-yellow-400 bg-yellow-50'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900">{line.description}</h4>
                        <p className="text-sm text-gray-600">
                          {costCenters.find(cc => cc.id === line.cost_center_id)?.name} • {line.line_type}
                        </p>
                        <div className="mt-2 grid grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Orçado:</span>
                            <p className="font-semibold">{formatCurrency(line.total_budget)}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Realizado:</span>
                            <p className="font-semibold">{formatCurrency(line.total_actual)}</p>
                          </div>
                          <div>
                            <span className="text-gray-600">Variação:</span>
                            <p className={`font-semibold ${getVarianceColor(line.variance_amount, line.line_type === 'RECEITA')}`}>
                              {formatCurrency(line.variance_amount)} ({formatPercent(line.variance_percent)})
                            </p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="ml-4">
                        {Math.abs(line.variance_percent) > 20 ? (
                          <AlertTriangle className="h-8 w-8 text-red-500" />
                        ) : (
                          <AlertTriangle className="h-8 w-8 text-yellow-500" />
                        )}
                      </div>
                    </div>
                    
                    {line.notes && (
                      <div className="mt-3 p-3 bg-white rounded border">
                        <p className="text-sm text-gray-700">{line.notes}</p>
                      </div>
                    )}
                  </div>
                ))}
            </div>
          </div>

          {/* Recomendações */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Recomendações de Gestão</h3>
            
            <div className="space-y-3">
              <div className="flex items-start space-x-3">
                <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Controle de Despesas</p>
                  <p className="text-sm text-gray-600">
                    Implementar aprovações automáticas para despesas acima de R$ 5.000
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <AlertTriangle className="h-5 w-5 text-yellow-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Revisão Orçamentária</p>
                  <p className="text-sm text-gray-600">
                    Considerar revisão das metas de receita baseada na performance atual
                  </p>
                </div>
              </div>
              
              <div className="flex items-start space-x-3">
                <TrendingUp className="h-5 w-5 text-blue-600 mt-0.5" />
                <div>
                  <p className="font-medium text-gray-900">Oportunidades</p>
                  <p className="text-sm text-gray-600">
                    Receita de exames 12% acima do orçado - avaliar expansão da capacidade
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Aprovações */}
      {activeTab === 'approvals' && (
        <div className="space-y-6">
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Fluxo de Aprovações</h3>
              <button 
                onClick={() => setShowApprovalWorkflow(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <Plus className="h-5 w-5" />
                <span>Configurar Workflow</span>
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <h4 className="font-medium text-yellow-900 mb-2">Pendentes de Aprovação</h4>
                  <p className="text-2xl font-bold text-yellow-600">3</p>
                  <p className="text-sm text-yellow-700">Linhas orçamentárias</p>
                </div>
                
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h4 className="font-medium text-green-900 mb-2">Aprovadas</h4>
                  <p className="text-2xl font-bold text-green-600">12</p>
                  <p className="text-sm text-green-700">Este mês</p>
                </div>
                
                <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h4 className="font-medium text-red-900 mb-2">Rejeitadas</h4>
                  <p className="text-2xl font-bold text-red-600">1</p>
                  <p className="text-sm text-red-700">Requer revisão</p>
                </div>
              </div>

              <div className="border border-gray-200 rounded-lg">
                <div className="p-4 border-b border-gray-200 bg-gray-50">
                  <h4 className="font-medium text-gray-900">Itens Pendentes de Aprovação</h4>
                </div>
                <div className="divide-y divide-gray-200">
                  {budgetLines
                    .filter(line => line.approval_required && line.total_actual === 0)
                    .map((line) => (
                      <div key={line.id} className="p-4 hover:bg-gray-50">
                        <div className="flex items-center justify-between">
                          <div>
                            <p className="font-medium text-gray-900">{line.description}</p>
                            <p className="text-sm text-gray-600">
                              {costCenters.find(cc => cc.id === line.cost_center_id)?.name} • 
                              Valor: {formatCurrency(line.total_budget)}
                            </p>
                          </div>
                          <div className="flex space-x-2">
                            <button className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm">
                              Aprovar
                            </button>
                            <button className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm">
                              Rejeitar
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modais */}
      {showLineForm && (
        <BudgetLineForm
          isOpen={showLineForm}
          onClose={() => {
            setShowLineForm(false);
            setEditingLine(null);
          }}
          onSave={async () => {
            await loadBudgetData();
            setShowLineForm(false);
            setEditingLine(null);
          }}
          budgetId={selectedBudget?.id || ''}
          editingLine={editingLine}
          costCenters={costCenters}
        />
      )}

      {showApprovalWorkflow && (
        <BudgetApprovalWorkflow
          isOpen={showApprovalWorkflow}
          onClose={() => setShowApprovalWorkflow(false)}
          onSave={() => setShowApprovalWorkflow(false)}
        />
      )}
    </div>
  );
}