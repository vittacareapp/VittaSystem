import React, { useState, useEffect } from 'react';
import { Save, Building2, FileText, Calculator, Printer, Shield, Users } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { validateCNPJ, formatCNPJ } from '../../utils/validators';
import { useAuth } from '../../contexts/AuthContext';
import UserManagement from './UserManagement';
import SecuritySettings from './SecuritySettings';
import type { TenantSettings } from '../../types/financial';

export default function Settings() {
  const { profile } = useAuth();
  const [activeTab, setActiveTab] = useState('company');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [settings, setSettings] = useState<Partial<TenantSettings>>({
    company_name: '',
    trade_name: '',
    cnpj: '',
    ie: '',
    im: '',
    cnae: '',
    tax_regime: 'SIMPLES_NACIONAL',
    address: {
      street: '',
      number: '',
      complement: '',
      neighborhood: '',
      city: '',
      state: 'SP',
      zip_code: ''
    },
    contact: {
      phone: '',
      email: '',
      website: ''
    },
    nfe_settings: {
      certificate_path: '',
      certificate_password: '',
      environment: 'HOMOLOGACAO',
      sequence_number: 1
    },
    accounting_settings: {
      fiscal_year_start: '01-01',
      depreciation_method: 'LINEAR',
      inventory_method: 'MEDIA_PONDERADA'
    }
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const tabs = [
    { id: 'company', label: 'Empresa', icon: Building2 },
    { id: 'users', label: 'Usuários', icon: Users, adminOnly: true },
    { id: 'security', label: 'Segurança', icon: Shield, adminOnly: true },
    { id: 'tax', label: 'Fiscal/Tributário', icon: Calculator },
    { id: 'nfe', label: 'NF-e', icon: FileText },
    { id: 'accounting', label: 'Contábil', icon: Printer },
  ];

  const states = [
    'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA',
    'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN',
    'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
  ];

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getTenantSettings();
      if (data) {
        setSettings(data);
      }
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!settings.company_name?.trim()) {
      newErrors.company_name = 'Razão social é obrigatória';
    }

    if (!settings.cnpj?.trim()) {
      newErrors.cnpj = 'CNPJ é obrigatório';
    } else if (!validateCNPJ(settings.cnpj)) {
      newErrors.cnpj = 'CNPJ inválido';
    }

    if (!settings.cnae?.trim()) {
      newErrors.cnae = 'CNAE é obrigatório';
    }

    if (settings.contact?.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(settings.contact.email)) {
      newErrors.email = 'Email inválido';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      await FinancialService.saveTenantSettings(settings);
      alert('Configurações salvas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      alert('Erro ao salvar configurações');
    } finally {
      setSaving(false);
    }
  };

  const updateSettings = (path: string, value: any) => {
    setSettings(prev => {
      const keys = path.split('.');
      const newSettings = { ...prev };
      let current: any = newSettings;
      
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }
      
      current[keys[keys.length - 1]] = value;
      return newSettings;
    });
  };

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
            <h2 className="text-3xl font-bold text-gray-900">Configurações</h2>
            <p className="text-gray-600">Configurações fiscais, contábeis e da empresa</p>
          </div>
          <button 
            onClick={handleSave}
            disabled={saving}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Save className="h-5 w-5" />
            <span>{saving ? 'Salvando...' : 'Salvar'}</span>
          </button>
        </div>

        {/* Tabs */}
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {tabs.filter(tab => !tab.adminOnly || profile?.role === 'admin').map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        {/* Dados da Empresa */}
        {activeTab === 'company' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Dados da Empresa</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Razão Social *
                </label>
                <input
                  type="text"
                  value={settings.company_name || ''}
                  onChange={(e) => updateSettings('company_name', e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.company_name ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.company_name && <p className="text-red-500 text-xs mt-1">{errors.company_name}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome Fantasia
                </label>
                <input
                  type="text"
                  value={settings.trade_name || ''}
                  onChange={(e) => updateSettings('trade_name', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CNPJ *
                </label>
                <input
                  type="text"
                  value={settings.cnpj || ''}
                  onChange={(e) => updateSettings('cnpj', e.target.value.replace(/\D/g, ''))}
                  placeholder="Digite apenas números"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.cnpj ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {settings.cnpj && (
                  <p className="text-xs text-gray-500 mt-1">
                    Formatado: {formatCNPJ(settings.cnpj)}
                  </p>
                )}
                {errors.cnpj && <p className="text-red-500 text-xs mt-1">{errors.cnpj}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CNAE *
                </label>
                <input
                  type="text"
                  value={settings.cnae || ''}
                  onChange={(e) => updateSettings('cnae', e.target.value)}
                  placeholder="Ex: 8630-5/01"
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.cnae ? 'border-red-500' : 'border-gray-300'
                  }`}
                />
                {errors.cnae && <p className="text-red-500 text-xs mt-1">{errors.cnae}</p>}
              </div>
            </div>

            {/* Endereço */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Endereço</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Logradouro
                  </label>
                  <input
                    type="text"
                    value={settings.address?.street || ''}
                    onChange={(e) => updateSettings('address.street', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Número
                  </label>
                  <input
                    type="text"
                    value={settings.address?.number || ''}
                    onChange={(e) => updateSettings('address.number', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={settings.address?.neighborhood || ''}
                    onChange={(e) => updateSettings('address.neighborhood', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={settings.address?.city || ''}
                    onChange={(e) => updateSettings('address.city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Estado
                  </label>
                  <select
                    value={settings.address?.state || 'SP'}
                    onChange={(e) => updateSettings('address.state', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {states.map(state => (
                      <option key={state} value={state}>{state}</option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Contato */}
            <div>
              <h4 className="font-medium text-gray-900 mb-3">Contato</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Telefone
                  </label>
                  <input
                    type="text"
                    value={settings.contact?.phone || ''}
                    onChange={(e) => updateSettings('contact.phone', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    value={settings.contact?.email || ''}
                    onChange={(e) => updateSettings('contact.email', e.target.value)}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                  />
                  {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Website
                  </label>
                  <input
                    type="url"
                    value={settings.contact?.website || ''}
                    onChange={(e) => updateSettings('contact.website', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Gestão de Usuários */}
        {activeTab === 'users' && profile?.role === 'admin' && (
          <UserManagement />
        )}

        {/* Configurações de Segurança */}
        {activeTab === 'security' && profile?.role === 'admin' && (
          <SecuritySettings />
        )}

        {/* Configurações Fiscais */}
        {activeTab === 'tax' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Configurações Fiscais e Tributárias</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Inscrição Estadual
                </label>
                <input
                  type="text"
                  value={settings.ie || ''}
                  onChange={(e) => updateSettings('ie', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Inscrição Municipal
                </label>
                <input
                  type="text"
                  value={settings.im || ''}
                  onChange={(e) => updateSettings('im', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Regime Tributário
                </label>
                <select
                  value={settings.tax_regime || 'SIMPLES_NACIONAL'}
                  onChange={(e) => updateSettings('tax_regime', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="SIMPLES_NACIONAL">Simples Nacional</option>
                  <option value="LUCRO_PRESUMIDO">Lucro Presumido</option>
                  <option value="LUCRO_REAL">Lucro Real</option>
                </select>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h4 className="font-medium text-blue-900 mb-2">Informações Importantes</h4>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• O regime tributário afeta o cálculo de impostos e obrigações acessórias</li>
                <li>• Simples Nacional: Regime simplificado para pequenas empresas</li>
                <li>• Lucro Presumido: Tributação baseada em presunção de lucro</li>
                <li>• Lucro Real: Tributação sobre o lucro efetivo da empresa</li>
              </ul>
            </div>
          </div>
        )}

        {/* Configurações NF-e */}
        {activeTab === 'nfe' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Configurações de NF-e</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ambiente
                </label>
                <select
                  value={settings.nfe_settings?.environment || 'HOMOLOGACAO'}
                  onChange={(e) => updateSettings('nfe_settings.environment', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="HOMOLOGACAO">Homologação</option>
                  <option value="PRODUCAO">Produção</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Número Sequencial
                </label>
                <input
                  type="number"
                  value={settings.nfe_settings?.sequence_number || 1}
                  onChange={(e) => updateSettings('nfe_settings.sequence_number', parseInt(e.target.value) || 1)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Certificado Digital (Caminho)
                </label>
                <input
                  type="text"
                  value={settings.nfe_settings?.certificate_path || ''}
                  onChange={(e) => updateSettings('nfe_settings.certificate_path', e.target.value)}
                  placeholder="/caminho/para/certificado.pfx"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Senha do Certificado
                </label>
                <input
                  type="password"
                  value={settings.nfe_settings?.certificate_password || ''}
                  onChange={(e) => updateSettings('nfe_settings.certificate_password', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <h4 className="font-medium text-yellow-900 mb-2">Atenção</h4>
              <ul className="text-sm text-yellow-800 space-y-1">
                <li>• Sempre teste em ambiente de homologação antes de usar em produção</li>
                <li>• Mantenha o certificado digital sempre atualizado</li>
                <li>• A senha do certificado é criptografada e armazenada com segurança</li>
                <li>• Consulte a SEFAZ do seu estado para configurações específicas</li>
              </ul>
            </div>
          </div>
        )}

        {/* Configurações Contábeis */}
        {activeTab === 'accounting' && (
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900">Configurações Contábeis</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Início do Exercício Fiscal
                </label>
                <input
                  type="text"
                  value={settings.accounting_settings?.fiscal_year_start || '01-01'}
                  onChange={(e) => updateSettings('accounting_settings.fiscal_year_start', e.target.value)}
                  placeholder="MM-DD (ex: 01-01)"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Método de Depreciação
                </label>
                <select
                  value={settings.accounting_settings?.depreciation_method || 'LINEAR'}
                  onChange={(e) => updateSettings('accounting_settings.depreciation_method', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="LINEAR">Linear</option>
                  <option value="ACELERADA">Acelerada</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Método de Avaliação de Estoque
                </label>
                <select
                  value={settings.accounting_settings?.inventory_method || 'MEDIA_PONDERADA'}
                  onChange={(e) => updateSettings('accounting_settings.inventory_method', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="FIFO">PEPS (Primeiro a Entrar, Primeiro a Sair)</option>
                  <option value="LIFO">UEPS (Último a Entrar, Primeiro a Sair)</option>
                  <option value="MEDIA_PONDERADA">Média Ponderada</option>
                </select>
              </div>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-900 mb-2">Conformidade Contábil</h4>
              <ul className="text-sm text-green-800 space-y-1">
                <li>• Sistema compatível com ECD/SPED Contábil</li>
                <li>• Plano de contas baseado no padrão brasileiro</li>
                <li>• Lançamentos automáticos seguem princípios contábeis</li>
                <li>• Demonstrativos gerados conforme NBC TG</li>
              </ul>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}