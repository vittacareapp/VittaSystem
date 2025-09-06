import React, { useState, useEffect, useCallback } from 'react';
import { 
  ArrowRight,
  CheckCircle,
  Clock,
  DollarSign,
  AlertTriangle,
  FileText,
  Calendar,
  User,
  Building,
  CreditCard,
  TrendingUp,
  RefreshCw,
  Settings,
  Eye,
  Download,
  Filter,
  Search
} from 'lucide-react';
import { preInvoiceService } from '../../services/preInvoiceService';
import { financialService } from '../../services/financialService';
import type { 
  ProfessionalPreInvoice,
  PayableIntegrationRule,
  ProfessionalPayable,
  PayableConversionRequest
} from '../../types/preInvoices';

interface PayablesIntegrationProps {
  userId: string;
  tenantId: string;
  className?: string;
}

interface PayableSettings {
  auto_conversion_enabled: boolean;
  default_due_days: number;
  payment_method: 'bank_transfer' | 'check' | 'pix' | 'cash';
  account_classification: string;
  require_approval: boolean;
  notification_enabled: boolean;
}

export const PayablesIntegration: React.FC<PayablesIntegrationProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'pending' | 'converted' | 'settings'>('pending');
  
  // Data states
  const [approvedPreInvoices, setApprovedPreInvoices] = useState<ProfessionalPreInvoice[]>([]);
  const [convertedPayables, setConvertedPayables] = useState<ProfessionalPayable[]>([]);
  const [integrationRules, setIntegrationRules] = useState<PayableIntegrationRule[]>([]);
  const [settings, setSettings] = useState<PayableSettings>({
    auto_conversion_enabled: true,
    default_due_days: 30,
    payment_method: 'bank_transfer',
    account_classification: '2.1.01.001', // Fornecedores
    require_approval: false,
    notification_enabled: true
  });
  
  // UI states
  const [selectedPreInvoices, setSelectedPreInvoices] = useState<string[]>([]);
  const [converting, setConverting] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    loadIntegrationData();
  }, [activeTab]);

  const loadIntegrationData = async () => {
    try {
      setLoading(true);
      setError(null);

      switch (activeTab) {
        case 'pending':
          await loadApprovedPreInvoices();
          break;
        case 'converted':
          await loadConvertedPayables();
          break;
        case 'settings':
          await loadIntegrationSettings();
          break;
      }
    } catch (err) {
      console.error('Erro ao carregar dados:', err);
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const loadApprovedPreInvoices = async () => {
    try {
      // Get approved pre-invoices not yet converted to payables
      const { data } = await preInvoiceService.getPreInvoices(
        { status: 'approved', not_converted: true },
        userId,
        tenantId,
        50,
        0
      );
      setApprovedPreInvoices(data);
    } catch (err) {
      console.error('Erro ao carregar pré-faturas aprovadas:', err);
      throw err;
    }
  };

  const loadConvertedPayables = async () => {
    try {
      // This would use a payables service
      // For now, simulate the data
      const mockPayables: ProfessionalPayable[] = [
        {
          id: 'pay-1',
          pre_invoice_id: 'pi-1',
          professional_id: '1',
          professional_name: 'Profissional Odonto 1A',
          amount: 225.00,
          due_date: '2025-02-05',
          status: 'pending',
          payment_method: 'bank_transfer',
          account_classification: '2.1.01.001',
          created_at: '2025-01-05T10:00:00Z',
          converted_at: '2025-01-05T10:00:00Z'
        },
        {
          id: 'pay-2', 
          pre_invoice_id: 'pi-2',
          professional_id: '2',
          professional_name: 'Profissional Médico 1A',
          amount: 450.00,
          due_date: '2025-02-08',
          status: 'paid',
          payment_method: 'pix',
          account_classification: '2.1.01.001',
          created_at: '2025-01-08T14:30:00Z',
          converted_at: '2025-01-08T14:30:00Z',
          paid_at: '2025-01-15T09:15:00Z'
        }
      ];
      setConvertedPayables(mockPayables);
    } catch (err) {
      console.error('Erro ao carregar contas a pagar:', err);
      throw err;
    }
  };

  const loadIntegrationSettings = async () => {
    try {
      // Load integration rules and settings
      // For now, simulate the data
      const mockRules: PayableIntegrationRule[] = [
        {
          id: 'rule-1',
          professional_id: '1',
          professional_name: 'Profissional Odonto 1A',
          due_days: 15,
          payment_method: 'pix',
          account_classification: '2.1.01.002',
          auto_convert: true,
          priority: 1
        },
        {
          id: 'rule-2',
          professional_id: null, // Default rule
          professional_name: 'Regra Padrão',
          due_days: 30,
          payment_method: 'bank_transfer', 
          account_classification: '2.1.01.001',
          auto_convert: true,
          priority: 999
        }
      ];
      setIntegrationRules(mockRules);
    } catch (err) {
      console.error('Erro ao carregar configurações:', err);
      throw err;
    }
  };

  const handleConvertToPayables = async (preInvoiceIds: string[]) => {
    try {
      setConverting(true);
      setError(null);

      const conversions = preInvoiceIds.map(preInvoiceId => {
        const preInvoice = approvedPreInvoices.find(pi => pi.id === preInvoiceId);
        if (!preInvoice) throw new Error(`Pré-fatura ${preInvoiceId} não encontrada`);

        // Find applicable rule
        const rule = integrationRules.find(r => r.professional_id === preInvoice.professional_id) ||
                    integrationRules.find(r => r.professional_id === null);

        if (!rule) throw new Error('Nenhuma regra de conversão encontrada');

        const dueDate = new Date();
        dueDate.setDate(dueDate.getDate() + rule.due_days);

        const request: PayableConversionRequest = {
          pre_invoice_id: preInvoiceId,
          amount: preInvoice.total_net,
          due_date: dueDate.toISOString().split('T')[0],
          payment_method: rule.payment_method,
          account_classification: rule.account_classification,
          description: `Pagamento profissional - ${preInvoice.professional?.first_name} ${preInvoice.professional?.last_name}`,
          auto_generated: true
        };

        return request;
      });

      // Convert all selected pre-invoices
      await Promise.all(
        conversions.map(conversion => 
          preInvoiceService.convertToPayable(conversion, userId, tenantId)
        )
      );

      // Reload data
      setSelectedPreInvoices([]);
      await loadApprovedPreInvoices();
      
      // Show success message
      setError(`${preInvoiceIds.length} pré-faturas convertidas com sucesso!`);
      setTimeout(() => setError(null), 5000);

    } catch (err) {
      console.error('Erro ao converter para contas a pagar:', err);
      setError(err instanceof Error ? err.message : 'Erro na conversão');
    } finally {
      setConverting(false);
    }
  };

  const togglePreInvoiceSelection = (preInvoiceId: string) => {
    setSelectedPreInvoices(prev => 
      prev.includes(preInvoiceId)
        ? prev.filter(id => id !== preInvoiceId)
        : [...prev, preInvoiceId]
    );
  };

  const selectAll = () => {
    setSelectedPreInvoices(
      selectedPreInvoices.length === approvedPreInvoices.length
        ? []
        : approvedPreInvoices.map(pi => pi.id)
    );
  };

  const getStatusBadge = (status: ProfessionalPayable['status']) => {
    const badges = {
      pending: { bg: 'bg-yellow-100', text: 'text-yellow-800', label: 'Pendente' },
      overdue: { bg: 'bg-red-100', text: 'text-red-800', label: 'Vencido' },
      paid: { bg: 'bg-green-100', text: 'text-green-800', label: 'Pago' },
      cancelled: { bg: 'bg-gray-100', text: 'text-gray-800', label: 'Cancelado' }
    };

    const config = badges[status];
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.label}
      </span>
    );
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const isOverdue = (dueDate: string): boolean => {
    return new Date(dueDate) < new Date();
  };

  // Filter data based on search
  const filteredPreInvoices = approvedPreInvoices.filter(pi => 
    !searchTerm || 
    pi.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (pi.professional?.first_name + ' ' + pi.professional?.last_name).toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredPayables = convertedPayables.filter(p =>
    !searchTerm ||
    p.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
    p.professional_name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Integração Contas a Pagar</h1>
          <p className="text-gray-600 mt-1">
            Gerencie a conversão automática de pré-faturas aprovadas para contas a pagar
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
              showSettings ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Settings className="h-4 w-4 mr-2" />
            Configurações
          </button>
          <button
            onClick={loadIntegrationData}
            className="border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors flex items-center"
          >
            <RefreshCw className="h-4 w-4 mr-2" />
            Atualizar
          </button>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Configurações da Integração</h3>
          
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="space-y-6">
              <h4 className="font-medium text-gray-900">Configurações Gerais</h4>
              
              <div className="space-y-4">
                <label className="flex items-center">
                  <input
                    type="checkbox"
                    checked={settings.auto_conversion_enabled}
                    onChange={(e) => setSettings({...settings, auto_conversion_enabled: e.target.checked})}
                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                  />
                  <span className="ml-3 text-sm text-gray-700">Conversão automática ativada</span>
                </label>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prazo padrão (dias)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="365"
                    value={settings.default_due_days}
                    onChange={(e) => setSettings({...settings, default_due_days: Number(e.target.value)})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Forma de pagamento padrão
                  </label>
                  <select
                    value={settings.payment_method}
                    onChange={(e) => setSettings({...settings, payment_method: e.target.value as any})}
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  >
                    <option value="bank_transfer">Transferência Bancária</option>
                    <option value="pix">PIX</option>
                    <option value="check">Cheque</option>
                    <option value="cash">Dinheiro</option>
                  </select>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Classificação contábil
                  </label>
                  <input
                    type="text"
                    value={settings.account_classification}
                    onChange={(e) => setSettings({...settings, account_classification: e.target.value})}
                    placeholder="Ex: 2.1.01.001"
                    className="w-full border border-gray-300 rounded-lg px-3 py-2"
                  />
                </div>
              </div>
            </div>
            
            <div className="space-y-6">
              <h4 className="font-medium text-gray-900">Regras por Profissional</h4>
              
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {integrationRules.map((rule) => (
                  <div key={rule.id} className="border border-gray-200 rounded-lg p-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <p className="font-medium text-sm text-gray-900">
                          {rule.professional_name}
                        </p>
                        <p className="text-xs text-gray-500">
                          {rule.due_days} dias • {rule.payment_method} • {rule.account_classification}
                        </p>
                      </div>
                      <div className={`px-2 py-1 rounded text-xs ${
                        rule.auto_convert ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'
                      }`}>
                        {rule.auto_convert ? 'Auto' : 'Manual'}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className={`rounded-lg p-4 ${
          error.includes('sucesso') ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'
        }`}>
          <div className="flex items-center">
            {error.includes('sucesso') ? (
              <CheckCircle className="h-5 w-5 text-green-400 mr-2" />
            ) : (
              <AlertTriangle className="h-5 w-5 text-red-400 mr-2" />
            )}
            <span className={error.includes('sucesso') ? 'text-green-800' : 'text-red-800'}>
              {error}
            </span>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          <button
            onClick={() => setActiveTab('pending')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'pending'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <Clock className="h-4 w-4 inline mr-2" />
            Pendentes de Conversão ({approvedPreInvoices.length})
          </button>
          <button
            onClick={() => setActiveTab('converted')}
            className={`py-2 px-1 border-b-2 font-medium text-sm ${
              activeTab === 'converted'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
            }`}
          >
            <CheckCircle className="h-4 w-4 inline mr-2" />
            Contas a Pagar ({convertedPayables.length})
          </button>
        </nav>
      </div>

      {/* Search */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
          <input
            type="text"
            placeholder="Buscar por ID ou profissional..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        {activeTab === 'pending' && selectedPreInvoices.length > 0 && (
          <div className="flex gap-2">
            <button
              onClick={() => handleConvertToPayables(selectedPreInvoices)}
              disabled={converting}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center disabled:opacity-50"
            >
              {converting ? (
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <ArrowRight className="h-4 w-4 mr-2" />
              )}
              {converting ? 'Convertendo...' : `Converter (${selectedPreInvoices.length})`}
            </button>
          </div>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="animate-pulse space-y-4">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      ) : (
        <>
          {/* Pending Pre-invoices */}
          {activeTab === 'pending' && (
            <>
              {filteredPreInvoices.length > 0 && (
                <div className="flex items-center justify-between mb-4">
                  <button
                    onClick={selectAll}
                    className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                  >
                    {selectedPreInvoices.length === approvedPreInvoices.length 
                      ? 'Desselecionar Todas' 
                      : 'Selecionar Todas'
                    }
                  </button>
                </div>
              )}

              <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
                {filteredPreInvoices.length === 0 ? (
                  <div className="text-center py-12">
                    <CheckCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <h3 className="text-lg font-medium text-gray-900 mb-2">
                      Nenhuma pré-fatura pendente
                    </h3>
                    <p className="text-gray-500">
                      Todas as pré-faturas aprovadas foram convertidas ou não há itens para conversão.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            <input
                              type="checkbox"
                              checked={selectedPreInvoices.length === approvedPreInvoices.length && approvedPreInvoices.length > 0}
                              onChange={selectAll}
                              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                            />
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            ID / Profissional
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Período
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Valor Líquido
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Aprovada em
                          </th>
                          <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Ações
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {filteredPreInvoices.map((preInvoice) => (
                          <tr key={preInvoice.id} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <input
                                type="checkbox"
                                checked={selectedPreInvoices.includes(preInvoice.id)}
                                onChange={() => togglePreInvoiceSelection(preInvoice.id)}
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div>
                                <div className="text-sm font-medium text-gray-900">
                                  #{preInvoice.id.substring(0, 8).toUpperCase()}
                                </div>
                                <div className="text-sm text-gray-500">
                                  {preInvoice.professional?.first_name} {preInvoice.professional?.last_name}
                                </div>
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                              {formatDate(preInvoice.period_start)} - {formatDate(preInvoice.period_end)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                              {formatCurrency(preInvoice.total_net)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {preInvoice.approved_at && formatDate(preInvoice.approved_at)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-center">
                              <button
                                onClick={() => handleConvertToPayables([preInvoice.id])}
                                disabled={converting}
                                className="text-green-600 hover:text-green-900 disabled:opacity-50"
                              >
                                <ArrowRight className="h-4 w-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}

          {/* Converted Payables */}
          {activeTab === 'converted' && (
            <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
              {filteredPayables.length === 0 ? (
                <div className="text-center py-12">
                  <CreditCard className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Nenhuma conta a pagar
                  </h3>
                  <p className="text-gray-500">
                    Ainda não há pré-faturas convertidas para contas a pagar.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          ID / Profissional
                        </th>
                        <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Valor
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Vencimento
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Status
                        </th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Forma Pagamento
                        </th>
                        <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                          Ações
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {filteredPayables.map((payable) => (
                        <tr key={payable.id} className="hover:bg-gray-50">
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                #{payable.id.substring(0, 8).toUpperCase()}
                              </div>
                              <div className="text-sm text-gray-500">
                                {payable.professional_name}
                              </div>
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900 text-right">
                            {formatCurrency(payable.amount)}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            <div className={`text-sm ${
                              isOverdue(payable.due_date) && payable.status === 'pending'
                                ? 'text-red-600 font-medium' 
                                : 'text-gray-900'
                            }`}>
                              {formatDate(payable.due_date)}
                              {isOverdue(payable.due_date) && payable.status === 'pending' && (
                                <span className="ml-1 text-xs">⚠️</span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap">
                            {getStatusBadge(
                              isOverdue(payable.due_date) && payable.status === 'pending' 
                                ? 'overdue' 
                                : payable.status
                            )}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                            {payable.payment_method === 'bank_transfer' && 'Transferência'}
                            {payable.payment_method === 'pix' && 'PIX'}
                            {payable.payment_method === 'check' && 'Cheque'}
                            {payable.payment_method === 'cash' && 'Dinheiro'}
                          </td>
                          <td className="px-6 py-4 whitespace-nowrap text-center">
                            <button className="text-blue-600 hover:text-blue-900 mr-2">
                              <Eye className="h-4 w-4" />
                            </button>
                            <button className="text-gray-600 hover:text-gray-900">
                              <Download className="h-4 w-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Summary Stats */}
      {activeTab === 'converted' && convertedPayables.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
            <div className="text-2xl font-bold text-gray-900">
              {convertedPayables.length}
            </div>
            <div className="text-sm text-gray-500">Total de Contas</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
            <div className="text-2xl font-bold text-green-600">
              {convertedPayables.filter(p => p.status === 'paid').length}
            </div>
            <div className="text-sm text-gray-500">Pagas</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
            <div className="text-2xl font-bold text-yellow-600">
              {convertedPayables.filter(p => p.status === 'pending' && !isOverdue(p.due_date)).length}
            </div>
            <div className="text-sm text-gray-500">Pendentes</div>
          </div>
          
          <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
            <div className="text-2xl font-bold text-red-600">
              {convertedPayables.filter(p => p.status === 'pending' && isOverdue(p.due_date)).length}
            </div>
            <div className="text-sm text-gray-500">Vencidas</div>
          </div>
        </div>
      )}
    </div>
  );
};
