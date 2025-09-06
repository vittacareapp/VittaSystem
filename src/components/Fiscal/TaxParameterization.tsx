import React, { useState, useEffect } from 'react';
import { Building2, Calculator, MapPin, FileText, Save, AlertTriangle, CheckCircle } from 'lucide-react';
import { BrasilAPIService } from '../../services/BrasilAPIService';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface ClinicFiscalSettings {
  cnpj: string;
  inscricao_municipal: string;
  cnae_principal: string;
  cnae_descricao: string;
  municipio_ibge_code: string;
  municipio_nome: string;
  uf: string;
  regime_tributario: 'MEI' | 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  optante_simples: boolean;
  simples_anexo: 'I' | 'II' | 'III' | 'IV' | 'V';
  iss_aliquota: number;
  configuracao_completa: boolean;
}

export default function TaxParameterization() {
  const { user } = useAuth();
  const [settings, setSettings] = useState<ClinicFiscalSettings>({
    cnpj: '',
    inscricao_municipal: '',
    cnae_principal: '8640-2/01',
    cnae_descricao: 'Atividade odontológica com procedimentos cirúrgicos',
    municipio_ibge_code: '3550308',
    municipio_nome: 'São Paulo',
    uf: 'SP',
    regime_tributario: 'SIMPLES_NACIONAL',
    optante_simples: true,
    simples_anexo: 'III',
    iss_aliquota: 0.05,
    configuracao_completa: false
  });
  
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [cnaes, setCnaes] = useState<any[]>([]);
  const [municipios, setMunicipios] = useState<any[]>([]);
  const [previewTributos, setPreviewTributos] = useState<any>(null);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    // Recalcular preview quando configuração mudar
    calculateTaxPreview();
  }, [settings.regime_tributario, settings.iss_aliquota, settings.municipio_nome]);

  const loadData = async () => {
    try {
      setLoading(true);
      
      // Carregar configuração existente
      const { data: existingSettings } = await supabase
        .from('clinic_fiscal_settings')
        .select('*')
        .eq('tenant_id', user?.tenant_id)
        .single();
      
      if (existingSettings) {
        setSettings(existingSettings);
      }
      
      // Carregar CNAEs para clínicas
      const { data: cnaeData } = await supabase
        .from('cnae_clinicas')
        .select('*')
        .order('specialty_type, cnae_code');
      
      setCnaes(cnaeData || []);
      
      // Carregar municípios principais
      const { data: municipioData } = await supabase
        .from('brazilian_cities_iss')
        .select('*')
        .order('city_name');
      
      setMunicipios(municipioData || []);
      
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCNPJBlur = async (cnpj: string) => {
    if (cnpj.length >= 14) {
      try {
        setLoading(true);
        
        if (BrasilAPIService.validarCNPJ(cnpj)) {
          const dadosCNPJ = await BrasilAPIService.consultaCNPJ(cnpj);
          
          setSettings(prev => ({
            ...prev,
            cnpj: BrasilAPIService.formatarCNPJ(cnpj),
            cnae_principal: dadosCNPJ.cnae_principal || prev.cnae_principal,
            cnae_descricao: dadosCNPJ.cnae_descricao || prev.cnae_descricao
          }));
          
          setErrors(prev => ({ ...prev, cnpj: '' }));
        } else {
          setErrors(prev => ({ ...prev, cnpj: 'CNPJ inválido' }));
        }
        
      } catch (error) {
        setErrors(prev => ({ ...prev, cnpj: 'Erro ao consultar CNPJ' }));
      } finally {
        setLoading(false);
      }
    }
  };

  const handleMunicipioChange = (municipioCode: string) => {
    const municipio = municipios.find(m => m.ibge_code === municipioCode);
    if (municipio) {
      setSettings(prev => ({
        ...prev,
        municipio_ibge_code: municipio.ibge_code,
        municipio_nome: municipio.city_name,
        uf: municipio.state_code,
        iss_aliquota: municipio.iss_rate
      }));
    }
  };

  const calculateTaxPreview = () => {
    const valorTeste = 1000; // R$ 1.000 para preview
    
    let tributos = {
      iss: 0,
      irpj: 0,
      csll: 0,
      pis: 0,
      cofins: 0,
      das_simples: 0
    };
    
    if (settings.regime_tributario === 'SIMPLES_NACIONAL') {
      // Simples Nacional Anexo III - 6% inicial
      tributos.das_simples = valorTeste * 0.06;
      tributos.iss = valorTeste * settings.iss_aliquota;
    } else if (settings.regime_tributario === 'LUCRO_PRESUMIDO') {
      tributos.irpj = valorTeste * 0.15 * 0.32; // 15% presunção * 32% IRPJ
      tributos.csll = valorTeste * 0.32 * 0.09; // 32% presunção * 9% CSLL
      tributos.pis = valorTeste * 0.0065;
      tributos.cofins = valorTeste * 0.03;
      tributos.iss = valorTeste * settings.iss_aliquota;
    } else if (settings.regime_tributario === 'MEI') {
      tributos.das_simples = 67.00; // Valor fixo MEI 2025
    }
    
    setPreviewTributos({
      valor_base: valorTeste,
      tributos: tributos,
      total_tributos: Object.values(tributos).reduce((sum, val) => sum + val, 0)
    });
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setErrors({});
      
      // Validações
      if (!settings.cnpj) {
        setErrors(prev => ({ ...prev, cnpj: 'CNPJ é obrigatório' }));
        return;
      }
      
      if (!BrasilAPIService.validarCNPJ(settings.cnpj)) {
        setErrors(prev => ({ ...prev, cnpj: 'CNPJ inválido' }));
        return;
      }
      
      // Salvar configuração
      const { error } = await supabase
        .from('clinic_fiscal_settings')
        .upsert({
          tenant_id: user?.tenant_id,
          ...settings,
          configuracao_completa: true
        });
      
      if (error) throw error;
      
      // Atualizar configurações fiscais baseadas na configuração
      await updateTaxConfigurations();
      
      alert('Configuração fiscal salva com sucesso!');
      
    } catch (error) {
      console.error('Erro ao salvar:', error);
      setErrors({ general: 'Erro ao salvar configuração fiscal' });
    } finally {
      setSaving(false);
    }
  };

  const updateTaxConfigurations = async () => {
    // Atualizar alíquota ISS baseada no município
    await supabase
      .from('tax_configurations')
      .update({ tax_rate: settings.iss_aliquota })
      .eq('tenant_id', user?.tenant_id)
      .eq('tax_type', 'ISS');
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Parametrização Fiscal da Clínica
        </h2>
        <p className="text-gray-600">
          Configure os dados fiscais da clínica para cálculos automáticos de tributos
        </p>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 space-y-8">
        
        {/* Dados da Empresa */}
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Building2 className="h-5 w-5 mr-2 text-blue-600" />
            Dados da Empresa
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                CNPJ *
              </label>
              <input
                type="text"
                value={settings.cnpj}
                onChange={(e) => setSettings(prev => ({ ...prev, cnpj: e.target.value }))}
                onBlur={(e) => handleCNPJBlur(e.target.value)}
                placeholder="00.000.000/0000-00"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 ${
                  errors.cnpj ? 'border-red-500' : 'border-gray-300'
                }`}
              />
              {errors.cnpj && <p className="text-red-500 text-xs mt-1">{errors.cnpj}</p>}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Inscrição Municipal
              </label>
              <input
                type="text"
                value={settings.inscricao_municipal}
                onChange={(e) => setSettings(prev => ({ ...prev, inscricao_municipal: e.target.value }))}
                placeholder="123456789"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </section>

        {/* CNAE e Atividade */}
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <FileText className="h-5 w-5 mr-2 text-green-600" />
            Atividade da Clínica
          </h3>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              CNAE Principal *
            </label>
            <select
              value={settings.cnae_principal}
              onChange={(e) => {
                const cnae = cnaes.find(c => c.cnae_code === e.target.value);
                setSettings(prev => ({
                  ...prev,
                  cnae_principal: e.target.value,
                  cnae_descricao: cnae?.cnae_description || ''
                }));
              }}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {cnaes.map((cnae) => (
                <option key={cnae.cnae_code} value={cnae.cnae_code}>
                  {cnae.cnae_code} - {cnae.cnae_description}
                </option>
              ))}
            </select>
            <p className="text-xs text-gray-500 mt-1">{settings.cnae_descricao}</p>
          </div>
        </section>

        {/* Localização */}
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <MapPin className="h-5 w-5 mr-2 text-purple-600" />
            Localização
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Município *
              </label>
              <select
                value={settings.municipio_ibge_code}
                onChange={(e) => handleMunicipioChange(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              >
                {municipios.map((municipio) => (
                  <option key={municipio.ibge_code} value={municipio.ibge_code}>
                    {municipio.city_name}/{municipio.state_code}
                  </option>
                ))}
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Alíquota ISS Municipal
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="number"
                  step="0.01"
                  min="0.02"
                  max="0.05"
                  value={(settings.iss_aliquota * 100).toFixed(2)}
                  onChange={(e) => setSettings(prev => ({ 
                    ...prev, 
                    iss_aliquota: parseFloat(e.target.value) / 100 
                  }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
                <span className="text-gray-500">%</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Alíquota ISS para serviços de saúde em {settings.municipio_nome}
              </p>
            </div>
          </div>
        </section>

        {/* Regime Tributário */}
        <section>
          <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
            <Calculator className="h-5 w-5 mr-2 text-orange-600" />
            Regime Tributário
          </h3>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { value: 'MEI', label: 'MEI', desc: 'Até R$ 81 mil/ano' },
              { value: 'SIMPLES_NACIONAL', label: 'Simples Nacional', desc: 'Até R$ 4,8 milhões/ano' },
              { value: 'LUCRO_PRESUMIDO', label: 'Lucro Presumido', desc: 'Até R$ 78 milhões/ano' },
              { value: 'LUCRO_REAL', label: 'Lucro Real', desc: 'Acima R$ 78 milhões/ano' }
            ].map((regime) => (
              <div
                key={regime.value}
                onClick={() => setSettings(prev => ({ 
                  ...prev, 
                  regime_tributario: regime.value as any,
                  optante_simples: regime.value === 'SIMPLES_NACIONAL' || regime.value === 'MEI'
                }))}
                className={`p-4 border-2 rounded-lg cursor-pointer transition-colors ${
                  settings.regime_tributario === regime.value
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
              >
                <div className="font-medium text-gray-900">{regime.label}</div>
                <div className="text-xs text-gray-500 mt-1">{regime.desc}</div>
              </div>
            ))}
          </div>
          
          {settings.regime_tributario === 'SIMPLES_NACIONAL' && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-900 mb-2">Simples Nacional - Anexo III</h4>
              <p className="text-sm text-blue-700">
                Serviços de saúde enquadram-se no Anexo III com alíquotas de 6% a 33% 
                conforme faturamento dos últimos 12 meses.
              </p>
            </div>
          )}
        </section>

        {/* Preview Cálculo Tributos */}
        {previewTributos && (
          <section>
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Calculator className="h-5 w-5 mr-2 text-green-600" />
              Preview Cálculo Tributos
            </h3>
            
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <div className="font-medium text-gray-700">Valor Base</div>
                  <div className="text-lg font-bold text-gray-900">
                    {formatCurrency(previewTributos.valor_base)}
                  </div>
                </div>
                
                {settings.regime_tributario === 'SIMPLES_NACIONAL' && (
                  <div>
                    <div className="font-medium text-gray-700">DAS Simples</div>
                    <div className="text-lg font-bold text-blue-600">
                      {formatCurrency(previewTributos.tributos.das_simples)}
                    </div>
                  </div>
                )}
                
                <div>
                  <div className="font-medium text-gray-700">ISS Municipal</div>
                  <div className="text-lg font-bold text-purple-600">
                    {formatCurrency(previewTributos.tributos.iss)}
                  </div>
                </div>
                
                <div>
                  <div className="font-medium text-gray-700">Total Tributos</div>
                  <div className="text-lg font-bold text-red-600">
                    {formatCurrency(previewTributos.total_tributos)}
                  </div>
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Botões */}
        <div className="flex justify-end space-x-4 pt-6 border-t border-gray-200">
          <button
            onClick={() => calculateTaxPreview()}
            className="px-4 py-2 text-blue-600 border border-blue-600 rounded-lg hover:bg-blue-50 transition-colors"
          >
            Recalcular Preview
          </button>
          
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg flex items-center space-x-2 transition-colors"
          >
            {saving ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="h-4 w-4" />
            )}
            <span>{saving ? 'Salvando...' : 'Salvar Configuração'}</span>
          </button>
        </div>
      </div>

      {/* Status Configuração */}
      <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          {settings.configuracao_completa ? (
            <CheckCircle className="h-5 w-5 mr-2 text-green-600" />
          ) : (
            <AlertTriangle className="h-5 w-5 mr-2 text-orange-600" />
          )}
          Status da Configuração
        </h3>
        
        <div className="space-y-2 text-sm">
          <div className="flex items-center justify-between">
            <span>CNPJ configurado</span>
            <span className={settings.cnpj ? 'text-green-600' : 'text-red-600'}>
              {settings.cnpj ? '✅ Sim' : '❌ Não'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>CNAE definido</span>
            <span className={settings.cnae_principal ? 'text-green-600' : 'text-red-600'}>
              {settings.cnae_principal ? '✅ Sim' : '❌ Não'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Município configurado</span>
            <span className={settings.municipio_nome ? 'text-green-600' : 'text-red-600'}>
              {settings.municipio_nome ? '✅ Sim' : '❌ Não'}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span>Regime tributário</span>
            <span className="text-blue-600 font-medium">
              {settings.regime_tributario}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
