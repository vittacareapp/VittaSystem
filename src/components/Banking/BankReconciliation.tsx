import React, { useState, useEffect } from 'react';
import { Tab } from '@headlessui/react';
import { 
  Upload, 
  Search, 
  Filter, 
  Download, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  TrendingDown,
  Clock,
  DollarSign,
  FileText,
  Eye,
  ThumbsUp,
  ThumbsDown,
  Shuffle,
  RefreshCw
} from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { ofxParserService } from '@/services/OFXParserServiceOptimized';
import { CURRENT_TENANT_ID } from '@/lib/supabase';
import { useLogger } from '@/lib/logger';

interface BankAccount {
  id: string;
  account_name: string;
  bank_name: string;
  account_number: string;
  current_balance: number;
  last_statement_date?: string;
  last_reconciled_date?: string;
}

interface BankTransaction {
  id: string;
  transaction_date: string;
  description: string;
  amount: number;
  transaction_type: 'debit' | 'credit';
  reconciliation_status: 'pending' | 'suggested' | 'matched' | 'manual' | 'ignored';
  match_confidence_score?: number;
  match_method?: string;
  matched_entity_type?: string;
  matched_entity_id?: string;
}

interface MatchingSuggestion {
  id: string;
  bank_transaction_id: string;
  suggested_entity_type: string;
  suggested_entity_id: string;
  confidence_score: number;
  match_criteria: any;
  status: 'pending' | 'accepted' | 'rejected';
  entity_details?: {
    description: string;
    amount: number;
    due_date: string;
    customer_name?: string;
    supplier_name?: string;
  };
}

interface ImportSummary {
  total_imports: number;
  pending_reconciliation: number;
  matched_transactions: number;
  pending_amount: number;
}

export default function BankReconciliation() {
  const { user } = useAuth();
  const logger = useLogger('BankReconciliation');
  
  const [activeTab, setActiveTab] = useState(0); // 0: Dashboard, 1: Upload, 2: Transactions, 3: Suggestions
  const [bankAccounts, setBankAccounts] = useState<BankAccount[]>([]);
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [transactions, setTransactions] = useState<BankTransaction[]>([]);
  const [suggestions, setSuggestions] = useState<MatchingSuggestion[]>([]);
  const [importSummary, setImportSummary] = useState<ImportSummary | null>(null);
  
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [uploadProgress, setUploadProgress] = useState(0);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (selectedAccount) {
      loadTransactions();
      loadSuggestions();
    }
  }, [selectedAccount, statusFilter, searchTerm]);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      await Promise.all([
        loadBankAccounts(),
        loadImportSummary()
      ]);
    } catch (error) {
      logger.error('Error loading initial data', error as Error);
    } finally {
      setLoading(false);
    }
  };

  const loadBankAccounts = async () => {
    // Simulação - em produção usar supabase
    const accounts: BankAccount[] = [
      {
        id: '1',
        account_name: 'Conta Corrente Principal',
        bank_name: 'Banco do Brasil',
        account_number: '12345-6',
        current_balance: 15420.50,
        last_statement_date: '2024-01-30',
        last_reconciled_date: '2024-01-25'
      },
      {
        id: '2',
        account_name: 'Conta Poupança',
        bank_name: 'Caixa Econômica',
        account_number: '67890-1',
        current_balance: 8750.00,
        last_statement_date: '2024-01-29',
        last_reconciled_date: '2024-01-20'
      }
    ];
    
    setBankAccounts(accounts);
    if (accounts.length > 0) {
      setSelectedAccount(accounts[0].id);
    }
  };

  const loadImportSummary = async () => {
    // Simulação
    setImportSummary({
      total_imports: 12,
      pending_reconciliation: 45,
      matched_transactions: 28,
      pending_amount: 12450.75
    });
  };

  const loadTransactions = async () => {
    // Simulação de transações
    const mockTransactions: BankTransaction[] = [
      {
        id: '1',
        transaction_date: '2024-01-30',
        description: 'RECEBIMENTO CONSULTA - SILVA',
        amount: 150.00,
        transaction_type: 'credit',
        reconciliation_status: 'suggested',
        match_confidence_score: 0.15,
        match_method: 'fuzzy'
      },
      {
        id: '2',
        transaction_date: '2024-01-29',
        description: 'PAGAMENTO FORNECEDOR DENTAL SUPPLY',
        amount: 850.00,
        transaction_type: 'debit',
        reconciliation_status: 'matched',
        match_confidence_score: 0.05,
        match_method: 'fuzzy',
        matched_entity_type: 'account_payable'
      },
      {
        id: '3',
        transaction_date: '2024-01-28',
        description: 'TED RECEBIDA PACIENTE SANTOS',
        amount: 300.00,
        transaction_type: 'credit',
        reconciliation_status: 'pending'
      }
    ];

    let filtered = mockTransactions;

    if (statusFilter !== 'all') {
      filtered = filtered.filter(t => t.reconciliation_status === statusFilter);
    }

    if (searchTerm) {
      filtered = filtered.filter(t => 
        t.description.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setTransactions(filtered);
  };

  const loadSuggestions = async () => {
    // Simulação de sugestões
    const mockSuggestions: MatchingSuggestion[] = [
      {
        id: '1',
        bank_transaction_id: '1',
        suggested_entity_type: 'account_receivable',
        suggested_entity_id: 'ar1',
        confidence_score: 0.15,
        match_criteria: {
          amount_exact: true,
          date_diff: 1,
          description_score: 0.15
        },
        status: 'pending',
        entity_details: {
          description: 'Consulta Ortodontia - João Silva',
          amount: 150.00,
          due_date: '2024-01-30',
          customer_name: 'João Silva'
        }
      }
    ];

    setSuggestions(mockSuggestions);
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!selectedAccount) {
      alert('Selecione uma conta bancária primeiro');
      return;
    }

    try {
      setUploading(true);
      setUploadProgress(0);

      // Simular progresso
      const progressInterval = setInterval(() => {
        setUploadProgress(prev => {
          if (prev >= 90) {
            clearInterval(progressInterval);
            return prev;
          }
          return prev + 10;
        });
      }, 200);

      const buffer = await file.arrayBuffer();
      const service = ofxParserService(CURRENT_TENANT_ID);
      
      const result = await service.parseOFXFile(
        Buffer.from(buffer),
        selectedAccount,
        file.name
      );

      setUploadProgress(100);
      
      if (result.status === 'completed') {
        logger.info('OFX file uploaded successfully', {
          importId: result.importId,
          transactions: result.totalTransactions
        });

        // Recarregar dados
        await loadTransactions();
        await loadSuggestions();
        await loadImportSummary();

        // Ir para aba de transações
        setActiveTab(2);
      } else {
        throw new Error(result.error || 'Upload failed');
      }

    } catch (error) {
      logger.error('Error uploading OFX file', error as Error);
      alert('Erro ao processar arquivo OFX: ' + (error as Error).message);
    } finally {
      setUploading(false);
      setUploadProgress(0);
      // Reset file input
      event.target.value = '';
    }
  };

  const handleAcceptSuggestion = async (suggestionId: string) => {
    try {
      // Implementar aceitação de sugestão
      logger.info('Accepting suggestion', { suggestionId });
      
      // Atualizar localmente
      setSuggestions(prev => 
        prev.map(s => 
          s.id === suggestionId 
            ? { ...s, status: 'accepted' as const }
            : s
        )
      );

      await loadTransactions();
      
    } catch (error) {
      logger.error('Error accepting suggestion', error as Error);
    }
  };

  const handleRejectSuggestion = async (suggestionId: string) => {
    try {
      logger.info('Rejecting suggestion', { suggestionId });
      
      setSuggestions(prev => 
        prev.map(s => 
          s.id === suggestionId 
            ? { ...s, status: 'rejected' as const }
            : s
        )
      );

    } catch (error) {
      logger.error('Error rejecting suggestion', error as Error);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'matched': return 'bg-green-100 text-green-800';
      case 'suggested': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'ignored': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched': return <CheckCircle className="w-4 h-4" />;
      case 'suggested': return <Clock className="w-4 h-4" />;
      case 'pending': return <AlertCircle className="w-4 h-4" />;
      default: return <AlertCircle className="w-4 h-4" />;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <RefreshCw className="w-8 h-8 animate-spin text-blue-600" />
        <span className="ml-2 text-lg">Carregando conciliação bancária...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h1 className="text-2xl font-bold text-gray-900 mb-2">Conciliação Bancária</h1>
        <p className="text-gray-600">Gerencie a conciliação automática de extratos bancários</p>
      </div>

      {/* Account Selector */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-900">Conta Bancária</h2>
          <div className="text-sm text-gray-500">
            {bankAccounts.length} contas configuradas
          </div>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {bankAccounts.map((account) => (
            <div
              key={account.id}
              onClick={() => setSelectedAccount(account.id)}
              className={`p-4 rounded-lg border cursor-pointer transition-all ${
                selectedAccount === account.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="font-medium text-gray-900">{account.account_name}</div>
              <div className="text-sm text-gray-500">{account.bank_name}</div>
              <div className="text-sm text-gray-500">Conta: {account.account_number}</div>
              <div className="mt-2 flex items-center justify-between">
                <span className="text-lg font-semibold text-green-600">
                  R$ {account.current_balance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </span>
                {account.last_reconciled_date && (
                  <span className="text-xs text-gray-400">
                    Última conciliação: {new Date(account.last_reconciled_date).toLocaleDateString('pt-BR')}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Summary Cards */}
      {importSummary && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <FileText className="w-8 h-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Importações</p>
                <p className="text-2xl font-semibold text-gray-900">{importSummary.total_imports}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <Clock className="w-8 h-8 text-yellow-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pendentes</p>
                <p className="text-2xl font-semibold text-gray-900">{importSummary.pending_reconciliation}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <CheckCircle className="w-8 h-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Conciliadas</p>
                <p className="text-2xl font-semibold text-gray-900">{importSummary.matched_transactions}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm p-6">
            <div className="flex items-center">
              <DollarSign className="w-8 h-8 text-red-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Valor Pendente</p>
                <p className="text-2xl font-semibold text-gray-900">
                  R$ {importSummary.pending_amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Tabs */}
      <div className="bg-white rounded-lg shadow-sm">
        <Tab.Group selectedIndex={activeTab} onChange={setActiveTab}>
          <Tab.List className="flex space-x-1 rounded-t-lg bg-gray-100 p-1">
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 ${
                selected
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-500 hover:bg-white/[0.12] hover:text-gray-700'
              }`
            }>
              Dashboard
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 ${
                selected
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-500 hover:bg-white/[0.12] hover:text-gray-700'
              }`
            }>
              Upload OFX
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 ${
                selected
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-500 hover:bg-white/[0.12] hover:text-gray-700'
              }`
            }>
              Transações
            </Tab>
            <Tab className={({ selected }) =>
              `w-full rounded-lg py-2.5 text-sm font-medium leading-5 ${
                selected
                  ? 'bg-white text-blue-700 shadow'
                  : 'text-gray-500 hover:bg-white/[0.12] hover:text-gray-700'
              }`
            }>
              Sugestões ({suggestions.filter(s => s.status === 'pending').length})
            </Tab>
          </Tab.List>

          <Tab.Panels className="p-6">
            {/* Dashboard Tab */}
            <Tab.Panel>
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-900">Resumo da Conciliação</h3>
                
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Status das Transações</h4>
                    <div className="space-y-3">
                      {[
                        { status: 'matched', count: 28, label: 'Conciliadas', color: 'bg-green-500' },
                        { status: 'suggested', count: 12, label: 'Com Sugestões', color: 'bg-blue-500' },
                        { status: 'pending', count: 33, label: 'Pendentes', color: 'bg-yellow-500' },
                        { status: 'ignored', count: 5, label: 'Ignoradas', color: 'bg-gray-500' }
                      ].map((item) => (
                        <div key={item.status} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center">
                            <div className={`w-3 h-3 rounded-full ${item.color} mr-3`} />
                            <span className="text-sm font-medium text-gray-900">{item.label}</span>
                          </div>
                          <span className="text-sm font-semibold text-gray-700">{item.count}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="font-medium text-gray-900">Últimas Importações</h4>
                    <div className="space-y-3">
                      {[
                        { date: '2024-01-30', file: 'extrato_janeiro.ofx', transactions: 45, status: 'completed' },
                        { date: '2024-01-29', file: 'extrato_dezembro.ofx', transactions: 38, status: 'completed' },
                        { date: '2024-01-25', file: 'extrato_novembro.ofx', transactions: 52, status: 'completed' }
                      ].map((import_, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{import_.file}</div>
                            <div className="text-xs text-gray-500">{import_.date} • {import_.transactions} transações</div>
                          </div>
                          <CheckCircle className="w-5 h-5 text-green-500" />
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </Tab.Panel>

            {/* Upload Tab */}
            <Tab.Panel>
              <div className="space-y-6">
                <div className="text-center">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Upload de Extrato OFX</h3>
                  <p className="text-gray-600">Faça upload do arquivo OFX do seu banco para conciliação automática</p>
                </div>

                <div className="max-w-md mx-auto">
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    
                    <div className="space-y-4">
                      <div>
                        <label htmlFor="ofx-upload" className="cursor-pointer">
                          <span className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors">
                            Selecionar Arquivo OFX
                          </span>
                          <input
                            id="ofx-upload"
                            type="file"
                            accept=".ofx,.OFX"
                            onChange={handleFileUpload}
                            disabled={uploading || !selectedAccount}
                            className="hidden"
                          />
                        </label>
                      </div>

                      {!selectedAccount && (
                        <p className="text-sm text-red-600">Selecione uma conta bancária primeiro</p>
                      )}

                      {uploading && (
                        <div className="space-y-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${uploadProgress}%` }}
                            />
                          </div>
                          <p className="text-sm text-gray-600">Processando arquivo... {uploadProgress}%</p>
                        </div>
                      )}

                      <div className="text-xs text-gray-500 space-y-1">
                        <p>Formatos aceitos: .ofx</p>
                        <p>Tamanho máximo: 10MB</p>
                        <p>O arquivo será processado automaticamente com matching inteligente</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </Tab.Panel>

            {/* Transactions Tab */}
            <Tab.Panel>
              <div className="space-y-4">
                {/* Filters */}
                <div className="flex flex-col sm:flex-row gap-4">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Buscar transações..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="pl-10 pr-4 py-2 w-full border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  </div>
                  <div className="sm:w-48">
                    <select
                      value={statusFilter}
                      onChange={(e) => setStatusFilter(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="all">Todos os status</option>
                      <option value="pending">Pendentes</option>
                      <option value="suggested">Com Sugestões</option>
                      <option value="matched">Conciliadas</option>
                      <option value="ignored">Ignoradas</option>
                    </select>
                  </div>
                </div>

                {/* Transactions List */}
                <div className="bg-white border rounded-lg overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Data
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Descrição
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Tipo
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Valor
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Confiança
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(transaction.transaction_date).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="max-w-xs truncate" title={transaction.description}>
                                {transaction.description}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="flex items-center">
                                {transaction.transaction_type === 'credit' ? (
                                  <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                                ) : (
                                  <TrendingDown className="w-4 h-4 text-red-500 mr-2" />
                                )}
                                <span className="text-sm text-gray-900 capitalize">
                                  {transaction.transaction_type === 'credit' ? 'Entrada' : 'Saída'}
                                </span>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                              <span className={
                                transaction.transaction_type === 'credit' 
                                  ? 'text-green-600' 
                                  : 'text-red-600'
                              }>
                                {transaction.transaction_type === 'credit' ? '+' : '-'}R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(transaction.reconciliation_status)}`}>
                                {getStatusIcon(transaction.reconciliation_status)}
                                <span className="ml-1 capitalize">
                                  {transaction.reconciliation_status === 'matched' ? 'Conciliada' :
                                   transaction.reconciliation_status === 'suggested' ? 'Sugestão' :
                                   transaction.reconciliation_status === 'pending' ? 'Pendente' : 'Ignorada'}
                                </span>
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm text-gray-500">
                              {transaction.match_confidence_score !== undefined ? (
                                <span className="text-xs bg-gray-100 px-2 py-1 rounded">
                                  {Math.round((1 - transaction.match_confidence_score) * 100)}%
                                </span>
                              ) : (
                                '-'
                              )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                              <button className="text-blue-600 hover:text-blue-900">
                                <Eye className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {transactions.length === 0 && (
                  <div className="text-center py-8 text-gray-500">
                    <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                    <p>Nenhuma transação encontrada</p>
                    {selectedAccount && (
                      <p className="text-sm mt-2">Faça upload de um arquivo OFX para começar</p>
                    )}
                  </div>
                )}
              </div>
            </Tab.Panel>

            {/* Suggestions Tab */}
            <Tab.Panel>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Sugestões de Conciliação
                  </h3>
                  <span className="text-sm text-gray-500">
                    {suggestions.filter(s => s.status === 'pending').length} pendentes
                  </span>
                </div>

                <div className="space-y-4">
                  {suggestions.filter(s => s.status === 'pending').map((suggestion) => {
                    const transaction = transactions.find(t => t.id === suggestion.bank_transaction_id);
                    if (!transaction) return null;

                    return (
                      <div key={suggestion.id} className="bg-white border rounded-lg p-6">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          {/* Transaction Side */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-900 flex items-center">
                              <FileText className="w-5 h-5 mr-2 text-blue-600" />
                              Transação Bancária
                            </h4>
                            <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                              <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Data:</span>
                                <span className="text-sm font-medium">
                                  {new Date(transaction.transaction_date).toLocaleDateString('pt-BR')}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Descrição:</span>
                                <span className="text-sm font-medium text-right max-w-xs truncate">
                                  {transaction.description}
                                </span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-sm text-gray-500">Valor:</span>
                                <span className={`text-sm font-medium ${
                                  transaction.transaction_type === 'credit' ? 'text-green-600' : 'text-red-600'
                                }`}>
                                  R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Suggestion Side */}
                          <div className="space-y-3">
                            <h4 className="font-medium text-gray-900 flex items-center">
                              <Shuffle className="w-5 h-5 mr-2 text-green-600" />
                              Sugestão de Match
                            </h4>
                            {suggestion.entity_details && (
                              <div className="bg-green-50 p-4 rounded-lg space-y-2">
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-500">Descrição:</span>
                                  <span className="text-sm font-medium text-right max-w-xs truncate">
                                    {suggestion.entity_details.description}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-500">Vencimento:</span>
                                  <span className="text-sm font-medium">
                                    {new Date(suggestion.entity_details.due_date).toLocaleDateString('pt-BR')}
                                  </span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-sm text-gray-500">Valor:</span>
                                  <span className="text-sm font-medium text-green-600">
                                    R$ {suggestion.entity_details.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                  </span>
                                </div>
                                {suggestion.entity_details.customer_name && (
                                  <div className="flex justify-between">
                                    <span className="text-sm text-gray-500">Cliente:</span>
                                    <span className="text-sm font-medium">
                                      {suggestion.entity_details.customer_name}
                                    </span>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* Match Details */}
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Confiança:</span>
                                <span className="font-medium text-blue-600">
                                  {Math.round((1 - suggestion.confidence_score) * 100)}%
                                </span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="text-gray-500">Valor Exato:</span>
                                <span className={`font-medium ${
                                  suggestion.match_criteria.amount_exact ? 'text-green-600' : 'text-yellow-600'
                                }`}>
                                  {suggestion.match_criteria.amount_exact ? 'Sim' : 'Não'}
                                </span>
                              </div>
                              {suggestion.match_criteria.date_diff !== undefined && (
                                <div className="flex items-center justify-between text-sm">
                                  <span className="text-gray-500">Diferença Dias:</span>
                                  <span className="font-medium text-gray-900">
                                    {suggestion.match_criteria.date_diff}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="mt-6 flex items-center justify-end space-x-3 pt-4 border-t">
                          <button
                            onClick={() => handleRejectSuggestion(suggestion.id)}
                            className="inline-flex items-center px-3 py-2 border border-gray-300 shadow-sm text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            <ThumbsDown className="w-4 h-4 mr-2" />
                            Rejeitar
                          </button>
                          <button
                            onClick={() => handleAcceptSuggestion(suggestion.id)}
                            className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                          >
                            <ThumbsUp className="w-4 h-4 mr-2" />
                            Aceitar Match
                          </button>
                        </div>
                      </div>
                    );
                  })}

                  {suggestions.filter(s => s.status === 'pending').length === 0 && (
                    <div className="text-center py-8 text-gray-500">
                      <CheckCircle className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Nenhuma sugestão pendente</p>
                      <p className="text-sm mt-2">Todas as sugestões foram processadas</p>
                    </div>
                  )}
                </div>
              </div>
            </Tab.Panel>
          </Tab.Panels>
        </Tab.Group>
      </div>
    </div>
  );
}
