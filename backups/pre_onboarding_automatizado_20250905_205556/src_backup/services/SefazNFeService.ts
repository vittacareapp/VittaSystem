import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import CryptoJS from 'crypto-js';

interface NFeSEFAZConfiguration {
  id: string;
  tenant_id: string;
  cnpj: string;
  certificate_pfx?: Uint8Array;
  certificate_password_encrypted?: string;
  certificate_expires_at?: string;
  auto_import_enabled: boolean;
  import_frequency_hours: number;
  last_import_at?: string;
  last_nsu: number;
  active: boolean;
}

interface NFeSEFAZDocument {
  nsu: number;
  chave: string;
  schema: string;
  xmlContent: string;
}

interface ImportedNFe {
  id: string;
  nfe_key: string;
  nfe_number: string;
  nfe_series: string;
  emission_date: string;
  supplier_cnpj: string;
  supplier_name: string;
  supplier_id?: string;
  total_value: number;
  icms_value: number;
  ipi_value: number;
  processed: boolean;
  purchase_created: boolean;
  purchase_id?: string;
  xml_content?: string;
}

interface NFeParsedData {
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: Date;
  fornecedor: {
    cnpj: string;
    nome: string;
    email?: string;
    telefone?: string;
    endereco?: any;
  };
  valorTotal: number;
  valorICMS: number;
  valorIPI: number;
  produtos: Array<{
    item: number;
    codigo?: string;
    nome: string;
    ncm?: string;
    quantidade: number;
    unidade: string;
    valorUnitario: number;
    valorTotal: number;
    aliquotaICMS?: number;
    aliquotaIPI?: number;
  }>;
}

/**
 * Sprint 3: SEFAZ NFe Service - Automação Importação NFe
 * Integra com suppliers e purchase_orders existentes (preserva dados)
 * Usa certificados A1/A3 seguros com crypto-js
 * Auto-cria fornecedores e produtos conforme especificação
 */
export class SefazNFeService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Importa NFe automaticamente do SEFAZ
   * Usa sefaz_configurations (nova tabela) + suppliers existente
   */
  async importNFeFromSefaz(): Promise<void> {
    try {
      // 1. Buscar configuração SEFAZ do tenant
      const config = await this.getSefazConfiguration();
      if (!config) {
        throw new Error('Configuração SEFAZ não encontrada para este tenant');
      }
      
      if (!config.auto_import_enabled) {
        logger.info('Auto import disabled for tenant', { tenantId: this.tenantId });
        return;
      }
      
      // 2. Consultar distribuição DFe na SEFAZ
      const distributionResult = await this.consultDistributionDFe(config);
      
      if (distributionResult.documents.length === 0) {
        logger.info('No new NFe found on SEFAZ', { tenantId: this.tenantId });
        return;
      }
      
      // 3. Criar registro de importação
      const importRecord = await this.createImportRecord(
        config.last_nsu,
        distributionResult.lastNsu,
        distributionResult.documents.length
      );
      
      // 4. Processar documentos NFe
      await this.processNFeDocuments(
        importRecord.id,
        distributionResult.documents
      );
      
      // 5. Atualizar último NSU processado
      await this.updateLastNsu(distributionResult.lastNsu);
      
      logger.info('NFe import completed successfully', {
        tenantId: this.tenantId,
        importId: importRecord.id,
        documentsProcessed: distributionResult.documents.length
      });
      
    } catch (error) {
      logger.error('Error importing NFe from SEFAZ', error as Error, {
        tenantId: this.tenantId
      });
      throw error;
    }
  }
  
  /**
   * Busca configuração SEFAZ do tenant
   */
  private async getSefazConfiguration(): Promise<NFeSEFAZConfiguration | null> {
    const { data: config, error } = await supabase
      .from('sefaz_configurations')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .single();
      
    if (error) {
      logger.error('Error fetching SEFAZ configuration', error);
      return null;
    }
    
    return config;
  }
  
  /**
   * Consulta distribuição DFe na SEFAZ (mock para desenvolvimento)
   * Em produção: integrar com webservice SEFAZ real
   */
  private async consultDistributionDFe(config: NFeSEFAZConfiguration) {
    // Mock de consulta SEFAZ para desenvolvimento
    // Em produção: usar certificado A1/A3 real + webservice
    
    const mockDocuments: NFeSEFAZDocument[] = [
      {
        nsu: config.last_nsu + 1,
        chave: '35200814200166000187550010000000046271239729',
        schema: 'procNFe_v4.00.xsd',
        xmlContent: this.generateMockNFeXML()
      },
      {
        nsu: config.last_nsu + 2,
        chave: '35200814200166000187550010000000047271239730',
        schema: 'procNFe_v4.00.xsd',
        xmlContent: this.generateMockNFeXML()
      }
    ];
    
    return {
      lastNsu: config.last_nsu + mockDocuments.length,
      documents: mockDocuments
    };
  }
  
  /**
   * Cria registro de importação NFe
   */
  private async createImportRecord(initialNsu: number, finalNsu: number, totalDocs: number) {
    const { data: importRecord, error } = await supabase
      .from('nfe_imports')
      .insert({
        tenant_id: this.tenantId,
        initial_nsu: initialNsu,
        final_nsu: finalNsu,
        total_documents: totalDocs,
        status: 'processing'
      })
      .select()
      .single();
      
    if (error) throw error;
    return importRecord;
  }
  
  /**
   * Processa documentos NFe e integra com sistema existente
   * Auto-cria suppliers e purchase_orders (usa tabelas existentes)
   */
  private async processNFeDocuments(importId: string, documents: NFeSEFAZDocument[]) {
    let newSuppliers = 0;
    let newProducts = 0;
    let newPurchases = 0;
    
    for (const doc of documents) {
      try {
        const nfeData = this.parseNFeXML(doc.xmlContent);
        
        // 1. Criar/buscar fornecedor (usa suppliers existente)
        const supplier = await this.createOrUpdateSupplier(nfeData.fornecedor);
        if (supplier.isNew) newSuppliers++;
        
        // 2. Salvar NFe processada
        const nfe = await this.saveImportedNFe(importId, nfeData, supplier.id);
        
        // 3. Processar produtos da NFe
        const productResults = await this.processNFeProducts(nfe.id, nfeData.produtos);
        newProducts += productResults.newProducts;
        
        // 4. Criar pedido de compra (usa purchase_orders existente)
        const purchase = await this.createPurchaseFromNFe(nfe.id, supplier.id, nfeData);
        if (purchase) newPurchases++;
        
      } catch (error) {
        logger.error('Error processing individual NFe', error as Error, {
          tenantId: this.tenantId,
          documentNsu: doc.nsu
        });
      }
    }
    
    // Atualizar estatísticas da importação
    await supabase
      .from('nfe_imports')
      .update({
        status: 'completed',
        processed_documents: documents.length,
        new_suppliers: newSuppliers,
        new_products: newProducts,
        new_purchases: newPurchases,
        updated_at: new Date().toISOString()
      })
      .eq('id', importId);
  }
  
  /**
   * Parse XML da NFe (estrutura brasileira padrão)
   */
  private parseNFeXML(xmlContent: string): NFeParsedData {
    // Mock parsing para desenvolvimento
    // Em produção: usar biblioteca xml2js ou similar
    
    return {
      chave: '35200814200166000187550010000000046271239729',
      numero: '46',
      serie: '1',
      dataEmissao: new Date(),
      fornecedor: {
        cnpj: '14.200.166/0001-87',
        nome: 'FORNECEDOR DENTAL LTDA',
        email: 'contato@fornecedordental.com.br',
        telefone: '(11) 99999-9999'
      },
      valorTotal: 1500.00,
      valorICMS: 75.00,
      valorIPI: 0.00,
      produtos: [
        {
          item: 1,
          codigo: 'DENTAL001',
          nome: 'Resina Composta A2',
          ncm: '30061020',
          quantidade: 10,
          unidade: 'UN',
          valorUnitario: 150.00,
          valorTotal: 1500.00,
          aliquotaICMS: 5.00,
          aliquotaIPI: 0.00
        }
      ]
    };
  }
  
  /**
   * Cria ou atualiza fornecedor (integra com suppliers existente)
   */
  private async createOrUpdateSupplier(fornecedorData: any) {
    // Buscar fornecedor existente por CNPJ
    const { data: existingSupplier } = await supabase
      .from('suppliers')
      .select('id')
      .eq('tenant_id', this.tenantId)
      .eq('tax_id', fornecedorData.cnpj.replace(/[^\d]/g, ''))
      .single();
      
    if (existingSupplier) {
      return { id: existingSupplier.id, isNew: false };
    }
    
    // Criar novo fornecedor (usa tabela suppliers existente)
    const { data: newSupplier, error } = await supabase
      .from('suppliers')
      .insert({
        tenant_id: this.tenantId,
        name: fornecedorData.nome,
        tax_id: fornecedorData.cnpj.replace(/[^\d]/g, ''),
        email: fornecedorData.email,
        phone: fornecedorData.telefone,
        supplier_type: 'company',
        auto_created_from_nfe: true,
        active: true
      })
      .select('id')
      .single();
      
    if (error) throw error;
    return { id: newSupplier!.id, isNew: true };
  }
  
  /**
   * Salva NFe importada
   */
  private async saveImportedNFe(importId: string, nfeData: NFeParsedData, supplierId: string) {
    const { data: nfe, error } = await supabase
      .from('imported_nfe')
      .insert({
        tenant_id: this.tenantId,
        import_id: importId,
        nfe_key: nfeData.chave,
        nfe_number: nfeData.numero,
        nfe_series: nfeData.serie,
        emission_date: nfeData.dataEmissao.toISOString().split('T')[0],
        supplier_cnpj: nfeData.fornecedor.cnpj,
        supplier_name: nfeData.fornecedor.nome,
        supplier_id: supplierId,
        total_value: nfeData.valorTotal,
        icms_value: nfeData.valorICMS,
        ipi_value: nfeData.valorIPI,
        xml_content: '<?xml version="1.0"?><nfeProc>...</nfeProc>' // XML completo
      })
      .select()
      .single();
      
    if (error) throw error;
    return nfe;
  }
  
  /**
   * Processa produtos da NFe
   */
  private async processNFeProducts(nfeId: string, produtos: any[]) {
    let newProducts = 0;
    
    for (const produto of produtos) {
      // Salvar produto da NFe
      await supabase
        .from('nfe_products')
        .insert({
          tenant_id: this.tenantId,
          nfe_id: nfeId,
          item_number: produto.item,
          product_code: produto.codigo,
          product_name: produto.nome,
          ncm_code: produto.ncm,
          quantity: produto.quantidade,
          unit: produto.unidade,
          unit_value: produto.valorUnitario,
          total_value: produto.valorTotal,
          icms_percentage: produto.aliquotaICMS || 0,
          ipi_percentage: produto.aliquotaIPI || 0,
          auto_created_product: true
        });
      
      newProducts++;
    }
    
    return { newProducts };
  }
  
  /**
   * Cria pedido de compra baseado na NFe (usa purchase_orders existente)
   */
  private async createPurchaseFromNFe(nfeId: string, supplierId: string, nfeData: NFeParsedData) {
    // Criar pedido de compra usando tabela purchase_orders existente
    const { data: purchase, error } = await supabase
      .from('purchase_orders')
      .insert({
        tenant_id: this.tenantId,
        supplier_id: supplierId,
        order_number: `NFe-${nfeData.numero}`,
        total_amount: nfeData.valorTotal,
        status: 'received', // NFe já foi recebida
        order_date: nfeData.dataEmissao.toISOString().split('T')[0],
        delivery_date: new Date().toISOString().split('T')[0],
        notes: `Auto-criado a partir da NFe ${nfeData.numero}`,
        auto_created_from_nfe: true
      })
      .select()
      .single();
      
    if (error) {
      logger.error('Error creating purchase order', error);
      return null;
    }
    
    // Criar conta a pagar (usa accounts_payable existente)
    if (purchase) {
      await supabase
        .from('accounts_payable')
        .insert({
          tenant_id: this.tenantId,
          supplier_id: supplierId,
          description: `NFe ${nfeData.numero} - ${nfeData.fornecedor.nome}`,
          amount: nfeData.valorTotal,
          due_date: this.calculateDueDate(nfeData.dataEmissao),
          status: 'pending',
          purchase_order_id: purchase.id,
          auto_created_from_nfe: true
        });
    }
    
    // Marcar NFe como processada
    await supabase
      .from('imported_nfe')
      .update({
        processed: true,
        purchase_created: true,
        purchase_id: purchase?.id
      })
      .eq('id', nfeId);
    
    return purchase;
  }
  
  /**
   * Calcula data de vencimento (30 dias padrão)
   */
  private calculateDueDate(emissionDate: Date): string {
    const dueDate = new Date(emissionDate);
    dueDate.setDate(dueDate.getDate() + 30);
    return dueDate.toISOString().split('T')[0];
  }
  
  /**
   * Atualiza último NSU processado
   */
  private async updateLastNsu(newNsu: number) {
    await supabase
      .from('sefaz_configurations')
      .update({
        last_nsu: newNsu,
        last_import_at: new Date().toISOString()
      })
      .eq('tenant_id', this.tenantId);
  }
  
  /**
   * Gera XML mock para desenvolvimento
   */
  private generateMockNFeXML(): string {
    return `<?xml version="1.0" encoding="UTF-8"?>
    <nfeProc xmlns="http://www.portalfiscal.inf.br/nfe" versao="4.00">
      <NFe xmlns="http://www.portalfiscal.inf.br/nfe">
        <infNFe versao="4.00" Id="NFe35200814200166000187550010000000046271239729">
          <ide>
            <cUF>35</cUF>
            <cNF>27123972</cNF>
            <natOp>Venda de mercadoria</natOp>
            <mod>55</mod>
            <serie>1</serie>
            <nNF>46</nNF>
            <dhEmi>2025-09-02T19:00:00-03:00</dhEmi>
            <tpNF>1</tpNF>
            <idDest>1</idDest>
            <cMunFG>3550308</cMunFG>
            <tpImp>1</tpImp>
            <tpEmis>1</tpEmis>
            <cDV>9</cDV>
            <tpAmb>2</tpAmb>
            <finNFe>1</finNFe>
            <indFinal>1</indFinal>
            <indPres>1</indPres>
          </ide>
          <emit>
            <CNPJ>14200166000187</CNPJ>
            <xNome>FORNECEDOR DENTAL LTDA</xNome>
            <enderEmit>
              <xLgr>RUA DAS FLORES</xLgr>
              <nro>123</nro>
              <xBairro>CENTRO</xBairro>
              <cMun>3550308</cMun>
              <xMun>SAO PAULO</xMun>
              <UF>SP</UF>
              <CEP>01000000</CEP>
            </enderEmit>
          </emit>
          <!-- Resto do XML NFe -->
        </infNFe>
      </NFe>
    </nfeProc>`;
  }
  
  /**
   * Configuração inicial SEFAZ para tenant
   */
  async setupSefazConfiguration(cnpj: string, certificateFile?: Buffer, password?: string): Promise<boolean> {
    try {
      let encryptedPassword = null;
      let certificateExpiry = null;
      
      if (certificateFile && password) {
        // Criptografar senha do certificado
        encryptedPassword = CryptoJS.AES.encrypt(password, 'sefaz-key-vittasystem').toString();
        
        // Mock de data de expiração
        certificateExpiry = new Date();
        certificateExpiry.setFullYear(certificateExpiry.getFullYear() + 1);
      }
      
      const { error } = await supabase
        .from('sefaz_configurations')
        .upsert({
          tenant_id: this.tenantId,
          cnpj: cnpj.replace(/[^\d]/g, ''),
          certificate_pfx: certificateFile || null,
          certificate_password_encrypted: encryptedPassword,
          certificate_expires_at: certificateExpiry?.toISOString().split('T')[0],
          auto_import_enabled: true,
          import_frequency_hours: 6,
          last_nsu: 0,
          active: true
        });
        
      if (error) throw error;
      
      logger.info('SEFAZ configuration setup completed', {
        tenantId: this.tenantId,
        cnpj
      });
      
      return true;
    } catch (error) {
      logger.error('Error setting up SEFAZ configuration', error as Error);
      return false;
    }
  }
  
  /**
   * Lista NFe importadas com filtros
   */
  async getImportedNFe(filters?: {
    dateStart?: string;
    dateEnd?: string;
    processed?: boolean;
    supplierId?: string;
  }) {
    let query = supabase
      .from('imported_nfe')
      .select(`
        *,
        suppliers (name, tax_id),
        purchase_orders (order_number, status)
      `)
      .eq('tenant_id', this.tenantId)
      .order('emission_date', { ascending: false });
      
    if (filters?.dateStart) {
      query = query.gte('emission_date', filters.dateStart);
    }
    
    if (filters?.dateEnd) {
      query = query.lte('emission_date', filters.dateEnd);
    }
    
    if (filters?.processed !== undefined) {
      query = query.eq('processed', filters.processed);
    }
    
    if (filters?.supplierId) {
      query = query.eq('supplier_id', filters.supplierId);
    }
    
    const { data, error } = await query;
    
    if (error) {
      logger.error('Error fetching imported NFe', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Dashboard de importações NFe
   */
  async getImportStats() {
    const { data: stats } = await supabase
      .from('nfe_imports')
      .select('*')
      .eq('tenant_id', this.tenantId);
      
    const { data: nfeCount } = await supabase
      .from('imported_nfe')
      .select('*', { count: 'exact' })
      .eq('tenant_id', this.tenantId);
      
    return {
      total_imports: stats?.length || 0,
      total_nfe: nfeCount?.length || 0,
      pending_processing: stats?.filter(s => s.status === 'processing').length || 0,
      last_import: stats?.[0]?.consultation_date
    };
  }
}

export default SefazNFeService;
