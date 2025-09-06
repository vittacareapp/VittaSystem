import { logger } from '@/lib/logger';
import { captureError, BusinessErrors } from '@/lib/errorTracking';
import { supabase } from '@/lib/supabase';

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

interface PaymentTransactionData {
  id: string;
  asaasPaymentId: string;
  amount: number;
  paymentMethod: string;
  status: string;
  pixQrCode?: string;
  boletoUrl?: string;
  creditCardLink?: string;
  expiresAt?: string;
}

export class AsaasService {
  private baseURL: string;
  private apiKey: string;
  private tenantId: string;
  private environment: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.environment = 'sandbox'; // Será inicializado no initializeApiKey
    this.baseURL = 'https://sandbox.asaas.com/api/v3'; // Default
  }
  
  /**
   * Inicializar configuração do ASAAS para o tenant
   */
  async initialize(): Promise<void> {
    try {
      const { data: config, error } = await supabase
        .from('payment_gateway_configurations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('provider', 'asaas')
        .eq('active', true)
        .single();
        
      if (error || !config) {
        throw new Error(`ASAAS configuration not found for tenant ${this.tenantId}`);
      }
      
      this.environment = config.environment || 'sandbox';
      this.apiKey = this.environment === 'production' 
        ? config.api_key_production 
        : config.api_key_sandbox;
        
      this.baseURL = this.environment === 'production' 
        ? 'https://api.asaas.com/v3'
        : 'https://sandbox.asaas.com/api/v3';
        
      if (!this.apiKey) {
        throw new Error(`ASAAS API key not configured for environment: ${this.environment}`);
      }
      
      logger.info('ASAAS service initialized', {
        tenantId: this.tenantId,
        environment: this.environment,
        baseURL: this.baseURL
      });
      
    } catch (error) {
      logger.error('Failed to initialize ASAAS service', error as Error, {
        tenantId: this.tenantId
      });
      throw error;
    }
  }
  
  /**
   * Fazer requisição para API ASAAS
   */
  private async makeRequest(endpoint: string, options: RequestInit = {}): Promise<any> {
    if (!this.apiKey) {
      await this.initialize();
    }
    
    const url = `${this.baseURL}${endpoint}`;
    
    logger.debug('Making ASAAS API request', {
      tenantId: this.tenantId,
      endpoint,
      method: options.method || 'GET'
    });
    
    try {
      const response = await fetch(url, {
        ...options,
        headers: {
          'Content-Type': 'application/json',
          'access_token': this.apiKey,
          'User-Agent': 'VittaSystem-MVP/2.1.0',
          ...options.headers,
        },
      });
      
      const data = await response.json();
      
      if (!response.ok) {
        logger.error('ASAAS API Error', new Error(data.message || 'Unknown error'), {
          tenantId: this.tenantId,
          endpoint,
          status: response.status,
          response: data
        });
        
        captureError(new Error(`ASAAS API Error: ${data.message || 'Unknown error'}`), {
          tenantId: this.tenantId,
          component: 'AsaasService',
          operation: endpoint,
          metadata: { status: response.status, response: data }
        });
        
        throw new Error(`ASAAS API Error: ${data.message || 'Unknown error'}`);
      }
      
      logger.debug('ASAAS API request successful', {
        tenantId: this.tenantId,
        endpoint,
        status: response.status
      });
      
      return data;
      
    } catch (error) {
      if (error instanceof Error && error.message.includes('ASAAS API Error')) {
        throw error;
      }
      
      logger.error('Network error calling ASAAS API', error as Error, {
        tenantId: this.tenantId,
        endpoint,
        url
      });
      
      throw new Error('Falha de conectividade com ASAAS. Tente novamente.');
    }
  }
  
  /**
   * Criar ou buscar cliente no ASAAS
   */
  async createCustomer(customerData: Omit<AsaasCustomer, 'id'>): Promise<AsaasCustomer> {
    logger.info('Creating ASAAS customer', {
      tenantId: this.tenantId,
      customerName: customerData.name,
      customerEmail: customerData.email,
      component: 'AsaasService'
    });
    
    try {
      // Primeiro tentar buscar cliente existente pelo CPF/CNPJ
      const existingCustomer = await this.findCustomerByCpfCnpj(customerData.cpfCnpj);
      
      if (existingCustomer) {
        logger.info('Existing ASAAS customer found', {
          tenantId: this.tenantId,
          customerId: existingCustomer.id,
          customerName: existingCustomer.name
        });
        return existingCustomer;
      }
      
      // Criar novo cliente
      const data = await this.makeRequest('/customers', {
        method: 'POST',
        body: JSON.stringify(customerData),
      });
      
      logger.info('ASAAS customer created successfully', {
        tenantId: this.tenantId,
        customerId: data.id,
        customerName: data.name
      });
      
      return data;
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'AsaasService',
        operation: 'createCustomer',
        metadata: { customerData }
      });
      throw error;
    }
  }
  
  /**
   * Buscar cliente existente por CPF/CNPJ
   */
  private async findCustomerByCpfCnpj(cpfCnpj: string): Promise<AsaasCustomer | null> {
    try {
      const response = await this.makeRequest(`/customers?cpfCnpj=${encodeURIComponent(cpfCnpj)}`);
      
      if (response.data && response.data.length > 0) {
        return response.data[0];
      }
      
      return null;
    } catch (error) {
      // Se der erro na busca, não é crítico - vamos tentar criar
      logger.warn('Failed to search existing customer', {
        tenantId: this.tenantId,
        cpfCnpj: cpfCnpj.substring(0, 3) + '***' // Log parcial por segurança
      });
      return null;
    }
  }
  
  /**
   * Criar cobrança no ASAAS
   */
  async createPayment(paymentData: AsaasPaymentRequest): Promise<AsaasPaymentResponse> {
    logger.info('Creating ASAAS payment', {
      tenantId: this.tenantId,
      paymentMethod: paymentData.billingType,
      amount: paymentData.value,
      externalReference: paymentData.externalReference,
      component: 'AsaasService'
    });
    
    try {
      const data = await this.makeRequest('/payments', {
        method: 'POST',
        body: JSON.stringify(paymentData),
      });
      
      logger.info('ASAAS payment created successfully', {
        tenantId: this.tenantId,
        paymentId: data.id,
        status: data.status,
        paymentMethod: paymentData.billingType,
        amount: paymentData.value
      });
      
      return data;
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'AsaasService',
        operation: 'createPayment',
        metadata: { paymentData }
      });
      throw error;
    }
  }
  
  /**
   * Buscar detalhes de um pagamento
   */
  async getPayment(paymentId: string): Promise<AsaasPaymentResponse> {
    try {
      const data = await this.makeRequest(`/payments/${paymentId}`);
      
      logger.debug('ASAAS payment retrieved', {
        tenantId: this.tenantId,
        paymentId,
        status: data.status
      });
      
      return data;
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'AsaasService',
        operation: 'getPayment',
        metadata: { paymentId }
      });
      throw error;
    }
  }
  
  /**
   * Processar webhook do ASAAS
   */
  async handleWebhook(webhookData: any): Promise<void> {
    logger.info('Processing ASAAS webhook', {
      tenantId: this.tenantId,
      event: webhookData.event,
      paymentId: webhookData.payment?.id,
      component: 'AsaasService'
    });
    
    try {
      const { event, payment } = webhookData;
      
      if (!payment?.id) {
        throw new Error('Invalid webhook data: missing payment ID');
      }
      
      // Atualizar status do pagamento no banco local
      const { error: updateError } = await supabase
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
        
      if (updateError) {
        throw updateError;
      }
      
      // Se pagamento confirmado, processar baixa automática
      if (payment.status === 'RECEIVED' || payment.status === 'CONFIRMED') {
        await this.processPaymentConfirmation(payment.id);
      }
      
      logger.info('ASAAS webhook processed successfully', {
        tenantId: this.tenantId,
        paymentId: payment.id,
        newStatus: payment.status,
        event
      });
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'AsaasService',
        operation: 'handleWebhook',
        metadata: { webhookData }
      });
      throw error;
    }
  }
  
  /**
   * Mapear status ASAAS para status interno
   */
  private mapAsaasStatusToInternal(asaasStatus: string): string {
    const statusMap: Record<string, string> = {
      'PENDING': 'PENDING',
      'RECEIVED': 'CONFIRMED',
      'CONFIRMED': 'CONFIRMED',
      'OVERDUE': 'PENDING',
      'REFUNDED': 'REFUNDED',
      'RECEIVED_IN_CASH': 'CONFIRMED',
      'REFUND_REQUESTED': 'REFUNDED',
      'REFUND_IN_PROGRESS': 'REFUNDED',
      'CHARGEBACK_REQUESTED': 'CHARGEBACK',
      'CHARGEBACK_DISPUTE': 'CHARGEBACK',
      'AWAITING_CHARGEBACK_REVERSAL': 'CHARGEBACK',
      'DUNNING_REQUESTED': 'PENDING',
      'DUNNING_RECEIVED': 'CONFIRMED',
      'AWAITING_RISK_ANALYSIS': 'PENDING',
    };
    
    return statusMap[asaasStatus] || 'PENDING';
  }
  
  /**
   * Processar confirmação de pagamento
   */
  private async processPaymentConfirmation(asaasPaymentId: string): Promise<void> {
    try {
      // Buscar a transação local
      const { data: transaction, error: fetchError } = await supabase
        .from('payment_transactions')
        .select(`
          id,
          account_receivable_id,
          amount,
          description,
          customer_data,
          accounts_receivable (
            id,
            patient_id,
            description,
            patients (
              full_name,
              email
            )
          )
        `)
        .eq('asaas_payment_id', asaasPaymentId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (fetchError || !transaction) {
        throw new Error(`Payment transaction not found for ASAAS payment ${asaasPaymentId}`);
      }
      
      // Baixar conta a receber
      const { error: receiveableError } = await supabase
        .from('accounts_receivable')
        .update({
          status: 'paid',
          paid_at: new Date().toISOString(),
          paid_amount: transaction.amount,
          payment_method: 'ASAAS',
          notes: `Pagamento confirmado via ASAAS. ID: ${asaasPaymentId}`,
          updated_at: new Date().toISOString()
        })
        .eq('id', transaction.account_receivable_id);
        
      if (receiveableError) {
        throw receiveableError;
      }
      
      // Criar notificação de pagamento recebido
      await supabase
        .from('internal_notifications')
        .insert({
          tenant_id: this.tenantId,
          user_id: null, // Notificação geral
          type: 'payment_received',
          title: 'Pagamento Confirmado! 💰',
          message: `Pagamento de R$ ${transaction.amount.toFixed(2)} confirmado via ${transaction.customer_data?.name || 'Cliente'}`,
          related_entity_type: 'payment_transaction',
          related_entity_id: transaction.id,
          action_url: `/financial/accounts-receivable?highlight=${transaction.account_receivable_id}`,
          action_label: 'Ver Detalhes',
          priority: 'high'
        });
        
      logger.info('Payment confirmation processed successfully', {
        tenantId: this.tenantId,
        asaasPaymentId,
        accountReceivableId: transaction.account_receivable_id,
        amount: transaction.amount,
        patientName: transaction.accounts_receivable?.patients?.full_name
      });
      
    } catch (error) {
      logger.error('Error processing payment confirmation', error as Error, {
        tenantId: this.tenantId,
        asaasPaymentId
      });
      
      // Criar notificação de erro para admin
      await supabase
        .from('internal_notifications')
        .insert({
          tenant_id: this.tenantId,
          user_id: null,
          type: 'system_alert',
          title: 'Erro no Processamento de Pagamento',
          message: `Falha ao processar confirmação do pagamento ${asaasPaymentId}. Verificar manualmente.`,
          priority: 'urgent',
          action_url: '/financial/accounts-receivable',
          action_label: 'Verificar'
        });
        
      throw error;
    }
  }
  
  /**
   * Criar transação local e cobrança ASAAS
   */
  async generatePayment(accountReceivableId: string, paymentMethod: 'PIX' | 'BOLETO' | 'CREDIT_CARD', installments: number = 1): Promise<PaymentTransactionData> {
    try {
      // Buscar dados da conta a receber
      const { data: accountReceivable, error: arError } = await supabase
        .from('accounts_receivable')
        .select(`
          id,
          amount,
          due_date,
          description,
          patient_id,
          patients (
            full_name,
            email,
            phone,
            cpf,
            address,
            city,
            state,
            zip_code
          )
        `)
        .eq('id', accountReceivableId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (arError || !accountReceivable) {
        throw new Error(`Account receivable not found: ${accountReceivableId}`);
      }
      
      // Criar ou buscar cliente no ASAAS
      const asaasCustomer = await this.createCustomer({
        name: accountReceivable.patients.full_name,
        email: accountReceivable.patients.email,
        phone: accountReceivable.patients.phone,
        cpfCnpj: accountReceivable.patients.cpf,
        address: accountReceivable.patients.address,
        city: accountReceivable.patients.city,
        state: accountReceivable.patients.state,
        postalCode: accountReceivable.patients.zip_code
      });
      
      // Calcular data de vencimento
      const dueDate = this.calculateDueDate(paymentMethod);
      
      // Criar cobrança no ASAAS
      const paymentRequest: AsaasPaymentRequest = {
        customer: asaasCustomer.id,
        billingType: paymentMethod,
        value: accountReceivable.amount,
        dueDate: dueDate.toISOString().split('T')[0],
        description: accountReceivable.description,
        externalReference: accountReceivableId,
        ...(paymentMethod === 'CREDIT_CARD' && installments > 1 && {
          installmentCount: installments,
          installmentValue: Math.round((accountReceivable.amount / installments) * 100) / 100
        })
      };
      
      const asaasPayment = await this.createPayment(paymentRequest);
      
      // Salvar transação no banco local
      const { data: transaction, error: transactionError } = await supabase
        .from('payment_transactions')
        .insert({
          tenant_id: this.tenantId,
          account_receivable_id: accountReceivableId,
          asaas_payment_id: asaasPayment.id,
          asaas_customer_id: asaasCustomer.id,
          amount: accountReceivable.amount,
          payment_method: paymentMethod,
          installments,
          status: 'PENDING',
          
          // Payment-specific data
          pix_qr_code: asaasPayment.pixTransaction?.qrCode?.payload,
          pix_qr_code_image: asaasPayment.pixTransaction?.qrCode?.encodedImage,
          pix_expires_at: asaasPayment.pixTransaction?.expirationDate,
          
          boleto_url: asaasPayment.bankSlipUrl,
          boleto_expires_at: paymentMethod === 'BOLETO' ? dueDate.toISOString() : null,
          
          credit_card_link: asaasPayment.invoiceUrl,
          credit_card_expires_at: paymentMethod === 'CREDIT_CARD' ? dueDate.toISOString() : null,
          
          // Customer e metadata
          customer_data: {
            name: accountReceivable.patients.full_name,
            email: accountReceivable.patients.email,
            cpf: accountReceivable.patients.cpf,
            phone: accountReceivable.patients.phone
          },
          description: accountReceivable.description,
          external_reference: accountReceivableId
        })
        .select()
        .single();
        
      if (transactionError) {
        logger.error('Error saving payment transaction', transactionError);
        throw transactionError;
      }
      
      logger.info('Payment generated successfully', {
        tenantId: this.tenantId,
        paymentId: asaasPayment.id,
        paymentMethod,
        amount: accountReceivable.amount,
        patientName: accountReceivable.patients.full_name
      });
      
      return {
        id: transaction.id,
        asaasPaymentId: asaasPayment.id,
        amount: accountReceivable.amount,
        paymentMethod,
        status: 'PENDING',
        pixQrCode: asaasPayment.pixTransaction?.qrCode?.payload,
        boletoUrl: asaasPayment.bankSlipUrl,
        creditCardLink: asaasPayment.invoiceUrl,
        expiresAt: this.getExpirationDate(asaasPayment, paymentMethod)
      };
      
    } catch (error) {
      logger.error('Error generating payment', error as Error, {
        tenantId: this.tenantId,
        accountReceivableId,
        paymentMethod
      });
      throw error;
    }
  }
  
  /**
   * Calcular data de vencimento baseada no método
   */
  private calculateDueDate(paymentMethod: string): Date {
    const dueDate = new Date();
    
    switch (paymentMethod) {
      case 'PIX':
        dueDate.setHours(dueDate.getHours() + 1); // PIX expira em 1 hora
        break;
      case 'BOLETO':
        dueDate.setDate(dueDate.getDate() + 7); // Boleto expira em 7 dias
        break;
      case 'CREDIT_CARD':
        dueDate.setDate(dueDate.getDate() + 3); // Cartão expira em 3 dias
        break;
      default:
        dueDate.setDate(dueDate.getDate() + 3);
    }
    
    return dueDate;
  }
  
  /**
   * Obter data de expiração do pagamento
   */
  private getExpirationDate(asaasPayment: AsaasPaymentResponse, paymentMethod: string): string {
    if (paymentMethod === 'PIX' && asaasPayment.pixTransaction?.expirationDate) {
      return asaasPayment.pixTransaction.expirationDate;
    }
    
    if (paymentMethod === 'BOLETO') {
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + 7);
      return expDate.toISOString();
    }
    
    if (paymentMethod === 'CREDIT_CARD') {
      const expDate = new Date();
      expDate.setDate(expDate.getDate() + 3);
      return expDate.toISOString();
    }
    
    return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(); // 24 horas padrão
  }
  
  /**
   * Testar conectividade com ASAAS
   */
  async testConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      await this.initialize();
      
      // Fazer uma requisição simples para testar
      await this.makeRequest('/customers?limit=1');
      
      // Atualizar último teste na configuração
      await supabase
        .from('payment_gateway_configurations')
        .update({
          last_tested_at: new Date().toISOString(),
          test_results: { success: true, tested_at: new Date().toISOString() }
        })
        .eq('tenant_id', this.tenantId)
        .eq('provider', 'asaas');
        
      logger.info('ASAAS connection test successful', {
        tenantId: this.tenantId,
        environment: this.environment
      });
      
      return { success: true };
      
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      // Salvar resultado do teste
      await supabase
        .from('payment_gateway_configurations')
        .update({
          last_tested_at: new Date().toISOString(),
          test_results: { 
            success: false, 
            error: errorMessage,
            tested_at: new Date().toISOString() 
          }
        })
        .eq('tenant_id', this.tenantId)
        .eq('provider', 'asaas');
        
      logger.error('ASAAS connection test failed', error as Error, {
        tenantId: this.tenantId,
        environment: this.environment
      });
      
      return { success: false, error: errorMessage };
    }
  }
}

// Factory function para criar instância do serviço
export function createAsaasService(tenantId: string): AsaasService {
  return new AsaasService(tenantId);
}

// Constantes úteis
export const ASAAS_PAYMENT_METHODS = ['PIX', 'BOLETO', 'CREDIT_CARD'] as const;
export const ASAAS_PAYMENT_STATUSES = ['PENDING', 'CONFIRMED', 'FAILED', 'CANCELLED', 'REFUNDED', 'CHARGEBACK'] as const;

export type AsaasPaymentMethod = typeof ASAAS_PAYMENT_METHODS[number];
export type AsaasPaymentStatus = typeof ASAAS_PAYMENT_STATUSES[number];
