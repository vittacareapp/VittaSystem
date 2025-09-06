// Sprint 3: NFe Types - Automação SEFAZ + Certificados A1/A3
// Integra com suppliers e purchase_orders existentes

export interface SefazConfiguration {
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
  created_at: string;
  updated_at: string;
}

export interface NFeImport {
  id: string;
  tenant_id: string;
  consultation_date: string;
  initial_nsu: number;
  final_nsu: number;
  status: 'processing' | 'completed' | 'error';
  total_documents: number;
  processed_documents: number;
  new_suppliers: number;
  new_products: number;
  new_purchases: number;
  error_message?: string;
  created_at: string;
  updated_at: string;
}

export interface ImportedNFe {
  id: string;
  tenant_id: string;
  import_id: string;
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
  created_at: string;
  // Relacionamentos
  supplier?: {
    name: string;
    tax_id: string;
  };
  purchase_order?: {
    order_number: string;
    status: string;
  };
  products?: NFeProduct[];
}

export interface NFeProduct {
  id: string;
  tenant_id: string;
  nfe_id: string;
  item_number: number;
  product_code?: string;
  product_name: string;
  ncm_code?: string;
  cest_code?: string;
  quantity: number;
  unit: string;
  unit_value: number;
  total_value: number;
  icms_percentage: number;
  ipi_percentage: number;
  matched_product_id?: string;
  auto_created_product: boolean;
  created_at: string;
}

export interface SefazConfigurationRequest {
  cnpj: string;
  certificate_file?: File;
  certificate_password?: string;
  auto_import_enabled: boolean;
  import_frequency_hours: number;
}

export interface NFeDashboardStats {
  total_imports: number;
  total_nfe: number;
  pending_processing: number;
  auto_created_suppliers: number;
  auto_created_purchases: number;
  last_import_date?: string;
  monthly_volume: Array<{
    month: string;
    nfe_count: number;
    total_value: number;
  }>;
}

export interface NFeSEFAZResponse {
  success: boolean;
  lastNsu: number;
  documents: Array<{
    nsu: number;
    chave: string;
    schema: string;
    xmlContent: string;
  }>;
  error?: string;
}

export interface NFeParsedData {
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: Date;
  fornecedor: {
    cnpj: string;
    nome: string;
    email?: string;
    telefone?: string;
    endereco?: {
      logradouro: string;
      numero: string;
      bairro: string;
      cidade: string;
      uf: string;
      cep: string;
    };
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
