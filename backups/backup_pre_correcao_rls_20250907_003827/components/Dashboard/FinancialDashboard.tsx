import React, { useState, useEffect } from 'react';
import { DollarSign, TrendingUp, TrendingDown, CreditCard, Receipt, Banknote, AlertTriangle, Target, Zap } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import KPICard from './KPICard';
import RevenueChart from './RevenueChart';

export default function FinancialDashboard() {
  const [financialData, setFinancialData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadFinancialData = async () => {
      try {
        const data = await FinancialService.getDashboardData();
        setFinancialData(data);
      } catch (error) {
        console.error('Erro ao carregar dados financeiros:', error);
      } finally {
        setLoading(false);
      }
    };

    loadFinancialData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const financialKPIs = [
    {
      title: 'Receita Mensal',
      value: financialData?.monthlyRevenue || 'R$ 0',
      change: financialData?.revenueChange || '0%',
      trend: financialData?.revenueTrend || 'neutral',
      icon: DollarSign,
      color: 'green'
    },
    {
      title: 'Contas a Receber',
      value: financialData?.accountsReceivable || 'R$ 0',
      change: financialData?.receivableChange || '0%',
      trend: financialData?.receivableTrend || 'neutral',
      icon: Receipt,
      color: 'blue'
    },
    {
      title: 'Contas a Pagar',
      value: financialData?.accountsPayable || 'R$ 0',
      change: financialData?.payableChange || '0%',
      trend: financialData?.payableTrend || 'neutral',
      icon: Banknote,
      color: 'red'
    },
    {
      title: 'Fluxo de Caixa',
      value: financialData?.cashFlow || 'R$ 0',
      change: financialData?.cashFlowChange || '0%',
      trend: financialData?.cashFlowTrend || 'neutral',
      icon: TrendingUp,
      color: 'purple'
    },
    {
      title: 'Margem de Lucro',
      value: financialData?.profitMargin || '0%',
      change: financialData?.marginChange || '0%',
      trend: financialData?.marginTrend || 'neutral',
      icon: Target,
      color: 'indigo'
    },
    {
      title: 'Inadimplência',
      value: financialData?.defaultRate || '0%',
      change: financialData?.defaultChange || '0%',
      trend: financialData?.defaultTrend || 'neutral',
      icon: AlertTriangle,
      color: 'orange'
    },
    {
      title: 'ROI Médio',
      value: financialData?.averageROI || '0%',
      change: financialData?.roiChange || '0%',
      trend: financialData?.roiTrend || 'neutral',
      icon: Zap,
      color: 'yellow'
    },
    {
      title: 'Liquidez Corrente',
      value: financialData?.currentLiquidity || '0',
      change: financialData?.liquidityChange || '0%',
      trend: financialData?.liquidityTrend || 'neutral',
      icon: CreditCard,
      color: 'teal'
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard Financeiro</h1>
        <div className="text-sm text-gray-500">
          Última atualização: {new Date().toLocaleDateString('pt-BR')}
        </div>
      </div>

      {/* KPIs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {financialKPIs.map((kpi, index) => (
          <KPICard key={index} {...kpi} />
        ))}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Evolução da Receita
          </h3>
          <RevenueChart data={financialData?.revenueChart} />
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">
            Fluxo de Caixa Mensal
          </h3>
          <div className="h-64 flex items-center justify-center text-gray-500">
            {financialData?.cashFlowChart ? (
              <div>Gráfico de Fluxo de Caixa carregado</div>
            ) : (
              <div>Carregando gráfico de fluxo de caixa...</div>
            )}
          </div>
        </div>
      </div>

      {/* Financial Summary */}
      <div className="bg-white p-6 rounded-lg shadow-sm border">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">
          Resumo Financeiro
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">
              {financialData?.totalRevenue || 'R$ 0'}
            </div>
            <div className="text-sm text-gray-500">Receita Total</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-red-600">
              {financialData?.totalExpenses || 'R$ 0'}
            </div>
            <div className="text-sm text-gray-500">Despesas Totais</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">
              {financialData?.netProfit || 'R$ 0'}
            </div>
            <div className="text-sm text-gray-500">Lucro Líquido</div>
          </div>
        </div>
      </div>
    </div>
  );
}