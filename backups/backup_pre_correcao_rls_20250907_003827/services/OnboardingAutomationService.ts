import { supabase } from '../lib/supabase';
import { BrasilAPIService } from './BrasilAPIService';

/**
 * Serviço de Automação de Onboarding
 * Orquestra todo o processo de configuração automática de novas clínicas
 */

export interface OnboardingAutomatedData {
  // Etapa 1: CNPJ
  cnpj: string;
  razao_social: string;
  nome_fantasia: string;
  cnae_principal: string;
  cnae_descricao: string;
  endereco_completo: any;
  situacao_fiscal: string;
  
  // Etapa 2: Fiscal
  regime_tributario: 'MEI' | 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  municipio_ibge_code: string;
  municipio_nome: string;
  uf: string;
  iss_aliquota: number;
  anexo_simples: 'III' | 'V';
  cfop_padrao: string;
  
  // Etapa 3: Certificado Digital
  certificado_digital?: File;
  certificado_senha?: string;
  certificado_valido_ate?: string;
  certificado_cn?: string;
  sefaz_ambiente: 'HOMOLOGACAO' | 'PRODUCAO';
  
  // Etapa 4: Especialidades
  especialidades: ('ODONTOLOGIA' | 'MEDICINA' | 'FISIOTERAPIA' | 'FONOAUDIOLOGIA' | 'PSICOLOGIA')[];
  servicos_tuss_importados: string[];
  centros_resultado_criados: string[];
  
  // Etapa 5: Admin
  admin_nome: string;
  admin_sobrenome: string;
  admin_cpf: string;
  admin_email: string;
  admin_telefone: string;
  admin_credencial: string;
  admin_especialidade_principal: string;
  
  // Etapa 6: Bancário
  banco_principal_codigo: string;
  banco_principal_nome: string;
  conta_numero: string;
  conta_tipo: 'CORRENTE' | 'POUPANCA';
  pix_key: string;
  pix_key_type: 'CPF' | 'CNPJ' | 'EMAIL' | 'TELEFONE';
  
  // Status
  etapa_atual: number;
  configuracao_completa: boolean;
  tenant_id?: string;
  ready_for_use: boolean;
}

export class OnboardingAutomationService {
  
  /**
   * ETAPA 1: Automação completa por CNPJ
   */
  static async autoConfigureByCNPJ(cnpj: string): Promise<Partial<OnboardingAutomatedData>> {
    console.log('🔍 Iniciando configuração automática por CNPJ:', cnpj);
    
    try {
      // 1. Validar e consultar CNPJ
      if (!BrasilAPIService.validarCNPJ(cnpj)) {
        throw new Error('CNPJ inválido');
      }
      
      const dadosCNPJ = await BrasilAPIService.consultaCNPJ(cnpj);
      console.log('✅ Dados CNPJ obtidos:', dadosCNPJ.razao_social);
      
      // 2. Identificar especialidade por CNAE
      const especialidadeSugerida = this.mapCNAEToSpecialty(dadosCNPJ.cnae_principal);
      
      // 3. Consultar dados do município
      const municipioData = await this.getMunicipioByName(dadosCNPJ.endereco.cidade, dadosCNPJ.endereco.uf);
      
      // 4. Sugerir regime tributário (baseado em porte)
      const regimeSugerido = this.suggestTaxRegime(dadosCNPJ.porte_empresa);
      
      // 5. Configurar CFOP padrão
      const cfopPadrao = this.getCFOPByActivity(dadosCNPJ.cnae_principal);
      
      return {
        cnpj: BrasilAPIService.formatarCNPJ(cnpj),
        razao_social: dadosCNPJ.razao_social,
        nome_fantasia: dadosCNPJ.nome_fantasia,
        cnae_principal: dadosCNPJ.cnae_principal,
        cnae_descricao: dadosCNPJ.cnae_descricao,
        endereco_completo: dadosCNPJ.endereco,
        situacao_fiscal: dadosCNPJ.situacao,
        
        // Configurações automáticas
        regime_tributario: regimeSugerido.regime as any,
        municipio_ibge_code: municipioData.codigo_ibge,
        municipio_nome: municipioData.nome,
        uf: dadosCNPJ.endereco.uf,
        iss_aliquota: municipioData.iss_rate,
        anexo_simples: regimeSugerido.anexo as any,
        cfop_padrao: cfopPadrao,
        
        // Especialidades sugeridas
        especialidades: [especialidadeSugerida],
        
        etapa_atual: 2,
        configuracao_completa: false,
        ready_for_use: false
      };
      
    } catch (error) {
      console.error('❌ Erro na configuração automática:', error);
      throw error;
    }
  }
  
  /**
   * Mapear CNAE para especialidade
   */
  private static mapCNAEToSpecialty(cnae: string): 'ODONTOLOGIA' | 'MEDICINA' | 'FISIOTERAPIA' | 'FONOAUDIOLOGIA' | 'PSICOLOGIA' {
    const cnaeMap: Record<string, any> = {
      '8640-2': 'ODONTOLOGIA', // Atividade odontológica
      '8630-5': 'MEDICINA',    // Atividade médica
      '8650-0/02': 'FISIOTERAPIA', // Fisioterapia
      '8650-0/04': 'FONOAUDIOLOGIA', // Fonoaudiologia  
      '8650-0/01': 'PSICOLOGIA' // Psicologia
    };
    
    // Buscar por código exato ou prefixo
    const especialidade = cnaeMap[cnae] || cnaeMap[cnae.substring(0, 7)] || cnaeMap[cnae.substring(0, 5)];
    return especialidade || 'MEDICINA'; // Default medicina
  }
  
  /**
   * Buscar dados do município
   */
  private static async getMunicipioByName(cidade: string, uf: string): Promise<any> {
    try {
      const { data } = await supabase
        .from('brazilian_cities_iss')
        .select('*')
        .ilike('city_name', `%${cidade}%`)
        .eq('state_code', uf)
        .single();
      
      return data || {
        codigo_ibge: '3550308', // São Paulo default
        nome: cidade,
        uf: uf,
        iss_rate: 0.05 // 5% default
      };
      
    } catch (error) {
      console.warn('⚠️ Município não encontrado, usando padrão São Paulo');
      return {
        codigo_ibge: '3550308',
        nome: 'São Paulo',
        uf: 'SP',
        iss_rate: 0.05
      };
    }
  }
  
  /**
   * Sugerir regime tributário por porte
   */
  private static suggestTaxRegime(porteEmpresa: string): { regime: string; anexo?: string; observacao: string } {
    const porteMap: Record<string, any> = {
      'MICRO': { regime: 'MEI', observacao: 'Microempreendedor Individual' },
      'PEQUENO': { regime: 'SIMPLES_NACIONAL', anexo: 'III', observacao: 'Simples Nacional Anexo III' },
      'MEDIO': { regime: 'LUCRO_PRESUMIDO', observacao: 'Lucro Presumido recomendado' },
      'GRANDE': { regime: 'LUCRO_REAL', observacao: 'Lucro Real obrigatório' }
    };
    
    return porteMap[porteEmpresa?.toUpperCase()] || {
      regime: 'SIMPLES_NACIONAL',
      anexo: 'III',
      observacao: 'Simples Nacional padrão para clínicas'
    };
  }
  
  /**
   * CFOP padrão por atividade
   */
  private static getCFOPByActivity(cnae: string): string {
    const cfopMap: Record<string, string> = {
      '8640-2': '5933', // Odontologia → Prestação serviços ISSQN
      '8630-5': '5933', // Medicina → Prestação serviços ISSQN
      '8650-0': '5933'  // Outros serviços saúde → Prestação serviços ISSQN
    };
    
    return cfopMap[cnae.substring(0, 7)] || cfopMap[cnae.substring(0, 5)] || '5933';
  }
  
  /**
   * ETAPA 3: Validar certificado digital
   */
  static async validateDigitalCertificate(
    certificateFile: File, 
    password: string
  ): Promise<{
    valid: boolean;
    cn_name: string;
    valid_until: string;
    issuer: string;
    can_sign: boolean;
    can_nfe: boolean;
    error?: string;
  }> {
    
    try {
      // TODO: Implementar validação real de certificado
      // Bibliotecas: node-forge, jsrsasign, crypto
      
      // Simulação para desenvolvimento
      const isValidFile = certificateFile.name.endsWith('.p12') || certificateFile.name.endsWith('.pfx');
      const hasPassword = password.length > 0;
      
      if (!isValidFile) {
        throw new Error('Arquivo deve ser .p12 ou .pfx');
      }
      
      if (!hasPassword) {
        throw new Error('Senha do certificado é obrigatória');
      }
      
      // Simulação de dados do certificado
      return {
        valid: true,
        cn_name: 'Clínica Demo Automatizada',
        valid_until: '2026-12-31',
        issuer: 'AC SERASA RFB',
        can_sign: true,
        can_nfe: true
      };
      
    } catch (error) {
      return {
        valid: false,
        cn_name: '',
        valid_until: '',
        issuer: '',
        can_sign: false,
        can_nfe: false,
        error: error.message
      };
    }
  }
  
  /**
   * ETAPA 4: Importar serviços por especialidades
   */
  static async importSpecialtyServices(
    especialidades: string[],
    tenantId: string
  ): Promise<{
    servicos_importados: number;
    centros_criados: number;
    regras_contabeis: number;
  }> {
    
    let totalServicos = 0;
    let totalCentros = 0;
    let totalRegras = 0;
    
    for (const especialidade of especialidades) {
      console.log(`📋 Importando dados para: ${especialidade}`);
      
      // 1. Importar serviços TUSS da especialidade
      const servicosImportados = await this.importTUSSBySpecialty(especialidade, tenantId);
      totalServicos += servicosImportados;
      
      // 2. Criar centro de resultado
      await this.createResultCenterBySpecialty(especialidade, tenantId);
      totalCentros++;
      
      // 3. Criar regras contábeis específicas
      await this.createAccountingRulesBySpecialty(especialidade, tenantId);
      totalRegras++;
    }
    
    return {
      servicos_importados: totalServicos,
      centros_criados: totalCentros,
      regras_contabeis: totalRegras
    };
  }
  
  /**
   * Importar serviços TUSS por especialidade
   */
  private static async importTUSSBySpecialty(especialidade: string, tenantId: string): Promise<number> {
    const servicosPorEspecialidade: Record<string, any[]> = {
      'ODONTOLOGIA': [
        { codigo: '01.01.01.01-4', nome: 'Consulta Odontológica', valor: 80.00 },
        { codigo: '01.01.01.02-2', nome: 'Consulta Odontológica de Urgência', valor: 120.00 },
        { codigo: '01.01.01.03-0', nome: 'Consulta Odontológica de Retorno', valor: 50.00 },
        { codigo: '01.02.01.01-8', nome: 'Restauração de Amálgama', valor: 150.00 },
        { codigo: '01.02.01.02-6', nome: 'Restauração de Resina Composta', valor: 200.00 }
      ],
      'MEDICINA': [
        { codigo: '10.01.01.01-2', nome: 'Consulta Médica', valor: 150.00 },
        { codigo: '10.01.01.02-0', nome: 'Consulta Médica de Urgência', valor: 250.00 },
        { codigo: '10.01.01.03-9', nome: 'Consulta Médica de Retorno', valor: 100.00 }
      ],
      'FISIOTERAPIA': [
        { codigo: '40.01.01.01-5', nome: 'Sessão de Fisioterapia', valor: 80.00 },
        { codigo: '40.01.01.02-3', nome: 'Avaliação Fisioterapêutica', valor: 120.00 }
      ]
    };
    
    const servicos = servicosPorEspecialidade[especialidade] || [];
    
    if (servicos.length > 0) {
      const servicosParaInserir = servicos.map(servico => ({
        tenant_id: tenantId,
        tuss_code: servico.codigo,
        name: servico.nome,
        category: especialidade,
        subcategory: 'CONSULTA',
        specialty_category: especialidade.toLowerCase(),
        reference_price: servico.valor,
        clinic_price: servico.valor * 1.2, // 20% markup padrão
        duration_minutes: 60,
        complexity_level: 'MEDIUM',
        active: true
      }));
      
      const { error } = await supabase
        .from('services')
        .insert(servicosParaInserir);
      
      if (error) {
        console.error('❌ Erro ao importar serviços:', error);
        return 0;
      }
      
      console.log(`✅ ${servicos.length} serviços ${especialidade} importados`);
    }
    
    return servicos.length;
  }
  
  /**
   * Criar centro de resultado por especialidade
   */
  private static async createResultCenterBySpecialty(especialidade: string, tenantId: string): Promise<void> {
    const centroData = {
      tenant_id: tenantId,
      name: `Centro ${especialidade}`,
      code: `${especialidade.substring(0, 4).toUpperCase()}-001`,
      tuss_category: this.getTUSSCategoryBySpecialty(especialidade),
      specialty: especialidade.toLowerCase(),
      active: true
    };
    
    const { error } = await supabase
      .from('result_centers')
      .insert(centroData);
    
    if (error) {
      console.error('❌ Erro ao criar centro resultado:', error);
    } else {
      console.log(`✅ Centro resultado ${especialidade} criado`);
    }
  }
  
  /**
   * Categoria TUSS por especialidade
   */
  private static getTUSSCategoryBySpecialty(especialidade: string): string {
    const categoryMap: Record<string, string> = {
      'ODONTOLOGIA': '31', // Procedimentos odontológicos
      'MEDICINA': '10',    // Consultas médicas
      'FISIOTERAPIA': '40', // Fisioterapia
      'FONOAUDIOLOGIA': '41', // Fonoaudiologia
      'PSICOLOGIA': '42'   // Psicologia
    };
    
    return categoryMap[especialidade] || '99';
  }
  
  /**
   * Criar regras contábeis por especialidade
   */
  private static async createAccountingRulesBySpecialty(especialidade: string, tenantId: string): Promise<void> {
    const revenueAccount = this.getRevenueAccountBySpecialty(especialidade);
    
    const ruleData = {
      tenant_id: tenantId,
      trigger_event: 'VENDA_SERVICO',
      rule_name: `Venda Serviços ${especialidade}`,
      rule_description: `Contabilização automática venda de serviços ${especialidade.toLowerCase()}`,
      event_conditions: JSON.stringify({ categoria: `SERVICO_${especialidade}` }),
      journal_entries: JSON.stringify([
        {
          type: 'DEBIT',
          account_code: '1.1.2.001',
          value_formula: 'valor_total',
          description: `Duplicatas a Receber - ${especialidade}`
        },
        {
          type: 'CREDIT',
          account_code: revenueAccount,
          value_formula: 'valor_total',
          description: `Receita Serviços ${especialidade}`
        }
      ]),
      active: true,
      priority: 1
    };
    
    const { error } = await supabase
      .from('accounting_rules')
      .insert(ruleData);
    
    if (error) {
      console.error('❌ Erro ao criar regra contábil:', error);
    } else {
      console.log(`✅ Regra contábil ${especialidade} criada`);
    }
  }
  
  /**
   * Conta receita por especialidade
   */
  private static getRevenueAccountBySpecialty(especialidade: string): string {
    const accountMap: Record<string, string> = {
      'ODONTOLOGIA': '4.1.1.001',    // Receita Serviços Odontológicos
      'MEDICINA': '4.1.1.002',       // Receita Serviços Médicos
      'FISIOTERAPIA': '4.1.1.003',   // Receita Serviços Fisioterapia
      'FONOAUDIOLOGIA': '4.1.1.004', // Receita Serviços Fonoaudiologia
      'PSICOLOGIA': '4.1.1.005'      // Receita Serviços Psicologia
    };
    
    return accountMap[especialidade] || '4.1.1.001';
  }
  
  /**
   * ETAPA 6: Configurar dados bancários
   */
  static async setupBankingConfiguration(
    tenantId: string,
    bankData: {
      banco_codigo: string;
      conta_numero: string;
      conta_tipo: string;
      pix_key: string;
    }
  ): Promise<void> {
    
    // 1. Buscar dados do banco
    const { data: bankInfo } = await supabase
      .from('brazilian_banks')
      .select('*')
      .eq('bank_code', bankData.banco_codigo)
      .single();
    
    // 2. Criar conta bancária
    const contaData = {
      tenant_id: tenantId,
      bank_name: bankInfo?.bank_full_name || `Banco ${bankData.banco_codigo}`,
      account_number: bankData.conta_numero,
      account_type: bankData.conta_tipo,
      initial_balance: 0,
      current_balance: 0,
      pix_key: bankData.pix_key,
      active: true
    };
    
    const { error } = await supabase
      .from('bank_accounts')
      .insert(contaData);
    
    if (error) {
      console.error('❌ Erro ao criar conta bancária:', error);
      throw error;
    }
    
    console.log('✅ Configuração bancária criada');
  }
  
  /**
   * FUNÇÃO PRINCIPAL: Provisionar tenant completo automatizado
   */
  static async provisionAutomatedTenant(onboardingData: OnboardingAutomatedData): Promise<{
    tenant_id: string;
    admin_user_id: string;
    configuration_summary: any;
    ready_for_use: boolean;
  }> {
    
    console.log('🚀 Iniciando provisionamento automatizado...');
    const tenantId = crypto.randomUUID();
    
    try {
      // 1. Criar tenant com dados automáticos
      await this.createTenantWithAutomation(tenantId, onboardingData);
      
      // 2. Replicar dados do tenant modelo
      await this.replicateModelTenant(tenantId);
      
      // 3. Configurar fiscal automático
      await this.setupAutomatedFiscalConfig(tenantId, onboardingData);
      
      // 4. Importar dados por especialidades
      const importResult = await this.importSpecialtyServices(onboardingData.especialidades, tenantId);
      
      // 5. Criar usuário admin
      const adminUserId = await this.createAdminUser(tenantId, onboardingData);
      
      // 6. Configurar bancário
      await this.setupBankingConfiguration(tenantId, {
        banco_codigo: onboardingData.banco_principal_codigo,
        conta_numero: onboardingData.conta_numero,
        conta_tipo: onboardingData.conta_tipo,
        pix_key: onboardingData.pix_key
      });
      
      // 7. Configurar certificado digital (se fornecido)
      if (onboardingData.certificado_digital) {
        await this.setupDigitalCertificate(tenantId, onboardingData);
      }
      
      // 8. Marcar como configurado
      await this.markTenantAsReady(tenantId);
      
      console.log('🎉 Provisionamento automatizado concluído!');
      
      return {
        tenant_id: tenantId,
        admin_user_id: adminUserId,
        configuration_summary: {
          regime_tributario: onboardingData.regime_tributario,
          especialidades: onboardingData.especialidades,
          servicos_importados: importResult.servicos_importados,
          centros_resultado: importResult.centros_criados,
          certificado_configurado: !!onboardingData.certificado_digital
        },
        ready_for_use: true
      };
      
    } catch (error) {
      console.error('❌ Erro no provisionamento:', error);
      
      // Rollback em caso de erro
      await this.rollbackTenant(tenantId);
      throw error;
    }
  }
  
  /**
   * Criar tenant com dados automáticos
   */
  private static async createTenantWithAutomation(tenantId: string, data: OnboardingAutomatedData): Promise<void> {
    const tenantData = {
      id: tenantId,
      name: data.razao_social,
      cnpj: data.cnpj.replace(/\D/g, ''),
      email: data.admin_email,
      phone: data.admin_telefone,
      address: JSON.stringify(data.endereco_completo),
      cnae: data.cnae_principal,
      tax_regime: data.regime_tributario,
      ie: '', // Inscrição estadual (se aplicável)
      im: '', // Inscrição municipal
      specialty_focus: data.especialidades,
      onboarding_completed: true,
      active: true
    };
    
    const { error } = await supabase
      .from('tenants')
      .insert(tenantData);
    
    if (error) {
      console.error('❌ Erro ao criar tenant:', error);
      throw error;
    }
    
    console.log('✅ Tenant criado com dados automáticos');
  }
  
  /**
   * Replicar dados do tenant modelo
   */
  private static async replicateModelTenant(tenantId: string): Promise<void> {
    const MODELO_TENANT_ID = '00000000-0000-0000-0000-000000000001';
    
    console.log('📋 Replicando dados do tenant modelo...');
    
    // 1. Replicar plano de contas
    const { data: chartAccounts } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('tenant_id', MODELO_TENANT_ID);
    
    if (chartAccounts && chartAccounts.length > 0) {
      const newAccounts = chartAccounts.map(account => ({
        ...account,
        id: crypto.randomUUID(),
        tenant_id: tenantId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      
      await supabase.from('chart_of_accounts').insert(newAccounts);
      console.log(`✅ ${newAccounts.length} contas contábeis replicadas`);
    }
    
    // 2. Replicar templates de contrato
    const { data: templates } = await supabase
      .from('contract_templates')
      .select('*')
      .eq('tenant_id', MODELO_TENANT_ID);
    
    if (templates && templates.length > 0) {
      const newTemplates = templates.map(template => ({
        ...template,
        id: crypto.randomUUID(),
        tenant_id: tenantId,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }));
      
      await supabase.from('contract_templates').insert(newTemplates);
      console.log(`✅ ${newTemplates.length} templates contrato replicados`);
    }
  }
  
  /**
   * Configuração fiscal automática
   */
  private static async setupAutomatedFiscalConfig(tenantId: string, data: OnboardingAutomatedData): Promise<void> {
    // 1. Criar configuração fiscal da clínica
    const fiscalSettings = {
      tenant_id: tenantId,
      cnpj: data.cnpj.replace(/\D/g, ''),
      cnae_principal: data.cnae_principal,
      cnae_descricao: data.cnae_descricao,
      municipio_ibge_code: data.municipio_ibge_code,
      municipio_nome: data.municipio_nome,
      uf: data.uf,
      regime_tributario: data.regime_tributario,
      optante_simples: data.regime_tributario === 'SIMPLES_NACIONAL' || data.regime_tributario === 'MEI',
      simples_anexo: data.anexo_simples,
      iss_aliquota: data.iss_aliquota,
      configuracao_completa: true
    };
    
    await supabase.from('clinic_fiscal_settings').insert(fiscalSettings);
    
    // 2. Configurar tributos automáticos
    const taxConfigs = [
      {
        tenant_id: tenantId,
        cfop_code: data.cfop_padrao,
        tax_type: 'ISS',
        tax_rate: data.iss_aliquota,
        withholding_required: false,
        tax_account_code: '2.1.4.003'
      }
    ];
    
    await supabase.from('tax_configurations').insert(taxConfigs);
    
    console.log('✅ Configuração fiscal automática aplicada');
  }
  
  /**
   * Criar usuário admin
   */
  private static async createAdminUser(tenantId: string, data: OnboardingAutomatedData): Promise<string> {
    // TODO: Implementar criação usuário via Supabase Auth
    // Por enquanto, simular ID
    const adminId = crypto.randomUUID();
    
    const profileData = {
      id: adminId,
      tenant_id: tenantId,
      first_name: data.admin_nome,
      last_name: data.admin_sobrenome,
      email: data.admin_email,
      cpf: data.admin_cpf,
      phone: data.admin_telefone,
      role: 'admin',
      specialty_type: data.admin_especialidade_principal.toLowerCase(),
      license_number: data.admin_credencial,
      license_state: data.uf,
      status: 'active'
    };
    
    const { error } = await supabase
      .from('profiles')
      .insert(profileData);
    
    if (error) {
      console.error('❌ Erro ao criar admin:', error);
      throw error;
    }
    
    console.log('✅ Usuário admin criado');
    return adminId;
  }
  
  /**
   * Marcar tenant como pronto
   */
  private static async markTenantAsReady(tenantId: string): Promise<void> {
    await supabase
      .from('tenants')
      .update({
        onboarding_completed: true,
        active: true,
        settings: JSON.stringify({
          automated_onboarding: true,
          configured_at: new Date().toISOString(),
          ready_for_use: true
        })
      })
      .eq('id', tenantId);
    
    console.log('✅ Tenant marcado como pronto para uso');
  }
  
  /**
   * Rollback em caso de erro
   */
  private static async rollbackTenant(tenantId: string): Promise<void> {
    console.log('🔄 Executando rollback do tenant...');
    
    try {
      // Remover dados criados (ordem reversa)
      await supabase.from('accounting_rules').delete().eq('tenant_id', tenantId);
      await supabase.from('result_centers').delete().eq('tenant_id', tenantId);
      await supabase.from('services').delete().eq('tenant_id', tenantId);
      await supabase.from('tax_configurations').delete().eq('tenant_id', tenantId);
      await supabase.from('clinic_fiscal_settings').delete().eq('tenant_id', tenantId);
      await supabase.from('bank_accounts').delete().eq('tenant_id', tenantId);
      await supabase.from('contract_templates').delete().eq('tenant_id', tenantId);
      await supabase.from('chart_of_accounts').delete().eq('tenant_id', tenantId);
      await supabase.from('profiles').delete().eq('tenant_id', tenantId);
      await supabase.from('tenants').delete().eq('id', tenantId);
      
      console.log('✅ Rollback concluído');
      
    } catch (rollbackError) {
      console.error('❌ Erro no rollback:', rollbackError);
    }
  }
  
  /**
   * Validar conectividade final
   */
  static async validateFinalConnectivity(tenantId: string): Promise<{
    sefaz_connected: boolean;
    asaas_connected: boolean;
    database_ready: boolean;
    ready_for_use: boolean;
  }> {
    
    try {
      // 1. Testar conectividade SEFAZ (simulado)
      const sefazOK = true; // TODO: implementar teste real
      
      // 2. Testar ASAAS (simulado)
      const asaasOK = true; // TODO: implementar teste real
      
      // 3. Validar dados no banco
      const { count } = await supabase
        .from('chart_of_accounts')
        .select('*', { count: 'exact', head: true })
        .eq('tenant_id', tenantId);
      
      const databaseOK = (count || 0) > 100; // Pelo menos 100 contas
      
      const readyForUse = sefazOK && databaseOK;
      
      return {
        sefaz_connected: sefazOK,
        asaas_connected: asaasOK,
        database_ready: databaseOK,
        ready_for_use: readyForUse
      };
      
    } catch (error) {
      console.error('❌ Erro na validação final:', error);
      return {
        sefaz_connected: false,
        asaas_connected: false,
        database_ready: false,
        ready_for_use: false
      };
    }
  }
}
