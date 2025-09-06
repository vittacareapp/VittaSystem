import React, { useState, useEffect } from 'react';
import { Calendar, TrendingUp, TrendingDown, Calculator, Download, RefreshCw } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AccountingEngineService from '../../services/AccountingEngineService';

interface DREData {
  periodo: {
    inicio: string;
    fim: string;
  };
  receitas: {
    items: any[];
    total: number;
  };
  despesas: {
    items: any[];
    total: number;
  };
  resultado: number;
}

/**
 * Sprint 4: DRE (Demonstração do Resultado do Exercício) - Layout Executivo
 * Usa chart_of_accounts existente + account_balances nova
 * Motor contábil com expr-eval seguro
 */
const IncomeStatement: React.FC = () => {
  const { profile } = useAuth();
  const [dreData, setDreData] = useState<DREData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: new Date(new Date().getFullYear(), 0, 1).toISOString().split('T')[0], // Início do ano
    end: new Date().toISOString().split('T')[0] // Hoje
  });

  useEffect(() => {
    if (profile?.tenant_id) {
      loadDREData();
    }
  }, [profile, dateRange]);

  /**
   * Carrega dados da DRE usando AccountingEngineService
   */
  const loadDREData = async () => {
    if (!profile?.tenant_id) return;

    setIsLoading(true);
    try {
      const accountingService = new AccountingEngineService(profile.tenant_id);
      const dreResult = await accountingService.generateDRE(dateRange.start, dateRange.end);
      setDreData(dreResult);
    } catch (error) {
      console.error('Erro ao carregar DRE:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Exporta DRE para PDF/Excel
   */
  const handleExportDRE = () => {
    // TODO: Implementar exportação
    console.log('Exportando DRE...');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header Executivo */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">DRE - Demonstração do Resultado</h1>
            <p className="text-gray-600 mt-2">
              Relatório automático gerado pelo motor contábil
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleExportDRE}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              Exportar
            </button>
            <button
              onClick={loadDREData}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 mr-2 inline ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </div>
      </div>

      {/* Filtros de Período */}
      <div className="bg-white rounded-lg shadow mb-8 p-6">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Período:</span>
          </div>
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">Data Início</label>
              <input
                type="date"
                value={dateRange.start}
                onChange={(e) => setDateRange(prev => ({ ...prev, start: e.target.value }))}
                className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">Data Fim</label>
              <input
                type="date"
                value={dateRange.end}
                onChange={(e) => setDateRange(prev => ({ ...prev, end: e.target.value }))}
                className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 text-sm"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Resumo Executivo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Receitas</p>
              <p className="text-2xl font-semibold text-green-600">
                {dreData ? formatCurrency(dreData.receitas.total) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingDown className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Despesas</p>
              <p className="text-2xl font-semibold text-red-600">
                {dreData ? formatCurrency(dreData.despesas.total) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Calculator className={`h-8 w-8 ${dreData && dreData.resultado >= 0 ? 'text-green-600' : 'text-red-600'}`} />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Resultado</p>
              <p className={`text-2xl font-semibold ${dreData && dreData.resultado >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {dreData ? formatCurrency(dreData.resultado) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* DRE Detalhada */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            DRE - {dreData ? `${new Date(dreData.periodo.inicio).toLocaleDateString('pt-BR')} a ${new Date(dreData.periodo.fim).toLocaleDateString('pt-BR')}` : 'Carregando...'}
          </h2>
          <p className="text-sm text-gray-600 mt-1">
            Demonstração automática baseada em lançamentos contábeis
          </p>
        </div>

        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <RefreshCw className="w-8 h-8 animate-spin text-blue-600 mx-auto mb-4" />
              <p className="text-gray-600">Gerando DRE...</p>
            </div>
          ) : dreData ? (
            <div className="space-y-8">
              {/* RECEITAS */}
              <div>
                <h3 className="text-lg font-semibold text-green-700 mb-4 flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2" />
                  RECEITAS OPERACIONAIS
                </h3>
                <div className="space-y-2">
                  {dreData.receitas.items.length > 0 ? (
                    dreData.receitas.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <span className="font-medium text-gray-900">
                            {item.chart_of_accounts?.name}
                          </span>
                          <span className="text-sm text-gray-500 ml-2">
                            ({item.chart_of_accounts?.code})
                          </span>
                        </div>
                        <span className="font-semibold text-green-600">
                          {formatCurrency(item.credit_total - item.debit_total)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm py-4">Nenhuma receita registrada no período</p>
                  )}
                  <div className="flex justify-between items-center py-3 border-t-2 border-green-200 bg-green-50 px-4 rounded">
                    <span className="font-bold text-green-800">TOTAL DAS RECEITAS</span>
                    <span className="font-bold text-xl text-green-700">
                      {formatCurrency(dreData.receitas.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* DESPESAS */}
              <div>
                <h3 className="text-lg font-semibold text-red-700 mb-4 flex items-center">
                  <TrendingDown className="w-5 h-5 mr-2" />
                  DESPESAS OPERACIONAIS
                </h3>
                <div className="space-y-2">
                  {dreData.despesas.items.length > 0 ? (
                    dreData.despesas.items.map((item, index) => (
                      <div key={index} className="flex justify-between items-center py-2 border-b border-gray-100">
                        <div>
                          <span className="font-medium text-gray-900">
                            {item.chart_of_accounts?.name}
                          </span>
                          <span className="text-sm text-gray-500 ml-2">
                            ({item.chart_of_accounts?.code})
                          </span>
                        </div>
                        <span className="font-semibold text-red-600">
                          {formatCurrency(item.debit_total - item.credit_total)}
                        </span>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-sm py-4">Nenhuma despesa registrada no período</p>
                  )}
                  <div className="flex justify-between items-center py-3 border-t-2 border-red-200 bg-red-50 px-4 rounded">
                    <span className="font-bold text-red-800">TOTAL DAS DESPESAS</span>
                    <span className="font-bold text-xl text-red-700">
                      {formatCurrency(dreData.despesas.total)}
                    </span>
                  </div>
                </div>
              </div>

              {/* RESULTADO */}
              <div className={`p-6 rounded-lg ${dreData.resultado >= 0 ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
                <div className="flex justify-between items-center">
                  <div className="flex items-center">
                    <Calculator className={`w-6 h-6 mr-3 ${dreData.resultado >= 0 ? 'text-green-600' : 'text-red-600'}`} />
                    <span className="text-xl font-bold text-gray-900">
                      RESULTADO DO EXERCÍCIO
                    </span>
                  </div>
                  <span className={`text-3xl font-bold ${dreData.resultado >= 0 ? 'text-green-700' : 'text-red-700'}`}>
                    {formatCurrency(dreData.resultado)}
                  </span>
                </div>
                <p className="text-sm text-gray-600 mt-2">
                  {dreData.resultado >= 0 ? 'Lucro' : 'Prejuízo'} no período de {new Date(dreData.periodo.inicio).toLocaleDateString('pt-BR')} a {new Date(dreData.periodo.fim).toLocaleDateString('pt-BR')}
                </p>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <Calculator className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum dado encontrado</h3>
              <p className="text-gray-500">
                Não há lançamentos contábeis no período selecionado.
              </p>
              <p className="text-sm text-gray-400 mt-2">
                Execute algumas transações financeiras para gerar a DRE automaticamente.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default IncomeStatement;
