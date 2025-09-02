import React, { useState, useEffect } from 'react';
import { X, CreditCard, Banknote, Calendar, DollarSign } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { AccountReceivable, BankAccount } from '../../types/financial';

interface PaymentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  account: AccountReceivable;
}

export default function PaymentForm({ isOpen, onClose, onSave, account }: PaymentFormProps) {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    payment_amount: 0,
    payment_date: new Date().toISOString().split('T')[0],
    payment_method: 'PIX',
    bank_account_id: '',
    discount_amount: 0,
    interest_amount: 0,
    observations: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const paymentMethods = [
    { value: 'PIX', label: 'PIX' },
    { value: 'DINHEIRO', label: 'Dinheiro' },
    { value: 'CARTAO_CREDITO', label: 'Cartão de Crédito' },
    { value: 'CARTAO_DEBITO', label: 'Cartão de Débito' },
    { value: 'TRANSFERENCIA', label: 'Transferência' },
    { value: 'BOLETO', label: 'Boleto' },
    { value: 'CHEQUE', label: 'Cheque' }
  ];

  useEffect(() => {
    if (isOpen) {
      loadBankAccounts();
      setFormData(prev => ({
        ...prev,
        payment_amount: account.remaining_amount
      }));
    }
  }, [isOpen, account]);

  const loadBankAccounts = async () => {
    try {
      const data = await FinancialService.getBankAccounts();
      setBankAccounts(data);
      if (data.length > 0) {
        setFormData(prev => ({ ...prev, bank_account_id: data[0].id }));
      }
    } catch (error) {
      console.error('Erro ao carregar contas bancárias:', error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (formData.payment_amount <= 0) {
      newErrors.payment_amount = 'Valor deve ser maior que zero';
    }

    if (formData.payment_amount > account.remaining_amount + formData.discount_amount) {
      newErrors.payment_amount = 'Valor não pode ser maior que o saldo devedor';
    }

    if (!formData.payment_date) {
      newErrors.payment_date = 'Data do pagamento é obrigatória';
    }

    if (!formData.bank_account_id && formData.payment_method !== 'DINHEIRO') {
      newErrors.bank_account_id = 'Conta bancária é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      // Calcular valores
      const netAmount = formData.payment_amount - formData.discount_amount + formData.interest_amount;
      const newReceivedAmount = account.received_amount + netAmount;
      const newRemainingAmount = account.total_amount - newReceivedAmount;

      // Determinar novo status
      let newStatus = account.status;
      if (newRemainingAmount <= 0) {
        newStatus = 'RECEBIDO';
      } else if (newReceivedAmount > 0) {
        newStatus = 'PARCIAL';
      }

      // Atualizar conta a receber
      await FinancialService.updateAccountReceivable(account.id, {
        received_amount: newReceivedAmount,
        remaining_amount: Math.max(0, newRemainingAmount),
        status: newStatus
      });

      // Registrar o pagamento
      await FinancialService.createPayment({
        account_receivable_id: account.id,
        payment_amount: formData.payment_amount,
        discount_amount: formData.discount_amount,
        interest_amount: formData.interest_amount,
        net_amount: netAmount,
        payment_date: formData.payment_date,
        payment_method: formData.payment_method,
        bank_account_id: formData.bank_account_id || null,
        observations: formData.observations
      });

      // Atualizar saldo da conta bancária (se aplicável)
      if (formData.bank_account_id) {
        const bankAccount = bankAccounts.find(b => b.id === formData.bank_account_id);
        if (bankAccount) {
          await FinancialService.updateBankAccountBalance(
            formData.bank_account_id,
            bankAccount.current_balance + netAmount
          );
        }
      }

      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao registrar pagamento:', error);
      setErrors({ general: 'Erro ao registrar pagamento' });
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

  const calculateNetAmount = () => {
    return formData.payment_amount - formData.discount_amount + formData.interest_amount;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Registrar Recebimento</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Informações da conta */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Dados da Conta</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Cliente:</span>
              <p className="font-medium">{account.customer?.name}</p>
            </div>
            <div>
              <span className="text-gray-600">Documento:</span>
              <p className="font-medium">{account.document_number}</p>
            </div>
            <div>
              <span className="text-gray-600">Valor Total:</span>
              <p className="font-medium">{formatCurrency(account.total_amount)}</p>
            </div>
            <div>
              <span className="text-gray-600">Saldo Devedor:</span>
              <p className="font-medium text-red-600">{formatCurrency(account.remaining_amount)}</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Valor do Pagamento *
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.payment_amount}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_amount: parseFloat(e.target.value) || 0 }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.payment_amount ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.payment_amount && <p className="text-red-500 text-xs mt-1">{errors.payment_amount}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data do Pagamento *
              </label>
              <input
                type="date"
                value={formData.payment_date}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_date: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.payment_date ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.payment_date && <p className="text-red-500 text-xs mt-1">{errors.payment_date}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Forma de Pagamento *
              </label>
              <select
                value={formData.payment_method}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {paymentMethods.map(method => (
                  <option key={method.value} value={method.value}>
                    {method.label}
                  </option>
                ))}
              </select>
            </div>

            {formData.payment_method !== 'DINHEIRO' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conta Bancária *
                </label>
                <select
                  value={formData.bank_account_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, bank_account_id: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.bank_account_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione a conta</option>
                  {bankAccounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.name} - {account.bank_name}
                    </option>
                  ))}
                </select>
                {errors.bank_account_id && <p className="text-red-500 text-xs mt-1">{errors.bank_account_id}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Desconto
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.discount_amount}
                onChange={(e) => setFormData(prev => ({ ...prev, discount_amount: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Juros/Multa
              </label>
              <input
                type="number"
                step="0.01"
                value={formData.interest_amount}
                onChange={(e) => setFormData(prev => ({ ...prev, interest_amount: parseFloat(e.target.value) || 0 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Resumo do pagamento */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Resumo do Pagamento</h4>
            <div className="space-y-1 text-sm">
              <div className="flex justify-between">
                <span>Valor do Pagamento:</span>
                <span>{formatCurrency(formData.payment_amount)}</span>
              </div>
              {formData.discount_amount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>(-) Desconto:</span>
                  <span>-{formatCurrency(formData.discount_amount)}</span>
                </div>
              )}
              {formData.interest_amount > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>(+) Juros/Multa:</span>
                  <span>+{formatCurrency(formData.interest_amount)}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-blue-900 border-t border-blue-300 pt-1">
                <span>Valor Líquido:</span>
                <span>{formatCurrency(calculateNetAmount())}</span>
              </div>
              <div className="flex justify-between text-gray-600">
                <span>Saldo Restante:</span>
                <span>{formatCurrency(Math.max(0, account.remaining_amount - calculateNetAmount()))}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.observations}
              onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Observações sobre o pagamento..."
            />
          </div>

          {/* Erro geral */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <CreditCard className="h-4 w-4" />
                  <span>Registrar Recebimento</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}