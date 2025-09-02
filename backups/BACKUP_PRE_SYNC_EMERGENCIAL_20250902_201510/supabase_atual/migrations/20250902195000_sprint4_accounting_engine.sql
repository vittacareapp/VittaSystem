-- =============================================
-- MIGRAÇÃO SPRINT 4: MOTOR CONTÁBIL + COMPLIANCE
-- Data: 02/09/2025 19:50
-- Estratégia: EVOLUTIVA (preservar accounting_entries + chart_of_accounts existentes)
-- =============================================

-- 1. REGRAS DE LANÇAMENTO AUTOMÁTICO (De-Para)
-- Usa accounting_entries EXISTENTE como destino
CREATE TABLE IF NOT EXISTS accounting_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Evento que dispara a regra
  trigger_event text NOT NULL, -- 'payment_received', 'payment_made', 'nfse_issued', etc.
  event_conditions jsonb DEFAULT '{}'::jsonb, -- Condições específicas
  
  -- Descrição
  rule_name text NOT NULL,
  rule_description text,
  
  -- Lançamentos a serem criados (array de débitos/créditos)
  journal_entries jsonb NOT NULL, -- [{"type": "debit", "account_code": "1.1.1.01", "formula": "amount"}]
  
  -- Status
  active boolean DEFAULT true,
  priority integer DEFAULT 0, -- Para ordem de execução
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. PARTIDAS DOS LANÇAMENTOS (detalhamento das accounting_entries existentes)
CREATE TABLE IF NOT EXISTS accounting_entry_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  accounting_entry_id uuid REFERENCES accounting_entries(id) NOT NULL,
  line_number integer NOT NULL,
  
  -- Conta contábil (usa chart_of_accounts EXISTENTE)
  account_id uuid REFERENCES chart_of_accounts(id) NOT NULL,
  
  -- Centro de custo (usa cost_centers EXISTENTE)
  cost_center_id uuid REFERENCES cost_centers(id),
  
  -- Valores
  debit_amount decimal(12,2) DEFAULT 0,
  credit_amount decimal(12,2) DEFAULT 0,
  
  -- Descrição específica da linha
  line_description text,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(accounting_entry_id, line_number)
);

-- 3. SALDOS DAS CONTAS (materialização para performance)
CREATE TABLE IF NOT EXISTS account_balances (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  account_id uuid REFERENCES chart_of_accounts(id) NOT NULL,
  cost_center_id uuid REFERENCES cost_centers(id), -- NULL = consolidado
  
  -- Período
  balance_date date NOT NULL,
  
  -- Saldos
  beginning_balance decimal(12,2) DEFAULT 0,
  debit_total decimal(12,2) DEFAULT 0,
  credit_total decimal(12,2) DEFAULT 0,
  ending_balance decimal(12,2) DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, account_id, cost_center_id, balance_date)
);

-- ADICIONAR CAMPOS COMPLEMENTARES EM ACCOUNTING_ENTRIES (existente)
-- Apenas se não existirem
ALTER TABLE accounting_entries 
ADD COLUMN IF NOT EXISTS source_reference_type text,
ADD COLUMN IF NOT EXISTS source_reference_id uuid,
ADD COLUMN IF NOT EXISTS generated_by_rule_id uuid REFERENCES accounting_rules(id),
ADD COLUMN IF NOT EXISTS posted_at timestamptz,
ADD COLUMN IF NOT EXISTS posted_by uuid REFERENCES profiles(id);

-- ÍNDICES OTIMIZADOS
CREATE INDEX IF NOT EXISTS idx_accounting_rules_event ON accounting_rules(trigger_event);
CREATE INDEX IF NOT EXISTS idx_accounting_rules_active ON accounting_rules(tenant_id, active);
CREATE INDEX IF NOT EXISTS idx_entry_lines_account ON accounting_entry_lines(account_id);
CREATE INDEX IF NOT EXISTS idx_entry_lines_cost_center ON accounting_entry_lines(cost_center_id);
CREATE INDEX IF NOT EXISTS idx_account_balances_date ON account_balances(balance_date DESC);
CREATE INDEX IF NOT EXISTS idx_accounting_entries_source ON accounting_entries(source_reference_type, source_reference_id);

-- POLÍTICAS RLS PARA ISOLAMENTO MULTI-TENANT
ALTER TABLE accounting_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounting_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE account_balances ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON accounting_rules USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON accounting_entry_lines USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON account_balances USING (tenant_id = tenant_id());

-- FUNÇÃO PARA ATUALIZAR SALDOS (performance otimizada)
CREATE OR REPLACE FUNCTION update_account_balance(
  p_tenant_id uuid,
  p_account_id uuid,
  p_cost_center_id uuid,
  p_balance_date date,
  p_debit_amount decimal(12,2),
  p_credit_amount decimal(12,2),
  p_balance_change decimal(12,2)
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO account_balances (
    tenant_id, account_id, cost_center_id, balance_date,
    debit_total, credit_total, ending_balance
  ) VALUES (
    p_tenant_id, p_account_id, p_cost_center_id, p_balance_date,
    p_debit_amount, p_credit_amount, p_balance_change
  )
  ON CONFLICT (tenant_id, account_id, cost_center_id, balance_date)
  DO UPDATE SET
    debit_total = account_balances.debit_total + p_debit_amount,
    credit_total = account_balances.credit_total + p_credit_amount,
    ending_balance = account_balances.ending_balance + p_balance_change,
    updated_at = now();
END;
$$;

-- REGRAS CONTÁBEIS BÁSICAS PARA CLÍNICAS (usar chart_of_accounts existente)
-- Inserir apenas se tenant existe
INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries, active, priority) 
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'payment_received',
  'Recebimento de Serviços',
  'Lançamento de recebimento de prestação de serviços',
  '[
    {"type": "debit", "account_code": "1.1.1.01", "formula": "amount", "description": "Caixa"},
    {"type": "credit", "account_code": "4.1.1", "formula": "amount", "description": "Receita de Serviços", "cost_center_code": "CLI"}
  ]'::jsonb,
  true,
  1
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries, active, priority)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'payment_made',
  'Pagamento Fornecedor',
  'Pagamento de compras/fornecedores',
  '[
    {"type": "debit", "account_code": "5.1.1.07", "formula": "amount", "description": "Material de Consumo"},
    {"type": "credit", "account_code": "1.1.1.01", "formula": "amount", "description": "Caixa"}
  ]'::jsonb,
  true,
  2
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

INSERT INTO accounting_rules (tenant_id, trigger_event, rule_name, rule_description, journal_entries, active, priority)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'nfse_issued',
  'Emissão NFS-e',
  'Reconhecimento de receita pela emissão da NFS-e',
  '[
    {"type": "debit", "account_code": "1.1.2.03", "formula": "amount", "description": "Contas a Receber"},
    {"type": "credit", "account_code": "4.1.1", "formula": "amount", "description": "Receita de Serviços"},
    {"type": "debit", "account_code": "5.1.4.01", "formula": "amount * 0.05", "description": "ISS (5%)"},
    {"type": "credit", "account_code": "2.1.3.02", "formula": "amount * 0.05", "description": "ISS a Recolher"}
  ]'::jsonb,
  true,
  3
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT DO NOTHING;

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE accounting_rules IS 'Sprint 4: Regras de lançamento automático (De-Para)';
COMMENT ON TABLE accounting_entry_lines IS 'Sprint 4: Partidas dos lançamentos contábeis';
COMMENT ON TABLE account_balances IS 'Sprint 4: Saldos materializados para performance';

-- ✅ MIGRAÇÃO SPRINT 4 CONCLUÍDA
-- Motor contábil implementado usando estruturas existentes
-- Preservação 100%: accounting_entries, chart_of_accounts, cost_centers intactos
