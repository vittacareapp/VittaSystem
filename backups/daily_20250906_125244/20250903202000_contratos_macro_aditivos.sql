-- =============================================
-- MIGRAÇÃO: SISTEMA CONTRATOS MACRO + ADITIVOS
-- Data: 03/09/2025 20:20
-- Estratégia: EVOLUTIVA (preservar contracts + adicionar aditivos)
-- =============================================

-- 1. EXPANDIR TABELA CONTRACTS (CONTRATO MACRO)
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS contract_type text DEFAULT 'MACRO' CHECK (contract_type IN ('MACRO', 'ADITIVO'));
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS parent_contract_id uuid REFERENCES contracts(id);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS patient_id uuid REFERENCES patients(id);
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS total_procedures integer DEFAULT 0;
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS completed_procedures integer DEFAULT 0;
ALTER TABLE contracts ADD COLUMN IF NOT EXISTS contract_template text;

-- 2. TEMPLATES CONTRATOS ODONTOLÓGICOS
CREATE TABLE IF NOT EXISTS contract_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Identificação template
  name text NOT NULL,
  template_type text CHECK (template_type IN ('MACRO', 'ADITIVO')) NOT NULL,
  specialty text CHECK (specialty IN ('ODONTOLOGIA', 'MEDICINA', 'FISIOTERAPIA', 'PSICOLOGIA', 'NUTRICAO')) NOT NULL,
  
  -- Conteúdo template
  title_template text NOT NULL,
  content_template text NOT NULL,
  
  -- Variáveis disponíveis
  available_variables jsonb DEFAULT '[]'::jsonb,
  
  -- Cláusulas específicas
  payment_terms_template text,
  warranty_terms_template text,
  cancellation_terms_template text,
  
  -- Status
  active boolean DEFAULT true,
  default_template boolean DEFAULT false,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, name, template_type, specialty)
);

-- 3. ITENS DO CONTRATO (PROCEDIMENTOS)
CREATE TABLE IF NOT EXISTS contract_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  contract_id uuid REFERENCES contracts(id) NOT NULL,
  
  -- Procedimento
  service_id uuid REFERENCES services(id) NOT NULL,
  service_name text NOT NULL,
  service_code text NOT NULL,
  
  -- Quantidades
  quantity integer DEFAULT 1,
  unit_price decimal(10,2) NOT NULL,
  total_price decimal(10,2) NOT NULL,
  
  -- Status execução
  status text DEFAULT 'PENDENTE' CHECK (status IN ('PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO')),
  completed_at timestamptz,
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 4. HISTÓRICO ADITIVOS
CREATE TABLE IF NOT EXISTS contract_addendums (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  parent_contract_id uuid REFERENCES contracts(id) NOT NULL,
  addendum_contract_id uuid REFERENCES contracts(id) NOT NULL,
  
  -- Detalhes aditivo
  addendum_number integer NOT NULL,
  reason text NOT NULL, -- Motivo do aditivo
  added_value decimal(10,2) DEFAULT 0,
  added_procedures integer DEFAULT 0,
  
  -- Aprovação
  approved_by uuid REFERENCES profiles(id),
  approved_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, parent_contract_id, addendum_number)
);

-- INSERIR TEMPLATES PADRÃO ODONTOLÓGICOS
INSERT INTO contract_templates (tenant_id, name, template_type, specialty, title_template, content_template, available_variables, payment_terms_template, warranty_terms_template, active, default_template) VALUES

-- CONTRATO MACRO ODONTOLOGIA
('00000000-0000-0000-0000-000000000001', 'Contrato Macro Odontológico', 'MACRO', 'ODONTOLOGIA', 
'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS',
'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: {{patient_name}}, CPF {{patient_cpf}}, residente à {{patient_address}}

CONTRATADA: {{clinic_name}}, CNPJ {{clinic_cnpj}}

OBJETO: A CONTRATADA se compromete a prestar serviços odontológicos ao CONTRATANTE, conforme plano de tratamento estabelecido.

PROCEDIMENTOS INCLUSOS:
{{procedures_list}}

VALOR TOTAL: R$ {{total_value}}

FORMA DE PAGAMENTO: {{payment_terms}}

PRAZO DE EXECUÇÃO: {{treatment_duration}}

GARANTIAS: {{warranty_terms}}

Local e Data: {{city}}, {{contract_date}}

_________________________    _________________________
CONTRATANTE                  CONTRATADA',
'["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "procedures_list", "total_value", "payment_terms", "treatment_duration", "warranty_terms", "city", "contract_date"]'::jsonb,
'Pagamento conforme condições estabelecidas no orçamento aprovado.',
'Garantia de 12 meses para procedimentos protéticos e 6 meses para procedimentos restauradores.',
true, true),

-- ADITIVO PROCEDIMENTOS ADICIONAIS
('00000000-0000-0000-0000-000000000001', 'Aditivo Procedimentos Adicionais', 'ADITIVO', 'ODONTOLOGIA',
'ADITIVO N° {{addendum_number}} AO CONTRATO DE SERVIÇOS ODONTOLÓGICOS',
'ADITIVO N° {{addendum_number}} AO CONTRATO DE SERVIÇOS ODONTOLÓGICOS

Contrato Original: {{original_contract_number}}
Data Original: {{original_date}}

NOVOS PROCEDIMENTOS:
{{new_procedures_list}}

VALOR ADICIONAL: R$ {{additional_value}}

JUSTIFICATIVA: {{addendum_reason}}

Este aditivo passa a fazer parte integrante do contrato original.

Local e Data: {{city}}, {{addendum_date}}

_________________________    _________________________
CONTRATANTE                  CONTRATADA',
'["addendum_number", "original_contract_number", "original_date", "new_procedures_list", "additional_value", "addendum_reason", "city", "addendum_date"]'::jsonb,
'Pagamento adicional conforme condições do contrato original.',
'Mesmas garantias do contrato original aplicam-se aos novos procedimentos.',
true, true)

ON CONFLICT (tenant_id, name, template_type, specialty) DO NOTHING;

-- ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_contracts_patient ON contracts(patient_id, contract_type);
CREATE INDEX IF NOT EXISTS idx_contracts_parent ON contracts(parent_contract_id);
CREATE INDEX IF NOT EXISTS idx_contract_items_contract ON contract_items(contract_id, status);
CREATE INDEX IF NOT EXISTS idx_contract_addendums_parent ON contract_addendums(parent_contract_id);

-- POLÍTICAS RLS
ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_addendums ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON contract_templates USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON contract_items USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON contract_addendums USING (tenant_id = tenant_id());

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE contract_templates IS 'Templates de contratos macro e aditivos por especialidade';
COMMENT ON TABLE contract_items IS 'Procedimentos/serviços inclusos nos contratos';
COMMENT ON TABLE contract_addendums IS 'Histórico de aditivos aos contratos macro';

-- ✅ MIGRAÇÃO CONTRATOS MACRO + ADITIVOS CONCLUÍDA
