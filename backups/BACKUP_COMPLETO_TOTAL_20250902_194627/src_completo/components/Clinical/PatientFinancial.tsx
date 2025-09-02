import React, { useState, useEffect } from 'react';
import { DollarSign, Receipt, CreditCard, TrendingUp, Calendar, AlertTriangle } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface PatientFinancialProps {
  patientId: string;
}

export default function PatientFinancial({ patientId }: PatientFinancialProps) {
  const [financialData, setFinancialData] = useState({
    totalReceivable: 0,
    totalReceived: 0,
    totalPending: 0,
    totalOverdue: 0,
    accountsReceivable: [],
    payments: [],
    invoices: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadFinancialData();
  }, [patientId]);

  const loadFinancialData = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatientFinancialData(patientId);
      setFinancialData(data);
    } catch (error) {
      console.error('Erro ao carregar dados financeiros:', error);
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

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Resumo Financeiro */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total a Receber</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(financialData.totalReceivable)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Recebido</h3>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(financialData.totalReceived)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Pendente</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {formatCurrency(financialData.totalPending)}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Atraso</h3>
          <p className="text-2xl font-bold text-red-600">
            {formatCurrency(financialData.totalOverdue)}
          </p>
        </div>
      </div>

      {/* Contas a Receber */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Contas a Receber</h3>
        
        <div className="space-y-3">
          {financialData.accountsReceivable.length > 0 ? (
            financialData.accountsReceivable.map((account: any) => (
              <div key={account.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">{account.description}</h4>
                    <p className="text-sm text-gray-600">
                      Documento: {account.document_number} • Vencimento: {formatDate(account.due_date)}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-gray-900">{formatCurrency(account.total_amount)}</p>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      account.status === 'RECEBIDO' ? 'bg-green-100 text-green-800' :
                      account.status === 'VENCIDO' ? 'bg-red-100 text-red-800' :
                      'bg-yellow-100 text-yellow-800'
                    }`}>
                      {account.status}
                    </span>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <Receipt className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Nenhuma conta a receber</p>
            </div>
          )}
        </div>
      </div>

      {/* Histórico de Pagamentos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico de Pagamentos</h3>
        
        <div className="space-y-3">
          {financialData.payments.length > 0 ? (
            financialData.payments.map((payment: any) => (
              <div key={payment.id} className="border border-gray-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">
                      Pagamento - {payment.description}
                    </h4>
                    <p className="text-sm text-gray-600">
                      Data: {formatDate(payment.payment_date)} • Método: {payment.payment_method}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">{formatCurrency(payment.amount)}</p>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-8">
              <CreditCard className="h-12 w-12 text-gray-300 mx-auto mb-3" />
              <p className="text-gray-500">Nenhum pagamento registrado</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}