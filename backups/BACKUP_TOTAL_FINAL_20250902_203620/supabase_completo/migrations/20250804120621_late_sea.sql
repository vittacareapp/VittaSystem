/*
  # Schema Inicial VittaCare - Sistema Multi-Tenant Integrado
  
  1. Tabelas Core
    - `tenants` (Clínicas)
    - `profiles` (Profissionais)
    - `patients` (Pacientes)
    - `appointments` (Agendamentos)
    - `odontogram_entries` (Odontograma)
    
  2. Tabelas Financeiras Integradas
    - `suppliers` (Fornecedores)
    - `inventory_items` (Estoque)
    - `accounts_payable` (Contas a Pagar)
    - `accounts_receivable` (Contas a Receber)
    - `chart_of_accounts` (Plano de Contas)
    - `accounting_entries` (Lançamentos Contábeis)
    
  3. Segurança
    - Row Level Security (RLS) em todas as tabelas
    - Políticas de isolamento por tenant
    - Função auxiliar tenant_id()
*/

-- Função para extrair tenant_id do JWT
CREATE OR REPLACE FUNCTION public.tenant_id()
RETURNS uuid LANGUAGE sql STABLE AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,
    (auth.jwt() ->> 'tenant_id')::uuid
  )
$$;

-- =============================================
-- TABELAS CORE DO SISTEMA
-- =============================================

-- Tabela de Clínicas (Tenants)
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

-- Tabela de Profissionais
CREATE TABLE IF NOT EXISTS profiles (
  id uuid REFERENCES auth.users PRIMARY KEY,
  tenant_id uuid REFERENCES tenants NOT NULL,
  first_name varchar(100) NOT NULL,
  last_name varchar(100) NOT NULL,
  role text DEFAULT 'dentist',
  
  -- Dados profissionais específicos
  specialty_type text, -- 'dentist', 'assistant', 'technician'
  license_number varchar(50), -- CRO
  license_state varchar(2),
  specializations text[], -- ['ortodontia', 'implantodontia']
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

-- Tabela de Pacientes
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
  responsible_id uuid REFERENCES patients, -- Para menores
  
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabela de Agendamentos
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  patient_id uuid REFERENCES patients NOT NULL,
  dentist_id uuid REFERENCES profiles NOT NULL,
  
  title varchar(255) NOT NULL,
  description text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  
  status text DEFAULT 'scheduled',
  type text DEFAULT 'consultation',
  room varchar(50),
  price decimal(10,2),
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Tabela do Odontograma
CREATE TABLE IF NOT EXISTS odontogram_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  patient_id uuid REFERENCES patients NOT NULL,
  
  tooth_number integer CHECK (tooth_number BETWEEN 11 AND 48),
  surface varchar(20), -- 'mesial', 'distal', 'oclusal'
  condition text NOT NULL, -- 'healthy', 'caries', 'restoration'
  procedure text,
  
  date_recorded date DEFAULT CURRENT_DATE,
  dentist_id uuid REFERENCES profiles,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- TABELAS FINANCEIRAS INTEGRADAS
-- =============================================

-- Plano de Contas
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

-- Centros de Custo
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

-- Fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  chart_account_id uuid REFERENCES chart_of_accounts,
  
  name varchar(255) NOT NULL,
  company_name varchar(255),
  document varchar(14) NOT NULL, -- CPF ou CNPJ
  document_type text CHECK (document_type IN ('CPF', 'CNPJ')) NOT NULL,
  
  email varchar(255),
  phone varchar(20),
  address jsonb,
  
  payment_terms text,
  credit_limit decimal(12,2) DEFAULT 0,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Clientes (integração com pacientes)
CREATE TABLE IF NOT EXISTS customers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  chart_account_id uuid REFERENCES chart_of_accounts,
  
  name varchar(255) NOT NULL,
  document varchar(14) NOT NULL,
  document_type text CHECK (document_type IN ('CPF', 'CNPJ')) NOT NULL,
  
  email varchar(255),
  phone varchar(20),
  address jsonb,
  
  credit_limit decimal(12,2) DEFAULT 0,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Categorias Financeiras
CREATE TABLE IF NOT EXISTS financial_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  name varchar(255) NOT NULL,
  type text CHECK (type IN ('RECEITA', 'DESPESA')) NOT NULL,
  description text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Contas Bancárias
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

-- Contas a Pagar
CREATE TABLE IF NOT EXISTS accounts_payable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  supplier_id uuid REFERENCES suppliers,
  cost_center_id uuid REFERENCES cost_centers,
  financial_category_id uuid REFERENCES financial_categories,
  
  document_number varchar(50) NOT NULL,
  description text NOT NULL,
  
  total_amount decimal(12,2) NOT NULL,
  paid_amount decimal(12,2) DEFAULT 0,
  remaining_amount decimal(12,2) NOT NULL,
  
  installments_count integer DEFAULT 1,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  
  status text CHECK (status IN ('PENDENTE', 'PARCIAL', 'PAGO', 'VENCIDO', 'CANCELADO')) DEFAULT 'PENDENTE',
  
  observations text,
  tags jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Contas a Receber
CREATE TABLE IF NOT EXISTS accounts_receivable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  customer_id uuid REFERENCES customers,
  cost_center_id uuid REFERENCES cost_centers,
  financial_category_id uuid REFERENCES financial_categories,
  
  document_number varchar(50) NOT NULL,
  description text NOT NULL,
  
  total_amount decimal(12,2) NOT NULL,
  received_amount decimal(12,2) DEFAULT 0,
  remaining_amount decimal(12,2) NOT NULL,
  
  installments_count integer DEFAULT 1,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  
  status text CHECK (status IN ('PENDENTE', 'PARCIAL', 'RECEBIDO', 'VENCIDO', 'CANCELADO')) DEFAULT 'PENDENTE',
  
  observations text,
  tags jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Lançamentos Contábeis
CREATE TABLE IF NOT EXISTS accounting_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  entry_number varchar(50) NOT NULL,
  entry_date date NOT NULL,
  description text NOT NULL,
  
  total_debit decimal(12,2) NOT NULL,
  total_credit decimal(12,2) NOT NULL,
  
  entry_type text CHECK (entry_type IN ('MANUAL', 'AUTOMATICO', 'AJUSTE', 'ENCERRAMENTO')) DEFAULT 'MANUAL',
  source_type text,
  source_id uuid,
  
  status text CHECK (status IN ('RASCUNHO', 'CONFIRMADO', 'CANCELADO')) DEFAULT 'RASCUNHO',
  
  observations text,
  created_by uuid REFERENCES profiles,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, entry_number)
);

-- Partidas dos Lançamentos Contábeis
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  accounting_entry_id uuid REFERENCES accounting_entries NOT NULL,
  chart_account_id uuid REFERENCES chart_of_accounts NOT NULL,
  cost_center_id uuid REFERENCES cost_centers,
  
  debit_amount decimal(12,2) DEFAULT 0,
  credit_amount decimal(12,2) DEFAULT 0,
  description text NOT NULL,
  line_number integer NOT NULL,
  
  created_at timestamptz DEFAULT now()
);

-- Contratos
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  customer_id uuid REFERENCES customers,
  template_id uuid,
  
  contract_number varchar(50) NOT NULL,
  title varchar(255) NOT NULL,
  content text NOT NULL,
  
  total_value decimal(12,2),
  start_date date,
  end_date date,
  
  status text CHECK (status IN ('RASCUNHO', 'ENVIADO', 'ASSINADO', 'CANCELADO', 'ENCERRADO')) DEFAULT 'RASCUNHO',
  
  variables_data jsonb,
  created_by uuid REFERENCES profiles,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, contract_number)
);

-- Pedidos de Compra
CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants NOT NULL,
  supplier_id uuid REFERENCES suppliers NOT NULL,
  cost_center_id uuid REFERENCES cost_centers,
  
  order_number varchar(50) NOT NULL,
  description text,
  
  total_amount decimal(12,2) NOT NULL,
  order_date date NOT NULL,
  expected_delivery_date date,
  
  status text CHECK (status IN ('RASCUNHO', 'ENVIADO', 'APROVADO', 'RECEBIDO', 'CANCELADO')) DEFAULT 'RASCUNHO',
  
  approved_by uuid REFERENCES profiles,
  approved_at timestamptz,
  
  observations text,
  created_by uuid REFERENCES profiles,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, order_number)
);

-- =============================================
-- ROW LEVEL SECURITY (RLS)
-- =============================================

-- Habilitar RLS em todas as tabelas
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE odontogram_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;
ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customers ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts_payable ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounts_receivable ENABLE ROW LEVEL SECURITY;
ALTER TABLE accounting_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- Políticas de isolamento por tenant
CREATE POLICY "Tenant isolation" ON tenants FOR ALL USING (id = tenant_id());

CREATE POLICY "Tenant isolation" ON profiles FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON patients FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON appointments FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON odontogram_entries FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON chart_of_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON cost_centers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON suppliers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON customers FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON financial_categories FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON bank_accounts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON accounts_payable FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON accounts_receivable FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON accounting_entries FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON journal_entries FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON contracts FOR ALL USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON purchase_orders FOR ALL USING (tenant_id = tenant_id());

-- =============================================
-- ÍNDICES PARA PERFORMANCE
-- =============================================

CREATE INDEX IF NOT EXISTS idx_patients_tenant_id ON patients(tenant_id);
CREATE INDEX IF NOT EXISTS idx_patients_cpf ON patients(cpf);
CREATE INDEX IF NOT EXISTS idx_appointments_tenant_id ON appointments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_appointments_patient_id ON appointments(patient_id);
CREATE INDEX IF NOT EXISTS idx_appointments_dentist_id ON appointments(dentist_id);
CREATE INDEX IF NOT EXISTS idx_appointments_start_time ON appointments(start_time);
CREATE INDEX IF NOT EXISTS idx_odontogram_tenant_id ON odontogram_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_odontogram_patient_id ON odontogram_entries(patient_id);
CREATE INDEX IF NOT EXISTS idx_accounts_payable_tenant_id ON accounts_payable(tenant_id);
CREATE INDEX IF NOT EXISTS idx_accounts_receivable_tenant_id ON accounts_receivable(tenant_id);
CREATE INDEX IF NOT EXISTS idx_accounting_entries_tenant_id ON accounting_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_tenant_id ON journal_entries(tenant_id);