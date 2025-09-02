import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Trash2, Send, FileText, Copy } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import QuoteForm from './QuoteForm';

interface Quote {
  id: string;
  quote_number: string;
  customer_id?: string;
  patient_name: string;
  patient_document: string;
  patient_phone?: string;
  patient_email?: string;
  total_amount: number;
  discount_amount: number;
  net_amount: number;
  payment_terms: string;
  installments_count: number;
  validity_date: string;
  status: 'RASCUNHO' | 'ENVIADO' | 'APROVADO' | 'REJEITADO' | 'EXPIRADO' | 'CONVERTIDO';
  observations?: string;
  created_at: string;
  quote_items?: any[];
}

export default function QuoteManager() {
  const [quotes, setQuotes] = useState<Quote[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingQuote, setEditingQuote] = useState<Quote | null>(null);

  useEffect(() => {
    loadQuotes();
  }, []);

  const loadQuotes = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getQuotes();
      setQuotes(data);
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (quote: Quote) => {
    setEditingQuote(quote);
    setShowModal(true);
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este orçamento?')) {
      try {
        await FinancialService.deleteQuote(id);
        await loadQuotes();
      } catch (error) {
        console.error('Erro ao excluir orçamento:', error);
      }
    }
  };

  const handleDuplicate = async (quote: Quote) => {
    try {
      const duplicatedQuote = {
        ...quote,
        quote_number: `${quote.quote_number}-COPIA`,
        status: 'RASCUNHO' as const,
        validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
      };
      
      await FinancialService.createQuote(duplicatedQuote);
      await loadQuotes();
    } catch (error) {
      console.error('Erro ao duplicar orçamento:', error);
    }
  };

  const handleSendQuote = async (id: string) => {
    try {
      await FinancialService.updateQuote(id, { status: 'ENVIADO' });
      await loadQuotes();
    } catch (error) {
      console.error('Erro ao enviar orçamento:', error);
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
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'APROVADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'REJEITADO':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'EXPIRADO':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'CONVERTIDO':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const filteredQuotes = quotes.filter(quote => {
    const matchesSearch = (quote.patient_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (quote.quote_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (quote.patient_document || '').includes(searchTerm);
    
    const matchesStatus = statusFilter === 'ALL' || quote.status === statusFilter;
    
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
            <h2 className="text-3xl font-bold text-gray-900">Gestão de Orçamentos</h2>
            <p className="text-gray-600">Criação, edição e acompanhamento de orçamentos</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Orçamento</span>
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por paciente, número ou documento..."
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
              <option value="RASCUNHO">Rascunho</option>
              <option value="ENVIADO">Enviado</option>
              <option value="APROVADO">Aprovado</option>
              <option value="REJEITADO">Rejeitado</option>
              <option value="EXPIRADO">Expirado</option>
              <option value="CONVERTIDO">Convertido</option>
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Orçamentos</h3>
          <p className="text-2xl font-bold text-gray-900">{quotes.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Aguardando Resposta</h3>
          <p className="text-2xl font-bold text-blue-600">
            {quotes.filter(q => q.status === 'ENVIADO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Aprovados</h3>
          <p className="text-2xl font-bold text-green-600">
            {quotes.filter(q => q.status === 'APROVADO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Total</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(quotes.reduce((acc, q) => acc + q.net_amount, 0))}
          </p>
        </div>
      </div>

      {/* Lista de orçamentos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Lista de Orçamentos</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredQuotes.map((quote) => (
            <div key={quote.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="font-mono text-sm font-medium text-blue-600">
                      {quote.quote_number}
                    </span>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(quote.status)}`}>
                      {quote.status}
                    </span>
                  </div>
                  
                  <h4 className="font-semibold text-gray-900 mb-1">{quote.patient_name}</h4>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-2">
                    <span>Documento: {quote.patient_document}</span>
                    <span>Valor: <strong>{formatCurrency(quote.net_amount)}</strong></span>
                    <span>Validade: {formatDate(quote.validity_date)}</span>
                    <span>Parcelas: {quote.installments_count}x</span>
                  </div>
                  
                  {quote.observations && (
                    <p className="text-sm text-gray-600">{quote.observations}</p>
                  )}
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button 
                    onClick={() => {/* Ver detalhes */}}
                    className="text-blue-600 hover:text-blue-800 p-2"
                    title="Ver Detalhes"
                  >
                    <Eye className="h-5 w-5" />
                  </button>
                  
                  <button 
                    onClick={() => handleEdit(quote)}
                    className="text-green-600 hover:text-green-800 p-2"
                    title="Editar"
                  >
                    <Edit className="h-5 w-5" />
                  </button>
                  
                  <button 
                    onClick={() => handleDuplicate(quote)}
                    className="text-purple-600 hover:text-purple-800 p-2"
                    title="Duplicar"
                  >
                    <Copy className="h-5 w-5" />
                  </button>
                  
                  {quote.status === 'RASCUNHO' && (
                    <button 
                      onClick={() => handleSendQuote(quote.id)}
                      className="text-blue-600 hover:text-blue-800 p-2"
                      title="Enviar Orçamento"
                    >
                      <Send className="h-5 w-5" />
                    </button>
                  )}
                  
                  <button 
                    onClick={() => handleDelete(quote.id)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Excluir"
                  >
                    <Trash2 className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de formulário */}
      <QuoteForm
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingQuote(null);
        }}
        onSave={async () => {
          await loadQuotes();
          setShowModal(false);
          setEditingQuote(null);
        }}
        editingQuote={editingQuote}
      />

      {filteredQuotes.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum orçamento encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Orçamento" para criar o primeiro orçamento'
            }
          </p>
        </div>
      )}
    </div>
  );
}