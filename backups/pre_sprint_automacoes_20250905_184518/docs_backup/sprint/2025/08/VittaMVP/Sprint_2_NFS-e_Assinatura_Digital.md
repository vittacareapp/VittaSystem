# Sprint 2: NFS-e Microserviço + Assinatura Digital de Contratos

**📅 Duração**: 2 semanas  
**🎯 Objetivo**: Conformidade fiscal total e validade jurídica dos contratos  
**👥 Team**: HelixDev + Python Developer

---

## 📋 **CONTEXTO CRÍTICO**

**Situação**: Sprint 1 entregou cobrança digital e funil de vendas. Agora precisamos de **conformidade fiscal total** (NFS-e obrigatória por lei) e **validade jurídica** dos contratos (assinatura digital).

**Criticidade**: **BLOQUEADOR LEGAL** - Clínicas não podem operar sem NFS-e. Contratos sem assinatura digital têm validade questionável.

**Impacto Business**: 
- 🚨 **Ilegalidade fiscal** - Prestação de serviços sem NFS-e é crime fiscal
- 🚨 **Risco jurídico** - Contratos não assinados digitalmente são questionáveis
- 🚨 **Não conformidade** - Auditoria fiscal resultará em multa pesada

---

## 🎯 **OBJETIVOS FUNCIONAIS**

### **1. NFS-e Microserviço COMPLETO**
- **Emissão automática** após confirmação de pagamento ASAAS
- **Multi-municípios** via biblioteca nfselib
- **Certificado digital** A1/A3 gerenciado pelo sistema
- **Consulta de status** e cancelamento de notas
- **Retry automático** em falhas temporárias

### **2. Assinatura Digital de Contratos**
- **Integração Clicksign/ZapSign** para assinatura eletrônica
- **Fluxo automático**: orçamento aprovado → contrato → assinatura → financeiro
- **Dashboard** de contratos pendentes/assinados
- **Notificações** automáticas para signatários
- **Webhooks** processando confirmações

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS**

### **MICROSERVIÇO NFS-e (Python FastAPI)**

#### **Estrutura do Projeto**
```
nfse-service/
├── app/
│   ├── main.py                 # FastAPI app
│   ├── models/
│   │   ├── nfse.py            # Pydantic models
│   │   └── responses.py       # Response models
│   ├── services/
│   │   ├── nfse_service.py    # Business logic
│   │   └── certificate_service.py # Cert management
│   ├── integrations/
│   │   ├── nfselib_wrapper.py # Library wrapper
│   │   └── municipality_config.py # Config por cidade
│   └── routers/
│       ├── nfse.py            # Endpoints NFS-e
│       └── health.py          # Health checks
├── requirements.txt
├── Dockerfile
└── docker-compose.yml
```

#### **Modelo de Dados Principal**
```python
# app/models/nfse.py
from pydantic import BaseModel
from typing import Optional
from decimal import Decimal

class NFSeEmissionRequest(BaseModel):
    tenant_id: str
    payment_transaction_id: str
    
    # Dados do prestador (da base)
    prestador_cnpj: str
    prestador_inscricao_municipal: str
    prestador_razao_social: str
    
    # Dados do tomador (cliente)
    tomador_nome: str
    tomador_cpf_cnpj: str
    tomador_email: str
    tomador_endereco: str
    tomador_municipio: str
    
    # Dados do serviço
    codigo_servico: str # Código municipal
    descricao_servico: str
    valor_servico: Decimal
    aliquota_iss: Decimal
    iss_retido: bool = False
    
    # Configurações
    municipio_prestacao: str
    serie: str = "1"
    
class NFSeEmissionResponse(BaseModel):
    success: bool
    nfse_numero: Optional[str] = None
    protocolo: Optional[str] = None
    link_visualizacao: Optional[str] = None
    xml_resposta: Optional[str] = None
    error_message: Optional[str] = None
```

#### **Serviço Principal NFS-e**
```python
# app/services/nfse_service.py
import logging
from nfselib import NFSe
from app.models.nfse import NFSeEmissionRequest, NFSeEmissionResponse

class NFSeService:
    def __init__(self):
        self.logger = logging.getLogger(__name__)
    
    async def emit_nfse(self, request: NFSeEmissionRequest) -> NFSeEmissionResponse:
        try:
            # 1. Carregar configuração do município
            config = await self._get_municipality_config(request.municipio_prestacao)
            
            # 2. Carregar certificado digital
            certificate = await self._load_certificate(request.tenant_id)
            
            # 3. Criar instância NFSe
            nfse_client = NFSe(
                municipality=config['name'],
                certificate_path=certificate['path'],
                certificate_password=certificate['password']
            )
            
            # 4. Preparar dados da NFS-e
            nfse_data = {
                'prestador': {
                    'cnpj': request.prestador_cnpj,
                    'inscricao_municipal': request.prestador_inscricao_municipal,
                    'razao_social': request.prestador_razao_social
                },
                'tomador': {
                    'nome': request.tomador_nome,
                    'cpf_cnpj': request.tomador_cpf_cnpj,
                    'email': request.tomador_email,
                    'endereco': request.tomador_endereco
                },
                'servico': {
                    'codigo': request.codigo_servico,
                    'descricao': request.descricao_servico,
                    'valor': float(request.valor_servico),
                    'aliquota_iss': float(request.aliquota_iss),
                    'iss_retido': request.iss_retido
                },
                'serie': request.serie
            }
            
            # 5. Emitir NFS-e
            result = nfse_client.emit_nfse(nfse_data)
            
            self.logger.info(f"NFS-e emitida com sucesso: {result}")
            
            return NFSeEmissionResponse(
                success=True,
                nfse_numero=result.get('numero'),
                protocolo=result.get('protocolo'),
                link_visualizacao=result.get('link'),
                xml_resposta=result.get('xml')
            )
            
        except Exception as e:
            self.logger.error(f"Erro ao emitir NFS-e: {str(e)}")
            return NFSeEmissionResponse(
                success=False,
                error_message=str(e)
            )
    
    async def _get_municipality_config(self, municipio: str):
        # Configuração por município
        configs = {
            'sao_paulo': {
                'name': 'sao_paulo',
                'webservice_url': 'https://nfe.prefeitura.sp.gov.br/ws/lotenfe.asmx'
            },
            'rio_janeiro': {
                'name': 'rio_janeiro',
                'webservice_url': 'https://notacarioca.rio.gov.br/WSNacional/nfse.asmx'
            }
            # Adicionar mais municípios conforme necessário
        }
        
        return configs.get(municipio, configs['sao_paulo'])
    
    async def _load_certificate(self, tenant_id: str):
        # Carregar certificado do tenant da base de dados
        # Implementar busca no banco principal via API
        pass
```

#### **Endpoints da API**
```python
# app/routers/nfse.py
from fastapi import APIRouter, HTTPException, BackgroundTasks
from app.models.nfse import NFSeEmissionRequest, NFSeEmissionResponse
from app.services.nfse_service import NFSeService

router = APIRouter()
nfse_service = NFSeService()

@router.post("/emit", response_model=NFSeEmissionResponse)
async def emit_nfse(
    request: NFSeEmissionRequest,
    background_tasks: BackgroundTasks
):
    """Emitir NFS-e para um serviço prestado"""
    try:
        result = await nfse_service.emit_nfse(request)
        
        # Processar resultado em background
        if result.success:
            background_tasks.add_task(
                update_main_system,
                request.tenant_id,
                request.payment_transaction_id,
                result
            )
        
        return result
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/status/{nfse_numero}")
async def get_nfse_status(nfse_numero: str):
    """Consultar status de uma NFS-e"""
    # Implementar consulta de status
    pass

@router.post("/cancel")
async def cancel_nfse(nfse_numero: str, motivo: str):
    """Cancelar uma NFS-e emitida"""
    # Implementar cancelamento
    pass

async def update_main_system(tenant_id: str, transaction_id: str, nfse_result: NFSeEmissionResponse):
    """Atualizar sistema principal com resultado da NFS-e"""
    # Implementar chamada para API principal
    pass
```

### **BACKEND PRINCIPAL - INTEGRAÇÃO**

#### **Migrações Banco de Dados**
```sql
-- =============================================
-- MIGRAÇÃO: 20250125_sprint2_nfse_signatures.sql
-- =============================================

-- Configuração fiscal por tenant
CREATE TABLE nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Dados da empresa
  cnpj text NOT NULL,
  inscricao_municipal text,
  razao_social text NOT NULL,
  nome_fantasia text,
  
  -- Endereço
  endereco_completo text NOT NULL,
  municipio_codigo text NOT NULL,
  municipio_nome text NOT NULL,
  uf text NOT NULL,
  cep text,
  
  -- Certificado digital (armazenado como bytea criptografado)
  certificado_pfx bytea,
  certificado_senha_encrypted text,
  certificado_valido_ate date,
  
  -- Configurações fiscais
  regime_tributario text DEFAULT 'simples_nacional',
  optante_simples boolean DEFAULT true,
  aliquota_iss_padrao decimal(5,2) DEFAULT 5.00,
  
  -- Configuração do microserviço
  nfse_service_url text DEFAULT 'http://nfse-service:8000',
  nfse_service_api_key text DEFAULT gen_random_uuid()::text,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Registro de emissões NFS-e
CREATE TABLE nfse_emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Referência ao pagamento
  payment_transaction_id uuid REFERENCES payment_transactions(id) NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable(id) NOT NULL,
  
  -- Dados da NFS-e
  numero_nfse text,
  serie text DEFAULT '1',
  protocolo text,
  data_emissao timestamptz DEFAULT now(),
  
  -- Dados do serviço
  descricao_servico text NOT NULL,
  codigo_servico text NOT NULL,
  valor_servico decimal(12,2) NOT NULL,
  
  -- Impostos
  iss_retido boolean DEFAULT false,
  valor_iss decimal(12,2),
  aliquota_iss decimal(5,2),
  
  -- Status e controle
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'emitted', 'error', 'cancelled')),
  
  -- Resposta do webservice
  xml_request text,
  xml_response text,
  error_message text,
  link_visualizacao text,
  
  -- Retry control
  retry_count integer DEFAULT 0,
  next_retry_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_nfse_emissions_tenant_status (tenant_id, status),
  INDEX idx_nfse_emissions_payment_transaction (payment_transaction_id),
  INDEX idx_nfse_emissions_number (numero_nfse)
);

-- Configuração de assinatura digital
CREATE TABLE digital_signature_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Provider
  provider text DEFAULT 'clicksign' CHECK (provider IN ('clicksign', 'zapsign')),
  api_key_encrypted text NOT NULL,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  
  -- Webhook configuration
  webhook_url text,
  webhook_secret text DEFAULT gen_random_uuid()::text,
  
  -- Template de contrato padrão
  default_contract_template_id uuid,
  
  -- Settings
  auto_send_for_signature boolean DEFAULT true,
  require_cpf_validation boolean DEFAULT true,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Solicitações de assinatura
CREATE TABLE signature_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  contract_id uuid REFERENCES contracts(id) NOT NULL,
  
  -- Dados do provedor
  provider_document_id text UNIQUE,
  provider_document_key text,
  
  -- Signatários (JSONB array)
  signers jsonb DEFAULT '[]'::jsonb,
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'signed', 'cancelled', 'expired')),
  
  -- URLs e dados
  signature_url text,
  signed_document_url text,
  signed_document_hash text,
  
  -- Timing
  sent_at timestamptz,
  signed_at timestamptz,
  expires_at timestamptz,
  
  -- Webhook data
  webhook_received_at timestamptz,
  webhook_data jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Indexes
  INDEX idx_signature_requests_contract (contract_id),
  INDEX idx_signature_requests_provider_doc (provider_document_id),
  INDEX idx_signature_requests_status (tenant_id, status)
);

-- Trigger para emitir NFS-e após pagamento confirmado
CREATE OR REPLACE FUNCTION trigger_nfse_emission()
RETURNS TRIGGER AS $$
BEGIN
  -- Emitir NFS-e quando pagamento for confirmado
  IF NEW.status = 'CONFIRMED' AND OLD.status != 'CONFIRMED' THEN
    INSERT INTO nfse_emissions (
      tenant_id,
      payment_transaction_id,
      account_receivable_id,
      descricao_servico,
      codigo_servico,
      valor_servico,
      status
    ) 
    SELECT 
      NEW.tenant_id,
      NEW.id,
      NEW.account_receivable_id,
      'Serviço médico/odontológico', -- Padrão, pode ser customizado
      '8630501', -- Código CNAE padrão para atividades médicas
      NEW.amount,
      'pending'
    WHERE NOT EXISTS (
      -- Evitar duplicação
      SELECT 1 FROM nfse_emissions 
      WHERE payment_transaction_id = NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_nfse_after_payment_confirmed
  AFTER UPDATE ON payment_transactions
  FOR EACH ROW
  EXECUTE FUNCTION trigger_nfse_emission();
```

#### **NFSeService Backend Integration**
```typescript
// src/services/NFSeService.ts
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';

interface NFSeEmissionData {
  tenantId: string;
  paymentTransactionId: string;
  serviceDescription: string;
  serviceCode: string;
  serviceValue: number;
}

class NFSeService {
  private microserviceUrl: string;
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.microserviceUrl = process.env.NFSE_SERVICE_URL || 'http://localhost:8001';
  }
  
  async emitNFSe(paymentTransactionId: string): Promise<void> {
    try {
      // 1. Buscar dados do pagamento
      const { data: payment } = await supabase
        .from('payment_transactions')
        .select(`
          id,
          amount,
          customer_data,
          account_receivable_id,
          accounts_receivable (
            id,
            description,
            patient_id,
            patients (
              full_name,
              cpf,
              email,
              address
            )
          )
        `)
        .eq('id', paymentTransactionId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (!payment) {
        throw new Error('Payment transaction not found');
      }
      
      // 2. Buscar configuração fiscal
      const { data: config } = await supabase
        .from('nfse_configurations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('active', true)
        .single();
        
      if (!config) {
        throw new Error('NFS-e configuration not found');
      }
      
      // 3. Preparar dados para o microserviço
      const nfseData = {
        tenant_id: this.tenantId,
        payment_transaction_id: paymentTransactionId,
        
        // Prestador (clínica)
        prestador_cnpj: config.cnpj,
        prestador_inscricao_municipal: config.inscricao_municipal,
        prestador_razao_social: config.razao_social,
        
        // Tomador (paciente)
        tomador_nome: payment.accounts_receivable.patients.full_name,
        tomador_cpf_cnpj: payment.accounts_receivable.patients.cpf,
        tomador_email: payment.accounts_receivable.patients.email,
        tomador_endereco: payment.accounts_receivable.patients.address,
        tomador_municipio: config.municipio_nome,
        
        // Serviço
        codigo_servico: '8630501', // Atividades médicas - pode ser customizado
        descricao_servico: payment.accounts_receivable.description,
        valor_servico: payment.amount,
        aliquota_iss: config.aliquota_iss_padrao,
        iss_retido: false,
        
        municipio_prestacao: config.municipio_codigo,
        serie: '1'
      };
      
      // 4. Chamar microserviço
      const response = await fetch(`${this.microserviceUrl}/api/nfse/emit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-API-Key': config.nfse_service_api_key
        },
        body: JSON.stringify(nfseData)
      });
      
      const result = await response.json();
      
      // 5. Atualizar registro no banco
      await supabase
        .from('nfse_emissions')
        .update({
          status: result.success ? 'emitted' : 'error',
          numero_nfse: result.nfse_numero,
          protocolo: result.protocolo,
          link_visualizacao: result.link_visualizacao,
          xml_response: result.xml_resposta,
          error_message: result.error_message,
          updated_at: new Date().toISOString()
        })
        .eq('payment_transaction_id', paymentTransactionId);
        
      logger.info('NFS-e emission completed', {
        tenantId: this.tenantId,
        paymentTransactionId,
        success: result.success,
        nfseNumber: result.nfse_numero
      });
      
    } catch (error) {
      logger.error('Error emitting NFS-e', error as Error, {
        tenantId: this.tenantId,
        paymentTransactionId
      });
      
      // Atualizar status para retry
      await this.scheduleRetry(paymentTransactionId);
      
      throw error;
    }
  }
  
  private async scheduleRetry(paymentTransactionId: string): Promise<void> {
    const nextRetry = new Date();
    nextRetry.setMinutes(nextRetry.getMinutes() + 30); // Retry em 30 minutos
    
    await supabase
      .from('nfse_emissions')
      .update({
        status: 'pending',
        retry_count: supabase.raw('retry_count + 1'),
        next_retry_at: nextRetry.toISOString()
      })
      .eq('payment_transaction_id', paymentTransactionId)
      .lt('retry_count', 3); // Máximo 3 tentativas
  }
}

export { NFSeService };
```

#### **DigitalSignatureService**
```typescript
// src/services/DigitalSignatureService.ts
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';

interface Signer {
  name: string;
  email: string;
  cpf: string;
  phone?: string;
}

interface SignatureRequest {
  contractId: string;
  signers: Signer[];
}

class DigitalSignatureService {
  private tenantId: string;
  private apiKey: string;
  private baseUrl: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.initializeConfig();
  }
  
  private async initializeConfig() {
    const { data: config } = await supabase
      .from('digital_signature_configurations')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .single();
      
    if (!config) {
      throw new Error('Digital signature configuration not found');
    }
    
    this.apiKey = this.decryptApiKey(config.api_key_encrypted);
    this.baseUrl = config.provider === 'clicksign' 
      ? 'https://api.clicksign.com/v1'
      : 'https://api.zapsign.com.br/api/v1';
  }
  
  async sendForSignature(request: SignatureRequest): Promise<string> {
    try {
      // 1. Buscar dados do contrato
      const { data: contract } = await supabase
        .from('contracts')
        .select(`
          id,
          contract_number,
          title,
          total_value,
          patient_id,
          patients (
            full_name,
            email,
            cpf
          )
        `)
        .eq('id', request.contractId)
        .single();
        
      if (!contract) {
        throw new Error('Contract not found');
      }
      
      // 2. Gerar PDF do contrato
      const contractPdf = await this.generateContractPDF(contract);
      
      // 3. Upload documento para Clicksign
      const documentResponse = await fetch(`${this.baseUrl}/documents`, {
        method: 'POST',
        headers: {
          'Authorization': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          document: {
            path: `/contratos/contrato-${contract.contract_number}.pdf`,
            content_base64: contractPdf.toString('base64'),
            deadline_at: this.getSignatureDeadline(),
            auto_close: true,
            locale: 'pt-BR'
          }
        })
      });
      
      const document = await documentResponse.json();
      
      // 4. Criar lista de signatários
      const signersData = request.signers.map(signer => ({
        email: signer.email,
        sign_as: 'sign',
        documentation: signer.cpf,
        birthday: null,
        phone_number: signer.phone,
        delivery: 'email'
      }));
      
      await fetch(`${this.baseUrl}/list`, {
        method: 'POST',
        headers: {
          'Authorization': this.apiKey,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          list: {
            document_key: document.document.key,
            signers: signersData,
            skip_email: false
          }
        })
      });
      
      // 5. Salvar solicitação no banco
      const { data: signatureRequest } = await supabase
        .from('signature_requests')
        .insert({
          tenant_id: this.tenantId,
          contract_id: request.contractId,
          provider_document_id: document.document.key,
          signers: request.signers,
          status: 'sent',
          signature_url: document.document.downloads.sign_url,
          sent_at: new Date().toISOString(),
          expires_at: this.getSignatureDeadline()
        })
        .select()
        .single();
        
      logger.info('Document sent for signature', {
        tenantId: this.tenantId,
        contractId: request.contractId,
        documentKey: document.document.key
      });
      
      return document.document.downloads.sign_url;
      
    } catch (error) {
      logger.error('Error sending document for signature', error as Error);
      throw error;
    }
  }
  
  async handleWebhook(webhookData: any): Promise<void> {
    try {
      const { document, event } = webhookData;
      
      if (event === 'close' && document.status === 'closed') {
        // Documento foi assinado por todos
        const { data: signatureRequest } = await supabase
          .from('signature_requests')
          .select('contract_id')
          .eq('provider_document_id', document.key)
          .single();
          
        if (signatureRequest) {
          // Atualizar status do contrato
          await supabase
            .from('contracts')
            .update({
              status: 'signed',
              signed_at: new Date().toISOString()
            })
            .eq('id', signatureRequest.contract_id);
            
          // Atualizar status da solicitação
          await supabase
            .from('signature_requests')
            .update({
              status: 'signed',
              signed_at: new Date().toISOString(),
              signed_document_url: document.downloads.download_url,
              webhook_received_at: new Date().toISOString(),
              webhook_data: webhookData
            })
            .eq('provider_document_id', document.key);
            
          // Gerar contas a receber automaticamente
          await this.generateAccountsReceivableFromContract(signatureRequest.contract_id);
        }
      }
      
    } catch (error) {
      logger.error('Error processing signature webhook', error as Error);
      throw error;
    }
  }
  
  private async generateContractPDF(contract: any): Promise<Buffer> {
    // Implementar geração de PDF usando puppeteer ou similar
    // Por enquanto, retornar um buffer vazio
    return Buffer.from('PDF Contract Content');
  }
  
  private getSignatureDeadline(): string {
    const deadline = new Date();
    deadline.setDate(deadline.getDate() + 7); // 7 dias para assinar
    return deadline.toISOString();
  }
  
  private decryptApiKey(encryptedKey: string): string {
    // Implementar descriptografia da chave API
    // Por enquanto, retornar a chave como está
    return encryptedKey;
  }
  
  private async generateAccountsReceivableFromContract(contractId: string): Promise<void> {
    // Implementar geração de contas a receber baseado no contrato assinado
    logger.info('Generating accounts receivable from signed contract', { contractId });
  }
}

export { DigitalSignatureService };
```

---

## ✅ **CRITÉRIOS DE ACEITE**

### **NFS-e Microserviço**
- [ ] Microserviço Python rodando em container Docker
- [ ] Emissão automática após confirmação ASAAS (trigger funcionando)
- [ ] Suporte a 3+ municípios (São Paulo, Rio, mais 1)
- [ ] Interface para upload e configuração de certificado digital
- [ ] Logs estruturados de todas as emissões
- [ ] Retry automático em falhas (3 tentativas com backoff)
- [ ] Consulta de status e cancelamento funcionais

### **Assinatura Digital**
- [ ] Integração com Clicksign/ZapSign 100% funcional
- [ ] Upload automático de contrato após aprovação de orçamento
- [ ] E-mail automático enviado para todos os signatários
- [ ] Webhook processando confirmações de assinatura
- [ ] Dashboard mostrando contratos pendentes/assinados
- [ ] Geração automática de contas a receber após todas as assinaturas
- [ ] Documentos assinados armazenados com hash de integridade

---

## 📦 **ENTREGÁVEIS DA SPRINT 2**

### **Microserviço NFS-e (Python)**
- [ ] Aplicação FastAPI containerizada e rodando
- [ ] Endpoints `/emit`, `/status/{id}`, `/cancel` funcionais
- [ ] Integração nfselib com 3+ municípios configurados
- [ ] Deploy em ambiente de staging com health checks
- [ ] Documentação OpenAPI gerada automaticamente

### **Backend Principal (TypeScript)**
- [ ] NFSeService integração completa com microserviço
- [ ] DigitalSignatureService para Clicksign/ZapSign
- [ ] Webhooks de assinatura recebendo e processando
- [ ] Triggers automáticos pós-pagamento para NFS-e
- [ ] Migrações de banco aplicadas e testadas

### **Frontend (React)**
- [ ] Tela de configuração fiscal (CNPJ, certificado, município)
- [ ] Dashboard de contratos pendentes/assinados
- [ ] Interface para emissão manual de NFS-e
- [ ] Notificações quando documentos são assinados
- [ ] Visualizador de NFS-e emitidas com links

### **DevOps & Infrastructure**
- [ ] Docker Compose com NFS-e microserviço
- [ ] Webhook URLs configurados nos provedores
- [ ] Certificados digitais com storage seguro
- [ ] Monitoring de saúde dos microserviços
- [ ] Backup automático de documentos assinados

---

## 🚨 **RISCOS E MITIGAÇÕES**

### **Riscos Técnicos**
- **nfselib instabilidade**: Wrapper próprio com fallbacks manuais
- **Certificados digitais expirados**: Alertas 30 dias antes do vencimento
- **Clicksign/ZapSign API down**: Queue de retry com exponential backoff

### **Riscos Legais**
- **NFS-e inválida**: Validação rigorosa antes da emissão
- **Assinatura questionada**: Usar apenas provedores ICP-Brasil certificados

### **Riscos de UX**
- **Processo de assinatura confuso**: Tutorial step-by-step integrado

---

## 📈 **MÉTRICAS DE SUCESSO**

### **Técnicas**
- NFS-e Success Rate: > 95%
- Signature Process Time: < 24 horas média
- Microservice Uptime: > 99.5%

### **Negócio**
- Contract Signature Rate: > 85%
- NFS-e Compliance: 100% das receitas
- Legal Risk: Zero contratos sem assinatura válida

---

**🎯 SPRINT 2 = CONFORMIDADE TOTAL**

Transforma VittaSystem de ferramenta comercial para **plataforma juridicamente válida e fiscalmente completa**.

**Status**: ✅ Especificações completas - Pronto para execução.

---

**Próximo**: Continuar com **Sprints 3-6** ou aprovar início da Sprint 2?
