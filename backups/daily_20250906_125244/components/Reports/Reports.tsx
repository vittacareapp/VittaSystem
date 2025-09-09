import React, { useState, useEffect } from 'react';
import { Download, FileText, BarChart3, PieChart, TrendingUp, Calendar } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { BalanceSheet, IncomeStatement } from '../../types/financial';

export default function Reports() {
  const [activeReport, setActiveReport] = useState('balance-sheet');
  const [loading, setLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date().getFullYear() + '-01-01',
    end: new Date().toISOString().split('T')[0]
  });
  const [balanceSheet, setBalanceSheet] = useState<BalanceSheet | null>(null);
  const [incomeStatement, setIncomeStatement] = useState<IncomeStatement | null>(null);

  const reports = [
    { id: 'balance-sheet', label: 'Balanço Patrimonial', icon: BarChart3 },
    { id: 'income-statement', label: 'DRE', icon: TrendingUp },
    { id: 'trial-balance', label: 'Balancete', icon: PieChart },
    { id: 'ledger', label: 'Livro Razão', icon: FileText },
    { id: 'cash-flow', label: 'Fluxo de Caixa', icon: Calendar }
  ];

  useEffect(() => {
    loadReportData();
  }, [activeReport, dateRange]);

  const loadReportData = async () => {
    try {
      setLoading(true);
      
      if (activeReport === 'balance-sheet') {
        const data = await FinancialService.getBalanceSheet(dateRange.start, dateRange.end);
        setBalanceSheet(data);
      } else if (activeReport === 'income-statement') {
        const data = await FinancialService.getIncomeStatement(dateRange.start, dateRange.end);
        setIncomeStatement(data);
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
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

  const exportReport = (format: 'pdf' | 'excel' | 'csv') => {
    console.log(`📤 Exportando relatório em formato ${format.toUpperCase()}`);
    
    try {
      // Gerar dados do relatório atual
      const reportData = activeReport === 'balance-sheet' ? balanceSheet : incomeStatement;
      const reportTitle = reports.find(r => r.id === activeReport)?.label || 'Relatório';
      
      if (format === 'pdf') {
        // Simular download PDF
        const blob = new Blob([`Relatório ${reportTitle} - PDF simulado`], { type: 'application/pdf' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportTitle.toLowerCase().replace(' ', '-')}-${dateRange.end}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
      } else if (format === 'excel') {
        // Simular download Excel
        const csvContent = `Relatório,${reportTitle}\nData,${dateRange.end}\nFormato,Excel\n`;
        const blob = new Blob([csvContent], { type: 'application/vnd.ms-excel' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportTitle.toLowerCase().replace(' ', '-')}-${dateRange.end}.xlsx`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
      } else if (format === 'csv') {
        // Simular download CSV
        const csvContent = `Relatório,Valor\n${reportTitle},Dados CSV\nData,${dateRange.end}\n`;
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${reportTitle.toLowerCase().replace(' ', '-')}-${dateRange.end}.csv`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
      console.log(`✅ Export ${format.toUpperCase()} executado com sucesso`);
      
    } catch (error) {
      console.error(`❌ Erro ao exportar ${format}:`, error);
      alert(`Erro ao exportar relatório em formato ${format.toUpperCase()}`);
    }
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
            <button 
              onClick={() => exportReport('csv')}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Download className="h-5 w-5" />
              <span>CSV</span>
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
        </div>

        {/* Tabs de relatórios */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {reports.map((report) => {
              const Icon = report.icon;
              return (
                <button
                  key={report.id}
                  onClick={() => setActiveReport(report.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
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
          {/* Balanço Patrimonial */}
          {activeReport === 'balance-sheet' && balanceSheet && (
            <div className="p-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">BALANÇO PATRIMONIAL</h3>
                <p className="text-gray-600">
                  Período: {new Date(dateRange.start).toLocaleDateString('pt-BR')} a {new Date(dateRange.end).toLocaleDateString('pt-BR')}
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* ATIVO */}
                <div>
                  <h4 className="text-xl font-bold text-gray-900 mb-4 border-b-2 border-blue-500 pb-2">
                    ATIVO
                  </h4>
                  
                  <div className="space-y-4">
                    <div>
                      <h5 className="font-semibold text-gray-800 mb-2">ATIVO CIRCULANTE</h5>
                      <div className="ml-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Caixa e Equivalentes</span>
                          <span>{formatCurrency(balanceSheet.assets.current_assets.cash_and_equivalents)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Contas a Receber</span>
                          <span>{formatCurrency(balanceSheet.assets.current_assets.accounts_receivable)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Estoques</span>
                          <span>{formatCurrency(balanceSheet.assets.current_assets.inventory)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Outros Ativos Circulantes</span>
                          <span>{formatCurrency(balanceSheet.assets.current_assets.other_current_assets)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total Ativo Circulante</span>
                          <span>{formatCurrency(balanceSheet.assets.current_assets.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-semibold text-gray-800 mb-2">ATIVO NÃO CIRCULANTE</h5>
                      <div className="ml-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Imobilizado</span>
                          <span>{formatCurrency(balanceSheet.assets.non_current_assets.property_plant_equipment)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Intangível</span>
                          <span>{formatCurrency(balanceSheet.assets.non_current_assets.intangible_assets)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Outros Ativos Não Circulantes</span>
                          <span>{formatCurrency(balanceSheet.assets.non_current_assets.other_non_current_assets)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total Ativo Não Circulante</span>
                          <span>{formatCurrency(balanceSheet.assets.non_current_assets.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-blue-50 p-3 rounded">
                      <div className="flex justify-between font-bold text-lg">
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
                    <div>
                      <h5 className="font-semibold text-gray-800 mb-2">PASSIVO CIRCULANTE</h5>
                      <div className="ml-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Contas a Pagar</span>
                          <span>{formatCurrency(balanceSheet.liabilities.current_liabilities.accounts_payable)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Empréstimos de Curto Prazo</span>
                          <span>{formatCurrency(balanceSheet.liabilities.current_liabilities.short_term_debt)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Provisões</span>
                          <span>{formatCurrency(balanceSheet.liabilities.current_liabilities.accrued_expenses)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total Passivo Circulante</span>
                          <span>{formatCurrency(balanceSheet.liabilities.current_liabilities.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-semibold text-gray-800 mb-2">PASSIVO NÃO CIRCULANTE</h5>
                      <div className="ml-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Empréstimos de Longo Prazo</span>
                          <span>{formatCurrency(balanceSheet.liabilities.non_current_liabilities.long_term_debt)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Outros Passivos Não Circulantes</span>
                          <span>{formatCurrency(balanceSheet.liabilities.non_current_liabilities.other_non_current_liabilities)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total Passivo Não Circulante</span>
                          <span>{formatCurrency(balanceSheet.liabilities.non_current_liabilities.total)}</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <h5 className="font-semibold text-gray-800 mb-2">PATRIMÔNIO LÍQUIDO</h5>
                      <div className="ml-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>Capital Social</span>
                          <span>{formatCurrency(balanceSheet.equity.share_capital)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Lucros Acumulados</span>
                          <span>{formatCurrency(balanceSheet.equity.retained_earnings)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Outras Reservas</span>
                          <span>{formatCurrency(balanceSheet.equity.other_equity)}</span>
                        </div>
                        <div className="flex justify-between font-semibold border-t pt-1">
                          <span>Total Patrimônio Líquido</span>
                          <span>{formatCurrency(balanceSheet.equity.total_equity)}</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-red-50 p-3 rounded">
                      <div className="flex justify-between font-bold text-lg">
                        <span>TOTAL PASSIVO + PL</span>
                        <span>{formatCurrency(balanceSheet.total_liabilities_equity)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* DRE */}
          {activeReport === 'income-statement' && incomeStatement && (
            <div className="p-6">
              <div className="text-center mb-8">
                <h3 className="text-2xl font-bold text-gray-900">DEMONSTRAÇÃO DO RESULTADO DO EXERCÍCIO</h3>
                <p className="text-gray-600">
                  Período: {new Date(dateRange.start).toLocaleDateString('pt-BR')} a {new Date(dateRange.end).toLocaleDateString('pt-BR')}
                </p>
              </div>

              <div className="max-w-2xl mx-auto space-y-4">
                <div className="flex justify-between text-lg">
                  <span className="font-semibold">RECEITA BRUTA</span>
                  <span>{formatCurrency(incomeStatement.revenue.gross_revenue)}</span>
                </div>

                <div className="ml-4">
                  <div className="flex justify-between">
                    <span>(-) Deduções da Receita</span>
                    <span className="text-red-600">({formatCurrency(incomeStatement.revenue.deductions)})</span>
                  </div>
                </div>

                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>RECEITA LÍQUIDA</span>
                  <span>{formatCurrency(incomeStatement.revenue.net_revenue)}</span>
                </div>

                <div className="flex justify-between">
                  <span>(-) Custo dos Serviços Prestados</span>
                  <span className="text-red-600">({formatCurrency(incomeStatement.costs.cost_of_goods_sold)})</span>
                </div>

                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>LUCRO BRUTO</span>
                  <span>{formatCurrency(incomeStatement.costs.gross_profit)}</span>
                </div>

                <div>
                  <div className="flex justify-between font-medium mb-2">
                    <span>DESPESAS OPERACIONAIS</span>
                    <span className="text-red-600">({formatCurrency(incomeStatement.expenses.operating_expenses.total)})</span>
                  </div>
                  <div className="ml-4 space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>Despesas Administrativas</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.operating_expenses.administrative)})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Despesas Comerciais</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.operating_expenses.selling)})</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Despesas Gerais</span>
                      <span className="text-red-600">({formatCurrency(incomeStatement.expenses.operating_expenses.general)})</span>
                    </div>
                  </div>
                </div>

                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>EBITDA</span>
                  <span>{formatCurrency(incomeStatement.ebitda)}</span>
                </div>

                <div className="flex justify-between">
                  <span>(-) Depreciação e Amortização</span>
                  <span className="text-red-600">({formatCurrency(incomeStatement.depreciation)})</span>
                </div>

                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>EBIT (Resultado Operacional)</span>
                  <span>{formatCurrency(incomeStatement.ebit)}</span>
                </div>

                <div className="flex justify-between">
                  <span>Resultado Financeiro</span>
                  <span className={incomeStatement.financial_result >= 0 ? 'text-green-600' : 'text-red-600'}>
                    {formatCurrency(incomeStatement.financial_result)}
                  </span>
                </div>

                <div className="flex justify-between text-lg font-semibold border-t pt-2">
                  <span>RESULTADO ANTES DOS IMPOSTOS</span>
                  <span>{formatCurrency(incomeStatement.profit_before_taxes)}</span>
                </div>

                <div className="flex justify-between">
                  <span>(-) Impostos sobre o Lucro</span>
                  <span className="text-red-600">({formatCurrency(incomeStatement.taxes)})</span>
                </div>

                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="flex justify-between text-xl font-bold">
                    <span>LUCRO LÍQUIDO DO EXERCÍCIO</span>
                    <span className={incomeStatement.net_profit >= 0 ? 'text-green-600' : 'text-red-600'}>
                      {formatCurrency(incomeStatement.net_profit)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Outros relatórios */}
          {!['balance-sheet', 'income-statement'].includes(activeReport) && (
            <div className="p-8 text-center">
              <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                {reports.find(r => r.id === activeReport)?.label}
              </h3>
              <p className="text-gray-600">
                Este relatório está em desenvolvimento e será disponibilizado em breve.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}