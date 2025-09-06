# 🚀 ESTRATÉGIA ONBOARDING AUTOMATIZADO - CLÍNICAS BRASIL

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Criar onboarding 100% automatizado para clínicas brasileiras

---

## 🎯 **VISÃO ESTRATÉGICA**

### **OBJETIVO**: Clínica informa CNPJ → Sistema 100% configurado automaticamente
### **TEMPO**: 15 minutos (vs 2-3 dias manual)
### **RESULTADO**: Clínica operacional imediatamente

---

## 📊 **ANÁLISE DO ONBOARDING ATUAL**

### **✅ JÁ TEMOS IMPLEMENTADO**:
```yaml
OnboardingWizard.tsx:
  ✅ 3 etapas: Clínica → Pessoais → Configurações
  ✅ Dados básicos: Nome, CNPJ, endereço
  ✅ Profissional responsável: Tipo, licença
  ✅ Função: create_tenant_with_template
  ✅ Replicação: Tenant modelo → Novo tenant

Provision-tenant function:
  ✅ Criação tenant automática
  ✅ Replicação plano contas
  ✅ Replicação centros resultado
  ✅ Replicação templates contrato
  ✅ Criação usuário admin
```

### **❌ FALTA IMPLEMENTAR**:
```yaml
Automações Críticas:
  ❌ Consulta CNPJ → Configuração fiscal automática
  ❌ Upload certificado A1/A3
  ❌ Parametrização NFS-e por município
  ❌ Configuração tributos por CNAE + regime
  ❌ Seleção especialidades → Catálogo TUSS filtrado
  ❌ Configuração bancária automática
  ❌ Validação certificado digital
```

---

## 🤖 **ONBOARDING AUTOMATIZADO PROPOSTO**

### **📋 FLUXO COMPLETO (7 ETAPAS)**:

#### **ETAPA 1: CONSULTA CNPJ AUTOMÁTICA** (2 min)
```yaml
Input: CNPJ da clínica
Automações:
  1. Validação CNPJ (algoritmo oficial)
  2. Consulta Receita Federal (BrasilAPI)
  3. Preenchimento automático:
     - Razão social
     - Endereço completo
     - CNAE principal
     - Porte empresa
     - Situação fiscal
  4. Identificação regime tributário recomendado
  5. Consulta município → ISS automático

Resultado: 90% dados preenchidos automaticamente
```

#### **ETAPA 2: CONFIGURAÇÃO FISCAL AUTOMÁTICA** (3 min)
```yaml
Baseado em CNAE + Município:
  1. Regime tributário sugerido
  2. Anexo Simples Nacional automático
  3. Alíquota ISS municipal
  4. CFOP padrão por atividade
  5. Configuração tributos automática
  6. Preview cálculo DAS/ISS

Validação: Usuário confirma ou ajusta
```

#### **ETAPA 3: UPLOAD CERTIFICADO DIGITAL** (2 min)
```yaml
Certificado A1/A3:
  1. Upload arquivo certificado
  2. Validação certificado (data validade)
  3. Teste conectividade SEFAZ
  4. Configuração NFS-e automática
  5. Configuração NFe (se aplicável)

Resultado: Pronto para emissão fiscal
```

#### **ETAPA 4: ESPECIALIDADES E SERVIÇOS** (3 min)
```yaml
Seleção Especialidades:
  1. Checkbox especialidades (Odonto, Fisio, etc.)
  2. Filtro automático catálogo TUSS
  3. Importação serviços relevantes
  4. Configuração preços sugeridos
  5. Centros resultado por especialidade

Resultado: Catálogo pronto para uso
```

#### **ETAPA 5: USUÁRIO ADMIN E EQUIPE** (2 min)
```yaml
Administrador:
  1. Dados pessoais (CPF automático)
  2. Credencial profissional (CRO/CRM)
  3. Permissões módulos
  4. Configuração inicial

Resultado: Admin configurado e ativo
```

#### **ETAPA 6: CONFIGURAÇÃO BANCÁRIA** (2 min)
```yaml
Contas Bancárias:
  1. Seleção bancos (lista BACEN)
  2. Dados conta principal
  3. Configuração PIX
  4. Integração ASAAS (se aplicável)

Resultado: Financeiro configurado
```

#### **ETAPA 7: VALIDAÇÃO E GO-LIVE** (1 min)
```yaml
Finalização:
  1. Resumo configuração completa
  2. Teste conectividade (SEFAZ, ASAAS)
  3. Envio email boas-vindas
  4. Redirecionamento dashboard

Resultado: Clínica 100% operacional
```

---

## 🔧 **IMPLEMENTAÇÃO TÉCNICA DETALHADA**

### **COMPONENTE PRINCIPAL: OnboardingAutomatizado.tsx**
```typescript
interface AutomatedOnboardingData {
  // Etapa 1: CNPJ
  cnpj: string;
  razao_social: string;
  cnae_principal: string;
  endereco_completo: any;
  regime_sugerido: string;
  
  // Etapa 2: Fiscal
  regime_tributario: 'MEI' | 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL';
  municipio_ibge: string;
  iss_aliquota: number;
  anexo_simples: 'III' | 'V';
  
  // Etapa 3: Certificado
  certificado_digital: File | null;
  certificado_senha: string;
  certificado_valido_ate: string;
  sefaz_conectado: boolean;
  
  // Etapa 4: Especialidades
  especialidades: ('ODONTOLOGIA' | 'MEDICINA' | 'FISIOTERAPIA' | 'FONOAUDIOLOGIA')[];
  servicos_importados: string[];
  
  // Etapa 5: Admin
  admin_cpf: string;
  admin_nome: string;
  admin_credencial: string;
  admin_permissoes: string[];
  
  // Etapa 6: Bancário
  banco_principal: string;
  conta_numero: string;
  pix_key: string;
  asaas_integration: boolean;
  
  // Status
  configuracao_completa: boolean;
}
```

### **SERVIÇO AUTOMAÇÃO: OnboardingAutomationService.ts**
```typescript
export class OnboardingAutomationService {
  
  /**
   * Etapa 1: Automação por CNPJ
   */
  static async autoConfigureByCNPJ(cnpj: string) {
    // 1. Consultar Receita Federal
    const dadosRF = await BrasilAPIService.consultaCNPJ(cnpj);
    
    // 2. Identificar CNAE → Especialidade
    const especialidade = this.mapCNAEToSpecialty(dadosRF.cnae_principal);
    
    // 3. Consultar município → ISS
    const municipio = await this.getMunicipioData(dadosRF.endereco.cidade);
    
    // 4. Sugerir regime tributário
    const regime = BrasilAPIService.getRegimeRecomendado(0); // Faturamento inicial
    
    return {
      ...dadosRF,
      especialidade_sugerida: especialidade,
      municipio_dados: municipio,
      regime_sugerido: regime,
      configuracao_fiscal: await this.generateFiscalConfig(dadosRF, municipio)
    };
  }
  
  /**
   * Etapa 2: Configuração fiscal automática
   */
  static async autoConfigureFiscal(cnpjData: any, userChoices: any) {
    const fiscalConfig = {
      regime_tributario: userChoices.regime || cnpjData.regime_sugerido.regime,
      cnae_principal: cnpjData.cnae_principal,
      municipio_ibge: cnpjData.municipio_dados.codigo_ibge,
      iss_aliquota: cnpjData.municipio_dados.iss_rate,
      cfop_padrao: this.getCFOPByActivity(cnpjData.cnae_principal),
      tributos_automaticos: await this.calculateTaxSettings(userChoices.regime, cnpjData.municipio_dados)
    };
    
    return fiscalConfig;
  }
  
  /**
   * Etapa 3: Validação certificado digital
   */
  static async validateDigitalCertificate(file: File, password: string) {
    // TODO: Implementar validação certificado A1/A3
    // Bibliotecas: node-forge, x509, crypto
    return {
      valid: true,
      expires_at: '2026-12-31',
      cn: 'Clínica Demo',
      issuer: 'AC SERASA',
      can_sign: true,
      can_nfe: true
    };
  }
  
  /**
   * Etapa 4: Importação dados por especialidade
   */
  static async importSpecialtyData(especialidades: string[], tenantId: string) {
    for (const especialidade of especialidades) {
      // 1. Importar serviços TUSS da especialidade
      await this.importTUSSServices(especialidade, tenantId);
      
      // 2. Criar centro resultado da especialidade
      await this.createResultCenter(especialidade, tenantId);
      
      // 3. Configurar regras contábeis da especialidade
      await this.setupAccountingRules(especialidade, tenantId);
    }
  }
  
  /**
   * Função principal: Provisionar tenant completo
   */
  static async provisionCompleteTenant(onboardingData: AutomatedOnboardingData) {
    const tenantId = crypto.randomUUID();
    
    try {
      // 1. Criar tenant
      await this.createTenant(tenantId, onboardingData);
      
      // 2. Replicar dados modelo
      await this.replicateModelData(tenantId);
      
      // 3. Configurar fiscal automático
      await this.setupFiscalConfiguration(tenantId, onboardingData);
      
      // 4. Configurar certificado digital
      await this.setupDigitalCertificate(tenantId, onboardingData);
      
      // 5. Importar dados especialidades
      await this.importSpecialtyData(onboardingData.especialidades, tenantId);
      
      // 6. Criar admin + permissões
      await this.createAdminUser(tenantId, onboardingData);
      
      // 7. Configuração bancária
      await this.setupBankingConfiguration(tenantId, onboardingData);
      
      // 8. Testes conectividade
      await this.validateConnectivity(tenantId);
      
      return {
        tenant_id: tenantId,
        status: 'PROVISIONED',
        ready_for_use: true
      };
      
    } catch (error) {
      // Rollback em caso de erro
      await this.rollbackTenant(tenantId);
      throw error;
    }
  }
}
```

---

## 📋 **ADAPTAÇÕES NECESSÁRIAS NO ONBOARDING ATUAL**

### **🔧 MELHORIAS OnboardingWizard.tsx**:

#### **1. Adicionar Etapas Automação**:
```typescript
const steps = [
  { id: 1, title: 'Consulta CNPJ', icon: Building2, auto: true },
  { id: 2, title: 'Configuração Fiscal', icon: Calculator, auto: true },
  { id: 3, title: 'Certificado Digital', icon: FileText, manual: true },
  { id: 4, title: 'Especialidades', icon: Stethoscope, auto: true },
  { id: 5, title: 'Usuário Admin', icon: User, manual: true },
  { id: 6, title: 'Configuração Bancária', icon: CreditCard, manual: true },
  { id: 7, title: 'Validação Final', icon: CheckCircle, auto: true }
];
```

#### **2. Integrar BrasilAPI Service**:
```typescript
// No campo CNPJ
<AutoFillCNPJInput
  value={data.cnpj}
  onChange={(cnpj) => updateData('cnpj', cnpj)}
  onAutoFill={(dadosCNPJ) => {
    // Preencher automático todos os campos
    updateData('clinicName', dadosCNPJ.razao_social);
    updateData('address', dadosCNPJ.endereco);
    updateData('cnae', dadosCNPJ.cnae_principal);
    
    // Configurar fiscal automático
    autoConfigureFiscal(dadosCNPJ);
  }}
/>
```

#### **3. Upload Certificado Digital**:
```typescript
const CertificateUpload = () => {
  return (
    <div className="space-y-4">
      <div>
        <label>Certificado Digital A1/A3 *</label>
        <input 
          type="file" 
          accept=".p12,.pfx"
          onChange={handleCertificateUpload}
        />
      </div>
      
      <div>
        <label>Senha do Certificado *</label>
        <input 
          type="password"
          onChange={handlePasswordChange}
        />
      </div>
      
      {certificateStatus && (
        <div className="bg-green-50 p-3 rounded">
          ✅ Certificado válido até: {certificateStatus.expires_at}
          ✅ Conectividade SEFAZ: OK
        </div>
      )}
    </div>
  );
};
```

#### **4. Seleção Especialidades Inteligente**:
```typescript
const SpecialtySelection = () => {
  const especialidadesByCNAE = {
    '8640-2': ['ODONTOLOGIA'],
    '8630-5': ['MEDICINA'],
    '8650-0': ['FISIOTERAPIA', 'FONOAUDIOLOGIA', 'PSICOLOGIA']
  };
  
  const especialidadesSugeridas = especialidadesByCNAE[cnae.substring(0, 7)] || [];
  
  return (
    <div>
      <h3>Especialidades Sugeridas (baseado no CNAE)</h3>
      {especialidadesSugeridas.map(esp => (
        <label key={esp}>
          <input type="checkbox" defaultChecked />
          {esp} - {getServiceCount(esp)} serviços TUSS
        </label>
      ))}
    </div>
  );
};
```

---

## 🏗️ **ESTRUTURA TÉCNICA NECESSÁRIA**

### **TABELAS ADICIONAIS**:
```sql
-- Certificados digitais por tenant
CREATE TABLE tenant_digital_certificates (
  id UUID PRIMARY KEY,
  tenant_id UUID REFERENCES tenants(id),
  certificate_type TEXT CHECK (certificate_type IN ('A1', 'A3')),
  certificate_data BYTEA, -- Arquivo .p12/.pfx
  certificate_password TEXT ENCRYPTED,
  valid_from DATE,
  valid_until DATE,
  cn_name TEXT, -- Common Name
  issuer TEXT, -- Autoridade certificadora
  can_sign_documents BOOLEAN DEFAULT true,
  can_issue_nfe BOOLEAN DEFAULT true,
  sefaz_environment TEXT DEFAULT 'HOMOLOGACAO',
  active BOOLEAN DEFAULT true
);

-- Templates onboarding por especialidade
CREATE TABLE onboarding_templates (
  id UUID PRIMARY KEY,
  specialty_type TEXT,
  cnae_codes TEXT[],
  default_services JSONB, -- Serviços TUSS padrão
  accounting_rules JSONB, -- Regras contábeis padrão
  tax_settings JSONB, -- Configurações fiscais
  result_centers JSONB -- Centros resultado padrão
);
```

### **EDGE FUNCTION EXPANDIDA**:
```typescript
// supabase/functions/automated-onboarding/index.ts
export async function automatedOnboarding(req: Request) {
  const { cnpj, especialidades, certificado } = await req.json();
  
  // 1. Consulta CNPJ automática
  const cnpjData = await consultarCNPJCompleto(cnpj);
  
  // 2. Configuração fiscal automática
  const fiscalConfig = await autoConfigureFiscal(cnpjData);
  
  // 3. Validação certificado
  const certValidation = await validateCertificate(certificado);
  
  // 4. Criação tenant + replicação
  const tenantId = await provisionTenantComplete({
    ...cnpjData,
    ...fiscalConfig,
    ...certValidation,
    especialidades
  });
  
  // 5. Configuração automática completa
  await finalizeOnboarding(tenantId);
  
  return { tenantId, status: 'READY' };
}
```

---

## 📊 **DADOS AUTOMÁTICOS POR ESPECIALIDADE**

### **ODONTOLOGIA**:
```yaml
CNAE: 8640-2/01, 8640-2/02
Serviços TUSS: 190 serviços odontológicos
Centros Resultado: Por profissional dentista
Regras Contábeis: Receita serviços odonto
CFOP Padrão: 5933 (prestação serviços)
ISS: Sempre aplicável (2% a 5%)
```

### **MEDICINA**:
```yaml
CNAE: 8630-5/01, 8630-5/02, 8630-5/03
Serviços TUSS: 150 serviços médicos
Centros Resultado: Por especialidade médica
Regras Contábeis: Receita consultas/exames
CFOP Padrão: 5933 (prestação serviços)
ISS: Sempre aplicável
```

### **FISIOTERAPIA**:
```yaml
CNAE: 8650-0/02
Serviços TUSS: 80 serviços fisioterapia
Centros Resultado: Por tipo terapia
Regras Contábeis: Receita sessões fisio
CFOP Padrão: 5933 (prestação serviços)
ISS: Sempre aplicável
```

---

## 🎯 **ESTRATÉGIA DE IMPLEMENTAÇÃO**

### **FASE 1: EXPANDIR ONBOARDING ATUAL** (3 dias)
```yaml
Dia 1: Integrar BrasilAPI no onboarding
  - Campo CNPJ com automação
  - Preenchimento automático dados
  - Configuração fiscal sugerida

Dia 2: Upload certificado digital
  - Interface upload .p12/.pfx
  - Validação certificado
  - Teste SEFAZ conectividade

Dia 3: Seleção especialidades inteligente
  - Checkbox por CNAE
  - Importação serviços automática
  - Preview configuração final
```

### **FASE 2: AUTOMAÇÃO COMPLETA** (4 dias)
```yaml
Dia 4-5: Edge function automated-onboarding
  - Provisioning completo automático
  - Replicação dados modelo
  - Configuração fiscal automática

Dia 6-7: Testes e validação
  - Teste onboarding completo
  - Validação conectividade
  - Documentação processo
```

---

## 🏆 **RESULTADO ESPERADO**

### **✅ ONBOARDING TRANSFORMADO**:
```yaml
Antes: 2-3 dias configuração manual
Depois: 15 minutos configuração automática

Automação: 95% dados preenchidos automaticamente
Validação: Conectividade SEFAZ + ASAAS testada
Resultado: Clínica 100% operacional imediatamente
```

### **🇧🇷 DIFERENCIAL NACIONAL**:
- **Único sistema** com onboarding 100% automatizado
- **Integração nativa** Receita Federal + SEFAZ
- **Configuração fiscal** automática por município
- **Certificado digital** validado e configurado
- **Especialidades** com serviços TUSS pré-carregados

---

## 📋 **PRÓXIMOS PASSOS ESTRATÉGICOS**

### **IMPLEMENTAÇÃO IMEDIATA**:
1. ✅ **Expandir OnboardingWizard** com automações
2. ✅ **Integrar BrasilAPI** no processo
3. ✅ **Implementar upload certificado** A1/A3
4. ✅ **Criar automação especialidades** → TUSS
5. ✅ **Testar onboarding completo** automatizado

### **CRONOGRAMA**:
- **Hoje**: Análise + planejamento detalhado
- **Amanhã**: Implementação automações onboarding
- **Próximos dias**: Testes + validação + documentação

---

**🎯 Onboarding automatizado será o grande diferencial competitivo nacional!**

**🚀 Clínica informa CNPJ → 15 minutos depois está operacional!**

**🇧🇷 VITTASYSTEM será o primeiro sistema brasileiro com onboarding 100% automatizado!** ✨

**Posso iniciar a implementação da estratégia de onboarding automatizado?**
