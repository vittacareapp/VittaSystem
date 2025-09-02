/*
  # VittaCare - Tabelas Complementares
  
  1. Tabelas Faltantes
    - `services` (Catálogo TUSS/CBHPM)
    - `treatment_plans` (Planos de Tratamento)
    - `installments` (Parcelas)
    - `quotes` (Orçamentos)
    - `audit_logs` (Logs de Auditoria)
    
  2. Melhorias
    - Triggers automáticos
    - Funções auxiliares
    - Índices de performance
*/

-- =============================================
-- TABELA DE SERVIÇOS (TUSS/CBHPM)
-- =============================================

CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants, -- NULL para serviços oficiais
  
  -- Códigos oficiais
  tuss_code varchar(20),
  cbhpm_code varchar(20),
  sus_code varchar(20),
  
  -- Dados básicos
  name varchar(255) NOT NULL,
  description text,
  category varchar(100) NOT NULL,
  subcategory varchar(100),
  
  -- Classificação
  specialty_category text CHECK (specialty_category IN ('odontologia', 'medicina', 'radiologia', 'fisioterapia')) DEFAULT 'odontologia',
  complexity_level text CHECK (complexity_level IN ('low', 'medium', 'high')) DEFAULT 'medium',
  
  -- Configurações
  duration_minutes integer DEFAULT 60,
  reference_price decimal(10,2) NOT NULL,
  clinic_price decimal(10,2),
  
  -- Restrições
  requires_authorization boolean DEFAULT false,
  age_restriction varchar(20),
  gender_restriction char(1) CHECK (gender_restriction IN ('M', 'F')),
  frequency_limit integer,
  
  -- Status
  is_official boolean DEFAULT false,
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT uq_services_tenant_tuss UNIQUE (tenant_id, tuss_code)
);

-- =============================================
-- PLANOS DE TRATAMENTO
-- =============================================

CREATE TABLE IF NOT EXISTS treatment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  patient_id uuid REFERENCES patients NOT NULL,
  dentist_id uuid REFERENCES profiles NOT NULL,
  
  -- Dados básicos
  plan_number varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  description text,
  
  -- Status e datas
  status text CHECK (status IN ('RASCUNHO', 'PENDENTE', 'APROVADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO')) DEFAULT 'RASCUNHO',
  created_date date DEFAULT CURRENT_DATE,
  approved_date date,
  start_date date,
  completion_date date,
  
  -- Valores
  total_estimated_cost decimal(12,2) DEFAULT 0,
  total_sessions integer DEFAULT 1,
  estimated_duration_months integer DEFAULT 1,
  
  -- Aprovação
  approved_by uuid REFERENCES profiles,
  approval_notes text,
  
  -- Observações
  clinical_notes text,
  patient_concerns text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, plan_number)
);

-- =============================================
-- ITENS DO PLANO DE TRATAMENTO
-- =============================================

CREATE TABLE IF NOT EXISTS treatment_plan_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  treatment_plan_id uuid REFERENCES treatment_plans NOT NULL,
  service_id uuid REFERENCES services NOT NULL,
  
  -- Dados específicos do item
  tooth_number integer,
  surface varchar(20),
  quantity integer DEFAULT 1,
  unit_price decimal(10,2) NOT NULL,
  total_price decimal(10,2) NOT NULL,
  
  -- Ordem e prioridade
  sequence_order integer NOT NULL,
  priority text CHECK (priority IN ('BAIXA', 'MEDIA', 'ALTA', 'URGENTE')) DEFAULT 'MEDIA',
  
  -- Status
  status text CHECK (status IN ('PENDENTE', 'AGENDADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'CANCELADO')) DEFAULT 'PENDENTE',
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- ORÇAMENTOS
-- =============================================

CREATE TABLE IF NOT EXISTS quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  patient_id uuid REFERENCES patients NOT NULL,
  treatment_plan_id uuid REFERENCES treatment_plans,
  professional_id uuid REFERENCES profiles NOT NULL,
  
  -- Dados básicos
  quote_number varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  description text,
  
  -- Valores
  subtotal decimal(12,2) NOT NULL,
  discount_percent decimal(5,2) DEFAULT 0,
  discount_amount decimal(12,2) DEFAULT 0,
  total_amount decimal(12,2) NOT NULL,
  
  -- Condições de pagamento
  payment_method text,
  installments_count integer DEFAULT 1,
  down_payment decimal(12,2) DEFAULT 0,
  installment_value decimal(12,2) DEFAULT 0,
  
  -- Datas
  issue_date date DEFAULT CURRENT_DATE,
  validity_date date NOT NULL,
  
  -- Status
  status text CHECK (status IN ('RASCUNHO', 'ENVIADO', 'APROVADO', 'REJEITADO', 'EXPIRADO', 'CONVERTIDO')) DEFAULT 'RASCUNHO',
  
  -- Aprovação
  approved_date date,
  approved_by varchar(255),
  rejection_reason text,
  
  -- Observações
  terms_conditions text,
  internal_notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, quote_number)
);

-- =============================================
-- ITENS DO ORÇAMENTO
-- =============================================

CREATE TABLE IF NOT EXISTS quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  quote_id uuid REFERENCES quotes NOT NULL,
  service_id uuid REFERENCES services NOT NULL,
  
  -- Dados do item
  description varchar(255) NOT NULL,
  quantity integer DEFAULT 1,
  unit_price decimal(10,2) NOT NULL,
  discount_percent decimal(5,2) DEFAULT 0,
  discount_amount decimal(12,2) DEFAULT 0,
  total_price decimal(10,2) NOT NULL,
  
  -- Ordem
  sequence_order integer NOT NULL,
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- PARCELAS (INSTALLMENTS)
-- =============================================

CREATE TABLE IF NOT EXISTS installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  
  -- Referências
  account_receivable_id uuid REFERENCES accounts_receivable,
  account_payable_id uuid REFERENCES accounts_payable,
  quote_id uuid REFERENCES quotes,
  contract_id uuid REFERENCES contracts,
  
  -- Dados básicos
  installment_number integer NOT NULL,
  total_installments integer NOT NULL,
  
  -- Valores
  original_amount decimal(12,2) NOT NULL,
  interest_amount decimal(12,2) DEFAULT 0,
  penalty_amount decimal(12,2) DEFAULT 0,
  discount_amount decimal(12,2) DEFAULT 0,
  paid_amount decimal(12,2) DEFAULT 0,
  remaining_amount decimal(12,2) NOT NULL,
  
  -- Datas
  due_date date NOT NULL,
  payment_date date,
  
  -- Status
  status text CHECK (status IN ('PENDENTE', 'PAGO', 'VENCIDO', 'CANCELADO')) DEFAULT 'PENDENTE',
  
  -- Forma de pagamento
  payment_method text,
  bank_account_id uuid REFERENCES bank_accounts,
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- LOGS DE AUDITORIA
-- =============================================

CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  
  -- Dados da ação
  user_id uuid REFERENCES profiles,
  action varchar(50) NOT NULL,
  table_name varchar(50) NOT NULL,
  record_id uuid,
  
  -- Dados da requisição
  ip_address inet,
  user_agent text,
  
  -- Dados alterados
  old_values jsonb,
  new_values jsonb,
  
  -- Classificação
  severity text CHECK (severity IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')) DEFAULT 'MEDIUM',
  category text CHECK (category IN ('AUTH', 'DATA', 'SYSTEM', 'SECURITY', 'BUSINESS')) DEFAULT 'DATA',
  
  -- Timestamp
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- CONFIGURAÇÕES DO TENANT
-- =============================================

CREATE TABLE IF NOT EXISTS tenant_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL UNIQUE,
  
  -- Configurações gerais
  business_hours jsonb DEFAULT '{"monday": {"start": "08:00", "end": "18:00", "active": true}}',
  appointment_duration_default integer DEFAULT 60,
  appointment_buffer_minutes integer DEFAULT 15,
  
  -- Configurações financeiras
  default_payment_terms text DEFAULT '30 dias',
  interest_rate_monthly decimal(5,2) DEFAULT 2.0,
  penalty_rate decimal(5,2) DEFAULT 2.0,
  
  -- Configurações clínicas
  odontogram_default_view text DEFAULT 'adult_permanent',
  require_treatment_plan boolean DEFAULT true,
  auto_generate_quotes boolean DEFAULT false,
  
  -- Configurações de notificação
  email_notifications jsonb DEFAULT '{"appointments": true, "payments": true, "reports": false}',
  sms_notifications jsonb DEFAULT '{"appointments": true, "payments": false}',
  
  -- Configurações de segurança
  session_timeout_minutes integer DEFAULT 480,
  require_2fa boolean DEFAULT false,
  password_expiry_days integer DEFAULT 90,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- ROW LEVEL SECURITY
-- =============================================

ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_plan_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE quotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_settings ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Tenant isolation" ON services FOR ALL USING (tenant_id = tenant_id() OR tenant_id IS NULL);
CREATE POLICY "Tenant isolation" ON treatment_plans FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON treatment_plan_items FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON quotes FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON quote_items FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON installments FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON audit_logs FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON tenant_settings FOR ALL USING (tenant_id = tenant_id());

-- =============================================
-- ÍNDICES PARA PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_tuss_code ON services(tuss_code);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);
CREATE INDEX IF NOT EXISTS idx_services_specialty ON services(specialty_category);

CREATE INDEX IF NOT EXISTS idx_treatment_plans_tenant_id ON treatment_plans(tenant_id);
CREATE INDEX IF NOT EXISTS idx_treatment_plans_patient_id ON treatment_plans(patient_id);
CREATE INDEX IF NOT EXISTS idx_treatment_plans_status ON treatment_plans(status);

CREATE INDEX IF NOT EXISTS idx_quotes_tenant_id ON quotes(tenant_id);
CREATE INDEX IF NOT EXISTS idx_quotes_patient_id ON quotes(patient_id);
CREATE INDEX IF NOT EXISTS idx_quotes_status ON quotes(status);
CREATE INDEX IF NOT EXISTS idx_quotes_validity_date ON quotes(validity_date);

CREATE INDEX IF NOT EXISTS idx_installments_tenant_id ON installments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_installments_due_date ON installments(due_date);
CREATE INDEX IF NOT EXISTS idx_installments_status ON installments(status);

CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_id ON audit_logs(tenant_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_table_name ON audit_logs(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_logs_created_at ON audit_logs(created_at);

-- =============================================
-- TRIGGERS AUTOMÁTICOS
-- =============================================

-- Trigger para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Aplicar trigger nas tabelas relevantes
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_treatment_plans_updated_at BEFORE UPDATE ON treatment_plans FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON quotes FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_installments_updated_at BEFORE UPDATE ON installments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_tenant_settings_updated_at BEFORE UPDATE ON tenant_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Trigger para log de auditoria automático
CREATE OR REPLACE FUNCTION log_audit_trigger()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO audit_logs (
    tenant_id,
    action,
    table_name,
    record_id,
    old_values,
    new_values,
    created_at
  ) VALUES (
    COALESCE(NEW.tenant_id, OLD.tenant_id),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP = 'INSERT' THEN to_jsonb(NEW) 
         WHEN TG_OP = 'UPDATE' THEN to_jsonb(NEW) 
         ELSE NULL END,
    now()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$ language 'plpgsql';

-- Aplicar trigger de auditoria nas tabelas críticas
CREATE TRIGGER audit_patients_trigger AFTER INSERT OR UPDATE OR DELETE ON patients FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();
CREATE TRIGGER audit_appointments_trigger AFTER INSERT OR UPDATE OR DELETE ON appointments FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();
CREATE TRIGGER audit_treatment_plans_trigger AFTER INSERT OR UPDATE OR DELETE ON treatment_plans FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();
CREATE TRIGGER audit_quotes_trigger AFTER INSERT OR UPDATE OR DELETE ON quotes FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();
CREATE TRIGGER audit_accounts_receivable_trigger AFTER INSERT OR UPDATE OR DELETE ON accounts_receivable FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();
CREATE TRIGGER audit_accounts_payable_trigger AFTER INSERT OR UPDATE OR DELETE ON accounts_payable FOR EACH ROW EXECUTE FUNCTION log_audit_trigger();

-- =============================================
-- FUNÇÕES AUXILIARES
-- =============================================

-- Função para calcular idade
CREATE OR REPLACE FUNCTION calculate_age(birth_date date)
RETURNS integer AS $$
BEGIN
  RETURN EXTRACT(year FROM age(birth_date));
END;
$$ LANGUAGE plpgsql;

-- Função para validar CPF
CREATE OR REPLACE FUNCTION validate_cpf(cpf_number text)
RETURNS boolean AS $$
DECLARE
  cpf text := regexp_replace(cpf_number, '[^0-9]', '', 'g');
  sum1 integer := 0;
  sum2 integer := 0;
  i integer;
BEGIN
  -- CPF deve ter 11 dígitos
  IF length(cpf) != 11 THEN
    RETURN false;
  END IF;
  
  -- Verificar se todos os dígitos são iguais
  IF cpf ~ '^(\d)\1{10}$' THEN
    RETURN false;
  END IF;
  
  -- Calcular primeiro dígito verificador
  FOR i IN 1..9 LOOP
    sum1 := sum1 + (substring(cpf, i, 1)::integer * (11 - i));
  END LOOP;
  
  sum1 := 11 - (sum1 % 11);
  IF sum1 >= 10 THEN
    sum1 := 0;
  END IF;
  
  -- Calcular segundo dígito verificador
  FOR i IN 1..10 LOOP
    sum2 := sum2 + (substring(cpf, i, 1)::integer * (12 - i));
  END LOOP;
  
  sum2 := 11 - (sum2 % 11);
  IF sum2 >= 10 THEN
    sum2 := 0;
  END IF;
  
  -- Verificar se os dígitos calculados conferem
  RETURN substring(cpf, 10, 1)::integer = sum1 AND substring(cpf, 11, 1)::integer = sum2;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar número sequencial
CREATE OR REPLACE FUNCTION generate_sequence_number(
  table_name text,
  tenant_id uuid,
  prefix text DEFAULT ''
)
RETURNS text AS $$
DECLARE
  next_number integer;
  formatted_number text;
BEGIN
  -- Buscar próximo número na sequência
  EXECUTE format(
    'SELECT COALESCE(MAX(CAST(REGEXP_REPLACE(%I, ''^[^0-9]*'', '''', ''g'') AS INTEGER)), 0) + 1 FROM %I WHERE tenant_id = $1',
    CASE table_name
      WHEN 'quotes' THEN 'quote_number'
      WHEN 'treatment_plans' THEN 'plan_number'
      WHEN 'contracts' THEN 'contract_number'
      WHEN 'purchase_orders' THEN 'order_number'
      ELSE 'document_number'
    END,
    table_name
  ) INTO next_number USING tenant_id;
  
  -- Formatar número com padding
  formatted_number := prefix || LPAD(next_number::text, 6, '0');
  
  RETURN formatted_number;
END;
$$ LANGUAGE plpgsql;
