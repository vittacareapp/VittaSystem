// Result Center Dashboard - Multi-tenant Enterprise
// Comprehensive dashboard with metrics and analytics for result centers
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

import React, { useState, useEffect, useCallback } from 'react';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Target,
  Building2,
  Users,
  AlertTriangle,
  Calendar,
  Filter,
  Download,
  RefreshCw
} from 'lucide-react';
import { resultCenterService } from '../../services/resultCenterService';
import type {
  ResultCenterDashboardMetrics,
  ResultCenter
} from '../../types/resultCenter';

interface ResultCenterDashboardProps {
  userId: string;
  tenantId: string;
  className?: string;
}

export const ResultCenterDashboard: React.FC<ResultCenterDashboardProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [metrics, setMetrics] = useState<ResultCenterDashboardMetrics | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod, selectedSpecialty]);

  const loadDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const dashboardMetrics = await resultCenterService.getDashboardMetrics(userId, tenantId);
      
      // Enhance with mock data for demo
      const enhancedMetrics: ResultCenterDashboardMetrics = {
        ...dashboardMetrics,
        total_revenue: 125000,
        total_costs: 78000,
        overall_profit_margin: 37.6,
        top_profitable_centers: [
          {
            id: '1',
            name: 'Implantodontia',
            revenue: 45000,
            profit_margin: 55.2,
            growth: 12.5
          },
          {
            id: '2', 
            name: 'Ortodontia',
            revenue: 38000,
            profit_margin: 42.8,
            growth: 8.3
          },
          {
            id: '3',
            name: 'Endodontia',
            revenue: 22000,
            profit_margin: 35.1,
            growth: -2.1
          },
          {
            id: '4',
            name: 'Periodontia',
            revenue: 20000,
            profit_margin: 31.5,
            growth: 5.7
          }
        ],
        period_comparison: {
          current_period: {
            start: '2025-01-01',
            end: '2025-01-31',
            revenue: 125000,
            costs: 78000,
            margin: 37.6
          },
          previous_period: {
            start: '2024-12-01', 
            end: '2024-12-31',
            revenue: 118000,
            costs: 75000,
            margin: 36.4
          },
          growth_rates: {
            revenue_growth: 5.9,
            cost_growth: 4.0,
            margin_improvement: 1.2
          }
        },
        alerts: [
          {
            type: 'low_margin',
            result_center_id: '3',
            result_center_name: 'Endodontia', 
            message: 'Margem abaixo da meta (35.1% vs 40.0%)',
            severity: 'medium'
          },
          {
            type: 'high_costs',
            result_center_id: '4',
            result_center_name: 'Periodontia',
            message: 'Custos aumentaram 15% no período',
            severity: 'high'
          }
        ]
      };

      setMetrics(enhancedMetrics);
    } catch (err) {
      console.error('Error loading dashboard data:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar dados do dashboard');
    } finally {
      setLoading(false);
    }
  }, [userId, tenantId, selectedPeriod, selectedSpecialty]);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const getPeriodLabel = (period: 'month' | 'quarter' | 'year'): string => {
    const labels = {
      month: 'Este Mês',
      quarter: 'Este Trimestre', 
      year: 'Este Ano'
    };
    return labels[period];
  };

  const getGrowthIcon = (growth: number) => {
    if (growth > 0) {
      return <TrendingUp className="h-4 w-4 text-green-500" />;
    } else if (growth < 0) {
      return <TrendingDown className="h-4 w-4 text-red-500" />;
    }
    return null;
  };

  const getGrowthColor = (growth: number): string => {
    if (growth > 0) return 'text-green-600';
    if (growth < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getAlertIcon = (severity: 'low' | 'medium' | 'high') => {
    const colors = {
      low: 'text-yellow-500',
      medium: 'text-orange-500', 
      high: 'text-red-500'
    };
    return <AlertTriangle className={`h-4 w-4 ${colors[severity]}`} />;
  };

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Sem dados disponíveis
          </h3>
          <p className="text-gray-500">
            Não foi possível carregar as métricas do dashboard
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Centros de Resultado</h1>
          <p className="text-gray-600 mt-1">
            Análise financeira e operacional dos centros de custo e resultado
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-gray-500" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as any)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="month">Este Mês</option>
              <option value="quarter">Este Trimestre</option>
              <option value="year">Este Ano</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <select
              value={selectedSpecialty}
              onChange={(e) => setSelectedSpecialty(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm"
            >
              <option value="all">Todas Especialidades</option>
              <option value="odontologia">Odontologia</option>
              <option value="medicina">Medicina</option>
              <option value="fisioterapia">Fisioterapia</option>
              <option value="fonoaudiologia">Fonoaudiologia</option>
              <option value="radiologia">Radiologia</option>
            </select>
          </div>

          <button
            onClick={loadDashboardData}
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title="Atualizar dados"
          >
            <RefreshCw className="h-4 w-4 text-gray-500" />
          </button>

          <button
            className="p-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            title="Exportar relatório"
          >
            <Download className="h-4 w-4 text-gray-500" />
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.total_revenue)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-lg">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {getGrowthIcon(metrics.period_comparison.growth_rates.revenue_growth)}
            <span className={`ml-1 ${getGrowthColor(metrics.period_comparison.growth_rates.revenue_growth)}`}>
              {formatPercentage(Math.abs(metrics.period_comparison.growth_rates.revenue_growth))} vs período anterior
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Custos Totais</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatCurrency(metrics.total_costs)}
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-lg">
              <TrendingDown className="h-6 w-6 text-red-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {getGrowthIcon(metrics.period_comparison.growth_rates.cost_growth)}
            <span className={`ml-1 ${getGrowthColor(metrics.period_comparison.growth_rates.cost_growth)}`}>
              {formatPercentage(Math.abs(metrics.period_comparison.growth_rates.cost_growth))} vs período anterior
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Margem de Lucro</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatPercentage(metrics.overall_profit_margin)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-lg">
              <Target className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            {getGrowthIcon(metrics.period_comparison.growth_rates.margin_improvement)}
            <span className={`ml-1 ${getGrowthColor(metrics.period_comparison.growth_rates.margin_improvement)}`}>
              {formatPercentage(Math.abs(metrics.period_comparison.growth_rates.margin_improvement))} pontos
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Centros Ativos</p>
              <p className="text-2xl font-bold text-gray-900">
                {metrics.active_centers}
              </p>
              <p className="text-xs text-gray-500">
                de {metrics.total_centers} cadastrados
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-lg">
              <Building2 className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Users className="h-4 w-4 text-gray-400 mr-1" />
            <span className="text-gray-600">
              {metrics.cost_centers} custos / {metrics.profit_centers} lucro
            </span>
          </div>
        </div>
      </div>

      {/* Alerts */}
      {metrics.alerts.length > 0 && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas e Observações</h3>
          <div className="space-y-3">
            {metrics.alerts.map((alert, index) => (
              <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                {getAlertIcon(alert.severity)}
                <div>
                  <p className="font-medium text-gray-900">{alert.result_center_name}</p>
                  <p className="text-sm text-gray-600">{alert.message}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Top Performers & Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Profitable Centers */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Centros Mais Lucrativos</h3>
          <div className="space-y-4">
            {metrics.top_profitable_centers.map((center, index) => (
              <div key={center.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-800' :
                    index === 2 ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{center.name}</p>
                    <p className="text-sm text-gray-600">
                      {formatCurrency(center.revenue)} • {formatPercentage(center.profit_margin)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-1 text-sm">
                  {getGrowthIcon(center.growth)}
                  <span className={getGrowthColor(center.growth)}>
                    {formatPercentage(Math.abs(center.growth))}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Specialty Distribution */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribuição por Especialidade</h3>
          <div className="space-y-4">
            {metrics.specialty_distribution.map((specialty) => (
              <div key={specialty.specialty} className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-700 capitalize">
                    {specialty.specialty}
                  </span>
                  <span className="text-sm text-gray-600">
                    {specialty.centers_count} centros • {formatPercentage(specialty.average_margin)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ 
                      width: `${(specialty.total_revenue / metrics.total_revenue) * 100}%` 
                    }}
                  />
                </div>
                <div className="text-xs text-gray-500 text-right">
                  {formatCurrency(specialty.total_revenue)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Period Comparison */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Comparativo de Períodos</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Período Atual</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(metrics.period_comparison.current_period.revenue)}
            </p>
            <p className="text-sm text-gray-500">
              Margem: {formatPercentage(metrics.period_comparison.current_period.margin)}
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Período Anterior</p>
            <p className="text-lg font-semibold text-gray-900">
              {formatCurrency(metrics.period_comparison.previous_period.revenue)}
            </p>
            <p className="text-sm text-gray-500">
              Margem: {formatPercentage(metrics.period_comparison.previous_period.margin)}
            </p>
          </div>
          
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-2">Crescimento</p>
            <div className="flex items-center justify-center gap-1">
              {getGrowthIcon(metrics.period_comparison.growth_rates.revenue_growth)}
              <p className={`text-lg font-semibold ${getGrowthColor(metrics.period_comparison.growth_rates.revenue_growth)}`}>
                {formatPercentage(Math.abs(metrics.period_comparison.growth_rates.revenue_growth))}
              </p>
            </div>
            <p className="text-sm text-gray-500">
              Margem: {formatPercentage(Math.abs(metrics.period_comparison.growth_rates.margin_improvement))} pts
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
