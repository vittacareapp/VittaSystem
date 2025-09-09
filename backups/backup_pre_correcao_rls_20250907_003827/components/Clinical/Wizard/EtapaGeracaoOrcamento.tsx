import React, { useState, useEffect } from 'react';
import { 
  Calculator, 
  Percent, 
  CreditCard, 
  FileText, 
  Download, 
  CheckCircle, 
  AlertTriangle,
  DollarSign,
  Calendar,
  Clock,
  Send
} from 'lucide-react';
import { BudgetData, SelectedTreatment, PaymentOption } from '../../../types/wizardAvaliacao';

interface EtapaGeracaoOrcamentoProps {
  data: BudgetData;
  treatments: SelectedTreatment[];
  onComplete: (data: BudgetData) => void;
}

export default function EtapaGeracaoOrcamento({ data, treatments, onComplete }: EtapaGeracaoOrcamentoProps) {
  const [budgetData, setBudgetData] = useState<BudgetData>(data);
  const [loading, setLoading] = useState(false);
  const [showPaymentOptions, setShowPaymentOptions] = useState(false);

  // Inicializar dados do orçamento
  useEffect(() => {
    if (!budgetData.treatments || budgetData.treatments.length === 0) {
      const subtotal = treatments.reduce((sum, treatment) => sum + treatment.price, 0);
      const defaultPaymentOptions = generatePaymentOptions(subtotal);
      
      setBudgetData({
        treatments,
        subtotal,
        discount_percent: 0,
        discount_amount: 0,
        total_amount: subtotal,
        payment_options: defaultPaymentOptions,
        selected_payment: defaultPaymentOptions[0]?.id || '',
        validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        observations: ''
      });
    }
  }, [treatments, budgetData]);

  const generatePaymentOptions = (amount: number): PaymentOption[] => {
    const options: PaymentOption[] = [];

    // À vista com desconto
    options.push({
      id: 'cash',
      name: 'À Vista (5% desconto)',
      installments: 1,
      interest_rate: -5,
      monthly_value: amount * 0.95,
      total_value: amount * 0.95
    });

    // Parcelamentos sem juros
    for (let installments = 2; installments <= 6; installments++) {
      options.push({
        id: `installments_${installments}`,
        name: `${installments}x sem juros`,
        installments,
        interest_rate: 0,
        monthly_value: amount / installments,
        total_value: amount
      });
    }

    // Parcelamentos com juros
    const interestRates = [2.5, 3.0, 3.5, 4.0];
    for (let installments = 7; installments <= 10; installments++) {
      const rate = interestRates[installments - 7] || 4.0;
      const monthlyRate = rate / 100;
      const factor = Math.pow(1 + monthlyRate, installments);
      const monthlyValue = (amount * monthlyRate * factor) / (factor - 1);
      const totalValue = monthlyValue * installments;

      options.push({
        id: `installments_${installments}_interest`,
        name: `${installments}x com juros (${rate}% a.m.)`,
        installments,
        interest_rate: rate,
        monthly_value: monthlyValue,
        total_value: totalValue
      });
    }

    return options;
  };

  const handleDiscountChange = (type: 'percent' | 'amount', value: number) => {
    const subtotal = budgetData.subtotal;
    let discountPercent = budgetData.discount_percent;
    let discountAmount = budgetData.discount_amount;

    if (type === 'percent') {
      discountPercent = Math.max(0, Math.min(100, value));
      discountAmount = (subtotal * discountPercent) / 100;
    } else {
      discountAmount = Math.max(0, Math.min(subtotal, value));
      discountPercent = subtotal > 0 ? (discountAmount / subtotal) * 100 : 0;
    }

    const totalAmount = subtotal - discountAmount;
    const newPaymentOptions = generatePaymentOptions(totalAmount);

    setBudgetData({
      ...budgetData,
      discount_percent: discountPercent,
      discount_amount: discountAmount,
      total_amount: totalAmount,
      payment_options: newPaymentOptions,
      selected_payment: newPaymentOptions[0]?.id || ''
    });
  };

  const handlePaymentOptionChange = (optionId: string) => {
    setBudgetData({
      ...budgetData,
      selected_payment: optionId
    });
  };

  const handleObservationsChange = (observations: string) => {
    setBudgetData({
      ...budgetData,
      observations
    });
  };

  const handleValidityDateChange = (date: string) => {
    setBudgetData({
      ...budgetData,
      validity_date: date
    });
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

  const getSelectedPaymentOption = (): PaymentOption | null => {
    return budgetData.payment_options.find(option => option.id === budgetData.selected_payment) || null;
  };

  const handleGeneratePDF = () => {
    setLoading(true);
    // Simular geração de PDF
    setTimeout(() => {
      setLoading(false);
      alert('PDF gerado com sucesso! (Funcionalidade simulada)');
    }, 2000);
  };

  const handleSendQuote = () => {
    setLoading(true);
    // Simular envio do orçamento
    setTimeout(() => {
      setLoading(false);
      alert('Orçamento enviado com sucesso! (Funcionalidade simulada)');
    }, 1500);
  };

  const handleContinue = () => {
    onComplete(budgetData);
  };

  const selectedPayment = getSelectedPaymentOption();

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Geração de Orçamento
        </h3>
        <p className="text-gray-600">
          Configure o orçamento baseado nos tratamentos definidos.
        </p>
      </div>

      {/* Resumo dos tratamentos */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Tratamentos Incluídos ({budgetData.treatments.length})
        </h4>
        <div className="space-y-3">
          {budgetData.treatments.map((treatment, index) => (
            <div key={treatment.id} className="bg-white rounded-lg p-4 border border-blue-200">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-1">
                    <span className="font-medium text-gray-900">
                      {treatment.description}
                    </span>
                    {treatment.tooth_number && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
                        Dente {treatment.tooth_number}
                      </span>
                    )}
                    {treatment.surface && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">
                        {treatment.surface}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center space-x-4 text-sm text-gray-600">
                    <div className="flex items-center space-x-1">
                      <Clock className="h-4 w-4" />
                      <span>{treatment.sessions_needed} sessão(ões)</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Calendar className="h-4 w-4" />
                      <span>Fase {treatment.phase}</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-gray-900">
                    {formatCurrency(treatment.price)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {formatCurrency(treatment.price / treatment.sessions_needed)}/sessão
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Cálculos do orçamento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Calculator className="h-5 w-5 mr-2" />
          Cálculos do Orçamento
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Valores */}
          <div className="space-y-4">
            <div className="flex justify-between items-center py-2">
              <span className="text-gray-600">Subtotal:</span>
              <span className="font-medium">{formatCurrency(budgetData.subtotal)}</span>
            </div>
            
            {/* Desconto */}
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700">
                Desconto
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max="100"
                      step="0.01"
                      value={budgetData.discount_percent}
                      onChange={(e) => handleDiscountChange('percent', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 pr-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0"
                    />
                    <Percent className="absolute right-2 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                  <label className="text-xs text-gray-500">Percentual</label>
                </div>
                <div>
                  <div className="relative">
                    <input
                      type="number"
                      min="0"
                      max={budgetData.subtotal}
                      step="0.01"
                      value={budgetData.discount_amount}
                      onChange={(e) => handleDiscountChange('amount', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 pl-8 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      placeholder="0,00"
                    />
                    <DollarSign className="absolute left-2 top-2.5 h-4 w-4 text-gray-400" />
                  </div>
                  <label className="text-xs text-gray-500">Valor</label>
                </div>
              </div>
            </div>

            <div className="border-t pt-4">
              <div className="flex justify-between items-center">
                <span className="text-lg font-semibold text-gray-900">Total:</span>
                <span className="text-xl font-bold text-green-600">
                  {formatCurrency(budgetData.total_amount)}
                </span>
              </div>
            </div>
          </div>

          {/* Configurações */}
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Validade
              </label>
              <input
                type="date"
                value={budgetData.validity_date}
                onChange={(e) => handleValidityDateChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                min={new Date().toISOString().split('T')[0]}
                title="Data de validade do orçamento"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Observações
              </label>
              <textarea
                value={budgetData.observations}
                onChange={(e) => handleObservationsChange(e.target.value)}
                rows={4}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Observações adicionais sobre o orçamento..."
              />
            </div>
          </div>
        </div>
      </div>

      {/* Opções de pagamento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <CreditCard className="h-5 w-5 mr-2" />
            Opções de Pagamento
          </h4>
          <button
            onClick={() => setShowPaymentOptions(!showPaymentOptions)}
            className="text-blue-600 hover:text-blue-800 text-sm"
          >
            {showPaymentOptions ? 'Ocultar' : 'Ver todas'} as opções
          </button>
        </div>

        {showPaymentOptions ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {budgetData.payment_options.map(option => (
              <div
                key={option.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  budgetData.selected_payment === option.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => handlePaymentOptionChange(option.id)}
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-gray-900">{option.name}</span>
                  <input
                    type="radio"
                    checked={budgetData.selected_payment === option.id}
                    onChange={() => handlePaymentOptionChange(option.id)}
                    className="text-blue-600"
                    title={`Selecionar ${option.name}`}
                  />
                </div>
                <div className="text-sm text-gray-600">
                  <div>Parcelas: {formatCurrency(option.monthly_value)}</div>
                  <div>Total: {formatCurrency(option.total_value)}</div>
                  {option.interest_rate !== 0 && (
                    <div className={option.interest_rate > 0 ? 'text-red-600' : 'text-green-600'}>
                      {option.interest_rate > 0 ? '+' : ''}{option.interest_rate}% a.m.
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          selectedPayment && (
            <div className="border border-blue-200 rounded-lg p-4 bg-blue-50">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-medium text-blue-900">{selectedPayment.name}</div>
                  <div className="text-sm text-blue-700">
                    {selectedPayment.installments}x de {formatCurrency(selectedPayment.monthly_value)}
                  </div>
                  <div className="text-sm text-blue-600">
                    Total: {formatCurrency(selectedPayment.total_value)}
                  </div>
                </div>
                <CheckCircle className="h-5 w-5 text-blue-600" />
              </div>
            </div>
          )
        )}
      </div>

      {/* Ações */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Ações do Orçamento</h4>
        <div className="flex flex-wrap gap-3">
          <button
            onClick={handleGeneratePDF}
            disabled={loading}
            className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 disabled:bg-red-400 transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="h-4 w-4" />
            )}
            <span>Gerar PDF</span>
          </button>
          
          <button
            onClick={handleSendQuote}
            disabled={loading}
            className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-green-400 transition-colors flex items-center space-x-2"
          >
            {loading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Send className="h-4 w-4" />
            )}
            <span>Enviar Orçamento</span>
          </button>
        </div>
      </div>

      <div className="flex justify-between">
        <div className="text-sm text-gray-500">
          {budgetData.treatments.length > 0 ? (
            <span>✅ Orçamento de {formatCurrency(budgetData.total_amount)} gerado</span>
          ) : (
            <span className="flex items-center text-yellow-600">
              <AlertTriangle className="h-4 w-4 mr-1" />
              Nenhum tratamento para orçar
            </span>
          )}
        </div>
        <button
          onClick={handleContinue}
          disabled={budgetData.treatments.length === 0}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white rounded-lg transition-colors flex items-center space-x-2"
        >
          <CheckCircle className="h-4 w-4" />
          <span>Continuar para Venda</span>
        </button>
      </div>
    </div>
  );
}
