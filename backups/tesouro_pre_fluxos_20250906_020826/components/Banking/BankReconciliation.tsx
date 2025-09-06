import React, { useState, useEffect } from 'react';
import { Upload, Download, CheckCircle, AlertCircle, Clock, FileText, TrendingUp } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import OFXParserService from '../../services/OFXParserService';
import { BankTransaction, BankReconciliationSuggestion, ReconciliationDashboard } from '../../types/banking';

/**
 * Sprint 3: Conciliação Bancária - Layout Executivo
 * Usa bank_accounts existentes + novas funcionalidades OFX
 * Preserva estilo enterprise do sistema
 */
const BankReconciliation: React.FC = () => {
  const { profile } = useAuth();
  const [selectedBankAccount, setSelectedBankAccount] = useState<string>('');
  const [bankAccounts, setBankAccounts] = useState<any[]>([]);
  const [unreconciledTransactions, setUnreconciledTransactions] = useState<BankTransaction[]>([]);
  const [reconciliationStats, setReconciliationStats] = useState<ReconciliationDashboard | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<string>('');

  /**
   * Sprint 9: Handler upload OFX (interface implementada)
   */
  const handleOFXUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !profile?.tenant_id || !selectedBankAccount) {
      setUploadError('Selecione um arquivo OFX e uma conta bancária');
      return;
    }

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');

    try {
      const ofxService = new OFXParserService(profile.tenant_id);
      const result = await ofxService.parseOFXFile(file, selectedBankAccount);
      
      if (result.success) {
        setUploadSuccess(`Arquivo processado: ${result.transactionsCount} transações encontradas`);
        await loadUnreconciledTransactions();
        await loadReconciliationStats();
      } else {
        setUploadError(result.error || 'Erro ao processar arquivo OFX');
      }
    } catch (error) {
      setUploadError('Erro inesperado ao processar arquivo');
      console.error('Erro OFX upload:', error);
    } finally {
      setIsUploading(false);
      // Reset input
      event.target.value = '';
    }
  };

  useEffect(() => {
    if (profile?.tenant_id) {
      loadBankAccounts();
      loadReconciliationStats();
    }
  }, [profile]);

  useEffect(() => {
    if (selectedBankAccount) {
      loadUnreconciledTransactions();
    }
  }, [selectedBankAccount]);

  /**
   * Carrega contas bancárias existentes (preserva dados)
   */
  const loadBankAccounts = async () => {
    try {
      const { data, error } = await supabase
        .from('bank_accounts')
        .select('*')
        .eq('tenant_id', profile?.tenant_id)
        .eq('active', true)
        .order('name');

      if (error) throw error;
      setBankAccounts(data || []);
      
      if (data && data.length > 0 && !selectedBankAccount) {
        setSelectedBankAccount(data[0].id);
      }
    } catch (error) {
      console.error('Erro ao carregar contas bancárias:', error);
    }
  };

  /**
   * Carrega estatísticas de conciliação
   */
  const loadReconciliationStats = async () => {
    // Implementar busca de estatísticas usando tabelas novas
    // TODO: Implementar dashboard de estatísticas
  };

  /**
   * Carrega transações não conciliadas
   */
  const loadUnreconciledTransactions = async () => {
    if (!profile?.tenant_id) return;
    
    try {
      const ofxService = new OFXParserService(profile.tenant_id);
      const transactions = await ofxService.getUnreconciledTransactions(selectedBankAccount);
      setUnreconciledTransactions(transactions);
    } catch (error) {
      console.error('Erro ao carregar transações não conciliadas:', error);
    }
  };

  /**
   * Handle upload de arquivo OFX
   */
  const handleOFXUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !selectedBankAccount || !profile?.tenant_id) return;

    setIsUploading(true);
    setUploadError('');
    setUploadSuccess('');

    try {
      const buffer = await file.arrayBuffer();
      const ofxService = new OFXParserService(profile.tenant_id);
      
      const importId = await ofxService.parseOFXFile(Buffer.from(buffer), selectedBankAccount);
      
      setUploadSuccess(`Arquivo processado com sucesso! Import ID: ${importId}`);

        // Recarregar dados
      setTimeout(() => {
        loadUnreconciledTransactions();
        loadReconciliationStats();
      }, 2000);

    } catch (error) {
      setUploadError((error as Error).message);
    } finally {
      setIsUploading(false);
      event.target.value = ''; // Reset input
    }
  };

  /**
   * Aceita sugestão de matching
   */
  const handleAcceptSuggestion = async (suggestionId: string) => {
    if (!profile?.tenant_id || !profile?.id) return;
    
    try {
      const ofxService = new OFXParserService(profile.tenant_id);
      const success = await ofxService.acceptMatchingSuggestion(suggestionId, profile.id);
      
      if (success) {
        loadUnreconciledTransactions();
        setUploadSuccess('Conciliação aceita com sucesso!');
      }
    } catch (error) {
      setUploadError('Erro ao aceitar sugestão de conciliação');
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header Executivo */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Conciliação Bancária</h1>
            <p className="text-gray-600 mt-2">
              Automatização de conciliação com matching inteligente
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Conta Selecionada</p>
              <select 
                value={selectedBankAccount}
                onChange={(e) => setSelectedBankAccount(e.target.value)}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value="">Selecione uma conta</option>
                {bankAccounts.map(account => (
                  <option key={account.id} value={account.id}>
                    {account.name} - {account.bank_name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Cards de Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
              <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Importações</p>
              <p className="text-2xl font-semibold text-gray-900">
                {reconciliationStats?.total_imports || 0}
              </p>
              </div>
            </div>
          </div>

        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
            <div className="flex-shrink-0">
              <Clock className="h-8 w-8 text-yellow-600" />
            </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Pendentes</p>
              <p className="text-2xl font-semibold text-gray-900">
                {reconciliationStats?.pending_reconciliation || unreconciledTransactions.length}
              </p>
              </div>
            </div>
          </div>

        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Conciliadas</p>
              <p className="text-2xl font-semibold text-gray-900">
                {reconciliationStats?.auto_matched || 0}
              </p>
              </div>
            </div>
          </div>

        <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
            <div className="flex-shrink-0">
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
              <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Taxa Conciliação</p>
                <p className="text-2xl font-semibold text-gray-900">
                {reconciliationStats?.reconciliation_rate || 0}%
                </p>
            </div>
          </div>
        </div>
      </div>

      {/* Upload OFX */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Importar Extrato Bancário</h2>
          <p className="text-sm text-gray-600 mt-1">
            Formato OFX suportado - Banco do Brasil, Itaú, Bradesco, CEF
          </p>
                  </div>

        <div className="p-6">
          <div className="flex items-center justify-center w-full">
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-8 h-8 mb-2 text-gray-500" />
                <p className="mb-2 text-sm text-gray-500">
                  <span className="font-semibold">Clique para upload</span> ou arraste arquivo OFX
                </p>
                <p className="text-xs text-gray-500">OFX, CSV (MAX. 10MB)</p>
              </div>
                          <input
                            type="file"
                            className="hidden"
                accept=".ofx,.csv"
                onChange={handleOFXUpload}
                disabled={!selectedBankAccount || isUploading}
                          />
                        </label>
                      </div>

          {isUploading && (
            <div className="mt-4 flex items-center text-blue-600">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600 mr-2"></div>
              Processando arquivo OFX...
            </div>
          )}
          
          {uploadError && (
            <div className="mt-4 flex items-center text-red-600">
              <AlertCircle className="h-4 w-4 mr-2" />
              {uploadError}
                        </div>
                      )}

          {uploadSuccess && (
            <div className="mt-4 flex items-center text-green-600">
              <CheckCircle className="h-4 w-4 mr-2" />
              {uploadSuccess}
                      </div>
          )}
                </div>
              </div>

      {/* Transações Não Conciliadas */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Transações Pendentes</h2>
              <p className="text-sm text-gray-600 mt-1">
                Aguardando conciliação manual ou validação
              </p>
                    </div>
            <button 
              onClick={loadUnreconciledTransactions}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Atualizar
            </button>
                  </div>
                </div>

                  <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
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
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Valor
                          </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Sugestão
                          </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
              {unreconciledTransactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {new Date(transaction.transaction_date).toLocaleDateString('pt-BR')}
                            </td>
                            <td className="px-6 py-4 text-sm text-gray-900">
                              <div className="max-w-xs truncate" title={transaction.description}>
                                {transaction.description}
                              </div>
                    {transaction.memo && (
                      <div className="text-xs text-gray-500 mt-1">{transaction.memo}</div>
                    )}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                                transaction.transaction_type === 'credit' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-red-100 text-red-800'
                    }`}>
                      {transaction.transaction_type === 'credit' ? 'Crédito' : 'Débito'}
                              </span>
                            </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                    R$ {transaction.amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {transaction.suggestions && transaction.suggestions.length > 0 ? (
                      <div className="space-y-1">
                        {transaction.suggestions.slice(0, 2).map((suggestion) => (
                          <div 
                            key={suggestion.id}
                            className="flex items-center justify-between p-2 bg-blue-50 rounded-md"
                          >
                            <div className="flex-1">
                              <span className="text-xs font-medium text-blue-900">
                                {suggestion.suggested_entity_type === 'account_receivable' ? 'Conta a Receber' : 'Conta a Pagar'}
                              </span>
                              <div className="text-xs text-blue-700">
                                Score: {suggestion.confidence_score}%
                              </div>
                            </div>
                            <button
                              onClick={() => handleAcceptSuggestion(suggestion.id)}
                              className="ml-2 px-2 py-1 bg-blue-600 text-white text-xs rounded hover:bg-blue-700"
                            >
                              Aceitar
                            </button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <span className="text-gray-400 text-xs">Nenhuma sugestão</span>
                              )}
                            </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-2">
                      Conciliar Manual
                    </button>
                    <button className="text-gray-400 hover:text-gray-600">
                      Ignorar
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
          
          {unreconciledTransactions.length === 0 && (
            <div className="text-center py-12">
              <CheckCircle className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Todas as transações conciliadas</h3>
              <p className="mt-1 text-sm text-gray-500">
                Nenhuma transação pendente de conciliação para esta conta.
              </p>
                                </div>
                              )}
                            </div>
      </div>
    </div>
  );
};

export default BankReconciliation;
