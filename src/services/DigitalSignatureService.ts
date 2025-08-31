import { logger } from '@/lib/logger';
import { captureError } from '@/lib/errorTracking';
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
  deadline?: number; // days
}

interface SignatureConfiguration {
  id: string;
  tenantId: string;
  provider: 'clicksign' | 'zapsign' | 'docusign';
  apiKey: string;
  environment: 'sandbox' | 'production';
  webhookUrl?: string;
  contractTemplate?: string;
  autoSend: boolean;
  deadlineDays: number;
  active: boolean;
}

interface ContractData {
  id: string;
  contractNumber: string;
  title: string;
  totalValue: number;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerCpf: string;
}

export class DigitalSignatureService {
  private tenantId: string;
  private config: SignatureConfiguration | null = null;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Inicializar configuração do tenant
   */
  async initialize(): Promise<void> {
    try {
      const { data: config, error } = await supabase
        .from('digital_signature_configurations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('active', true)
        .single();
        
      if (error || !config) {
        throw new Error('Digital signature configuration not found');
      }
      
      this.config = {
        id: config.id,
        tenantId: config.tenant_id,
        provider: config.provider,
        apiKey: this.decryptApiKey(config.api_key_encrypted),
        environment: config.environment,
        webhookUrl: config.webhook_url,
        contractTemplate: config.contract_template_content,
        autoSend: config.auto_send_for_signature,
        deadlineDays: config.signature_deadline_days,
        active: config.active
      };
      
      logger.info('Digital signature service initialized', {
        tenantId: this.tenantId,
        provider: this.config.provider,
        environment: this.config.environment
      });
      
    } catch (error) {
      logger.error('Failed to initialize digital signature service', error as Error);
      throw error;
    }
  }
  
  /**
   * Enviar contrato para assinatura
   */
  async sendForSignature(request: SignatureRequest): Promise<string> {
    try {
      if (!this.config) {
        await this.initialize();
      }
      
      logger.info('Sending contract for signature', {
        tenantId: this.tenantId,
        contractId: request.contractId,
        signersCount: request.signers.length,
        component: 'DigitalSignatureService'
      });
      
      // 1. Buscar dados do contrato
      const contractData = await this.getContractData(request.contractId);
      
      // 2. Gerar PDF do contrato
      const contractPdf = await this.generateContractPDF(contractData);
      
      // 3. Upload documento para provider
      const documentResponse = await this.uploadDocumentToProvider(contractData, contractPdf);
      
      // 4. Criar lista de signatários
      await this.createSignersList(documentResponse.documentKey, request.signers);
      
      // 5. Salvar solicitação no banco
      const signatureUrl = await this.saveSignatureRequest(
        request.contractId,
        documentResponse,
        request.signers,
        request.deadline
      );
      
      logger.info('Contract sent for signature successfully', {
        tenantId: this.tenantId,
        contractId: request.contractId,
        documentKey: documentResponse.documentKey,
        signatureUrl
      });
      
      return signatureUrl;
      
    } catch (error) {
      logger.error('Error sending contract for signature', error as Error);
      
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'DigitalSignatureService',
        operation: 'sendForSignature',
        metadata: { contractId: request.contractId }
      });
      
      throw error;
    }
  }
  
  /**
   * Processar webhook de confirmação de assinatura
   */
  async handleWebhook(webhookData: any): Promise<void> {
    try {
      logger.info('Processing signature webhook', {
        tenantId: this.tenantId,
        event: webhookData.event,
        documentKey: webhookData.document?.key,
        component: 'DigitalSignatureService'
      });
      
      const { document, event } = webhookData;
      
      if (event === 'close' && document.status === 'closed') {
        // Documento foi assinado por todos
        await this.processCompletedSignature(document);
      } else if (event === 'sign') {
        // Assinatura individual recebida
        await this.processIndividualSignature(document, webhookData.signer);
      }
      
      // Atualizar dados do webhook
      await this.updateWebhookData(document.key, webhookData);
      
      logger.info('Signature webhook processed successfully', {
        tenantId: this.tenantId,
        event,
        documentKey: document.key
      });
      
    } catch (error) {
      logger.error('Error processing signature webhook', error as Error);
      
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'DigitalSignatureService',
        operation: 'handleWebhook',
        metadata: { webhookData }
      });
      
      throw error;
    }
  }
  
  /**
   * Buscar dados do contrato
   */
  private async getContractData(contractId: string): Promise<ContractData> {
    const { data: contract, error } = await supabase
      .from('contracts')
      .select(`
        id,
        contract_number,
        title,
        total_value,
        customer_id,
        customers:patients!customer_id (
          first_name,
          last_name,
          email,
          cpf
        )
      `)
      .eq('id', contractId)
      .eq('tenant_id', this.tenantId)
      .single();
      
    if (error || !contract) {
      throw new Error(`Contract not found: ${contractId}`);
    }
    
    return {
      id: contract.id,
      contractNumber: contract.contract_number,
      title: contract.title,
      totalValue: contract.total_value,
      customerId: contract.customer_id,
      customerName: `${contract.customers.first_name} ${contract.customers.last_name}`,
      customerEmail: contract.customers.email,
      customerCpf: contract.customers.cpf
    };
  }
  
  /**
   * Gerar PDF do contrato
   */
  private async generateContractPDF(contractData: ContractData): Promise<Buffer> {
    try {
      if (!this.config?.contractTemplate) {
        throw new Error('Contract template not configured');
      }
      
      // Substituir variáveis no template
      let htmlContent = this.config.contractTemplate;
      htmlContent = htmlContent.replace(/{{paciente_nome}}/g, contractData.customerName);
      htmlContent = htmlContent.replace(/{{paciente_cpf}}/g, contractData.customerCpf);
      htmlContent = htmlContent.replace(/{{valor_total}}/g, contractData.totalValue.toFixed(2));
      htmlContent = htmlContent.replace(/{{data_contrato}}/g, new Date().toLocaleDateString('pt-BR'));
      
      // TODO: Implementar geração real de PDF usando puppeteer ou similar
      // Por enquanto, retornar buffer mock
      const mockPdfContent = `PDF Content for Contract ${contractData.contractNumber}`;
      
      logger.info('Contract PDF generated', {
        tenantId: this.tenantId,
        contractId: contractData.id,
        size: mockPdfContent.length
      });
      
      return Buffer.from(mockPdfContent, 'utf-8');
      
    } catch (error) {
      logger.error('Error generating contract PDF', error as Error);
      throw error;
    }
  }
  
  /**
   * Upload documento para provider
   */
  private async uploadDocumentToProvider(contractData: ContractData, pdfBuffer: Buffer) {
    if (!this.config) {
      throw new Error('Service not initialized');
    }
    
    const baseUrl = this.config.provider === 'clicksign' 
      ? (this.config.environment === 'production' 
          ? 'https://api.clicksign.com/v1'
          : 'https://api.clicksign.com/v1')
      : 'https://api.zapsign.com.br/api/v1';
    
    try {
      // Mock upload para desenvolvimento
      const mockResponse = {
        documentKey: `doc_${Date.now()}`,
        documentId: `id_${Date.now()}`,
        uploadUrl: `${baseUrl}/documents/doc_${Date.now()}`,
        signUrl: `${baseUrl}/sign/doc_${Date.now()}`
      };
      
      logger.info('Document uploaded to provider (mock)', {
        tenantId: this.tenantId,
        provider: this.config.provider,
        documentKey: mockResponse.documentKey
      });
      
      return mockResponse;
      
    } catch (error) {
      logger.error('Error uploading document to provider', error as Error);
      throw error;
    }
  }
  
  /**
   * Criar lista de signatários no provider
   */
  private async createSignersList(documentKey: string, signers: Signer[]) {
    try {
      // TODO: Implementar criação real de signatários
      logger.info('Signers list created', {
        tenantId: this.tenantId,
        documentKey,
        signersCount: signers.length
      });
      
    } catch (error) {
      logger.error('Error creating signers list', error as Error);
      throw error;
    }
  }
  
  /**
   * Salvar solicitação de assinatura no banco
   */
  private async saveSignatureRequest(
    contractId: string, 
    documentResponse: any, 
    signers: Signer[],
    deadline?: number
  ): Promise<string> {
    try {
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + (deadline || this.config?.deadlineDays || 7));
      
      const { data: signatureRequest, error } = await supabase
        .from('signature_requests')
        .insert({
          tenant_id: this.tenantId,
          contract_id: contractId,
          provider_document_id: documentResponse.documentId,
          provider_document_key: documentResponse.documentKey,
          signers: signers,
          status: 'sent',
          signature_url: documentResponse.signUrl,
          sent_at: new Date().toISOString(),
          expires_at: expiresAt.toISOString()
        })
        .select()
        .single();
        
      if (error) {
        throw error;
      }
      
      return documentResponse.signUrl;
      
    } catch (error) {
      logger.error('Error saving signature request', error as Error);
      throw error;
    }
  }
  
  /**
   * Processar assinatura completa
   */
  private async processCompletedSignature(document: any) {
    try {
      // Buscar solicitação de assinatura
      const { data: signatureRequest } = await supabase
        .from('signature_requests')
        .select('contract_id')
        .eq('provider_document_key', document.key)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (signatureRequest) {
        // Atualizar status do contrato
        await supabase
          .from('contracts')
          .update({
            status: 'ASSINADO',
            signed_at: new Date().toISOString()
          })
          .eq('id', signatureRequest.contract_id);
          
        // Atualizar status da solicitação
        await supabase
          .from('signature_requests')
          .update({
            status: 'signed',
            signed_at: new Date().toISOString(),
            signed_document_url: document.downloads?.download_url
          })
          .eq('provider_document_key', document.key);
          
        // TODO: Gerar contas a receber automaticamente
        await this.generateAccountsReceivableFromContract(signatureRequest.contract_id);
        
        logger.info('Contract signature completed', {
          tenantId: this.tenantId,
          contractId: signatureRequest.contract_id
        });
      }
      
    } catch (error) {
      logger.error('Error processing completed signature', error as Error);
      throw error;
    }
  }
  
  /**
   * Processar assinatura individual
   */
  private async processIndividualSignature(document: any, signer: any) {
    logger.info('Individual signature received', {
      tenantId: this.tenantId,
      documentKey: document.key,
      signerEmail: signer?.email
    });
    
    // TODO: Implementar lógica específica para assinatura individual
  }
  
  /**
   * Atualizar dados do webhook
   */
  private async updateWebhookData(documentKey: string, webhookData: any) {
    await supabase
      .from('signature_requests')
      .update({
        webhook_received_at: new Date().toISOString(),
        webhook_data: webhookData
      })
      .eq('provider_document_key', documentKey)
      .eq('tenant_id', this.tenantId);
  }
  
  /**
   * Gerar contas a receber do contrato assinado
   */
  private async generateAccountsReceivableFromContract(contractId: string) {
    try {
      // TODO: Implementar geração automática de contas a receber
      logger.info('Generating accounts receivable from signed contract', {
        tenantId: this.tenantId,
        contractId
      });
      
    } catch (error) {
      logger.error('Error generating accounts receivable', error as Error);
    }
  }
  
  /**
   * Descriptografar chave API
   */
  private decryptApiKey(encryptedKey: string): string {
    // TODO: Implementar descriptografia real
    // Por enquanto, retornar a chave como está (assumindo que não está criptografada no sandbox)
    return encryptedKey;
  }
  
  /**
   * Listar contratos e status de assinatura
   */
  async listContractsWithSignatureStatus() {
    try {
      const { data: contracts, error } = await supabase
        .from('contracts_dashboard_view')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .order('created_at', { ascending: false });
        
      if (error) {
        throw error;
      }
      
      return contracts || [];
      
    } catch (error) {
      logger.error('Error listing contracts with signature status', error as Error);
      
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'DigitalSignatureService',
        operation: 'listContractsWithSignatureStatus'
      });
      
      return [];
    }
  }
  
  /**
   * Testar conectividade com provider
   */
  async testProviderConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      if (!this.config) {
        await this.initialize();
      }
      
      // TODO: Implementar teste real com API do provider
      // Por enquanto, mock success
      
      logger.info('Provider connection test successful (mock)', {
        tenantId: this.tenantId,
        provider: this.config?.provider
      });
      
      return { success: true };
      
    } catch (error) {
      const errorMessage = (error as Error).message;
      
      logger.error('Provider connection test failed', error as Error);
      
      return { success: false, error: errorMessage };
    }
  }
}

// Factory function
export function createDigitalSignatureService(tenantId: string): DigitalSignatureService {
  return new DigitalSignatureService(tenantId);
}

// Constants
export const SIGNATURE_PROVIDERS = ['clicksign', 'zapsign', 'docusign'] as const;
export const SIGNATURE_STATUSES = ['pending', 'sent', 'signed', 'cancelled', 'expired'] as const;

export type SignatureProvider = typeof SIGNATURE_PROVIDERS[number];
export type SignatureStatus = typeof SIGNATURE_STATUSES[number];
