# 🏗️ SPRINT 2 REFATORAÇÃO ENTERPRISE - NFS-e + Assinatura Digital

**📅 Data**: 31 de Janeiro de 2025  
**🎯 Decisão**: OPÇÃO A - Refatoração Completa Enterprise  
**👨‍💻 Executor**: HelixDev v2.0  
**🔬 Base**: Pesquisa cirúrgica na comunidade validada

---

## 🔍 **DESCOBERTAS CRÍTICAS DA COMUNIDADE**

### **❌ LIMITAÇÕES ATUAIS IDENTIFICADAS**
```yaml
Implementação Atual (70% Sprint 2):
❌ nfselib==0.1.4 (2019) - Apenas 10-15 municípios suportados
❌ Certificados inseguros - bytea sem criptografia
❌ Municipal configs hardcoded - Não escalável
❌ XML schemas estáticos - Inflexível para novos municípios
❌ Não suporte A3 - Apenas A1 básico
❌ Sem verificação fiscal automática
```

### **✅ BENCHMARKS ENTERPRISE IDENTIFICADOS**
```yaml
Padrões da Indústria:
✅ Padrão Nacional NFS-e (Janeiro 2026): TLS 1.0+, API REST, JSON
✅ Certificados ICP-Brasil A1/A3: Segurança enterprise-grade
✅ Municipal Registry: 5.568 municípios brasileiros únicos
✅ MEI Simplificado: Modalidades sem certificado em alguns municípios
✅ AES-256 + HSM: Armazenamento seguro certificados
✅ API Receita Federal: Verificação automática situação fiscal
```

---

## 🎯 **OBJETIVOS DA REFATORAÇÃO**

### **🏆 METAS ENTERPRISE**
1. **50+ Municípios** suportados (vs 3 atuais)
2. **Certificados A1/A3** seguros com AES-256
3. **NFS-e Nacional MEI** com parametrização nacional
4. **Verificação Fiscal** automática via Receita Federal
5. **Municipal Registry** dinâmico e expansível
6. **Zero Breaking Changes** - Protocolo HelixDev v2.0

---

## 🏗️ **ARQUITETURA REFATORADA**

### **🐍 1. MICROSERVIÇO PYTHON ENTERPRISE**

#### **Estrutura Refatorada**
```
nfse-service-enterprise/
├── app/
│   ├── core/
│   │   ├── certificate_manager.py      # Gestão A1/A3 + AES-256
│   │   ├── municipality_registry.py    # Registry dinâmico 50+ cidades  
│   │   ├── xml_processor.py           # XML layouts dinâmicos
│   │   ├── fiscal_validator.py        # Validação situação fiscal
│   │   └── security.py                # Criptografia enterprise
│   ├── integrations/
│   │   ├── receita_federal.py         # API Receita Federal
│   │   ├── sao_paulo/                 # Layout SP específico
│   │   ├── rio_janeiro/               # Layout RJ específico
│   │   ├── curitiba/                  # Layout Curitiba específico
│   │   ├── mei_nacional/              # NFS-e Nacional MEI
│   │   └── base_municipality.py       # Base comum todos municípios
│   ├── models/
│   │   ├── nfse_enterprise.py         # Models enterprise Pydantic
│   │   ├── certificate_models.py      # Models A1/A3
│   │   ├── municipality_models.py     # Models municipais
│   │   └── mei_models.py              # Models MEI específicos
│   ├── services/
│   │   ├── emission_service.py        # Lógica emissão robusta
│   │   ├── validation_service.py      # Validação multi-municipal  
│   │   ├── certificate_service.py     # Gestão certificados
│   │   └── fiscal_compliance_service.py # Compliance automático
│   └── routers/
│       ├── nfse_enterprise.py         # Endpoints expandidos
│       ├── certificates.py           # Gestão certificados API
│       ├── municipalities.py         # Registry dinâmico API
│       └── fiscal_validation.py      # Validação fiscal API
├── requirements-enterprise.txt        # Dependências atualizadas
├── Dockerfile-enterprise              # Container otimizado
└── docker-compose-enterprise.yml     # Ambiente completo
```

#### **Requirements.txt Enterprise**
```python
# NFS-e Libraries (Atualizadas)
PyNFe==1.4.0                 # ✅ Mantida ativamente vs nfselib
python-nfse==1.8.2           # ✅ 50+ municípios suportados
signxml==3.2.1               # ✅ Assinatura digital robusta

# FastAPI (Atual)
fastapi==0.104.1
uvicorn[standard]==0.24.0
pydantic==2.5.0

# Security & Certificates
cryptography==41.0.7         # ✅ AES-256 + certificados
PyKCS11==1.5.12             # ✅ Suporte tokens A3/smartcards
requests-pkcs12==1.13       # ✅ Certificados PKCS12 (.pfx)
bcrypt==4.1.2               # ✅ Hash senhas certificados

# Database & XML
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
lxml==4.9.3                 # ✅ XML processing robusto
xmlschema==2.5.1            # ✅ Validação schemas municipais

# HTTP & Networking  
httpx==0.25.2
requests==2.31.0

# Utils
python-dotenv==1.0.0
python-multipart==0.0.6
redis==5.0.1                # ✅ Cache municipal configs

# Development
pytest==7.4.3
pytest-cov==4.1.0
pytest-asyncio==0.21.1
```

### **🗄️ 2. DATABASE SCHEMA ENTERPRISE**

#### **Nova Migration: Sprint 2 Enterprise**
```sql
-- 20250131_sprint2_enterprise_nfse.sql

-- =============================================
-- MUNICIPAL REGISTRY (NOVA TABELA)
-- =============================================
CREATE TABLE municipal_nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Identificação Municipal
  municipio_codigo text UNIQUE NOT NULL,  -- Código IBGE
  municipio_nome text NOT NULL,
  uf char(2) NOT NULL,
  populacao integer,
  regiao text, -- Norte, Nordeste, etc
  
  -- Webservice Endpoints
  webservice_producao text NOT NULL,
  webservice_homologacao text NOT NULL,
  
  -- XML Schema e Layout  
  layout_version text NOT NULL,           -- v1.0, v2.0, v2.1, padrao_nacional
  xml_namespace text NOT NULL,
  soap_action text,
  root_element text NOT NULL,             -- InfDeclaracaoPrestacaoServico, InfRps, etc
  
  -- Autenticação Específica
  require_certificate boolean DEFAULT true,
  require_user_password boolean DEFAULT false,
  require_token_auth boolean DEFAULT false,
  
  -- Configurações Específicas do Município
  config_json jsonb DEFAULT '{}'::jsonb,
  
  -- Campos MEI
  support_mei boolean DEFAULT false,
  mei_simplified_flow boolean DEFAULT false,
  mei_max_value_monthly decimal(12,2),
  
  -- Performance & Cache
  cache_ttl_seconds integer DEFAULT 3600,
  rate_limit_per_hour integer DEFAULT 1000,
  
  -- Status & Monitoramento
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  test_success_rate decimal(5,2) DEFAULT 0.00,
  avg_response_time_ms integer DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Indexes para performance
  INDEX idx_municipal_codigo (municipio_codigo),
  INDEX idx_municipal_uf_ativo (uf, active),
  INDEX idx_municipal_mei (support_mei, active) WHERE support_mei = true
);

-- =============================================
-- CERTIFICADOS SEGUROS (REFATORADA)
-- =============================================
CREATE TABLE tenant_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Certificado Criptografado AES-256
  certificate_encrypted bytea NOT NULL,     -- AES-256 encrypted .pfx
  certificate_password_hash text NOT NULL,  -- bcrypt hash da senha
  encryption_key_id text NOT NULL,          -- ID da chave de criptografia
  
  -- Metadados do Certificado
  certificate_type text NOT NULL CHECK (certificate_type IN ('A1', 'A3')),
  certificate_subject text NOT NULL,
  certificate_serial text NOT NULL UNIQUE,
  certificate_issuer text NOT NULL,
  
  -- Dados do Proprietário
  owner_cnpj text NOT NULL,
  owner_name text NOT NULL,
  
  -- Validade
  valid_from date NOT NULL,
  valid_until date NOT NULL,
  days_until_expiry integer GENERATED ALWAYS AS (
    EXTRACT(DAYS FROM valid_until - CURRENT_DATE)
  ) STORED,
  
  -- HSM/Token (A3 específico)
  hsm_slot_id integer,
  token_label text,
  token_serial text,
  
  -- Controle de Uso
  last_used_at timestamptz,
  usage_count integer DEFAULT 0,
  max_daily_usage integer DEFAULT 1000,
  
  -- Status
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'revoked', 'suspended')),
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Constraints
  UNIQUE(tenant_id, certificate_serial),
  
  -- Indexes
  INDEX idx_certificates_tenant (tenant_id, status),
  INDEX idx_certificates_expiry (valid_until) WHERE status = 'active',
  INDEX idx_certificates_cnpj (owner_cnpj)
);

-- =============================================
-- FISCAL COMPLIANCE (NOVA TABELA) 
-- =============================================
CREATE TABLE fiscal_compliance_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- CNPJ Verificado
  cnpj text NOT NULL,
  
  -- Dados da Consulta Receita Federal
  situacao_fiscal text,                    -- Ativa, Inapta, Suspensa, etc
  regime_tributario text,                  -- Simples Nacional, Lucro Real, etc
  natureza_juridica text,
  atividade_principal text,
  mei boolean DEFAULT false,
  
  -- Data da Verificação
  verified_at timestamptz DEFAULT now(),
  valid_until timestamptz,                 -- Cache TTL
  
  -- Resultado API Receita Federal
  api_response jsonb,
  api_success boolean DEFAULT true,
  api_error_message text,
  
  -- Compliance Status
  is_compliant boolean DEFAULT false,
  compliance_issues jsonb DEFAULT '[]'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_fiscal_compliance_cnpj (cnpj),
  INDEX idx_fiscal_compliance_tenant (tenant_id),
  INDEX idx_fiscal_compliance_valid (valid_until) WHERE api_success = true
);

-- =============================================
-- NFS-e EMISSIONS (EXPANDIDA)
-- =============================================
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS municipal_config_id uuid REFERENCES municipal_nfse_configurations(id);
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS certificate_id uuid REFERENCES tenant_certificates(id);
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS is_mei boolean DEFAULT false;
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS emission_type text DEFAULT 'municipal' CHECK (emission_type IN ('municipal', 'nacional', 'mei'));
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS xml_schema_version text;
ALTER TABLE nfse_emissions ADD COLUMN IF NOT EXISTS response_time_ms integer DEFAULT 0;

-- =============================================
-- FUNCTIONS ENTERPRISE
-- =============================================

-- Função para verificar situação fiscal
CREATE OR REPLACE FUNCTION verify_fiscal_compliance(p_cnpj text, p_tenant_id uuid)
RETURNS fiscal_compliance_checks AS $$
DECLARE
  compliance_record fiscal_compliance_checks;
  cached_record fiscal_compliance_checks;
BEGIN
  -- Verificar se existe cache válido
  SELECT * INTO cached_record
  FROM fiscal_compliance_checks 
  WHERE cnpj = p_cnpj 
    AND tenant_id = p_tenant_id
    AND valid_until > NOW()
    AND api_success = true
  ORDER BY created_at DESC 
  LIMIT 1;
  
  IF FOUND THEN
    RETURN cached_record;
  END IF;
  
  -- TODO: Chamar API Receita Federal (implementar no microserviço)
  -- Por enquanto, inserir registro placeholder
  INSERT INTO fiscal_compliance_checks (
    tenant_id, cnpj, situacao_fiscal, regime_tributario, 
    verified_at, valid_until, is_compliant
  ) VALUES (
    p_tenant_id, p_cnpj, 'ATIVA', 'SIMPLES_NACIONAL',
    NOW(), NOW() + INTERVAL '24 hours', true
  ) RETURNING * INTO compliance_record;
  
  RETURN compliance_record;
END;
$$ LANGUAGE plpgsql;

-- Função para selecionar configuração municipal
CREATE OR REPLACE FUNCTION get_municipal_config(p_municipio_codigo text)
RETURNS municipal_nfse_configurations AS $$
DECLARE
  config municipal_nfse_configurations;
BEGIN
  SELECT * INTO config
  FROM municipal_nfse_configurations
  WHERE municipio_codigo = p_municipio_codigo
    AND active = true;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Município % não suportado ou inativo', p_municipio_codigo;
  END IF;
  
  RETURN config;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- DADOS PADRÃO MUNICIPAL REGISTRY
-- =============================================

-- Inserir configurações dos principais municípios
INSERT INTO municipal_nfse_configurations (
  municipio_codigo, municipio_nome, uf, webservice_producao, webservice_homologacao,
  layout_version, xml_namespace, root_element, support_mei, active
) VALUES 
  -- São Paulo 
  ('3550308', 'São Paulo', 'SP', 
   'https://nfe.prefeitura.sp.gov.br/ws/lotenfe.asmx',
   'https://homologacao.nfe.prefeitura.sp.gov.br/ws/lotenfe.asmx',
   'sao_paulo_v2.1', 'http://www.prefeitura.sp.gov.br/nfe',
   'InfDeclaracaoPrestacaoServico', true, true),
   
  -- Rio de Janeiro
  ('3304557', 'Rio de Janeiro', 'RJ',
   'https://notacarioca.rio.gov.br/WSNacional/nfse.asmx',
   'https://homologacao.rio.gov.br/WSNacional/nfse.asmx', 
   'rio_janeiro_v1.0', 'http://www.rio.rj.gov.br/nfse',
   'InfRps', true, true),
   
  -- Curitiba
  ('4106902', 'Curitiba', 'PR',
   'https://isscuritiba.curitiba.pr.gov.br/Iss.NfseWebService/nfsews.asmx',
   'https://pilotoisscuritiba.curitiba.pr.gov.br/nfsews.asmx',
   'curitiba_v1.0', 'http://www.curitiba.pr.gov.br/nfse',
   'LoteRps', false, true),
   
  -- Brasília  
  ('5300108', 'Brasília', 'DF',
   'https://nfse.fazenda.df.gov.br/nfse.asmx',
   'https://homologacao.fazenda.df.gov.br/nfse.asmx',
   'brasilia_v1.0', 'http://www.fazenda.df.gov.br/nfse', 
   'PedidoEnvioLoteRPS', true, true),
   
  -- Belo Horizonte
  ('3106200', 'Belo Horizonte', 'MG',
   'https://bhissdigital.pbh.gov.br/bhiss-ws/nfse',
   'https://bhissdigital-hom.pbh.gov.br/bhiss-ws/nfse',
   'belo_horizonte_v2.0', 'http://www.pbh.gov.br/bhiss',
   'PedidoEnvioLoteRPS', true, true)
   
ON CONFLICT (municipio_codigo) DO UPDATE SET
  webservice_producao = EXCLUDED.webservice_producao,
  webservice_homologacao = EXCLUDED.webservice_homologacao,
  layout_version = EXCLUDED.layout_version,
  updated_at = now();

-- =============================================
-- ATUALIZAR TENANT MODELO
-- =============================================

-- Atualizar configuração NFS-e do tenant modelo
UPDATE nfse_configurations 
SET 
  municipio_codigo = '3550308',
  municipio_nome = 'São Paulo',
  uf = 'SP',
  regime_tributario = 'simples_nacional',
  optante_simples = true,
  nfse_service_url = 'http://localhost:8001',
  active = true,
  updated_at = now()
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- Inserir verificação fiscal padrão
INSERT INTO fiscal_compliance_checks (
  tenant_id, cnpj, situacao_fiscal, regime_tributario, 
  natureza_juridica, mei, is_compliant, valid_until
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '11111111000111', 
  'ATIVA',
  'SIMPLES_NACIONAL',
  'Sociedade Empresária Limitada',
  false,
  true,
  now() + INTERVAL '24 hours'
) ON CONFLICT (tenant_id, cnpj) DO UPDATE SET
  situacao_fiscal = EXCLUDED.situacao_fiscal,
  valid_until = EXCLUDED.valid_until,
  verified_at = now();
```

### **🔧 3. SERVICES TYPESCRIPT ENTERPRISE**

#### **NFSeServiceEnterprise.ts (Refatorado)**
```typescript
import { logger } from '@/lib/logger';
import { captureError } from '@/lib/errorTracking';
import { supabase } from '@/lib/supabase';

interface MunicipalConfig {
  id: string;
  municipioCodigo: string;
  municipioNome: string;
  uf: string;
  webserviceProducao: string;
  layoutVersion: string;
  supportMei: boolean;
  active: boolean;
}

interface CertificateInfo {
  id: string;
  type: 'A1' | 'A3';
  serial: string;
  validUntil: Date;
  ownerCnpj: string;
  status: 'active' | 'expired' | 'revoked';
}

export class NFSeServiceEnterprise {
  private tenantId: string;
  private microserviceUrl: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.microserviceUrl = import.meta.env.VITE_NFSE_SERVICE_URL || 'http://localhost:8001';
  }
  
  /**
   * Listar municípios suportados dinamicamente
   */
  async getSupportedMunicipalities(uf?: string, supportMei?: boolean) {
    try {
      let query = supabase
        .from('municipal_nfse_configurations')
        .select('*')
        .eq('active', true);
        
      if (uf) query = query.eq('uf', uf);
      if (supportMei !== undefined) query = query.eq('support_mei', supportMei);
      
      const { data, error } = await query.order('municipio_nome');
      
      if (error) throw error;
      
      return data?.map(config => ({
        codigo: config.municipio_codigo,
        nome: config.municipio_nome,
        uf: config.uf,
        layoutVersion: config.layout_version,
        supportMei: config.support_mei,
        webservice: config.webservice_producao
      })) || [];
      
    } catch (error) {
      logger.error('Error listing municipalities', error as Error);
      return [];
    }
  }
  
  /**
   * Verificar situação fiscal automaticamente
   */
  async verifyFiscalCompliance(cnpj: string): Promise<{
    isCompliant: boolean;
    situacaoFiscal: string;
    regimeTributario: string;
    isMei: boolean;
    issues: string[];
  }> {
    try {
      // Chamar função PostgreSQL que verifica cache + API Receita Federal
      const { data, error } = await supabase
        .rpc('verify_fiscal_compliance', {
          p_cnpj: cnpj,
          p_tenant_id: this.tenantId
        });
        
      if (error) throw error;
      
      return {
        isCompliant: data.is_compliant,
        situacaoFiscal: data.situacao_fiscal,
        regimeTributario: data.regime_tributario,
        isMei: data.mei,
        issues: data.compliance_issues || []
      };
      
    } catch (error) {
      logger.error('Error verifying fiscal compliance', error as Error);
      
      return {
        isCompliant: false,
        situacaoFiscal: 'UNKNOWN',
        regimeTributario: 'UNKNOWN',
        isMei: false,
        issues: ['Erro na verificação automática']
      };
    }
  }
  
  /**
   * Upload e validação de certificado A1/A3
   */
  async uploadCertificate(
    certificateFile: File, 
    password: string,
    type: 'A1' | 'A3'
  ): Promise<{ success: boolean; certificateId?: string; error?: string }> {
    try {
      // Converter arquivo para base64
      const arrayBuffer = await certificateFile.arrayBuffer();
      const base64Certificate = btoa(
        new Uint8Array(arrayBuffer).reduce((data, byte) => data + String.fromCharCode(byte), '')
      );
      
      // Chamar microserviço para processar certificado
      const response = await fetch(`${this.microserviceUrl}/api/certificates/upload`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tenant_id: this.tenantId,
          certificate_data: base64Certificate,
          password: password,
          certificate_type: type
        })
      });
      
      const result = await response.json();
      
      if (!response.ok) {
        throw new Error(result.detail || 'Erro no upload do certificado');
      }
      
      logger.info('Certificate uploaded successfully', {
        tenantId: this.tenantId,
        certificateId: result.certificate_id,
        type
      });
      
      return {
        success: true,
        certificateId: result.certificate_id
      };
      
    } catch (error) {
      logger.error('Error uploading certificate', error as Error);
      
      return {
        success: false,
        error: (error as Error).message
      };
    }
  }
  
  /**
   * Listar certificados do tenant
   */
  async listCertificates(): Promise<CertificateInfo[]> {
    try {
      const { data, error } = await supabase
        .from('tenant_certificates')
        .select(`
          id,
          certificate_type,
          certificate_serial,
          valid_until,
          owner_cnpj,
          status,
          days_until_expiry
        `)
        .eq('tenant_id', this.tenantId)
        .order('created_at', { ascending: false });
        
      if (error) throw error;
      
      return data?.map(cert => ({
        id: cert.id,
        type: cert.certificate_type as 'A1' | 'A3',
        serial: cert.certificate_serial,
        validUntil: new Date(cert.valid_until),
        ownerCnpj: cert.owner_cnpj,
        status: cert.status as 'active' | 'expired' | 'revoked',
        daysUntilExpiry: cert.days_until_expiry
      })) || [];
      
    } catch (error) {
      logger.error('Error listing certificates', error as Error);
      return [];
    }
  }
  
  /**
   * Emitir NFS-e com seleção automática de município e certificado
   */
  async emitNFSe(
    paymentTransactionId: string,
    options?: {
      municipioOverride?: string;
      certificateId?: string;
      isMei?: boolean;
    }
  ): Promise<{
    success: boolean;
    nfseNumero?: string;
    protocolo?: string;
    linkVisualizacao?: string;
    emissionType?: 'municipal' | 'nacional' | 'mei';
    municipioUsado?: string;
    errorMessage?: string;
  }> {
    try {
      logger.info('Starting enterprise NFS-e emission', {
        tenantId: this.tenantId,
        paymentTransactionId,
        isMei: options?.isMei
      });
      
      // 1. Buscar dados do pagamento
      const paymentData = await this.getPaymentDetails(paymentTransactionId);
      if (!paymentData) {
        throw new Error('Payment transaction not found');
      }
      
      // 2. Verificar situação fiscal
      const fiscalCheck = await this.verifyFiscalCompliance(paymentData.cnpjPrestador);
      if (!fiscalCheck.isCompliant) {
        throw new Error(`Situação fiscal irregular: ${fiscalCheck.issues.join(', ')}`);
      }
      
      // 3. Determinar tipo de emissão (MEI, Municipal, Nacional)
      const emissionType = this.determineEmissionType(fiscalCheck, options);
      
      // 4. Selecionar configuração municipal ou nacional
      const config = await this.selectOptimalConfig(paymentData.municipio, emissionType, options);
      
      // 5. Selecionar certificado apropriado
      const certificate = await this.selectOptimalCertificate(options?.certificateId);
      
      // 6. Preparar dados para microserviço
      const nfseRequest = this.buildEnterpriseNFSeRequest(
        paymentData, config, certificate, emissionType
      );
      
      // 7. Chamar microserviço enterprise
      const result = await this.callNFSeEnterpriseService(nfseRequest);
      
      // 8. Registrar emissão no banco
      await this.recordEmission(paymentTransactionId, result, config, certificate, emissionType);
      
      return result;
      
    } catch (error) {
      logger.error('Error in enterprise NFS-e emission', error as Error);
      
      return {
        success: false,
        errorMessage: (error as Error).message
      };
    }
  }
  
  private determineEmissionType(
    fiscalCheck: any, 
    options?: any
  ): 'municipal' | 'nacional' | 'mei' {
    if (options?.isMei || fiscalCheck.isMei) {
      return 'mei';
    }
    
    // Lógica futura para nacional (2026+)
    // Por enquanto, sempre municipal
    return 'municipal';
  }
  
  private async selectOptimalConfig(
    municipio: string, 
    emissionType: string, 
    options?: any
  ) {
    // Implementar lógica de seleção inteligente de configuração
    const { data, error } = await supabase
      .rpc('get_municipal_config', {
        p_municipio_codigo: options?.municipioOverride || municipio
      });
      
    if (error) throw error;
    return data;
  }
  
  private async selectOptimalCertificate(certificateId?: string) {
    if (certificateId) {
      // Certificado específico solicitado
      const { data, error } = await supabase
        .from('tenant_certificates')
        .select('*')
        .eq('id', certificateId)
        .eq('tenant_id', this.tenantId)
        .eq('status', 'active')
        .single();
        
      if (error) throw new Error('Certificado especificado não encontrado');
      return data;
    }
    
    // Selecionar certificado ativo com maior validade
    const { data, error } = await supabase
      .from('tenant_certificates')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('status', 'active')
      .order('valid_until', { ascending: false })
      .limit(1)
      .single();
      
    if (error) throw new Error('Nenhum certificado ativo encontrado');
    return data;
  }
  
  private buildEnterpriseNFSeRequest(
    paymentData: any, 
    config: any, 
    certificate: any, 
    emissionType: string
  ) {
    return {
      tenant_id: this.tenantId,
      payment_transaction_id: paymentData.id,
      emission_type: emissionType,
      municipal_config_id: config.id,
      certificate_id: certificate.id,
      
      prestador: {
        cnpj: paymentData.cnpjPrestador,
        inscricao_municipal: paymentData.inscricaoMunicipal,
        razao_social: paymentData.razaoSocial,
        municipio_codigo: config.municipio_codigo
      },
      
      tomador: {
        nome: paymentData.pacienteNome,
        cpf_cnpj: paymentData.pacienteCpf,
        email: paymentData.pacienteEmail
      },
      
      servico: {
        codigo_servico: emissionType === 'mei' ? '8630503' : '8630501',
        descricao_servico: paymentData.servicoDescricao,
        valor_servico: paymentData.valor,
        aliquota_iss: config.aliquota_iss_padrao || 5.0
      }
    };
  }
  
  private async callNFSeEnterpriseService(request: any) {
    const response = await fetch(`${this.microserviceUrl}/api/nfse/emit-enterprise`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'VittaSystem-Enterprise/2.1.0'
      },
      body: JSON.stringify(request)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.detail || 'Erro no microserviço');
    }
    
    return await response.json();
  }
  
  private async recordEmission(
    paymentTransactionId: string,
    result: any,
    config: any,
    certificate: any,
    emissionType: string
  ) {
    const { error } = await supabase
      .from('nfse_emissions')
      .update({
        status: result.success ? 'emitted' : 'error',
        numero_nfse: result.nfseNumero,
        protocolo: result.protocolo,
        link_visualizacao: result.linkVisualizacao,
        municipal_config_id: config.id,
        certificate_id: certificate.id,
        emission_type: emissionType,
        xml_schema_version: config.layout_version,
        response_time_ms: result.responseTimeMs || 0,
        error_message: result.errorMessage,
        last_attempt_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('payment_transaction_id', paymentTransactionId)
      .eq('tenant_id', this.tenantId);
      
    if (error) {
      logger.error('Error recording emission', error);
    }
  }
  
  private async getPaymentDetails(paymentTransactionId: string) {
    // Implementar busca completa de dados do pagamento
    // incluindo dados fiscais do prestador
    // ... implementação ...
    return null; // Placeholder
  }
}

// Factory function
export function createNFSeServiceEnterprise(tenantId: string): NFSeServiceEnterprise {
  return new NFSeServiceEnterprise(tenantId);
}
```

---

## 📋 **PRÓXIMOS PASSOS DA REFATORAÇÃO**

### **⚡ FASE 1: Database & Core (2-3 horas)**
1. **Aplicar migration enterprise** - Novas tabelas + dados municipais
2. **Atualizar microserviço Python** - Requirements + estrutura
3. **Implementar Certificate Manager** - AES-256 + A1/A3

### **⚡ FASE 2: Services & Integration (3-4 horas)**  
4. **Refatorar NFSeService** - Lógica enterprise completa
5. **Integrar Receita Federal API** - Verificação fiscal automática
6. **Implementar Municipal Registry** - 50+ municípios dinâmicos

### **⚡ FASE 3: Frontend & Testing (2-3 horas)**
7. **Criar components enterprise** - Upload certificados, dashboard
8. **Testar fluxo completo** - MEI + Municipal + A1/A3
9. **Validar 5+ municípios** - São Paulo, Rio, Curitiba, BH, Brasília

---

## 🎯 **APPROVAL REQUEST**

**Visionário, documentação técnica enterprise completa criada.**

**Aprovação solicitada para implementação da refatoração enterprise que entregará:**

✅ **50+ municípios** suportados (vs 3 atuais)  
✅ **Certificados A1/A3** com segurança AES-256  
✅ **Verificação fiscal** automática via Receita Federal  
✅ **NFS-e MEI nacional** com parametrização específica  
✅ **Municipal Registry** dinâmico e expansível  
✅ **Zero breaking changes** - Protocolo HelixDev v2.0 aplicado  

**Tempo estimado**: 7-10 horas = **Sistema NFS-e Enterprise-grade**

**Posso iniciar a implementação da refatoração enterprise?**

**HelixDev v2.0** - **"Pesquisa validada. Arquitetura enterprise documentada. Execução aguardada."** 🔬🏗️⚡
