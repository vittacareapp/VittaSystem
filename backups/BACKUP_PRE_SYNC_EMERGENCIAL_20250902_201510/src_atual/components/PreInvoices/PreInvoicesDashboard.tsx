import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  Receipt, 
  CheckSquare, 
  Clock, 
  AlertCircle,
  Users,
  FileText,
  Calendar
} from 'lucide-react';
import { financialReportService } from '../../services/financialReportService';
import { preInvoiceService } from '../../services/preInvoiceService';
import type { 
  FinancialDashboardMetrics, 
  PreInvoiceMetrics 
} from '../../types/preInvoices';

interface PreInvoicesDashboardProps {
  userId: string;
  tenantId: string;
  className?: string;
}

export const PreInvoicesDashboard: React.FC<PreInvoicesDashboardProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [dashboardMetrics, setDashboardMetrics] = useState<FinancialDashboardMetrics | null>(null);
  const [preInvoiceMetrics, setPreInvoiceMetrics] = useState<PreInvoiceMetrics | null>(null);
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'quarter' | 'year'>('month');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, [selectedPeriod, userId, tenantId]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Calcular período baseado na seleção
      const currentPeriod = getCurrentPeriod(selectedPeriod);
      
      // Carregar métricas do dashboard e pré-faturas em paralelo
      const [dashboard, preInvoices] = await Promise.all([
        financialReportService.getFinancialDashboardMetrics(
          tenantId,
          currentPeriod,
          userId
        ),
        preInvoiceService.getPreInvoiceMetrics(userId, tenantId)
      ]);

      setDashboardMetrics(dashboard);
      setPreInvoiceMetrics(preInvoices);
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const getCurrentPeriod = (period: 'month' | 'quarter' | 'year') => {
    const now = new Date();
    const start = new Date(now);
    const end = new Date(now);

    switch (period) {
      case 'month':
        start.setDate(1);
        end.setMonth(end.getMonth() + 1);
        end.setDate(0);
        break;
      case 'quarter':
        const quarterStart = Math.floor(now.getMonth() / 3) * 3;
        start.setMonth(quarterStart, 1);
        end.setMonth(quarterStart + 3, 0);
        break;
      case 'year':
        start.setMonth(0, 1);
        end.setMonth(11, 31);
        break;
    }

    return {
      start: start.toISOString().split('T')[0],
      end: end.toISOString().split('T')[0]
    };
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number): string => {
    const sign = value >= 0 ? '+' : '';
    return `${sign}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-64 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="bg-white p-6 rounded-lg shadow">
                <div className="h-4 bg-gray-200 rounded w-24 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-32 mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-16"></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <h3 className="text-lg font-medium text-red-800">Erro ao carregar dashboard</h3>
          </div>
          <p className="mt-2 text-red-700">{error}</p>
          <button
            onClick={loadDashboardData}
            className="mt-4 bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!dashboardMetrics || !preInvoiceMetrics) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum dado disponível</h3>
          <p className="text-gray-500">Não há dados financeiros para exibir no período selecionado.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-8 ${className}`}>
      {/* Header com seletor de período */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Financeiro</h1>
          <p className="text-gray-600 mt-1">Visão geral das pré-faturas e pagamentos profissionais</p>
        </div>
        
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-gray-400" />
          <select
            value={selectedPeriod}
            onChange={(e) => setSelectedPeriod(e.target.value as any)}
            className="border border-gray-300 rounded-lg px-3 py-2 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="month">Este mês</option>
            <option value="quarter">Este trimestre</option>
            <option value="year">Este ano</option>
          </select>
        </div>
      </div>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Receita Total */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Total</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(dashboardMetrics.current_period.total_revenue)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            {dashboardMetrics.growth_rates.revenue_growth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              dashboardMetrics.growth_rates.revenue_growth >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {formatPercentage(dashboardMetrics.growth_rates.revenue_growth)}
            </span>
            <span className="text-sm text-gray-500 ml-1">vs período anterior</span>
          </div>
        </div>

        {/* Valor Retido */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Retido</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(dashboardMetrics.current_period.total_retained)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Receipt className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            {dashboardMetrics.growth_rates.retained_growth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              dashboardMetrics.growth_rates.retained_growth >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {formatPercentage(dashboardMetrics.growth_rates.retained_growth)}
            </span>
            <span className="text-sm text-gray-500 ml-1">vs período anterior</span>
          </div>
        </div>

        {/* Valor Líquido */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Valor Líquido</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(dashboardMetrics.current_period.total_net)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <CheckSquare className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          <div className="flex items-center mt-4">
            {dashboardMetrics.growth_rates.net_growth >= 0 ? (
              <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
            ) : (
              <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
            )}
            <span className={`text-sm font-medium ${
              dashboardMetrics.growth_rates.net_growth >= 0 ? 'text-green-500' : 'text-red-500'
            }`}>
              {formatPercentage(dashboardMetrics.growth_rates.net_growth)}
            </span>
            <span className="text-sm text-gray-500 ml-1">vs período anterior</span>
          </div>
        </div>

        {/* Pré-faturas Pendentes */}
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pendentes</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {preInvoiceMetrics.pending_approval_count}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Clock className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              Valor: {formatCurrency(preInvoiceMetrics.pending_approval_amount)}
            </p>
          </div>
        </div>
      </div>

      {/* Status Distribution */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Distribuição por Status</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <div className="text-2xl font-bold text-gray-600">
              {dashboardMetrics.status_distribution.draft.count}
            </div>
            <div className="text-sm text-gray-500 mt-1">Rascunho</div>
            <div className="text-xs text-gray-400 mt-1">
              {formatCurrency(dashboardMetrics.status_distribution.draft.amount)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-yellow-50 rounded-lg">
            <div className="text-2xl font-bold text-yellow-600">
              {dashboardMetrics.status_distribution.pending.count}
            </div>
            <div className="text-sm text-yellow-700 mt-1">Pendente</div>
            <div className="text-xs text-yellow-600 mt-1">
              {formatCurrency(dashboardMetrics.status_distribution.pending.amount)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {dashboardMetrics.status_distribution.approved.count}
            </div>
            <div className="text-sm text-green-700 mt-1">Aprovado</div>
            <div className="text-xs text-green-600 mt-1">
              {formatCurrency(dashboardMetrics.status_distribution.approved.amount)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {dashboardMetrics.status_distribution.paid.count}
            </div>
            <div className="text-sm text-purple-700 mt-1">Pago</div>
            <div className="text-xs text-purple-600 mt-1">
              {formatCurrency(dashboardMetrics.status_distribution.paid.amount)}
            </div>
          </div>
          
          <div className="text-center p-4 bg-red-50 rounded-lg">
            <div className="text-2xl font-bold text-red-600">
              {dashboardMetrics.status_distribution.rejected.count}
            </div>
            <div className="text-sm text-red-700 mt-1">Rejeitado</div>
            <div className="text-xs text-red-600 mt-1">
              {formatCurrency(dashboardMetrics.status_distribution.rejected.amount)}
            </div>
          </div>
        </div>
      </div>

      {/* Top Profissionais e Métricas */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Top Profissionais */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Top Profissionais</h3>
          <div className="space-y-4">
            {dashboardMetrics.top_professionals.slice(0, 5).map((prof, index) => (
              <div key={prof.professional_id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-800' :
                    index === 2 ? 'bg-orange-100 text-orange-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {index + 1}
                  </div>
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-900">{prof.professional_name}</p>
                    <p className="text-xs text-gray-500">
                      Retenção: {prof.retention_percentage.toFixed(1)}%
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-medium text-gray-900">
                    {formatCurrency(prof.total_revenue)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Líquido: {formatCurrency(prof.total_net)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Métricas Adicionais */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Métricas do Sistema</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
              <div className="flex items-center">
                <Users className="h-5 w-5 text-blue-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Profissionais Ativos</span>
              </div>
              <span className="text-lg font-bold text-blue-600">
                {dashboardMetrics.current_period.professionals_count}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <Receipt className="h-5 w-5 text-green-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Total Pré-faturas</span>
              </div>
              <span className="text-lg font-bold text-green-600">
                {preInvoiceMetrics.total_pre_invoices}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center">
                <Clock className="h-5 w-5 text-purple-600 mr-3" />
                <span className="text-sm font-medium text-gray-900">Tempo Médio Processamento</span>
              </div>
              <span className="text-lg font-bold text-purple-600">
                {preInvoiceMetrics.average_processing_time_hours.toFixed(1)}h
              </span>
            </div>
            
            {preInvoiceMetrics.overdue_count > 0 && (
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <AlertCircle className="h-5 w-5 text-red-600 mr-3" />
                  <span className="text-sm font-medium text-gray-900">Pagamentos em Atraso</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-red-600">
                    {preInvoiceMetrics.overdue_count}
                  </span>
                  <p className="text-xs text-red-500">
                    {formatCurrency(preInvoiceMetrics.overdue_amount)}
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Trends Chart Placeholder */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Tendências de Pagamento</h3>
        <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
          <div className="text-center text-gray-500">
            <TrendingUp className="h-12 w-12 mx-auto mb-2" />
            <p>Gráfico de tendências será implementado</p>
            <p className="text-sm">com biblioteca de charts (Chart.js/Recharts)</p>
          </div>
        </div>
      </div>
    </div>
  );
};
