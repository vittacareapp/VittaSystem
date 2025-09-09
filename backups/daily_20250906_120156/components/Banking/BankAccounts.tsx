import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, Banknote, Building2, CreditCard, TrendingUp, TrendingDown } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import BankAccountForm from './BankAccountForm';
import BankTransactionHistory from './BankTransactionHistory';

interface BankAccount {
  id: string;
  tenant_id: string;
  name: string;
  bank_code: string;
  bank_name: string;
  agency: string;
  agency_digit?: string;
  account_number: string;
  account_digit?: string;
  account_type: 'CORRENTE' | 'POUPANCA' | 'APLICACAO';
  pix_key?: string;
  pix_key_type?: string;
  current_balance: number;
  credit_limit: number;
  is_main: boolean;
  active: boolean;
  manager_name?: string;
  manager_phone?: string;
  created_at: string;
}

export default function BankAccounts() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showTransactionHistory, setShowTransactionHistory] = useState(false);
  const [editingAccount, setEditingAccount] = useState<BankAccount | null>(null);
  const [selectedAccount, setSelectedAccount] = useState<BankAccount | null>(null);

  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getBankAccounts();
      setBankAccounts(data);
    } catch (error) {
      console.error('Erro ao carregar contas bancárias:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (account: BankAccount) => {
    setEditingAccount(account);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir esta conta bancária?')) {
      try {
        await FinancialService.deleteBankAccount(id);
        await loadBankAccounts();
      } catch (error) {
        console.error('Erro ao excluir conta bancária:', error);
      }
    }
  };

  const handleViewTransactions = (account: BankAccount) => {
    setSelectedAccount(account);
    setShowTransactionHistory(true);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatAccountNumber = (agency: string, account: string, digit?: string) => {
    return `${agency} / ${account}${digit ? `-${digit}` : ''}`;
  };

  const getAccountTypeColor = (type: string) => {
    switch (type) {
      case 'CORRENTE':
        return 'bg-blue-100 text-blue-800';
      case 'POUPANCA':
        return 'bg-green-100 text-green-800';
      case 'APLICACAO':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getAccountTypeText = (type: string) => {
    switch (type) {
      case 'CORRENTE': return 'Conta Corrente';
      case 'POUPANCA': return 'Conta Poupança';
      case 'APLICACAO': return 'Conta Aplicação';
      default: return type;
    }
  };

  const getBankIcon = (bankCode: string) => {
    // Retornar ícone baseado no código do banco
    switch (bankCode) {
      case '237': return '🏦'; // Bradesco
      case '341': return '🏛️'; // Itaú
      case '033': return '🏪'; // Santander
      case '001': return '🏢'; // Banco do Brasil
      case '104': return '🏠'; // Caixa
      case '260': return '💜'; // Nubank
      default: return '🏦';
    }
  };

  const totalBalance = bankAccounts.reduce((acc, account) => acc + account.current_balance, 0);
  const totalCreditLimit = bankAccounts.reduce((acc, account) => acc + (account.credit_limit || 0), 0);

  const filteredAccounts = bankAccounts.filter(account =>
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.bank_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.account_number.includes(searchTerm)
  );

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Contas Bancárias</h2>
            <p className="text-gray-600">Gestão de contas bancárias e movimentações financeiras</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Nova Conta</span>
          </button>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por nome, banco ou número da conta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
            
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-5 w-5" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium opacity-90 mb-1">Saldo Total</h3>
              <p className="text-3xl font-bold">{formatCurrency(totalBalance)}</p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <Banknote className="h-8 w-8" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Contas</h3>
          <p className="text-2xl font-bold text-gray-900">{bankAccounts.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Contas Ativas</h3>
          <p className="text-2xl font-bold text-green-600">
            {bankAccounts.filter(a => a.active).length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Limite Total</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(totalCreditLimit)}
          </p>
        </div>
      </div>

      {/* Lista de contas bancárias */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Contas Bancárias</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredAccounts.map((account) => (
            <div key={account.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="text-3xl">{getBankIcon(account.bank_code)}</div>
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-1">
                      <h4 className="font-semibold text-gray-900">{account.name}</h4>
                      {account.is_main && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">
                          Principal
                        </span>
                      )}
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getAccountTypeColor(account.account_type)}`}>
                        {getAccountTypeText(account.account_type)}
                      </span>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">{account.bank_name}</p>
                    
                    <div className="flex items-center space-x-6 text-sm text-gray-600">
                      <span>Agência: {account.agency}{account.agency_digit ? `-${account.agency_digit}` : ''}</span>
                      <span>Conta: {account.account_number}{account.account_digit ? `-${account.account_digit}` : ''}</span>
                      {account.pix_key && (
                        <span>PIX: {account.pix_key_type}</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6">
                  <div className="text-right">
                    <p className="text-2xl font-bold text-gray-900">
                      {formatCurrency(account.current_balance)}
                    </p>
                    {account.credit_limit > 0 && (
                      <p className="text-sm text-gray-500">
                        Limite: {formatCurrency(account.credit_limit)}
                      </p>
                    )}
                  </div>
                  
                  <div className="flex space-x-2">
                    <button 
                      onClick={() => handleViewTransactions(account)}
                      className="text-blue-600 hover:text-blue-800 p-2"
                      title="Ver Extrato"
                    >
                      <Eye className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => handleEdit(account)}
                      className="text-green-600 hover:text-green-800 p-2"
                      title="Editar"
                    >
                      <Edit className="h-5 w-5" />
                    </button>
                    <button 
                      onClick={() => handleDelete(account.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                      title="Excluir"
                    >
                      <Trash2 className="h-5 w-5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {filteredAccounts.length === 0 && !loading && (
        <div className="text-center py-12">
          <Banknote className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhuma conta bancária encontrada</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm 
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Nova Conta" para adicionar a primeira conta bancária'
            }
          </p>
        </div>
      )}

      {/* Modal de cadastro/edição */}
      <BankAccountForm
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingAccount(null);
        }}
        onSave={async () => {
          await loadBankAccounts();
          setShowModal(false);
          setEditingAccount(null);
        }}
        editingAccount={editingAccount}
      />

      {/* Modal de histórico de transações */}
      <BankTransactionHistory
        isOpen={showTransactionHistory}
        onClose={() => {
          setShowTransactionHistory(false);
          setSelectedAccount(null);
        }}
        account={selectedAccount}
      />
    </div>
  );
}