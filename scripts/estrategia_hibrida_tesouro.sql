-- ESTRATÉGIA HÍBRIDA: MANTER SERVIÇOS + CORRIGIR DADOS PESSOAIS
-- Preservar: 213 serviços, 87 contas, 10 centros, configurações
-- Corrigir: Dados pessoais para padrão LGPD

-- 1. BACKUP ATUAL ANTES DE QUALQUER COISA
-- (já foi feito pelo restore_tesouro.sh)

-- 2. CORRIGIR TENANT PARA PADRÃO DEMO
UPDATE tenants 
SET 
  name = 'VittaSystem Clinical Default',
  cnpj = '12345678000190',
  email = 'contato@demo.local',
  website = 'www.demo.local',
  phone = '(11) 99999-9999'
WHERE id = '00000000-0000-0000-0000-000000000001';

-- 3. LIMPAR DADOS PESSOAIS REAIS DOS PROFILES
DELETE FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- 4. INSERIR PROFILES DEMO LGPD
INSERT INTO profiles (id, tenant_id, first_name, last_name, email, role, professional_type, phone, work_schedule, active, created_at, updated_at) VALUES
('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000001', 'Admin', 'Sistema Demo', 'admin@demo.local', 'admin', 'admin', '(11) 99999-0001', '{"monday": {"active": true, "start": "08:00", "end": "18:00"}, "tuesday": {"active": true, "start": "08:00", "end": "18:00"}, "wednesday": {"active": true, "start": "08:00", "end": "18:00"}, "thursday": {"active": true, "start": "08:00", "end": "18:00"}, "friday": {"active": true, "start": "08:00", "end": "17:00"}, "saturday": {"active": false}, "sunday": {"active": false}}', true, now(), now()),
('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000001', 'Dr. Dentista', 'Demo 1', 'dentista1@demo.local', 'professional', 'dentist', '(11) 99999-0002', '{"monday": {"active": true, "start": "08:00", "end": "12:00", "lunch_start": "12:00", "lunch_end": "13:00", "afternoon_start": "13:00", "afternoon_end": "18:00"}, "tuesday": {"active": true, "start": "08:00", "end": "12:00", "lunch_start": "12:00", "lunch_end": "13:00", "afternoon_start": "13:00", "afternoon_end": "18:00"}, "wednesday": {"active": true, "start": "08:00", "end": "12:00", "lunch_start": "12:00", "lunch_end": "13:00", "afternoon_start": "13:00", "afternoon_end": "18:00"}, "thursday": {"active": true, "start": "08:00", "end": "12:00", "lunch_start": "12:00", "lunch_end": "13:00", "afternoon_start": "13:00", "afternoon_end": "18:00"}, "friday": {"active": true, "start": "08:00", "end": "17:00"}, "saturday": {"active": false}, "sunday": {"active": false}}', true, now(), now()),
('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000001', 'Dr. Médico', 'Demo 2', 'medico1@demo.local', 'professional', 'doctor', '(11) 99999-0003', '{"monday": {"active": true, "start": "09:00", "end": "17:00"}, "tuesday": {"active": true, "start": "09:00", "end": "17:00"}, "wednesday": {"active": true, "start": "09:00", "end": "17:00"}, "thursday": {"active": true, "start": "09:00", "end": "17:00"}, "friday": {"active": true, "start": "09:00", "end": "16:00"}, "saturday": {"active": false}, "sunday": {"active": false}}', true, now(), now()),
('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000001', 'Dra. Psicóloga', 'Demo 3', 'psicologa1@demo.local', 'professional', 'psychologist', '(11) 99999-0004', '{"monday": {"active": true, "start": "08:00", "end": "17:00"}, "tuesday": {"active": true, "start": "08:00", "end": "17:00"}, "wednesday": {"active": true, "start": "08:00", "end": "17:00"}, "thursday": {"active": true, "start": "08:00", "end": "17:00"}, "friday": {"active": true, "start": "08:00", "end": "16:00"}, "saturday": {"active": false}, "sunday": {"active": false}}', true, now(), now()),
('66666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000001', 'Secretária', 'Demo', 'secretaria@demo.local', 'receptionist', 'receptionist', '(11) 99999-0005', '{"monday": {"active": true, "start": "07:00", "end": "17:00"}, "tuesday": {"active": true, "start": "07:00", "end": "17:00"}, "wednesday": {"active": true, "start": "07:00", "end": "17:00"}, "thursday": {"active": true, "start": "07:00", "end": "17:00"}, "friday": {"active": true, "start": "07:00", "end": "16:00"}, "saturday": {"active": true, "start": "07:00", "end": "12:00"}, "sunday": {"active": false}}', true, now(), now());

-- 5. CORRIGIR USERS PARA DEMO
DELETE FROM auth.users WHERE email LIKE '%@clinicasaojoao.com.br%';

-- 6. LIMPAR PACIENTES REAIS
DELETE FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- 7. INSERIR PACIENTES DEMO LGPD
INSERT INTO patients (id, tenant_id, first_name, last_name, email, phone, cpf, birth_date, gender, address, emergency_contact, active, created_at, updated_at) VALUES
('77777777-7777-7777-7777-777777777777', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@demo.local', '(11) 99999-1001', '00000000001', '1985-01-15', 'M', '{"street": "Rua Demo, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}', '{"name": "Contato Demo", "phone": "(11) 99999-1002"}', true, now(), now()),
('88888888-8888-8888-8888-888888888888', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@demo.local', '(11) 99999-1003', '00000000002', '1990-05-20', 'F', '{"street": "Av Demo, 456", "city": "São Paulo", "state": "SP", "zip": "01234-568"}', '{"name": "Contato Demo 2", "phone": "(11) 99999-1004"}', true, now(), now()),
('99999999-9999-9999-9999-999999999999', '00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 3', 'paciente3@demo.local', '(11) 99999-1005', '00000000003', '1978-12-10', 'M', '{"street": "Rua Demo Teste, 789", "city": "São Paulo", "state": "SP", "zip": "01234-569"}', '{"name": "Contato Demo 3", "phone": "(11) 99999-1006"}', true, now(), now());

-- 8. CRIAR AGENDAMENTOS DEMO
INSERT INTO appointments (id, tenant_id, patient_id, professional_id, service_id, appointment_date, start_time, end_time, status, notes, created_at, updated_at) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa', '00000000-0000-0000-0000-000000000001', '77777777-7777-7777-7777-777777777777', '33333333-3333-3333-3333-333333333333', (SELECT id FROM services WHERE tuss_code = '31101012' LIMIT 1), CURRENT_DATE + INTERVAL '1 day', '09:00', '10:00', 'scheduled', 'Consulta inicial demo', now(), now()),
('bbbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb', '00000000-0000-0000-0000-000000000001', '88888888-8888-8888-8888-888888888888', '44444444-4444-4444-4444-444444444444', (SELECT id FROM services WHERE specialty_category = 'medicina' LIMIT 1), CURRENT_DATE + INTERVAL '2 days', '10:00', '11:00', 'scheduled', 'Consulta médica demo', now(), now());

-- 9. VALIDAÇÃO FINAL
SELECT 
  'TESOURO_HIBRIDO_CRIADO' as status,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients_demo,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles_demo,
  (SELECT COUNT(*) FROM services) as services_mantidos,
  (SELECT COUNT(*) FROM chart_of_accounts) as contas_mantidas,
  (SELECT COUNT(*) FROM cost_centers) as centros_mantidos,
  (SELECT COUNT(*) FROM appointments WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as agendamentos_demo;
