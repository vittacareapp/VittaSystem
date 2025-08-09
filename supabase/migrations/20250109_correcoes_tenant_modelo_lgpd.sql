-- =====================================================
-- CORREÇÕES PONTUAIS TENANT MODELO - LGPD COMPLIANCE
-- Data: 09/01/2025
-- Objetivo: Corrigir nomenclatura LGPD preservando TODOS os dados existentes
-- Tenant: 11111111-1111-1111-1111-111111111111 (preservado)
-- =====================================================

-- ===== CORREÇÃO 1: NOME DO TENANT =====
UPDATE tenants 
SET name = 'Tenant Modelo'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- ===== CORREÇÃO 2: EMAILS PARA @tenantdemo.local =====
UPDATE profiles 
SET email = REPLACE(email, '@clinicasaojoao.com.br', '@tenantdemo.local'),
    first_name = CASE 
      WHEN first_name = 'Dr. João' THEN 'Admin Modelo'
      WHEN first_name = 'Carlos' THEN 'Profissional 1A'
      WHEN first_name = 'Ana' THEN 'Profissional 1B' 
      WHEN first_name = 'Roberto' THEN 'Profissional 1C'
      WHEN first_name = 'Fernanda' THEN 'Profissional 1D'
      WHEN first_name = 'Mariana' THEN 'Profissional 1E'
      WHEN first_name = 'Juliana' THEN 'Profissional 1F'
      ELSE first_name
    END,
    last_name = CASE
      WHEN last_name = 'Silva' THEN 'Tenant'
      WHEN last_name = 'Mendes' THEN 'Odontologia'
      WHEN last_name = 'Rodrigues' THEN 'Medicina' 
      WHEN last_name = 'Silva' AND first_name = 'Roberto' THEN 'Radiologia'
      WHEN last_name = 'Lima' THEN 'Ortodontia'
      WHEN last_name = 'Santos' THEN 'Implantodontia'
      WHEN last_name = 'Costa' THEN 'Periodontia'
      ELSE last_name
    END
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== CORREÇÃO 3: AUTH.USERS EMAILS =====
UPDATE auth.users 
SET email = REPLACE(email, '@clinicasaojoao.com.br', '@tenantdemo.local'),
    raw_user_meta_data = jsonb_set(
      raw_user_meta_data, 
      '{email}', 
      to_jsonb(REPLACE(email, '@clinicasaojoao.com.br', '@tenantdemo.local'))
    )
WHERE raw_user_meta_data->>'tenant_id' = '11111111-1111-1111-1111-111111111111';

-- ===== CORREÇÃO 4: USERS TABLE =====
UPDATE users 
SET email = REPLACE(email, '@clinicasaojoao.com.br', '@tenantdemo.local'),
    name = CASE 
      WHEN name LIKE '%João%' THEN 'Admin Modelo Tenant'
      WHEN name LIKE '%Carlos%' THEN 'Profissional 1A Odontologia'
      WHEN name LIKE '%Ana%' THEN 'Profissional 1B Medicina'
      WHEN name LIKE '%Roberto%' THEN 'Profissional 1C Radiologia'
      WHEN name LIKE '%Fernanda%' THEN 'Profissional 1D Ortodontia'
      WHEN name LIKE '%Mariana%' THEN 'Profissional 1E Implantodontia'
      WHEN name LIKE '%Juliana%' THEN 'Profissional 1F Periodontia'
      ELSE name
    END
WHERE email LIKE '%@clinicasaojoao.com.br';

-- ===== CORREÇÃO 5: PACIENTES NOMENCLATURA LGPD =====
UPDATE patients 
SET first_name = CASE 
      WHEN first_name = 'Maria' THEN 'Paciente 1A'
      WHEN first_name = 'Pedro' THEN 'Paciente 1B'  
      WHEN first_name = 'Ana' THEN 'Paciente 1C'
      ELSE 'Paciente ' || ROW_NUMBER() OVER() || 'A'
    END,
    last_name = CASE
      WHEN last_name = 'Santos' THEN 'Odontologia'
      WHEN last_name = 'Oliveira' THEN 'Medicina'
      WHEN last_name = 'Costa' THEN 'Radiologia'
      ELSE 'Modelo'
    END,
    email = REPLACE(email, '@email.com', '@tenantdemo.local')
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== ADIÇÃO 1: USUÁRIOS DE TESTE =====
-- Usuário Clínica
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, role
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  'clinica@tenantdemo.local',
  '$2a$10$7r7jKvl8H8zZXcN5KvL8H8zZXcN5KvL8H8zZXcN5KvL8H8zZXcN5Kv',
  NOW(),
  NOW(), 
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Profissional Clínica", "tenant_id": "11111111-1111-1111-1111-111111111111"}',
  false,
  'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO users (
  id, tenant_id, name, email, role, active, created_at, updated_at
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'Profissional Clínica',
  'clinica@tenantdemo.local',
  'clinica',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role, 
  specialty_type, license_number, license_state, 
  hourly_rate, commission_rate, cpf, phone, active, created_at, updated_at
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'Profissional',
  'Clínica',
  'clinica@tenantdemo.local',
  'clinica',
  'odontologia',
  'CRO-33333-SP',
  'SP',
  120.00,
  20.00,
  '33333333333',
  '(11) 3333-3333',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Usuário Financeiro
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, role
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  'financeiro@tenantdemo.local', 
  '$2a$10$8s8kLwm9I9aAYdO6LwM9I9aAYdO6LwM9I9aAYdO6LwM9I9aAYdO6Lw',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Profissional Financeiro", "tenant_id": "11111111-1111-1111-1111-111111111111"}',
  false,
  'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO users (
  id, tenant_id, name, email, role, active, created_at, updated_at
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'Profissional Financeiro',
  'financeiro@tenantdemo.local',
  'financeiro',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role,
  specialty_type, license_number, license_state,
  hourly_rate, commission_rate, cpf, phone, active, created_at, updated_at
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'Profissional',
  'Financeiro',
  'financeiro@tenantdemo.local',
  'financeiro',
  'administracao',
  'CRA-44444-SP',
  'SP',
  100.00,
  15.00,
  '44444444444',
  '(11) 4444-4444',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

-- Usuário Gestão
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, role
) VALUES (
  '55555555-5555-5555-5555-555555555555',
  'gestao@tenantdemo.local',
  '$2a$10$9t9lMxn0J0bBZeP7MxN0J0bBZeP7MxN0J0bBZeP7MxN0J0bBZeP7Mx',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Profissional Gestão", "tenant_id": "11111111-1111-1111-1111-111111111111"}',
  false,
  'authenticated'
) ON CONFLICT (id) DO NOTHING;

INSERT INTO users (
  id, tenant_id, name, email, role, active, created_at, updated_at
) VALUES (
  '55555555-5555-5555-5555-555555555555',
  '11111111-1111-1111-1111-111111111111',
  'Profissional Gestão',
  'gestao@tenantdemo.local',
  'gestao', 
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role,
  specialty_type, license_number, license_state,
  hourly_rate, commission_rate, cpf, phone, active, created_at, updated_at
) VALUES (
  '55555555-5555-5555-5555-555555555555',
  '11111111-1111-1111-1111-111111111111',
  'Profissional',
  'Gestão',
  'gestao@tenantdemo.local',
  'gestao',
  'administracao',
  'CRA-55555-SP',
  'SP',
  140.00,
  10.00,
  '55555555555',
  '(11) 5555-5555',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO NOTHING;
