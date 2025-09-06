-- =============================================
-- MIGRAÇÃO SPRINT 5: SPED ECD + COMPLIANCE FISCAL
-- Data: 02/09/2025 20:40
-- Estratégia: EVOLUTIVA (preservar TODAS estruturas existentes)
-- =============================================

-- 1. EXPORTAÇÕES SPED ECD (Escrituração Contábil Digital)
CREATE TABLE IF NOT EXISTS sped_ecd_exports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Período da escrituração
  reference_year integer NOT NULL,
  reference_month integer NOT NULL,
  
  -- Dados da empresa
  company_cnpj text NOT NULL,
  company_name text NOT NULL,
  
  -- Status da exportação
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'generating', 'completed', 'error')),
  
  -- Arquivo gerado
  file_name text,
  file_content text, -- Conteúdo do arquivo SPED ECD
  file_size integer,
  
  -- Estatísticas
  total_entries integer DEFAULT 0,
  total_accounts integer DEFAULT 0,
  
  -- Certificado digital usado
  certificate_id uuid REFERENCES tenant_certificates(id),
  digital_signature text,
  
  -- Controle
  generated_at timestamptz,
  generated_by uuid REFERENCES profiles(id),
  error_message text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, reference_year, reference_month)
);

-- 2. OBRIGAÇÕES FISCAIS (calendário brasileiro)
CREATE TABLE IF NOT EXISTS fiscal_obligations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Tipo da obrigação
  obligation_type text NOT NULL, -- 'SPED_ECD', 'SPED_ECF', 'DEFIS', 'DCTF', etc.
  obligation_name text NOT NULL,
  obligation_description text,
  
  -- Periodicidade
  frequency text CHECK (frequency IN ('monthly', 'quarterly', 'annual')) NOT NULL,
  
  -- Vencimentos
  due_day integer NOT NULL, -- Dia do vencimento
  due_month integer, -- Mês específico (para anuais)
  
  -- Configurações do tenant
  active boolean DEFAULT true,
  auto_generate boolean DEFAULT false,
  
  -- Últimas execuções
  last_generated_period text, -- 'YYYY-MM' ou 'YYYY'
  last_generated_at timestamptz,
  next_due_date date,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, obligation_type, frequency)
);

-- 3. PERÍODOS FISCAIS (controle de fechamentos)
CREATE TABLE IF NOT EXISTS tax_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Período
  period_year integer NOT NULL,
  period_month integer NOT NULL,
  
  -- Status do período
  status text DEFAULT 'open' CHECK (status IN ('open', 'closed', 'locked')),
  
  -- Fechamento contábil
  closing_date date,
  closed_by uuid REFERENCES profiles(id),
  
  -- Estatísticas do período
  total_entries integer DEFAULT 0,
  total_revenue decimal(12,2) DEFAULT 0,
  total_expenses decimal(12,2) DEFAULT 0,
  net_result decimal(12,2) DEFAULT 0,
  
  -- Obrigações geradas
  sped_ecd_generated boolean DEFAULT false,
  sped_ecd_export_id uuid REFERENCES sped_ecd_exports(id),
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, period_year, period_month)
);

-- 4. VALIDAÇÕES DE COMPLIANCE
CREATE TABLE IF NOT EXISTS compliance_validations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Tipo de validação
  validation_type text NOT NULL, -- 'balance_check', 'entry_validation', 'tax_calculation'
  validation_name text NOT NULL,
  
  -- Período validado
  validation_period text NOT NULL, -- 'YYYY-MM'
  
  -- Resultado
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'passed', 'failed', 'warning')),
  
  -- Detalhes
  validation_result jsonb DEFAULT '{}'::jsonb,
  error_details text,
  recommendations text,
  
  -- Métricas
  confidence_score integer CHECK (confidence_score BETWEEN 0 AND 100),
  critical_issues integer DEFAULT 0,
  warning_issues integer DEFAULT 0,
  
  -- Controle
  validated_at timestamptz DEFAULT now(),
  validated_by uuid REFERENCES profiles(id),
  
  created_at timestamptz DEFAULT now()
);

-- ÍNDICES OTIMIZADOS
CREATE INDEX IF NOT EXISTS idx_sped_exports_period ON sped_ecd_exports(tenant_id, reference_year, reference_month);
CREATE INDEX IF NOT EXISTS idx_sped_exports_status ON sped_ecd_exports(status, generated_at DESC);
CREATE INDEX IF NOT EXISTS idx_fiscal_obligations_due ON fiscal_obligations(tenant_id, next_due_date);
CREATE INDEX IF NOT EXISTS idx_tax_periods_status ON tax_periods(tenant_id, status, period_year DESC);
CREATE INDEX IF NOT EXISTS idx_compliance_validations_period ON compliance_validations(tenant_id, validation_period DESC);

-- POLÍTICAS RLS PARA ISOLAMENTO MULTI-TENANT
ALTER TABLE sped_ecd_exports ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiscal_obligations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tax_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE compliance_validations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON sped_ecd_exports USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON fiscal_obligations USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON tax_periods USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON compliance_validations USING (tenant_id = tenant_id());

-- INSERIR OBRIGAÇÕES FISCAIS PADRÃO BRASIL
INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, due_month, active, auto_generate)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'SPED_ECD',
  'SPED - Escrituração Contábil Digital',
  'Obrigação acessória para transmissão da escrituração contábil',
  'annual',
  31,
  5, -- Maio
  true,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, obligation_type, frequency) DO NOTHING;

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, auto_generate)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'ISS_MONTHLY',
  'ISS - Imposto Sobre Serviços',
  'Recolhimento mensal do ISS sobre prestação de serviços',
  'monthly',
  15,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, obligation_type, frequency) DO NOTHING;

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, auto_generate)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'DEFIS_ANNUAL',
  'DEFIS - Declaração de Informações Socioeconômicas e Fiscais',
  'Declaração anual do Simples Nacional',
  'annual',
  31,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, obligation_type, frequency) DO NOTHING;

-- FUNÇÃO PARA CALCULAR PRÓXIMOS VENCIMENTOS
CREATE OR REPLACE FUNCTION calculate_next_due_dates()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atualizar próximos vencimentos das obrigações fiscais
  UPDATE fiscal_obligations
  SET next_due_date = CASE
    WHEN frequency = 'monthly' THEN 
      DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    WHEN frequency = 'annual' AND due_month IS NOT NULL THEN
      DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' + 
      (due_month - 1) * INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    ELSE CURRENT_DATE + INTERVAL '30 days'
  END
  WHERE active = true;
END;
$$;

-- Calcular próximos vencimentos
SELECT calculate_next_due_dates();

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE sped_ecd_exports IS 'Sprint 5: Exportações SPED ECD automáticas';
COMMENT ON TABLE fiscal_obligations IS 'Sprint 5: Calendário de obrigações fiscais brasileiras';
COMMENT ON TABLE tax_periods IS 'Sprint 5: Controle de períodos fiscais e fechamentos';
COMMENT ON TABLE compliance_validations IS 'Sprint 5: Validações de compliance fiscal';

-- ✅ MIGRAÇÃO SPRINT 5 CONCLUÍDA
-- SPED ECD + Compliance fiscal implementado
-- Preservação 100%: TODAS estruturas existentes intactas
