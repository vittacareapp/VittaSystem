import React, { useState } from 'react';
import { X, Calculator, Download, Calendar, DollarSign } from 'lucide-react';
import type { Asset } from '../../types/enterprise';

interface DepreciationCalculatorProps {
  isOpen: boolean;
  onClose: () => void;
  assets: Asset[];
}

export default function DepreciationCalculator({ isOpen, onClose, assets }: DepreciationCalculatorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState({
    month: new Date().getMonth() + 1,
    year: new Date().getFullYear()
  });
  const [calculationResults, setCalculationResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const calculateDepreciation = () => {
    setLoading(true);
    
    const results = assets
      .filter(asset => asset.status === 'ATIVO')
      .map(asset => {
        const monthlyDepreciation = asset.monthly_depreciation;
        const remainingValue = asset.current_value - monthlyDepreciation;
        const newAccumulatedDepreciation = asset.accumulated_depreciation + monthlyDepreciation;
        
        return {
          asset_id: asset.id,
          asset_code: asset.asset_code,
          asset_name: asset.name,
          category: asset.category_id,
          current_value: asset.current_value,
          monthly_depreciation: monthlyDepreciation,
          new_current_value: Math.max(remainingValue, asset.residual_value),
          new_accumulated_depreciation: newAccumulatedDepreciation,
          depreciation_rate: asset.acquisition_value > 0 ? (newAccumulatedDepreciation / asset.acquisition_value) * 100 : 0
        };
      });
    
    setCalculationResults(results);
    setLoading(false);
  };

  const processDepreciation = async () => {
    try {
      setLoading(true);
      
      // Processar depreciação para todos os ativos
      for (const result of calculationResults) {
        await FinancialService.updateAsset(result.asset_id, {
          current_value: result.new_current_value,
          accumulated_depreciation: result.new_accumulated_depreciation
        });

        // Criar lançamento contábil automático
        await FinancialService.createDepreciationEntry({
          asset_id: result.asset_id,
          period: `${selectedPeriod.year}-${String(selectedPeriod.month).padStart(2, '0')}`,
          depreciation_amount: result.monthly_depreciation,
          description: `Depreciação ${getMonthName(selectedPeriod.month)}/${selectedPeriod.year} - ${result.asset_name}`
        });
      }
      
      alert('Depreciação processada com sucesso!');
      onClose();
    } catch (error) {
      console.error('Erro ao processar depreciação:', error);
      alert('Erro ao processar depreciação');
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

  const getMonthName = (month: number) => {
    const months = [
      'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
      'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
    ];
    return months[month - 1];
  };

  const totalDepreciation = calculationResults.reduce((acc, result) => acc + result.monthly_depreciation, 0);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Calculadora de Depreciação</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Seleção do período */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-blue-900 mb-3">Período de Cálculo</h4>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">
                Mês
              </label>
              <select
                value={selectedPeriod.month}
                onChange={(e) => setSelectedPeriod(prev => ({ ...prev, month: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                  <option key={month} value={month}>
                    {getMonthName(month)}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-blue-700 mb-1">
                Ano
              </label>
              <select
                value={selectedPeriod.year}
                onChange={(e) => setSelectedPeriod(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                className="w-full px-3 py-2 border border-blue-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - 2 + i).map(year => (
                  <option key={year} value={year}>
                    {year}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 flex space-x-3">
            <button
              type="button"
              onClick={calculateDepreciation}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Calculator className="h-4 w-4" />
              )}
              <span>Calcular Depreciação</span>
            </button>

            {calculationResults.length > 0 && (
              <button
                type="button"
                onClick={processDepreciation}
                disabled={loading}
                className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
              >
                <DollarSign className="h-4 w-4" />
                <span>Processar Depreciação</span>
              </button>
            )}
          </div>
        </div>

        {/* Resultados do cálculo */}
        {calculationResults.length > 0 && (
          <div className="space-y-6">
            {/* Resumo */}
            <div className="bg-white border border-gray-200 rounded-lg p-4">
              <h4 className="font-medium text-gray-900 mb-3">
                Resumo - {getMonthName(selectedPeriod.month)} {selectedPeriod.year}
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center">
                  <p className="text-sm text-gray-600">Ativos Depreciados</p>
                  <p className="text-2xl font-bold text-blue-600">{calculationResults.length}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Depreciação Total</p>
                  <p className="text-2xl font-bold text-red-600">{formatCurrency(totalDepreciation)}</p>
                </div>
                <div className="text-center">
                  <p className="text-sm text-gray-600">Valor Remanescente</p>
                  <p className="text-2xl font-bold text-green-600">
                    {formatCurrency(calculationResults.reduce((acc, result) => acc + result.new_current_value, 0))}
                  </p>
                </div>
              </div>
            </div>

            {/* Detalhamento */}
            <div className="bg-white border border-gray-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-gray-200 bg-gray-50">
                <h4 className="font-medium text-gray-900">Detalhamento por Ativo</h4>
              </div>
              
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="text-left p-3 font-semibold text-gray-900">Código</th>
                      <th className="text-left p-3 font-semibold text-gray-900">Ativo</th>
                      <th className="text-left p-3 font-semibold text-gray-900">Valor Atual</th>
                      <th className="text-left p-3 font-semibold text-gray-900">Depreciação</th>
                      <th className="text-left p-3 font-semibold text-gray-900">Novo Valor</th>
                      <th className="text-left p-3 font-semibold text-gray-900">% Depreciado</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {calculationResults.map((result) => (
                      <tr key={result.asset_id} className="hover:bg-gray-50">
                        <td className="p-3">
                          <span className="font-mono text-sm font-medium text-blue-600">
                            {result.asset_code}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-medium text-gray-900">{result.asset_name}</span>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(result.current_value)}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-red-600">
                            -{formatCurrency(result.monthly_depreciation)}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="font-semibold text-green-600">
                            {formatCurrency(result.new_current_value)}
                          </span>
                        </td>
                        <td className="p-3">
                          <span className="text-gray-600">
                            {result.depreciation_rate.toFixed(1)}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Lançamento contábil que será gerado */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-3">Lançamento Contábil Automático</h4>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>D - Despesa de Depreciação:</span>
                  <span className="font-semibold">{formatCurrency(totalDepreciation)}</span>
                </div>
                <div className="flex justify-between">
                  <span>C - Depreciação Acumulada:</span>
                  <span className="font-semibold">{formatCurrency(totalDepreciation)}</span>
                </div>
                <div className="border-t border-green-300 pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span>Total do Lançamento:</span>
                    <span>{formatCurrency(totalDepreciation)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {calculationResults.length === 0 && (
          <div className="text-center py-12">
            <Calculator className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Clique em "Calcular Depreciação"</p>
            <p className="text-gray-400 text-sm mt-2">
              Para visualizar os cálculos de depreciação do período selecionado
            </p>
          </div>
        )}
      </div>
    </div>
  );
}