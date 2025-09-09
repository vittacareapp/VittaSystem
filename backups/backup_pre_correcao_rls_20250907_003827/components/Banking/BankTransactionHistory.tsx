import React, { useState, useEffect } from 'react';
import { X, Download, Filter, TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface BankTransactionHistoryProps {
  isOpen: boolean;
  onClose: () => void;
  account: any;
}

interface BankTransaction {
  id: string;
  transaction_type: 'CREDIT' | 'DEBIT' | 'TRANSFER_IN' | 'TRANSFER_OUT';
  amount: number;
  description: string;
  transaction_date: string;
  balance_after: number;
  category?: string;
  reference_number?: string;
}

export default function BankTransactionHistory({ isOpen, onClose, account }: BankTransactionHistoryProps) {
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('30days');
  const [typeFilter, setTypeFilter] = useState('ALL');

  useEffect(() => {
    if (isOpen && account) {
      loadTransactions();
    }
  }, [isOpen, account, dateFilter, typeFilter]);

  const loadTransactions = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getBankTransactions(account.id, {
        dateFilter,
        typeFilter: typeFilter === 'ALL' ? undefined : typeFilter
      });
      setTransactions(data);
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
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

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'CREDIT':
      case 'TRANSFER_IN':
        return <ArrowUpRight className="h-5 w-5 text-green-600" />;
      case 'DEBIT':
      case 'TRANSFER_OUT':
        return <ArrowDownRight className="h-5 w-5 text-red-600" />;
      default:
        return <ArrowUpRight className="h-5 w-5 text-gray-600" />;
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'CREDIT':
      case 'TRANSFER_IN':
        return 'text-green-600';
      case 'DEBIT':
      case 'TRANSFER_OUT':
        return 'text-red-600';
      default:
        return 'text-gray-600';
    }
  };

  const getTransactionText = (type: string) => {
    switch (type) {
      case 'CREDIT': return 'Crédito';
      case 'DEBIT': return 'Débito';
      case 'TRANSFER_IN': return 'Transferência Recebida';
      case 'TRANSFER_OUT': return 'Transferência Enviada';
      default: return type;
    }
  };

  const calculatePeriodSummary = () => {
    const credits = transactions
      .filter(t => t.transaction_type === 'CREDIT' || t.transaction_type === 'TRANSFER_IN')
      .reduce((acc, t) => acc + t.amount, 0);
    
    const debits = transactions
      .filter(t => t.transaction_type === 'DEBIT' || t.transaction_type === 'TRANSFER_OUT')
      .reduce((acc, t) => acc + t.amount, 0);

    return { credits, debits, net: credits - debits };
  };

  const summary = calculatePeriodSummary();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Extrato Bancário</h3>
            <p className="text-gray-600">{account?.name} - {account?.bank_name}</p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="p-6 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Período
              </label>
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="7days">Últimos 7 dias</option>
                <option value="30days">Últimos 30 dias</option>
                <option value="90days">Últimos 90 dias</option>
                <option value="year">Este ano</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo
              </label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">Todos</option>
                <option value="CREDIT">Créditos</option>
                <option value="DEBIT">Débitos</option>
                <option value="TRANSFER_IN">Transferências Recebidas</option>
                <option value="TRANSFER_OUT">Transferências Enviadas</option>
              </select>
            </div>
          </div>

          {/* Resumo do período */}
          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center space-x-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Entradas</p>
                  <p className="font-bold text-green-600">{formatCurrency(summary.credits)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center space-x-2">
                <TrendingDown className="h-5 w-5 text-red-600" />
                <div>
                  <p className="text-sm text-gray-600">Saídas</p>
                  <p className="font-bold text-red-600">{formatCurrency(summary.debits)}</p>
                </div>
              </div>
            </div>
            
            <div className="bg-white p-4 rounded-lg border border-gray-200">
              <div className="flex items-center space-x-2">
                <div className={`h-5 w-5 rounded-full ${summary.net >= 0 ? 'bg-green-600' : 'bg-red-600'}`}></div>
                <div>
                  <p className="text-sm text-gray-600">Saldo Líquido</p>
                  <p className={`font-bold ${summary.net >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {formatCurrency(summary.net)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Lista de transações */}
        <div className="overflow-y-auto max-h-96">
          {loading ? (
            <div className="p-8 text-center">
              <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-gray-600">Carregando transações...</p>
            </div>
          ) : transactions.length > 0 ? (
            <div className="divide-y divide-gray-200">
              {transactions.map((transaction) => (
                <div key={transaction.id} className="p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="p-2 rounded-full bg-gray-100">
                        {getTransactionIcon(transaction.transaction_type)}
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">{transaction.description}</p>
                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                          <span>{formatDate(transaction.transaction_date)}</span>
                          <span>{getTransactionText(transaction.transaction_type)}</span>
                          {transaction.category && (
                            <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                              {transaction.category}
                            </span>
                          )}
                          {transaction.reference_number && (
                            <span>Ref: {transaction.reference_number}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="text-right">
                      <p className={`font-bold text-lg ${getTransactionColor(transaction.transaction_type)}`}>
                        {transaction.transaction_type === 'CREDIT' || transaction.transaction_type === 'TRANSFER_IN' ? '+' : '-'}
                        {formatCurrency(transaction.amount)}
                      </p>
                      <p className="text-sm text-gray-500">
                        Saldo: {formatCurrency(transaction.balance_after)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center">
              <div className="bg-gray-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Banknote className="h-8 w-8 text-gray-400" />
              </div>
              <p className="text-gray-500 text-lg">Nenhuma transação encontrada</p>
              <p className="text-gray-400 text-sm mt-2">
                Não há movimentações para o período selecionado
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}