-- =====================================================
-- TENANT ADMIN DEFAULT - DADOS MODELO CORRIGIDOS LGPD
-- Data: 09/01/2025
-- Usuário: admin@tenantdemo.local
-- Tenant: Admin Tenant Default (ID: 1)
-- IMPORTANTE: Nomenclatura genérica para evitar problemas LGPD
-- =====================================================

-- ===== TENANT ADMIN DEFAULT =====
INSERT INTO tenants (
  id,
  name,
  cnpj,
  plan,
  limits,
  onboarding_completed,
  cro_clinic,
  responsible_dentist_cro,
  specialty_focus,
  operating_hours,
  address,
  phone,
  email,
  website,
  ie,
  cnae,
  tax_regime,
  active,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'Admin Tenant Default',
  '00000000000100',
  'enterprise',
  '{"dentists": 50, "patients": 5000, "appointments_month": 10000}',
  true,
  'CRO-SP-ADMIN-001',
  'CRO-SP-00001',
  ARRAY['Administração', 'Gestão', 'Configuração'],
  '{
    "monday": {"start": "00:00", "end": "23:59", "active": true},
    "tuesday": {"start": "00:00", "end": "23:59", "active": true},
    "wednesday": {"start": "00:00", "end": "23:59", "active": true},
    "thursday": {"start": "00:00", "end": "23:59", "active": true},
    "friday": {"start": "00:00", "end": "23:59", "active": true},
    "saturday": {"start": "00:00", "end": "23:59", "active": true},
    "sunday": {"start": "00:00", "end": "23:59", "active": true}
  }',
  '{
    "street": "Rua Admin Default, 1",
    "neighborhood": "Centro Administrativo",
    "city": "São Paulo",
    "state": "SP",
    "zip": "00000-001",
    "complement": "Sede Principal"
  }',
  '(11) 0000-0001',
  'admin@tenantdemo.local',
  'www.tenantdemo.local',
  '000000000001',
  '0000000',
  'SIMPLES_NACIONAL',
  true,
  now(),
  now()
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  email = EXCLUDED.email,
  updated_at = now();

-- ===== USUÁRIO ADMIN@TENANTDEMO.LOCAL =====
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = '00000000-0000-0000-0000-000000000001') THEN
    INSERT INTO auth.users (
      id, 
      email, 
      encrypted_password,
      email_confirmed_at,
      raw_user_meta_data, 
      created_at, 
      updated_at,
      confirmation_token
    )
    VALUES (
      '00000000-0000-0000-0000-000000000001', 
      'admin@tenantdemo.local', 
      '$2a$10$UwIgXr5c9zGsRr5Fp3wByOEEjxgH5GhFnwQSXGfqNw6.lHFzOkYii', -- senha: admin123
      now(),
      '{"tenant_id":"00000000-0000-0000-0000-000000000001","role":"admin"}', 
      now(), 
      now(),
      ''
    );
  END IF;
END $$;

-- Criar usuário na tabela users
INSERT INTO users (id, email, created_at, updated_at)
VALUES ('00000000-0000-0000-0000-000000000001', 'admin@tenantdemo.local', now(), now())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();

-- ===== PERFIL ADMIN PRINCIPAL =====
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Admin',
  'Tenant Default',
  'admin',
  'admin',
  'ADMIN-00001',
  'SP',
  ARRAY['Administração', 'Gestão', 'Configuração'],
  '{"monday": {"start": "00:00", "end": "23:59", "active": true}, "tuesday": {"start": "00:00", "end": "23:59", "active": true}, "wednesday": {"start": "00:00", "end": "23:59", "active": true}, "thursday": {"start": "00:00", "end": "23:59", "active": true}, "friday": {"start": "00:00", "end": "23:59", "active": true}, "saturday": {"start": "00:00", "end": "23:59", "active": true}, "sunday": {"start": "00:00", "end": "23:59", "active": true}}',
  0.00, 0.0, '00000000001', '(11) 0000-0001', 'admin@tenantdemo.local', 'admin',
  '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes", "invoices"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs", "permissions"]}',
  'active', true
) ON CONFLICT (id) DO UPDATE SET tenant_id = EXCLUDED.tenant_id, email = EXCLUDED.email, updated_at = now();

-- ===== PROFISSIONAIS MODELO (NOMENCLATURA CORRETA) =====
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES 
('11111111-1111-1111-1111-111111110001', '00000000-0000-0000-0000-000000000001', 'Dr. Profissional', '1A Dentista Odonto', 'professional', 'dentist', 'CRO-SP-00001', 'SP', ARRAY['Odontologia Geral'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 150.00, 25.00, '11111111111', '(11) 1111-1111', 'profissional1a.dentista@tenantdemo.local', 'dentist', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true),

('22222222-2222-2222-2222-222222220002', '00000000-0000-0000-0000-000000000001', 'Dra. Profissional', '1B Dentista Odonto', 'professional', 'dentist', 'CRO-SP-00002', 'SP', ARRAY['Ortodontia'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 180.00, 30.00, '22222222222', '(11) 2222-2222', 'profissional1b.dentista@tenantdemo.local', 'dentist', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true),

('33333333-3333-3333-3333-333333330003', '00000000-0000-0000-0000-000000000001', 'Dr. Profissional', '1A Médico Medicina', 'professional', 'doctor', 'CRM-SP-00001', 'SP', ARRAY['Clínica Médica'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 200.00, 20.00, '33333333333', '(11) 3333-3333', 'profissional1a.medico@tenantdemo.local', 'doctor', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true),

('44444444-4444-4444-4444-444444440004', '00000000-0000-0000-0000-000000000001', 'Dra. Profissional', '1B Médica Medicina', 'professional', 'doctor', 'CRM-SP-00002', 'SP', ARRAY['Pediatria'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 250.00, 15.00, '44444444444', '(11) 4444-4444', 'profissional1b.medica@tenantdemo.local', 'doctor', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true),

('55555555-5555-5555-5555-555555550005', '00000000-0000-0000-0000-000000000001', 'Dr. Profissional', '1A Radiologista Radio', 'professional', 'radiologist', 'CRM-SP-00003', 'SP', ARRAY['Radiologia'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 300.00, 15.00, '55555555555', '(11) 5555-5555', 'profissional1a.radio@tenantdemo.local', 'radiologist', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true),

('66666666-6666-6666-6666-666666660006', '00000000-0000-0000-0000-000000000001', 'Dra. Profissional', '1B Radiologista Radio', 'professional', 'radiologist', 'CRM-SP-00004', 'SP', ARRAY['Radiologia'], '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}}', 280.00, 10.00, '66666666666', '(11) 6666-6666', 'profissional1b.radio@tenantdemo.local', 'radiologist', '{"clinical": ["patients", "appointments"], "financial": [], "management": []}', 'active', true)
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();

-- ===== PACIENTES MODELO (NOMENCLATURA CORRETA) =====
INSERT INTO patients (
  id, tenant_id, first_name, last_name, cpf, rg, birth_date, gender, phone, email, address, 
  emergency_contact, medical_history, status, created_at
) VALUES 
('10000000-1000-1000-1000-100000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', '1A Odontologia', '11111111111', '111111111', '1985-03-15', 'M', '(11) 91111-1111', 'paciente1a.odontologia@tenantdemo.local', '{"street": "Rua Demo 1A, 123", "city": "São Paulo", "state": "SP", "zipcode": "01001-000"}', '{"name": "Contato 1A", "relationship": "Familiar", "phone": "(11) 81111-1111"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('20000000-2000-2000-2000-200000000002', '00000000-0000-0000-0000-000000000001', 'Paciente', '1B Odontologia', '22222222222', '222222222', '1990-07-22', 'F', '(11) 92222-2222', 'paciente1b.odontologia@tenantdemo.local', '{"street": "Rua Demo 1B, 456", "city": "São Paulo", "state": "SP", "zipcode": "01002-000"}', '{"name": "Contato 1B", "relationship": "Familiar", "phone": "(11) 82222-2222"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('30000000-3000-3000-3000-300000000003', '00000000-0000-0000-0000-000000000001', 'Paciente', '2A Odontologia', '33333333333', '333333333', '1982-11-08', 'M', '(11) 93333-3333', 'paciente2a.odontologia@tenantdemo.local', '{"street": "Rua Demo 2A, 789", "city": "São Paulo", "state": "SP", "zipcode": "01003-000"}', '{"name": "Contato 2A", "relationship": "Familiar", "phone": "(11) 83333-3333"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('40000000-4000-4000-4000-400000000004', '00000000-0000-0000-0000-000000000001', 'Paciente', '2B Odontologia', '44444444444', '444444444', '1988-01-12', 'F', '(11) 94444-4444', 'paciente2b.odontologia@tenantdemo.local', '{"street": "Rua Demo 2B, 321", "city": "São Paulo", "state": "SP", "zipcode": "01004-000"}', '{"name": "Contato 2B", "relationship": "Familiar", "phone": "(11) 84444-4444"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('50000000-5000-5000-5000-500000000005', '00000000-0000-0000-0000-000000000001', 'Paciente', '1A Medicina', '55555555555', '555555555', '1993-05-30', 'M', '(11) 95555-5555', 'paciente1a.medicina@tenantdemo.local', '{"street": "Rua Demo 1A Med, 654", "city": "São Paulo", "state": "SP", "zipcode": "02001-000"}', '{"name": "Contato 1A Med", "relationship": "Familiar", "phone": "(11) 85555-5555"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('60000000-6000-6000-6000-600000000006', '00000000-0000-0000-0000-000000000001', 'Paciente', '1B Medicina', '66666666666', '666666666', '1987-09-14', 'F', '(11) 96666-6666', 'paciente1b.medicina@tenantdemo.local', '{"street": "Rua Demo 1B Med, 987", "city": "São Paulo", "state": "SP", "zipcode": "02002-000"}', '{"name": "Contato 1B Med", "relationship": "Familiar", "phone": "(11) 86666-6666"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('70000000-7000-7000-7000-700000000007', '00000000-0000-0000-0000-000000000001', 'Paciente', '1A Radiologia', '77777777777', '777777777', '1980-04-25', 'M', '(11) 97777-7777', 'paciente1a.radiologia@tenantdemo.local', '{"street": "Rua Demo 1A Radio, 147", "city": "São Paulo", "state": "SP", "zipcode": "03001-000"}', '{"name": "Contato 1A Radio", "relationship": "Familiar", "phone": "(11) 87777-7777"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW()),

('80000000-8000-8000-8000-800000000008', '00000000-0000-0000-0000-000000000001', 'Paciente', '1B Radiologia', '88888888888', '888888888', '1989-10-28', 'F', '(11) 98888-8888', 'paciente1b.radiologia@tenantdemo.local', '{"street": "Rua Demo 1B Radio, 258", "city": "São Paulo", "state": "SP", "zipcode": "03002-000"}', '{"name": "Contato 1B Radio", "relationship": "Familiar", "phone": "(11) 88888-8888"}', '{"allergies": [], "medications": [], "conditions": []}', 'active', NOW())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();

-- ===== FORNECEDORES MODELO (NOMENCLATURA CORRETA) =====
INSERT INTO suppliers (
  id, tenant_id, name, company_name, document, document_type, email, phone, address,
  payment_terms, credit_limit, active, created_at
) VALUES 
('f1111111-1111-1111-1111-111111111111', '00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Odontologia', 'Fornecedor 1A Materiais Odonto Ltda', '11111111000111', 'CNPJ', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Fornecedor 1A, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', '30 dias', 50000.00, true, NOW()),

('f2222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000001', 'Fornecedor 2A Odontologia', 'Fornecedor 2A Equipamentos Odonto Ltda', '22222222000222', 'CNPJ', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Fornecedor 2A, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', '45 dias', 75000.00, true, NOW()),

('f3333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Farmácia', 'Fornecedor 1A Medicamentos Ltda', '33333333000333', 'CNPJ', 'vendas@fornecedor1a-farmacia.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Fornecedor Farmácia, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', '21 dias', 25000.00, true, NOW()),

('f4444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Laboratório', 'Fornecedor 1A Próteses Lab Ltda', '44444444000444', 'CNPJ', 'vendas@fornecedor1a-lab.tenantdemo.local', '(11) 4444-4444', '{"street": "Rua Fornecedor Lab, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', '15 dias', 30000.00, true, NOW()),

('f5555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Utilities', 'Fornecedor 1A Serviços Ltda', '55555555000555', 'CNPJ', 'vendas@fornecedor1a-utilities.tenantdemo.local', '(11) 5555-5555', '{"street": "Av Fornecedor Serviços, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', '10 dias', 15000.00, true, NOW())
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();

-- ===== ESTRUTURA BÁSICA =====

-- Centros de Custo
INSERT INTO cost_centers (tenant_id, code, name, description, parent_id, active) VALUES
('00000000-0000-0000-0000-000000000001', '001', 'Administrativo Admin', 'Centro administrativo do tenant default', null, true),
('00000000-0000-0000-0000-000000000001', '002', 'Consultório Admin', 'Centro consultório do tenant default', null, true),
('00000000-0000-0000-0000-000000000001', '003', 'Laboratório Admin', 'Centro laboratório do tenant default', null, true)
ON CONFLICT DO NOTHING;

-- Plano de Contas Básico
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, class, group, subgroup, level, accepts_entry, active) VALUES
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'SINTETICA', 'DEBITO', 'ATIVO', 'ATIVO', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', '', 2, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'Caixa Geral Admin', 'ANALITICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', 'DISPONIVEL', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.2.001', 'Banco Admin CC', 'ANALITICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', 'BANCOS', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.3.001', 'Contas a Receber Admin', 'ANALITICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', 'RECEBER', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'SINTETICA', 'CREDITO', 'PASSIVO', 'PASSIVO', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '2.1.1.001', 'Fornecedores Admin', 'ANALITICA', 'CREDITO', 'PASSIVO', 'CIRCULANTE', 'PAGAR', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'SINTETICA', 'CREDITO', 'RECEITA', 'RECEITAS', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'Receitas Consultas Admin', 'ANALITICA', 'CREDITO', 'RECEITA', 'OPERACIONAL', 'CONSULTAS', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4.1.1.002', 'Receitas Exames Admin', 'ANALITICA', 'CREDITO', 'RECEITA', 'OPERACIONAL', 'EXAMES', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', 'DESPESAS', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'Despesas Administrativas', 'ANALITICA', 'DEBITO', 'DESPESA', 'ADMINISTRATIVA', 'ADMIN', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.2.001', 'Despesas Materiais', 'ANALITICA', 'DEBITO', 'DESPESA', 'OPERACIONAL', 'MATERIAIS', 4, true, true)
ON CONFLICT DO NOTHING;

-- Conta Bancária
INSERT INTO bank_accounts (
  tenant_id, name, bank_code, bank_name, agency, account_number, account_digit, 
  account_type, current_balance, is_main, active
) VALUES (
  '00000000-0000-0000-0000-000000000001', 
  'Conta Admin Default', 
  '001', 
  'Banco Admin', 
  '0001', 
  '0000001', 
  '1', 
  'CORRENTE', 
  100000.00, 
  true, 
  true
) ON CONFLICT DO NOTHING;
