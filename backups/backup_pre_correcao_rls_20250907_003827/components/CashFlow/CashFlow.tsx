import React, { useState, useEffect } from 'react';
import { Banknote, TrendingUp, TrendingDown, Plus, ArrowUpRight, ArrowDownRight } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { BankAccount } from '../../types/financial';

export default function CashFlow() {
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);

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

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const totalBalance = bankAccounts.reduce((acc, account) => acc + account.current_balance, 0);

  // Movimentações simuladas para demonstração
  const mockTransactions = [
    {
      id: '1',
      type: 'ENTRADA',
      description: 'Recebimento - Maria Santos',
      amount: 350.00,
      date: '2024-01-25',
      bank: 'Banco Bradesco',
      method: 'PIX'
    },
    {
      id: '2',
      type: 'SAIDA',
      description: 'Pagamento - MedSupply Ltda',
      amount: 1500.00,
      date: '2024-01-24',
      bank: 'Banco Itaú',
      method: 'TRANSFERENCIA'
    },
    {
      id: '3',
      type: 'ENTRADA',
      description: 'Convênio Unimed - Janeiro',
      amount: 5200.00,
      date: '2024-01-23',
      bank: 'Banco Bradesco',
      method: 'TED'
    },
    {
      id: '4',
      type: 'SAIDA',
      description: 'Pagamento de Salários',
      amount: 8500.00,
      date: '2024-01-22',
      bank: 'Banco Bradesco',
      method: 'TRANSFERENCIA'
    },
    {
      id: '5',
      type: 'ENTRADA',
      description: 'Consultas Particulares',
      amount: 1200.00,
      date: '2024-01-21',
      bank: 'Banco Itaú',
      method: 'CARTAO'
    },
    {
      id: '6',
      type: 'SAIDA',
      description: 'Pagamento - João Silva (Consultoria)',
      amount: 3000.00,
      date: '2024-01-20',
      bank: 'Banco Bradesco',
      method: 'PIX'
    },
    {
      id: '7',
      type: 'ENTRADA',
      description: 'Recebimento - Exames Pedro Oliveira',
      amount: 280.00,
      date: '2024-01-19',
      bank: 'Banco Itaú',
      method: 'CARTAO_DEBITO'
    },
    {
      id: '8',
      type: 'SAIDA',
      description: 'Pagamento - Farmácia Central (Parcial)',
      amount: 4250.00,
      date: '2024-01-18',
      bank: 'Banco Bradesco',
      method: 'TRANSFERENCIA'
    }
  ];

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
            <h2 className="text-3xl font-bold text-gray-900">Fluxo de Caixa</h2>
            <p className="text-gray-600">Controle de entradas e saídas financeiras</p>
          </div>
          <div className="flex space-x-3">
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Plus className="h-5 w-5" />
              <span>Nova Entrada</span>
            </button>
            <button className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Plus className="h-5 w-5" />
              <span>Nova Saída</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo de saldos */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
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

        <div className="bg-gradient-to-r from-green-500 to-green-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium opacity-90 mb-1">Entradas do Mês</h3>
              <p className="text-3xl font-bold">
                {formatCurrency(
                  mockTransactions
                    .filter(t => t.type === 'ENTRADA')
                    .reduce((acc, t) => acc + t.amount, 0)
                )}
              </p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <TrendingUp className="h-8 w-8" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-r from-red-500 to-red-600 p-6 rounded-xl text-white">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-medium opacity-90 mb-1">Saídas do Mês</h3>
              <p className="text-3xl font-bold">
                {formatCurrency(
                  mockTransactions
                    .filter(t => t.type === 'SAIDA')
                    .reduce((acc, t) => acc + t.amount, 0)
                )}
              </p>
            </div>
            <div className="bg-white bg-opacity-20 p-3 rounded-lg">
              <TrendingDown className="h-8 w-8" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Contas bancárias */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Contas Bancárias</h3>
          <div className="space-y-4">
            {bankAccounts.map((account) => (
              <div key={account.id} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div>
                  <p className="font-medium text-gray-900">{account.name}</p>
                  <p className="text-sm text-gray-600">
                    {account.bank_name} - {account.account_type}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg text-gray-900">
                    {formatCurrency(account.current_balance)}
                  </p>
                  <p className="text-xs text-gray-500">Saldo atual</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Movimentações recentes */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Movimentações Recentes</h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Ver todas
            </button>
          </div>
          
          <div className="space-y-3">
            {mockTransactions.map((transaction) => (
              <div key={transaction.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex items-center space-x-4">
                  <div className={`p-2 rounded-full ${
                    transaction.type === 'ENTRADA' 
                      ? 'bg-green-100 text-green-600' 
                      : 'bg-red-100 text-red-600'
                  }`}>
                    {transaction.type === 'ENTRADA' ? (
                      <ArrowUpRight className="h-5 w-5" />
                    ) : (
                      <ArrowDownRight className="h-5 w-5" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{transaction.description}</p>
                    <p className="text-sm text-gray-600">
                      {transaction.bank} • {transaction.method} • {new Date(transaction.date).toLocaleDateString('pt-BR')}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`font-bold ${
                    transaction.type === 'ENTRADA' ? 'text-green-600' : 'text-red-600'
                  }`}>
                    {transaction.type === 'ENTRADA' ? '+' : '-'} {formatCurrency(transaction.amount)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}