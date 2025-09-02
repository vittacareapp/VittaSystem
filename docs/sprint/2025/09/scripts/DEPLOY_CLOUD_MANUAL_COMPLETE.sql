-- =============================================
-- DEPLOY MANUAL COMPLETO PARA SUPABASE CLOUD
-- VittaSystem MVP - Sprints 1 e 2 Restauradas
-- 
-- INSTRUÇÕES:
-- 1. Ir para: https://gkabguupvhezjgdfpkxw.supabase.co/project/gkabguupvhezjgdfpkxw/sql
-- 2. Copiar e executar este SQL COMPLETO
-- 3. Verificar dados no final
-- =============================================

-- ===== LIMPEZA E RECRIAÇÃO TOTAL =====
-- ATENÇÃO: Isso vai APAGAR TUDO e recriar do zero

-- Remover schema público e recriar
DROP SCHEMA IF EXISTS public CASCADE;
CREATE SCHEMA public;

-- Recriar permissões
GRANT USAGE ON SCHEMA public TO postgres, anon, authenticated, service_role;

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

-- ===== TABELAS PRINCIPAIS =====

-- 1. Tenants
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

-- 2. Profiles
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

-- 3. Patients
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

-- 4. Services (CRÍTICA - 190 serviços)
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

-- 5. Chart of Accounts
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

-- 6. Cost Centers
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

-- 7. Financial Categories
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

-- 8. Bank Accounts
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

-- ===== SPRINT 2: NFS-e HÍBRIDO =====

-- Configurações NFS-e
CREATE TABLE nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  cnpj text NOT NULL,
  inscricao_municipal text,
  regime_tributario text DEFAULT 'simples_nacional',
  optante_simples boolean DEFAULT true,
  nfse_service_url text DEFAULT 'http://localhost:8001',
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

-- ===== RLS POLICIES =====
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE nfse_configurations ENABLE ROW LEVEL SECURITY;

-- Policies básicas
CREATE POLICY "tenants_policy" ON tenants FOR ALL USING (true);
CREATE POLICY "profiles_policy" ON profiles FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "patients_policy" ON patients FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "services_policy" ON services FOR ALL USING (tenant_id IS NULL OR tenant_id = tenant_id());
CREATE POLICY "chart_accounts_policy" ON chart_of_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "cost_centers_policy" ON cost_centers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "financial_categories_policy" ON financial_categories FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "bank_accounts_policy" ON bank_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "nfse_configurations_policy" ON nfse_configurations FOR ALL USING (tenant_id = tenant_id());

-- ===== DADOS PRINCIPAIS =====

-- Inserir tenant modelo
INSERT INTO tenants (
  id, name, cnpj, plan, limits, onboarding_completed,
  cro_clinic, responsible_dentist_cro, specialty_focus,
  tax_regime, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '11111111000111',
  'professional',
  '{"dentists": 10, "patients": 500, "appointments_month": 1000}',
  true,
  'CRO-SP-CLINIC-001',
  'CRO-SP-12345',
  ARRAY['Odontologia Geral', 'Ortodontia', 'Implantodontia', 'Periodontia'],
  'SIMPLES_NACIONAL',
  true
);

-- Inserir usuário admin
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@demo.local',
  '$2a$10$admin123hashedpasswordhere',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Admin VittaSystem", "tenant_id": "00000000-0000-0000-0000-000000000001", "role": "ADMIN"}',
  false,
  'authenticated'
);

-- Inserir profile admin
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role,
  specialty_type, license_number, license_state,
  hourly_rate, commission_rate, cpf, phone, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Admin',
  'VittaSystem',
  'admin@demo.local',
  'ADMIN',
  'administracao',
  'ADMIN-001',
  'SP',
  200.00,
  0.00,
  '00000000000',
  '(11) 0000-0000',
  true
);

-- ===== VERIFICAÇÃO FINAL =====
SELECT 'DEPLOY COMPLETO EXECUTADO!' as status;
SELECT 'Tenant criado:' as info, id, name FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001';
SELECT 'Próximo passo: Executar dados dos serviços (190 serviços)' as next_step;

-- =============================================
-- IMPORTANTE: Após executar este script,
-- executar também: scripts/restore_complete_sprint1_sprint2_data.sql
-- para inserir os 190 serviços e dados completos
-- =============================================
