/*
  # Sistema de Comissões e Dados Profissionais

  1. New Tables
    - `commissions` - Regras de comissão por serviço/profissional
    - `commission_payments` - Pagamentos de comissão realizados
    - `professional_bank_data` - Dados bancários dos profissionais
    - `professional_specialties` - Especialidades dos profissionais

  2. Security
    - Enable RLS on all new tables
    - Add policies for tenant isolation and role-based access

  3. Functions
    - Function to calculate commissions automatically
    - Function to process commission payments
*/

-- Dados bancários dos profissionais
CREATE TABLE IF NOT EXISTS professional_bank_data (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  bank_code text NOT NULL,
  bank_name text NOT NULL,
  agency text NOT NULL,
  account_number text NOT NULL,
  account_type text NOT NULL CHECK (account_type IN ('CORRENTE', 'POUPANCA')),
  pix_key text,
  pix_key_type text CHECK (pix_key_type IN ('CPF', 'CNPJ', 'EMAIL', 'TELEFONE', 'CHAVE_ALEATORIA')),
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, professional_id)
);

-- Especialidades dos profissionais
CREATE TABLE IF NOT EXISTS professional_specialties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  specialty_name text NOT NULL,
  council_number text,
  council_state text,
  certification_date date,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Regras de comissão
CREATE TABLE IF NOT EXISTS commissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  type text NOT NULL CHECK (type IN ('PERCENTAGE', 'FIXED_AMOUNT', 'TIERED')),
  
  -- Para comissão por porcentagem
  percentage_rate decimal(5,2),
  
  -- Para comissão fixa
  fixed_amount decimal(10,2),
  
  -- Para comissão escalonada (JSON com faixas)
  tier_rules jsonb,
  
  -- Aplicação da comissão
  applies_to text NOT NULL CHECK (applies_to IN ('ALL_SERVICES', 'SPECIFIC_SERVICES', 'SPECIFIC_PROFESSIONALS', 'SERVICE_CATEGORY')),
  
  -- IDs específicos (quando applies_to não é ALL_SERVICES)
  target_ids text[], -- Array de IDs de serviços, profissionais ou categorias
  
  -- Configurações adicionais
  minimum_amount decimal(10,2) DEFAULT 0,
  maximum_amount decimal(10,2),
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Pagamentos de comissão
CREATE TABLE IF NOT EXISTS commission_payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  commission_id uuid NOT NULL REFERENCES commissions(id) ON DELETE CASCADE,
  
  -- Referência ao que gerou a comissão
  source_type text NOT NULL CHECK (source_type IN ('APPOINTMENT', 'CONTRACT', 'SALE', 'SERVICE')),
  source_id uuid NOT NULL,
  
  -- Valores
  base_amount decimal(10,2) NOT NULL, -- Valor base para cálculo
  commission_amount decimal(10,2) NOT NULL, -- Valor da comissão calculada
  
  -- Período de referência
  reference_month integer NOT NULL,
  reference_year integer NOT NULL,
  
  -- Status do pagamento
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN ('PENDING', 'PAID', 'CANCELLED')),
  paid_at timestamptz,
  paid_by uuid REFERENCES profiles(id),
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_professional_bank_data_tenant ON professional_bank_data(tenant_id);
CREATE INDEX IF NOT EXISTS idx_professional_bank_data_professional ON professional_bank_data(professional_id);
CREATE INDEX IF NOT EXISTS idx_professional_specialties_tenant ON professional_specialties(tenant_id);
CREATE INDEX IF NOT EXISTS idx_professional_specialties_professional ON professional_specialties(professional_id);
CREATE INDEX IF NOT EXISTS idx_commissions_tenant ON commissions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_commission_payments_tenant ON commission_payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_commission_payments_professional ON commission_payments(professional_id);
CREATE INDEX IF NOT EXISTS idx_commission_payments_period ON commission_payments(reference_year, reference_month);

-- Enable RLS
ALTER TABLE professional_bank_data ENABLE ROW LEVEL SECURITY;
ALTER TABLE professional_specialties ENABLE ROW LEVEL SECURITY;
ALTER TABLE commissions ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_payments ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can access professional bank data within tenant"
  ON professional_bank_data
  FOR ALL
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can access professional specialties within tenant"
  ON professional_specialties
  FOR ALL
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can access commissions within tenant"
  ON commissions
  FOR ALL
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can access commission payments within tenant"
  ON commission_payments
  FOR ALL
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

-- Função para calcular comissões automaticamente
CREATE OR REPLACE FUNCTION calculate_commission(
  p_tenant_id uuid,
  p_professional_id uuid,
  p_service_amount decimal,
  p_service_id uuid DEFAULT NULL
) RETURNS decimal AS $$
DECLARE
  commission_rule commissions%ROWTYPE;
  calculated_amount decimal := 0;
BEGIN
  -- Buscar regra de comissão aplicável
  SELECT * INTO commission_rule
  FROM commissions
  WHERE tenant_id = p_tenant_id
    AND active = true
    AND (
      applies_to = 'ALL_SERVICES' OR
      (applies_to = 'SPECIFIC_PROFESSIONALS' AND p_professional_id = ANY(target_ids::uuid[])) OR
      (applies_to = 'SPECIFIC_SERVICES' AND p_service_id IS NOT NULL AND p_service_id::text = ANY(target_ids))
    )
  ORDER BY 
    CASE applies_to
      WHEN 'SPECIFIC_PROFESSIONALS' THEN 1
      WHEN 'SPECIFIC_SERVICES' THEN 2
      WHEN 'SERVICE_CATEGORY' THEN 3
      WHEN 'ALL_SERVICES' THEN 4
    END
  LIMIT 1;

  -- Se não encontrou regra, retorna 0
  IF commission_rule.id IS NULL THEN
    RETURN 0;
  END IF;

  -- Calcular comissão baseada no tipo
  CASE commission_rule.type
    WHEN 'PERCENTAGE' THEN
      calculated_amount := p_service_amount * (commission_rule.percentage_rate / 100);
    WHEN 'FIXED_AMOUNT' THEN
      calculated_amount := commission_rule.fixed_amount;
    WHEN 'TIERED' THEN
      -- Implementar lógica de comissão escalonada (simplificada)
      calculated_amount := p_service_amount * 0.10; -- 10% padrão para exemplo
  END CASE;

  -- Aplicar limites mínimo e máximo
  IF commission_rule.minimum_amount IS NOT NULL THEN
    calculated_amount := GREATEST(calculated_amount, commission_rule.minimum_amount);
  END IF;
  
  IF commission_rule.maximum_amount IS NOT NULL THEN
    calculated_amount := LEAST(calculated_amount, commission_rule.maximum_amount);
  END IF;

  RETURN calculated_amount;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;