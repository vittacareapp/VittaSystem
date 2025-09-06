import React, { useState, useEffect } from 'react';
import { Download, FileText, BarChart3, PieChart, TrendingUp, Calendar, Filter, Eye } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { BalanceSheetDetailed, IncomeStatementDetailed, CashFlowStatement } from '../../types/enterprise';

export default function EnterpriseReports() {
  const [activeReport, setActiveReport] = useState('balance-sheet');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date().getFullYear() + '-01-01',
    end: new Date().toISOString().split('T')[0]
  });
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheetDetailed | null>(null);
  const [incomeStatement, setIncomeStatement] = useState<IncomeStatementDetailed | null>(null);
  const [cashFlowStatement, setCashFlowStatement] = useState<CashFlowStatement | null>(null);
  const [reportFormat, setReportFormat] = useState('detailed');

  const reports = [
    { id: 'balance-sheet', label: 'Balanço Patrimonial', icon: BarChart3, description: 'Posição patrimonial e financeira' },
    { id: 'income-statement', label: 'DRE', icon: TrendingUp, description: 'Demonstração do Resultado do Exercício' },
    { id: 'cash-flow', label: 'DFC', icon: PieChart, description: 'Demonstração dos Fluxos de Caixa' },
    { id: 'trial-balance', label: 'Balancete', icon: FileText, description: 'Balancete de Verificação' },
    { id: 'general-ledger', label: 'Livro Razão', icon: FileText, description: 'Movimentação por conta contábil' },
    { id: 'journal', label: 'Livro Diário', icon: FileText, description: 'Lançamentos cronológicos' },
    { id: 'tax-reports', label: 'Relatórios Fiscais', icon: Calculator, description: 'SPED, ECD, ECF' },
    { id: 'management', label: 'Relatórios Gerenciais', icon: Target, description: 'Análises executivas' }
  ];

  useEffect(() => {
    loadReportData();
  }, [activeReport, dateRange]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      
      switch (activeReport) {
        case 'balance-sheet':
          const balanceData = await FinancialService.getDetailedBalanceSheet(dateRange.end);
          setBalanceSheet(balanceData);
          break;
        case 'income-statement':
          const incomeData = await FinancialService.getDetailedIncomeStatement(dateRange.start, dateRange.end);
          setIncomeStatement(incomeData);
          break;
        case 'cash-flow':
          const cashFlowData = await FinancialService.getCashFlowStatement(dateRange.start, dateRange.end);
          setCashFlowStatement(cashFlowData);
          break;
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
    } finally {
      setLoading(false);
    }
  };

  const exportReport = async (format: 'pdf' | 'excel' | 'csv') => {
    try {
      await FinancialService.exportReport(activeReport, dateRange, format);
      alert(`Relatório exportado em formato ${format.toUpperCase()}`);
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      alert('Erro ao exportar relatório');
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

  const renderAccountGroup = (title: string, accounts: any[], total: number, level: number = 0) => {
    return (
      <div className={`${level > 0 ? 'ml-4' : ''}`}>
        <div className={`flex justify-between py-2 ${level === 0 ? 'font-bold text-lg border-b-2 border-gray-300' : 'font-semibold'}`}>
          <span>{title}</span>
          <span>{formatCurrency(total)}</span>
        </div>
        {accounts.map((account, index) => (
          <div key={index} className="flex justify-between py-1 text-sm ml-4">
            <span>{account.account_name}</span>
            <span>{formatCurrency(account.net_balance)}</span>
          </div>
        ))}
      </div>
    );
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Relatórios Contábeis</h2>
            <p className="text-gray-600">Demonstrativos oficiais e relatórios gerenciais</p>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => exportReport('pdf')}
              className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Download className="h-5 w-5" />
              <span>PDF</span>
            </button>
            <button 
              onClick={() => exportReport('excel')}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Download className="h-5 w-5" />
              <span>Excel</span>
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex items-center space-x-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Inicial
            </label>
            <input
              type="date"
              value={dateRange.start}
              onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Data Final
            </label>
            <input
              type="date"
              value={dateRange.end}
              onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Formato
            </label>
            <select
              value={reportFormat}
              onChange={(e) => setReportFormat(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="detailed">Detalhado</option>
              <option value="summary">Resumido</option>
              <option value="comparative">Comparativo</option>
            </select>
          </div>
        </div>

        {/* Tabs de relatórios */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8 overflow-x-auto">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveReport(report.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 whitespace-nowrap ${
                    activeReport === report.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{report.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {loading ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
            <div className="space-y-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-4 bg-gray-200 rounded"></div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          {/* Balanço Patrimonial Detalhado */}
          {activeReport === 'balance-sheet' && balanceSheet && (
            <div className="p-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">BALANÇO PATRIMONIAL</h3>
                <p className="text-gray-600">
                  Em {formatDate(dateRange.end)}
                </p>
                <p className="text-sm text-gray-500">
                  (Valores expressos em Reais)
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* ATIVO */}
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-blue-500 pb-2">
                    ATIVO
                  </h4>
                  
                  <div className="space-y-4">
                    {/* Ativo Circulante */}
                    <div>
                      {renderAccountGroup(
                        'ATIVO CIRCULANTE',
                        [],
                        balanceSheet.assets.current_assets.total_current_assets
                      )}
                      <div className="ml-4 space-y-2">
                        {renderAccountGroup(
                          'Caixa e Equivalentes de Caixa',
                          balanceSheet.assets.current_assets.cash_and_equivalents.accounts,
                          balanceSheet.assets.current_assets.cash_and_equivalents.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Contas a Receber',
                          balanceSheet.assets.current_assets.accounts_receivable.accounts,
                          balanceSheet.assets.current_assets.accounts_receivable.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Estoques',
                          balanceSheet.assets.current_assets.inventory.accounts,
                          balanceSheet.assets.current_assets.inventory.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Despesas Antecipadas',
                          balanceSheet.assets.current_assets.prepaid_expenses.accounts,
                          balanceSheet.assets.current_assets.prepaid_expenses.total,
                          1
                        )}
                      </div>
                    </div>

                    {/* Ativo Não Circulante */}
                    <div>
                      {renderAccountGroup(
                        'ATIVO NÃO CIRCULANTE',
                        [],
                        balanceSheet.assets.non_current_assets.total_non_current_assets
                      )}
                      <div className="ml-4 space-y-2">
                        {renderAccountGroup(
                          'Investimentos',
                          balanceSheet.assets.non_current_assets.investments.accounts,
                          balanceSheet.assets.non_current_assets.investments.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Imobilizado',
                          balanceSheet.assets.non_current_assets.property_plant_equipment.accounts,
                          balanceSheet.assets.non_current_assets.property_plant_equipment.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Intangível',
                          balanceSheet.assets.non_current_assets.intangible_assets.accounts,
                          balanceSheet.assets.non_current_assets.intangible_assets.total,
                          1
                        )}
                      </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded">
                      <div className="flex justify-between font-bold text-xl">
                        <span>TOTAL DO ATIVO</span>
                        <span>{formatCurrency(balanceSheet.assets.total_assets)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* PASSIVO E PATRIMÔNIO LÍQUIDO */}
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-red-500 pb-2">
                    PASSIVO E PATRIMÔNIO LÍQUIDO
                  </h4>
                  
                  <div className="space-y-4">
                    {/* Passivo Circulante */}
                    <div>
                      {renderAccountGroup(
                        'PASSIVO CIRCULANTE',
                        [],
                        balanceSheet.liabilities.current_liabilities.total_current_liabilities
                      )}
                      <div className="ml-4 space-y-2">
                        {renderAccountGroup(
                          'Contas a Pagar',
                          balanceSheet.liabilities.current_liabilities.accounts_payable.accounts,
                          balanceSheet.liabilities.current_liabilities.accounts_payable.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Empréstimos de Curto Prazo',
                          balanceSheet.liabilities.current_liabilities.short_term_debt.accounts,
                          balanceSheet.liabilities.current_liabilities.short_term_debt.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Provisões',
                          balanceSheet.liabilities.current_liabilities.accrued_expenses.accounts,
                          balanceSheet.liabilities.current_liabilities.accrued_expenses.total,
                          1
                        )}
                      </div>
                    </div>

                    {/* Passivo Não Circulante */}
                    <div>
                      {renderAccountGroup(
                        'PASSIVO NÃO CIRCULANTE',
                        [],
                        balanceSheet.liabilities.non_current_liabilities.total_non_current_liabilities
                      )}
                      <div className="ml-4 space-y-2">
                        {renderAccountGroup(
                          'Empréstimos de Longo Prazo',
                          balanceSheet.liabilities.non_current_liabilities.long_term_debt.accounts,
                          balanceSheet.liabilities.non_current_liabilities.long_term_debt.total,
                          1
                        )}
                      </div>
                    </div>

                    {/* Patrimônio Líquido */}
                    <div>
                      {renderAccountGroup(
                        'PATRIMÔNIO LÍQUIDO',
                        [],
                        balanceSheet.equity.total_equity
                      )}
                      <div className="ml-4 space-y-2">
                        {renderAccountGroup(
                          'Capital Social',
                          balanceSheet.equity.share_capital.accounts,
                          balanceSheet.equity.share_capital.total,
                          1
                        )}
                        {renderAccountGroup(
                          'Lucros Acumulados',
                          balanceSheet.equity.retained_earnings.accounts,
                          balanceSheet.equity.retained_earnings.total,
                          1
                        )}
                      </div>
                    </div>

                    <div className="bg-red-50 p-3 rounded">
                      <div className="flex justify-between font-bold text-xl">
                        <span>TOTAL PASSIVO + PL</span>
                        <span>{formatCurrency(balanceSheet.total_liabilities_equity)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DRE Detalhada */}
          {activeReport === 'income-statement' && incomeStatement && (
            <div className="p-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO</h3>
                <p className="text-gray-600">
                  Período: {formatDate(incomeStatement.start_date)} a {formatDate(incomeStatement.end_date)}
                </p>
                <p className="text-sm text-gray-500">
                  (Valores expressos em Reais)
                </p>
              </div>

              <div className="max-w-3xl mx-auto space-y-4">
                {/* Receitas */}
                <div>
                  <div className="flex justify-between text-lg font-bold border-b pb-2">
                    <span>RECEITA BRUTA</span>
                    <span>{formatCurrency(incomeStatement.revenue.gross_revenue.total)}</span>
                  </div>
                  
                  <div className="ml-4 mt-2 space-y-1">
                    <div className="flex justify-between text-red-600">
                      <span>(-) Devoluções e Cancelamentos</span>
                      <span>({formatCurrency(incomeStatement.revenue.sales_deductions.returns_and_cancellations.total)})</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>(-) Descontos Comerciais</span>
                      <span>({formatCurrency(incomeStatement.revenue.sales_deductions.sales_discounts.total)})</span>
                    </div>
                    <div className="flex justify-between text-red-600">
                      <span>(-) Impostos sobre Vendas</span>
                      <span>({formatCurrency(incomeStatement.revenue.sales_deductions.taxes_on_sales.total)})</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>RECEITA LÍQUIDA</span>
                    <span>{formatCurrency(incomeStatement.revenue.net_revenue)}</span>
                  </div>
                </div>

                {/* Custos */}
                <div>
                  <div className="flex justify-between text-red-600">
                    <span>(-) Custo dos Serviços Prestados</span>
                    <span>({formatCurrency(incomeStatement.costs.total_costs)})</span>
                  </div>
                  
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>LUCRO BRUTO</span>
                    <span>{formatCurrency(incomeStatement.costs.gross_profit)}</span>
                  </div>
                </div>

                {/* Despesas Operacionais */}
                <div>
                  <div className="flex justify-between font-medium mb-2">
                    <span>DESPESAS OPERACIONAIS</span>
                    <span className="text-red-600">({formatCurrency(incomeStatement.expenses.total_operating_expenses)})</span>
                  </div>
                  <div className="ml-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Despesas Comerciais</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.selling_expenses.total)})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Despesas Administrativas</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.administrative_expenses.total)})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Outras Despesas Operacionais</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.other_operating_expenses.total)})</span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>RESULTADO OPERACIONAL</span>
                    <span>{formatCurrency(incomeStatement.expenses.operating_result)}</span>
                  </div>
                </div>

                {/* Resultado Financeiro */}
                <div>
                  <div className="flex justify-between">
                    <span>Receitas Financeiras</span>
                    <span className="text-green-600">{formatCurrency(incomeStatement.financial_result.financial_revenues.total)}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Despesas Financeiras</span>
                    <span className="text-red-600">({formatCurrency(incomeStatement.financial_result.financial_expenses.total)})</span>
                  </div>
                  
                  <div className="flex justify-between text-lg font-bold border-t pt-2 mt-2">
                    <span>RESULTADO ANTES DOS IMPOSTOS</span>
                    <span>{formatCurrency(incomeStatement.result_before_taxes)}</span>
                  </div>
                </div>

                {/* Impostos */}
                <div>
                  <div className="flex justify-between text-red-600">
                    <span>(-) Imposto de Renda e Contribuições</span>
                    <span>({formatCurrency(incomeStatement.income_tax_and_contributions.total_tax)})</span>
                  </div>
                </div>

                {/* Resultado Final */}
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex justify-between text-xl font-bold">
                    <span>LUCRO LÍQUIDO DO EXERCÍCIO</span>
                    <span className={incomeStatement.net_result >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(incomeStatement.net_result)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DFC */}
          {activeReport === 'cash-flow' && cashFlowStatement && (
            <div className="p-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">DEMONSTRAÇÃO DOS FLUXOS DE CAIXA</h3>
                <p className="text-gray-600">
                  Período: {formatDate(cashFlowStatement.start_date)} a {formatDate(cashFlowStatement.end_date)}
                </p>
              </div>

              <div className="max-w-3xl mx-auto space-y-6">
                {/* Atividades Operacionais */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-bold text-gray-900 mb-3">FLUXO DE CAIXA DAS ATIVIDADES OPERACIONAIS</h4>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Lucro Líquido do Exercício</span>
                      <span className="font-semibold">{formatCurrency(cashFlowStatement.operating_activities.net_income)}</span>
                    </div>
                    
                    <div className="ml-4 space-y-1">
                      <p className="font-medium text-gray-700">Ajustes:</p>
                      <div className="flex justify-between">
                        <span>Depreciação e Amortização</span>
                        <span>{formatCurrency(cashFlowStatement.operating_activities.adjustments.depreciation_amortization)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Provisões</span>
                        <span>{formatCurrency(cashFlowStatement.operating_activities.adjustments.provisions)}</span>
                      </div>
                    </div>
                    
                    <div className="ml-4 space-y-1">
                      <p className="font-medium text-gray-700">Variações no Capital de Giro:</p>
                      <div className="flex justify-between">
                        <span>Contas a Receber</span>
                        <span>{formatCurrency(cashFlowStatement.operating_activities.working_capital_changes.accounts_receivable_change)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Contas a Pagar</span>
                        <span>{formatCurrency(cashFlowStatement.operating_activities.working_capital_changes.accounts_payable_change)}</span>
                      </div>
                    </div>
                    
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-bold">
                        <span>Caixa Líquido das Atividades Operacionais</span>
                        <span>{formatCurrency(cashFlowStatement.operating_activities.net_cash_from_operating)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Atividades de Investimento */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-bold text-gray-900 mb-3">FLUXO DE CAIXA DAS ATIVIDADES DE INVESTIMENTO</h4>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Aquisição de Imobilizado</span>
                      <span className="text-red-600">({formatCurrency(Math.abs(cashFlowStatement.investing_activities.property_plant_equipment_purchases))})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Venda de Imobilizado</span>
                      <span className="text-green-600">{formatCurrency(cashFlowStatement.investing_activities.property_plant_equipment_sales)}</span>
                    </div>
                    
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-bold">
                        <span>Caixa Líquido das Atividades de Investimento</span>
                        <span className={cashFlowStatement.investing_activities.net_cash_from_investing >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {formatCurrency(cashFlowStatement.investing_activities.net_cash_from_investing)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Atividades de Financiamento */}
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-bold text-gray-900 mb-3">FLUXO DE CAIXA DAS ATIVIDADES DE FINANCIAMENTO</h4>
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Captação de Empréstimos</span>
                      <span className="text-green-600">{formatCurrency(cashFlowStatement.financing_activities.debt_proceeds)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Pagamento de Empréstimos</span>
                      <span className="text-red-600">({formatCurrency(Math.abs(cashFlowStatement.financing_activities.debt_payments))})</span>
                    </div>
                    
                    <div className="border-t pt-2 mt-2">
                      <div className="flex justify-between font-bold">
                        <span>Caixa Líquido das Atividades de Financiamento</span>
                        <span className={cashFlowStatement.financing_activities.net_cash_from_financing >= 0 ? 'text-green-600' : 'text-red-600'}>
                          {formatCurrency(cashFlowStatement.financing_activities.net_cash_from_financing)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Resumo Final */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="space-y-2">
                    <div className="flex justify-between font-bold text-lg">
                      <span>VARIAÇÃO LÍQUIDA DO CAIXA</span>
                      <span className={cashFlowStatement.net_cash_change >= 0 ? 'text-green-600' : 'text-red-600'}>
                        {formatCurrency(cashFlowStatement.net_cash_change)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Caixa no Início do Período</span>
                      <span>{formatCurrency(cashFlowStatement.cash_beginning_period)}</span>
                    </div>
                    <div className="flex justify-between font-bold text-lg border-t pt-2">
                      <span>CAIXA NO FINAL DO PERÍODO</span>
                      <span>{formatCurrency(cashFlowStatement.cash_end_period)}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Outros relatórios */}
          {!['balance-sheet', 'income-statement', 'cash-flow'].includes(activeReport) && (
            <div className="p-8 text-center">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {reports.find(r => r.id === activeReport)?.label}
              </h3>
              <p className="text-gray-600 mb-4">
                {reports.find(r => r.id === activeReport)?.description}
              </p>
              <p className="text-gray-500">
                Este relatório está em desenvolvimento e será disponibilizado em breve.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}