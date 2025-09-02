import React, { useState, useEffect } from 'react';
import { Plus, Receipt, Eye, Edit, Send, CheckCircle, X, FileText } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface PatientQuotesProps {
  patientId: string;
}

export default function PatientQuotes({ patientId }: PatientQuotesProps) {
  const [quotes, setQuotes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadQuotes();
  }, [patientId]);

  const loadQuotes = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatientQuotes(patientId);
      setQuotes(data);
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error);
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
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800';
      case 'APROVADO':
        return 'bg-green-100 text-green-800';
      case 'REJEITADO':
        return 'bg-red-100 text-red-800';
      case 'EXPIRADO':
        return 'bg-orange-100 text-orange-800';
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
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Orçamentos</h3>
        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
          <Plus className="h-5 w-5" />
          <span>Novo Orçamento</span>
        </button>
      </div>

      <div className="space-y-4">
        {quotes.map((quote) => (
          <div key={quote.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center space-x-3 mb-2">
                  <span className="font-mono text-sm font-medium text-blue-600">
                    {quote.quote_number}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(quote.status)}`}>
                    {quote.status}
                  </span>
                </div>
                
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Valor: <strong>{formatCurrency(quote.net_amount)}</strong></p>
                  <p>Validade: {formatDate(quote.validity_date)}</p>
                  <p>Parcelas: {quote.installments_count}x</p>
                </div>
              </div>
              
              <div className="flex space-x-2">
                <button className="text-blue-600 hover:text-blue-800 p-1">
                  <Eye className="h-4 w-4" />
                </button>
                {quote.status === 'RASCUNHO' && (
                  <button className="text-green-600 hover:text-green-800 p-1">
                    <Edit className="h-4 w-4" />
                  </button>
                )}
                {quote.status === 'APROVADO' && (
                  <button className="text-purple-600 hover:text-purple-800 p-1">
                    <FileText className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {quotes.length === 0 && (
        <div className="text-center py-12">
          <Receipt className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum orçamento encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            Clique em "Novo Orçamento" para criar o primeiro orçamento
          </p>
        </div>
      )}
    </div>
  );
}