-- =====================================================
-- SEED: DADOS ROBUSTOS TENANT DEMO
-- Data: 08/01/2025
-- Objetivo: Profissionais, pacientes e agenda realística
-- =====================================================

-- =====================================================
-- PROFISSIONAIS POR ESPECIALIDADE (15 profissionais)
-- =====================================================

-- Inserir usuários auth primeiro (se não existirem)
DO $$ 
BEGIN
  -- Dentistas (3)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-odonto-001') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-odonto-001', 'dra.silva@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Ana", "last_name": "Silva"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-odonto-002') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-odonto-002', 'dr.santos@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Carlos", "last_name": "Santos"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-odonto-003') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-odonto-003', 'dra.costa@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Maria", "last_name": "Costa"}', 'authenticated');
  END IF;

  -- Médicos (3)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-medico-001') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-medico-001', 'dr.oliveira@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "João", "last_name": "Oliveira"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-medico-002') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-medico-002', 'dra.lima@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Patricia", "last_name": "Lima"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-medico-003') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-medico-003', 'dr.ferreira@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Roberto", "last_name": "Ferreira"}', 'authenticated');
  END IF;

  -- Fisioterapeutas (3)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fisio-001') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fisio-001', 'ft.almeida@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Luciana", "last_name": "Almeida"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fisio-002') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fisio-002', 'ft.rodrigues@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Rafael", "last_name": "Rodrigues"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fisio-003') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fisio-003', 'ft.martins@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Camila", "last_name": "Martins"}', 'authenticated');
  END IF;

  -- Fonoaudiólogos (3)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fono-001') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fono-001', 'fga.pereira@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Juliana", "last_name": "Pereira"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fono-002') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fono-002', 'fga.gomes@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Fernanda", "last_name": "Gomes"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-fono-003') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-fono-003', 'fga.barbosa@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Gabriela", "last_name": "Barbosa"}', 'authenticated');
  END IF;

  -- Radiologistas (3)
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-radio-001') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-radio-001', 'dr.carvalho@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Eduardo", "last_name": "Carvalho"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-radio-002') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-radio-002', 'dra.azevedo@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "Beatriz", "last_name": "Azevedo"}', 'authenticated');
  END IF;
  
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = 'prof-radio-003') THEN
    INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_user_meta_data, role)
    VALUES ('prof-radio-003', 'dr.mendes@vittacare.local', '$2a$10$dummy', NOW(), NOW(), NOW(), '{"first_name": "André", "last_name": "Mendes"}', 'authenticated');
  END IF;
END $$;

-- Inserir profiles dos profissionais
INSERT INTO public.profiles (id, tenant_id, first_name, last_name, email, role, specialty, license_number, phone, status, created_at, updated_at)
VALUES
-- Dentistas
('prof-odonto-001', '11111111-1111-1111-1111-111111111111', 'Ana', 'Silva', 'dra.silva@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12345', '(11) 99999-0001', 'active', NOW(), NOW()),
('prof-odonto-002', '11111111-1111-1111-1111-111111111111', 'Carlos', 'Santos', 'dr.santos@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12346', '(11) 99999-0002', 'active', NOW(), NOW()),
('prof-odonto-003', '11111111-1111-1111-1111-111111111111', 'Maria', 'Costa', 'dra.costa@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12347', '(11) 99999-0003', 'active', NOW(), NOW()),

-- Médicos
('prof-medico-001', '11111111-1111-1111-1111-111111111111', 'João', 'Oliveira', 'dr.oliveira@vittacare.local', 'professional', 'medicina', 'CRM-SP 54321', '(11) 99999-0004', 'active', NOW(), NOW()),
('prof-medico-002', '11111111-1111-1111-1111-111111111111', 'Patricia', 'Lima', 'dra.lima@vittacare.local', 'professional', 'medicina', 'CRM-SP 54322', '(11) 99999-0005', 'active', NOW(), NOW()),
('prof-medico-003', '11111111-1111-1111-1111-111111111111', 'Roberto', 'Ferreira', 'dr.ferreira@vittacare.local', 'professional', 'medicina', 'CRM-SP 54323', '(11) 99999-0006', 'active', NOW(), NOW()),

-- Fisioterapeutas
('prof-fisio-001', '11111111-1111-1111-1111-111111111111', 'Luciana', 'Almeida', 'ft.almeida@vittacare.local', 'professional', 'fisioterapia', 'CREFITO-3 12345', '(11) 99999-0007', 'active', NOW(), NOW()),
('prof-fisio-002', '11111111-1111-1111-1111-111111111111', 'Rafael', 'Rodrigues', 'ft.rodrigues@vittacare.local', 'professional', 'fisioterapia', 'CREFITO-3 12346', '(11) 99999-0008', 'active', NOW(), NOW()),
('prof-fisio-003', '11111111-1111-1111-1111-111111111111', 'Camila', 'Martins', 'ft.martins@vittacare.local', 'professional', 'fisioterapia', 'CREFITO-3 12347', '(11) 99999-0009', 'active', NOW(), NOW()),

-- Fonoaudiólogos
('prof-fono-001', '11111111-1111-1111-1111-111111111111', 'Juliana', 'Pereira', 'fga.pereira@vittacare.local', 'professional', 'fonoaudiologia', 'CRFa-2 6789', '(11) 99999-0010', 'active', NOW(), NOW()),
('prof-fono-002', '11111111-1111-1111-1111-111111111111', 'Fernanda', 'Gomes', 'fga.gomes@vittacare.local', 'professional', 'fonoaudiologia', 'CRFa-2 6790', '(11) 99999-0011', 'active', NOW(), NOW()),
('prof-fono-003', '11111111-1111-1111-1111-111111111111', 'Gabriela', 'Barbosa', 'fga.barbosa@vittacare.local', 'professional', 'fonoaudiologia', 'CRFa-2 6791', '(11) 99999-0012', 'active', NOW(), NOW()),

-- Radiologistas
('prof-radio-001', '11111111-1111-1111-1111-111111111111', 'Eduardo', 'Carvalho', 'dr.carvalho@vittacare.local', 'professional', 'radiologia', 'CRM-SP 98765', '(11) 99999-0013', 'active', NOW(), NOW()),
('prof-radio-002', '11111111-1111-1111-1111-111111111111', 'Beatriz', 'Azevedo', 'dra.azevedo@vittacare.local', 'professional', 'radiologia', 'CRM-SP 98766', '(11) 99999-0014', 'active', NOW(), NOW()),
('prof-radio-003', '11111111-1111-1111-1111-111111111111', 'André', 'Mendes', 'dr.mendes@vittacare.local', 'professional', 'radiologia', 'CRM-SP 98767', '(11) 99999-0015', 'active', NOW(), NOW())

ON CONFLICT (id) DO NOTHING;

-- =====================================================
-- PACIENTES DE TESTE (20 pacientes)
-- =====================================================
INSERT INTO patients (id, tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address_street, address_number, address_neighborhood, address_city, address_state, address_zipcode, active, created_at, updated_at)
VALUES
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'João', 'Silva', '123.456.789-01', '1985-03-15', 'M', '(11) 98765-4321', 'joao.silva@email.com', 'Rua das Flores', '123', 'Centro', 'São Paulo', 'SP', '01234-567', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Maria', 'Santos', '234.567.890-12', '1990-07-22', 'F', '(11) 98765-4322', 'maria.santos@email.com', 'Av. Paulista', '456', 'Bela Vista', 'São Paulo', 'SP', '01310-100', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Pedro', 'Costa', '345.678.901-23', '1978-11-08', 'M', '(11) 98765-4323', 'pedro.costa@email.com', 'Rua Augusta', '789', 'Consolação', 'São Paulo', 'SP', '01305-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Ana', 'Oliveira', '456.789.012-34', '1995-02-14', 'F', '(11) 98765-4324', 'ana.oliveira@email.com', 'Rua Oscar Freire', '321', 'Jardins', 'São Paulo', 'SP', '01426-001', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Carlos', 'Lima', '567.890.123-45', '1982-09-30', 'M', '(11) 98765-4325', 'carlos.lima@email.com', 'Rua da Consolação', '654', 'Consolação', 'São Paulo', 'SP', '01302-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Fernanda', 'Pereira', '678.901.234-56', '1988-12-05', 'F', '(11) 98765-4326', 'fernanda.pereira@email.com', 'Av. Faria Lima', '987', 'Itaim Bibi', 'São Paulo', 'SP', '04538-132', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Roberto', 'Almeida', '789.012.345-67', '1975-06-18', 'M', '(11) 98765-4327', 'roberto.almeida@email.com', 'Rua Haddock Lobo', '147', 'Cerqueira César', 'São Paulo', 'SP', '01414-001', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Juliana', 'Rodrigues', '890.123.456-78', '1992-04-25', 'F', '(11) 98765-4328', 'juliana.rodrigues@email.com', 'Rua Pamplona', '258', 'Jardim Paulista', 'São Paulo', 'SP', '01405-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Marcos', 'Ferreira', '901.234.567-89', '1980-08-12', 'M', '(11) 98765-4329', 'marcos.ferreira@email.com', 'Av. Rebouças', '369', 'Pinheiros', 'São Paulo', 'SP', '05402-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Camila', 'Martins', '012.345.678-90', '1987-01-09', 'F', '(11) 98765-4330', 'camila.martins@email.com', 'Rua Teodoro Sampaio', '741', 'Pinheiros', 'São Paulo', 'SP', '05405-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Ricardo', 'Gomes', '123.456.789-02', '1983-10-27', 'M', '(11) 98765-4331', 'ricardo.gomes@email.com', 'Rua Cardeal Arcoverde', '852', 'Pinheiros', 'São Paulo', 'SP', '05407-002', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Patrícia', 'Barbosa', '234.567.890-13', '1991-05-16', 'F', '(11) 98765-4332', 'patricia.barbosa@email.com', 'Av. Europa', '963', 'Jardim Europa', 'São Paulo', 'SP', '01449-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Gustavo', 'Carvalho', '345.678.901-24', '1979-12-03', 'M', '(11) 98765-4333', 'gustavo.carvalho@email.com', 'Rua Estados Unidos', '159', 'Jardins', 'São Paulo', 'SP', '01427-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Luciana', 'Azevedo', '456.789.012-35', '1986-07-21', 'F', '(11) 98765-4334', 'luciana.azevedo@email.com', 'Al. Lorena', '357', 'Jardins', 'São Paulo', 'SP', '01424-001', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Eduardo', 'Mendes', '567.890.123-46', '1984-03-28', 'M', '(11) 98765-4335', 'eduardo.mendes@email.com', 'Rua Bela Cintra', '468', 'Consolação', 'São Paulo', 'SP', '01415-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Gabriela', 'Nascimento', '678.901.234-57', '1993-11-14', 'F', '(11) 98765-4336', 'gabriela.nascimento@email.com', 'Rua João Cachoeira', '579', 'Itaim Bibi', 'São Paulo', 'SP', '04535-012', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Felipe', 'Dias', '789.012.345-68', '1981-08-07', 'M', '(11) 98765-4337', 'felipe.dias@email.com', 'Av. Cidade Jardim', '680', 'Itaim Bibi', 'São Paulo', 'SP', '04583-050', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Renata', 'Moreira', '890.123.456-79', '1989-02-19', 'F', '(11) 98765-4338', 'renata.moreira@email.com', 'Rua Leopoldo Couto Magalhães Jr.', '791', 'Itaim Bibi', 'São Paulo', 'SP', '04542-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Thiago', 'Ribeiro', '901.234.567-80', '1977-09-23', 'M', '(11) 98765-4339', 'thiago.ribeiro@email.com', 'Av. Juscelino Kubitschek', '802', 'Vila Olímpia', 'São Paulo', 'SP', '04543-000', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'Bianca', 'Teixeira', '012.345.678-91', '1994-06-11', 'F', '(11) 98765-4340', 'bianca.teixeira@email.com', 'Rua Funchal', '913', 'Vila Olímpia', 'São Paulo', 'SP', '04551-060', true, NOW(), NOW());

-- =====================================================
-- CENTRO DE RESULTADOS AUTOMÁTICO POR ESPECIALIDADE
-- =====================================================
INSERT INTO result_centers (id, tenant_id, code, name, specialty, description, active, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  CONCAT('RC_', specialty),
  CONCAT('Centro de Resultado - ', specialty),
  specialty,
  CONCAT('Centro de resultado para classificação de receitas da especialidade ', specialty),
  true,
  NOW(),
  NOW()
FROM (
  SELECT DISTINCT specialty_category as specialty 
  FROM services 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
) AS specialties;

-- =====================================================
-- CLASSIFICAÇÃO DE SERVIÇOS POR CENTRO DE RESULTADO
-- =====================================================
INSERT INTO service_classifications (id, tenant_id, service_id, result_center_id, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  s.tenant_id,
  s.id,
  rc.id,
  NOW(),
  NOW()
FROM services s
JOIN result_centers rc ON (s.specialty_category = rc.specialty AND s.tenant_id = rc.tenant_id)
WHERE s.tenant_id = '11111111-1111-1111-1111-111111111111';

-- =====================================================
-- AGENDA EXPANDIDA (30 agendamentos)
-- =====================================================

-- Obter IDs dos pacientes e profissionais para usar nos agendamentos
WITH patient_ids AS (
  SELECT id, ROW_NUMBER() OVER (ORDER BY first_name) as rn 
  FROM patients 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
  LIMIT 20
),
professional_ids AS (
  SELECT id, specialty, ROW_NUMBER() OVER (ORDER BY first_name) as rn 
  FROM profiles 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
  AND role = 'professional'
),
service_ids AS (
  SELECT id, specialty_category as specialty, ROW_NUMBER() OVER (ORDER BY name) as rn 
  FROM services 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
)

INSERT INTO appointments (id, tenant_id, patient_id, professional_id, service_id, start_time, end_time, status, notes, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  p.id,
  pr.id,
  s.id,
  (CURRENT_DATE + INTERVAL '1 day' + (schedule.day_offset || ' days')::INTERVAL + (schedule.hour_offset || ' hours')::INTERVAL)::TIMESTAMP,
  (CURRENT_DATE + INTERVAL '1 day' + (schedule.day_offset || ' days')::INTERVAL + (schedule.hour_offset || ' hours')::INTERVAL + INTERVAL '1 hour')::TIMESTAMP,
  CASE WHEN schedule.day_offset < 0 THEN 'completed' ELSE 'scheduled' END,
  'Agendamento de demonstração',
  NOW(),
  NOW()
FROM patient_ids p
CROSS JOIN (
  SELECT 1 as day_offset, 9 as hour_offset UNION ALL
  SELECT 1, 10 UNION ALL SELECT 1, 14 UNION ALL SELECT 1, 15 UNION ALL SELECT 1, 16 UNION ALL
  SELECT 2, 8 UNION ALL SELECT 2, 9 UNION ALL SELECT 2, 11 UNION ALL SELECT 2, 14 UNION ALL SELECT 2, 16 UNION ALL
  SELECT 3, 9 UNION ALL SELECT 3, 10 UNION ALL SELECT 3, 15 UNION ALL SELECT 3, 16 UNION ALL SELECT 3, 17 UNION ALL
  SELECT -1, 9 UNION ALL SELECT -1, 14 UNION ALL SELECT -2, 10 UNION ALL SELECT -2, 15 UNION ALL SELECT -3, 11 UNION ALL
  SELECT 7, 8 UNION ALL SELECT 7, 14 UNION ALL SELECT 8, 9 UNION ALL SELECT 8, 15 UNION ALL SELECT 9, 10 UNION ALL
  SELECT 10, 11 UNION ALL SELECT 11, 14 UNION ALL SELECT 12, 9 UNION ALL SELECT 13, 16 UNION ALL SELECT 14, 10
) as schedule
JOIN professional_ids pr ON (pr.rn = ((p.rn - 1) % 15) + 1)
JOIN service_ids s ON (s.specialty = pr.specialty AND s.rn = 1)
LIMIT 30;

-- =====================================================
-- CATEGORIAS FINANCEIRAS E CENTROS DE CUSTO
-- =====================================================
INSERT INTO cost_centers (id, tenant_id, code, name, description, active, created_at, updated_at)
VALUES
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC001', 'Odontologia', 'Centro de custo para procedimentos odontológicos', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC002', 'Medicina', 'Centro de custo para procedimentos médicos', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC003', 'Fisioterapia', 'Centro de custo para procedimentos fisioterapêuticos', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC004', 'Fonoaudiologia', 'Centro de custo para procedimentos fonoaudiológicos', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC005', 'Radiologia', 'Centro de custo para exames radiológicos', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC006', 'Administrativo', 'Centro de custo administrativo', true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', 'CC007', 'Marketing', 'Centro de custo para marketing e divulgação', true, NOW(), NOW())

ON CONFLICT DO NOTHING;

-- =====================================================
-- CONTAS BANCÁRIAS DEMO
-- =====================================================
INSERT INTO bank_accounts (id, tenant_id, bank_code, bank_name, agency, account_number, account_type, current_balance, is_main, active, created_at, updated_at)
VALUES
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '001', 'Banco do Brasil', '1234-5', '12345678-9', 'CORRENTE', 50000.00, true, true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '033', 'Santander', '5678-9', '87654321-0', 'CORRENTE', 25000.00, false, true, NOW(), NOW()),
(gen_random_uuid(), '11111111-1111-1111-1111-111111111111', '341', 'Itaú', '9012-3', '11223344-5', 'POUPANCA', 15000.00, false, true, NOW(), NOW())

ON CONFLICT DO NOTHING;
