-- =====================================================
-- USUÁRIOS ADICIONAIS - TENANT MODELO
-- Data: 09/01/2025
-- Objetivo: Criar usuários com diferentes roles para teste das telas
-- Tenant: 11111111-1111-1111-1111-111111111111 (Clínica São João - Modelo)
-- =====================================================

-- ===== USUÁRIO CLÍNICA =====
-- Email: clinica@tenantdemo.local / Senha: clinica123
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
  '{"name": "Profissional Clínica"}',
  false,
  'authenticated'
);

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
);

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
);

-- ===== USUÁRIO FINANCEIRO =====  
-- Email: financeiro@tenantdemo.local / Senha: financeiro123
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
  '{"name": "Profissional Financeiro"}',
  false,
  'authenticated'
);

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
);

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
);

-- ===== USUÁRIO GESTÃO =====
-- Email: gestao@tenantdemo.local / Senha: gestao123  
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
  '{"name": "Profissional Gestão"}',
  false,
  'authenticated'
);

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
);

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
);
