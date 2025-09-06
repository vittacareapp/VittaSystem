import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, BookOpen, Edit, Trash2, CheckCircle, X } from 'lucide-react';
import type { AccountingEntry, JournalEntry } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function AccountingEntries() {
  const [entries, setEntries] = useState<AccountingEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AccountingEntry | null>(null);

  // Mock data para lançamentos contábeis
  const mockEntries: AccountingEntry[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-001',
      entry_date: '2024-01-15',
      description: 'Pagamento de fornecedor - MedSupply Ltda',
      total_debit: 15000.00,
      total_credit: 15000.00,
      entry_type: 'AUTOMATICO',
      source_type: 'CONTA_PAGAR',
      source_id: 'ap-001',
      status: 'CONFIRMADO',
      observations: 'Lançamento gerado automaticamente pelo pagamento',
      created_by: 'user-1',
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-01-15T10:30:00Z',
      journal_entries: [
        {
          id: 'je-1',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '1',
          chart_account_id: 'acc-fornecedores',
          cost_center_id: 'cc-consultorio',
          debit_amount: 15000.00,
          credit_amount: 0,
          description: 'Baixa de conta a pagar - MedSupply',
          line_number: 1,
          created_at: '2024-01-15T10:30:00Z'
        },
        {
          id: 'je-2',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '1',
          chart_account_id: 'acc-banco-bradesco',
          cost_center_id: 'cc-consultorio',
          debit_amount: 0,
          credit_amount: 15000.00,
          description: 'Saída de caixa - Banco Bradesco',
          line_number: 2,
          created_at: '2024-01-15T10:30:00Z'
        }
      ]
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-002',
      entry_date: '2024-01-20',
      description: 'Recebimento de cliente - Maria Santos',
      total_debit: 350.00,
      total_credit: 350.00,
      entry_type: 'AUTOMATICO',
      source_type: 'CONTA_RECEBER',
      source_id: 'ar-001',
      status: 'CONFIRMADO',
      observations: 'Recebimento de consulta médica',
      created_by: 'user-1',
      created_at: '2024-01-20T14:15:00Z',
      updated_at: '2024-01-20T14:15:00Z',
      journal_entries: [
        {
          id: 'je-3',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '2',
          chart_account_id: 'acc-banco-bradesco',
          cost_center_id: 'cc-consultorio',
          debit_amount: 350.00,
          credit_amount: 0,
          description: 'Entrada de caixa - Banco Bradesco',
          line_number: 1,
          created_at: '2024-01-20T14:15:00Z'
        },
        {
          id: 'je-4',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '2',
          chart_account_id: 'acc-clientes',
          cost_center_id: 'cc-consultorio',
          debit_amount: 0,
          credit_amount: 350.00,
          description: 'Baixa de conta a receber - Maria Santos',
          line_number: 2,
          created_at: '2024-01-20T14:15:00Z'
        }
      ]
    },
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-003',
      entry_date: '2024-01-25',
      description: 'Lançamento de ajuste - Depreciação equipamentos',
      total_debit: 2500.00,
      total_credit: 2500.00,
      entry_type: 'MANUAL',
      status: 'RASCUNHO',
      observations: 'Depreciação mensal dos equipamentos médicos',
      created_by: 'user-1',
      created_at: '2024-01-25T16:45:00Z',
      updated_at: '2024-01-25T16:45:00Z',
      journal_entries: [
        {
          id: 'je-5',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '3',
          chart_account_id: 'acc-depreciacao-equipamentos',
          cost_center_id: 'cc-consultorio',
          debit_amount: 2500.00,
          credit_amount: 0,
          description: 'Despesa de depreciação - Equipamentos',
          line_number: 1,
          created_at: '2024-01-25T16:45:00Z'
        },
        {
          id: 'je-6',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '3',
          chart_account_id: 'acc-depreciacao-acumulada',
          cost_center_id: 'cc-consultorio',
          debit_amount: 0,
          credit_amount: 2500.00,
          description: 'Depreciação acumulada - Equipamentos',
          line_number: 2,
          created_at: '2024-01-25T16:45:00Z'
        }
      ]
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setEntries(mockEntries);
      setLoading(false);
    }, 500);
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'CONFIRMADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getEntryTypeColor = (type: string) => {
    switch (type) {
      case 'MANUAL':
        return 'bg-blue-100 text-blue-800';
      case 'AUTOMATICO':
        return 'bg-green-100 text-green-800';
      case 'AJUSTE':
        return 'bg-purple-100 text-purple-800';
      case 'ENCERRAMENTO':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const confirmEntry = (entryId: string) => {
    setEntries(prev => prev.map(entry => 
      entry.id === entryId 
        ? { ...entry, status: 'CONFIRMADO' as const }
        : entry
    ));
  };

  const cancelEntry = (entryId: string) => {
    if (window.confirm('Tem certeza que deseja cancelar este lançamento?')) {
      setEntries(prev => prev.map(entry => 
        entry.id === entryId 
          ? { ...entry, status: 'CANCELADO' as const }
          : entry
      ));
    }
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         entry.entry_number.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || entry.status === statusFilter;
    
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
            <h2 className="text-3xl font-bold text-gray-900">Lançamentos Contábeis</h2>
            <p className="text-gray-600">Registro de partidas dobradas e movimentações contábeis</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Lançamento</span>
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por descrição ou número..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todos os Status</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="CONFIRMADO">Confirmado</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
          
          <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Filter className="h-5 w-5" />
            <span>Filtrar</span>
          </button>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Lançamentos</h3>
          <p className="text-2xl font-bold text-gray-900">{filteredEntries.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Confirmados</h3>
          <p className="text-2xl font-bold text-green-600">
            {filteredEntries.filter(e => e.status === 'CONFIRMADO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Rascunhos</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {filteredEntries.filter(e => e.status === 'RASCUNHO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total Movimentado</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(filteredEntries.reduce((acc, e) => acc + e.total_debit, 0))}
          </p>
        </div>
      </div>

      {/* Lista de lançamentos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Histórico de Lançamentos</h3>
          </div>
        </div>
        
        <div className="divide-y divide-gray-200">
          {filteredEntries.map((entry) => (
            <div key={entry.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <span className="font-mono text-sm font-medium text-blue-600">
                      {entry.entry_number}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEntryTypeColor(entry.entry_type)}`}>
                      {entry.entry_type}
                    </span>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(entry.status)}`}>
                      {entry.status}
                    </span>
                  </div>
                  
                  <h4 className="font-semibold text-gray-900 mb-1">{entry.description}</h4>
                  
                  <div className="flex items-center space-x-6 text-sm text-gray-600 mb-3">
                    <span>Data: {formatDate(entry.entry_date)}</span>
                    <span>Débito: <strong className="text-red-600">{formatCurrency(entry.total_debit)}</strong></span>
                    <span>Crédito: <strong className="text-blue-600">{formatCurrency(entry.total_credit)}</strong></span>
                  </div>
                  
                  {entry.observations && (
                    <p className="text-sm text-gray-600 mb-3">{entry.observations}</p>
                  )}
                  
                  {/* Partidas */}
                  {entry.journal_entries && entry.journal_entries.length > 0 && (
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="font-medium text-gray-900 mb-2">Partidas:</h5>
                      <div className="space-y-2">
                        {entry.journal_entries.map((je) => (
                          <div key={je.id} className="flex items-center justify-between text-sm">
                            <span className="text-gray-700">{je.description}</span>
                            <div className="flex space-x-4">
                              {je.debit_amount > 0 && (
                                <span className="text-red-600 font-medium">
                                  D: {formatCurrency(je.debit_amount)}
                                </span>
                              )}
                              {je.credit_amount > 0 && (
                                <span className="text-blue-600 font-medium">
                                  C: {formatCurrency(je.credit_amount)}
                                </span>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <div className="flex items-center space-x-2 ml-4">
                  {entry.status === 'RASCUNHO' && (
                    <>
                      <button 
                        onClick={() => confirmEntry(entry.id)}
                        className="text-green-600 hover:text-green-800 p-2"
                        title="Confirmar Lançamento"
                      >
                        <CheckCircle className="h-5 w-5" />
                      </button>
                      <button 
                        onClick={() => {/* Editar */}}
                        className="text-blue-600 hover:text-blue-800 p-2"
                        title="Editar"
                      >
                        <Edit className="h-5 w-5" />
                      </button>
                    </>
                  )}
                  
                  {entry.status !== 'CANCELADO' && (
                    <button 
                      onClick={() => cancelEntry(entry.id)}
                      className="text-red-600 hover:text-red-800 p-2"
                      title="Cancelar Lançamento"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {filteredEntries.length === 0 && (
        <div className="text-center py-12">
          <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum lançamento encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL' 
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Lançamento" para criar o primeiro lançamento'
            }
          </p>
        </div>
      )}
    </div>
  );
}