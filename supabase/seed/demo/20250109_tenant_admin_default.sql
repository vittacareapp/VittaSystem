-- =====================================================
-- TENANT ADMIN DEFAULT - SETUP PRINCIPAL
-- Data: 09/01/2025
-- Usuário: admin@tenantdemo.local
-- Tenant: Admin Tenant Default (ID: 1)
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

-- ===== CONFIGURAÇÕES DO TENANT ADMIN DEFAULT =====
INSERT INTO tenant_settings (
  tenant_id,
  business_hours,
  appointment_duration_default,
  appointment_buffer_minutes,
  default_payment_terms,
  interest_rate_monthly,
  penalty_rate,
  odontogram_default_view,
  require_treatment_plan,
  auto_generate_quotes,
  email_notifications,
  sms_notifications,
  session_timeout_minutes,
  require_2fa,
  password_expiry_days
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '{
    "monday": {"start": "00:00", "end": "23:59", "active": true},
    "tuesday": {"start": "00:00", "end": "23:59", "active": true},
    "wednesday": {"start": "00:00", "end": "23:59", "active": true},
    "thursday": {"start": "00:00", "end": "23:59", "active": true},
    "friday": {"start": "00:00", "end": "23:59", "active": true},
    "saturday": {"start": "00:00", "end": "23:59", "active": true},
    "sunday": {"start": "00:00", "end": "23:59", "active": true}
  }',
  60,
  15,
  'À vista',
  0.0,
  0.0,
  'full',
  false,
  false,
  true,
  false,
  1440,
  false,
  365
) ON CONFLICT (tenant_id) DO UPDATE SET
  updated_at = now();

-- ===== USUÁRIO ADMIN@TENANTDEMO.LOCAL =====

-- Criar usuário no auth.users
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
      confirmation_token,
      email_confirmed_at,
      phone_confirmed_at,
      last_sign_in_at
    )
    VALUES (
      '00000000-0000-0000-0000-000000000001', 
      'admin@tenantdemo.local', 
      '$2a$10$UwIgXr5c9zGsRr5Fp3wByOEEjxgH5GhFnwQSXGfqNw6.lHFzOkYii', -- senha: admin123
      now(),
      '{"tenant_id":"00000000-0000-0000-0000-000000000001","role":"admin"}', 
      now(), 
      now(),
      '',
      now(),
      now(),
      now()
    );
  END IF;
END $$;

-- Criar usuário na tabela users
INSERT INTO users (
  id, 
  email, 
  created_at, 
  updated_at
)
VALUES (
  '00000000-0000-0000-0000-000000000001', 
  'admin@tenantdemo.local', 
  now(), 
  now()
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  updated_at = now();

-- ===== PERFIL ADMIN PRINCIPAL =====
INSERT INTO profiles (
  id,
  tenant_id,
  first_name,
  last_name,
  role,
  specialty_type,
  license_number,
  license_state,
  specializations,
  work_schedule,
  hourly_rate,
  commission_rate,
  cpf,
  phone,
  email,
  professional_type,
  module_permissions,
  status,
  active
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
  '{
    "monday": {"start": "00:00", "end": "23:59", "active": true},
    "tuesday": {"start": "00:00", "end": "23:59", "active": true},
    "wednesday": {"start": "00:00", "end": "23:59", "active": true},
    "thursday": {"start": "00:00", "end": "23:59", "active": true},
    "friday": {"start": "00:00", "end": "23:59", "active": true},
    "saturday": {"start": "00:00", "end": "23:59", "active": true},
    "sunday": {"start": "00:00", "end": "23:59", "active": true}
  }',
  0.00,
  0.0,
  '00000000001',
  '(11) 0000-0001',
  'admin@tenantdemo.local',
  'admin',
  '{
    "clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes", "invoices"],
    "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs", "permissions"]
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  email = EXCLUDED.email,
  updated_at = now();

-- ===== DADOS BÁSICOS PARA O TENANT ADMIN =====

-- Centros de Custo
INSERT INTO cost_centers (tenant_id, code, name, description, parent_id, active) VALUES
('00000000-0000-0000-0000-000000000001', '001', 'Administrativo Admin', 'Centro administrativo do tenant default', null, true),
('00000000-0000-0000-0000-000000000001', '002', 'Configuração Admin', 'Centro de configurações do sistema', null, true)
ON CONFLICT DO NOTHING;

-- Plano de Contas Básico
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, class, group, subgroup, level, accepts_entry, active) VALUES
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'SINTETICA', 'DEBITO', 'ATIVO', 'ATIVO', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', '', 2, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'Caixa Geral Admin', 'ANALITICA', 'DEBITO', 'ATIVO', 'CIRCULANTE', 'DISPONIVEL', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'SINTETICA', 'CREDITO', 'RECEITA', 'RECEITAS', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'Receitas Admin', 'ANALITICA', 'CREDITO', 'RECEITA', 'OPERACIONAL', 'ADMIN', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', 'DESPESAS', '', 1, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'Despesas Admin', 'ANALITICA', 'DEBITO', 'DESPESA', 'ADMINISTRATIVA', 'ADMIN', 4, true, true)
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
