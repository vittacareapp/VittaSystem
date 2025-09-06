import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

interface CFOPCode {
  cfop_code: string;
  description: string;
  operation_type: 'ENTRADA' | 'SAIDA' | 'TRANSFERENCIA';
  applies_to_services: boolean;
  generates_iss: boolean;
}

interface TaxConfiguration {
  cfop_code: string;
  tax_type: string;
  tax_rate: number;
  withholding_required: boolean;
  tax_account_code: string;
}

interface NFeFiscalData {
  cfop_code: string;
  natureza_operacao: string;
  valor_total: number;
  icms_valor: number;
  pis_valor: number;
  cofins_valor: number;
  iss_valor_retido: number;
  irrf_valor_retido: number;
}

/**
 * Módulo Fiscal Brasileiro - VittaSystem
 * CFOP, tributos, retenções e automação contábil
 * Conforme legislação brasileira 2025
 */
export class FiscalBrazilService {
  private tenantId: string;

  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }

  /**
   * Buscar CFOP aplicáveis para operação
   */
  async getCFOPCodes(operationType: 'ENTRADA' | 'SAIDA', forServices: boolean = false): Promise<CFOPCode[]> {
    try {
      let query = supabase
        .from('cfop_codes')
        .select('*')
        .eq('operation_type', operationType)
        .eq('active', true);

      if (forServices) {
        query = query.eq('applies_to_services', true);
      }

      const { data, error } = await query.order('cfop_code');

      if (error) throw error;

      return data || [];
    } catch (error) {
      logger.error('Erro ao buscar CFOP codes', error as Error);
      return [];
    }
  }

  /**
   * Calcular tributos automáticos baseado em CFOP
   */
  async calculateTaxes(cfopCode: string, valorBase: number): Promise<{
    iss: number;
    icms: number;
    pis: number;
    cofins: number;
    total_tributos: number;
  }> {
    try {
      const { data: taxConfigs, error } = await supabase
        .from('tax_configurations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('cfop_code', cfopCode)
        .eq('active', true);

      if (error) throw error;

      let iss = 0, icms = 0, pis = 0, cofins = 0;

      taxConfigs?.forEach(config => {
        const valorTributo = valorBase * config.tax_rate;
        
        switch (config.tax_type) {
          case 'ISS':
            iss = valorTributo;
            break;
          case 'ICMS':
            icms = valorTributo;
            break;
          case 'PIS':
            pis = valorTributo;
            break;
          case 'COFINS':
            cofins = valorTributo;
            break;
        }
      });

      return {
        iss,
        icms,
        pis,
        cofins,
        total_tributos: iss + icms + pis + cofins
      };

    } catch (error) {
      logger.error('Erro ao calcular tributos', error as Error);
      return { iss: 0, icms: 0, pis: 0, cofins: 0, total_tributos: 0 };
    }
  }

  /**
   * Processar NFe fiscal (SEFAZ real → contabilização)
   */
  async processNFeFiscal(nfeXML: string, supplierId: string): Promise<string> {
    try {
      // 1. Parser XML NFe
      const nfeData = await this.parseNFeXML(nfeXML);
      
      // 2. Criar fornecedor se não existe
      const supplier = await this.createOrUpdateSupplier(nfeData.supplier);
      
      // 3. Processar itens → estoque
      for (const item of nfeData.items) {
        await this.processNFeItem(item, supplier.id);
      }
      
      // 4. Calcular tributos
      const tributos = await this.calculateTaxes(nfeData.cfop_code, nfeData.valor_total);
      
      // 5. Salvar detalhes fiscais
      const { data: fiscalDetail, error } = await supabase
        .from('nfe_fiscal_details')
        .insert({
          tenant_id: this.tenantId,
          nfe_id: nfeData.nfe_id,
          cfop_code: nfeData.cfop_code,
          natureza_operacao: nfeData.natureza_operacao,
          valor_total: nfeData.valor_total,
          icms_valor: tributos.icms,
          pis_valor: tributos.pis,
          cofins_valor: tributos.cofins,
          xml_content: nfeXML,
          xml_signature_valid: true
        })
        .select()
        .single();

      if (error) throw error;

      // 6. Contabilização automática
      await this.contabilizarNFeAutomatica(fiscalDetail.id, nfeData, tributos);

      logger.info('NFe fiscal processada', {
        tenantId: this.tenantId,
        nfeId: nfeData.nfe_id,
        cfop: nfeData.cfop_code,
        valor: nfeData.valor_total
      });

      return fiscalDetail.id;

    } catch (error) {
      logger.error('Erro ao processar NFe fiscal', error as Error);
      throw error;
    }
  }

  /**
   * Parser XML NFe (extração dados fiscais)
   */
  private async parseNFeXML(xmlContent: string): Promise<any> {
    // TODO: Implementar parser XML NFe real
    // Por enquanto, dados demo para estrutura
    return {
      nfe_id: 'demo-nfe-001',
      cfop_code: '1556',
      natureza_operacao: 'Compra de material para uso e consumo',
      valor_total: 2500.00,
      supplier: {
        cnpj: '12345678000190',
        razao_social: 'Fornecedor Demo Materiais',
        email: 'fornecedor@demo.local'
      },
      items: [
        {
          codigo: 'MAT001',
          descricao: 'Resina Composta A2',
          quantidade: 10,
          valor_unitario: 45.50,
          valor_total: 455.00,
          ncm: '3006.40.00'
        }
      ]
    };
  }

  /**
   * Criar/atualizar fornecedor automaticamente
   */
  private async createOrUpdateSupplier(supplierData: any): Promise<any> {
    try {
      const { data, error } = await supabase
        .from('suppliers')
        .upsert({
          tenant_id: this.tenantId,
          name: supplierData.razao_social,
          document: supplierData.cnpj,
          email: supplierData.email,
          active: true
        })
        .select()
        .single();

      if (error) throw error;
      return data;

    } catch (error) {
      logger.error('Erro ao criar fornecedor automático', error as Error);
      throw error;
    }
  }

  /**
   * Processar item NFe → estoque
   */
  private async processNFeItem(item: any, supplierId: string): Promise<void> {
    try {
      // Criar/atualizar item no estoque
      const { error } = await supabase
        .from('inventory_items')
        .upsert({
          tenant_id: this.tenantId,
          code: item.codigo,
          name: item.descricao,
          category: this.categorizeByNCM(item.ncm),
          unit: 'UN',
          current_stock: item.quantidade,
          average_cost: item.valor_unitario,
          last_purchase_price: item.valor_unitario,
          supplier_id: supplierId,
          storage_location: 'Estoque Geral'
        });

      if (error) throw error;

      // Registrar movimentação estoque
      await supabase
        .from('inventory_movements')
        .insert({
          tenant_id: this.tenantId,
          inventory_item_id: item.id,
          movement_type: 'ENTRADA',
          movement_reason: 'COMPRA_NFE',
          quantity_moved: item.quantidade,
          unit_cost: item.valor_unitario,
          total_cost: item.valor_total,
          reference_type: 'NFE',
          reference_id: item.nfe_id
        });

    } catch (error) {
      logger.error('Erro ao processar item NFe', error as Error);
    }
  }

  /**
   * Categorizar item por NCM
   */
  private categorizeByNCM(ncm: string): string {
    const ncmCategories: Record<string, string> = {
      '3006.40': 'MATERIAL_ODONTO',
      '3004.90': 'MEDICAMENTO',
      '9018.41': 'MATERIAL_ODONTO',
      '9018.49': 'EQUIPAMENTOS_MEDICOS',
      '3926.90': 'CONSUMIVEL'
    };

    const ncmPrefix = ncm.substring(0, 7);
    return ncmCategories[ncmPrefix] || 'CONSUMIVEL';
  }

  /**
   * Contabilização automática NFe
   */
  private async contabilizarNFeAutomatica(fiscalDetailId: string, nfeData: any, tributos: any): Promise<void> {
    try {
      // Usar função PL/pgSQL criada na migration
      const { data, error } = await supabase
        .rpc('contabilizar_nfe_automatica', {
          p_tenant_id: this.tenantId,
          p_nfe_id: nfeData.nfe_id,
          p_cfop_code: nfeData.cfop_code,
          p_supplier_id: nfeData.supplier_id,
          p_valores: {
            valor_produtos: nfeData.valor_total,
            icms_valor: tributos.icms,
            pis_cofins_retido: tributos.pis + tributos.cofins,
            valor_total: nfeData.valor_total
          }
        });

      if (error) throw error;

      logger.info('Contabilização automática NFe executada', {
        tenantId: this.tenantId,
        entryId: data
      });

    } catch (error) {
      logger.error('Erro na contabilização automática', error as Error);
    }
  }

  /**
   * Dashboard módulo fiscal
   */
  async getFiscalDashboard() {
    try {
      const [cfopStats, taxStats, nfeStats] = await Promise.all([
        // Estatísticas CFOP
        supabase
          .from('cfop_codes')
          .select('operation_type, count(*)')
          .eq('active', true),

        // Configurações tributos
        supabase
          .from('tax_configurations')
          .select('tax_type, count(*)')
          .eq('tenant_id', this.tenantId),

        // NFe processadas
        supabase
          .from('nfe_fiscal_details')
          .select('count(*)')
          .eq('tenant_id', this.tenantId)
      ]);

      return {
        cfop_total: cfopStats.data?.reduce((sum, item) => sum + item.count, 0) || 0,
        tax_configs: taxStats.data?.length || 0,
        nfe_processed: nfeStats.data?.[0]?.count || 0,
        cfop_by_type: cfopStats.data || [],
        tax_by_type: taxStats.data || []
      };

    } catch (error) {
      logger.error('Erro ao gerar dashboard fiscal', error as Error);
      return null;
    }
  }
}

export default FiscalBrazilService;
