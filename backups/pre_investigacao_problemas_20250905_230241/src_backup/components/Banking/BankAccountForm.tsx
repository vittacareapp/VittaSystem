import React, { useState, useEffect } from 'react';
import { X, Save, Banknote, Building2 } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface BankAccountFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingAccount?: any;
}

export default function BankAccountForm({ isOpen, onClose, onSave, editingAccount }: BankAccountFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    bank_code: '',
    bank_name: '',
    agency: '',
    agency_digit: '',
    account_number: '',
    account_digit: '',
    account_type: 'CORRENTE' as const,
    pix_key: '',
    pix_key_type: 'CPF' as const,
    initial_balance: 0,
    credit_limit: 0,
    manager_name: '',
    manager_phone: '',
    manager_email: '',
    is_main: false
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const banks = [
    { code: '001', name: 'Banco do Brasil S.A.' },
    { code: '237', name: 'Banco Bradesco S.A.' },
    { code: '341', name: 'Banco Itaú Unibanco S.A.' },
    { code: '033', name: 'Banco Santander Brasil S.A.' },
    { code: '104', name: 'Caixa Econômica Federal' },
    { code: '260', name: 'Nu Pagamentos S.A. (Nubank)' },
    { code: '077', name: 'Banco Inter S.A.' },
    { code: '212', name: 'Banco Original S.A.' },
    { code: '290', name: 'Pagseguro Internet S.A.' },
    { code: '323', name: 'Mercado Pago' }
  ];

  useEffect(() => {
    if (isOpen) {
      if (editingAccount) {
        setFormData({
          name: editingAccount.name,
          bank_code: editingAccount.bank_code,
          bank_name: editingAccount.bank_name,
          agency: editingAccount.agency,
          agency_digit: editingAccount.agency_digit || '',
          account_number: editingAccount.account_number,
          account_digit: editingAccount.account_digit || '',
          account_type: editingAccount.account_type,
          pix_key: editingAccount.pix_key || '',
          pix_key_type: editingAccount.pix_key_type || 'CPF',
          initial_balance: editingAccount.current_balance,
          credit_limit: editingAccount.credit_limit || 0,
          manager_name: editingAccount.manager_name || '',
          manager_phone: editingAccount.manager_phone || '',
          manager_email: editingAccount.manager_email || '',
          is_main: editingAccount.is_main
        });
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingAccount]);

  const resetForm = () => {
    setFormData({
      name: '',
      bank_code: '',
      bank_name: '',
      agency: '',
      agency_digit: '',
      account_number: '',
      account_digit: '',
      account_type: 'CORRENTE',
      pix_key: '',
      pix_key_type: 'CPF',
      initial_balance: 0,
      credit_limit: 0,
      manager_name: '',
      manager_phone: '',
      manager_email: '',
      is_main: false
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Nome da conta é obrigatório';
    }

    if (!formData.bank_code) {
      newErrors.bank_code = 'Banco é obrigatório';
    }

    if (!formData.agency.trim()) {
      newErrors.agency = 'Agência é obrigatória';
    }

    if (!formData.account_number.trim()) {
      newErrors.account_number = 'Número da conta é obrigatório';
    }

    if (formData.manager_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.manager_email)) {
      newErrors.manager_email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleBankChange = (bankCode: string) => {
    const bank = banks.find(b => b.code === bankCode);
    setFormData(prev => ({
      ...prev,
      bank_code: bankCode,
      bank_name: bank?.name || ''
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const accountData = {
        ...formData,
        current_balance: formData.initial_balance,
        agency_digit: formData.agency_digit || null,
        account_digit: formData.account_digit || null,
        pix_key: formData.pix_key || null,
        pix_key_type: formData.pix_key ? formData.pix_key_type : null,
        manager_name: formData.manager_name || null,
        manager_phone: formData.manager_phone || null,
        manager_email: formData.manager_email || null
      };

      if (editingAccount) {
        await FinancialService.updateBankAccount(editingAccount.id, accountData);
      } else {
        await FinancialService.createBankAccount(accountData);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao salvar conta bancária:', error);
      setErrors({ general: 'Erro ao salvar conta bancária' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingAccount ? 'Editar Conta Bancária' : 'Nova Conta Bancária'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados básicos */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados da Conta</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome da Conta *
                </label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Conta Corrente Principal"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.name ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Banco *
                </label>
                <select
                  value={formData.bank_code}
                  onChange={(e) => handleBankChange(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.bank_code ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione o banco</option>
                  {banks.map(bank => (
                    <option key={bank.code} value={bank.code}>
                      {bank.code} - {bank.name}
                    </option>
                  ))}
                </select>
                {errors.bank_code && <p className="text-red-500 text-xs mt-1">{errors.bank_code}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Conta *
                </label>
                <select
                  value={formData.account_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, account_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="CORRENTE">Conta Corrente</option>
                  <option value="POUPANCA">Conta Poupança</option>
                  <option value="APLICACAO">Conta Aplicação</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Agência *
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={formData.agency}
                    onChange={(e) => setFormData(prev => ({ ...prev, agency: e.target.value }))}
                    placeholder="1234"
                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.agency ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                  />
                  <input
                    type="text"
                    value={formData.agency_digit}
                    onChange={(e) => setFormData(prev => ({ ...prev, agency_digit: e.target.value }))}
                    placeholder="DV"
                    maxLength={2}
                    className="w-16 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                {errors.agency && <p className="text-red-500 text-xs mt-1">{errors.agency}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número da Conta *
                </label>
                <div className="flex space-x-2">
                  <input
                    type="text"
                    value={formData.account_number}
                    onChange={(e) => setFormData(prev => ({ ...prev, account_number: e.target.value }))}
                    placeholder="12345678"
                    className={`flex-1 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.account_number ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                  />
                  <input
                    type="text"
                    value={formData.account_digit}
                    onChange={(e) => setFormData(prev => ({ ...prev, account_digit: e.target.value }))}
                    placeholder="DV"
                    maxLength={2}
                    className="w-16 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                {errors.account_number && <p className="text-red-500 text-xs mt-1">{errors.account_number}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Saldo Inicial
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.initial_balance}
                  onChange={(e) => setFormData(prev => ({ ...prev, initial_balance: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Limite de Crédito
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.credit_limit}
                  onChange={(e) => setFormData(prev => ({ ...prev, credit_limit: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* PIX */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados PIX (Opcional)</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo da Chave PIX
                </label>
                <select
                  value={formData.pix_key_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, pix_key_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="CPF">CPF</option>
                  <option value="CNPJ">CNPJ</option>
                  <option value="EMAIL">Email</option>
                  <option value="TELEFONE">Telefone</option>
                  <option value="CHAVE_ALEATORIA">Chave Aleatória</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Chave PIX
                </label>
                <input
                  type="text"
                  value={formData.pix_key}
                  onChange={(e) => setFormData(prev => ({ ...prev, pix_key: e.target.value }))}
                  placeholder={
                    formData.pix_key_type === 'CPF' ? '000.000.000-00' :
                    formData.pix_key_type === 'CNPJ' ? '00.000.000/0000-00' :
                    formData.pix_key_type === 'EMAIL' ? 'email@exemplo.com' :
                    formData.pix_key_type === 'TELEFONE' ? '(11) 99999-9999' :
                    'chave-aleatoria-uuid'
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Gerente da conta */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Gerente da Conta (Opcional)</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Gerente
                </label>
                <input
                  type="text"
                  value={formData.manager_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefone do Gerente
                </label>
                <input
                  type="text"
                  value={formData.manager_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_phone: e.target.value }))}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email do Gerente
                </label>
                <input
                  type="email"
                  value={formData.manager_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, manager_email: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.manager_email ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.manager_email && <p className="text-red-500 text-xs mt-1">{errors.manager_email}</p>}
              </div>
            </div>
          </div>

          {/* Configurações */}
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="is_main"
              checked={formData.is_main}
              onChange={(e) => setFormData(prev => ({ ...prev, is_main: e.target.checked }))}
              className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
            />
            <label htmlFor="is_main" className="text-sm text-gray-700">
              Definir como conta principal
            </label>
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
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Save className="h-4 w-4" />
                  <span>{editingAccount ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}