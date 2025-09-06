import React, { useState, useEffect } from 'react';
import { ShoppingBag, DollarSign, Calendar, Receipt, TrendingUp } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface PatientSalesProps {
  patientId: string;
}

export default function PatientSales({ patientId }: PatientSalesProps) {
  const [sales, setSales] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalSales, setTotalSales] = useState(0);

  useEffect(() => {
    loadSales();
  }, [patientId]);

  const loadSales = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatientSales(patientId);
      setSales(data);
      setTotalSales(data.reduce((acc: number, sale: any) => acc + sale.net_amount, 0));
    } catch (error) {
      console.error('Erro ao carregar vendas:', error);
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
      case 'CONFIRMADO':
        return 'bg-green-100 text-green-800';
      case 'PENDENTE':
        return 'bg-yellow-100 text-yellow-800';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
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
      {/* Resumo de Vendas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Vendas</h3>
          <p className="text-2xl font-bold text-gray-900">{sales.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Faturamento Total</h3>
          <p className="text-2xl font-bold text-green-600">{formatCurrency(totalSales)}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Ticket Médio</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(sales.length > 0 ? totalSales / sales.length : 0)}
          </p>
        </div>
      </div>

      {/* Lista de Vendas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Histórico de Vendas</h3>
        
        <div className="space-y-4">
          {sales.map((sale) => (
            <div key={sale.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <ShoppingBag className="h-5 w-5 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{sale.sale_number}</h4>
                    <div className="text-sm text-gray-600 space-y-1">
                      <p>Data: {formatDate(sale.sale_date)}</p>
                      <p>Pagamento: {sale.payment_method?.replace('_', ' ')}</p>
                      <p>Parcelas: {sale.installments_count}x</p>
                    </div>
                  </div>
                </div>
                
                <div className="text-right">
                  <p className="font-bold text-gray-900">{formatCurrency(sale.net_amount)}</p>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(sale.status)}`}>
                    {sale.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {sales.length === 0 && (
          <div className="text-center py-12">
            <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg">Nenhuma venda registrada</p>
            <p className="text-gray-400 text-sm mt-2">
              As vendas aparecerão aqui quando forem realizadas
            </p>
          </div>
        )}
      </div>
    </div>
  );
}