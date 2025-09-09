-- Sistema de Contratos Macro + Anexos + Orçamentos
-- Fluxo: Wizard Avaliação → Contrato Macro → Anexos → Orçamento → Venda

-- Tabela de Contratos Macro
CREATE TABLE IF NOT EXISTS macro_contracts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  patient_id UUID NOT NULL REFERENCES patients(id),
  contract_number TEXT NOT NULL,
  contract_type TEXT NOT NULL CHECK (contract_type IN ('macro', 'additive')),
  parent_contract_id UUID REFERENCES macro_contracts(id),
  
  -- Dados da clínica
  clinic_data JSONB NOT NULL DEFAULT '{}',
  
  -- Dados do paciente
  patient_data JSONB NOT NULL DEFAULT '{}',
  
  -- Cláusulas gerais
  general_clauses JSONB NOT NULL DEFAULT '{}',
  
  -- Vigência
  validity JSONB NOT NULL DEFAULT '{}',
  
  -- Status e assinatura
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'pending_signature', 'signed', 'active', 'expired')),
  signature_data JSONB,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Anexos de Procedimentos
CREATE TABLE IF NOT EXISTS contract_annexes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  macro_contract_id UUID NOT NULL REFERENCES macro_contracts(id) ON DELETE CASCADE,
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  
  -- Dados do procedimento
  procedure_data JSONB NOT NULL DEFAULT '{}',
  
  -- Cronograma
  schedule JSONB NOT NULL DEFAULT '{}',
  
  -- Dados financeiros
  financial JSONB NOT NULL DEFAULT '{}',
  
  -- Status do anexo
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'in_progress', 'completed', 'cancelled')),
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Tabela de Orçamentos de Tratamento
CREATE TABLE IF NOT EXISTS treatment_quotes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  macro_contract_id UUID NOT NULL REFERENCES macro_contracts(id),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  patient_id UUID NOT NULL REFERENCES patients(id),
  
  quote_number TEXT NOT NULL,
  total_value DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- IDs dos anexos incluídos
  annexes_ids UUID[] NOT NULL DEFAULT '{}',
  
  -- Procedimentos (desnormalizado para performance)
  procedures JSONB NOT NULL DEFAULT '[]',
  
  -- Termos comerciais
  commercial_terms JSONB NOT NULL DEFAULT '{}',
  
  -- Dados de conversão
  conversion JSONB NOT NULL DEFAULT '{}',
  
  -- Status
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'presented', 'accepted', 'rejected', 'expired')),
  
  -- Validade
  valid_until DATE,
  presented_at TIMESTAMP WITH TIME ZONE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_macro_contracts_tenant ON macro_contracts(tenant_id);
CREATE INDEX IF NOT EXISTS idx_macro_contracts_patient ON macro_contracts(patient_id);
CREATE INDEX IF NOT EXISTS idx_macro_contracts_number ON macro_contracts(contract_number);

CREATE INDEX IF NOT EXISTS idx_contract_annexes_macro ON contract_annexes(macro_contract_id);
CREATE INDEX IF NOT EXISTS idx_contract_annexes_tenant ON contract_annexes(tenant_id);

CREATE INDEX IF NOT EXISTS idx_treatment_quotes_macro ON treatment_quotes(macro_contract_id);
CREATE INDEX IF NOT EXISTS idx_treatment_quotes_tenant ON treatment_quotes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_treatment_quotes_patient ON treatment_quotes(patient_id);
CREATE INDEX IF NOT EXISTS idx_treatment_quotes_number ON treatment_quotes(quote_number);

-- Triggers para updated_at
CREATE TRIGGER set_updated_at_macro_contracts
  BEFORE UPDATE ON macro_contracts
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_contract_annexes
  BEFORE UPDATE ON contract_annexes
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

CREATE TRIGGER set_updated_at_treatment_quotes
  BEFORE UPDATE ON treatment_quotes
  FOR EACH ROW
  EXECUTE FUNCTION set_updated_at();

-- RLS Policies
ALTER TABLE macro_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_annexes ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_quotes ENABLE ROW LEVEL SECURITY;

-- Policies para isolamento por tenant
CREATE POLICY "macro_contracts_tenant_isolation" ON macro_contracts
  FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "contract_annexes_tenant_isolation" ON contract_annexes
  FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

CREATE POLICY "treatment_quotes_tenant_isolation" ON treatment_quotes
  FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);

-- Comentários para documentação
COMMENT ON TABLE macro_contracts IS 'Contratos macro entre clínica e paciente - base para todos os tratamentos';
COMMENT ON TABLE contract_annexes IS 'Anexos específicos por procedimento/tratamento';
COMMENT ON TABLE treatment_quotes IS 'Orçamentos gerados a partir dos anexos - conversíveis em vendas';

COMMENT ON COLUMN macro_contracts.contract_type IS 'Tipo: macro (principal) ou additive (aditivo)';
COMMENT ON COLUMN macro_contracts.clinic_data IS 'Dados da clínica: nome, CNPJ, endereço, responsável';
COMMENT ON COLUMN macro_contracts.patient_data IS 'Dados do paciente: nome, CPF, RG, contatos';
COMMENT ON COLUMN macro_contracts.general_clauses IS 'Cláusulas gerais: autorizações, consentimentos';

COMMENT ON COLUMN contract_annexes.procedure_data IS 'Dados do procedimento: serviço, profissional, sessões';
COMMENT ON COLUMN contract_annexes.schedule IS 'Cronograma: datas, frequência, horários preferenciais';
COMMENT ON COLUMN contract_annexes.financial IS 'Dados financeiros: valor, forma de pagamento, parcelas';

COMMENT ON COLUMN treatment_quotes.procedures IS 'Array com procedimentos incluídos no orçamento';
COMMENT ON COLUMN treatment_quotes.commercial_terms IS 'Termos comerciais: validade, opções de pagamento';
COMMENT ON COLUMN treatment_quotes.conversion IS 'Dados de conversão em venda: quando, como, método';
