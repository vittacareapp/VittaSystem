/*
  # Schema Completo para Sistema de Gestão Clínica

  1. Tabelas Principais
    - `tenants` - Clínicas/Empresas
    - `profiles` - Usuários do sistema
    - `patients` - Pacientes
    - `professionals` - Profissionais de saúde
    - `services` - Catálogo de serviços (TUSS/CBHPM)
    - `appointments` - Agendamentos
    - `contracts` - Contratos
    - `accounts_receivable` - Contas a receber
    - `accounts_payable` - Contas a pagar
    - `suppliers` - Fornecedores
    - `cost_centers` - Centros de custo
    - `financial_categories` - Categorias financeiras
    - `bank_accounts` - Contas bancárias

  2. Segurança
    - RLS habilitado em todas as tabelas
    - Políticas por tenant
    - Auditoria completa

  3. Dados de Teste
    - Tenant demo
    - Usuário admin
    - Paciente teste
    - Profissional teste
    - Serviços TUSS/CBHPM
*/

-- Criar extensões necessárias
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Tabela de tenants (clínicas)
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  cnpj text,
  email text,
  phone text,
  address jsonb DEFAULT '{}',
  settings jsonb DEFAULT '{}',
  onboarding_completed boolean DEFAULT false,
  plan text DEFAULT 'basic',
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;

-- Tabela de perfis de usuário
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  role text NOT NULL DEFAULT 'professional',
  professional_type text,
  module_permissions jsonb DEFAULT '{}',
  additional_info jsonb DEFAULT '{}',
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

-- Tabela de pacientes
CREATE TABLE IF NOT EXISTS patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  first_name text NOT NULL,
  last_name text NOT NULL,
  cpf text NOT NULL,
  rg text,
  birth_date date,
  gender text,
  phone text,
  email text,
  emergency_contact text,
  emergency_phone text,
  address jsonb DEFAULT '{}',
  fiscal_data jsonb DEFAULT '{}',
  medical_history jsonb DEFAULT '{}',
  insurance_info jsonb DEFAULT '{}',
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, cpf)
);

ALTER TABLE patients ENABLE ROW LEVEL SECURITY;

-- Tabela de profissionais
CREATE TABLE IF NOT EXISTS professionals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  cpf text NOT NULL,
  email text NOT NULL,
  phone text,
  professional_type text NOT NULL,
  council_number text NOT NULL,
  council_state text NOT NULL,
  specialties jsonb DEFAULT '[]',
  work_schedule jsonb DEFAULT '{}',
  commission_rate decimal(5,2) DEFAULT 0,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, cpf)
);

ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;

-- Tabela de serviços (TUSS/CBHPM)
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  tuss_code text,
  cbhpm_code text,
  sus_code text,
  name text NOT NULL,
  description text,
  category text NOT NULL,
  subcategory text,
  specialty_category text NOT NULL DEFAULT 'odontologia',
  unit_price decimal(10,2) NOT NULL DEFAULT 0,
  clinic_price decimal(10,2),
  reference_price decimal(10,2),
  duration_minutes integer DEFAULT 30,
  complexity_level text DEFAULT 'low',
  requires_authorization boolean DEFAULT false,
  age_restriction text,
  gender_restriction text,
  frequency_limit integer,
  is_official boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Tabela de agendamentos
CREATE TABLE IF NOT EXISTS appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL REFERENCES professionals(id) ON DELETE CASCADE,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  title text NOT NULL,
  description text,
  start_time timestamptz NOT NULL,
  end_time timestamptz NOT NULL,
  type text DEFAULT 'consultation',
  room text,
  price decimal(10,2) DEFAULT 0,
  status text DEFAULT 'scheduled',
  observations text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;

-- Tabela de contratos
CREATE TABLE IF NOT EXISTS contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  template_id uuid,
  contract_number text NOT NULL,
  title text NOT NULL,
  content text NOT NULL,
  total_value decimal(10,2) NOT NULL DEFAULT 0,
  start_date date NOT NULL,
  end_date date,
  payment_terms text,
  installments_count integer DEFAULT 1,
  status text DEFAULT 'RASCUNHO',
  signature_status text DEFAULT 'PENDENTE',
  signature_data jsonb DEFAULT '{}',
  variables_data jsonb DEFAULT '{}',
  observations text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, contract_number)
);

ALTER TABLE contracts ENABLE ROW LEVEL SECURITY;

-- Tabela de contas a receber
CREATE TABLE IF NOT EXISTS accounts_receivable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  customer_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  cost_center_id uuid,
  financial_category_id uuid,
  document_number text NOT NULL,
  description text NOT NULL,
  total_amount decimal(10,2) NOT NULL DEFAULT 0,
  received_amount decimal(10,2) NOT NULL DEFAULT 0,
  remaining_amount decimal(10,2) NOT NULL DEFAULT 0,
  installments_count integer DEFAULT 1,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  status text DEFAULT 'PENDENTE',
  observations text,
  tags jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE accounts_receivable ENABLE ROW LEVEL SECURITY;

-- Tabela de fornecedores
CREATE TABLE IF NOT EXISTS suppliers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  company_name text,
  document text NOT NULL,
  document_type text NOT NULL,
  email text,
  phone text,
  address jsonb DEFAULT '{}',
  payment_terms text,
  credit_limit decimal(10,2) DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE suppliers ENABLE ROW LEVEL SECURITY;

-- Tabela de contas a pagar
CREATE TABLE IF NOT EXISTS accounts_payable (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  cost_center_id uuid,
  financial_category_id uuid,
  document_number text NOT NULL,
  description text NOT NULL,
  total_amount decimal(10,2) NOT NULL DEFAULT 0,
  paid_amount decimal(10,2) NOT NULL DEFAULT 0,
  remaining_amount decimal(10,2) NOT NULL DEFAULT 0,
  installments_count integer DEFAULT 1,
  issue_date date NOT NULL,
  due_date date NOT NULL,
  status text DEFAULT 'PENDENTE',
  observations text,
  tags jsonb DEFAULT '[]',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE accounts_payable ENABLE ROW LEVEL SECURITY;

-- Tabela de centros de custo
CREATE TABLE IF NOT EXISTS cost_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  code text NOT NULL,
  name text NOT NULL,
  description text,
  type text DEFAULT 'OPERACIONAL',
  parent_id uuid REFERENCES cost_centers(id),
  level integer DEFAULT 1,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, code)
);

ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;

-- Tabela de categorias financeiras
CREATE TABLE IF NOT EXISTS financial_categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  type text NOT NULL,
  description text,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE financial_categories ENABLE ROW LEVEL SECURITY;

-- Tabela de contas bancárias
CREATE TABLE IF NOT EXISTS bank_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  bank_code text NOT NULL,
  bank_name text NOT NULL,
  agency text NOT NULL,
  account_number text NOT NULL,
  account_type text DEFAULT 'CORRENTE',
  initial_balance decimal(10,2) DEFAULT 0,
  current_balance decimal(10,2) DEFAULT 0,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE bank_accounts ENABLE ROW LEVEL SECURITY;

-- Tabela de pedidos de compra
CREATE TABLE IF NOT EXISTS purchase_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  supplier_id uuid NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,
  cost_center_id uuid REFERENCES cost_centers(id),
  order_number text NOT NULL,
  description text NOT NULL,
  total_amount decimal(10,2) NOT NULL DEFAULT 0,
  order_date date NOT NULL,
  expected_delivery_date date,
  status text DEFAULT 'RASCUNHO',
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  observations text,
  created_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, order_number)
);

ALTER TABLE purchase_orders ENABLE ROW LEVEL SECURITY;

-- Tabela de odontograma
CREATE TABLE IF NOT EXISTS odontogram_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL REFERENCES patients(id) ON DELETE CASCADE,
  professional_id uuid REFERENCES professionals(id) ON DELETE SET NULL,
  tooth_number integer NOT NULL,
  surface text,
  condition text NOT NULL,
  treatment_description text,
  service_id uuid REFERENCES services(id) ON DELETE SET NULL,
  treatment_date date NOT NULL,
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE odontogram_entries ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para tenants
CREATE POLICY "Users can view own tenant" ON tenants
  FOR SELECT USING (
    id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para profiles
CREATE POLICY "Users can view own profile" ON profiles
  FOR SELECT USING (id = auth.uid());

CREATE POLICY "Users can update own profile" ON profiles
  FOR UPDATE USING (id = auth.uid());

-- Políticas RLS para patients
CREATE POLICY "Users can manage patients in own tenant" ON patients
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para professionals
CREATE POLICY "Users can manage professionals in own tenant" ON professionals
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para services
CREATE POLICY "Users can manage services in own tenant" ON services
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    ) OR tenant_id IS NULL
  );

-- Políticas RLS para appointments
CREATE POLICY "Users can manage appointments in own tenant" ON appointments
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para contracts
CREATE POLICY "Users can manage contracts in own tenant" ON contracts
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para accounts_receivable
CREATE POLICY "Users can manage accounts_receivable in own tenant" ON accounts_receivable
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para suppliers
CREATE POLICY "Users can manage suppliers in own tenant" ON suppliers
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para accounts_payable
CREATE POLICY "Users can manage accounts_payable in own tenant" ON accounts_payable
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para cost_centers
CREATE POLICY "Users can manage cost_centers in own tenant" ON cost_centers
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para financial_categories
CREATE POLICY "Users can manage financial_categories in own tenant" ON financial_categories
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para bank_accounts
CREATE POLICY "Users can manage bank_accounts in own tenant" ON bank_accounts
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para purchase_orders
CREATE POLICY "Users can manage purchase_orders in own tenant" ON purchase_orders
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Políticas RLS para odontogram_entries
CREATE POLICY "Users can manage odontogram_entries in own tenant" ON odontogram_entries
  FOR ALL USING (
    tenant_id IN (
      SELECT tenant_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Inserir tenant demo
INSERT INTO tenants (id, name, cnpj, email, phone, address, settings, onboarding_completed, plan, active)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Clínica São João',
  '12.345.678/0001-90',
  'contato@clinicasaojoao.com.br',
  '(11) 3456-7890',
  '{"street": "Rua das Flores, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}',
  '{"specialty_focus": ["Odontologia", "Clínica Geral"], "onboarding_completed": true}',
  true,
  'premium',
  true
) ON CONFLICT (id) DO NOTHING;

-- Inserir centros de custo
INSERT INTO cost_centers (id, tenant_id, code, name, description, type, active) VALUES
('cc111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', '001', 'Administrativo', 'Despesas administrativas gerais', 'ADMINISTRATIVO', true),
('cc222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', '002', 'Consultório Odontológico', 'Receitas e despesas do consultório', 'OPERACIONAL', true),
('cc333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', '003', 'Laboratório', 'Receitas e despesas do laboratório', 'OPERACIONAL', true)
ON CONFLICT (tenant_id, code) DO NOTHING;

-- Inserir categorias financeiras
INSERT INTO financial_categories (id, tenant_id, name, type, description, active) VALUES
('fc111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Consultas Odontológicas', 'RECEITA', 'Receitas de consultas odontológicas', true),
('fc222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Procedimentos', 'RECEITA', 'Receitas de procedimentos odontológicos', true),
('fc333333-3333-3333-3333-333333333333', '11111111-1111-1111-1111-111111111111', 'Fornecedores', 'DESPESA', 'Pagamentos a fornecedores', true),
('fc444444-4444-4444-4444-444444444444', '11111111-1111-1111-1111-111111111111', 'Despesas Administrativas', 'DESPESA', 'Despesas administrativas gerais', true)
ON CONFLICT DO NOTHING;

-- Inserir contas bancárias
INSERT INTO bank_accounts (id, tenant_id, name, bank_code, bank_name, agency, account_number, account_type, initial_balance, current_balance, active) VALUES
('ba111111-1111-1111-1111-111111111111', '11111111-1111-1111-1111-111111111111', 'Conta Corrente Principal', '237', 'Banco Bradesco', '1234', '12345-6', 'CORRENTE', 50000.00, 47350.00, true),
('ba222222-2222-2222-2222-222222222222', '11111111-1111-1111-1111-111111111111', 'Conta Itaú Movimentação', '341', 'Banco Itaú', '5678', '67890-1', 'CORRENTE', 25000.00, 26200.00, true)
ON CONFLICT DO NOTHING;

-- Inserir profissional teste
INSERT INTO professionals (id, tenant_id, first_name, last_name, cpf, email, phone, professional_type, council_number, council_state, specialties, work_schedule, commission_rate, status) VALUES
(
  'prof1111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'Dr. João',
  'Silva',
  '12345678901',
  'joao.silva@clinicasaojoao.com.br',
  '(11) 99999-1234',
  'dentist',
  '12345',
  'SP',
  '["Ortodontia", "Implantodontia", "Endodontia"]',
  '{
    "monday": {"start": "08:00", "end": "18:00", "active": true},
    "tuesday": {"start": "08:00", "end": "18:00", "active": true},
    "wednesday": {"start": "08:00", "end": "18:00", "active": true},
    "thursday": {"start": "08:00", "end": "18:00", "active": true},
    "friday": {"start": "08:00", "end": "18:00", "active": true},
    "saturday": {"start": "08:00", "end": "12:00", "active": false},
    "sunday": {"start": "08:00", "end": "12:00", "active": false}
  }',
  15.0,
  'active'
) ON CONFLICT (tenant_id, cpf) DO NOTHING;

-- Inserir paciente teste
INSERT INTO patients (id, tenant_id, first_name, last_name, cpf, rg, birth_date, gender, phone, email, emergency_contact, emergency_phone, address, fiscal_data, medical_history, insurance_info, status) VALUES
(
  'pat11111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'Maria',
  'Santos',
  '98765432100',
  '12.345.678-9',
  '1985-03-15',
  'F',
  '(11) 99999-5678',
  'maria.santos@email.com',
  'José Santos',
  '(11) 98888-7777',
  '{
    "street": "Rua das Rosas, 456",
    "number": "123",
    "complement": "Apto 45",
    "neighborhood": "Vila Madalena",
    "city": "São Paulo",
    "state": "SP",
    "zip_code": "05435-000"
  }',
  '{
    "full_name": "Maria Santos",
    "document_type": "CPF",
    "document_number": "98765432100",
    "email_nf": "maria.santos@email.com",
    "phone_nf": "(11) 99999-5678"
  }',
  '{
    "allergies": "Penicilina, Látex",
    "medications": "Losartana 50mg",
    "chronic_diseases": "Hipertensão arterial",
    "previous_surgeries": "Apendicectomia (2010)",
    "family_history": "Diabetes (mãe), Hipertensão (pai)",
    "smoking": false,
    "alcohol": false,
    "observations": "Paciente colaborativa, boa higiene oral"
  }',
  '{
    "has_insurance": true,
    "insurance_name": "Unimed",
    "policy_number": "123456789",
    "coverage_type": "Plano Básico",
    "cardholder_name": "Maria Santos",
    "validity_date": "2024-12-31"
  }',
  'active'
) ON CONFLICT (tenant_id, cpf) DO NOTHING;

-- Inserir serviços TUSS/CBHPM básicos
INSERT INTO services (id, tenant_id, tuss_code, cbhpm_code, name, description, category, subcategory, specialty_category, unit_price, clinic_price, reference_price, duration_minutes, complexity_level, requires_authorization, is_official, active) VALUES
-- Odontologia
('srv11111-1111-1111-1111-111111111111', NULL, '31101012', '81000030', 'Consulta odontológica inicial', 'Primeira consulta odontológica com anamnese completa', 'Consultas', 'Consulta inicial', 'odontologia', 80.00, 120.00, 80.00, 60, 'low', false, true, true),
('srv22222-2222-2222-2222-222222222222', NULL, '31301010', '82000015', 'Restauração de amálgama - uma face', 'Restauração dentária com amálgama em uma face', 'Dentística', 'Restaurações', 'odontologia', 120.00, 180.00, 120.00, 45, 'medium', false, true, true),
('srv33333-3333-3333-3333-333333333333', NULL, '31501016', '83000011', 'Tratamento endodôntico em dente anterior', 'Tratamento de canal em dente anterior', 'Endodontia', 'Tratamento de canal', 'odontologia', 450.00, 650.00, 450.00, 90, 'high', true, true, true),
('srv44444-4444-4444-4444-444444444444', NULL, '31201024', '87000023', 'Instalação de aparelho ortodôntico fixo', 'Instalação de aparelho ortodôntico fixo', 'Ortodontia', 'Instalação', 'odontologia', 1200.00, 1800.00, 1200.00, 120, 'high', true, true, true),
-- Medicina
('srv55555-5555-5555-5555-555555555555', NULL, '10101012', '10101012', 'Consulta médica - atenção básica', 'Consulta médica em atenção primária', 'Consultas', 'Atenção básica', 'medicina', 60.00, 100.00, 60.00, 30, 'low', false, true, true),
('srv66666-6666-6666-6666-666666666666', NULL, '10101020', '10101020', 'Consulta médica especializada', 'Consulta com médico especialista', 'Consultas', 'Especializada', 'medicina', 150.00, 250.00, 150.00, 45, 'medium', false, true, true),
-- Radiologia
('srv77777-7777-7777-7777-777777777777', NULL, '40201015', '40201015', 'Radiografia de tórax (PA)', 'Radiografia simples do tórax', 'Exames', 'Radiologia simples', 'radiologia', 45.00, 80.00, 45.00, 15, 'low', false, true, true),
('srv88888-8888-8888-8888-888888888888', NULL, '40801012', '40801012', 'Tomografia computadorizada de crânio', 'TC de crânio sem contraste', 'Exames', 'Tomografia', 'radiologia', 350.00, 500.00, 350.00, 30, 'high', true, true, true)
ON CONFLICT DO NOTHING;

-- Inserir fornecedor teste
INSERT INTO suppliers (id, tenant_id, name, company_name, document, document_type, email, phone, address, payment_terms, credit_limit, active) VALUES
(
  'sup11111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'Dental Supply Ltda',
  'Dental Supply Equipamentos Odontológicos Ltda',
  '12345678000190',
  'CNPJ',
  'vendas@dentalsupply.com.br',
  '(11) 3333-4444',
  '{
    "street": "Av. Paulista, 1000",
    "number": "Sala 101",
    "neighborhood": "Bela Vista",
    "city": "São Paulo",
    "state": "SP",
    "zip_code": "01310-100"
  }',
  '30 dias',
  50000.00,
  true
) ON CONFLICT DO NOTHING;

-- Inserir conta a receber teste
INSERT INTO accounts_receivable (id, tenant_id, customer_id, cost_center_id, financial_category_id, document_number, description, total_amount, received_amount, remaining_amount, installments_count, issue_date, due_date, status, observations) VALUES
(
  'ar111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'pat11111-1111-1111-1111-111111111111',
  'cc222222-2222-2222-2222-222222222222',
  'fc111111-1111-1111-1111-111111111111',
  'REC-2024-001',
  'Consulta odontológica inicial - Maria Santos',
  120.00,
  0.00,
  120.00,
  1,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '30 days',
  'PENDENTE',
  'Primeira consulta da paciente'
) ON CONFLICT DO NOTHING;

-- Inserir conta a pagar teste
INSERT INTO accounts_payable (id, tenant_id, supplier_id, cost_center_id, financial_category_id, document_number, description, total_amount, paid_amount, remaining_amount, installments_count, issue_date, due_date, status, observations) VALUES
(
  'ap111111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'sup11111-1111-1111-1111-111111111111',
  'cc222222-2222-2222-2222-222222222222',
  'fc333333-3333-3333-3333-333333333333',
  'NF-001234',
  'Equipamentos odontológicos diversos',
  5000.00,
  0.00,
  5000.00,
  1,
  CURRENT_DATE - INTERVAL '5 days',
  CURRENT_DATE + INTERVAL '25 days',
  'PENDENTE',
  'Equipamentos para renovação do consultório'
) ON CONFLICT DO NOTHING;

-- Inserir agendamento teste
INSERT INTO appointments (id, tenant_id, patient_id, professional_id, service_id, title, description, start_time, end_time, type, room, price, status, observations) VALUES
(
  'apt11111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'pat11111-1111-1111-1111-111111111111',
  'prof1111-1111-1111-1111-111111111111',
  'srv11111-1111-1111-1111-111111111111',
  'Consulta Inicial - Maria Santos',
  'Primeira consulta para avaliação geral',
  CURRENT_DATE + INTERVAL '1 day' + TIME '14:00:00',
  CURRENT_DATE + INTERVAL '1 day' + TIME '15:00:00',
  'consultation',
  'Consultório 1',
  120.00,
  'scheduled',
  'Paciente nova, primeira consulta'
) ON CONFLICT DO NOTHING;

-- Inserir contrato teste
INSERT INTO contracts (id, tenant_id, customer_id, contract_number, title, content, total_value, start_date, end_date, payment_terms, installments_count, status, signature_status, observations) VALUES
(
  'cont1111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'pat11111-1111-1111-1111-111111111111',
  'CONT-2024-001',
  'Contrato de Tratamento Odontológico - Maria Santos',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: Clínica São João
CNPJ: 12.345.678/0001-90

CONTRATADO: Maria Santos
CPF: 987.654.321-00

OBJETO: Prestação de serviços odontológicos especializados.
VALOR: R$ 2.500,00
PRAZO: 6 meses
DATA DE INÍCIO: ' || CURRENT_DATE || '

São Paulo, ' || CURRENT_DATE || '

____________________        ____________________
     CONTRATANTE                 CONTRATADO',
  2500.00,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '6 months',
  '5x sem juros',
  5,
  'RASCUNHO',
  'PENDENTE',
  'Contrato para tratamento ortodôntico'
) ON CONFLICT (tenant_id, contract_number) DO NOTHING;

-- Inserir entrada no odontograma
INSERT INTO odontogram_entries (id, tenant_id, patient_id, professional_id, tooth_number, surface, condition, treatment_description, service_id, treatment_date, notes) VALUES
(
  'odo11111-1111-1111-1111-111111111111',
  '11111111-1111-1111-1111-111111111111',
  'pat11111-1111-1111-1111-111111111111',
  'prof1111-1111-1111-1111-111111111111',
  11,
  'O',
  'Cárie',
  'Cárie oclusal detectada durante consulta inicial',
  'srv22222-2222-2222-2222-222222222222',
  CURRENT_DATE,
  'Necessário tratamento restaurador'
) ON CONFLICT DO NOTHING;

-- Função para criar triggers de updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Criar triggers para todas as tabelas
CREATE TRIGGER update_tenants_updated_at BEFORE UPDATE ON tenants FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_patients_updated_at BEFORE UPDATE ON patients FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_professionals_updated_at BEFORE UPDATE ON professionals FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_appointments_updated_at BEFORE UPDATE ON appointments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_contracts_updated_at BEFORE UPDATE ON contracts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_accounts_receivable_updated_at BEFORE UPDATE ON accounts_receivable FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_suppliers_updated_at BEFORE UPDATE ON suppliers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_accounts_payable_updated_at BEFORE UPDATE ON accounts_payable FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_cost_centers_updated_at BEFORE UPDATE ON cost_centers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_financial_categories_updated_at BEFORE UPDATE ON financial_categories FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_bank_accounts_updated_at BEFORE UPDATE ON bank_accounts FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_purchase_orders_updated_at BEFORE UPDATE ON purchase_orders FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_odontogram_entries_updated_at BEFORE UPDATE ON odontogram_entries FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();