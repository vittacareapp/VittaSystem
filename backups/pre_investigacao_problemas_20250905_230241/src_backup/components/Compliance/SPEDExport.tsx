import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, AlertCircle, Calendar, Shield, BarChart3 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import SPEDECDService from '../../services/SPEDECDService';

interface SPEDExport {
  id: string;
  reference_year: number;
  reference_month: number;
  status: 'pending' | 'generating' | 'completed' | 'error';
  file_name?: string;
  total_entries: number;
  total_accounts: number;
  generated_at?: string;
  error_message?: string;
}

/**
 * Sprint 5: SPED Export - Layout Executivo
 * Exportação SPED ECD automática conforme Receita Federal
 * Usa chart_of_accounts + accounting_entries existentes
 */
const SPEDExport: React.FC = () => {
  const { profile } = useAuth();
  const [spedExports, setSPEDExports] = useState<SPEDExport[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Formulário de geração
  const [exportForm, setExportForm] = useState({
    year: new Date().getFullYear(),
    month: new Date().getMonth() + 1
  });

  useEffect(() => {
    if (profile?.tenant_id) {
      loadSPEDExports();
    }
  }, [profile]);

  /**
   * Carrega exportações SPED ECD existentes
   */
  const loadSPEDExports = async () => {
    if (!profile?.tenant_id) return;

    setIsLoading(true);
    try {
      const spedService = new SPEDECDService(profile.tenant_id);
      const exports = await spedService.getSPEDExports();
      setSPEDExports(exports);
    } catch (error) {
      console.error('Erro ao carregar exportações SPED:', error);
      setError('Erro ao carregar exportações');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Gera nova exportação SPED ECD
   */
  const handleGenerateSPED = async () => {
    if (!profile?.tenant_id) return;

    setIsGenerating(true);
    setError('');
    setSuccess('');

    try {
      const spedService = new SPEDECDService(profile.tenant_id);
      
      // Validar balancete antes da exportação
      const validation = await spedService.validateAccountingBalance(exportForm.year, exportForm.month);
      
      if (!validation.valid) {
        setError(`Validação falhou: ${validation.errors.join(', ')}`);
        return;
      }

      if (validation.warnings.length > 0) {
        console.warn('Avisos na validação:', validation.warnings);
      }

      // Gerar SPED ECD
      const exportId = await spedService.generateSPEDECD(exportForm.year, exportForm.month);
      
      setSuccess(`SPED ECD gerado com sucesso! ID: ${exportId}`);
      await loadSPEDExports();

    } catch (error) {
      setError((error as Error).message);
    } finally {
      setIsGenerating(false);
    }
  };

  /**
   * Download do arquivo SPED ECD
   */
  const handleDownload = async (exportId: string) => {
    if (!profile?.tenant_id) return;

    try {
      const spedService = new SPEDECDService(profile.tenant_id);
      const result = await spedService.downloadSPEDFile(exportId);

      if (result.success && result.content && result.fileName) {
        // Criar download do arquivo
        const blob = new Blob([result.content], { type: 'text/plain' });
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = result.fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        
        setSuccess('Arquivo baixado com sucesso!');
      } else {
        setError(result.error || 'Erro ao baixar arquivo');
      }
    } catch (error) {
      setError('Erro no download do arquivo');
    }
  };

  const formatPeriod = (year: number, month: number) => {
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'generating': return 'bg-blue-100 text-blue-800';
      case 'error': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      case 'generating': return <div className="w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />;
      case 'error': return <AlertCircle className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header Executivo */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">SPED ECD - Escrituração Contábil Digital</h1>
            <p className="text-gray-600 mt-2">
              Exportação automática conforme padrão Receita Federal
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-500">Compliance Status</p>
              <div className="flex items-center mt-1">
                <Shield className="w-4 h-4 text-green-600 mr-1" />
                <span className="text-sm font-medium text-green-600">Conforme</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Geração de Nova Exportação */}
      <div className="bg-white rounded-lg shadow mb-8">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Gerar Nova Exportação</h2>
          <p className="text-sm text-gray-600 mt-1">
            Baseado em lançamentos contábeis confirmados
          </p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Seleção de Período */}
            <div className="md:col-span-2">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Ano de Referência
                  </label>
                  <select
                    value={exportForm.year}
                    onChange={(e) => setExportForm(prev => ({ ...prev, year: parseInt(e.target.value) }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    {[2023, 2024, 2025].map(year => (
                      <option key={year} value={year}>{year}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Mês de Referência
                  </label>
                  <select
                    value={exportForm.month}
                    onChange={(e) => setExportForm(prev => ({ ...prev, month: parseInt(e.target.value) }))}
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  >
                    {Array.from({ length: 12 }, (_, i) => i + 1).map(month => (
                      <option key={month} value={month}>
                        {new Date(2025, month - 1).toLocaleDateString('pt-BR', { month: 'long' })}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Ação de Geração */}
            <div className="flex items-end">
              <button
                onClick={handleGenerateSPED}
                disabled={isGenerating}
                className="w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 transition-colors"
              >
                {isGenerating ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin inline mr-2" />
                    Gerando...
                  </>
                ) : (
                  <>
                    <FileText className="w-4 h-4 inline mr-2" />
                    Gerar SPED ECD
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Mensagens */}
          {error && (
            <div className="mt-4 flex items-center text-red-600">
              <AlertCircle className="h-4 w-4 mr-2" />
              {error}
            </div>
          )}

          {success && (
            <div className="mt-4 flex items-center text-green-600">
              <CheckCircle className="h-4 w-4 mr-2" />
              {success}
            </div>
          )}
        </div>
      </div>

      {/* Lista de Exportações */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Exportações SPED ECD</h2>
              <p className="text-sm text-gray-600 mt-1">
                Histórico de arquivos gerados para Receita Federal
              </p>
            </div>
            <button 
              onClick={loadSPEDExports}
              disabled={isLoading}
              className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 disabled:opacity-50 transition-colors"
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
                  Período
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Arquivo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estatísticas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Gerado em
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {spedExports.map((export_) => (
                <tr key={export_.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <Calendar className="w-4 h-4 text-gray-400 mr-2" />
                      <span className="text-sm font-medium text-gray-900">
                        {formatPeriod(export_.reference_year, export_.reference_month)}
                      </span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(export_.status)}`}>
                      {getStatusIcon(export_.status)}
                      <span className="ml-1 capitalize">
                        {export_.status === 'completed' ? 'Concluído' :
                         export_.status === 'generating' ? 'Gerando' :
                         export_.status === 'error' ? 'Erro' : 'Pendente'}
                      </span>
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    {export_.file_name || 'N/A'}
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-900">
                    <div className="space-y-1">
                      <div className="flex items-center">
                        <BarChart3 className="w-3 h-3 text-gray-400 mr-1" />
                        <span className="text-xs">{export_.total_entries} lançamentos</span>
                      </div>
                      <div className="flex items-center">
                        <FileText className="w-3 h-3 text-gray-400 mr-1" />
                        <span className="text-xs">{export_.total_accounts} contas</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {export_.generated_at 
                      ? new Date(export_.generated_at).toLocaleDateString('pt-BR')
                      : 'N/A'
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    {export_.status === 'completed' && (
                      <button
                        onClick={() => handleDownload(export_.id)}
                        className="text-blue-600 hover:text-blue-900 mr-2"
                      >
                        <Download className="w-4 h-4 inline mr-1" />
                        Download
                      </button>
                    )}
                    {export_.status === 'error' && export_.error_message && (
                      <span 
                        className="text-red-600 text-xs cursor-help" 
                        title={export_.error_message}
                      >
                        Ver Erro
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {spedExports.length === 0 && !isLoading && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma exportação</h3>
              <p className="mt-1 text-sm text-gray-500">
                Gere sua primeira exportação SPED ECD para começar.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Informações de Compliance */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <Shield className="w-6 h-6 text-blue-600 mt-1 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-blue-900">Conformidade Receita Federal</h3>
            <div className="mt-2 text-sm text-blue-700 space-y-1">
              <p>✅ Formato SPED ECD padrão brasileiro</p>
              <p>✅ Layout conforme Ato Cotepe/ICMS 09/08</p>
              <p>✅ Validação de balancete automática</p>
              <p>✅ Baseado em lançamentos contábeis confirmados</p>
              <p>✅ Arquivo .txt pronto para transmissão</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SPEDExport;
