-- =============================================
-- MIGRAÇÃO SPRINT 3: EXTENSÕES BANCÁRIAS + NFe
-- Data: 02/09/2025 19:08
-- Estratégia: EVOLUTIVA (preservar existentes)
-- =============================================

-- 1. EXTENSÕES PARA CONCILIAÇÃO BANCÁRIA
-- (bank_accounts JÁ EXISTE - apenas adicionar campos complementares)

-- Adicionar campos para conciliação automática em bank_accounts
ALTER TABLE bank_accounts 
ADD COLUMN IF NOT EXISTS auto_import boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS ofx_import_enabled boolean DEFAULT true,
ADD COLUMN IF NOT EXISTS last_statement_date date,
ADD COLUMN IF NOT EXISTS last_reconciled_date date;

-- 2. TABELAS PARA IMPORTAÇÃO DE EXTRATOS
CREATE TABLE IF NOT EXISTS bank_statement_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_account_id uuid REFERENCES bank_accounts(id) NOT NULL,
  
  -- Dados do arquivo
  filename text NOT NULL,
  file_hash text NOT NULL,
  file_size integer NOT NULL,
  
  -- Período do extrato
  statement_start_date date NOT NULL,
  statement_end_date date NOT NULL,
  opening_balance decimal(12,2) NOT NULL,
  closing_balance decimal(12,2) NOT NULL,
  
  -- Status do processamento
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'error')),
  total_transactions integer DEFAULT 0,
  processed_transactions integer DEFAULT 0,
  matched_transactions integer DEFAULT 0,
  
  -- Resultados
  error_message text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Evitar re-importação
  UNIQUE(tenant_id, file_hash)
);

-- 3. TRANSAÇÕES BANCÁRIAS DOS EXTRATOS
CREATE TABLE IF NOT EXISTS bank_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_account_id uuid REFERENCES bank_accounts(id) NOT NULL,
  import_id uuid REFERENCES bank_statement_imports(id) NOT NULL,
  
  -- Dados da transação
  transaction_date date NOT NULL,
  value_date date NOT NULL,
  amount decimal(12,2) NOT NULL,
  transaction_type text CHECK (transaction_type IN ('debit', 'credit')) NOT NULL,
  
  -- Descrição da transação
  description text NOT NULL,
  memo text,
  reference_number text,
  
  -- Conciliação
  reconciled boolean DEFAULT false,
  reconciled_at timestamptz,
  reconciled_by uuid REFERENCES profiles(id),
  
  -- Matching com sistema
  matched_entity_type text CHECK (matched_entity_type IN ('account_receivable', 'account_payable', 'manual_entry')),
  matched_entity_id uuid,
  
  created_at timestamptz DEFAULT now()
);

-- 4. SUGESTÕES DE MATCHING AUTOMÁTICO
CREATE TABLE IF NOT EXISTS bank_reconciliation_suggestions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  bank_transaction_id uuid REFERENCES bank_transactions(id) NOT NULL,
  
  -- Entidade sugerida
  suggested_entity_type text NOT NULL,
  suggested_entity_id uuid NOT NULL,
  
  -- Score da sugestão (0-100)
  confidence_score integer CHECK (confidence_score BETWEEN 0 AND 100),
  
  -- Critérios de match
  match_criteria jsonb DEFAULT '{}'::jsonb,
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected')),
  processed_at timestamptz,
  processed_by uuid REFERENCES profiles(id),
  
  created_at timestamptz DEFAULT now()
);

-- 5. CONFIGURAÇÕES SEFAZ PARA NFe
CREATE TABLE IF NOT EXISTS sefaz_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- CNPJ da empresa
  cnpj text NOT NULL,
  
  -- Certificado digital A1
  certificate_pfx bytea,
  certificate_password_encrypted text,
  certificate_expires_at date,
  
  -- Configurações de importação
  auto_import_enabled boolean DEFAULT true,
  import_frequency_hours integer DEFAULT 6,
  last_import_at timestamptz,
  
  -- Estado da última consulta
  last_nsu integer DEFAULT 0,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 6. IMPORTAÇÕES DE NFe
CREATE TABLE IF NOT EXISTS nfe_imports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Dados da consulta
  consultation_date timestamptz DEFAULT now(),
  initial_nsu integer NOT NULL,
  final_nsu integer NOT NULL,
  
  -- Status do processamento
  status text DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'error')),
  total_documents integer DEFAULT 0,
  processed_documents integer DEFAULT 0,
  
  -- Resultados
  new_suppliers integer DEFAULT 0,
  new_products integer DEFAULT 0,
  new_purchases integer DEFAULT 0,
  
  error_message text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 7. NFe PROCESSADAS
CREATE TABLE IF NOT EXISTS imported_nfe (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  import_id uuid REFERENCES nfe_imports(id) NOT NULL,
  
  -- Dados da NFe
  nfe_key text NOT NULL,
  nfe_number text NOT NULL,
  nfe_series text NOT NULL,
  emission_date date NOT NULL,
  
  -- Fornecedor
  supplier_cnpj text NOT NULL,
  supplier_name text NOT NULL,
  supplier_id uuid REFERENCES suppliers(id),
  
  -- Valores
  total_value decimal(12,2) NOT NULL,
  icms_value decimal(12,2) DEFAULT 0,
  ipi_value decimal(12,2) DEFAULT 0,
  
  -- Status de processamento
  processed boolean DEFAULT false,
  purchase_created boolean DEFAULT false,
  purchase_id uuid REFERENCES purchase_orders(id),
  
  -- XML original
  xml_content text,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(nfe_key)
);

-- 8. PRODUTOS DAS NFe
CREATE TABLE IF NOT EXISTS nfe_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  nfe_id uuid REFERENCES imported_nfe(id) NOT NULL,
  
  -- Dados do produto na NFe
  item_number integer NOT NULL,
  product_code text,
  product_name text NOT NULL,
  
  -- Classificação
  ncm_code text,
  cest_code text,
  
  -- Quantidades
  quantity decimal(10,3) NOT NULL,
  unit text NOT NULL,
  unit_value decimal(10,4) NOT NULL,
  total_value decimal(12,2) NOT NULL,
  
  -- Impostos
  icms_percentage decimal(5,2) DEFAULT 0,
  ipi_percentage decimal(5,2) DEFAULT 0,
  
  -- Matching com produtos do sistema
  matched_product_id uuid,
  auto_created_product boolean DEFAULT false,
  
  created_at timestamptz DEFAULT now()
);

-- ÍNDICES OTIMIZADOS PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_bank_transactions_account_date ON bank_transactions(bank_account_id, transaction_date DESC);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_reconciled ON bank_transactions(tenant_id, reconciled);
CREATE INDEX IF NOT EXISTS idx_bank_transactions_amount ON bank_transactions(amount);
CREATE INDEX IF NOT EXISTS idx_reconciliation_suggestions_transaction ON bank_reconciliation_suggestions(bank_transaction_id);
CREATE INDEX IF NOT EXISTS idx_reconciliation_suggestions_score ON bank_reconciliation_suggestions(confidence_score DESC);
CREATE INDEX IF NOT EXISTS idx_nfe_imports_tenant_date ON nfe_imports(tenant_id, consultation_date DESC);
CREATE INDEX IF NOT EXISTS idx_imported_nfe_key ON imported_nfe(nfe_key);
CREATE INDEX IF NOT EXISTS idx_imported_nfe_supplier ON imported_nfe(supplier_cnpj);
CREATE INDEX IF NOT EXISTS idx_imported_nfe_date ON imported_nfe(emission_date DESC);
CREATE INDEX IF NOT EXISTS idx_nfe_products_nfe ON nfe_products(nfe_id);
CREATE INDEX IF NOT EXISTS idx_nfe_products_ncm ON nfe_products(ncm_code);

-- POLÍTICAS RLS PARA ISOLAMENTO MULTI-TENANT
ALTER TABLE bank_statement_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_reconciliation_suggestions ENABLE ROW LEVEL SECURITY;
ALTER TABLE sefaz_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfe_imports ENABLE ROW LEVEL SECURITY;
ALTER TABLE imported_nfe ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfe_products ENABLE ROW LEVEL SECURITY;

-- Políticas de isolamento por tenant
CREATE POLICY "Tenant isolation" ON bank_statement_imports USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON bank_transactions USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON bank_reconciliation_suggestions USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON sefaz_configurations USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON nfe_imports USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON imported_nfe USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON nfe_products USING (tenant_id = tenant_id());

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE bank_statement_imports IS 'Sprint 3: Importações de extratos bancários OFX/CSV';
COMMENT ON TABLE bank_transactions IS 'Sprint 3: Transações dos extratos bancários importados';
COMMENT ON TABLE bank_reconciliation_suggestions IS 'Sprint 3: Sugestões automáticas de conciliação';
COMMENT ON TABLE sefaz_configurations IS 'Sprint 3: Configurações para integração SEFAZ NFe';
COMMENT ON TABLE nfe_imports IS 'Sprint 3: Histórico de importações NFe do SEFAZ';
COMMENT ON TABLE imported_nfe IS 'Sprint 3: NFe importadas automaticamente';
COMMENT ON TABLE nfe_products IS 'Sprint 3: Produtos das NFe importadas';

-- ✅ MIGRAÇÃO SPRINT 3 CONCLUÍDA
-- Estruturas bancárias estendidas + NFe SEFAZ implementado
-- Preservação 100%: bank_accounts, suppliers, products intactos
