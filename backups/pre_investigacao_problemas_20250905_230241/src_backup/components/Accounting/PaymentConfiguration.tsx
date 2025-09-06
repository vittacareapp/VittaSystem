import React, { useState, useEffect } from 'react';
import { 
  Settings, Wifi, WifiOff, Key, Shield, CheckCircle, 
  AlertTriangle, Eye, EyeOff, Save, TestTube, RefreshCw
} from 'lucide-react';
import type { PaymentConfiguration, PaymentMethod } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface PaymentConfigurationProps {
  paymentMethods: PaymentMethod[];
}

export default function PaymentConfiguration({ paymentMethods }: PaymentConfigurationProps) {
  const [configurations, setConfigurations] = useState<PaymentConfiguration[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingConnection, setTestingConnection] = useState<string | null>(null);
  const [showSecrets, setShowSecrets] = useState<Record<string, boolean>>({});
  const [editingConfig, setEditingConfig] = useState<PaymentConfiguration | null>(null);

  // Mock configurations
  const mockConfigurations: PaymentConfiguration[] = [
    {
      id: 'pc-1',
      tenant_id: CURRENT_TENANT_ID,
      payment_method_id: 'pm-2', // PIX
      gateway_provider: 'MERCADOPAGO',
      gateway_config: {
        api_key: 'TEST-1234567890abcdef',
        secret_key: 'APP_USR-1234567890abcdef-123456-abcdef1234567890',
        environment: 'SANDBOX'
      },
      automatic_reconciliation: true,
      notification_webhook: 'https://api.clinica.com/webhooks/mercadopago',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'pc-2',
      tenant_id: CURRENT_TENANT_ID,
      payment_method_id: 'pm-3', // Cartão de Crédito
      gateway_provider: 'CIELO',
      gateway_config: {
        merchant_id: 'ab123456-cd78-9012-ef34-567890abcdef',
        api_key: 'abcdef1234567890abcdef1234567890',
        environment: 'PRODUCTION'
      },
      automatic_reconciliation: true,
      notification_webhook: 'https://api.clinica.com/webhooks/cielo',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setConfigurations(mockConfigurations);
      setLoading(false);
    }, 800);
  }, []);

  const toggleSecretVisibility = (configId: string) => {
    setShowSecrets(prev => ({
      ...prev,
      [configId]: !prev[configId]
    }));
  };

  const testConnection = async (configId: string) => {
    setTestingConnection(configId);
    
    // Simulate API test
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setTestingConnection(null);
    
    // Mock result - in real implementation, this would test the actual gateway
    alert('Teste de conexão realizado com sucesso!');
  };

  const getProviderIcon = (provider: string) => {
    // In a real implementation, you'd have actual provider logos
    return <Shield className="h-8 w-8 text-blue-600" />;
  };

  const getProviderName = (provider: string) => {
    const names = {
      'MERCADOPAGO': 'Mercado Pago',
      'PAGARME': 'Pagar.me',
      'STONE': 'Stone',
      'CIELO': 'Cielo',
      'GETNET': 'Getnet',
      'OUTROS': 'Outros'
    };
    return names[provider as keyof typeof names] || provider;
  };

  const maskSecret = (secret: string, show: boolean) => {
    if (show) return secret;
    return secret.substring(0, 4) + '*'.repeat(secret.length - 8) + secret.substring(secret.length - 4);
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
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
            <h2 className="text-3xl font-bold text-gray-900">Configurações de Gateway</h2>
            <p className="text-gray-600 mt-1">
              Configure integrações com provedores de pagamento e automações
            </p>
          </div>
          
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Settings className="h-4 w-4" />
            <span>Nova Configuração</span>
          </button>
        </div>
      </div>

      {/* Configurations List */}
      <div className="space-y-6">
        {configurations.map((config) => {
          const paymentMethod = paymentMethods.find(pm => pm.id === config.payment_method_id);
          const isShowingSecrets = showSecrets[config.id];
          
          return (
            <div key={config.id} className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-4">
                    {getProviderIcon(config.gateway_provider || '')}
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {getProviderName(config.gateway_provider || '')}
                      </h3>
                      <p className="text-sm text-gray-600">
                        {paymentMethod?.name} • {config.gateway_config?.environment}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center space-x-2">
                      {config.active ? (
                        <>
                          <Wifi className="h-4 w-4 text-green-600" />
                          <span className="text-sm text-green-600 font-medium">Ativo</span>
                        </>
                      ) : (
                        <>
                          <WifiOff className="h-4 w-4 text-red-600" />
                          <span className="text-sm text-red-600 font-medium">Inativo</span>
                        </>
                      )}
                    </div>
                    
                    <button
                      onClick={() => testConnection(config.id)}
                      disabled={testingConnection === config.id}
                      className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-lg flex items-center space-x-2 transition-colors disabled:opacity-50"
                    >
                      {testingConnection === config.id ? (
                        <RefreshCw className="h-4 w-4 animate-spin" />
                      ) : (
                        <TestTube className="h-4 w-4" />
                      )}
                      <span className="text-sm">
                        {testingConnection === config.id ? 'Testando...' : 'Testar'}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Configuration Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Gateway Config */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
                      <Key className="h-4 w-4" />
                      <span>Credenciais do Gateway</span>
                    </h4>
                    
                    <div className="space-y-3">
                      {config.gateway_config?.api_key && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            API Key
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={maskSecret(config.gateway_config.api_key, isShowingSecrets)}
                              readOnly
                              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-mono"
                            />
                            <button
                              onClick={() => toggleSecretVisibility(config.id)}
                              className="p-2 text-gray-400 hover:text-gray-600 transition-colors"
                            >
                              {isShowingSecrets ? (
                                <EyeOff className="h-4 w-4" />
                              ) : (
                                <Eye className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                      
                      {config.gateway_config?.secret_key && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Secret Key
                          </label>
                          <div className="flex items-center space-x-2">
                            <input
                              type="text"
                              value={maskSecret(config.gateway_config.secret_key, isShowingSecrets)}
                              readOnly
                              className="flex-1 px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-mono"
                            />
                          </div>
                        </div>
                      )}
                      
                      {config.gateway_config?.merchant_id && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Merchant ID
                          </label>
                          <input
                            type="text"
                            value={config.gateway_config.merchant_id}
                            readOnly
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm font-mono"
                          />
                        </div>
                      )}
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Ambiente
                        </label>
                        <div className="flex items-center space-x-2">
                          <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                            config.gateway_config?.environment === 'PRODUCTION'
                              ? 'bg-green-100 text-green-800'
                              : 'bg-yellow-100 text-yellow-800'
                          }`}>
                            {config.gateway_config?.environment}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Automation Settings */}
                  <div>
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center space-x-2">
                      <RefreshCw className="h-4 w-4" />
                      <span>Configurações de Automação</span>
                    </h4>
                    
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Conciliação Automática</span>
                          <p className="text-xs text-gray-500">
                            Concilia automaticamente transações confirmadas
                          </p>
                        </div>
                        <div className="flex items-center space-x-2">
                          {config.automatic_reconciliation ? (
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          ) : (
                            <AlertTriangle className="h-5 w-5 text-yellow-600" />
                          )}
                          <span className={`text-sm font-medium ${
                            config.automatic_reconciliation ? 'text-green-600' : 'text-yellow-600'
                          }`}>
                            {config.automatic_reconciliation ? 'Ativo' : 'Inativo'}
                          </span>
                        </div>
                      </div>
                      
                      {config.notification_webhook && (
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Webhook de Notificação
                          </label>
                          <input
                            type="url"
                            value={config.notification_webhook}
                            readOnly
                            className="w-full px-3 py-2 bg-gray-50 border border-gray-300 rounded-lg text-sm"
                          />
                          <p className="text-xs text-gray-500 mt-1">
                            Recebe notificações automáticas do gateway
                          </p>
                        </div>
                      )}
                      
                      <div className="flex items-center space-x-4 pt-2">
                        <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                          <Settings className="h-4 w-4" />
                          <span>Editar</span>
                        </button>
                        
                        <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                          <Save className="h-4 w-4" />
                          <span>Salvar</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Status Indicators */}
                <div className="mt-6 pt-6 border-t border-gray-200">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Conexão estável</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Último teste: hoje às 14:30</span>
                    </div>
                    <div className="flex items-center space-x-3">
                      <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                      <span className="text-sm text-gray-600">Taxa de sucesso: 99.2%</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Available Providers */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Provedores Disponíveis</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {[
            { id: 'MERCADOPAGO', name: 'Mercado Pago', supported: true },
            { id: 'PAGARME', name: 'Pagar.me', supported: true },
            { id: 'STONE', name: 'Stone', supported: true },
            { id: 'CIELO', name: 'Cielo', supported: true },
            { id: 'GETNET', name: 'Getnet', supported: true },
            { id: 'OUTROS', name: 'Personalizado', supported: true }
          ].map((provider) => (
            <div
              key={provider.id}
              className={`p-4 border rounded-lg text-center transition-colors ${
                provider.supported
                  ? 'border-gray-200 hover:border-blue-300 hover:bg-blue-50 cursor-pointer'
                  : 'border-gray-100 bg-gray-50'
              }`}
            >
              <div className="mb-2">
                {getProviderIcon(provider.id)}
              </div>
              <p className="text-sm font-medium text-gray-900">{provider.name}</p>
              <p className={`text-xs mt-1 ${
                provider.supported ? 'text-green-600' : 'text-gray-500'
              }`}>
                {provider.supported ? 'Suportado' : 'Em breve'}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
