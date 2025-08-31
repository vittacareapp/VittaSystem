import { logger } from '@/lib/logger';
import { captureError } from '@/lib/errorTracking';
import { supabase } from '@/lib/supabase';

interface NFSeEmissionData {
  tenantId: string;
  paymentTransactionId: string;
  serviceDescription: string;
  serviceCode: string;
  serviceValue: number;
}

interface NFSeConfiguration {
  id: string;
  tenantId: string;
  cnpj: string;
  inscricaoMunicipal: string;
  razaoSocial: string;
  nomeFantasia?: string;
  enderecoCompleto: string;
  municipioCodigo: string;
  municipioNome: string;
  uf: string;
  cep?: string;
  aliquotaIssPadrao: number;
  nfseServiceUrl: string;
  nfseServiceApiKey: string;
  active: boolean;
}

interface NFSeEmissionResult {
  success: boolean;
  nfseNumero?: string;
  protocolo?: string;
  linkVisualizacao?: string;
  errorMessage?: string;
  errorCode?: string;
}

export class NFSeService {
  private tenantId: string;
  private microserviceUrl: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
    this.microserviceUrl = import.meta.env.VITE_NFSE_SERVICE_URL || 'http://localhost:8001';
  }
  
  /**
   * Emitir NFS-e via microserviço
   */
  async emitNFSe(paymentTransactionId: string): Promise<NFSeEmissionResult> {
    try {
      logger.info('Starting NFS-e emission process', {
        tenantId: this.tenantId,
        paymentTransactionId,
        component: 'NFSeService'
      });
      
      // 1. Buscar dados do pagamento
      const paymentData = await this.getPaymentDetails(paymentTransactionId);
      if (!paymentData) {
        throw new Error('Payment transaction not found');
      }
      
      // 2. Buscar configuração fiscal do tenant
      const config = await this.getNFSeConfiguration();
      if (!config) {
        throw new Error('NFS-e configuration not found for tenant');
      }
      
      // 3. Preparar dados para o microserviço
      const nfseRequest = this.buildNFSeRequest(paymentData, config);
      
      // 4. Chamar microserviço Python
      const result = await this.callNFSeMicroservice(nfseRequest);
      
      // 5. Atualizar registro no banco local
      await this.updateEmissionRecord(paymentTransactionId, result);
      
      logger.info('NFS-e emission completed', {
        tenantId: this.tenantId,
        paymentTransactionId,
        success: result.success,
        nfseNumber: result.nfseNumero
      });
      
      return result;
      
    } catch (error) {
      logger.error('Error emitting NFS-e', error as Error, {
        tenantId: this.tenantId,
        paymentTransactionId
      });
      
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'NFSeService',
        operation: 'emitNFSe',
        metadata: { paymentTransactionId }
      });
      
      // Atualizar status para retry
      await this.scheduleRetry(paymentTransactionId, (error as Error).message);
      
      return {
        success: false,
        errorMessage: (error as Error).message,
        errorCode: 'INTERNAL_ERROR'
      };
    }
  }
  
  /**
   * Buscar configuração NFS-e do tenant
   */
  async getNFSeConfiguration(): Promise<NFSeConfiguration | null> {
    try {
      const { data: config, error } = await supabase
        .from('nfse_configurations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('active', true)
        .single();
        
      if (error) {
        logger.error('Error fetching NFS-e configuration', error);
        return null;
      }
      
      return {
        id: config.id,
        tenantId: config.tenant_id,
        cnpj: config.cnpj,
        inscricaoMunicipal: config.inscricao_municipal,
        razaoSocial: config.razao_social,
        nomeFantasia: config.nome_fantasia,
        enderecoCompleto: config.endereco_completo,
        municipioCodigo: config.municipio_codigo,
        municipioNome: config.municipio_nome,
        uf: config.uf,
        cep: config.cep,
        aliquotaIssPadrao: config.aliquota_iss_padrao,
        nfseServiceUrl: config.nfse_service_url,
        nfseServiceApiKey: config.nfse_service_api_key,
        active: config.active
      };
      
    } catch (error) {
      logger.error('Error in getNFSeConfiguration', error as Error);
      return null;
    }
  }
  
  /**
   * Buscar detalhes do pagamento para emissão
   */
  private async getPaymentDetails(paymentTransactionId: string) {
    try {
      const { data: payment, error } = await supabase
        .from('payment_transactions')
        .select(`
          id,
          amount,
          customer_data,
          account_receivable_id,
          accounts_receivable (
            id,
            description,
            customer_id
          )
        `)
        .eq('id', paymentTransactionId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (error || !payment) {
        throw new Error(`Payment transaction not found: ${paymentTransactionId}`);
      }
      
      // Buscar dados do paciente
      const { data: patient } = await supabase
        .from('patients')
        .select('first_name, last_name, cpf, email, address')
        .eq('id', payment.accounts_receivable.customer_id)
        .single();
      
      return {
        ...payment,
        patient
      };
      
    } catch (error) {
      logger.error('Error getting payment details', error as Error);
      throw error;
    }
  }
  
  /**
   * Construir requisição para microserviço
   */
  private buildNFSeRequest(paymentData: any, config: NFSeConfiguration) {
    return {
      tenant_id: this.tenantId,
      payment_transaction_id: paymentData.id,
      
      prestador: {
        cnpj: config.cnpj,
        inscricao_municipal: config.inscricaoMunicipal,
        razao_social: config.razaoSocial,
        nome_fantasia: config.nomeFantasia,
        endereco_completo: config.enderecoCompleto,
        municipio_codigo: config.municipioCodigo,
        municipio_nome: config.municipioNome,
        uf: config.uf,
        cep: config.cep
      },
      
      tomador: {
        nome: `${paymentData.patient?.first_name || ''} ${paymentData.patient?.last_name || ''}`.trim(),
        cpf_cnpj: paymentData.patient?.cpf || '',
        email: paymentData.patient?.email || '',
        endereco: paymentData.patient?.address || 'Endereço não informado',
        municipio: config.municipioNome
      },
      
      servico: {
        codigo_servico: '8630501', // Código CNAE padrão atividades médicas
        descricao_servico: paymentData.accounts_receivable?.description || 'Serviço médico/odontológico',
        valor_servico: paymentData.amount,
        aliquota_iss: config.aliquotaIssPadrao,
        iss_retido: false
      },
      
      serie: '1',
      numero_nota: null, // Auto-gerado
      data_emissao: null // Now
    };
  }
  
  /**
   * Chamar microserviço Python
   */
  private async callNFSeMicroservice(nfseRequest: any): Promise<NFSeEmissionResult> {
    try {
      const response = await fetch(`${this.microserviceUrl}/api/nfse/emit`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'VittaSystem-MVP/2.1.0'
        },
        body: JSON.stringify(nfseRequest)
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`Microservice error: ${errorData.detail || 'Unknown error'}`);
      }
      
      const result = await response.json();
      
      return {
        success: result.success,
        nfseNumero: result.nfse_numero,
        protocolo: result.protocolo,
        linkVisualizacao: result.link_visualizacao,
        errorMessage: result.error_message,
        errorCode: result.error_code
      };
      
    } catch (error) {
      logger.error('Error calling NFS-e microservice', error as Error);
      
      return {
        success: false,
        errorMessage: (error as Error).message,
        errorCode: 'MICROSERVICE_ERROR'
      };
    }
  }
  
  /**
   * Atualizar registro de emissão no banco
   */
  private async updateEmissionRecord(paymentTransactionId: string, result: NFSeEmissionResult) {
    try {
      const updates: any = {
        status: result.success ? 'emitted' : 'error',
        numero_nfse: result.nfseNumero,
        protocolo: result.protocolo,
        link_visualizacao: result.linkVisualizacao,
        error_message: result.errorMessage,
        error_code: result.errorCode,
        last_attempt_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };
      
      const { error } = await supabase
        .from('nfse_emissions')
        .update(updates)
        .eq('payment_transaction_id', paymentTransactionId)
        .eq('tenant_id', this.tenantId);
        
      if (error) {
        logger.error('Error updating emission record', error);
        throw error;
      }
      
    } catch (error) {
      logger.error('Error updating emission record', error as Error);
      throw error;
    }
  }
  
  /**
   * Agendar retry em caso de falha
   */
  private async scheduleRetry(paymentTransactionId: string, errorMessage: string) {
    try {
      const nextRetry = new Date();
      nextRetry.setMinutes(nextRetry.getMinutes() + 30); // Retry em 30 minutos
      
      await supabase
        .from('nfse_emissions')
        .update({
          status: 'error',
          error_message: errorMessage,
          retry_count: supabase.raw('retry_count + 1'),
          next_retry_at: nextRetry.toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('payment_transaction_id', paymentTransactionId)
        .eq('tenant_id', this.tenantId)
        .lt('retry_count', 3); // Máximo 3 tentativas
        
    } catch (error) {
      logger.error('Error scheduling retry', error as Error);
    }
  }
  
  /**
   * Listar emissões de NFS-e do tenant
   */
  async listNFSeEmissions(filters?: {
    status?: string;
    dateFrom?: string;
    dateTo?: string;
    limit?: number;
  }) {
    try {
      let query = supabase
        .from('nfse_dashboard_view')
        .select('*')
        .eq('tenant_id', this.tenantId);
        
      // Aplicar filtros se fornecidos
      if (filters?.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters?.dateFrom) {
        query = query.gte('data_emissao', filters.dateFrom);
      }
      
      if (filters?.dateTo) {
        query = query.lte('data_emissao', filters.dateTo);
      }
      
      const { data, error } = await query
        .order('data_emissao', { ascending: false })
        .limit(filters?.limit || 50);
        
      if (error) {
        throw error;
      }
      
      return data || [];
      
    } catch (error) {
      logger.error('Error listing NFS-e emissions', error as Error);
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'NFSeService',
        operation: 'listNFSeEmissions'
      });
      
      return [];
    }
  }
  
  /**
   * Testar conectividade com microserviço
   */
  async testMicroserviceConnection(): Promise<{ success: boolean; error?: string }> {
    try {
      const response = await fetch(`${this.microserviceUrl}/health`, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const healthData = await response.json();
      
      logger.info('NFS-e microservice health check successful', {
        tenantId: this.tenantId,
        microserviceUrl: this.microserviceUrl,
        status: healthData.status
      });
      
      return { success: true };
      
    } catch (error) {
      const errorMessage = (error as Error).message;
      
      logger.error('NFS-e microservice health check failed', error as Error, {
        tenantId: this.tenantId,
        microserviceUrl: this.microserviceUrl
      });
      
      return { success: false, error: errorMessage };
    }
  }
  
  /**
   * Buscar municípios suportados
   */
  async getSupportedMunicipalities() {
    try {
      const response = await fetch(`${this.microserviceUrl}/api/nfse/municipalities`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch municipalities');
      }
      
      const municipalities = await response.json();
      
      return municipalities;
      
    } catch (error) {
      logger.error('Error fetching supported municipalities', error as Error);
      
      // Fallback para municípios padrão
      return [
        { codigo: '3550308', nome: 'São Paulo', uf: 'SP', supported: true },
        { codigo: '3304557', nome: 'Rio de Janeiro', uf: 'RJ', supported: true },
        { codigo: '4106902', nome: 'Curitiba', uf: 'PR', supported: true }
      ];
    }
  }
}

// Factory function
export function createNFSeService(tenantId: string): NFSeService {
  return new NFSeService(tenantId);
}

// Constants
export const NFSE_STATUSES = ['pending', 'emitted', 'error', 'cancelled'] as const;
export type NFSeStatus = typeof NFSE_STATUSES[number];
