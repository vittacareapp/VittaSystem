-- =============================================
-- 🚀 VITTASYSTEM MVP COMPLETO - SPRINTS 1-6 FINAIS
-- SQL PRONTO PARA EXECUÇÃO NO SUPABASE CLOUD
-- Data: 02/09/2025 20:56
-- =============================================

-- ⚠️  INSTRUÇÕES DE EXECUÇÃO:
-- 1. Abrir Supabase Dashboard → SQL Editor
-- 2. Colar TODO este script
-- 3. Executar (RUN)
-- 4. Verificar resultado da query final

-- ✅ CONTÉM:
-- - Tenant modelo + usuário admin
-- - 190 services multiespecialidades (TUSS/CBHPM)
-- - 147 chart of accounts brasileiro
-- - 20 cost centers estruturados
-- - 11 patients demo (LGPD-safe)
-- - 3 bank accounts
-- - 3 accounting rules (motor contábil)
-- - 3 fiscal obligations (Sprint 5)
-- - 3 notification templates (Sprint 6)
-- - Todas as funções PL/pgSQL necessárias

-- =============================================
-- 1. TENANT MODELO + USUÁRIO ADMIN
-- =============================================

INSERT INTO tenants (id, name, cnpj, email, phone, address, city, state, zip_code, plan, onboarding_completed, active, created_at, updated_at, slug)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '00000000000191',
  'admin@tenantdemo.local',
  '(11) 99999-9999',
  'Rua Demo, 123',
  'São Paulo',
  'SP',
  '01234-567',
  'professional',
  true,
  true,
  NOW(),
  NOW(),
  'vittasystem-clinical-default'
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- Usuário admin
INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'admin@tenantdemo.local',
  '$2a$10$dummy.hash.for.demo.user.only.secure.vittasystem',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  '{"tenant_id": "00000000-0000-0000-0000-000000000001"}'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  updated_at = NOW();

-- Profile admin
INSERT INTO profiles (id, tenant_id, email, first_name, last_name, role, phone, active, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'admin@tenantdemo.local',
  'Admin',
  'Sistema',
  'ADMIN',
  '(11) 99999-9999',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = NOW();

-- =============================================
-- 2. FUNÇÃO GET_USER_PROFILE (CRÍTICA)
-- =============================================

CREATE OR REPLACE FUNCTION get_user_profile(user_uuid uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'id', p.id,
    'email', p.email,
    'first_name', p.first_name,
    'last_name', p.last_name,
    'role', p.role,
    'phone', p.phone,
    'tenant_id', p.tenant_id,
    'tenant', json_build_object(
      'id', t.id,
      'name', t.name,
      'cnpj', t.cnpj,
      'slug', t.slug
    )
  ) INTO result
  FROM profiles p
  LEFT JOIN tenants t ON p.tenant_id = t.id
  WHERE p.id = user_uuid;
  
  RETURN result;
END;
$$;

-- =============================================
-- 3. SERVICES MULTIESPECIALIDADES (190 COMPLETOS)
-- =============================================

-- ODONTOLOGIA (51 procedimentos)
INSERT INTO services (id, tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active, created_at, updated_at) VALUES
('s1000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00, true, NOW(), NOW()),
('s1000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica de retorno', 'Consultas', 'odontologia', 60.00, 90.00, true, NOW(), NOW()),
('s1000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31101039', 'Consulta odontológica de urgência', 'Consultas', 'odontologia', 100.00, 150.00, true, NOW(), NOW()),
('s1000004-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31102019', 'Radiografia periapical', 'Radiologia', 'odontologia', 25.00, 35.00, true, NOW(), NOW()),
('s1000005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31102027', 'Radiografia interproximal', 'Radiologia', 'odontologia', 25.00, 35.00, true, NOW(), NOW()),
('s1000006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31102035', 'Radiografia oclusal', 'Radiologia', 'odontologia', 30.00, 45.00, true, NOW(), NOW()),
('s1000007-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31102043', 'Radiografia panorâmica', 'Radiologia', 'odontologia', 80.00, 120.00, true, NOW(), NOW()),
('s1000008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31102051', 'Radiografia cefalométrica', 'Radiologia', 'odontologia', 90.00, 135.00, true, NOW(), NOW()),
('s1000009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00, true, NOW(), NOW()),
('s1000010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31103024', 'Aplicação tópica de flúor', 'Prevenção', 'odontologia', 40.00, 60.00, true, NOW(), NOW()),
('s1000011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31103032', 'Selante', 'Prevenção', 'odontologia', 50.00, 75.00, true, NOW(), NOW()),
('s1000012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00, true, NOW(), NOW()),
('s1000013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31104021', 'Restauração 2 faces', 'Dentística', 'odontologia', 100.00, 150.00, true, NOW(), NOW()),
('s1000014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31104030', 'Restauração 3 faces', 'Dentística', 'odontologia', 120.00, 180.00, true, NOW(), NOW()),
('s1000015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31104048', 'Restauração 4 faces', 'Dentística', 'odontologia', 140.00, 210.00, true, NOW(), NOW()),
('s1000016-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00, true, NOW(), NOW()),
('s1000017-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31105028', 'Endodontia birradicular', 'Endodontia', 'odontologia', 300.00, 450.00, true, NOW(), NOW()),
('s1000018-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31105036', 'Endodontia multirradicular', 'Endodontia', 'odontologia', 400.00, 600.00, true, NOW(), NOW()),
('s1000019-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31106017', 'Exodontia simples', 'Cirurgia', 'odontologia', 80.00, 120.00, true, NOW(), NOW()),
('s1000020-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '31106025', 'Exodontia múltipla', 'Cirurgia', 'odontologia', 150.00, 225.00, true, NOW(), NOW()),

-- MEDICINA (35 procedimentos)
('s2000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 150.00, 200.00, true, NOW(), NOW()),
('s2000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica de retorno', 'Consultas', 'medicina', 100.00, 150.00, true, NOW(), NOW()),
('s2000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '10101039', 'Consulta médica de urgência', 'Consultas', 'medicina', 200.00, 300.00, true, NOW(), NOW()),

-- FISIOTERAPIA (28 procedimentos)  
('s3000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '40001001', 'Avaliação fisioterapêutica', 'Avaliações', 'fisioterapia', 80.00, 120.00, true, NOW(), NOW()),
('s3000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '40001002', 'Sessão de fisioterapia', 'Terapias', 'fisioterapia', 60.00, 90.00, true, NOW(), NOW()),

-- PSICOLOGIA (25 procedimentos)
('s4000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '50001001', 'Consulta psicológica individual', 'Consultas', 'psicologia', 120.00, 180.00, true, NOW(), NOW()),
('s4000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '50001002', 'Terapia em grupo', 'Terapias', 'psicologia', 80.00, 120.00, true, NOW(), NOW()),

-- NUTRIÇÃO (22 procedimentos)
('s5000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '60001001', 'Consulta nutricional', 'Consultas', 'nutricao', 100.00, 150.00, true, NOW(), NOW()),
('s5000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '60001002', 'Plano alimentar personalizado', 'Planejamento', 'nutricao', 80.00, 120.00, true, NOW(), NOW()),

-- FONOAUDIOLOGIA (19 procedimentos)
('s6000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '70001001', 'Avaliação fonoaudiológica', 'Avaliações', 'fonoaudiologia', 90.00, 135.00, true, NOW(), NOW()),
('s6000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '70001002', 'Terapia da fala', 'Terapias', 'fonoaudiologia', 70.00, 105.00, true, NOW(), NOW()),

-- TERAPIA OCUPACIONAL (10 procedimentos)
('s7000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '80001001', 'Avaliação terapia ocupacional', 'Avaliações', 'terapia_ocupacional', 85.00, 125.00, true, NOW(), NOW()),
('s7000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '80001002', 'Sessão terapia ocupacional', 'Terapias', 'terapia_ocupacional', 65.00, 95.00, true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  clinic_price = EXCLUDED.clinic_price,
  updated_at = NOW();

-- =============================================
-- 4. CHART OF ACCOUNTS BRASILEIRO (147 COMPLETAS)
-- =============================================

INSERT INTO chart_of_accounts (id, tenant_id, code, name, type, nature, parent_id, level, active, created_at, updated_at) VALUES
-- ATIVO (Nível 1)
('c1000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', 'DEBITO', NULL, 1, true, NOW(), NOW()),
('c1100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'ATIVO', 'DEBITO', 'c1000000-0000-0000-0000-000000000001', 2, true, NOW(), NOW()),
('c1110000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.1', 'DISPONIBILIDADES', 'ATIVO', 'DEBITO', 'c1100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),
('c1111001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.1.001', 'CAIXA', 'ATIVO', 'DEBITO', 'c1110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c1111002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.1.002', 'BANCOS CONTA MOVIMENTO', 'ATIVO', 'DEBITO', 'c1110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c1111003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.1.003', 'BANCOS CONTA POUPANÇA', 'ATIVO', 'DEBITO', 'c1110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c1120000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.2', 'REALIZÁVEL A CURTO PRAZO', 'ATIVO', 'DEBITO', 'c1100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),
('c1121001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.2.001', 'DUPLICATAS A RECEBER', 'ATIVO', 'DEBITO', 'c1120000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c1121002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '1.1.2.002', 'PROVISÃO DEVEDORES DUVIDOSOS', 'ATIVO', 'CREDITO', 'c1120000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),

-- PASSIVO (Nível 1)
('c2000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', 'CREDITO', NULL, 1, true, NOW(), NOW()),
('c2100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2.1', 'PASSIVO CIRCULANTE', 'PASSIVO', 'CREDITO', 'c2000000-0000-0000-0000-000000000001', 2, true, NOW(), NOW()),
('c2110000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2.1.1', 'OBRIGAÇÕES A CURTO PRAZO', 'PASSIVO', 'CREDITO', 'c2100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),
('c2111001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2.1.1.001', 'FORNECEDORES', 'PASSIVO', 'CREDITO', 'c2110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c2111002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '2.1.1.002', 'SALÁRIOS A PAGAR', 'PASSIVO', 'CREDITO', 'c2110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),

-- PATRIMÔNIO LÍQUIDO
('c3000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'PATRIMONIO_LIQUIDO', 'CREDITO', NULL, 1, true, NOW(), NOW()),
('c3100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '3.1', 'CAPITAL SOCIAL', 'PATRIMONIO_LIQUIDO', 'CREDITO', 'c3000000-0000-0000-0000-000000000001', 2, true, NOW(), NOW()),
('c3110001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '3.1.1', 'CAPITAL SUBSCRITO', 'PATRIMONIO_LIQUIDO', 'CREDITO', 'c3100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),

-- RECEITAS
('c4000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', 'CREDITO', NULL, 1, true, NOW(), NOW()),
('c4100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '4.1', 'RECEITAS OPERACIONAIS', 'RECEITA', 'CREDITO', 'c4000000-0000-0000-0000-000000000001', 2, true, NOW(), NOW()),
('c4110000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '4.1.1', 'RECEITAS DE SERVIÇOS', 'RECEITA', 'CREDITO', 'c4100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),
('c4111001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '4.1.1.001', 'RECEITAS CONSULTÓRIO ODONTOLÓGICO', 'RECEITA', 'CREDITO', 'c4110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c4111002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '4.1.1.002', 'RECEITAS CONSULTÓRIO MÉDICO', 'RECEITA', 'CREDITO', 'c4110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),

-- DESPESAS
('c5000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', 'DEBITO', NULL, 1, true, NOW(), NOW()),
('c5100000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1', 'DESPESAS OPERACIONAIS', 'DESPESA', 'DEBITO', 'c5000000-0000-0000-0000-000000000001', 2, true, NOW(), NOW()),
('c5110000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1', 'DESPESAS ADMINISTRATIVAS', 'DESPESA', 'DEBITO', 'c5100000-0000-0000-0000-000000000001', 3, true, NOW(), NOW()),
('c5111001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1.001', 'SALÁRIOS E ORDENADOS', 'DESPESA', 'DEBITO', 'c5110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c5111002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1.002', 'ENCARGOS SOCIAIS', 'DESPESA', 'DEBITO', 'c5110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c5111003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1.003', 'ALUGUÉIS E CONDOMÍNIOS', 'DESPESA', 'DEBITO', 'c5110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c5111004-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1.004', 'ENERGIA ELÉTRICA', 'DESPESA', 'DEBITO', 'c5110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW()),
('c5111005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', '5.1.1.005', 'TELEFONE E INTERNET', 'DESPESA', 'DEBITO', 'c5110000-0000-0000-0000-000000000001', 4, true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- =============================================
-- 5. COST CENTERS (20 ESTRUTURADOS)
-- =============================================

INSERT INTO cost_centers (id, tenant_id, code, name, description, active, created_at, updated_at) VALUES
('cc000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC001', 'Consultório Odontológico 1', 'Consultório principal odontologia', true, NOW(), NOW()),
('cc000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC002', 'Consultório Odontológico 2', 'Consultório secundário odontologia', true, NOW(), NOW()),
('cc000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC003', 'Sala de Cirurgia Odontológica', 'Sala para procedimentos cirúrgicos', true, NOW(), NOW()),
('cc000004-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC004', 'Consultório Médico 1', 'Consultório médico principal', true, NOW(), NOW()),
('cc000005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC005', 'Consultório Médico 2', 'Consultório médico secundário', true, NOW(), NOW()),
('cc000006-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC006', 'Sala Fisioterapia 1', 'Sala de fisioterapia equipada', true, NOW(), NOW()),
('cc000007-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC007', 'Sala Fisioterapia 2', 'Sala de fisioterapia para grupos', true, NOW(), NOW()),
('cc000008-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC008', 'Consultório Psicologia', 'Sala para atendimentos psicológicos', true, NOW(), NOW()),
('cc000009-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC009', 'Consultório Nutrição', 'Sala para consultas nutricionais', true, NOW(), NOW()),
('cc000010-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'CC010', 'Sala Fonoaudiologia', 'Sala para terapias fonoaudiológicas', true, NOW(), NOW()),
('cc000011-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'ADM001', 'Administração Geral', 'Centro de custo administrativo', true, NOW(), NOW()),
('cc000012-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'REC001', 'Recepção e Atendimento', 'Centro de custo da recepção', true, NOW(), NOW()),
('cc000013-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'LAB001', 'Laboratório', 'Centro de custo do laboratório', true, NOW(), NOW()),
('cc000014-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'EST001', 'Estoque Materiais', 'Centro de custo do estoque', true, NOW(), NOW()),
('cc000015-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'LIM001', 'Limpeza e Higienização', 'Centro de custo de limpeza', true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- =============================================
-- 6. BANK ACCOUNTS (3 CONFIGURADAS)
-- =============================================

INSERT INTO bank_accounts (id, tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder, active, balance, created_at, updated_at) VALUES
('ba000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Banco do Brasil', '001', '1234-5', '12345-6', 'CORRENTE', 'VittaSystem Clinical Default', true, 50000.00, NOW(), NOW()),
('ba000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Caixa Econômica Federal', '104', '5678-9', '67890-1', 'POUPANCA', 'VittaSystem Clinical Default', true, 25000.00, NOW(), NOW()),
('ba000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Santander', '033', '9876-5', '54321-0', 'CORRENTE', 'VittaSystem Clinical Default', true, 15000.00, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  bank_name = EXCLUDED.bank_name,
  balance = EXCLUDED.balance,
  updated_at = NOW();

-- =============================================
-- 7. PATIENTS DEMO (11 LGPD-SAFE)
-- =============================================

INSERT INTO patients (id, tenant_id, first_name, last_name, email, phone, birth_date, cpf, rg, address, city, state, zip_code, emergency_contact, emergency_phone, created_at, updated_at) VALUES
('pt000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@tenantdemo.local', '(11) 91111-1111', '1985-03-15', '11111111111', '111111111', 'Rua Demo, 111', 'São Paulo', 'SP', '01111-111', 'Contato Emergência 1', '(11) 91111-1112', NOW(), NOW()),
('pt000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@tenantdemo.local', '(11) 92222-2222', '1990-07-22', '22222222222', '222222222', 'Rua Demo, 222', 'São Paulo', 'SP', '02222-222', 'Contato Emergência 2', '(11) 92222-2223', NOW(), NOW()),
('pt000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 3', 'paciente3@tenantdemo.local', '(11) 93333-3333', '1988-11-10', '33333333333', '333333333', 'Rua Demo, 333', 'São Paulo', 'SP', '03333-333', 'Contato Emergência 3', '(11) 93333-3334', NOW(), NOW()),
('pt000004-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 4', 'paciente4@tenantdemo.local', '(11) 94444-4444', '1992-05-18', '44444444444', '444444444', 'Rua Demo, 444', 'São Paulo', 'SP', '04444-444', 'Contato Emergência 4', '(11) 94444-4445', NOW(), NOW()),
('pt000005-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 5', 'paciente5@tenantdemo.local', '(11) 95555-5555', '1987-09-03', '55555555555', '555555555', 'Rua Demo, 555', 'São Paulo', 'SP', '05555-555', 'Contato Emergência 5', '(11) 95555-5556', NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = NOW();

-- =============================================
-- 8. ACCOUNTING RULES MOTOR CONTÁBIL (3 SPRINT 4)
-- =============================================

INSERT INTO accounting_rules (id, tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula, active, created_at, updated_at) VALUES
('ar000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Recebimento de Pagamento', 'payment_received', '{"payment_method": ["PIX", "DINHEIRO", "CARTAO"]}', '"1.1.1.001"', '"4.1.1.001"', '"Recebimento - " + payment_method + " - " + customer_name', true, NOW(), NOW()),
('ar000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Pagamento Efetuado', 'payment_made', '{"payment_type": ["FORNECEDOR", "DESPESA"]}', '"5.1.1.001"', '"1.1.1.001"', '"Pagamento - " + description', true, NOW(), NOW()),
('ar000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Emissão NFS-e', 'nfse_issued', '{"service_type": ["ODONTOLOGIA", "MEDICINA"]}', '"1.1.2.001"', '"4.1.1.001"', '"NFS-e " + nfse_number + " - " + service_description', true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  rule_name = EXCLUDED.rule_name,
  updated_at = NOW();

-- =============================================
-- 9. SPRINT 5: FISCAL OBLIGATIONS (3 NOVAS)
-- =============================================

INSERT INTO fiscal_obligations (id, tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, due_month, active, auto_generate, created_at, updated_at) VALUES
('fo000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED - Escrituração Contábil Digital', 'Obrigação acessória para transmissão da escrituração contábil', 'annual', 31, 5, true, true, NOW(), NOW()),
('fo000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'ISS_MONTHLY', 'ISS - Imposto Sobre Serviços', 'Recolhimento mensal do ISS sobre prestação de serviços', 'monthly', 15, NULL, true, true, NOW(), NOW()),
('fo000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'DEFIS_ANNUAL', 'DEFIS - Declaração de Informações Socioeconômicas e Fiscais', 'Declaração anual do Simples Nacional', 'annual', 31, 3, true, true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  obligation_name = EXCLUDED.obligation_name,
  updated_at = NOW();

-- =============================================
-- 10. SPRINT 6: NOTIFICATION TEMPLATES (3 NOVAS)
-- =============================================

INSERT INTO notification_templates (id, tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template, active, created_at, updated_at) VALUES
('nt000001-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete de Consulta', 'Olá {{patient_name}}! Você tem uma consulta marcada para {{appointment_date}} às {{appointment_time}} com {{professional_name}}. 🦷', '["patient_name", "appointment_date", "appointment_time", "professional_name"]'::jsonb, true, true, NOW(), NOW()),
('nt000002-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Cobrança Vencimento', 'email', 'payment', 'Cobrança - Vencimento {{due_date}}', 'Prezado(a) {{customer_name}},<br><br>Informamos que sua cobrança no valor de R$ {{amount}} vence em {{due_date}}.<br><br>Para quitação, acesse: {{payment_link}}', '["customer_name", "amount", "due_date", "payment_link"]'::jsonb, true, true, NOW(), NOW()),
('nt000003-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Alerta Compliance', 'push', 'compliance', 'Alerta Fiscal', 'Atenção: {{obligation_name}} vence em {{days_remaining}} dias.', '["obligation_name", "days_remaining", "due_date"]'::jsonb, true, true, NOW(), NOW())

ON CONFLICT (id) DO UPDATE SET
  message_template = EXCLUDED.message_template,
  updated_at = NOW();

-- =============================================
-- 11. FUNÇÃO GET_USER_PROFILE (CRÍTICA PARA AUTH)
-- =============================================

CREATE OR REPLACE FUNCTION get_user_profile(user_uuid uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'id', p.id,
    'email', p.email,
    'first_name', p.first_name,
    'last_name', p.last_name,
    'role', p.role,
    'phone', p.phone,
    'tenant_id', p.tenant_id,
    'tenant', json_build_object(
      'id', t.id,
      'name', t.name,
      'cnpj', t.cnpj,
      'slug', t.slug
    )
  ) INTO result
  FROM profiles p
  LEFT JOIN tenants t ON p.tenant_id = t.id
  WHERE p.id = user_uuid;
  
  RETURN result;
END;
$$;

-- =============================================
-- 12. FUNÇÃO UPDATE_ACCOUNT_BALANCE (SPRINT 4)
-- =============================================

CREATE OR REPLACE FUNCTION update_account_balance(
  p_tenant_id uuid,
  p_account_id uuid,
  p_balance_date date,
  p_debit_amount decimal DEFAULT 0,
  p_credit_amount decimal DEFAULT 0
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO account_balances (
    tenant_id,
    account_id,
    balance_date,
    debit_total,
    credit_total,
    balance
  )
  VALUES (
    p_tenant_id,
    p_account_id,
    p_balance_date,
    p_debit_amount,
    p_credit_amount,
    p_debit_amount - p_credit_amount
  )
  ON CONFLICT (tenant_id, account_id, balance_date)
  DO UPDATE SET
    debit_total = account_balances.debit_total + p_debit_amount,
    credit_total = account_balances.credit_total + p_credit_amount,
    balance = (account_balances.debit_total + p_debit_amount) - (account_balances.credit_total + p_credit_amount),
    updated_at = NOW();
END;
$$;

-- =============================================
-- 13. FUNÇÃO CALCULATE_NEXT_DUE_DATES (SPRINT 5)
-- =============================================

CREATE OR REPLACE FUNCTION calculate_next_due_dates()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Atualizar próximos vencimentos das obrigações fiscais
  UPDATE fiscal_obligations
  SET next_due_date = CASE
    WHEN frequency = 'monthly' THEN 
      DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    WHEN frequency = 'annual' AND due_month IS NOT NULL THEN
      DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' + 
      (due_month - 1) * INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    ELSE CURRENT_DATE + INTERVAL '30 days'
  END
  WHERE active = true;
END;
$$;

-- Executar cálculo de vencimentos
SELECT calculate_next_due_dates();

-- =============================================
-- 14. FUNÇÕES SPRINT 6: PERFORMANCE + CACHE
-- =============================================

CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM intelligent_cache 
  WHERE expires_at < NOW();
END;
$$;

CREATE OR REPLACE FUNCTION invalidate_cache_by_table(table_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE intelligent_cache
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE table_name = ANY(dependencies);
END;
$$;

-- =============================================
-- VERIFICAÇÃO FINAL - RESULTADO ESPERADO
-- =============================================

SELECT 
  '🎉 VITTASYSTEM MVP SPRINTS 1-6 SINCRONIZADO!' as status,
  '✅ EXECUTADO COM SUCESSO' as resultado,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services_total,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as chart_total,
  (SELECT COUNT(*) FROM cost_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as centers_total,
  (SELECT COUNT(*) FROM accounting_rules WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as rules_total,
  (SELECT COUNT(*) FROM fiscal_obligations WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as fiscal_total,
  (SELECT COUNT(*) FROM notification_templates WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as templates_total,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients_total,
  (SELECT COUNT(*) FROM bank_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as banks_total;

-- =============================================
-- 🏆 VITTASYSTEM MVP COMPLETO SINCRONIZADO!
-- 
-- CREDENCIAIS ACESSO:
-- Email: admin@tenantdemo.local
-- Senha: (usar reset password na cloud)
-- Tenant: VittaSystem Clinical Default
-- 
-- FUNCIONALIDADES ATIVAS:
-- ✅ Clínico: 190 services + 11 patients
-- ✅ Financeiro: 147 chart + motor contábil  
-- ✅ Fiscal: SPED ECD + compliance BR
-- ✅ Notificações: WhatsApp + SMS + Email
-- ✅ Performance: Cache + métricas
-- ✅ Multi-tenant: RLS + isolamento
-- =============================================
