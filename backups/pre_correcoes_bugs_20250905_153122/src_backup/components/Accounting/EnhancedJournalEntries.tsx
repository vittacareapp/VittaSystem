import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Filter, BookOpen, Edit, Trash2, CheckCircle, X, 
  Eye, User, Building2, UserCheck, Calculator, FileText, 
  ChevronRight, ChevronDown, ArrowRightLeft
} from 'lucide-react';
import type { 
  EnhancedJournalEntry, 
  AccountingEntry, 
  AccountSubledger,
  SubledgerReport,
  EnterpriseChartOfAccounts 
} from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface EnhancedJournalEntriesProps {
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
}

export default function EnhancedJournalEntries({ accounts, resultCenters }: EnhancedJournalEntriesProps) {
  const [entries, setEntries] = useState<AccountingEntry[]>([]);
  const [subledgerReports, setSubledgerReports] = useState<SubledgerReport[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [entityTypeFilter, setEntityTypeFilter] = useState('ALL');
  const [resultCenterFilter, setResultCenterFilter] = useState('ALL');
  const [viewMode, setViewMode] = useState<'entries' | 'subledger'>('entries');
  const [showModal, setShowModal] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AccountingEntry | null>(null);
  const [expandedEntries, setExpandedEntries] = useState<Set<string>>(new Set());

  // Mock data expandido para demonstração
  const mockEntries: AccountingEntry[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-001',
      entry_date: '2024-01-15',
      description: 'Recebimento de consulta - João Silva',
      total_debit: 150.00,
      total_credit: 150.00,
      entry_type: 'AUTOMATICO',
      source_type: 'VENDA',
      source_id: 'sale-001',
      status: 'CONFIRMADO',
      observations: 'Consulta ortodôntica - PIX',
      created_by: 'user-1',
      created_at: '2024-01-15T10:30:00Z',
      updated_at: '2024-01-15T10:30:00Z',
      journal_entries: [
        {
          id: 'je-1',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '1',
          chart_account_id: 'chart-1-1-1-001',
          result_center_id: 'rc-ortodontia',
          debit_amount: 150.00,
          credit_amount: 0.00,
          description: 'Recebimento PIX',
          line_number: 1,
          created_at: '2024-01-15T10:30:00Z',
          entity_type: 'PACIENTE',
          entity_id: 'patient-001',
          entity_name: 'João Silva',
          professional_id: 'prof-001',
          speciality: 'odontologia',
          tuss_code: '31102030'
        } as EnhancedJournalEntry,
        {
          id: 'je-2',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '1',
          chart_account_id: 'receita-consultas-odonto',
          result_center_id: 'rc-ortodontia',
          debit_amount: 0.00,
          credit_amount: 150.00,
          description: 'Receita de consulta ortodôntica',
          line_number: 2,
          created_at: '2024-01-15T10:30:00Z',
          entity_type: 'PACIENTE',
          entity_id: 'patient-001',
          entity_name: 'João Silva',
          professional_id: 'prof-001',
          speciality: 'odontologia',
          tuss_code: '31102030'
        } as EnhancedJournalEntry
      ]
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-002',
      entry_date: '2024-01-16',
      description: 'Pagamento de fornecedor - MedSupply Ltda',
      total_debit: 2500.00,
      total_credit: 2500.00,
      entry_type: 'AUTOMATICO',
      source_type: 'CONTA_PAGAR',
      source_id: 'ap-001',
      status: 'CONFIRMADO',
      observations: 'Compra de material odontológico',
      created_by: 'user-1',
      created_at: '2024-01-16T14:20:00Z',
      updated_at: '2024-01-16T14:20:00Z',
      journal_entries: [
        {
          id: 'je-3',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '2',
          chart_account_id: 'chart-1-1-3-002',
          result_center_id: 'rc-ortodontia',
          debit_amount: 2500.00,
          credit_amount: 0.00,
          description: 'Compra de material odontológico',
          line_number: 1,
          created_at: '2024-01-16T14:20:00Z',
          entity_type: 'FORNECEDOR',
          entity_id: 'supplier-001',
          entity_name: 'MedSupply Ltda',
          tuss_code: undefined
        } as EnhancedJournalEntry,
        {
          id: 'je-4',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '2',
          chart_account_id: 'chart-1-1-1-002',
          debit_amount: 0.00,
          credit_amount: 2500.00,
          description: 'Pagamento via transferência bancária',
          line_number: 2,
          created_at: '2024-01-16T14:20:00Z',
          entity_type: 'FORNECEDOR',
          entity_id: 'supplier-001',
          entity_name: 'MedSupply Ltda'
        } as EnhancedJournalEntry
      ]
    },
    {
      id: '3',
      tenant_id: CURRENT_TENANT_ID,
      entry_number: 'LC-2024-003',
      entry_date: '2024-01-17',
      description: 'Procedimento de implante - Maria Santos',
      total_debit: 3500.00,
      total_credit: 3500.00,
      entry_type: 'AUTOMATICO',
      source_type: 'VENDA',
      source_id: 'sale-002',
      status: 'CONFIRMADO',
      observations: 'Implante dentário - parcelado em 6x',
      created_by: 'user-1',
      created_at: '2024-01-17T09:15:00Z',
      updated_at: '2024-01-17T09:15:00Z',
      journal_entries: [
        {
          id: 'je-5',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '3',
          chart_account_id: 'chart-1-1-2-001',
          result_center_id: 'rc-implantodontia',
          debit_amount: 3500.00,
          credit_amount: 0.00,
          description: 'Contas a receber - parcelamento',
          line_number: 1,
          created_at: '2024-01-17T09:15:00Z',
          entity_type: 'PACIENTE',
          entity_id: 'patient-002',
          entity_name: 'Maria Santos',
          professional_id: 'prof-002',
          speciality: 'implantodontia',
          tuss_code: '31601010'
        } as EnhancedJournalEntry,
        {
          id: 'je-6',
          tenant_id: CURRENT_TENANT_ID,
          accounting_entry_id: '3',
          chart_account_id: 'receita-implantes',
          result_center_id: 'rc-implantodontia',
          debit_amount: 0.00,
          credit_amount: 3500.00,
          description: 'Receita de implante dentário',
          line_number: 2,
          created_at: '2024-01-17T09:15:00Z',
          entity_type: 'PACIENTE',
          entity_id: 'patient-002',
          entity_name: 'Maria Santos',
          professional_id: 'prof-002',
          speciality: 'implantodontia',
          tuss_code: '31601010'
        } as EnhancedJournalEntry
      ]
    }
  ];

  // Mock subledger reports
  const mockSubledgerReports: SubledgerReport[] = [
    {
      chart_account_id: 'chart-1-1-2-001',
      chart_account_code: '1.1.2.001',
      chart_account_name: 'Clientes Particulares',
      entity_type: 'PACIENTE',
      entity_id: 'patient-001',
      entity_name: 'João Silva',
      entity_document: '123.456.789-00',
      opening_balance: 0,
      total_debits: 150.00,
      total_credits: 150.00,
      closing_balance: 0,
      last_movement_date: '2024-01-15',
      movements: [
        {
          date: '2024-01-15',
          entry_number: 'LC-2024-001',
          description: 'Recebimento de consulta',
          debit_amount: 150.00,
          credit_amount: 0,
          balance: 150.00,
          result_center_name: 'Ortodontia'
        },
        {
          date: '2024-01-15',
          entry_number: 'LC-2024-001',
          description: 'Pagamento PIX',
          debit_amount: 0,
          credit_amount: 150.00,
          balance: 0,
          result_center_name: 'Ortodontia'
        }
      ]
    },
    {
      chart_account_id: 'chart-1-1-2-001',
      chart_account_code: '1.1.2.001',
      chart_account_name: 'Clientes Particulares',
      entity_type: 'PACIENTE',
      entity_id: 'patient-002',
      entity_name: 'Maria Santos',
      entity_document: '987.654.321-00',
      opening_balance: 0,
      total_debits: 3500.00,
      total_credits: 0,
      closing_balance: 3500.00,
      last_movement_date: '2024-01-17',
      movements: [
        {
          date: '2024-01-17',
          entry_number: 'LC-2024-003',
          description: 'Procedimento de implante',
          debit_amount: 3500.00,
          credit_amount: 0,
          balance: 3500.00,
          result_center_name: 'Implantodontia'
        }
      ]
    },
    {
      chart_account_id: 'chart-1-1-3-002',
      chart_account_code: '1.1.3.002',
      chart_account_name: 'Material Odontológico',
      entity_type: 'FORNECEDOR',
      entity_id: 'supplier-001',
      entity_name: 'MedSupply Ltda',
      entity_document: '12.345.678/0001-90',
      opening_balance: 0,
      total_debits: 2500.00,
      total_credits: 0,
      closing_balance: 2500.00,
      last_movement_date: '2024-01-16',
      movements: [
        {
          date: '2024-01-16',
          entry_number: 'LC-2024-002',
          description: 'Compra de material odontológico',
          debit_amount: 2500.00,
          credit_amount: 0,
          balance: 2500.00,
          result_center_name: 'Ortodontia'
        }
      ]
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setEntries(mockEntries);
      setSubledgerReports(mockSubledgerReports);
      setLoading(false);
    }, 800);
  }, []);

  const toggleEntry = (entryId: string) => {
    const newExpanded = new Set(expandedEntries);
    if (newExpanded.has(entryId)) {
      newExpanded.delete(entryId);
    } else {
      newExpanded.add(entryId);
    }
    setExpandedEntries(newExpanded);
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

  const getEntityIcon = (entityType: string) => {
    switch (entityType) {
      case 'PACIENTE':
        return <User className="h-4 w-4 text-blue-600" />;
      case 'FORNECEDOR':
        return <Building2 className="h-4 w-4 text-purple-600" />;
      case 'CLIENTE':
        return <UserCheck className="h-4 w-4 text-green-600" />;
      case 'PROFISSIONAL':
        return <UserCheck className="h-4 w-4 text-orange-600" />;
      default:
        return <Calculator className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      CONFIRMADO: 'bg-green-100 text-green-800',
      RASCUNHO: 'bg-yellow-100 text-yellow-800',
      CANCELADO: 'bg-red-100 text-red-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const filteredEntries = entries.filter(entry => {
    const matchesSearch = entry.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          entry.entry_number.includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || entry.status === statusFilter;
    
    // Filter by entity type in journal entries
    const matchesEntityType = entityTypeFilter === 'ALL' || 
      entry.journal_entries?.some(je => (je as EnhancedJournalEntry).entity_type === entityTypeFilter);
    
    // Filter by result center
    const matchesResultCenter = resultCenterFilter === 'ALL' ||
      entry.journal_entries?.some(je => (je as EnhancedJournalEntry).result_center_id === resultCenterFilter);
    
    return matchesSearch && matchesStatus && matchesEntityType && matchesResultCenter;
  });

  const filteredSubledgerReports = subledgerReports.filter(report => {
    const matchesSearch = report.entity_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          report.entity_document.includes(searchTerm);
    const matchesEntityType = entityTypeFilter === 'ALL' || report.entity_type === entityTypeFilter;
    
    return matchesSearch && matchesEntityType;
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
            <h2 className="text-3xl font-bold text-gray-900">Lançamentos Contábeis Enterprise</h2>
            <p className="text-gray-600 mt-1">
              Gestão completa com subcontas por paciente, fornecedor e centro de resultado
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Novo Lançamento</span>
            </button>
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1 mb-6">
          <button
            onClick={() => setViewMode('entries')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'entries' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <FileText className="h-4 w-4" />
              <span>Lançamentos</span>
            </div>
          </button>
          <button
            onClick={() => setViewMode('subledger')}
            className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
              viewMode === 'subledger' 
                ? 'bg-white text-gray-900 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <div className="flex items-center space-x-2">
              <BookOpen className="h-4 w-4" />
              <span>Razão Auxiliar</span>
            </div>
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={viewMode === 'entries' ? "Buscar por descrição ou número..." : "Buscar por nome ou documento..."}
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {viewMode === 'entries' && (
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="CONFIRMADO">Confirmado</option>
              <option value="RASCUNHO">Rascunho</option>
              <option value="CANCELADO">Cancelado</option>
            </select>
          )}
          
          <select
            value={entityTypeFilter}
            onChange={(e) => setEntityTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Entidades</option>
            <option value="PACIENTE">Pacientes</option>
            <option value="FORNECEDOR">Fornecedores</option>
            <option value="CLIENTE">Clientes</option>
            <option value="PROFISSIONAL">Profissionais</option>
          </select>
          
          {viewMode === 'entries' && (
            <select
              value={resultCenterFilter}
              onChange={(e) => setResultCenterFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Centros</option>
              {resultCenters.map(rc => (
                <option key={rc.id} value={rc.id}>{rc.name}</option>
              ))}
            </select>
          )}
        </div>
      </div>

      {/* Content */}
      {viewMode === 'entries' ? (
        /* Journal Entries View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Lançamentos Contábeis</h3>
              <span className="text-sm text-gray-500">
                {filteredEntries.length} de {entries.length} lançamentos
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredEntries.map((entry) => (
              <div key={entry.id}>
                <div 
                  className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                  onClick={() => toggleEntry(entry.id)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        {expandedEntries.has(entry.id) ? (
                          <ChevronDown className="h-4 w-4 text-gray-400" />
                        ) : (
                          <ChevronRight className="h-4 w-4 text-gray-400" />
                        )}
                        <span className="font-mono text-sm font-medium text-blue-600">
                          {entry.entry_number}
                        </span>
                      </div>
                      
                      <div>
                        <p className="font-medium text-gray-900">{entry.description}</p>
                        <p className="text-sm text-gray-500">{formatDate(entry.entry_date)}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <p className="font-semibold text-gray-900">{formatCurrency(entry.total_debit)}</p>
                        <p className="text-sm text-gray-500">{entry.entry_type}</p>
                      </div>
                      
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(entry.status)}`}>
                        {entry.status}
                      </span>
                    </div>
                  </div>
                  
                  {entry.observations && (
                    <p className="mt-2 text-sm text-gray-600">{entry.observations}</p>
                  )}
                </div>
                
                {expandedEntries.has(entry.id) && entry.journal_entries && (
                  <div className="bg-gray-50 border-t border-gray-200">
                    <div className="p-6">
                      <h4 className="font-medium text-gray-900 mb-4">Partidas do Lançamento</h4>
                      <div className="space-y-3">
                        {entry.journal_entries.map((je, index) => {
                          const enhancedJE = je as EnhancedJournalEntry;
                          const account = accounts.find(a => a.id === je.chart_account_id);
                          const resultCenter = resultCenters.find(rc => rc.id === enhancedJE.result_center_id);
                          
                          return (
                            <div key={je.id} className="bg-white rounded-lg p-4 border border-gray-200">
                              <div className="flex items-center justify-between mb-2">
                                <div className="flex items-center space-x-3">
                                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                    {je.line_number}
                                  </span>
                                  {account && (
                                    <span className="font-mono text-sm text-gray-700">
                                      {account.code} - {account.name}
                                    </span>
                                  )}
                                </div>
                                
                                <div className="flex items-center space-x-4">
                                  {je.debit_amount > 0 && (
                                    <span className="text-sm font-semibold text-green-600">
                                      D: {formatCurrency(je.debit_amount)}
                                    </span>
                                  )}
                                  {je.credit_amount > 0 && (
                                    <span className="text-sm font-semibold text-red-600">
                                      C: {formatCurrency(je.credit_amount)}
                                    </span>
                                  )}
                                </div>
                              </div>
                              
                              <p className="text-sm text-gray-700 mb-3">{je.description}</p>
                              
                              <div className="flex items-center space-x-6 text-xs text-gray-500">
                                {enhancedJE.entity_type && enhancedJE.entity_name && (
                                  <div className="flex items-center space-x-1">
                                    {getEntityIcon(enhancedJE.entity_type)}
                                    <span>{enhancedJE.entity_type}: {enhancedJE.entity_name}</span>
                                  </div>
                                )}
                                
                                {resultCenter && (
                                  <div className="flex items-center space-x-1">
                                    <Calculator className="h-3 w-3 text-purple-600" />
                                    <span>Centro: {resultCenter.name}</span>
                                  </div>
                                )}
                                
                                {enhancedJE.tuss_code && (
                                  <div className="flex items-center space-x-1">
                                    <FileText className="h-3 w-3 text-orange-600" />
                                    <span>TUSS: {enhancedJE.tuss_code}</span>
                                  </div>
                                )}
                                
                                {enhancedJE.speciality && (
                                  <div className="flex items-center space-x-1">
                                    <Building2 className="h-3 w-3 text-indigo-600" />
                                    <span>Especialidade: {enhancedJE.speciality}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Subledger View */
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-gray-900">Razão Auxiliar por Entidade</h3>
              <span className="text-sm text-gray-500">
                {filteredSubledgerReports.length} registros
              </span>
            </div>
          </div>
          
          <div className="divide-y divide-gray-200">
            {filteredSubledgerReports.map((report, index) => (
              <div key={index} className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-4">
                    {getEntityIcon(report.entity_type)}
                    <div>
                      <h4 className="font-semibold text-gray-900">{report.entity_name}</h4>
                      <p className="text-sm text-gray-600">{report.entity_document}</p>
                      <p className="text-xs text-gray-500">
                        {report.chart_account_code} - {report.chart_account_name}
                      </p>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-lg font-bold text-gray-900">
                      {formatCurrency(report.closing_balance)}
                    </p>
                    <p className="text-sm text-gray-500">Saldo Atual</p>
                  </div>
                </div>
                
                {/* Balance Summary */}
                <div className="grid grid-cols-3 gap-4 mb-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Saldo Inicial</p>
                    <p className="font-semibold text-gray-900">{formatCurrency(report.opening_balance)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Débitos</p>
                    <p className="font-semibold text-green-600">{formatCurrency(report.total_debits)}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-sm text-gray-600">Créditos</p>
                    <p className="font-semibold text-red-600">{formatCurrency(report.total_credits)}</p>
                  </div>
                </div>
                
                {/* Movements */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3">Movimentações</h5>
                  <div className="space-y-2">
                    {report.movements.map((movement, idx) => (
                      <div key={idx} className="flex items-center justify-between py-2 px-3 bg-white border border-gray-200 rounded-md">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <span className="text-sm text-gray-600">{formatDate(movement.date)}</span>
                            <span className="font-mono text-sm text-blue-600">{movement.entry_number}</span>
                            <span className="text-sm text-gray-900">{movement.description}</span>
                          </div>
                          {movement.result_center_name && (
                            <p className="text-xs text-gray-500 mt-1">
                              Centro: {movement.result_center_name}
                            </p>
                          )}
                        </div>
                        
                        <div className="flex items-center space-x-4 text-sm">
                          {movement.debit_amount > 0 && (
                            <span className="text-green-600 font-medium">
                              D: {formatCurrency(movement.debit_amount)}
                            </span>
                          )}
                          {movement.credit_amount > 0 && (
                            <span className="text-red-600 font-medium">
                              C: {formatCurrency(movement.credit_amount)}
                            </span>
                          )}
                          <span className="text-gray-900 font-medium min-w-[100px] text-right">
                            {formatCurrency(movement.balance)}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
