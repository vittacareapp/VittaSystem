-- =====================================================
-- SEED: PROFISSIONAIS SIMPLIFICADOS - TENANT MODELO
-- Data: 09/01/2025
-- Objetivo: Profissionais com UUIDs válidos para testes
-- =====================================================

-- Inserir profiles dos profissionais diretamente (sem auth.users por enquanto)
INSERT INTO public.profiles (id, tenant_id, first_name, last_name, email, role, specialty_type, license_number, phone, status, created_at, updated_at)
VALUES
-- Dentistas
('11111111-1111-1111-1111-111111110001', '11111111-1111-1111-1111-111111111111', 'Ana', 'Silva', 'dra.silva@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12345', '(11) 99999-0001', 'active', NOW(), NOW()),
('11111111-1111-1111-1111-111111110002', '11111111-1111-1111-1111-111111111111', 'Carlos', 'Santos', 'dr.santos@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12346', '(11) 99999-0002', 'active', NOW(), NOW()),
('11111111-1111-1111-1111-111111110003', '11111111-1111-1111-1111-111111111111', 'Maria', 'Costa', 'dra.costa@vittacare.local', 'professional', 'odontologia', 'CRO-SP 12347', '(11) 99999-0003', 'active', NOW(), NOW()),

-- Médicos
('11111111-1111-1111-1111-111111110004', '11111111-1111-1111-1111-111111111111', 'João', 'Oliveira', 'dr.oliveira@vittacare.local', 'professional', 'medicina', 'CRM-SP 54321', '(11) 99999-0004', 'active', NOW(), NOW()),
('11111111-1111-1111-1111-111111110005', '11111111-1111-1111-1111-111111111111', 'Patricia', 'Lima', 'dra.lima@vittacare.local', 'professional', 'medicina', 'CRM-SP 54322', '(11) 99999-0005', 'active', NOW(), NOW()),

-- Fisioterapeutas
('11111111-1111-1111-1111-111111110006', '11111111-1111-1111-1111-111111111111', 'Luciana', 'Almeida', 'ft.almeida@vittacare.local', 'professional', 'fisioterapia', 'CREFITO-SP 12345', '(11) 99999-0006', 'active', NOW(), NOW())

ON CONFLICT (id) DO NOTHING;

-- Inserir agendamentos de demonstração usando os profissionais
INSERT INTO appointments (id, tenant_id, patient_id, dentist_id, title, start_time, end_time, status, description, created_at, updated_at)
SELECT 
  gen_random_uuid(),
  '11111111-1111-1111-1111-111111111111',
  p.id,
  pr.id,
  CONCAT('Consulta ', pr.specialty_type, ' - ', p.first_name, ' ', p.last_name),
  (CURRENT_DATE + INTERVAL '1 day' + (schedule.day_offset || ' days')::INTERVAL + (schedule.hour_offset || ' hours')::INTERVAL)::TIMESTAMP,
  (CURRENT_DATE + INTERVAL '1 day' + (schedule.day_offset || ' days')::INTERVAL + (schedule.hour_offset || ' hours')::INTERVAL + INTERVAL '1 hour')::TIMESTAMP,
  CASE WHEN schedule.day_offset < 0 THEN 'completed' ELSE 'scheduled' END,
  'Agendamento de demonstração criado automaticamente',
  NOW(),
  NOW()
FROM (
  SELECT id, first_name, last_name, ROW_NUMBER() OVER (ORDER BY first_name) as rn 
  FROM patients 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
  LIMIT 10
) p
CROSS JOIN (
  SELECT 1 as day_offset, 9 as hour_offset UNION ALL
  SELECT 1, 14 UNION ALL SELECT 2, 10 UNION ALL SELECT 2, 15 UNION ALL SELECT 3, 11 UNION ALL
  SELECT -1, 9 UNION ALL SELECT -2, 14 UNION ALL SELECT -3, 10 UNION ALL SELECT 7, 15 UNION ALL SELECT 8, 9
) as schedule
JOIN (
  SELECT id, specialty_type, ROW_NUMBER() OVER (ORDER BY first_name) as rn 
  FROM profiles 
  WHERE tenant_id = '11111111-1111-1111-1111-111111111111' 
  AND role = 'professional'
) pr ON (pr.rn = ((p.rn - 1) % 6) + 1)
LIMIT 15;

-- Log da operação
INSERT INTO audit_logs (tenant_id, user_id, action, table_name, record_id, old_values, new_values, created_at) VALUES
('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'SEED_PROFESSIONALS', 'profiles', null, 
'{}', 
'{"professionals_created": 6, "specialties": ["odontologia", "medicina", "fisioterapia"]}', 
now());
