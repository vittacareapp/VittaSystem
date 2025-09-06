-- =============================================
-- MÓDULO FISCAL BRASILEIRO COMPLETO
-- Data: 03/09/2025 22:00
-- Estratégia: EVOLUTIVA (preservar tudo + adicionar fiscal)
-- =============================================

-- 1. CFOP - CÓDIGOS FISCAIS OPERAÇÕES PRESTAÇÕES (BRASIL)
CREATE TABLE IF NOT EXISTS cfop_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cfop_code text NOT NULL UNIQUE,
  description text NOT NULL,
  operation_type text CHECK (operation_type IN ('ENTRADA', 'SAIDA', 'TRANSFERENCIA')) NOT NULL,
  
  -- Aplicabilidade
  applies_to_products boolean DEFAULT true,
  applies_to_services boolean DEFAULT true,
  
  -- Contexto fiscal
  generates_icms boolean DEFAULT false,
  generates_ipi boolean DEFAULT false,
  generates_pis_cofins boolean DEFAULT false,
  generates_iss boolean DEFAULT false,
  
  -- Contabilização padrão
  debit_account_pattern text,
  credit_account_pattern text,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- 2. CONFIGURAÇÃO TRIBUTOS POR TENANT
CREATE TABLE IF NOT EXISTS tax_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Configuração fiscal empresa
  regime_tributario text CHECK (regime_tributario IN ('SIMPLES_NACIONAL', 'LUCRO_PRESUMIDO', 'LUCRO_REAL')) DEFAULT 'SIMPLES_NACIONAL',
  optante_simples boolean DEFAULT true,
  
  -- CFOP + Tributo
  cfop_code text REFERENCES cfop_codes(cfop_code),
  tax_type text CHECK (tax_type IN ('ICMS', 'IPI', 'PIS', 'COFINS', 'ISS', 'IRRF', 'CSLL', 'INSS')) NOT NULL,
  
  -- Alíquotas
  tax_rate decimal(8,4) NOT NULL, -- 0.1750 = 17,50%
  reduction_base decimal(8,4) DEFAULT 0,
  
  -- Retenção
  withholding_required boolean DEFAULT false,
  withholding_rate decimal(8,4) DEFAULT 0,
  withholding_minimum_value decimal(10,2) DEFAULT 0,
  
  -- Contabilização automática
  tax_account_code text, -- Conta do tributo
  withholding_account_code text, -- Conta tributos a recolher
  expense_account_code text, -- Conta despesa (se dedutível)
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, cfop_code, tax_type)
);

-- 3. MOTOR CONTÁBIL FISCAL (PARTIDAS DOBRADAS)
CREATE TABLE IF NOT EXISTS fiscal_accounting_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Evento trigger
  trigger_event text CHECK (trigger_event IN ('NFE_ENTRADA', 'NFSE_EMISSAO', 'PAGAMENTO_FORNECEDOR', 'RECEBIMENTO_CLIENTE')) NOT NULL,
  rule_name text NOT NULL,
  rule_description text,
  
  -- Condições aplicação
  conditions jsonb DEFAULT '{}'::jsonb, -- {"cfop": "1102", "valor_minimo": 1000}
  
  -- Lançamentos automáticos (partidas dobradas)
  accounting_entries jsonb NOT NULL,
  -- Exemplo NFe entrada:
  -- [
  --   {"type": "DEBIT", "account_formula": "1.1.2.003", "value_formula": "nfe_valor_produtos", "description": "Estoque - {{fornecedor}}"},
  --   {"type": "DEBIT", "account_formula": "1.1.7.001", "value_formula": "icms_recuperar", "description": "ICMS a Recuperar"},
  --   {"type": "CREDIT", "account_formula": "2.1.1.001", "value_formula": "nfe_valor_total", "description": "Fornecedores - {{fornecedor}}"},
  --   {"type": "CREDIT", "account_formula": "2.1.4.002", "value_formula": "pis_cofins_retido", "description": "PIS/COFINS Retido"}
  -- ]
  
  -- Centro resultado rateio
  cost_center_distribution jsonb DEFAULT '{}'::jsonb,
  
  priority integer DEFAULT 1, -- Ordem execução regras
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, rule_name)
);

-- 4. NFe FISCAL DETALHADA (TRIBUTOS + XML)
CREATE TABLE IF NOT EXISTS nfe_fiscal_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  nfe_id uuid REFERENCES imported_nfe(id) NOT NULL,
  
  -- Identificação fiscal
  cfop_code text REFERENCES cfop_codes(cfop_code),
  natureza_operacao text NOT NULL,
  regime_tributario text,
  
  -- Valores base
  valor_produtos decimal(12,2) DEFAULT 0,
  valor_servicos decimal(12,2) DEFAULT 0,
  valor_frete decimal(12,2) DEFAULT 0,
  valor_seguro decimal(12,2) DEFAULT 0,
  valor_desconto decimal(12,2) DEFAULT 0,
  valor_total decimal(12,2) NOT NULL,
  
  -- ICMS
  icms_situacao_tributaria text, -- 00, 10, 20, etc.
  icms_base_calculo decimal(12,2) DEFAULT 0,
  icms_aliquota decimal(8,4) DEFAULT 0,
  icms_valor decimal(12,2) DEFAULT 0,
  
  -- IPI
  ipi_situacao_tributaria text,
  ipi_base_calculo decimal(12,2) DEFAULT 0,
  ipi_aliquota decimal(8,4) DEFAULT 0,
  ipi_valor decimal(12,2) DEFAULT 0,
  
  -- PIS
  pis_situacao_tributaria text,
  pis_base_calculo decimal(12,2) DEFAULT 0,
  pis_aliquota decimal(8,4) DEFAULT 0,
  pis_valor decimal(12,2) DEFAULT 0,
  
  -- COFINS
  cofins_situacao_tributaria text,
  cofins_base_calculo decimal(12,2) DEFAULT 0,
  cofins_aliquota decimal(8,4) DEFAULT 0,
  cofins_valor decimal(12,2) DEFAULT 0,
  
  -- RETENÇÕES
  irrf_base decimal(12,2) DEFAULT 0,
  irrf_aliquota decimal(8,4) DEFAULT 0,
  irrf_valor_retido decimal(12,2) DEFAULT 0,
  
  iss_base decimal(12,2) DEFAULT 0,
  iss_aliquota decimal(8,4) DEFAULT 0,
  iss_valor_retido decimal(12,2) DEFAULT 0,
  
  pis_valor_retido decimal(12,2) DEFAULT 0,
  cofins_valor_retido decimal(12,2) DEFAULT 0,
  csll_valor_retido decimal(12,2) DEFAULT 0,
  inss_valor_retido decimal(12,2) DEFAULT 0,
  
  -- Rateio centros resultado
  cost_center_distribution jsonb DEFAULT '{}'::jsonb,
  
  -- Armazenamento documentos
  xml_content text,
  xml_signature_valid boolean DEFAULT false,
  danfe_pdf_path text,
  
  -- Contabilização
  accounting_entries_generated boolean DEFAULT false,
  accounting_entry_id uuid REFERENCES accounting_entries(id),
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. RETENÇÕES POR FORNECEDOR
CREATE TABLE IF NOT EXISTS supplier_tax_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  supplier_id uuid REFERENCES suppliers(id) NOT NULL,
  
  -- Configuração retenções
  irrf_applies boolean DEFAULT false,
  irrf_rate decimal(8,4) DEFAULT 0,
  
  iss_applies boolean DEFAULT false,
  iss_rate decimal(8,4) DEFAULT 0,
  
  pis_cofins_applies boolean DEFAULT false,
  pis_rate decimal(8,4) DEFAULT 0.0065, -- 0,65%
  cofins_rate decimal(8,4) DEFAULT 0.03, -- 3%
  
  csll_applies boolean DEFAULT false,
  csll_rate decimal(8,4) DEFAULT 0.01, -- 1%
  
  inss_applies boolean DEFAULT false,
  inss_rate decimal(8,4) DEFAULT 0.11, -- 11%
  
  -- Limites mínimos retenção
  irrf_minimum decimal(10,2) DEFAULT 10.00,
  iss_minimum decimal(10,2) DEFAULT 5.00,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, supplier_id)
);

-- INSERIR CFOP ESSENCIAIS CLÍNICAS
INSERT INTO cfop_codes (cfop_code, description, operation_type, applies_to_products, applies_to_services, generates_iss) VALUES
-- SERVIÇOS (principais para clínicas)
('5933', 'Prestação de serviços sujeita ao ISSQN', 'SAIDA', false, true, true),
('5949', 'Outra saída de mercadoria ou prestação de serviço não especificada', 'SAIDA', true, true, true),

-- COMPRAS MATERIAIS
('1102', 'Compra para comercialização', 'ENTRADA', true, false, false),
('1556', 'Compra de material para uso ou consumo', 'ENTRADA', true, false, false),
('2102', 'Compra para comercialização por estabelecimento comercial', 'ENTRADA', true, false, false),
('2556', 'Compra de material para uso ou consumo', 'ENTRADA', true, false, false),

-- DEVOLUÇÕES
('1201', 'Devolução de venda de produção do estabelecimento', 'ENTRADA', true, true, false),
('5201', 'Devolução de compra para comercialização', 'SAIDA', true, false, false),

-- TRANSFERÊNCIAS
('1152', 'Transferência de mercadoria adquirida ou recebida de terceiros', 'ENTRADA', true, false, false),
('5152', 'Transferência de mercadoria adquirida ou recebida de terceiros', 'SAIDA', true, false, false)

ON CONFLICT (cfop_code) DO NOTHING;

-- CONFIGURAÇÃO TRIBUTOS PADRÃO SIMPLES NACIONAL
INSERT INTO tax_configurations (tenant_id, cfop_code, tax_type, tax_rate, withholding_required, tax_account_code) VALUES
-- ISS para serviços
('00000000-0000-0000-0000-000000000001', '5933', 'ISS', 0.05, false, '5.1.4.001'), -- 5% ISS
('00000000-0000-0000-0000-000000000001', '5949', 'ISS', 0.05, false, '5.1.4.001'), -- 5% ISS

-- ICMS para produtos (se aplicável)
('00000000-0000-0000-0000-000000000001', '1102', 'ICMS', 0.18, false, '1.1.7.001'), -- 18% ICMS
('00000000-0000-0000-0000-000000000001', '1556', 'ICMS', 0.18, false, '1.1.7.001'), -- 18% ICMS

-- PIS/COFINS (se não Simples)
('00000000-0000-0000-0000-000000000001', '5933', 'PIS', 0.0065, false, '5.1.4.002'), -- 0,65% PIS
('00000000-0000-0000-0000-000000000001', '5933', 'COFINS', 0.03, false, '5.1.4.003') -- 3% COFINS

ON CONFLICT (tenant_id, cfop_code, tax_type) DO NOTHING;

-- REGRAS CONTABILIZAÇÃO AUTOMÁTICA
INSERT INTO fiscal_accounting_rules (tenant_id, trigger_event, rule_name, rule_description, accounting_entries, conditions) VALUES

-- NFe ENTRADA (Compra materiais)
('00000000-0000-0000-0000-000000000001', 'NFE_ENTRADA', 'Compra Materiais Clínica', 'Contabilização automática compra materiais',
'[
  {"type": "DEBIT", "account_formula": "1.1.2.003", "value_formula": "valor_produtos", "description": "Estoque Materiais - {{supplier_name}}"},
  {"type": "DEBIT", "account_formula": "1.1.7.001", "value_formula": "icms_valor", "description": "ICMS a Recuperar"},
  {"type": "CREDIT", "account_formula": "2.1.1.001", "value_formula": "valor_total", "description": "Fornecedores - {{supplier_name}}"},
  {"type": "CREDIT", "account_formula": "2.1.4.001", "value_formula": "pis_cofins_retido", "description": "PIS/COFINS Retido"}
]'::jsonb,
'{"cfop_codes": ["1102", "1556", "2102", "2556"]}'::jsonb),

-- NFS-e EMISSÃO (Prestação serviços)
('00000000-0000-0000-0000-000000000001', 'NFSE_EMISSAO', 'Prestação Serviços', 'Contabilização automática prestação serviços',
'[
  {"type": "DEBIT", "account_formula": "1.1.2.001", "value_formula": "valor_servicos", "description": "Duplicatas a Receber - {{patient_name}}"},
  {"type": "CREDIT", "account_formula": "4.1.1.001", "value_formula": "valor_liquido", "description": "Receita Serviços {{service_category}}"},
  {"type": "CREDIT", "account_formula": "2.1.4.003", "value_formula": "iss_retido", "description": "ISS a Recolher"}
]'::jsonb,
'{"cfop_codes": ["5933", "5949"]}'::jsonb)

ON CONFLICT (tenant_id, rule_name) DO NOTHING;

-- ÍNDICES OTIMIZADOS
CREATE INDEX IF NOT EXISTS idx_cfop_operation_type ON cfop_codes(operation_type, applies_to_services);
CREATE INDEX IF NOT EXISTS idx_tax_config_tenant ON tax_configurations(tenant_id, cfop_code);
CREATE INDEX IF NOT EXISTS idx_fiscal_rules_event ON fiscal_accounting_rules(trigger_event, active);
CREATE INDEX IF NOT EXISTS idx_nfe_fiscal_cfop ON nfe_fiscal_details(tenant_id, cfop_code);
CREATE INDEX IF NOT EXISTS idx_supplier_tax_tenant ON supplier_tax_settings(tenant_id, supplier_id);

-- POLÍTICAS RLS MULTI-TENANT
ALTER TABLE cfop_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiscal_accounting_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfe_fiscal_details ENABLE ROW LEVEL SECURITY;
ALTER TABLE supplier_tax_settings ENABLE ROW LEVEL SECURITY;

-- Políticas públicas para CFOP (dados nacionais)
CREATE POLICY "CFOP public read" ON cfop_codes FOR SELECT USING (true);

-- Políticas tenant para dados específicos
CREATE POLICY "Tenant isolation" ON tax_configurations USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON fiscal_accounting_rules USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON nfe_fiscal_details USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON supplier_tax_settings USING (tenant_id = tenant_id());

-- FUNÇÃO CONTABILIZAÇÃO AUTOMÁTICA NFe
CREATE OR REPLACE FUNCTION contabilizar_nfe_automatica(
  p_tenant_id uuid,
  p_nfe_id uuid,
  p_cfop_code text,
  p_supplier_id uuid,
  p_valores jsonb
)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  rule_record RECORD;
  entry_id uuid;
  entry_lines jsonb := '[]'::jsonb;
  line_record jsonb;
BEGIN
  -- Buscar regra contabilização para NFe entrada
  SELECT * INTO rule_record
  FROM fiscal_accounting_rules 
  WHERE tenant_id = p_tenant_id 
  AND trigger_event = 'NFE_ENTRADA'
  AND active = true
  AND (conditions->>'cfop_codes')::jsonb ? p_cfop_code
  ORDER BY priority
  LIMIT 1;
  
  IF NOT FOUND THEN
    RAISE NOTICE 'Nenhuma regra fiscal encontrada para CFOP %', p_cfop_code;
    RETURN NULL;
  END IF;
  
  -- Processar lançamentos da regra
  FOR line_record IN SELECT * FROM jsonb_array_elements(rule_record.accounting_entries)
  LOOP
    -- Adicionar linha ao lançamento
    entry_lines := entry_lines || jsonb_build_object(
      'account_code', line_record->>'account_formula',
      'debit_amount', CASE WHEN line_record->>'type' = 'DEBIT' THEN (p_valores->>line_record->>'value_formula')::decimal ELSE 0 END,
      'credit_amount', CASE WHEN line_record->>'type' = 'CREDIT' THEN (p_valores->>line_record->>'value_formula')::decimal ELSE 0 END,
      'description', line_record->>'description'
    );
  END LOOP;
  
  -- Criar lançamento contábil
  INSERT INTO accounting_entries (
    tenant_id, 
    entry_number, 
    entry_date, 
    description,
    source_reference_type,
    source_reference_id,
    status
  ) VALUES (
    p_tenant_id,
    'NFE-' || EXTRACT(YEAR FROM NOW()) || '-' || LPAD(EXTRACT(DOY FROM NOW())::text, 3, '0') || '-' || LPAD(EXTRACT(HOUR FROM NOW())::text, 2, '0') || LPAD(EXTRACT(MINUTE FROM NOW())::text, 2, '0'),
    CURRENT_DATE,
    'Contabilização automática NFe - CFOP ' || p_cfop_code,
    'NFE',
    p_nfe_id,
    'CONFIRMADO'
  ) RETURNING id INTO entry_id;
  
  -- Inserir linhas do lançamento
  INSERT INTO accounting_entry_lines (
    tenant_id,
    entry_id,
    account_id,
    debit_amount,
    credit_amount,
    line_description
  )
  SELECT 
    p_tenant_id,
    entry_id,
    ca.id,
    (line->>'debit_amount')::decimal,
    (line->>'credit_amount')::decimal,
    line->>'description'
  FROM jsonb_array_elements(entry_lines) line
  JOIN chart_of_accounts ca ON ca.code = line->>'account_code' AND ca.tenant_id = p_tenant_id;
  
  -- Atualizar saldos contábeis
  PERFORM update_account_balance(
    p_tenant_id,
    ca.id,
    CURRENT_DATE,
    (line->>'debit_amount')::decimal,
    (line->>'credit_amount')::decimal
  )
  FROM jsonb_array_elements(entry_lines) line
  JOIN chart_of_accounts ca ON ca.code = line->>'account_code' AND ca.tenant_id = p_tenant_id;
  
  RETURN entry_id;
END;
$$;

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE cfop_codes IS 'Códigos CFOP nacionais conforme legislação brasileira';
COMMENT ON TABLE tax_configurations IS 'Configuração tributos por CFOP e tenant';
COMMENT ON TABLE fiscal_accounting_rules IS 'Regras automação contábil fiscal - partidas dobradas';
COMMENT ON TABLE nfe_fiscal_details IS 'Detalhamento fiscal NFe - tributos e retenções';
COMMENT ON TABLE supplier_tax_settings IS 'Configuração retenções por fornecedor';

-- ✅ MIGRAÇÃO MÓDULO FISCAL BRASILEIRO CONCLUÍDA
