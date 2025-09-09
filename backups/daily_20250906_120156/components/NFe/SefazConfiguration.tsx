import React, { useState, useEffect } from 'react';
import { Shield, Upload, CheckCircle, AlertCircle, Settings, FileText, Clock } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import SefazNFeService from '../../services/SefazNFeService';
import { SefazConfiguration, NFeDashboardStats } from '../../types/nfe';

/**
 * Sprint 3: Configuração SEFAZ - Layout Executivo
 * Configuração certificados A1/A3 + automação NFe
 * Integra com suppliers e purchase_orders existentes
 */
const SefazConfiguration: React.FC = () => {
  const { profile } = useAuth();
  const [configuration, setConfiguration] = useState<SefazConfiguration | null>(null);
  const [nfeStats, setNFeStats] = useState<NFeDashboardStats | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');

  // Formulário
  const [formData, setFormData] = useState({
    cnpj: '',
    certificate_password: '',
    auto_import_enabled: true,
    import_frequency_hours: 6
  });
  const [certificateFile, setCertificateFile] = useState<File | null>(null);

  useEffect(() => {
    if (profile?.tenant_id) {
      loadConfiguration();
      loadNFeStats();
    }
  }, [profile]);

  /**
   * Carrega configuração SEFAZ existente
   */
  const loadConfiguration = async () => {
    try {
      const { data, error } = await supabase
        .from('sefaz_configurations')
        .select('*')
        .eq('tenant_id', profile?.tenant_id)
        .single();

      if (error && error.code !== 'PGRST116') {
        throw error;
      }

      if (data) {
        setConfiguration(data);
        setFormData({
          cnpj: data.cnpj,
          certificate_password: '',
          auto_import_enabled: data.auto_import_enabled,
          import_frequency_hours: data.import_frequency_hours
        });
      }
    } catch (error) {
      console.error('Erro ao carregar configuração SEFAZ:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Carrega estatísticas NFe
   */
  const loadNFeStats = async () => {
    try {
      if (!profile?.tenant_id) return;
      
      const sefazService = new SefazNFeService(profile.tenant_id);
      const stats = await sefazService.getImportStats();
      
      setNFeStats({
        ...stats,
        auto_created_suppliers: 0,
        auto_created_purchases: 0,
        monthly_volume: []
      });
    } catch (error) {
      console.error('Erro ao carregar estatísticas NFe:', error);
    }
  };

  /**
   * Salva configuração SEFAZ
   */
  const handleSaveConfiguration = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile?.tenant_id) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const sefazService = new SefazNFeService(profile.tenant_id);
      
      let certificateBuffer = undefined;
      if (certificateFile) {
        const arrayBuffer = await certificateFile.arrayBuffer();
        certificateBuffer = Buffer.from(arrayBuffer);
      }

      const result = await sefazService.setupSefazConfiguration(
        formData.cnpj,
        certificateBuffer,
        formData.certificate_password
      );

      if (result) {
        setSuccess('Configuração SEFAZ salva com sucesso!');
        await loadConfiguration();
        await loadNFeStats();
      } else {
        throw new Error('Falha ao salvar configuração');
      }
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  /**
   * Executa importação manual NFe
   */
  const handleManualImport = async () => {
    if (!profile?.tenant_id) return;

    setIsSaving(true);
    setError('');
    setSuccess('');

    try {
      const sefazService = new SefazNFeService(profile.tenant_id);
      await sefazService.importNFeFromSefaz();
      
      setSuccess('Importação NFe executada com sucesso!');
      await loadNFeStats();
    } catch (error) {
      setError(`Erro na importação: ${(error as Error).message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando configuração SEFAZ...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header Executivo */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Configuração SEFAZ</h1>
            <p className="text-gray-600 mt-2">
              Automação de importação NFe com certificados A1/A3
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <button
              onClick={handleManualImport}
              disabled={!configuration || isSaving}
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 disabled:opacity-50 transition-colors"
            >
              Importar NFe Agora
            </button>
          </div>
        </div>
      </div>

      {/* Cards de Estatísticas NFe */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Importações</p>
              <p className="text-2xl font-semibold text-gray-900">
                {nfeStats?.total_imports || 0}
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
              <p className="text-sm font-medium text-gray-500">NFe Processadas</p>
              <p className="text-2xl font-semibold text-gray-900">
                {nfeStats?.total_nfe || 0}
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
              <p className="text-sm font-medium text-gray-500">Processando</p>
              <p className="text-2xl font-semibold text-gray-900">
                {nfeStats?.pending_processing || 0}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Shield className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Status Certificado</p>
              <p className="text-sm font-semibold text-gray-900">
                {configuration?.certificate_expires_at ? 'Configurado' : 'Pendente'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Configuração Principal */}
      <div className="bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Configuração Certificado A1/A3</h2>
          <p className="text-sm text-gray-600 mt-1">
            Configure o certificado digital para automação de importação NFe
          </p>
        </div>

        <form onSubmit={handleSaveConfiguration} className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* CNPJ */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                CNPJ da Empresa
              </label>
              <input
                type="text"
                value={formData.cnpj}
                onChange={(e) => setFormData(prev => ({ ...prev, cnpj: e.target.value }))}
                placeholder="00.000.000/0001-00"
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                required
              />
            </div>

            {/* Frequência de Importação */}
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Frequência de Importação (horas)
              </label>
              <select
                value={formData.import_frequency_hours}
                onChange={(e) => setFormData(prev => ({ ...prev, import_frequency_hours: parseInt(e.target.value) }))}
                className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
              >
                <option value={1}>A cada 1 hora</option>
                <option value={3}>A cada 3 horas</option>
                <option value={6}>A cada 6 horas</option>
                <option value={12}>A cada 12 horas</option>
                <option value={24}>Diariamente</option>
              </select>
            </div>

            {/* Upload Certificado */}
            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Certificado Digital A1 (.pfx)
              </label>
              <div className="flex items-center space-x-4">
                <div className="flex-1">
                  <label className="flex items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                    <div className="text-center">
                      <Upload className="w-6 h-6 text-gray-400 mx-auto mb-2" />
                      <p className="text-sm text-gray-600">
                        {certificateFile ? certificateFile.name : 'Selecionar certificado .pfx'}
                      </p>
                      <p className="text-xs text-gray-500">MAX. 5MB</p>
                    </div>
                    <input
                      type="file"
                      accept=".pfx,.p12"
                      onChange={(e) => setCertificateFile(e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                </div>
                <div className="w-64">
                  <label className="block text-sm font-medium text-gray-700">
                    Senha do Certificado
                  </label>
                  <input
                    type="password"
                    value={formData.certificate_password}
                    onChange={(e) => setFormData(prev => ({ ...prev, certificate_password: e.target.value }))}
                    placeholder="Senha do certificado"
                    className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                  />
                </div>
              </div>
            </div>

            {/* Auto Import */}
            <div className="md:col-span-2">
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="auto_import"
                  checked={formData.auto_import_enabled}
                  onChange={(e) => setFormData(prev => ({ ...prev, auto_import_enabled: e.target.checked }))}
                  className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                />
                <label htmlFor="auto_import" className="ml-2 block text-sm text-gray-900">
                  Habilitar importação automática de NFe do SEFAZ
                </label>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Quando habilitado, o sistema consultará automaticamente o SEFAZ em busca de novas NFe
              </p>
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

          {/* Actions */}
          <div className="mt-6 flex justify-end space-x-3">
            <button
              type="button"
              onClick={loadConfiguration}
              className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaving}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50"
            >
              {isSaving ? 'Salvando...' : 'Salvar Configuração'}
            </button>
          </div>
        </form>
      </div>

      {/* Status Atual */}
      {configuration && (
        <div className="mt-8 bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Status da Configuração</h2>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3">
                <div className={`w-3 h-3 rounded-full ${configuration.active ? 'bg-green-500' : 'bg-red-500'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {configuration.active ? 'Ativo' : 'Inativo'}
                  </p>
                  <p className="text-xs text-gray-500">Status da configuração</p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Shield className={`w-5 h-5 ${configuration.certificate_pfx ? 'text-green-500' : 'text-gray-400'}`} />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    {configuration.certificate_pfx ? 'Certificado Configurado' : 'Sem Certificado'}
                  </p>
                  <p className="text-xs text-gray-500">
                    {configuration.certificate_expires_at 
                      ? `Expira em: ${new Date(configuration.certificate_expires_at).toLocaleDateString('pt-BR')}`
                      : 'Configure um certificado A1'
                    }
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Última Importação
                  </p>
                  <p className="text-xs text-gray-500">
                    {configuration.last_import_at 
                      ? new Date(configuration.last_import_at).toLocaleString('pt-BR')
                      : 'Nunca executada'
                    }
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Histórico de Importações */}
      <div className="mt-8 bg-white rounded-lg shadow">
        <div className="px-6 py-4 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">Automação NFe</h2>
          <p className="text-sm text-gray-600 mt-1">
            Auto-criação de fornecedores, produtos e pedidos de compra
          </p>
        </div>
        
        <div className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Automatizações Ativas</h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">Auto-criação Fornecedores</span>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">Auto-criação Pedidos Compra</span>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <span className="text-sm font-medium text-green-900">Auto-criação Contas a Pagar</span>
                  <CheckCircle className="w-5 h-5 text-green-600" />
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Próxima Execução</h3>
              <div className="p-4 bg-blue-50 rounded-lg">
                <div className="flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-blue-900">
                    {configuration?.auto_import_enabled 
                      ? `A cada ${configuration.import_frequency_hours} horas`
                      : 'Importação automática desabilitada'
                    }
                  </span>
                </div>
                {configuration?.last_import_at && (
                  <p className="text-xs text-blue-700 mt-2">
                    Última execução: {new Date(configuration.last_import_at).toLocaleString('pt-BR')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SefazConfiguration;
