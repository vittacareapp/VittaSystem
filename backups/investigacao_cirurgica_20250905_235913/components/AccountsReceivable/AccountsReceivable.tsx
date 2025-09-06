import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, CreditCard, FileText } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import PaymentForm from './PaymentForm';
import ReceiptGenerator from '../Reports/ReceiptGenerator';
import InvoiceRequestForm from '../Reports/InvoiceRequestForm';
import type { AccountReceivable } from '../../types/financial';

export default function AccountsReceivable() {
  const [accounts, setAccounts] = useState<AccountReceivable[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [showReceiptGenerator, setShowReceiptGenerator] = useState(false);
  const [showInvoiceForm, setShowInvoiceForm] = useState(false);
  const [selectedAccount, setSelectedAccount] = useState<AccountReceivable | null>(null);
  const [lastPayment, setLastPayment] = useState<any>(null);

  useEffect(() => {
    loadAccounts();
  }, []);

  const loadAccounts = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getAccountsReceivable();
      setAccounts(data);
    } catch (error) {
      console.error('Erro ao carregar contas a receber:', error);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'PENDENTE':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'PARCIAL':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'RECEBIDO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'VENCIDO':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'CANCELADO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'PENDENTE': return 'Pendente';
      case 'PARCIAL': return 'Parcial';
      case 'RECEBIDO': return 'Recebido';
      case 'VENCIDO': return 'Vencido';
      case 'CANCELADO': return 'Cancelado';
      default: return status;
    }
  };

  const handleReceivePayment = (account: AccountReceivable) => {
    setSelectedAccount(account);
    setShowPaymentForm(true);
  };

  const handlePaymentSaved = async (paymentData: any) => {
    setLastPayment(paymentData);
    setShowPaymentForm(false);
    await loadAccounts();
    setShowReceiptGenerator(true);
  };

  const handleGenerateReceipt = (account: AccountReceivable) => {
    setSelectedAccount(account);
    // Simular último pagamento para demonstração
    setLastPayment({
      id: 'payment-' + Date.now(),
      payment_amount: account.received_amount,
      payment_date: new Date().toISOString().split('T')[0],
      payment_method: 'PIX',
      net_amount: account.received_amount,
      observations: 'Pagamento registrado via sistema'
    });
    setShowReceiptGenerator(true);
  };

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = (account.description || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (account.document_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ((account.customer && account.customer.name) || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || account.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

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
            <h2 className="text-3xl font-bold text-gray-900">Contas a Receber</h2>
            <p className="text-gray-600">Gestão de recebimentos e faturamento</p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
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
              placeholder="Buscar por descrição, documento ou cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="PENDENTE">Pendente</option>
              <option value="PARCIAL">Parcial</option>
              <option value="RECEBIDO">Recebido</option>
              <option value="VENCIDO">Vencido</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
            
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

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total a Receber</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(accounts.reduce((acc, account) => acc + account.remaining_amount, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Já Recebido</h3>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(accounts.reduce((acc, account) => acc + account.received_amount, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Atraso</h3>
          <p className="text-2xl font-bold text-red-600">
            {formatCurrency(
              accounts
                .filter(account => new Date(account.due_date) < new Date() && account.status !== 'RECEBIDO')
                .reduce((acc, account) => acc + account.remaining_amount, 0)
            )}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Contas</h3>
          <p className="text-2xl font-bold text-gray-900">
            {filteredAccounts.length}
          </p>
        </div>
      </div>

      {/* Tabela */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Documento</th>
                <th className="text-left p-4 font-semibold text-gray-900">Cliente</th>
                <th className="text-left p-4 font-semibold text-gray-900">Descrição</th>
                <th className="text-left p-4 font-semibold text-gray-900">Valor Total</th>
                <th className="text-left p-4 font-semibold text-gray-900">Recebido</th>
                <th className="text-left p-4 font-semibold text-gray-900">Restante</th>
                <th className="text-left p-4 font-semibold text-gray-900">Vencimento</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredAccounts.map((account) => (
                <tr key={account.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <span className="font-medium text-gray-900">{account.document_number}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">{account.customer?.name}</span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">{account.description}</span>
                    {account.cost_center && (
                      <p className="text-sm text-gray-500">{account.cost_center.name}</p>
                    )}
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900">
                      {formatCurrency(account.total_amount)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-green-600">
                      {formatCurrency(account.received_amount)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-blue-600">
                      {formatCurrency(account.remaining_amount)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`text-sm ${
                      new Date(account.due_date) < new Date() && account.status !== 'RECEBIDO'
                        ? 'text-red-600 font-semibold'
                        : 'text-gray-600'
                    }`}>
                      {formatDate(account.due_date)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(account.status)}`}>
                      {getStatusText(account.status)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button className="text-blue-600 hover:text-blue-800 p-1">
                        <Eye className="h-4 w-4" />
                      </button>
                      <button className="text-green-600 hover:text-green-800 p-1">
                        <Edit className="h-4 w-4" />
                      </button>
                      {account.status !== 'RECEBIDO' && (
                        <button 
                          onClick={() => handleReceivePayment(account)}
                          className="text-purple-600 hover:text-purple-800 p-1"
                          title="Receber Pagamento"
                        >
                          <CreditCard className="h-4 w-4" />
                        </button>
                      )}
                      {account.received_amount > 0 && (
                        <button 
                          onClick={() => handleGenerateReceipt(account)}
                          className="text-orange-600 hover:text-orange-800 p-1"
                          title="Gerar Recibo"
                        >
                          <FileText className="h-4 w-4" />
                        </button>
                      )}
                      <button className="text-red-600 hover:text-red-800 p-1">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredAccounts.length === 0 && (
        <div className="text-center py-12">
          <p className="text-gray-500 text-lg">Nenhuma conta a receber encontrada</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL' 
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Nova Conta" para adicionar uma conta a receber'
            }
          </p>
        </div>
      )}

      {/* Modal de pagamento */}
      {showPaymentForm && selectedAccount && (
        <PaymentForm
          isOpen={showPaymentForm}
          onClose={() => {
            setShowPaymentForm(false);
            setSelectedAccount(null);
          }}
          onSave={handlePaymentSaved}
          account={selectedAccount}
        />
      )}

      {/* Modal de recibo */}
      {showReceiptGenerator && selectedAccount && lastPayment && (
        <ReceiptGenerator
          isOpen={showReceiptGenerator}
          onClose={() => {
            setShowReceiptGenerator(false);
            setSelectedAccount(null);
            setLastPayment(null);
          }}
          payment={lastPayment}
          account={selectedAccount}
        />
      )}

      {/* Modal de solicitação de NF */}
      {showInvoiceForm && selectedAccount && lastPayment && (
        <InvoiceRequestForm
          isOpen={showInvoiceForm}
          onClose={() => {
            setShowInvoiceForm(false);
            setSelectedAccount(null);
            setLastPayment(null);
          }}
          onSave={() => {
            setShowInvoiceForm(false);
            setSelectedAccount(null);
            setLastPayment(null);
          }}
          payment={lastPayment}
          account={selectedAccount}
        />
      )}
    </div>
  );
}