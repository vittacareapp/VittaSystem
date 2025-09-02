import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, TrendingDown, BarChart3, Download, Calendar, 
  Filter, PieChart, ArrowUpRight, ArrowDownRight, Eye, 
  ChevronRight, ChevronDown 
} from 'lucide-react';
import type { EnterpriseChartOfAccounts, IncomeStatement } from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface DREData {
  period: string;
  result_center_id?: string;
  result_center_name?: string;
  receita_bruta: number;
  deducoes: number;
  receita_liquida: number;
  cmv: number;
  lucro_bruto: number;
  despesas_operacionais: number;
  ebitda: number;
  depreciacao: number;
  ebit: number;
  resultado_financeiro: number;
  lair: number;
  impostos: number;
  lucro_liquido: number;
  margem_bruta: number;
  margem_ebitda: number;
  margem_liquida: number;
}

interface DREGeneratorProps {
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
}

export default function DREGenerator({ accounts, resultCenters }: DREGeneratorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('2024-12');
  const [comparisonPeriod, setComparisonPeriod] = useState('2023-12');
  const [viewMode, setViewMode] = useState<'consolidated' | 'by_center'>('consolidated');
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['receitas', 'despesas']));
  const [dreData, setDREData] = useState<DREData[]>([]);
  const [loading, setLoading] = useState(false);

  // Mock DRE data para demonstração
  const mockDREData: DREData[] = [
    // Consolidado
    {
      period: '2024-12',
      receita_bruta: 850000,
      deducoes: 85000,
      receita_liquida: 765000,
      cmv: 255000,
      lucro_bruto: 510000,
      despesas_operacionais: 306000,
      ebitda: 204000,
      depreciacao: 25500,
      ebit: 178500,
      resultado_financeiro: -15300,
      lair: 163200,
      impostos: 32640,
      lucro_liquido: 130560,
      margem_bruta: 66.67,
      margem_ebitda: 26.67,
      margem_liquida: 17.07
    },
    {
      period: '2023-12',
      receita_bruta: 720000,
      deducoes: 72000,
      receita_liquida: 648000,
      cmv: 216000,
      lucro_bruto: 432000,
      despesas_operacionais: 259200,
      ebitda: 172800,
      depreciacao: 21600,
      ebit: 151200,
      resultado_financeiro: -12960,
      lair: 138240,
      impostos: 27648,
      lucro_liquido: 110592,
      margem_bruta: 66.67,
      margem_ebitda: 26.67,
      margem_liquida: 17.06
    },
    // Por centro de resultado - Ortodontia
    {
      period: '2024-12',
      result_center_id: 'rc-ortodontia',
      result_center_name: 'Ortodontia',
      receita_bruta: 340000,
      deducoes: 34000,
      receita_liquida: 306000,
      cmv: 102000,
      lucro_bruto: 204000,
      despesas_operacionais: 122400,
      ebitda: 81600,
      depreciacao: 10200,
      ebit: 71400,
      resultado_financeiro: -6120,
      lair: 65280,
      impostos: 13056,
      lucro_liquido: 52224,
      margem_bruta: 66.67,
      margem_ebitda: 26.67,
      margem_liquida: 17.07
    },
    // Por centro de resultado - Implantodontia
    {
      period: '2024-12',
      result_center_id: 'rc-implantodontia',
      result_center_name: 'Implantodontia',
      receita_bruta: 255000,
      deducoes: 25500,
      receita_liquida: 229500,
      cmv: 76500,
      lucro_bruto: 153000,
      despesas_operacionais: 91800,
      ebitda: 61200,
      depreciacao: 7650,
      ebit: 53550,
      resultado_financeiro: -4590,
      lair: 48960,
      impostos: 9792,
      lucro_liquido: 39168,
      margem_bruta: 66.67,
      margem_ebitda: 26.67,
      margem_liquida: 17.07
    },
    // Por centro de resultado - Medicina
    {
      period: '2024-12',
      result_center_id: 'rc-medicina',
      result_center_name: 'Medicina',
      receita_bruta: 170000,
      deducoes: 17000,
      receita_liquida: 153000,
      cmv: 51000,
      lucro_bruto: 102000,
      despesas_operacionais: 61200,
      ebitda: 40800,
      depreciacao: 5100,
      ebit: 35700,
      resultado_financeiro: -3060,
      lair: 32640,
      impostos: 6528,
      lucro_liquido: 26112,
      margem_bruta: 66.67,
      margem_ebitda: 26.67,
      margem_liquida: 17.07
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setDREData(mockDREData);
      setLoading(false);
    }, 800);
  }, [selectedPeriod, comparisonPeriod, viewMode]);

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

  const getVariationIcon = (variation: number) => {
    if (variation > 0) return <ArrowUpRight className="h-4 w-4 text-green-600" />;
    if (variation < 0) return <ArrowDownRight className="h-4 w-4 text-red-600" />;
    return null;
  };

  const getVariationColor = (variation: number) => {
    if (variation > 0) return 'text-green-600';
    if (variation < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const consolidatedData = dreData.find(d => d.period === selectedPeriod && !d.result_center_id);
  const comparisonData = dreData.find(d => d.period === comparisonPeriod && !d.result_center_id);
  const centerData = dreData.filter(d => d.period === selectedPeriod && d.result_center_id);

  const dreItems = [
    { 
      key: 'receita_bruta', 
      label: 'Receita Bruta', 
      group: 'receitas',
      isSubtotal: false,
      indentLevel: 0
    },
    { 
      key: 'deducoes', 
      label: '(-) Deduções da Receita', 
      group: 'receitas',
      isSubtotal: false,
      indentLevel: 1,
      isNegative: true
    },
    { 
      key: 'receita_liquida', 
      label: 'Receita Líquida', 
      group: 'receitas',
      isSubtotal: true,
      indentLevel: 0
    },
    { 
      key: 'cmv', 
      label: '(-) Custo dos Serviços Prestados', 
      group: 'custos',
      isSubtotal: false,
      indentLevel: 1,
      isNegative: true
    },
    { 
      key: 'lucro_bruto', 
      label: 'Lucro Bruto', 
      group: 'custos',
      isSubtotal: true,
      indentLevel: 0
    },
    { 
      key: 'despesas_operacionais', 
      label: '(-) Despesas Operacionais', 
      group: 'despesas',
      isSubtotal: false,
      indentLevel: 1,
      isNegative: true
    },
    { 
      key: 'ebitda', 
      label: 'EBITDA', 
      group: 'despesas',
      isSubtotal: true,
      indentLevel: 0
    },
    { 
      key: 'depreciacao', 
      label: '(-) Depreciação', 
      group: 'outros',
      isSubtotal: false,
      indentLevel: 1,
      isNegative: true
    },
    { 
      key: 'ebit', 
      label: 'EBIT', 
      group: 'outros',
      isSubtotal: true,
      indentLevel: 0
    },
    { 
      key: 'resultado_financeiro', 
      label: 'Resultado Financeiro', 
      group: 'financeiro',
      isSubtotal: false,
      indentLevel: 1
    },
    { 
      key: 'lair', 
      label: 'Lucro Antes do IR', 
      group: 'financeiro',
      isSubtotal: true,
      indentLevel: 0
    },
    { 
      key: 'impostos', 
      label: '(-) Impostos sobre Lucro', 
      group: 'impostos',
      isSubtotal: false,
      indentLevel: 1,
      isNegative: true
    },
    { 
      key: 'lucro_liquido', 
      label: 'Lucro Líquido', 
      group: 'impostos',
      isSubtotal: true,
      indentLevel: 0,
      isFinal: true
    }
  ];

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
            <h2 className="text-3xl font-bold text-gray-900">Demonstrativo de Resultado do Exercício</h2>
            <p className="text-gray-600 mt-1">
              DRE detalhado com análise por centro de resultado e comparativo temporal
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <PieChart className="h-4 w-4" />
              <span>Gráfico</span>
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
              <option value="2024-12">Dezembro 2024</option>
              <option value="2024-11">Novembro 2024</option>
              <option value="2024-10">Outubro 2024</option>
              <option value="2024-09">Setembro 2024</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-600">vs</span>
            <select
              value={comparisonPeriod}
              onChange={(e) => setComparisonPeriod(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="2023-12">Dezembro 2023</option>
              <option value="2024-11">Novembro 2024</option>
              <option value="2024-10">Outubro 2024</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
            <button
              onClick={() => setViewMode('consolidated')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'consolidated' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Consolidado
            </button>
            <button
              onClick={() => setViewMode('by_center')}
              className={`px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                viewMode === 'by_center' 
                  ? 'bg-white text-gray-900 shadow-sm' 
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Por Centro
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      {consolidatedData && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Receita Líquida</h3>
              <TrendingUp className="h-5 w-5 text-blue-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(consolidatedData.receita_liquida)}</p>
            {comparisonData && (
              <div className="flex items-center mt-2">
                {getVariationIcon(calculateVariation(consolidatedData.receita_liquida, comparisonData.receita_liquida))}
                <span className={`text-sm font-medium ml-1 ${getVariationColor(calculateVariation(consolidatedData.receita_liquida, comparisonData.receita_liquida))}`}>
                  {formatPercentage(Math.abs(calculateVariation(consolidatedData.receita_liquida, comparisonData.receita_liquida)))}
                </span>
              </div>
            )}
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">EBITDA</h3>
              <BarChart3 className="h-5 w-5 text-green-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(consolidatedData.ebitda)}</p>
            <p className="text-sm text-gray-600 mt-1">Margem: {formatPercentage(consolidatedData.margem_ebitda)}</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Lucro Líquido</h3>
              <TrendingUp className="h-5 w-5 text-purple-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(consolidatedData.lucro_liquido)}</p>
            <p className="text-sm text-gray-600 mt-1">Margem: {formatPercentage(consolidatedData.margem_liquida)}</p>
          </div>
          
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-gray-600">Margem Bruta</h3>
              <PieChart className="h-5 w-5 text-orange-600" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{formatPercentage(consolidatedData.margem_bruta)}</p>
            <p className="text-sm text-gray-600 mt-1">{formatCurrency(consolidatedData.lucro_bruto)}</p>
          </div>
        </div>
      )}

      {/* DRE Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">
              {viewMode === 'consolidated' ? 'DRE Consolidado' : 'DRE por Centro de Resultado'}
            </h3>
            <div className="flex items-center space-x-2">
              <Eye className="h-5 w-5 text-gray-400" />
              <span className="text-sm text-gray-600">
                {viewMode === 'consolidated' ? 'Visão geral' : `${centerData.length} centros`}
              </span>
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {viewMode === 'consolidated' && consolidatedData ? (
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {selectedPeriod}
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    % Vertical
                  </th>
                  {comparisonData && (
                    <>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        {comparisonPeriod}
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Variação
                      </th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {dreItems.map((item, index) => {
                  const currentValue = consolidatedData[item.key as keyof DREData] as number;
                  const previousValue = comparisonData ? comparisonData[item.key as keyof DREData] as number : 0;
                  const verticalPercent = (currentValue / consolidatedData.receita_liquida) * 100;
                  const variation = calculateVariation(currentValue, previousValue);

                  return (
                    <tr key={item.key} className={`hover:bg-gray-50 ${item.isFinal ? 'bg-blue-50' : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div 
                          className={`${item.indentLevel > 0 ? `ml-${item.indentLevel * 6}` : ''}`}
                          style={{ paddingLeft: `${item.indentLevel * 24}px` }}
                        >
                          <span className={`text-sm ${
                            item.isSubtotal || item.isFinal ? 'font-semibold text-gray-900' : 'text-gray-700'
                          }`}>
                            {item.label}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className={`text-sm ${
                          item.isSubtotal || item.isFinal ? 'font-semibold text-gray-900' : 'text-gray-700'
                        } ${item.isNegative || currentValue < 0 ? 'text-red-600' : ''}`}>
                          {formatCurrency(Math.abs(currentValue))}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <span className="text-sm text-gray-500">
                          {formatPercentage(Math.abs(verticalPercent))}
                        </span>
                      </td>
                      {comparisonData && (
                        <>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <span className={`text-sm text-gray-700 ${
                              item.isNegative || previousValue < 0 ? 'text-red-600' : ''
                            }`}>
                              {formatCurrency(Math.abs(previousValue))}
                            </span>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-right">
                            <div className="flex items-center justify-end space-x-1">
                              {getVariationIcon(variation)}
                              <span className={`text-sm font-medium ${getVariationColor(variation)}`}>
                                {formatPercentage(Math.abs(variation))}
                              </span>
                            </div>
                          </td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="p-6">
              <div className="grid gap-6">
                {centerData.map((center) => (
                  <div key={center.result_center_id} className="border border-gray-200 rounded-lg">
                    <div 
                      className="p-4 bg-gray-50 border-b border-gray-200 cursor-pointer hover:bg-gray-100 transition-colors"
                      onClick={() => toggleSection(center.result_center_id!)}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          {expandedSections.has(center.result_center_id!) ? (
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-400" />
                          )}
                          <h4 className="text-lg font-semibold text-gray-900">{center.result_center_name}</h4>
                        </div>
                        <div className="flex items-center space-x-6 text-sm">
                          <div>
                            <span className="text-gray-600">Receita: </span>
                            <span className="font-semibold text-gray-900">{formatCurrency(center.receita_liquida)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">EBITDA: </span>
                            <span className="font-semibold text-gray-900">{formatCurrency(center.ebitda)}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Margem: </span>
                            <span className="font-semibold text-gray-900">{formatPercentage(center.margem_liquida)}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    {expandedSections.has(center.result_center_id!) && (
                      <div className="p-4">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                          <div className="text-center">
                            <p className="text-2xl font-bold text-blue-600">{formatCurrency(center.receita_liquida)}</p>
                            <p className="text-sm text-gray-600">Receita Líquida</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-green-600">{formatCurrency(center.lucro_bruto)}</p>
                            <p className="text-sm text-gray-600">Lucro Bruto</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-orange-600">{formatCurrency(center.ebitda)}</p>
                            <p className="text-sm text-gray-600">EBITDA</p>
                          </div>
                          <div className="text-center">
                            <p className="text-2xl font-bold text-purple-600">{formatCurrency(center.lucro_liquido)}</p>
                            <p className="text-sm text-gray-600">Lucro Líquido</p>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
