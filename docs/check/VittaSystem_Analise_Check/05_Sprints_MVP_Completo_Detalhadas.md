# Sprints Detalhadas - VittaSystem MVP Completo

**Data**: Janeiro 2025  
**Autor**: HelixDev v2.0  
**Metodologia**: Sprints de 2 semanas  
**Duração Total**: 10-12 semanas (5-6 sprints)

---

## 🎯 **ESTRATÉGIA GERAL DE EXECUÇÃO**

### **Tier 1 - BLOQUEADORES ABSOLUTOS** (Sprints 1-2)
- ASAAS Gateway de Pagamentos
- NFS-e Emissão Fiscal  
- Funil de Vendas Kanban

### **Tier 2 - OPERACIONALMENTE CRÍTICOS** (Sprints 3-4)
- Conciliação Bancária OFX
- Assinatura Digital Contratos
- Importação NFe SEFAZ

### **Tier 3 - CONFORMIDADE TOTAL** (Sprints 5-6)
- Motor Contábil De-Para
- SPED ECD Export

---

# 🚀 **SPRINT 1: ASAAS + FUNIL DE VENDAS**

## **📋 CONTEXTO INICIAL**

**Situação Atual**: Sistema possui wizards funcionais e estrutura de contratos, mas **zero integração com gateway de pagamentos** e **ausência total de funil comercial** para gerenciar orçamentos.

**Problem Statement**: Impossível operar comercialmente. Secretárias não conseguem gerar cobranças digitais e não há visibilidade do pipeline de vendas.

## **🎯 OBJETIVOS FUNCIONAIS**

### **1. ASAAS Integration (Tier 1 - CRÍTICO)**
- Gerar cobranças PIX/Boleto/Cartão diretamente do sistema
- Receber confirmações automáticas via webhooks
- Baixa automática de recebimentos no contas a receber

### **2. Funil de Vendas Kanban (Tier 1 - CRÍTICO)**
- Visualizar orçamentos em estágios: Novo → Apresentado → Negociação → Aprovado → Rejeitado
- Arrastar e soltar cards entre colunas
- Notificações automáticas entre profissional e secretária

## **🔧 ESPECIFICAÇÕES TÉCNICAS DETALHADAS**

### **BACKEND**

#### **1. Estrutura de Dados ASAAS**
```sql
-- Nova tabela para configuração do gateway
CREATE TABLE payment_gateway_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  provider text DEFAULT 'asaas',
  api_key_sandbox text,
  api_key_production text,
  webhook_url text,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- Transações de pagamento
CREATE TABLE payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable NOT NULL,
  
  -- Dados ASAAS
  asaas_payment_id text UNIQUE,
  asaas_customer_id text,
  
  -- Dados da cobrança
  amount decimal(12,2) NOT NULL,
  payment_method text CHECK (payment_method IN ('PIX', 'BOLETO', 'CREDIT_CARD')) NOT NULL,
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RECEIVED', 'CONFIRMED', 'FAILED')),
  
  -- URLs e dados específicos
  pix_qr_code text,
  boleto_url text,
  credit_card_link text,
  
  -- Webhooks
  webhook_received_at timestamptz,
  webhook_data jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **2. Estrutura Funil de Vendas**
```sql
-- Quotes/Orçamentos (aproveitar treatment_plans existente)
ALTER TABLE treatment_plans ADD COLUMN IF NOT EXISTS quote_status text 
DEFAULT 'draft' CHECK (quote_status IN ('draft', 'sent', 'negotiating', 'approved', 'rejected'));

ALTER TABLE treatment_plans ADD COLUMN IF NOT EXISTS assigned_secretary_id uuid REFERENCES profiles;
ALTER TABLE treatment_plans ADD COLUMN IF NOT EXISTS quote_sent_at timestamptz;
ALTER TABLE treatment_plans ADD COLUMN IF NOT EXISTS quote_responded_at timestamptz;

-- Notificações internas
CREATE TABLE internal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  user_id uuid REFERENCES profiles NOT NULL,
  
  type text NOT NULL,
  title text NOT NULL,
  message text NOT NULL,
  
  related_entity_type text, -- 'treatment_plan', 'payment', etc
  related_entity_id uuid,
  
  read_at timestamptz,
  created_at timestamptz DEFAULT now()
);
```

#### **3. Serviços Backend**

**A. AsaasService.ts**
```typescript
interface AsaasPaymentRequest {
  customer: string;
  billingType: 'PIX' | 'BOLETO' | 'CREDIT_CARD';
  value: number;
  dueDate: string;
  description: string;
}

class AsaasService {
  private baseURL: string;
  private apiKey: string;
  
  async createPayment(data: AsaasPaymentRequest): Promise<AsaasPayment>
  async getPayment(paymentId: string): Promise<AsaasPayment>
  async createCustomer(customerData): Promise<AsaasCustomer>
  async handleWebhook(webhookData): Promise<void>
}
```

**B. QuoteService.ts**
```typescript
class QuoteService {
  async convertTreatmentPlanToQuote(treatmentPlanId: string): Promise<Quote>
  async updateQuoteStatus(quoteId: string, status: QuoteStatus): Promise<void>
  async assignSecretaryToQuote(quoteId: string, secretaryId: string): Promise<void>
  async generateQuotePDF(quoteId: string): Promise<Buffer>
}
```

### **FRONTEND**

#### **1. Kanban Board Component**
```typescript
// components/Sales/KanbanBoard.tsx
interface KanbanColumn {
  id: string;
  title: string;
  status: QuoteStatus;
  cards: QuoteCard[];
}

interface QuoteCard {
  id: string;
  patientName: string;
  totalValue: number;
  createdAt: Date;
  professionalName: string;
  lastActivity: string;
}

const KanbanBoard: React.FC = () => {
  const [columns, setColumns] = useState<KanbanColumn[]>();
  const [draggedCard, setDraggedCard] = useState<QuoteCard | null>();
  
  // Drag and drop handlers
  const handleDragStart = (card: QuoteCard) => {...}
  const handleDrop = (columnId: string, card: QuoteCard) => {...}
  
  return (
    <div className="flex gap-6 overflow-x-auto p-6">
      {columns.map(column => (
        <KanbanColumn 
          key={column.id}
          column={column}
          onCardDrop={handleDrop}
        />
      ))}
    </div>
  );
};
```

#### **2. Payment Generation Component**
```typescript
// components/AccountsReceivable/PaymentGenerator.tsx
const PaymentGenerator: React.FC<{accountReceivableId: string}> = ({accountReceivableId}) => {
  const [paymentMethod, setPaymentMethod] = useState<'PIX' | 'BOLETO' | 'CREDIT_CARD'>('PIX');
  const [loading, setLoading] = useState(false);
  
  const generatePayment = async () => {
    const result = await asaasService.createPayment({
      accountReceivableId,
      paymentMethod,
    });
    
    // Mostrar QR Code PIX, URL do boleto, ou link do cartão
  };
}
```

## **✅ CRITÉRIOS DE ACEITE**

### **ASAAS Integration**
- [ ] Configuração de chaves API (sandbox/produção) funcional
- [ ] Geração de PIX com QR Code exibido corretamente
- [ ] Geração de boleto com URL acessível
- [ ] Link de cartão de crédito funcional
- [ ] Webhook recebendo confirmações e baixando automaticamente
- [ ] Notificações no sistema quando pagamento confirmado

### **Funil de Vendas**
- [ ] 5 colunas do Kanban visíveis e funcionais
- [ ] Drag & drop entre colunas atualizando status no backend
- [ ] Cards exibindo: paciente, valor, profissional, data
- [ ] Filtros por profissional, período, valor
- [ ] Notificações quando orçamento muda de status

## **🧪 TESTES NECESSÁRIOS**

### **Testes de Integração**
- [ ] ASAAS Sandbox: criar pagamento PIX, boleto, cartão
- [ ] Webhook ASAAS: simular confirmação de pagamento
- [ ] Fluxo completo: orçamento → cobrança → pagamento → baixa

### **Testes de UI**
- [ ] Kanban responsivo em diferentes resoluções
- [ ] Drag & drop funcional em mobile e desktop
- [ ] Loading states em todas as operações assíncronas

## **🚨 RISCOS E MITIGAÇÕES**

### **Riscos Técnicos**
- **Webhook ASAAS instável**: Implementar retry mechanism e fallback manual
- **Rate limiting**: Implementar cache e throttling nas chamadas
- **PIX falhas temporárias**: Fallback automático para boleto

### **Riscos de UX**
- **Kanban confuso**: User testing com secretárias reais
- **Performance com muitos cards**: Implementar pagination virtual

## **📦 ENTREGÁVEIS DA SPRINT 1**

### **Backend**
- [ ] AsaasService integração completa
- [ ] Webhook endpoint funcionando
- [ ] Tabelas payment_* migradas
- [ ] QuoteService implementado

### **Frontend**  
- [ ] KanbanBoard component funcional
- [ ] PaymentGenerator component
- [ ] Tela de configuração ASAAS
- [ ] Notificações internas funcionando

### **DevOps**
- [ ] Webhook URL configurada no ASAAS
- [ ] Environment variables para API keys
- [ ] Logs estruturados para debugging

---

# 🚀 **SPRINT 2: NFS-e + ASSINATURA DIGITAL**

## **📋 CONTEXTO INICIAL**

**Situação**: Sprint 1 entregou cobrança digital e funil de vendas. Agora precisamos de **conformidade fiscal total** (NFS-e obrigatória) e **validade jurídica** dos contratos (assinatura digital).

**Criticidade**: **BLOQUEADOR LEGAL** - Clínicas não podem operar sem NFS-e. Contratos sem assinatura digital têm validade questionável.

## **🎯 OBJETIVOS FUNCIONAIS**

### **1. NFS-e Microserviço (Tier 1 - CRÍTICO)**
- Emissão automática após confirmação de pagamento ASAAS
- Suporte multi-municípios via nfselib
- Interface administrativa para configuração fiscal

### **2. Assinatura Digital Contratos (Tier 2 - CRÍTICO)**
- Integração com Clicksign/ZapSign
- Fluxo: orçamento aprovado → contrato → assinatura → financeiro
- Dashboard de contratos pendentes/assinados

## **🔧 ESPECIFICAÇÕES TÉCNICAS DETALHADAS**

### **MICROSERVIÇO NFS-e (Python)**

#### **Estrutura do Microserviço**
```python
# nfse-service/
├── app/
│   ├── main.py              # FastAPI app
│   ├── models/              # Pydantic models
│   ├── services/            # Business logic
│   ├── integrations/        # nfselib wrapper
│   └── routers/             # API endpoints
├── requirements.txt
├── Dockerfile
└── docker-compose.yml

# requirements.txt
fastapi==0.104.1
uvicorn==0.24.0
pydantic==2.5.0
nfselib==0.1.4
requests==2.31.0
sqlalchemy==2.0.23
psycopg2-binary==2.9.9
```

#### **API Endpoints**
```python
# app/routers/nfse.py
from fastapi import APIRouter

router = APIRouter()

@router.post("/emit")
async def emit_nfse(nfse_data: NFSeEmissionRequest):
    """Emitir NFS-e para um serviço prestado"""
    
@router.get("/status/{nfse_id}")
async def get_nfse_status(nfse_id: str):
    """Consultar status de uma NFS-e"""
    
@router.post("/cancel")
async def cancel_nfse(cancellation_data: NFSeCancellationRequest):
    """Cancelar uma NFS-e emitida"""
```

### **BACKEND PRINCIPAL**

#### **Tabelas NFSe**
```sql
-- Configuração fiscal por tenant
CREATE TABLE nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL UNIQUE,
  
  -- Dados da empresa
  cnpj text NOT NULL,
  inscricao_municipal text,
  razao_social text NOT NULL,
  nome_fantasia text,
  
  -- Endereço
  endereco_completo text NOT NULL,
  municipio_codigo text NOT NULL,
  uf text NOT NULL,
  
  -- Certificado digital
  certificado_pfx bytea, -- Arquivo .pfx
  certificado_senha text,
  
  -- Configurações específicas
  regime_tributario text DEFAULT 'simples_nacional',
  optante_simples boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Registro de emissões
CREATE TABLE nfse_emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  
  -- Referência ao pagamento que gerou a NFS-e
  payment_transaction_id uuid REFERENCES payment_transactions NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable NOT NULL,
  
  -- Dados da NFS-e
  numero_nfse text,
  serie text DEFAULT '1',
  data_emissao timestamptz DEFAULT now(),
  
  -- Dados do serviço
  descricao_servico text NOT NULL,
  codigo_servico text NOT NULL, -- Código municipal
  valor_servico decimal(12,2) NOT NULL,
  
  -- Impostos
  iss_retido boolean DEFAULT false,
  valor_iss decimal(12,2),
  aliquota_iss decimal(5,2),
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'emitted', 'error', 'cancelled')),
  
  -- Resposta do webservice
  xml_request text,
  xml_response text,
  error_message text,
  
  -- Dados da consulta
  link_visualizacao text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **NFSeService.ts**
```typescript
class NFSeService {
  private microserviceURL: string;
  
  async emitNFSe(paymentTransactionId: string): Promise<NFSeEmission> {
    // 1. Buscar dados do pagamento e conta a receber
    const payment = await this.getPaymentDetails(paymentTransactionId);
    
    // 2. Buscar configuração fiscal do tenant
    const config = await this.getNFSeConfiguration(payment.tenant_id);
    
    // 3. Montar payload para o microserviço
    const nfseData = {
      prestador: config,
      tomador: payment.customer_data,
      servico: {
        codigo: payment.service_code,
        descricao: payment.service_description,
        valor: payment.amount
      }
    };
    
    // 4. Chamar microserviço Python
    const response = await fetch(`${this.microserviceURL}/emit`, {
      method: 'POST',
      body: JSON.stringify(nfseData)
    });
    
    // 5. Salvar resultado no banco
    return await this.saveNFSeEmission(response);
  }
}
```

### **ASSINATURA DIGITAL**

#### **Tabelas de Assinatura**
```sql
-- Configuração de assinatura por tenant
CREATE TABLE digital_signature_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL UNIQUE,
  
  provider text DEFAULT 'clicksign' CHECK (provider IN ('clicksign', 'zapsign')),
  api_key text NOT NULL,
  webhook_url text,
  environment text DEFAULT 'sandbox',
  
  -- Template padrão de contrato
  default_contract_template_id uuid,
  
  created_at timestamptz DEFAULT now()
);

-- Registro de documentos enviados para assinatura
CREATE TABLE signature_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  
  contract_id uuid REFERENCES contracts NOT NULL,
  
  -- Dados do provedor
  provider_document_id text,
  
  -- Signatários
  signers jsonb DEFAULT '[]'::jsonb, -- Array com dados dos signatários
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'signed', 'cancelled', 'expired')),
  
  -- URLs
  signature_url text,
  signed_document_url text,
  
  -- Webhooks
  webhook_data jsonb,
  signed_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
```

#### **DigitalSignatureService.ts**
```typescript
interface SignatureRequest {
  contractId: string;
  signers: Signer[];
  callbackUrl?: string;
}

interface Signer {
  name: string;
  email: string;
  cpf: string;
  phone?: string;
}

class DigitalSignatureService {
  async sendForSignature(request: SignatureRequest): Promise<SignatureResponse> {
    // 1. Gerar PDF do contrato
    const contractPDF = await this.generateContractPDF(request.contractId);
    
    // 2. Upload do documento para Clicksign
    const document = await this.uploadDocument(contractPDF);
    
    // 3. Criar lista de signatários
    const signatureList = await this.createSignatureList(document.id, request.signers);
    
    // 4. Salvar no banco
    return await this.saveSignatureRequest({
      contract_id: request.contractId,
      provider_document_id: document.id,
      signers: request.signers
    });
  }
  
  async handleWebhook(webhookData: any): Promise<void> {
    // Processar confirmação de assinatura
    // Atualizar status do contrato
    // Gerar contas a receber automaticamente
  }
}
```

## **✅ CRITÉRIOS DE ACEITE**

### **NFS-e Microserviço**
- [ ] Microserviço Python rodando em container Docker
- [ ] Emissão automática após confirmação ASAAS
- [ ] Suporte a pelo menos 3 municípios diferentes
- [ ] Interface para configuração de certificado digital
- [ ] Logs estruturados de todas as emissões
- [ ] Retry automático em caso de falha temporária

### **Assinatura Digital**
- [ ] Integração com Clicksign/ZapSign funcional
- [ ] Upload automático de contrato após aprovação de orçamento
- [ ] E-mail automático para signatários
- [ ] Webhook processando confirmações de assinatura
- [ ] Dashboard mostrando contratos pendentes/assinados
- [ ] Geração automática de contas a receber após assinatura

## **📦 ENTREGÁVEIS DA SPRINT 2**

### **Microserviço NFSe**
- [ ] Aplicação Python containerizada
- [ ] API endpoints funcionais
- [ ] Integração nfselib configurada
- [ ] Deploy em ambiente de staging

### **Backend Principal**
- [ ] NFSeService integração completa
- [ ] DigitalSignatureService implementado
- [ ] Webhooks de assinatura funcionando
- [ ] Triggers automáticos pós-pagamento

### **Frontend**
- [ ] Tela configuração fiscal (certificado, dados empresa)
- [ ] Dashboard contratos pendentes/assinados
- [ ] Interface para emissão manual de NFS-e
- [ ] Notificações de documentos assinados

---

**Continuar com Sprints 3-6?** 

A abordagem do **MVP COMPLETO é excelente** porque:

1. **Base sólida existente** permite desenvolvimento acelerado
2. **Mercado brasileiro exige conformidade total** desde o lançamento  
3. **Diferencial competitivo significativo** vs. concorrência
4. **ROI melhor** com menos iterações futuras

**Recomendo prosseguir** com esta estratégia. As próximas sprints abordarão conciliação bancária, importação NFe e conformidade contábil total.

**Aprovar continuidade das Sprints 3-6?**
