import React, { useState, useEffect } from 'react';
import { Calendar, BarChart3, TrendingUp, Download, RefreshCw, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import AccountingEngineService from '../../services/AccountingEngineService';

interface BalanceSheetData {
  data: string;
  ativo: {
    items: any[];
    total: number;
  };
  passivo: {
    items: any[];
    total: number;
  };
  patrimonio: {
    items: any[];
    total: number;
  };
  conferencia: number;
}

/**
 * Sprint 4: Balancete Patrimonial - Layout Executivo
 * Usa chart_of_accounts existente (147 contas) + account_balances nova
 * Relatório automático de posição patrimonial
 */
const BalanceSheet: React.FC = () => {
  const { profile } = useAuth();
  const [balanceData, setBalanceData] = useState<BalanceSheetData | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [balanceDate, setBalanceDate] = useState(
    new Date().toISOString().split('T')[0] // Hoje
  );

  useEffect(() => {
    if (profile?.tenant_id) {
      loadBalanceSheet();
    }
  }, [profile, balanceDate]);

  /**
   * Carrega balancete usando AccountingEngineService
   */
  const loadBalanceSheet = async () => {
    if (!profile?.tenant_id) return;

    setIsLoading(true);
    try {
      const accountingService = new AccountingEngineService(profile.tenant_id);
      const balanceResult = await accountingService.generateBalanceSheet(balanceDate);
      setBalanceData(balanceResult);
    } catch (error) {
      console.error('Erro ao carregar balancete:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Exporta balancete
   */
  const handleExportBalance = () => {
    console.log('Exportando balancete...');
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
            <h1 className="text-3xl font-bold text-gray-900">Balancete Patrimonial</h1>
            <p className="text-gray-600 mt-2">
              Posição patrimonial automática baseada em saldos contábeis
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleExportBalance}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
            >
              <Download className="w-4 h-4 mr-2 inline" />
              Exportar
            </button>
            <button
              onClick={loadBalanceSheet}
              disabled={isLoading}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
            >
              <RefreshCw className={`w-4 h-4 mr-2 inline ${isLoading ? 'animate-spin' : ''}`} />
              Atualizar
            </button>
          </div>
        </div>
      </div>

      {/* Filtro de Data */}
      <div className="bg-white rounded-lg shadow mb-8 p-6">
        <div className="flex items-center space-x-6">
          <div className="flex items-center space-x-2">
            <Calendar className="w-5 h-5 text-gray-400" />
            <span className="text-sm font-medium text-gray-700">Data de Referência:</span>
          </div>
          <div>
            <input
              type="date"
              value={balanceDate}
              onChange={(e) => setBalanceDate(e.target.value)}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            />
          </div>
        </div>
      </div>

      {/* Resumo Executivo */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Ativo</p>
              <p className="text-2xl font-semibold text-blue-600">
                {balanceData ? formatCurrency(balanceData.ativo.total) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <BarChart3 className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Passivo</p>
              <p className="text-2xl font-semibold text-orange-600">
                {balanceData ? formatCurrency(balanceData.passivo.total) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Building2 className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Patrimônio Líquido</p>
              <p className="text-2xl font-semibold text-purple-600">
                {balanceData ? formatCurrency(balanceData.patrimonio.total) : 'R$ 0,00'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Balancete Detalhado */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* ATIVO */}
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-blue-700">ATIVO</h3>
          </div>
          <div className="p-6">
            {balanceData?.ativo.items.length ? (
              <div className="space-y-2">
                {balanceData.ativo.items.map((item, index) => (
                  <div key={index} className="flex justify-between items-center py-2">
                    <div>
                      <span className="text-sm font-medium text-gray-900">
                        {item.chart_of_accounts?.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        {item.chart_of_accounts?.code}
                      </span>
                    </div>
                    <span className="text-sm font-semibold text-blue-600">
                      {formatCurrency(item.debit_total - item.credit_total)}
                    </span>
                  </div>
                ))}
                <div className="border-t pt-3 mt-3">
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-blue-800">TOTAL ATIVO</span>
                    <span className="font-bold text-lg text-blue-700">
                      {formatCurrency(balanceData.ativo.total)}
                    </span>
                  </div>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-sm">Nenhum ativo registrado</p>
            )}
          </div>
        </div>

        {/* PASSIVO + PATRIMÔNIO */}
        <div className="space-y-6">
          {/* PASSIVO */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-orange-700">PASSIVO</h3>
            </div>
            <div className="p-6">
              {balanceData?.passivo.items.length ? (
                <div className="space-y-2">
                  {balanceData.passivo.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <div>
                        <span className="text-sm font-medium text-gray-900">
                          {item.chart_of_accounts?.name}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                          {item.chart_of_accounts?.code}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-orange-600">
                        {formatCurrency(item.credit_total - item.debit_total)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-orange-800">TOTAL PASSIVO</span>
                      <span className="font-bold text-lg text-orange-700">
                        {formatCurrency(balanceData.passivo.total)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Nenhum passivo registrado</p>
              )}
            </div>
          </div>

          {/* PATRIMÔNIO LÍQUIDO */}
          <div className="bg-white rounded-lg shadow">
            <div className="px-6 py-4 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-purple-700">PATRIMÔNIO LÍQUIDO</h3>
            </div>
            <div className="p-6">
              {balanceData?.patrimonio.items.length ? (
                <div className="space-y-2">
                  {balanceData.patrimonio.items.map((item, index) => (
                    <div key={index} className="flex justify-between items-center py-2">
                      <div>
                        <span className="text-sm font-medium text-gray-900">
                          {item.chart_of_accounts?.name}
                        </span>
                        <span className="text-xs text-gray-500 ml-2">
                          {item.chart_of_accounts?.code}
                        </span>
                      </div>
                      <span className="text-sm font-semibold text-purple-600">
                        {formatCurrency(item.credit_total - item.debit_total)}
                      </span>
                    </div>
                  ))}
                  <div className="border-t pt-3 mt-3">
                    <div className="flex justify-between items-center">
                      <span className="font-bold text-purple-800">TOTAL PATRIMÔNIO</span>
                      <span className="font-bold text-lg text-purple-700">
                        {formatCurrency(balanceData.patrimonio.total)}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <p className="text-gray-500 text-sm">Nenhum patrimônio registrado</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Conferência do Balancete */}
      {balanceData && (
        <div className="mt-8 bg-white rounded-lg shadow p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Conferência do Balancete</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <div className="flex justify-between">
                <span className="text-gray-700">Total Ativo:</span>
                <span className="font-semibold text-blue-600">
                  {formatCurrency(balanceData.ativo.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Total Passivo:</span>
                <span className="font-semibold text-orange-600">
                  {formatCurrency(balanceData.passivo.total)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-700">Total Patrimônio:</span>
                <span className="font-semibold text-purple-600">
                  {formatCurrency(balanceData.patrimonio.total)}
                </span>
              </div>
            </div>
            <div className="space-y-3">
              <div className="flex justify-between text-lg font-bold">
                <span>Passivo + Patrimônio:</span>
                <span>{formatCurrency(balanceData.passivo.total + balanceData.patrimonio.total)}</span>
              </div>
              <div className={`flex justify-between text-lg font-bold ${
                Math.abs(balanceData.conferencia) < 0.01 ? 'text-green-600' : 'text-red-600'
              }`}>
                <span>Diferença:</span>
                <span>{formatCurrency(balanceData.conferencia)}</span>
              </div>
              {Math.abs(balanceData.conferencia) < 0.01 ? (
                <div className="flex items-center text-green-600 text-sm">
                  <Building2 className="w-4 h-4 mr-2" />
                  Balancete conferido corretamente
                </div>
              ) : (
                <div className="flex items-center text-red-600 text-sm">
                  <Building2 className="w-4 h-4 mr-2" />
                  Diferença detectada - revisar lançamentos
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default BalanceSheet;
