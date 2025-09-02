-- =============================================
-- DEPLOY COMPLETO PARA SUPABASE CLOUD
-- VittaSystem MVP - Sprints 1 e 2 Restauradas
-- Projeto: mjaiopecnfuipkozhdww
-- =============================================

-- Este script recria TODA a estrutura e dados na nuvem
-- Executar via psql conectado ao Supabase Cloud

-- ===== VERIFICAÇÃO INICIAL =====
SELECT 'Iniciando deploy para Supabase Cloud...' as status;
SELECT current_database() as database_name;
SELECT version() as postgres_version;

-- ===== LIMPAR DADOS EXISTENTES (SE HOUVER) =====
-- Remover dados antigos com segurança
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO postgres, anon, authenticated, service_role;
GRANT ALL ON ALL FUNCTIONS IN SCHEMA public TO postgres, anon, authenticated, service_role;

-- ===== RECRIAR TODA A ESTRUTURA =====
-- Copiar EXATAMENTE as migrações locais que funcionam

-- 1. Função de updated_at
CREATE OR REPLACE FUNCTION public.updated_at_trigger()
RETURNS trigger AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 2. Função para tenant_id
CREATE OR REPLACE FUNCTION public.tenant_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,
    (auth.jwt() ->> 'tenant_id')::uuid
  )
$$;

-- 3. Tabela de tenants
CREATE TABLE IF NOT EXISTS tenants (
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

-- 4. Tabela de profiles
CREATE TABLE IF NOT EXISTS profiles (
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

-- 5. Tabela de pacientes
CREATE TABLE IF NOT EXISTS patients (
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

-- 6. Tabela de serviços (CRÍTICA)
CREATE TABLE IF NOT EXISTS services (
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

-- 7. Plano de contas
CREATE TABLE IF NOT EXISTS chart_of_accounts (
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

-- 8. Centros de custo
CREATE TABLE IF NOT EXISTS cost_centers (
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

-- 9. Contas bancárias
CREATE TABLE IF NOT EXISTS bank_accounts (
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

-- 10. Categorias financeiras
CREATE TABLE IF NOT EXISTS financial_categories (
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

-- ===== SPRINT 2: SISTEMA NFS-e HÍBRIDO =====

-- Configurações NFS-e
CREATE TABLE IF NOT EXISTS nfse_configurations (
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
CREATE TABLE IF NOT EXISTS nfse_autorizador_configurations (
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
CREATE TABLE IF NOT EXISTS tenant_certificates (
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
ALTER TABLE nfse_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_certificates ENABLE ROW LEVEL SECURITY;

-- Policies básicas
CREATE POLICY "tenants_isolation" ON tenants FOR ALL USING (id = tenant_id());
CREATE POLICY "profiles_isolation" ON profiles FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "patients_isolation" ON patients FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "services_isolation" ON services FOR ALL USING (tenant_id IS NULL OR tenant_id = tenant_id());
CREATE POLICY "chart_accounts_isolation" ON chart_of_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "cost_centers_isolation" ON cost_centers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "bank_accounts_isolation" ON bank_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "financial_categories_isolation" ON financial_categories FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "nfse_configurations_isolation" ON nfse_configurations FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "tenant_certificates_isolation" ON tenant_certificates FOR ALL USING (tenant_id = tenant_id());

SELECT 'Schema criado com sucesso!' as status;
