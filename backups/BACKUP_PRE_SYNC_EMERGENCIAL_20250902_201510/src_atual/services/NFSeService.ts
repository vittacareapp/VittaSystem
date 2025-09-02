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
  daysUntilExpiry: number;
}

interface FiscalComplianceResult {
  isCompliant: boolean;
  situacaoFiscal: string;
  regimeTributario: string;
  isMei: boolean;
  issues: string[];
}

interface NFSeEmissionResult {
  success: boolean;
  nfseNumero?: string;
  protocolo?: string;
  linkVisualizacao?: string;
  emissionType?: 'municipal' | 'nacional' | 'mei';
  municipioUsado?: string;
  errorMessage?: string;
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
  async verifyFiscalCompliance(cnpj: string): Promise<FiscalComplianceResult> {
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
          (valid_until - CURRENT_DATE) as days_until_expiry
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
   * Emitir NFS-e via microserviço enterprise
   */
  async emitNFSe(
    paymentTransactionId: string,
    options?: {
      municipioOverride?: string;
      certificateId?: string;
      isMei?: boolean;
    }
  ): Promise<NFSeEmissionResult> {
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
   * Buscar municípios suportados (legacy method)
   */
  async getSupportedMunicipalitiesLegacy() {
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
export function createNFSeServiceEnterprise(tenantId: string): NFSeServiceEnterprise {
  return new NFSeServiceEnterprise(tenantId);
}

// Backward compatibility
export function createNFSeService(tenantId: string): NFSeServiceEnterprise {
  return new NFSeServiceEnterprise(tenantId);
}

// Constants
export const NFSE_STATUSES = ['pending', 'emitted', 'error', 'cancelled'] as const;
export const EMISSION_TYPES = ['municipal', 'nacional', 'mei'] as const;
export const CERTIFICATE_TYPES = ['A1', 'A3'] as const;

export type NFSeStatus = typeof NFSE_STATUSES[number];
export type EmissionType = typeof EMISSION_TYPES[number];
export type CertificateType = typeof CERTIFICATE_TYPES[number];
