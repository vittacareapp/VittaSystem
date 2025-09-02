import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, CreditCard, Banknote, Smartphone,
  Building2, Clock, Percent, Settings, Eye, CheckCircle, AlertTriangle,
  DollarSign, Filter, Download, ArrowUpDown
} from 'lucide-react';
import type { 
  PaymentMethod, 
  BankAccount, 
  PaymentTransaction, 
  PaymentConfiguration,
  EnterpriseChartOfAccounts 
} from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface PaymentMethodManagerProps {
  accounts: EnterpriseChartOfAccounts[];
}

export default function PaymentMethodManager({ accounts }: PaymentMethodManagerProps) {
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [transactions, setTransactions] = useState<PaymentTransaction[]>([]);
  const [configurations, setConfigurations] = useState<PaymentConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'methods' | 'accounts' | 'transactions' | 'config'>('methods');
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PaymentMethod | BankAccount | null>(null);

  // Mock data para demonstração
  const mockPaymentMethods: PaymentMethod[] = [
    {
      id: 'pm-1',
      tenant_id: CURRENT_TENANT_ID,
      code: 'DINHEIRO',
      name: 'Dinheiro',
      type: 'DINHEIRO',
      category: 'VISTA',
      settlement_days: 0,
      chart_account_id: 'chart-1-1-1-001',
      active: true,
      is_default: false,
      requires_authorization: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pm-2',
      tenant_id: CURRENT_TENANT_ID,
      code: 'PIX',
      name: 'PIX',
      type: 'PIX',
      category: 'VISTA',
      settlement_days: 0,
      chart_account_id: 'chart-1-1-1-002',
      active: true,
      is_default: true,
      requires_authorization: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pm-3',
      tenant_id: CURRENT_TENANT_ID,
      code: 'CARTAO_CREDITO',
      name: 'Cartão de Crédito',
      type: 'CARTAO_CREDITO',
      category: 'PARCELADO',
      tax_rate: 3.49,
      installments_limit: 12,
      settlement_days: 30,
      chart_account_id: 'chart-1-1-2-003',
      active: true,
      is_default: false,
      requires_authorization: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pm-4',
      tenant_id: CURRENT_TENANT_ID,
      code: 'CARTAO_DEBITO',
      name: 'Cartão de Débito',
      type: 'CARTAO_DEBITO',
      category: 'VISTA',
      tax_rate: 1.99,
      settlement_days: 1,
      chart_account_id: 'chart-1-1-1-002',
      active: true,
      is_default: false,
      requires_authorization: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pm-5',
      tenant_id: CURRENT_TENANT_ID,
      code: 'BOLETO',
      name: 'Boleto Bancário',
      type: 'BOLETO',
      category: 'PRAZO',
      tax_rate: 2.50,
      settlement_days: 2,
      chart_account_id: 'chart-1-1-2-001',
      active: true,
      is_default: false,
      requires_authorization: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pm-6',
      tenant_id: CURRENT_TENANT_ID,
      code: 'TRANSFERENCIA',
      name: 'Transferência Bancária',
      type: 'TRANSFERENCIA',
      category: 'VISTA',
      settlement_days: 1,
      chart_account_id: 'chart-1-1-1-003',
      active: true,
      is_default: false,
      requires_authorization: false,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  const mockBankAccounts: BankAccount[] = [
    {
      id: 'ba-1',
      tenant_id: CURRENT_TENANT_ID,
      bank_code: '237',
      bank_name: 'Banco Bradesco',
      agency: '1234',
      account_number: '12345-6',
      account_type: 'CORRENTE',
      holder_name: 'Clínica Dental Exemplo',
      holder_document: '12.345.678/0001-90',
      initial_balance: 10000.00,
      current_balance: 25430.50,
      chart_account_id: 'chart-1-1-1-002',
      is_main: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    },
    {
      id: 'ba-2',
      tenant_id: CURRENT_TENANT_ID,
      bank_code: '341',
      bank_name: 'Banco Itaú',
      agency: '5678',
      account_number: '98765-4',
      account_type: 'CORRENTE',
      holder_name: 'Clínica Dental Exemplo',
      holder_document: '12.345.678/0001-90',
      initial_balance: 5000.00,
      current_balance: 8750.25,
      chart_account_id: 'chart-1-1-1-003',
      is_main: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    }
  ];

  const mockTransactions: PaymentTransaction[] = [
    {
      id: 'pt-1',
      tenant_id: CURRENT_TENANT_ID,
      transaction_number: 'TXN-2024-001',
      payment_method_id: 'pm-2',
      bank_account_id: 'ba-1',
      source_type: 'VENDA',
      source_id: 'sale-001',
      transaction_type: 'ENTRADA',
      amount: 150.00,
      net_amount: 150.00,
      due_date: '2024-01-15',
      payment_date: '2024-01-15',
      status: 'CONFIRMADO',
      reconciliation_status: 'CONCILIADO',
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-01-15T10:35:00Z'
    },
    {
      id: 'pt-2',
      tenant_id: CURRENT_TENANT_ID,
      transaction_number: 'TXN-2024-002',
      payment_method_id: 'pm-3',
      source_type: 'VENDA',
      source_id: 'sale-002',
      transaction_type: 'ENTRADA',
      amount: 3500.00,
      tax_amount: 122.15,
      net_amount: 3377.85,
      installments: 6,
      installment_number: 1,
      due_date: '2024-02-17',
      status: 'PENDENTE',
      reconciliation_status: 'PENDENTE',
      external_id: 'mp_tx_abc123',
      created_at: '2024-01-17T09:15:00Z',
      updated_at: '2024-01-17T09:15:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setPaymentMethods(mockPaymentMethods);
      setBankAccounts(mockBankAccounts);
      setTransactions(mockTransactions);
      setLoading(false);
    }, 800);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getPaymentMethodIcon = (type: string) => {
    switch (type) {
      case 'DINHEIRO':
        return <Banknote className="h-5 w-5 text-green-600" />;
      case 'PIX':
        return <Smartphone className="h-5 w-5 text-purple-600" />;
      case 'CARTAO_CREDITO':
      case 'CARTAO_DEBITO':
        return <CreditCard className="h-5 w-5 text-blue-600" />;
      case 'TRANSFERENCIA':
        return <ArrowUpDown className="h-5 w-5 text-indigo-600" />;
      case 'BOLETO':
        return <Building2 className="h-5 w-5 text-orange-600" />;
      default:
        return <DollarSign className="h-5 w-5 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      CONFIRMADO: 'bg-green-100 text-green-800',
      PENDENTE: 'bg-yellow-100 text-yellow-800',
      PROCESSANDO: 'bg-blue-100 text-blue-800',
      REJEITADO: 'bg-red-100 text-red-800',
      CANCELADO: 'bg-gray-100 text-gray-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const getReconciliationBadge = (status: string) => {
    const styles = {
      CONCILIADO: 'bg-green-100 text-green-800',
      PENDENTE: 'bg-yellow-100 text-yellow-800',
      DIVERGENTE: 'bg-red-100 text-red-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const filteredPaymentMethods = paymentMethods.filter(method => {
    const matchesSearch = method.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          method.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = typeFilter === 'ALL' || method.type === typeFilter;
    
    return matchesSearch && matchesType;
  });

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.transaction_number.includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || transaction.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Gestão de Meios de Pagamento</h2>
            <p className="text-gray-600 mt-1">
              Configuração completa de métodos de pagamento, contas bancárias e transações
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Novo</span>
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
          <button
            onClick={() => setActiveTab('methods')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'methods' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <CreditCard className="h-4 w-4" />
              <span>Métodos de Pagamento</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('accounts')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'accounts' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Building2 className="h-4 w-4" />
              <span>Contas Bancárias</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('transactions')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'transactions' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <ArrowUpDown className="h-4 w-4" />
              <span>Transações</span>
            </div>
          </button>
          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              activeTab === 'config' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <Settings className="h-4 w-4" />
              <span>Configurações</span>
            </div>
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {activeTab === 'methods' && (
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Tipos</option>
              <option value="DINHEIRO">Dinheiro</option>
              <option value="PIX">PIX</option>
              <option value="CARTAO_CREDITO">Cartão Crédito</option>
              <option value="CARTAO_DEBITO">Cartão Débito</option>
              <option value="BOLETO">Boleto</option>
              <option value="TRANSFERENCIA">Transferência</option>
            </select>
          )}
          
          {activeTab === 'transactions' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="PENDENTE">Pendente</option>
              <option value="PROCESSANDO">Processando</option>
              <option value="CONFIRMADO">Confirmado</option>
              <option value="REJEITADO">Rejeitado</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          )}
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Métodos Ativos</h3>
            <CreditCard className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{paymentMethods.filter(m => m.active).length}</p>
          <p className="text-sm text-gray-500">de {paymentMethods.length} total</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Contas Bancárias</h3>
            <Building2 className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{bankAccounts.length}</p>
          <p className="text-sm text-gray-500">
            Saldo: {formatCurrency(bankAccounts.reduce((sum, acc) => sum + acc.current_balance, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Transações Hoje</h3>
            <ArrowUpDown className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {transactions.filter(t => t.payment_date === new Date().toISOString().split('T')[0]).length}
          </p>
          <p className="text-sm text-gray-500">Processadas</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Taxa Média</h3>
            <Percent className="h-5 w-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">
            {(paymentMethods.filter(m => m.tax_rate).reduce((sum, m) => sum + (m.tax_rate || 0), 0) / 
              paymentMethods.filter(m => m.tax_rate).length || 0).toFixed(2)}%
          </p>
          <p className="text-sm text-gray-500">Ponderada</p>
        </div>
      </div>

      {/* Content */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        {/* Payment Methods Tab */}
        {activeTab === 'methods' && (
          <>
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Métodos de Pagamento</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredPaymentMethods.map((method) => (
                <div key={method.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {getPaymentMethodIcon(method.type)}
                      <div>
                        <div className="flex items-center space-x-3">
                          <h4 className="font-semibold text-gray-900">{method.name}</h4>
                          <span className="font-mono text-sm text-gray-600">{method.code}</span>
                          {method.is_default && (
                            <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                              Padrão
                            </span>
                          )}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            method.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                          }`}>
                            {method.active ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                        <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
                          <span>Categoria: {method.category}</span>
                          {method.tax_rate && (
                            <span>Taxa: {method.tax_rate}%</span>
                          )}
                          <span>Liquidação: {method.settlement_days} dias</span>
                          {method.installments_limit && (
                            <span>Máx. {method.installments_limit}x</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => {
                          setEditingItem(method);
                          setShowModal(true);
                        }}
                        className="text-blue-600 hover:text-blue-800 p-1 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button className="text-red-600 hover:text-red-800 p-1 transition-colors">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Bank Accounts Tab */}
        {activeTab === 'accounts' && (
          <>
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Contas Bancárias</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {bankAccounts.map((account) => (
                <div key={account.id} className="p-6 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <Building2 className="h-8 w-8 text-blue-600" />
                      <div>
                        <div className="flex items-center space-x-3">
                          <h4 className="font-semibold text-gray-900">{account.bank_name}</h4>
                          <span className="text-sm text-gray-600">
                            Ag: {account.agency} | CC: {account.account_number}
                          </span>
                          {account.is_main && (
                            <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                              Principal
                            </span>
                          )}
                        </div>
                        <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
                          <span>Tipo: {account.account_type}</span>
                          <span>Titular: {account.holder_name}</span>
                          <span>CNPJ: {account.holder_document}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className="text-2xl font-bold text-gray-900">
                        {formatCurrency(account.current_balance)}
                      </p>
                      <p className="text-sm text-gray-600">
                        Inicial: {formatCurrency(account.initial_balance)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <>
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">Transações</h3>
            </div>
            <div className="divide-y divide-gray-200">
              {filteredTransactions.map((transaction) => {
                const paymentMethod = paymentMethods.find(m => m.id === transaction.payment_method_id);
                const bankAccount = bankAccounts.find(a => a.id === transaction.bank_account_id);
                
                return (
                  <div key={transaction.id} className="p-6 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        {paymentMethod && getPaymentMethodIcon(paymentMethod.type)}
                        <div>
                          <div className="flex items-center space-x-3">
                            <span className="font-mono text-sm font-medium text-blue-600">
                              {transaction.transaction_number}
                            </span>
                            <span className="text-sm text-gray-600">
                              {paymentMethod?.name}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusBadge(transaction.status)}`}>
                              {transaction.status}
                            </span>
                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getReconciliationBadge(transaction.reconciliation_status)}`}>
                              {transaction.reconciliation_status}
                            </span>
                          </div>
                          <div className="flex items-center space-x-6 mt-2 text-sm text-gray-600">
                            <span>Tipo: {transaction.transaction_type}</span>
                            <span>Vencimento: {formatDate(transaction.due_date)}</span>
                            {transaction.payment_date && (
                              <span>Pagamento: {formatDate(transaction.payment_date)}</span>
                            )}
                            {bankAccount && (
                              <span>Conta: {bankAccount.bank_name}</span>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">
                          {formatCurrency(transaction.net_amount)}
                        </p>
                        {transaction.tax_amount && transaction.tax_amount > 0 && (
                          <p className="text-sm text-red-600">
                            Taxa: {formatCurrency(transaction.tax_amount)}
                          </p>
                        )}
                        {transaction.installments && transaction.installments > 1 && (
                          <p className="text-xs text-gray-500">
                            Parcela {transaction.installment_number}/{transaction.installments}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        )}

        {/* Configuration Tab */}
        {activeTab === 'config' && (
          <div className="p-6">
            <div className="text-center py-12">
              <Settings className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">Configurações de Gateway</h3>
              <p className="text-gray-600 mb-6">
                Configure integrações com gateways de pagamento e automações
              </p>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors">
                Configurar Integrações
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
