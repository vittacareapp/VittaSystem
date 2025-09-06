# Sprint 1: ASAAS Gateway + Funil de Vendas Kanban

**📅 Duração**: 2 semanas  
**🎯 Objetivo**: Implementar cobrança digital e visibilidade comercial  
**👥 Team**: HelixDev + Frontend

---

## 📋 **CONTEXTO E NECESSIDADE CRÍTICA**

**Situação Atual**: Sistema possui wizards funcionais e estrutura de contratos, mas **zero integração com gateway de pagamentos** e **ausência total de funil comercial** para gerenciar orçamentos.

**Problem Statement**: Impossível operar comercialmente. Secretárias não conseguem gerar cobranças digitais e não há visibilidade do pipeline de vendas.

**Impacto Business**: 
- 🚨 **Receita zero** - Sem cobrança digital, clientes não pagam
- 🚨 **Operação manual** - Secretárias criam boletos manualmente
- 🚨 **Pipeline invisível** - Não há controle de orçamentos em negociação

---

## 🎯 **OBJETIVOS FUNCIONAIS DETALHADOS**

### **1. ASAAS Integration COMPLETA (Tier 1 - CRÍTICO)**
- **PIX**: Geração de QR Code dinâmico com expiração
- **Boleto**: URL para pagamento bancário
- **Cartão de Crédito**: Link de pagamento parcelado
- **Webhooks**: Confirmação automática de pagamentos
- **Baixa Automática**: Atualização do contas a receber

### **2. Funil de Vendas Kanban (Tier 1 - CRÍTICO)**
- **5 Colunas**: Novo → Apresentado → Negociação → Aprovado → Rejeitado
- **Drag & Drop**: Interface intuitiva para secretárias
- **Cards Inteligentes**: Paciente, valor, profissional, tempo
- **Notificações**: Alertas entre profissional e secretária
- **Métricas**: Taxa de conversão, tempo médio por etapa

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS COMPLETAS**

### **BACKEND - NOVA INFRAESTRUTURA**

#### **1. Migrações de Banco de Dados**
```sql
-- =============================================
-- MIGRAÇÃO: 20250120_sprint1_asaas_kanban.sql
-- =============================================

-- Configuração gateway por tenant
CREATE TABLE payment_gateway_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Provider info
  provider text DEFAULT 'asaas' CHECK (provider IN ('asaas', 'stripe', 'pagarme')),
  
  -- Credentials
  api_key_sandbox text,
  api_key_production text,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  
  -- Webhook configuration
  webhook_url text,
  webhook_secret text DEFAULT gen_random_uuid()::text,
  
  -- Settings
  default_payment_methods text[] DEFAULT ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  auto_emit_nfse boolean DEFAULT false,
  
  -- Status
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, provider)
);

-- Transações de pagamento detalhadas
CREATE TABLE payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable(id) NOT NULL,
  
  -- ASAAS identifiers
  asaas_payment_id text UNIQUE,
  asaas_customer_id text NOT NULL,
  
  -- Payment details
  amount decimal(12,2) NOT NULL,
  payment_method text CHECK (payment_method IN ('PIX', 'BOLETO', 'CREDIT_CARD')) NOT NULL,
  installments integer DEFAULT 1,
  
  -- Status tracking
  status text DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'RECEIVED', 'CONFIRMED', 'FAILED', 'CANCELLED')),
  status_updated_at timestamptz DEFAULT now(),
  
  -- Payment-specific data
  pix_qr_code text,
  pix_expires_at timestamptz,
  boleto_url text,
  boleto_barcode text,
  boleto_expires_at timestamptz,
  credit_card_link text,
  credit_card_expires_at timestamptz,
  
  -- Webhook data
  webhook_received_at timestamptz,
  webhook_data jsonb DEFAULT '{}'::jsonb,
  confirmation_code text,
  
  -- Customer data
  customer_data jsonb DEFAULT '{}'::jsonb,
  
  -- Metadata
  description text,
  external_reference text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Indexes for performance
  INDEX idx_payment_transactions_tenant_status (tenant_id, status),
  INDEX idx_payment_transactions_asaas_payment (asaas_payment_id),
  INDEX idx_payment_transactions_created (created_at DESC)
);

-- Atualizar treatment_plans para funil de vendas
ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_status text 
DEFAULT 'draft' CHECK (quote_status IN ('draft', 'sent', 'negotiating', 'approved', 'rejected'));

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS assigned_secretary_id uuid REFERENCES profiles(id);

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_sent_at timestamptz;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_responded_at timestamptz;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS total_value decimal(12,2) DEFAULT 0;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS payment_terms jsonb DEFAULT '{}'::jsonb; -- parcelas, desconto, etc

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS kanban_position integer DEFAULT 0;

-- Sistema de notificações internas
CREATE TABLE internal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  user_id uuid REFERENCES profiles(id) NOT NULL,
  
  -- Notification details
  type text NOT NULL CHECK (type IN ('quote_created', 'quote_updated', 'payment_received', 'contract_signed')),
  title text NOT NULL,
  message text NOT NULL,
  
  -- Related entity
  related_entity_type text CHECK (related_entity_type IN ('treatment_plan', 'payment_transaction', 'contract')),
  related_entity_id uuid,
  
  -- Status
  read_at timestamptz,
  action_url text,
  
  created_at timestamptz DEFAULT now(),
  
  -- Performance indexes
  INDEX idx_notifications_user_unread (user_id, read_at) WHERE read_at IS NULL,
  INDEX idx_notifications_created (created_at DESC)
);

-- Trigger para notificações automáticas
CREATE OR REPLACE FUNCTION notify_quote_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Notificar quando orçamento muda de status
  IF OLD.quote_status IS DISTINCT FROM NEW.quote_status THEN
    INSERT INTO internal_notifications (
      tenant_id, user_id, type, title, message, 
      related_entity_type, related_entity_id
    ) VALUES (
      NEW.tenant_id,
      NEW.assigned_secretary_id,
      'quote_updated',
      'Orçamento atualizado',
      'Orçamento #' || NEW.plan_number || ' mudou para: ' || NEW.quote_status,
      'treatment_plan',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_notify_quote_status_change
  AFTER UPDATE ON treatment_plans
  FOR EACH ROW
  EXECUTE FUNCTION notify_quote_status_change();
```

#### **2. AsaasService - Integração Completa**
```typescript
// src/services/AsaasService.ts
import { logger } from '@/lib/logger';
import { captureError } from '@/lib/errorTracking';

interface AsaasCustomer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  cpfCnpj: string;
  postalCode?: string;
  address?: string;
  addressNumber?: string;
  complement?: string;
  province?: string;
  city?: string;
  state?: string;
}

interface AsaasPaymentRequest {
  customer: string; // customer ID
  billingType: 'PIX' | 'BOLETO' | 'CREDIT_CARD';
  value: number;
  dueDate: string; // YYYY-MM-DD
  description: string;
  externalReference?: string;
  installmentCount?: number;
  installmentValue?: number;
}

interface AsaasPaymentResponse {
  id: string;
  status: string;
  value: number;
  netValue: number;
  originalDueDate: string;
  paymentDate?: string;
  clientPaymentDate?: string;
  installmentNumber?: number;
  description: string;
  externalReference?: string;
  pixTransaction?: {
    qrCode: {
      encodedImage: string;
      payload: string;
    };
    expirationDate: string;
  };
  bankSlipUrl?: string;
  invoiceUrl?: string;
  creditCard?: {
    creditCardNumber: string;
    creditCardBrand: string;
    creditCardToken: string;
  };
}

class AsaasService {
  private baseURL: string;
  private apiKey: string;
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.baseURL = process.env.ASAAS_ENVIRONMENT === 'production' 
      ? 'https://api.asaas.com/v3'
      : 'https://sandbox.asaas.com/api/v3';
    
    // Buscar API key do tenant no banco
    this.initializeApiKey();
  }
  
  private async initializeApiKey() {
    const { data } = await supabase
      .from('payment_gateway_configurations')
      .select('api_key_sandbox, api_key_production, environment')
      .eq('tenant_id', this.tenantId)
      .eq('provider', 'asaas')
      .eq('active', true)
      .single();
      
    if (!data) {
      throw new Error(`ASAAS configuration not found for tenant ${this.tenantId}`);
    }
    
    this.apiKey = data.environment === 'production' 
      ? data.api_key_production 
      : data.api_key_sandbox;
      
    if (!this.apiKey) {
      throw new Error(`ASAAS API key not configured for environment: ${data.environment}`);
    }
  }
  
  private async makeRequest(endpoint: string, options: RequestInit = {}) {
    const url = `${this.baseURL}${endpoint}`;
    
    const response = await fetch(url, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        'access_token': this.apiKey,
        ...options.headers,
      },
    });
    
    const data = await response.json();
    
    if (!response.ok) {
      logger.error('ASAAS API Error', new Error(data.message), {
        tenantId: this.tenantId,
        endpoint,
        status: response.status,
        response: data
      });
      
      throw new Error(`ASAAS API Error: ${data.message || 'Unknown error'}`);
    }
    
    return data;
  }
  
  async createCustomer(customerData: Omit<AsaasCustomer, 'id'>): Promise<AsaasCustomer> {
    logger.info('Creating ASAAS customer', {
      tenantId: this.tenantId,
      customerName: customerData.name,
      customerEmail: customerData.email
    });
    
    try {
      const data = await this.makeRequest('/customers', {
        method: 'POST',
        body: JSON.stringify(customerData),
      });
      
      logger.info('ASAAS customer created successfully', {
        tenantId: this.tenantId,
        customerId: data.id
      });
      
      return data;
    } catch (error) {
      captureError(error as Error, { tenantId: this.tenantId, customerData });
      throw error;
    }
  }
  
  async createPayment(paymentData: AsaasPaymentRequest): Promise<AsaasPaymentResponse> {
    logger.info('Creating ASAAS payment', {
      tenantId: this.tenantId,
      paymentMethod: paymentData.billingType,
      amount: paymentData.value,
      externalReference: paymentData.externalReference
    });
    
    try {
      const data = await this.makeRequest('/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData),
      });
      
      logger.info('ASAAS payment created successfully', {
        tenantId: this.tenantId,
        paymentId: data.id,
        status: data.status
      });
      
      return data;
    } catch (error) {
      captureError(error as Error, { tenantId: this.tenantId, paymentData });
      throw error;
    }
  }
  
  async getPayment(paymentId: string): Promise<AsaasPaymentResponse> {
    try {
      const data = await this.makeRequest(`/payments/${paymentId}`);
      return data;
    } catch (error) {
      captureError(error as Error, { tenantId: this.tenantId, paymentId });
      throw error;
    }
  }
  
  async handleWebhook(webhookData: any): Promise<void> {
    logger.info('Processing ASAAS webhook', {
      tenantId: this.tenantId,
      event: webhookData.event,
      paymentId: webhookData.payment?.id
    });
    
    try {
      const { event, payment } = webhookData;
      
      if (!payment?.id) {
        throw new Error('Invalid webhook data: missing payment ID');
      }
      
      // Atualizar status do pagamento no banco
      const { error } = await supabase
        .from('payment_transactions')
        .update({
          status: this.mapAsaasStatusToInternal(payment.status),
          status_updated_at: new Date().toISOString(),
          webhook_received_at: new Date().toISOString(),
          webhook_data: webhookData,
          confirmation_code: payment.paymentDate ? payment.id : null,
        })
        .eq('asaas_payment_id', payment.id)
        .eq('tenant_id', this.tenantId);
        
      if (error) {
        throw error;
      }
      
      // Se pagamento confirmado, baixar conta a receber
      if (payment.status === 'RECEIVED' || payment.status === 'CONFIRMED') {
        await this.processPaymentConfirmation(payment.id);
      }
      
      logger.info('ASAAS webhook processed successfully', {
        tenantId: this.tenantId,
        paymentId: payment.id,
        newStatus: payment.status
      });
      
    } catch (error) {
      captureError(error as Error, { tenantId: this.tenantId, webhookData });
      throw error;
    }
  }
  
  private mapAsaasStatusToInternal(asaasStatus: string): string {
    const statusMap: Record<string, string> = {
      'PENDING': 'PENDING',
      'RECEIVED': 'CONFIRMED',
      'CONFIRMED': 'CONFIRMED',
      'OVERDUE': 'PENDING',
      'REFUNDED': 'CANCELLED',
      'RECEIVED_IN_CASH': 'CONFIRMED',
      'REFUND_REQUESTED': 'CANCELLED',
      'REFUND_IN_PROGRESS': 'CANCELLED',
      'CHARGEBACK_REQUESTED': 'FAILED',
      'CHARGEBACK_DISPUTE': 'FAILED',
      'AWAITING_CHARGEBACK_REVERSAL': 'FAILED',
      'DUNNING_REQUESTED': 'PENDING',
      'DUNNING_RECEIVED': 'CONFIRMED',
      'AWAITING_RISK_ANALYSIS': 'PENDING',
    };
    
    return statusMap[asaasStatus] || 'PENDING';
  }
  
  private async processPaymentConfirmation(paymentId: string): Promise<void> {
    // Buscar a transação
    const { data: transaction } = await supabase
      .from('payment_transactions')
      .select(`
        id,
        account_receivable_id,
        amount,
        accounts_receivable (
          id,
          patient_id,
          description
        )
      `)
      .eq('asaas_payment_id', paymentId)
      .eq('tenant_id', this.tenantId)
      .single();
      
    if (!transaction) {
      throw new Error(`Payment transaction not found for ASAAS payment ${paymentId}`);
    }
    
    // Baixar conta a receber
    await supabase
      .from('accounts_receivable')
      .update({
        status: 'paid',
        paid_at: new Date().toISOString(),
        paid_amount: transaction.amount,
        payment_method: 'ASAAS',
        notes: `Pagamento confirmado via ASAAS. ID: ${paymentId}`,
        updated_at: new Date().toISOString()
      })
      .eq('id', transaction.account_receivable_id);
      
    // Criar notificação
    await supabase
      .from('internal_notifications')
      .insert({
        tenant_id: this.tenantId,
        user_id: null, // Notificação geral
        type: 'payment_received',
        title: 'Pagamento Confirmado',
        message: `Pagamento de R$ ${transaction.amount} confirmado via ASAAS`,
        related_entity_type: 'payment_transaction',
        related_entity_id: transaction.id
      });
      
    logger.info('Payment confirmation processed', {
      tenantId: this.tenantId,
      paymentId,
      accountReceivableId: transaction.account_receivable_id,
      amount: transaction.amount
    });
  }
}

export { AsaasService };
```

#### **3. QuoteService - Gerenciamento do Funil**
```typescript
// src/services/QuoteService.ts
import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

interface Quote {
  id: string;
  patientId: string;
  dentistId: string;
  assignedSecretaryId?: string;
  planNumber: string;
  title: string;
  totalValue: number;
  status: 'draft' | 'sent' | 'negotiating' | 'approved' | 'rejected';
  paymentTerms?: {
    installments: number;
    downPayment?: number;
    discount?: number;
  };
  createdAt: string;
  sentAt?: string;
  respondedAt?: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  status: Quote['status'];
  color: string;
  count: number;
}

class QuoteService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async getKanbanData(): Promise<{
    columns: KanbanColumn[];
    quotes: Quote[];
    metrics: {
      totalValue: number;
      conversionRate: number;
      averageTimeToClose: number;
    };
  }> {
    // Buscar todos os orçamentos do tenant
    const { data: quotes, error } = await supabase
      .from('treatment_plans')
      .select(`
        id,
        patient_id,
        dentist_id,
        assigned_secretary_id,
        plan_number,
        title,
        total_estimated_cost,
        quote_status,
        payment_terms,
        created_at,
        quote_sent_at,
        quote_responded_at,
        patients (
          id,
          full_name,
          email,
          phone
        ),
        profiles!dentist_id (
          id,
          full_name
        )
      `)
      .eq('tenant_id', this.tenantId)
      .not('quote_status', 'is', null)
      .order('created_at', { ascending: false });
      
    if (error) {
      logger.error('Error fetching kanban data', error, { tenantId: this.tenantId });
      throw error;
    }
    
    // Definir colunas do kanban
    const columns: KanbanColumn[] = [
      { id: 'draft', title: 'Novo Orçamento', status: 'draft', color: 'bg-gray-100', count: 0 },
      { id: 'sent', title: 'Apresentado', status: 'sent', color: 'bg-blue-100', count: 0 },
      { id: 'negotiating', title: 'Em Negociação', status: 'negotiating', color: 'bg-yellow-100', count: 0 },
      { id: 'approved', title: 'Aprovado', status: 'approved', color: 'bg-green-100', count: 0 },
      { id: 'rejected', title: 'Rejeitado', status: 'rejected', color: 'bg-red-100', count: 0 },
    ];
    
    // Mapear quotes e contar por coluna
    const mappedQuotes = quotes?.map(quote => ({
      id: quote.id,
      patientId: quote.patient_id,
      dentistId: quote.dentist_id,
      assignedSecretaryId: quote.assigned_secretary_id,
      planNumber: quote.plan_number,
      title: quote.title,
      totalValue: quote.total_estimated_cost,
      status: quote.quote_status,
      paymentTerms: quote.payment_terms,
      createdAt: quote.created_at,
      sentAt: quote.quote_sent_at,
      respondedAt: quote.quote_responded_at,
      patient: quote.patients,
      dentist: quote.profiles,
    })) || [];
    
    // Contar quotes por status
    columns.forEach(column => {
      column.count = mappedQuotes.filter(q => q.status === column.status).length;
    });
    
    // Calcular métricas
    const totalValue = mappedQuotes
      .filter(q => q.status === 'approved')
      .reduce((sum, q) => sum + q.totalValue, 0);
      
    const totalQuotes = mappedQuotes.length;
    const approvedQuotes = mappedQuotes.filter(q => q.status === 'approved').length;
    const conversionRate = totalQuotes > 0 ? (approvedQuotes / totalQuotes) * 100 : 0;
    
    // Tempo médio para fechamento (em dias)
    const closedQuotes = mappedQuotes.filter(q => 
      (q.status === 'approved' || q.status === 'rejected') && q.respondedAt
    );
    
    let averageTimeToClose = 0;
    if (closedQuotes.length > 0) {
      const totalDays = closedQuotes.reduce((sum, quote) => {
        const createdDate = new Date(quote.createdAt);
        const closedDate = new Date(quote.respondedAt!);
        const diffDays = Math.ceil((closedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
        return sum + diffDays;
      }, 0);
      
      averageTimeToClose = Math.round(totalDays / closedQuotes.length);
    }
    
    return {
      columns,
      quotes: mappedQuotes,
      metrics: {
        totalValue,
        conversionRate: Math.round(conversionRate * 100) / 100,
        averageTimeToClose
      }
    };
  }
  
  async updateQuoteStatus(quoteId: string, newStatus: Quote['status'], userId: string): Promise<void> {
    logger.info('Updating quote status', {
      tenantId: this.tenantId,
      quoteId,
      newStatus,
      userId
    });
    
    const updates: any = {
      quote_status: newStatus,
      updated_at: new Date().toISOString()
    };
    
    // Adicionar timestamps específicos
    if (newStatus === 'sent') {
      updates.quote_sent_at = new Date().toISOString();
    } else if (newStatus === 'approved' || newStatus === 'rejected') {
      updates.quote_responded_at = new Date().toISOString();
    }
    
    const { error } = await supabase
      .from('treatment_plans')
      .update(updates)
      .eq('id', quoteId)
      .eq('tenant_id', this.tenantId);
      
    if (error) {
      logger.error('Error updating quote status', error, { tenantId: this.tenantId, quoteId });
      throw error;
    }
    
    // Se aprovado, pode gerar contrato automaticamente
    if (newStatus === 'approved') {
      await this.triggerContractGeneration(quoteId);
    }
  }
  
  async assignSecretaryToQuote(quoteId: string, secretaryId: string): Promise<void> {
    const { error } = await supabase
      .from('treatment_plans')
      .update({
        assigned_secretary_id: secretaryId,
        updated_at: new Date().toISOString()
      })
      .eq('id', quoteId)
      .eq('tenant_id', this.tenantId);
      
    if (error) {
      throw error;
    }
  }
  
  async generateQuotePDF(quoteId: string): Promise<Buffer> {
    // Implementar geração de PDF do orçamento
    // Pode usar bibliotecas como puppeteer, jsPDF, ou react-pdf
    throw new Error('PDF generation not implemented yet');
  }
  
  private async triggerContractGeneration(quoteId: string): Promise<void> {
    // Buscar dados do orçamento
    const { data: quote } = await supabase
      .from('treatment_plans')
      .select(`
        id,
        patient_id,
        title,
        total_estimated_cost,
        payment_terms,
        patients (
          full_name,
          email,
          cpf,
          phone
        )
      `)
      .eq('id', quoteId)
      .single();
      
    if (!quote) {
      throw new Error('Quote not found for contract generation');
    }
    
    // Criar contrato baseado no orçamento
    const { error } = await supabase
      .from('contracts')
      .insert({
        tenant_id: this.tenantId,
        patient_id: quote.patient_id,
        treatment_plan_id: quote.id,
        contract_number: `CTR-${Date.now()}`, // Gerar número único
        title: quote.title,
        total_value: quote.total_estimated_cost,
        payment_terms: quote.payment_terms,
        status: 'draft',
        template_used: 'default'
      });
      
    if (error) {
      logger.error('Error creating contract from quote', error, { quoteId });
      throw error;
    }
    
    logger.info('Contract created from approved quote', { 
      tenantId: this.tenantId, 
      quoteId 
    });
  }
}

export { QuoteService };
```

---

## 🎨 **FRONTEND - COMPONENTES FUNCIONAIS**

#### **1. Kanban Board Component**
```typescript
// src/components/Sales/KanbanBoard.tsx
import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { QuoteService } from '@/services/QuoteService';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/lib/logger';

interface KanbanBoardProps {
  className?: string;
}

interface QuoteCard {
  id: string;
  patientName: string;
  totalValue: number;
  createdAt: Date;
  professionalName: string;
  lastActivity: string;
  status: string;
}

interface KanbanColumn {
  id: string;
  title: string;
  status: string;
  color: string;
  cards: QuoteCard[];
  count: number;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ className }) => {
  const { user } = useAuth();
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState({
    totalValue: 0,
    conversionRate: 0,
    averageTimeToClose: 0
  });
  
  const quoteService = new QuoteService(user?.user_metadata?.tenant_id);
  
  useEffect(() => {
    loadKanbanData();
  }, []);
  
  const loadKanbanData = async () => {
    try {
      setLoading(true);
      const { columns: kanbanColumns, quotes, metrics: kanbanMetrics } = await quoteService.getKanbanData();
      
      // Transformar dados para o formato do componente
      const columnsWithCards = kanbanColumns.map(column => ({
        ...column,
        cards: quotes
          .filter(quote => quote.status === column.status)
          .map(quote => ({
            id: quote.id,
            patientName: quote.patient?.full_name || 'Paciente não encontrado',
            totalValue: quote.totalValue,
            createdAt: new Date(quote.createdAt),
            professionalName: quote.dentist?.full_name || 'Profissional não encontrado',
            lastActivity: getLastActivity(quote),
            status: quote.status
          }))
      }));
      
      setColumns(columnsWithCards);
      setMetrics(kanbanMetrics);
    } catch (error) {
      logger.error('Error loading kanban data', error as Error);
    } finally {
      setLoading(false);
    }
  };
  
  const getLastActivity = (quote: any): string => {
    if (quote.respondedAt) {
      return `Respondido em ${new Date(quote.respondedAt).toLocaleDateString()}`;
    }
    if (quote.sentAt) {
      return `Enviado em ${new Date(quote.sentAt).toLocaleDateString()}`;
    }
    return `Criado em ${new Date(quote.createdAt).toLocaleDateString()}`;
  };
  
  const handleDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;
    
    if (!destination) return;
    if (destination.droppableId === source.droppableId) return;
    
    try {
      // Atualizar estado local imediatamente para UX responsiva
      const newColumns = [...columns];
      const sourceColumn = newColumns.find(col => col.id === source.droppableId);
      const destColumn = newColumns.find(col => col.id === destination.droppableId);
      
      if (!sourceColumn || !destColumn) return;
      
      const draggedCard = sourceColumn.cards[source.index];
      sourceColumn.cards.splice(source.index, 1);
      destColumn.cards.splice(destination.index, 0, {
        ...draggedCard,
        status: destColumn.status
      });
      
      // Atualizar contadores
      sourceColumn.count = sourceColumn.cards.length;
      destColumn.count = destColumn.cards.length;
      
      setColumns(newColumns);
      
      // Atualizar no backend
      await quoteService.updateQuoteStatus(
        draggableId, 
        destColumn.status as any, 
        user?.id || ''
      );
      
      // Recarregar métricas
      await loadKanbanData();
      
    } catch (error) {
      logger.error('Error updating quote status via drag and drop', error as Error);
      // Reverter mudança em caso de erro
      await loadKanbanData();
    }
  };
  
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Métricas do Funil */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">Valor Total Aprovado</h3>
          <p className="text-2xl font-bold text-green-600">
            R$ {metrics.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">Taxa de Conversão</h3>
          <p className="text-2xl font-bold text-blue-600">
            {metrics.conversionRate}%
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow-md">
          <h3 className="text-sm font-medium text-gray-500">Tempo Médio de Fechamento</h3>
          <p className="text-2xl font-bold text-purple-600">
            {metrics.averageTimeToClose} dias
          </p>
        </div>
      </div>
      
      {/* Kanban Board */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex gap-6 overflow-x-auto pb-4">
          {columns.map(column => (
            <div key={column.id} className="min-w-80 bg-gray-50 rounded-lg p-4">
              {/* Header da Coluna */}
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold text-gray-700">{column.title}</h3>
                <span className={`px-2 py-1 text-xs font-medium rounded-full ${column.color} text-gray-700`}>
                  {column.count}
                </span>
              </div>
              
              {/* Cards da Coluna */}
              <Droppable droppableId={column.id}>
                {(provided, snapshot) => (
                  <div
                    ref={provided.innerRef}
                    {...provided.droppableProps}
                    className={`space-y-3 min-h-32 ${
                      snapshot.isDraggingOver ? 'bg-blue-50' : ''
                    } transition-colors duration-200 rounded-lg p-2`}
                  >
                    {column.cards.map((card, index) => (
                      <Draggable key={card.id} draggableId={card.id} index={index}>
                        {(provided, snapshot) => (
                          <div
                            ref={provided.innerRef}
                            {...provided.draggableProps}
                            {...provided.dragHandleProps}
                            className={`bg-white p-4 rounded-lg shadow-sm border border-gray-200 cursor-move ${
                              snapshot.isDragging ? 'shadow-lg rotate-2' : 'hover:shadow-md'
                            } transition-all duration-200`}
                          >
                            {/* Card Content */}
                            <div className="space-y-2">
                              <h4 className="font-medium text-gray-800 text-sm">
                                {card.patientName}
                              </h4>
                              
                              <div className="flex justify-between items-center">
                                <span className="text-lg font-bold text-green-600">
                                  R$ {card.totalValue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                                </span>
                              </div>
                              
                              <div className="text-xs text-gray-500 space-y-1">
                                <div>Dr(a). {card.professionalName}</div>
                                <div>{card.lastActivity}</div>
                              </div>
                              
                              {/* Action Buttons */}
                              <div className="flex gap-2 mt-3">
                                <button className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">
                                  Ver Detalhes
                                </button>
                                <button className="text-xs px-2 py-1 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors">
                                  Gerar Cobrança
                                </button>
                              </div>
                            </div>
                          </div>
                        )}
                      </Draggable>
                    ))}
                    {provided.placeholder}
                  </div>
                )}
              </Droppable>
            </div>
          ))}
        </div>
      </DragDropContext>
    </div>
  );
};

export default KanbanBoard;
```

#### **2. Payment Generator Component**
```typescript
// src/components/AccountsReceivable/PaymentGenerator.tsx
import React, { useState } from 'react';
import { AsaasService } from '@/services/AsaasService';
import { useAuth } from '@/contexts/AuthContext';
import { logger } from '@/lib/logger';

interface PaymentGeneratorProps {
  accountReceivableId: string;
  patientData: {
    name: string;
    email: string;
    cpf: string;
    phone?: string;
  };
  amount: number;
  description: string;
  onPaymentGenerated: (paymentData: any) => void;
  onClose: () => void;
}

type PaymentMethod = 'PIX' | 'BOLETO' | 'CREDIT_CARD';

const PaymentGenerator: React.FC<PaymentGeneratorProps> = ({
  accountReceivableId,
  patientData,
  amount,
  description,
  onPaymentGenerated,
  onClose
}) => {
  const { user } = useAuth();
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('PIX');
  const [loading, setLoading] = useState(false);
  const [installments, setInstallments] = useState(1);
  const [generatedPayment, setGeneratedPayment] = useState<any>(null);
  
  const asaasService = new AsaasService(user?.user_metadata?.tenant_id);
  
  const generatePayment = async () => {
    try {
      setLoading(true);
      logger.info('Starting payment generation', {
        accountReceivableId,
        paymentMethod,
        amount
      });
      
      // 1. Criar ou buscar cliente no ASAAS
      let asaasCustomer;
      try {
        asaasCustomer = await asaasService.createCustomer({
          name: patientData.name,
          email: patientData.email,
          phone: patientData.phone,
          cpfCnpj: patientData.cpf,
        });
      } catch (error: any) {
        if (error.message.includes('already exists')) {
          // Cliente já existe, buscar pelo CPF
          // Implementar busca de cliente existente
          throw new Error('Cliente já cadastrado no ASAAS. Implementar busca de cliente existente.');
        }
        throw error;
      }
      
      // 2. Calcular data de vencimento (3 dias úteis para PIX/Cartão, 7 dias para boleto)
      const daysToAdd = paymentMethod === 'BOLETO' ? 7 : 3;
      const dueDate = new Date();
      dueDate.setDate(dueDate.getDate() + daysToAdd);
      
      // 3. Criar cobrança no ASAAS
      const paymentData = {
        customer: asaasCustomer.id,
        billingType: paymentMethod,
        value: amount,
        dueDate: dueDate.toISOString().split('T')[0], // YYYY-MM-DD
        description,
        externalReference: accountReceivableId,
        ...(paymentMethod === 'CREDIT_CARD' && installments > 1 && {
          installmentCount: installments,
          installmentValue: Math.round((amount / installments) * 100) / 100
        })
      };
      
      const asaasPayment = await asaasService.createPayment(paymentData);
      
      // 4. Salvar transação no banco local
      const { data: transaction, error } = await supabase
        .from('payment_transactions')
        .insert({
          tenant_id: user?.user_metadata?.tenant_id,
          account_receivable_id: accountReceivableId,
          asaas_payment_id: asaasPayment.id,
          asaas_customer_id: asaasCustomer.id,
          amount: amount,
          payment_method: paymentMethod,
          installments: installments,
          status: 'PENDING',
          pix_qr_code: asaasPayment.pixTransaction?.qrCode?.payload,
          pix_expires_at: asaasPayment.pixTransaction?.expirationDate,
          boleto_url: asaasPayment.bankSlipUrl,
          boleto_expires_at: paymentMethod === 'BOLETO' ? dueDate.toISOString() : null,
          credit_card_link: asaasPayment.invoiceUrl,
          credit_card_expires_at: paymentMethod === 'CREDIT_CARD' ? dueDate.toISOString() : null,
          customer_data: {
            name: patientData.name,
            email: patientData.email,
            cpf: patientData.cpf,
            phone: patientData.phone
          },
          description
        })
        .select()
        .single();
        
      if (error) {
        logger.error('Error saving payment transaction', error);
        throw error;
      }
      
      setGeneratedPayment({
        ...asaasPayment,
        transaction
      });
      
      onPaymentGenerated({
        ...asaasPayment,
        transaction
      });
      
      logger.info('Payment generated successfully', {
        paymentId: asaasPayment.id,
        paymentMethod,
        amount
      });
      
    } catch (error) {
      logger.error('Error generating payment', error as Error);
      alert('Erro ao gerar cobrança. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };
  
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    alert(`${label} copiado para a área de transferência!`);
  };
  
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Gerar Cobrança</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>
        
        {!generatedPayment ? (
          <div className="space-y-4">
            {/* Informações do Pagamento */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium mb-2">Detalhes da Cobrança</h4>
              <div className="text-sm space-y-1">
                <div>Paciente: {patientData.name}</div>
                <div>Valor: R$ {amount.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</div>
                <div>Descrição: {description}</div>
              </div>
            </div>
            
            {/* Seleção de Método de Pagamento */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Método de Pagamento
              </label>
              <div className="space-y-2">
                {(['PIX', 'BOLETO', 'CREDIT_CARD'] as PaymentMethod[]).map(method => (
                  <label key={method} className="flex items-center">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={method}
                      checked={paymentMethod === method}
                      onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                      className="mr-2"
                    />
                    <span className="text-sm">
                      {method === 'PIX' && 'PIX (Instantâneo)'}
                      {method === 'BOLETO' && 'Boleto Bancário'}
                      {method === 'CREDIT_CARD' && 'Cartão de Crédito'}
                    </span>
                  </label>
                ))}
              </div>
            </div>
            
            {/* Parcelamento para Cartão de Crédito */}
            {paymentMethod === 'CREDIT_CARD' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Número de Parcelas
                </label>
                <select
                  value={installments}
                  onChange={(e) => setInstallments(Number(e.target.value))}
                  className="w-full border border-gray-300 rounded-md px-3 py-2"
                >
                  {Array.from({ length: 12 }, (_, i) => i + 1).map(num => (
                    <option key={num} value={num}>
                      {num}x de R$ {(amount / num).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            {/* Botão de Gerar */}
            <button
              onClick={generatePayment}
              disabled={loading}
              className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Gerando...' : 'Gerar Cobrança'}
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Cobrança Gerada com Sucesso */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <h4 className="font-medium text-green-800 mb-2">✅ Cobrança Gerada com Sucesso!</h4>
            </div>
            
            {/* Dados da Cobrança PIX */}
            {paymentMethod === 'PIX' && generatedPayment.pixTransaction && (
              <div className="space-y-3">
                <div className="text-center">
                  <img
                    src={generatedPayment.pixTransaction.qrCode.encodedImage}
                    alt="QR Code PIX"
                    className="mx-auto mb-2"
                  />
                  <p className="text-sm text-gray-600">Escaneie o QR Code acima</p>
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    PIX Copia e Cola:
                  </label>
                  <div className="flex">
                    <input
                      type="text"
                      value={generatedPayment.pixTransaction.qrCode.payload}
                      readOnly
                      className="flex-1 border border-gray-300 rounded-l-md px-3 py-2 text-xs"
                    />
                    <button
                      onClick={() => copyToClipboard(
                        generatedPayment.pixTransaction.qrCode.payload,
                        'PIX Copia e Cola'
                      )}
                      className="bg-blue-600 text-white px-3 py-2 rounded-r-md hover:bg-blue-700"
                    >
                      Copiar
                    </button>
                  </div>
                </div>
                
                <p className="text-xs text-gray-500">
                  Válido até: {new Date(generatedPayment.pixTransaction.expirationDate).toLocaleString()}
                </p>
              </div>
            )}
            
            {/* Dados da Cobrança Boleto */}
            {paymentMethod === 'BOLETO' && generatedPayment.bankSlipUrl && (
              <div className="space-y-3">
                <div>
                  <button
                    onClick={() => window.open(generatedPayment.bankSlipUrl, '_blank')}
                    className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700"
                  >
                    📄 Abrir Boleto Bancário
                  </button>
                </div>
                
                <div>
                  <button
                    onClick={() => copyToClipboard(generatedPayment.bankSlipUrl, 'Link do boleto')}
                    className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200"
                  >
                    📋 Copiar Link do Boleto
                  </button>
                </div>
              </div>
            )}
            
            {/* Dados da Cobrança Cartão */}
            {paymentMethod === 'CREDIT_CARD' && generatedPayment.invoiceUrl && (
              <div className="space-y-3">
                <div>
                  <button
                    onClick={() => window.open(generatedPayment.invoiceUrl, '_blank')}
                    className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700"
                  >
                    💳 Pagar com Cartão
                  </button>
                </div>
                
                <div>
                  <button
                    onClick={() => copyToClipboard(generatedPayment.invoiceUrl, 'Link de pagamento')}
                    className="w-full bg-gray-100 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-200"
                  >
                    📋 Copiar Link de Pagamento
                  </button>
                </div>
                
                {installments > 1 && (
                  <p className="text-sm text-gray-600 text-center">
                    {installments}x de R$ {(amount / installments).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}
                  </p>
                )}
              </div>
            )}
            
            {/* Instruções */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
              <p className="text-sm text-blue-800">
                💡 <strong>Próximos passos:</strong>
                <br />• Envie o {paymentMethod === 'PIX' ? 'QR Code ou chave PIX' : paymentMethod === 'BOLETO' ? 'boleto' : 'link de pagamento'} para o paciente
                <br />• O pagamento será confirmado automaticamente
                <br />• Você receberá uma notificação quando pago
              </p>
            </div>
            
            <button
              onClick={onClose}
              className="w-full bg-gray-600 text-white py-2 px-4 rounded-md hover:bg-gray-700"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default PaymentGenerator;
```

---

## ✅ **CRITÉRIOS DE ACEITE DETALHADOS**

### **ASAAS Integration - Todos Funcionais**
- [ ] Configuração de chaves API (sandbox/produção) funcional
- [ ] Criação de clientes ASAAS automática ou busca existente
- [ ] Geração de PIX com QR Code visível e cópia funcional
- [ ] Geração de boleto com URL acessível e download
- [ ] Link de cartão de crédito com parcelamento funcional
- [ ] Webhook endpoint recebendo confirmações sem falhas
- [ ] Baixa automática de contas a receber após confirmação
- [ ] Notificações internas quando pagamento confirmado
- [ ] Logs estruturados de todas as operações ASAAS
- [ ] Error handling robusto com retry automático

### **Funil de Vendas Kanban - UX Perfeita**
- [ ] 5 colunas do Kanban visíveis e com contadores atualizados
- [ ] Drag & drop entre colunas atualizando status no backend instantaneamente
- [ ] Cards exibindo: paciente, valor, profissional, última atividade
- [ ] Métricas em tempo real: valor total, conversão, tempo médio
- [ ] Filtros por profissional, período, valor funcionais
- [ ] Notificações quando orçamento muda de status
- [ ] Interface responsiva em mobile e desktop
- [ ] Performance otimizada mesmo com 100+ orçamentos

---

## 🧪 **PLANO DE TESTES ABRANGENTE**

### **Testes de Integração ASAAS**
- [ ] **PIX**: Criar pagamento, receber QR Code, simular pagamento, verificar webhook
- [ ] **Boleto**: Gerar boleto, abrir URL, verificar dados corretos
- [ ] **Cartão**: Criar cobrança parcelada, acessar link, simular pagamento
- [ ] **Webhook**: Simular todos os status possíveis (RECEIVED, CONFIRMED, FAILED)
- [ ] **Error Handling**: Simular API down, chave inválida, cliente duplicado

### **Testes de UI/UX**
- [ ] **Kanban Responsivo**: Testar em mobile (375px), tablet (768px), desktop (1200px+)
- [ ] **Drag & Drop**: Funcionar em touch devices e mouse
- [ ] **Loading States**: Mostrar spinners durante operações assíncronas
- [ ] **Error States**: Mensagens claras quando operações falham
- [ ] **Performance**: Máximo 3 segundos para carregar kanban com 50 cards

### **Testes de Negócio**
- [ ] **Fluxo Completo**: Orçamento → Aprovado → Cobrança → Pagamento → Baixa
- [ ] **Múltiplos Métodos**: PIX, Boleto e Cartão funcionando em paralelo
- [ ] **Notificações**: Secretária recebe aviso quando orçamento aprovado
- [ ] **Métricas**: Contadores atualizando após mudanças de status

---

## 🚨 **RISCOS E MITIGAÇÕES DETALHADAS**

### **Riscos Técnicos**
- **Webhook ASAAS instável**: 
  - Implementar retry exponential backoff
  - Queue de processamento com Redis
  - Fallback para consulta manual de pagamentos
  
- **Rate limiting ASAAS**: 
  - Cache de clientes existentes
  - Throttling das chamadas API
  - Pool de connections otimizado

- **PIX/Boleto falhas temporárias**: 
  - Fallback automático entre métodos
  - Retry inteligente baseado no erro
  - Interface clara sobre status da operação

### **Riscos de UX**
- **Kanban confuso para secretárias**: 
  - User testing com 3 secretárias reais
  - Tutorial interativo no primeiro acesso
  - Tooltips explicativos em cada coluna

- **Performance com muitos cards**: 
  - Virtualização de componentes (react-window)
  - Pagination de 50 cards por vez
  - Lazy loading de imagens

- **Mobile experience ruim**: 
  - Touch-friendly drag and drop
  - Cards otimizados para telas pequenas
  - Navigation adaptativa

### **Riscos de Negócio**
- **Secretárias resistentes à mudança**: 
  - Treinamento dedicado
  - Implementação gradual (opt-in inicial)
  - Feedback loop constante

- **Integração ASAAS custosa**: 
  - Negociar tarifas preferenciais
  - Monitorar custos por transação
  - Alternative providers como backup

---

## 📦 **ENTREGÁVEIS DETALHADOS DA SPRINT 1**

### **Backend - Serviços Core**
- [ ] **AsaasService.ts**: Integração completa com error handling
- [ ] **QuoteService.ts**: Gerenciamento completo do funil
- [ ] **Webhook endpoint**: `/api/webhooks/asaas` funcional
- [ ] **Migrações**: Todas as tabelas criadas e testadas
- [ ] **Triggers**: Notificações automáticas funcionando

### **Frontend - Componentes Funcionais**  
- [ ] **KanbanBoard**: Drag & drop funcional e responsivo
- [ ] **PaymentGenerator**: Modal completa com todos os métodos
- [ ] **NotificationCenter**: Sistema de alertas interno
- [ ] **AsaasConfiguration**: Tela de configuração de chaves API
- [ ] **PaymentHistory**: Histórico de transações por conta

### **DevOps - Infraestrutura**
- [ ] **Webhook URL**: Configurada no ASAAS sandbox e produção
- [ ] **Environment variables**: Todas documentadas e validadas
- [ ] **Monitoring**: Logs estruturados para debugging
- [ ] **Error tracking**: Sentry capturando erros ASAAS
- [ ] **Performance monitoring**: Métricas de response time

### **Documentation**
- [ ] **API Documentation**: Endpoints webhook documentados
- [ ] **User Guide**: Manual para secretárias usarem kanban
- [ ] **Technical Guide**: Como configurar ASAAS
- [ ] **Troubleshooting**: Guia de resolução de problemas

---

## 🎯 **DEFINIÇÃO DE PRONTO (Definition of Done)**

Para a Sprint 1 ser considerada **100% COMPLETA**, todos os itens abaixo devem estar ✅:

### **Funcionalidades Core**
- [ ] Secretária consegue configurar ASAAS (sandbox) via interface
- [ ] Secretária consegue gerar PIX, Boleto e Link Cartão em < 30 segundos
- [ ] Webhook ASAAS processa confirmações em < 5 segundos
- [ ] Kanban board carrega < 3 segundos com 50 orçamentos
- [ ] Drag & drop funciona sem bugs em Chrome, Safari, Firefox

### **Quality Gates**
- [ ] **Tests**: 90%+ cobertura nos serviços críticos
- [ ] **Performance**: Lighthouse score > 85 em mobile
- [ ] **Accessibility**: WCAG AA compliance
- [ ] **Security**: Nenhuma API key commitada no código
- [ ] **Browser Support**: Chrome 90+, Safari 14+, Firefox 88+

### **Business Validation**
- [ ] **End-to-End**: Fluxo completo testado com ASAAS sandbox
- [ ] **User Testing**: Mínimo 2 secretárias aprovaram a UX
- [ ] **Stakeholder Sign-off**: Product Owner aprovou todas as funcionalidades
- [ ] **Documentation**: Guias de usuário e técnico completos

### **Production Readiness**
- [ ] **Monitoring**: Dashboards de saúde do sistema
- [ ] **Alerts**: Notificações de falhas críticas configuradas
- [ ] **Backup Strategy**: Dados de pagamento com backup automático
- [ ] **Rollback Plan**: Processo documentado de rollback

---

## 📈 **MÉTRICAS DE SUCESSO**

### **Métricas Técnicas** (Semana 1)
- API Response Time: < 500ms para 95% das chamadas
- Webhook Processing Time: < 5 segundos
- Error Rate: < 1% nas integrações ASAAS
- Uptime: 99.9% do sistema de pagamentos

### **Métricas de Produto** (Semana 2)
- Time to Generate Payment: < 30 segundos
- Kanban Load Time: < 3 segundos
- User Task Success Rate: > 95%
- Mobile Usage: Interface funcional em dispositivos móveis

### **Métricas de Negócio** (Pós-deploy)
- Payment Conversion Rate: Baseline para próximas sprints
- Time to Payment: Redução de 80% vs processo manual
- User Adoption Rate: > 70% das secretárias usando ativamente
- Customer Satisfaction: > 4.5/5 no NPS

---

**🚀 SPRINT 1 = GAME CHANGER**

Esta sprint transforma o VittaSystem de **demonstração técnica** para **ferramenta comercial real**.

**Status**: ✅ Especificações completas - Pronto para aprovação e execução imediata.

---

**Próximo passo**: Aprovação para início da **Sprint 1** ou criação das **Sprints 2-6**?
