import React, { useState, useEffect } from 'react';
import { X, CreditCard, Banknote, Smartphone, Building2, DollarSign, Save, AlertTriangle } from 'lucide-react';
import type { PaymentMethod, BankAccount, EnterpriseChartOfAccounts } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface PaymentMethodFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (item: PaymentMethod | BankAccount) => void;
  editingItem?: PaymentMethod | BankAccount | null;
  formType: 'payment_method' | 'bank_account';
  accounts: EnterpriseChartOfAccounts[];
}

export default function PaymentMethodForm({ 
  isOpen, 
  onClose, 
  onSave, 
  editingItem, 
  formType, 
  accounts 
}: PaymentMethodFormProps) {
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  
  // Payment Method Form Data
  const [paymentMethodData, setPaymentMethodData] = useState({
    code: '',
    name: '',
    type: 'PIX' as PaymentMethod['type'],
    category: 'VISTA' as PaymentMethod['category'],
    tax_rate: 0,
    installments_limit: 1,
    settlement_days: 0,
    chart_account_id: '',
    bank_account_id: '',
    active: true,
    is_default: false,
    requires_authorization: false
  });

  // Bank Account Form Data
  const [bankAccountData, setBankAccountData] = useState({
    bank_code: '',
    bank_name: '',
    agency: '',
    account_number: '',
    account_type: 'CORRENTE' as BankAccount['account_type'],
    holder_name: '',
    holder_document: '',
    initial_balance: 0,
    chart_account_id: '',
    is_main: false,
    active: true
  });

  useEffect(() => {
    if (isOpen) {
      if (editingItem) {
        if (formType === 'payment_method') {
          const pm = editingItem as PaymentMethod;
          setPaymentMethodData({
            code: pm.code,
            name: pm.name,
            type: pm.type,
            category: pm.category,
            tax_rate: pm.tax_rate || 0,
            installments_limit: pm.installments_limit || 1,
            settlement_days: pm.settlement_days,
            chart_account_id: pm.chart_account_id || '',
            bank_account_id: pm.bank_account_id || '',
            active: pm.active,
            is_default: pm.is_default,
            requires_authorization: pm.requires_authorization
          });
        } else {
          const ba = editingItem as BankAccount;
          setBankAccountData({
            bank_code: ba.bank_code,
            bank_name: ba.bank_name,
            agency: ba.agency,
            account_number: ba.account_number,
            account_type: ba.account_type,
            holder_name: ba.holder_name,
            holder_document: ba.holder_document,
            initial_balance: ba.initial_balance,
            chart_account_id: ba.chart_account_id,
            is_main: ba.is_main,
            active: ba.active
          });
        }
      } else {
        resetForm();
      }
      setErrors({});
    }
  }, [isOpen, editingItem, formType]);

  const resetForm = () => {
    setPaymentMethodData({
      code: '',
      name: '',
      type: 'PIX',
      category: 'VISTA',
      tax_rate: 0,
      installments_limit: 1,
      settlement_days: 0,
      chart_account_id: '',
      bank_account_id: '',
      active: true,
      is_default: false,
      requires_authorization: false
    });
    setBankAccountData({
      bank_code: '',
      bank_name: '',
      agency: '',
      account_number: '',
      account_type: 'CORRENTE',
      holder_name: '',
      holder_document: '',
      initial_balance: 0,
      chart_account_id: '',
      is_main: false,
      active: true
    });
  };

  const validatePaymentMethodForm = () => {
    const newErrors: Record<string, string> = {};

    if (!paymentMethodData.code.trim()) {
      newErrors.code = 'Código é obrigatório';
    }
    if (!paymentMethodData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }
    if (!paymentMethodData.chart_account_id) {
      newErrors.chart_account_id = 'Conta contábil é obrigatória';
    }
    if (paymentMethodData.tax_rate < 0 || paymentMethodData.tax_rate > 100) {
      newErrors.tax_rate = 'Taxa deve estar entre 0% e 100%';
    }
    if (paymentMethodData.settlement_days < 0) {
      newErrors.settlement_days = 'Dias para liquidação deve ser positivo';
    }
    if (paymentMethodData.category === 'PARCELADO' && paymentMethodData.installments_limit < 2) {
      newErrors.installments_limit = 'Limite de parcelas deve ser maior que 1 para categoria parcelado';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const validateBankAccountForm = () => {
    const newErrors: Record<string, string> = {};

    if (!bankAccountData.bank_code.trim()) {
      newErrors.bank_code = 'Código do banco é obrigatório';
    }
    if (!bankAccountData.bank_name.trim()) {
      newErrors.bank_name = 'Nome do banco é obrigatório';
    }
    if (!bankAccountData.agency.trim()) {
      newErrors.agency = 'Agência é obrigatória';
    }
    if (!bankAccountData.account_number.trim()) {
      newErrors.account_number = 'Número da conta é obrigatório';
    }
    if (!bankAccountData.holder_name.trim()) {
      newErrors.holder_name = 'Nome do titular é obrigatório';
    }
    if (!bankAccountData.holder_document.trim()) {
      newErrors.holder_document = 'Documento do titular é obrigatório';
    }
    if (!bankAccountData.chart_account_id) {
      newErrors.chart_account_id = 'Conta contábil é obrigatória';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    const isValid = formType === 'payment_method' 
      ? validatePaymentMethodForm() 
      : validateBankAccountForm();
    
    if (!isValid) return;

    try {
      setLoading(true);

      if (formType === 'payment_method') {
        const paymentMethod: PaymentMethod = {
          id: editingItem?.id || `pm-${Date.now()}`,
          tenant_id: CURRENT_TENANT_ID,
          ...paymentMethodData,
          created_at: editingItem?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        onSave(paymentMethod);
      } else {
        const bankAccount: BankAccount = {
          id: editingItem?.id || `ba-${Date.now()}`,
          tenant_id: CURRENT_TENANT_ID,
          ...bankAccountData,
          current_balance: bankAccountData.initial_balance,
          created_at: editingItem?.created_at || new Date().toISOString(),
          updated_at: new Date().toISOString()
        };
        onSave(bankAccount);
      }

      onClose();
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setErrors({ general: 'Erro ao salvar. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const getFormIcon = () => {
    if (formType === 'bank_account') {
      return <Building2 className="h-6 w-6 text-blue-600" />;
    }
    
    switch (paymentMethodData.type) {
      case 'DINHEIRO':
        return <Banknote className="h-6 w-6 text-green-600" />;
      case 'PIX':
        return <Smartphone className="h-6 w-6 text-purple-600" />;
      case 'CARTAO_CREDITO':
      case 'CARTAO_DEBITO':
        return <CreditCard className="h-6 w-6 text-blue-600" />;
      default:
        return <DollarSign className="h-6 w-6 text-gray-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {getFormIcon()}
              <h2 className="text-xl font-semibold text-gray-900">
                {editingItem ? 'Editar' : 'Novo'} {formType === 'payment_method' ? 'Método de Pagamento' : 'Conta Bancária'}
              </h2>
            </div>
            <button 
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Error Alert */}
          {errors.general && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="h-5 w-5 text-red-600" />
                <span className="text-red-800 font-medium">{errors.general}</span>
              </div>
            </div>
          )}

          {/* Payment Method Form */}
          {formType === 'payment_method' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código *
                  </label>
                  <input
                    type="text"
                    value={paymentMethodData.code}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, code: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.code ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ex: PIX, CARTAO_CREDITO"
                  />
                  {errors.code && <p className="text-red-600 text-sm mt-1">{errors.code}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome *
                  </label>
                  <input
                    type="text"
                    value={paymentMethodData.name}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, name: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ex: PIX, Cartão de Crédito"
                  />
                  {errors.name && <p className="text-red-600 text-sm mt-1">{errors.name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo *
                  </label>
                  <select
                    value={paymentMethodData.type}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, type: e.target.value as PaymentMethod['type']})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="DINHEIRO">Dinheiro</option>
                    <option value="PIX">PIX</option>
                    <option value="CARTAO_CREDITO">Cartão de Crédito</option>
                    <option value="CARTAO_DEBITO">Cartão de Débito</option>
                    <option value="TRANSFERENCIA">Transferência Bancária</option>
                    <option value="BOLETO">Boleto Bancário</option>
                    <option value="CHEQUE">Cheque</option>
                    <option value="FINANCIAMENTO">Financiamento</option>
                    <option value="CONVENIO">Convênio</option>
                    <option value="OUTROS">Outros</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Categoria *
                  </label>
                  <select
                    value={paymentMethodData.category}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, category: e.target.value as PaymentMethod['category']})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="VISTA">À Vista</option>
                    <option value="PRAZO">A Prazo</option>
                    <option value="PARCELADO">Parcelado</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Taxa (%)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={paymentMethodData.tax_rate}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, tax_rate: Number(e.target.value)})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.tax_rate ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="0.00"
                  />
                  {errors.tax_rate && <p className="text-red-600 text-sm mt-1">{errors.tax_rate}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Limite de Parcelas
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="48"
                    value={paymentMethodData.installments_limit}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, installments_limit: Number(e.target.value)})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.installments_limit ? 'border-red-300' : 'border-gray-300'
                    }`}
                    disabled={paymentMethodData.category !== 'PARCELADO'}
                  />
                  {errors.installments_limit && <p className="text-red-600 text-sm mt-1">{errors.installments_limit}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Dias para Liquidação
                  </label>
                  <input
                    type="number"
                    min="0"
                    value={paymentMethodData.settlement_days}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, settlement_days: Number(e.target.value)})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.settlement_days ? 'border-red-300' : 'border-gray-300'
                    }`}
                  />
                  {errors.settlement_days && <p className="text-red-600 text-sm mt-1">{errors.settlement_days}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conta Contábil *
                </label>
                <select
                  value={paymentMethodData.chart_account_id}
                  onChange={(e) => setPaymentMethodData({...paymentMethodData, chart_account_id: e.target.value})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.chart_account_id ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Selecione uma conta contábil</option>
                  {accounts.filter(acc => acc.accepts_entry).map(account => (
                    <option key={account.id} value={account.id}>
                      {account.code} - {account.name}
                    </option>
                  ))}
                </select>
                {errors.chart_account_id && <p className="text-red-600 text-sm mt-1">{errors.chart_account_id}</p>}
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={paymentMethodData.active}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, active: e.target.checked})}
                    className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Ativo</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={paymentMethodData.is_default}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, is_default: e.target.checked})}
                    className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Padrão</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={paymentMethodData.requires_authorization}
                    onChange={(e) => setPaymentMethodData({...paymentMethodData, requires_authorization: e.target.checked})}
                    className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Requer Autorização</span>
                </label>
              </div>
            </div>
          )}

          {/* Bank Account Form */}
          {formType === 'bank_account' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Código do Banco *
                  </label>
                  <input
                    type="text"
                    value={bankAccountData.bank_code}
                    onChange={(e) => setBankAccountData({...bankAccountData, bank_code: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.bank_code ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ex: 237, 341, 033"
                  />
                  {errors.bank_code && <p className="text-red-600 text-sm mt-1">{errors.bank_code}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Banco *
                  </label>
                  <input
                    type="text"
                    value={bankAccountData.bank_name}
                    onChange={(e) => setBankAccountData({...bankAccountData, bank_name: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.bank_name ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Ex: Banco Bradesco, Itaú Unibanco"
                  />
                  {errors.bank_name && <p className="text-red-600 text-sm mt-1">{errors.bank_name}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Agência *
                  </label>
                  <input
                    type="text"
                    value={bankAccountData.agency}
                    onChange={(e) => setBankAccountData({...bankAccountData, agency: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.agency ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="1234"
                  />
                  {errors.agency && <p className="text-red-600 text-sm mt-1">{errors.agency}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número da Conta *
                  </label>
                  <input
                    type="text"
                    value={bankAccountData.account_number}
                    onChange={(e) => setBankAccountData({...bankAccountData, account_number: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.account_number ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="12345-6"
                  />
                  {errors.account_number && <p className="text-red-600 text-sm mt-1">{errors.account_number}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo da Conta *
                  </label>
                  <select
                    value={bankAccountData.account_type}
                    onChange={(e) => setBankAccountData({...bankAccountData, account_type: e.target.value as BankAccount['account_type']})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="CORRENTE">Conta Corrente</option>
                    <option value="POUPANCA">Poupança</option>
                    <option value="APLICACAO">Aplicação</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Titular *
                </label>
                <input
                  type="text"
                  value={bankAccountData.holder_name}
                  onChange={(e) => setBankAccountData({...bankAccountData, holder_name: e.target.value})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.holder_name ? 'border-red-300' : 'border-gray-300'
                  }`}
                  placeholder="Nome completo ou razão social"
                />
                {errors.holder_name && <p className="text-red-600 text-sm mt-1">{errors.holder_name}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CPF/CNPJ do Titular *
                  </label>
                  <input
                    type="text"
                    value={bankAccountData.holder_document}
                    onChange={(e) => setBankAccountData({...bankAccountData, holder_document: e.target.value})}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.holder_document ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="000.000.000-00 ou 00.000.000/0000-00"
                  />
                  {errors.holder_document && <p className="text-red-600 text-sm mt-1">{errors.holder_document}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Saldo Inicial
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={bankAccountData.initial_balance}
                    onChange={(e) => setBankAccountData({...bankAccountData, initial_balance: Number(e.target.value)})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conta Contábil *
                </label>
                <select
                  value={bankAccountData.chart_account_id}
                  onChange={(e) => setBankAccountData({...bankAccountData, chart_account_id: e.target.value})}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.chart_account_id ? 'border-red-300' : 'border-gray-300'
                  }`}
                >
                  <option value="">Selecione uma conta contábil</option>
                  {accounts.filter(acc => acc.accepts_entry && acc.class === 'ATIVO').map(account => (
                    <option key={account.id} value={account.id}>
                      {account.code} - {account.name}
                    </option>
                  ))}
                </select>
                {errors.chart_account_id && <p className="text-red-600 text-sm mt-1">{errors.chart_account_id}</p>}
              </div>

              <div className="flex items-center space-x-6">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bankAccountData.active}
                    onChange={(e) => setBankAccountData({...bankAccountData, active: e.target.checked})}
                    className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Conta Ativa</span>
                </label>

                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={bankAccountData.is_main}
                    onChange={(e) => setBankAccountData({...bankAccountData, is_main: e.target.checked})}
                    className="mr-2 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="text-sm text-gray-700">Conta Principal</span>
                </label>
              </div>
            </div>
          )}
        </form>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
            >
              Cancelar
            </button>
            <button
              onClick={handleSubmit}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              {loading ? (
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              ) : (
                <Save className="h-4 w-4" />
              )}
              <span>{loading ? 'Salvando...' : 'Salvar'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
