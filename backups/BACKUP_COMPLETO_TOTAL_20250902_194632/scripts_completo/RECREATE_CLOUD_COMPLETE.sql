-- =============================================
-- RECRIAR TUDO DO LOCAL NA NUVEM
-- VittaSystem MVP - Sprints 1 e 2 Completas
-- Projeto Cloud: gkabguupvhezjgdfpkxw
-- SOBRESCREVER COMPLETAMENTE O EXISTENTE
-- =============================================

-- ===== LIMPEZA TOTAL =====
-- REMOVER TUDO que existe na nuvem
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

-- Recriar permissões básicas
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- ===== FUNCTIONS BÁSICAS =====

-- Function updated_at
CREATE OR REPLACE FUNCTION public.updated_at_trigger()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Function tenant_id
CREATE OR REPLACE FUNCTION public.tenant_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,
    (auth.jwt() ->> 'tenant_id')::uuid
  )
$$;

-- ===== TABELAS CORE =====

-- Tenants
CREATE TABLE tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name varchar(255) NOT NULL,
  cnpj varchar(14) UNIQUE,
  plan text DEFAULT 'starter',
  limits jsonb DEFAULT '{"dentists": 1, "patients": 50}',
  onboarding_completed boolean DEFAULT false,
  
  -- Dados específicos odontológicos
  cro_clinic varchar(20),
  responsible_dentist_cro varchar(20),
  anvisa_license varchar(50),
  specialty_focus text[],
  operating_hours jsonb,
  
  -- Endereço e contato
  address jsonb,
  phone varchar(20),
  email varchar(255),
  website varchar(255),
  
  -- Configurações fiscais
  ie varchar(20),
  im varchar(20),
  cnae varchar(10),
  tax_regime text DEFAULT 'SIMPLES_NACIONAL',
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Profiles
CREATE TABLE profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  tenant_id uuid REFERENCES tenants NOT NULL,
  first_name varchar(100) NOT NULL,
  last_name varchar(100) NOT NULL,
  role text DEFAULT 'dentist',
  
  -- Dados profissionais específicos
  specialty_type text,
  license_number varchar(50),
  license_state varchar(2),
  specializations text[],
  work_schedule jsonb,
  hourly_rate decimal(10,2),
  commission_rate decimal(5,2),
  
  -- Dados pessoais
  cpf varchar(11),
  phone varchar(20),
  email varchar(255),
  address jsonb,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Patients
CREATE TABLE patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  first_name varchar(100) NOT NULL,
  last_name varchar(100) NOT NULL,
  
  -- Documentos brasileiros
  cpf varchar(11) UNIQUE,
  rg varchar(20),
  rg_issuer varchar(20),
  rg_state varchar(2),
  
  -- Dados pessoais
  birth_date date,
  gender text CHECK (gender IN ('M', 'F', 'Outro')),
  marital_status text,
  profession varchar(100),
  nationality varchar(50) DEFAULT 'Brasileira',
  
  -- Contato e endereço
  phone varchar(20),
  email varchar(255),
  address jsonb,
  emergency_contact jsonb,
  
  -- Dados clínicos
  medical_history jsonb,
  insurance jsonb,
  responsible_id uuid REFERENCES patients,
  
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Services (CRÍTICA - 190 serviços)
CREATE TABLE services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants,
  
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
  specialty_category text CHECK (specialty_category IN ('odontologia', 'medicina', 'radiologia', 'fisioterapia', 'fonoaudiologia', 'psicologia')) DEFAULT 'odontologia',
  complexity_level text CHECK (complexity_level IN ('low', 'medium', 'high')) DEFAULT 'medium',
  
  -- Configurações
  duration_minutes integer DEFAULT 60,
  reference_price decimal(10,2) NOT NULL,
  clinic_price decimal(10,2),
  
  -- Status
  is_official boolean DEFAULT false,
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT uq_services_tenant_tuss UNIQUE (tenant_id, tuss_code)
);

-- Chart of Accounts
CREATE TABLE chart_of_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  code varchar(20) NOT NULL,
  name varchar(255) NOT NULL,
  type text CHECK (type IN ('SINTETICA', 'ANALITICA')) DEFAULT 'ANALITICA',
  nature text CHECK (nature IN ('DEBITO', 'CREDITO')) NOT NULL,
  class text CHECK (class IN ('ATIVO', 'PASSIVO', 'PATRIMONIO', 'RECEITA', 'DESPESA')) NOT NULL,
  parent_id uuid REFERENCES chart_of_accounts,
  level integer DEFAULT 1,
  accepts_entry boolean DEFAULT true,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- Cost Centers
CREATE TABLE cost_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  code varchar(20) NOT NULL,
  name varchar(255) NOT NULL,
  description text,
  parent_id uuid REFERENCES cost_centers,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, code)
);

-- Bank Accounts
CREATE TABLE bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  chart_account_id uuid REFERENCES chart_of_accounts,
  
  name varchar(255) NOT NULL,
  bank_code varchar(3),
  bank_name varchar(255),
  agency varchar(10),
  account_number varchar(20),
  account_type text CHECK (account_type IN ('CORRENTE', 'POUPANCA', 'APLICACAO')),
  
  initial_balance decimal(12,2) DEFAULT 0,
  current_balance decimal(12,2) DEFAULT 0,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Financial Categories
CREATE TABLE financial_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  name varchar(255) NOT NULL,
  type text CHECK (type IN ('RECEITA', 'DESPESA')) NOT NULL,
  description text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, name)
);

-- ===== SPRINT 1: ASAAS + KANBAN =====

-- Treatment Plans (para Kanban)
CREATE TABLE treatment_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  patient_id uuid REFERENCES patients NOT NULL,
  dentist_id uuid REFERENCES profiles NOT NULL,
  
  plan_number varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  description text,
  
  -- Dados do orçamento
  total_estimated_cost decimal(12,2) DEFAULT 0,
  
  -- Status kanban
  status text DEFAULT 'draft',
  quote_status text DEFAULT 'draft' CHECK (quote_status IN ('draft', 'sent', 'negotiating', 'approved', 'rejected')),
  
  -- Campos kanban
  assigned_secretary_id uuid REFERENCES profiles(id),
  quote_sent_at timestamptz,
  quote_responded_at timestamptz,
  kanban_position integer DEFAULT 0,
  quote_notes text,
  quote_valid_until date,
  
  -- Pagamento
  total_value decimal(12,2) DEFAULT 0,
  payment_terms jsonb DEFAULT '{"installments": 1, "down_payment_percentage": 0, "discount_percentage": 0, "payment_methods": ["PIX", "BOLETO", "CREDIT_CARD"]}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, plan_number)
);

-- Payment Gateway Configurations
CREATE TABLE payment_gateway_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Provider info
  provider text DEFAULT 'asaas' CHECK (provider IN ('asaas', 'stripe', 'pagarme', 'mercadopago')),
  
  -- Credentials
  api_key_sandbox text,
  api_key_production text,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  
  -- Webhook configuration
  webhook_url text,
  webhook_secret text DEFAULT gen_random_uuid()::text,
  
  -- Settings
  default_payment_methods text[] DEFAULT ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  auto_emit_nfse boolean DEFAULT false,
  
  -- PIX specific
  pix_expires_minutes integer DEFAULT 60,
  
  -- Boleto specific
  boleto_expires_days integer DEFAULT 7,
  boleto_discount_days integer DEFAULT 0,
  boleto_discount_percentage decimal(5,2) DEFAULT 0,
  
  -- Credit card specific
  max_installments integer DEFAULT 12,
  min_installment_value decimal(10,2) DEFAULT 30.00,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT uq_payment_gateway_tenant_provider UNIQUE (tenant_id, provider)
);

-- ===== SPRINT 2: NFS-e HÍBRIDO =====

-- Configurações NFS-e
CREATE TABLE nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Dados da empresa
  cnpj text NOT NULL,
  inscricao_municipal text,
  regime_tributario text DEFAULT 'simples_nacional',
  optante_simples boolean DEFAULT true,
  
  -- Configuração do serviço
  nfse_service_url text DEFAULT 'http://localhost:8001',
  
  -- Sistema híbrido
  use_mei_federal boolean DEFAULT true,
  use_abrasf_municipal boolean DEFAULT true,
  auto_select_engine boolean DEFAULT true,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Autorizadores ABRASF
CREATE TABLE nfse_autorizador_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  autorizador_name text NOT NULL UNIQUE,
  description text,
  municipios_count integer DEFAULT 0,
  coverage_percentage decimal(5,2) DEFAULT 0,
  webservice_url text NOT NULL,
  xml_namespace text NOT NULL,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Certificados A1/A3
CREATE TABLE tenant_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  certificate_type text CHECK (certificate_type IN ('A1', 'A3')) NOT NULL,
  certificate_name text NOT NULL,
  certificate_serial text NOT NULL,
  certificate_subject text NOT NULL,
  certificate_issuer text NOT NULL,
  
  valid_from date NOT NULL,
  valid_until date NOT NULL,
  
  -- Arquivo A1 criptografado
  certificate_pfx bytea,
  password_hash text,
  
  use_for_nfse boolean DEFAULT true,
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, certificate_serial)
);

-- ===== RLS POLICIES =====
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE treatment_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_gateway_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfse_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_certificates ENABLE ROW LEVEL SECURITY;

-- Policies
CREATE POLICY "tenants_policy" ON tenants FOR ALL USING (true);
CREATE POLICY "profiles_policy" ON profiles FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "patients_policy" ON patients FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "services_policy" ON services FOR ALL USING (tenant_id IS NULL OR tenant_id = tenant_id());
CREATE POLICY "chart_accounts_policy" ON chart_of_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "cost_centers_policy" ON cost_centers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "bank_accounts_policy" ON bank_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "financial_categories_policy" ON financial_categories FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "treatment_plans_policy" ON treatment_plans FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "payment_gateway_policy" ON payment_gateway_configurations FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "nfse_configurations_policy" ON nfse_configurations FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "tenant_certificates_policy" ON tenant_certificates FOR ALL USING (tenant_id = tenant_id());

SELECT 'SCHEMA RECRIADO COM SUCESSO!' as status;
