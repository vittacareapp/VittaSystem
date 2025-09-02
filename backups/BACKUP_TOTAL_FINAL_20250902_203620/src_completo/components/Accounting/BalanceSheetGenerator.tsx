import React, { useState, useEffect } from 'react';
import { 
  Scale, TrendingUp, TrendingDown, AlertTriangle, CheckCircle,
  Download, Calendar, BarChart3, PieChart, Filter, Eye,
  ChevronRight, ChevronDown, DollarSign, Building, Shield
} from 'lucide-react';
import type { EnterpriseChartOfAccounts, BalanceSheet } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface BalanceSheetData {
  period: string;
  assets: {
    current_assets: {
      cash_and_equivalents: number;
      accounts_receivable: number;
      inventory: number;
      other_current_assets: number;
      total: number;
    };
    non_current_assets: {
      property_plant_equipment: number;
      accumulated_depreciation: number;
      net_property_plant_equipment: number;
      intangible_assets: number;
      other_non_current_assets: number;
      total: number;
    };
    total_assets: number;
  };
  liabilities: {
    current_liabilities: {
      accounts_payable: number;
      short_term_debt: number;
      accrued_expenses: number;
      taxes_payable: number;
      other_current_liabilities: number;
      total: number;
    };
    non_current_liabilities: {
      long_term_debt: number;
      deferred_tax_liabilities: number;
      other_non_current_liabilities: number;
      total: number;
    };
    total_liabilities: number;
  };
  equity: {
    share_capital: number;
    retained_earnings: number;
    current_year_earnings: number;
    other_comprehensive_income: number;
    total_equity: number;
  };
  total_liabilities_equity: number;
  balance_validation: {
    is_balanced: boolean;
    difference: number;
  };
}

interface BalanceSheetGeneratorProps {
  accounts: EnterpriseChartOfAccounts[];
}

export default function BalanceSheetGenerator({ accounts }: BalanceSheetGeneratorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('2024-12-31');
  const [comparisonPeriod, setComparisonPeriod] = useState('2023-12-31');
  const [viewMode, setViewMode] = useState<'summary' | 'detailed'>('summary');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['assets', 'liabilities', 'equity']));
  const [balanceData, setBalanceData] = useState<BalanceSheetData[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock Balance Sheet data para demonstração
  const mockBalanceData: BalanceSheetData[] = [
    {
      period: '2024-12-31',
      assets: {
        current_assets: {
          cash_and_equivalents: 125000,
          accounts_receivable: 185000,
          inventory: 45000,
          other_current_assets: 15000,
          total: 370000
        },
        non_current_assets: {
          property_plant_equipment: 450000,
          accumulated_depreciation: -135000,
          net_property_plant_equipment: 315000,
          intangible_assets: 25000,
          other_non_current_assets: 10000,
          total: 350000
        },
        total_assets: 720000
      },
      liabilities: {
        current_liabilities: {
          accounts_payable: 85000,
          short_term_debt: 50000,
          accrued_expenses: 35000,
          taxes_payable: 25000,
          other_current_liabilities: 15000,
          total: 210000
        },
        non_current_liabilities: {
          long_term_debt: 180000,
          deferred_tax_liabilities: 20000,
          other_non_current_liabilities: 10000,
          total: 210000
        },
        total_liabilities: 420000
      },
      equity: {
        share_capital: 100000,
        retained_earnings: 150000,
        current_year_earnings: 50000,
        other_comprehensive_income: 0,
        total_equity: 300000
      },
      total_liabilities_equity: 720000,
      balance_validation: {
        is_balanced: true,
        difference: 0
      }
    },
    {
      period: '2023-12-31',
      assets: {
        current_assets: {
          cash_and_equivalents: 95000,
          accounts_receivable: 165000,
          inventory: 40000,
          other_current_assets: 12000,
          total: 312000
        },
        non_current_assets: {
          property_plant_equipment: 420000,
          accumulated_depreciation: -105000,
          net_property_plant_equipment: 315000,
          intangible_assets: 30000,
          other_non_current_assets: 8000,
          total: 353000
        },
        total_assets: 665000
      },
      liabilities: {
        current_liabilities: {
          accounts_payable: 75000,
          short_term_debt: 40000,
          accrued_expenses: 30000,
          taxes_payable: 20000,
          other_current_liabilities: 10000,
          total: 175000
        },
        non_current_liabilities: {
          long_term_debt: 200000,
          deferred_tax_liabilities: 15000,
          other_non_current_liabilities: 5000,
          total: 220000
        },
        total_liabilities: 395000
      },
      equity: {
        share_capital: 100000,
        retained_earnings: 125000,
        current_year_earnings: 45000,
        other_comprehensive_income: 0,
        total_equity: 270000
      },
      total_liabilities_equity: 665000,
      balance_validation: {
        is_balanced: true,
        difference: 0
      }
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setBalanceData(mockBalanceData);
      setLoading(false);
    }, 800);
  }, [selectedPeriod, comparisonPeriod]);

  const toggleSection = (section: string) => {
    const newExpanded = new Set(expandedSections);
    if (newExpanded.has(section)) {
      newExpanded.delete(section);
    } else {
      newExpanded.add(section);
    }
    setExpandedSections(newExpanded);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value.toFixed(2)}%`;
  };

  const calculateVariation = (current: number, previous: number) => {
    if (previous === 0) return 0;
    return ((current - previous) / previous) * 100;
  };

  const calculateRatio = (numerator: number, denominator: number) => {
    if (denominator === 0) return 0;
    return numerator / denominator;
  };

  const currentData = balanceData.find(d => d.period === selectedPeriod);
  const comparisonData = balanceData.find(d => d.period === comparisonPeriod);

  // Financial Ratios
  const ratios = currentData ? {
    liquidity: {
      current_ratio: calculateRatio(currentData.assets.current_assets.total, currentData.liabilities.current_liabilities.total),
      quick_ratio: calculateRatio(
        currentData.assets.current_assets.total - currentData.assets.current_assets.inventory,
        currentData.liabilities.current_liabilities.total
      ),
      cash_ratio: calculateRatio(currentData.assets.current_assets.cash_and_equivalents, currentData.liabilities.current_liabilities.total)
    },
    leverage: {
      debt_to_equity: calculateRatio(currentData.liabilities.total_liabilities, currentData.equity.total_equity),
      debt_to_assets: calculateRatio(currentData.liabilities.total_liabilities, currentData.assets.total_assets),
      equity_multiplier: calculateRatio(currentData.assets.total_assets, currentData.equity.total_equity)
    },
    efficiency: {
      asset_turnover: 1.2, // Mock - would be calculated from revenue
      equity_turnover: 1.8, // Mock - would be calculated from revenue
      working_capital: currentData.assets.current_assets.total - currentData.liabilities.current_liabilities.total
    }
  } : null;

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-3 gap-4 mb-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Balanço Patrimonial</h2>
            <p className="text-gray-600 mt-1">
              Posição patrimonial e financeira com análise de indicadores
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <BarChart3 className="h-4 w-4" />
              <span>Análise</span>
            </button>
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex items-center space-x-2">
            <Calendar className="h-5 w-5 text-gray-400" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="2024-12-31">31/12/2024</option>
              <option value="2024-09-30">30/09/2024</option>
              <option value="2024-06-30">30/06/2024</option>
              <option value="2024-03-31">31/03/2024</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">vs</span>
            <select
              value={comparisonPeriod}
              onChange={(e) => setComparisonPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="2023-12-31">31/12/2023</option>
              <option value="2024-09-30">30/09/2024</option>
              <option value="2024-06-30">30/06/2024</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('summary')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'summary' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Resumo
            </button>
            <button
              onClick={() => setViewMode('detailed')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'detailed' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Detalhado
            </button>
          </div>
        </div>
      </div>

      {/* Balance Validation Alert */}
      {currentData && (
        <div className={`mb-6 p-4 rounded-lg border ${
          currentData.balance_validation.is_balanced 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-center space-x-2">
            {currentData.balance_validation.is_balanced ? (
              <CheckCircle className="h-5 w-5 text-green-600" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-600" />
            )}
            <span className={`font-medium ${
              currentData.balance_validation.is_balanced ? 'text-green-800' : 'text-red-800'
            }`}>
              {currentData.balance_validation.is_balanced 
                ? 'Balanço equilibrado - Ativo = Passivo + Patrimônio Líquido'
                : `Balanço desbalanceado - Diferença: ${formatCurrency(currentData.balance_validation.difference)}`
              }
            </span>
          </div>
        </div>
      )}

      {/* Key Metrics */}
      {currentData && ratios && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Total do Ativo</h3>
              <Building className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(currentData.assets.total_assets)}</p>
            {comparisonData && (
              <p className="text-sm text-gray-600 mt-1">
                {calculateVariation(currentData.assets.total_assets, comparisonData.assets.total_assets) > 0 ? '+' : ''}
                {formatPercentage(calculateVariation(currentData.assets.total_assets, comparisonData.assets.total_assets))}
              </p>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Liquidez Corrente</h3>
              <DollarSign className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{ratios.liquidity.current_ratio.toFixed(2)}</p>
            <p className="text-sm text-gray-600 mt-1">
              {ratios.liquidity.current_ratio > 1 ? 'Saudável' : 'Atenção'}
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Capital de Giro</h3>
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(ratios.efficiency.working_capital)}</p>
            <p className="text-sm text-gray-600 mt-1">
              {ratios.efficiency.working_capital > 0 ? 'Positivo' : 'Negativo'}
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Endividamento</h3>
              <Shield className="h-5 w-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatPercentage(ratios.leverage.debt_to_assets * 100)}</p>
            <p className="text-sm text-gray-600 mt-1">
              {ratios.leverage.debt_to_assets < 0.5 ? 'Baixo' : ratios.leverage.debt_to_assets < 0.7 ? 'Moderado' : 'Alto'}
            </p>
          </div>
        </div>
      )}

      {/* Balance Sheet */}
      {currentData && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Assets */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-blue-50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-blue-900">ATIVO</h3>
                <span className="text-2xl font-bold text-blue-900">
                  {formatCurrency(currentData.assets.total_assets)}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              {/* Current Assets */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSection('current_assets')}
                  className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {expandedSections.has('current_assets') ? (
                      <ChevronDown className="h-4 w-4 text-gray-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-600" />
                    )}
                    <span className="font-medium text-gray-900">Ativo Circulante</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(currentData.assets.current_assets.total)}
                  </span>
                </button>
                
                {expandedSections.has('current_assets') && (
                  <div className="mt-3 ml-6 space-y-2">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Disponível</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.current_assets.cash_and_equivalents)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Contas a Receber</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.current_assets.accounts_receivable)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Estoques</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.current_assets.inventory)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-700">Outros Ativos Circulantes</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.current_assets.other_current_assets)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Non-Current Assets */}
              <div>
                <button
                  onClick={() => toggleSection('non_current_assets')}
                  className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {expandedSections.has('non_current_assets') ? (
                      <ChevronDown className="h-4 w-4 text-gray-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-600" />
                    )}
                    <span className="font-medium text-gray-900">Ativo Não Circulante</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(currentData.assets.non_current_assets.total)}
                  </span>
                </button>
                
                {expandedSections.has('non_current_assets') && (
                  <div className="mt-3 ml-6 space-y-2">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Imobilizado Bruto</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.non_current_assets.property_plant_equipment)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">(-) Depreciação Acumulada</span>
                      <span className="text-sm font-medium text-red-600">
                        {formatCurrency(currentData.assets.non_current_assets.accumulated_depreciation)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm font-semibold text-gray-800">Imobilizado Líquido</span>
                      <span className="text-sm font-semibold text-gray-900">
                        {formatCurrency(currentData.assets.non_current_assets.net_property_plant_equipment)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Intangível</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.non_current_assets.intangible_assets)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-700">Outros Ativos Não Circulantes</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.assets.non_current_assets.other_non_current_assets)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Liabilities & Equity */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200 bg-red-50">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-red-900">PASSIVO + PATRIMÔNIO LÍQUIDO</h3>
                <span className="text-2xl font-bold text-red-900">
                  {formatCurrency(currentData.total_liabilities_equity)}
                </span>
              </div>
            </div>
            
            <div className="p-6">
              {/* Current Liabilities */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSection('current_liabilities')}
                  className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {expandedSections.has('current_liabilities') ? (
                      <ChevronDown className="h-4 w-4 text-gray-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-600" />
                    )}
                    <span className="font-medium text-gray-900">Passivo Circulante</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(currentData.liabilities.current_liabilities.total)}
                  </span>
                </button>
                
                {expandedSections.has('current_liabilities') && (
                  <div className="mt-3 ml-6 space-y-2">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Fornecedores</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.current_liabilities.accounts_payable)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Empréstimos Curto Prazo</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.current_liabilities.short_term_debt)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Provisões</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.current_liabilities.accrued_expenses)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Impostos a Pagar</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.current_liabilities.taxes_payable)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-700">Outros Passivos Circulantes</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.current_liabilities.other_current_liabilities)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Non-Current Liabilities */}
              <div className="mb-6">
                <button
                  onClick={() => toggleSection('non_current_liabilities')}
                  className="flex items-center justify-between w-full p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {expandedSections.has('non_current_liabilities') ? (
                      <ChevronDown className="h-4 w-4 text-gray-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-600" />
                    )}
                    <span className="font-medium text-gray-900">Passivo Não Circulante</span>
                  </div>
                  <span className="font-semibold text-gray-900">
                    {formatCurrency(currentData.liabilities.non_current_liabilities.total)}
                  </span>
                </button>
                
                {expandedSections.has('non_current_liabilities') && (
                  <div className="mt-3 ml-6 space-y-2">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Empréstimos Longo Prazo</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.non_current_liabilities.long_term_debt)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Impostos Diferidos</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.non_current_liabilities.deferred_tax_liabilities)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-700">Outros Passivos Não Circulantes</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.liabilities.non_current_liabilities.other_non_current_liabilities)}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Equity */}
              <div>
                <button
                  onClick={() => toggleSection('equity')}
                  className="flex items-center justify-between w-full p-3 bg-green-50 rounded-lg hover:bg-green-100 transition-colors"
                >
                  <div className="flex items-center space-x-2">
                    {expandedSections.has('equity') ? (
                      <ChevronDown className="h-4 w-4 text-green-600" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-green-600" />
                    )}
                    <span className="font-medium text-green-900">Patrimônio Líquido</span>
                  </div>
                  <span className="font-semibold text-green-900">
                    {formatCurrency(currentData.equity.total_equity)}
                  </span>
                </button>
                
                {expandedSections.has('equity') && (
                  <div className="mt-3 ml-6 space-y-2">
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Capital Social</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.equity.share_capital)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Lucros Acumulados</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.equity.retained_earnings)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2 border-b border-gray-100">
                      <span className="text-sm text-gray-700">Lucro do Exercício</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.equity.current_year_earnings)}
                      </span>
                    </div>
                    <div className="flex justify-between py-2">
                      <span className="text-sm text-gray-700">Outros Resultados Abrangentes</span>
                      <span className="text-sm font-medium text-gray-900">
                        {formatCurrency(currentData.equity.other_comprehensive_income)}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Financial Ratios Analysis */}
      {ratios && (
        <div className="mt-8 bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Análise de Indicadores Financeiros</h3>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {/* Liquidity Ratios */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Indicadores de Liquidez</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Liquidez Corrente</span>
                    <span className="font-medium text-gray-900">{ratios.liquidity.current_ratio.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Liquidez Seca</span>
                    <span className="font-medium text-gray-900">{ratios.liquidity.quick_ratio.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Liquidez Imediata</span>
                    <span className="font-medium text-gray-900">{ratios.liquidity.cash_ratio.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Leverage Ratios */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Indicadores de Endividamento</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Dívida/Patrimônio</span>
                    <span className="font-medium text-gray-900">{ratios.leverage.debt_to_equity.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Dívida/Ativo</span>
                    <span className="font-medium text-gray-900">{formatPercentage(ratios.leverage.debt_to_assets * 100)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Multiplicador PL</span>
                    <span className="font-medium text-gray-900">{ratios.leverage.equity_multiplier.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Efficiency Ratios */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Indicadores de Eficiência</h4>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Giro do Ativo</span>
                    <span className="font-medium text-gray-900">{ratios.efficiency.asset_turnover.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Giro do PL</span>
                    <span className="font-medium text-gray-900">{ratios.efficiency.equity_turnover.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-700">Capital de Giro</span>
                    <span className="font-medium text-gray-900">{formatCurrency(ratios.efficiency.working_capital)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
