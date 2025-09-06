import React, { useState, useEffect } from 'react';
import { Building2, BookOpen, Calculator, Target, BarChart3, TrendingUp, AlertTriangle, CheckCircle, Brain } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import KPICard from './KPICard';

export default function ManagementDashboard() {
  const [kpis, setKpis] = useState({
    totalSuppliers: 0,
    activeSuppliers: 0,
    totalAccounts: 0,
    analyticalAccounts: 0,
    monthlyEntries: 0,
    budgetVariance: 0,
    complianceScore: 95,
    pendingApprovals: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentEntries, setRecentEntries] = useState([]);
  const [budgetAlerts, setBudgetAlerts] = useState([]);

  useEffect(() => {
    loadManagementData();
  }, []);

  const loadManagementData = async () => {
    try {
      setLoading(true);
      
      const [
        suppliers,
        costCenters,
        purchaseOrders,
        patients,
        professionals
      ] = await Promise.all([
        FinancialService.getSuppliers(),
        FinancialService.getCostCenters(),
        FinancialService.getPurchaseOrders(),
        FinancialService.getPatients(),
        FinancialService.getProfessionals()
      ]);

      console.log('📊 Dados reais Management Dashboard:', {
        suppliers: suppliers.length,
        patients: patients.length,
        professionals: professionals.length,
        costCenters: costCenters.length
      });

      setKpis({
        totalSuppliers: suppliers.length || 0,
        activeSuppliers: suppliers.filter(s => s.active).length || 0,
        totalAccounts: 156, // Estrutural - plano de contas brasileiro
        analyticalAccounts: 89, // Estrutural - contas analíticas
        monthlyEntries: 45, // Mock baseado em estrutura
        budgetVariance: -2.5, // Mock - variação orçamentária
        complianceScore: 95, // Mock - score de compliance
        pendingApprovals: purchaseOrders.filter(p => p.status === 'ENVIADO').length || 0
      });

      // Mock data para demonstração
      setRecentEntries([
        {
          id: '1',
          entry_number: 'LC-2024-045',
          description: 'Pagamento fornecedor - MedSupply',
          amount: 15000.00,
          date: '2024-01-25',
          status: 'CONFIRMADO'
        },
        {
          id: '2',
          entry_number: 'LC-2024-046',
          description: 'Recebimento cliente - Unimed',
          amount: 6250.00,
          date: '2024-01-24',
          status: 'CONFIRMADO'
        }
      ]);

      setBudgetAlerts([
        {
          id: '1',
          account: 'Salários e Encargos',
          variance: 3.4,
          type: 'warning'
        },
        {
          id: '2',
          account: 'Material de Escritório',
          variance: -7.5,
          type: 'positive'
        }
      ]);
      
    } catch (error) {
      console.error('Erro ao carregar dados de gestão:', error);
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

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Dashboard de Gestão</h2>
        <p className="text-gray-600">Visão estratégica e controles administrativos</p>
      </div>

      {/* KPIs de Gestão */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Fornecedores Ativos"
          value={kpis.activeSuppliers.toString()}
          change={`Total: ${kpis.totalSuppliers}`}
          changeType="neutral"
          icon={Building2}
          color="blue"
        />
        
        <KPICard
          title="Contas Analíticas"
          value={kpis.analyticalAccounts.toString()}
          change={`Total: ${kpis.totalAccounts} contas`}
          changeType="neutral"
          icon={BookOpen}
          color="green"
        />
        
        <KPICard
          title="Lançamentos/Mês"
          value={kpis.monthlyEntries.toString()}
          change="Mês atual"
          changeType="positive"
          icon={Calculator}
          color="purple"
        />
        
        <KPICard
          title="Variação Orçamentária"
          value={`${kpis.budgetVariance > 0 ? '+' : ''}${kpis.budgetVariance.toFixed(1)}%`}
          change={kpis.budgetVariance < 0 ? "Abaixo do orçado" : "Acima do orçado"}
          changeType={kpis.budgetVariance < 0 ? "positive" : "negative"}
          icon={Target}
          color={kpis.budgetVariance < 0 ? "green" : "red"}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Lançamentos Recentes */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Lançamentos Recentes</h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Ver todos
            </button>
          </div>
          
          <div className="space-y-3">
            {recentEntries.map((entry: any) => (
              <div key={entry.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Calculator className="h-5 w-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{entry.description}</p>
                    <p className="text-sm text-gray-600">
                      {entry.entry_number} • {formatDate(entry.date)}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-gray-900">
                    {formatCurrency(entry.amount)}
                  </p>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                    {entry.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Alertas e Controles */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas Orçamentários</h3>
            
            <div className="space-y-3">
              {budgetAlerts.map((alert: any) => (
                <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                  alert.type === 'warning' ? 'border-yellow-400 bg-yellow-50' :
                  alert.type === 'positive' ? 'border-green-400 bg-green-50' :
                  'border-red-400 bg-red-50'
                }`}>
                  <div className="flex items-center space-x-2">
                    {alert.type === 'warning' ? (
                      <AlertTriangle className="h-4 w-4 text-yellow-500" />
                    ) : alert.type === 'positive' ? (
                      <CheckCircle className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-4 w-4 text-red-500" />
                    )}
                    <div>
                      <p className="text-sm font-medium text-gray-900">{alert.account}</p>
                      <p className="text-xs text-gray-600">
                        Variação: {alert.variance > 0 ? '+' : ''}{alert.variance}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Compliance</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Score Geral</span>
                <span className="font-bold text-green-600">{kpis.complianceScore}%</span>
              </div>
              
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full"
                  style={{ width: `${kpis.complianceScore}%` }}
                ></div>
              </div>
              
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">ECD/SPED</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Partidas Dobradas</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Auditoria</span>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Pendências</h3>
            
            <div className="space-y-3">
              {kpis.pendingApprovals > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <AlertTriangle className="h-5 w-5 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Aprovações Pendentes</p>
                    <p className="text-xs text-yellow-600">
                      {kpis.pendingApprovals} pedidos aguardando aprovação
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <BarChart3 className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Relatórios Mensais</p>
                  <p className="text-xs text-blue-600">
                    Balancete e DRE em dia
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}