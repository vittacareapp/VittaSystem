-- =====================================================
-- SEED LGPD: TENANT MODELO - DADOS DEMO CORRIGIDOS
-- Data: 09/01/2025
-- Schema: Atualizado para nomenclatura padronizada LGPD
-- Especialidades: Apenas as 4 permitidas pelo constraint
-- IMPORTANTE: Nomes genéricos para evitar problemas LGPD
-- =====================================================

-- Limpar dados demo existentes do tenant modelo
DELETE FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';

-- =====================================================
-- PROFISSIONAIS MODELO (6 total = 2 por modalidade)
-- Nomenclatura: Profissional [N][Letra] [Especialidade]
-- =====================================================

INSERT INTO profiles (
  tenant_id, first_name, last_name, email, role, 
  specialty_type, license_number, license_state, 
  hourly_rate, commission_rate, cpf, phone, active
) VALUES
-- MODALIDADE ODONTOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Odontologia', 'profissional1a.odontologia@tenantdemo.local', 'dentist', 'odontologia', 'CRO-12345-SP', 'SP', 150.00, 25.00, '11111111111', '(11) 1111-1111', true),
('11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Odontologia', 'profissional1b.odontologia@tenantdemo.local', 'dentist', 'odontologia', 'CRO-12346-SP', 'SP', 180.00, 30.00, '22222222222', '(11) 2222-2222', true),

-- MODALIDADE MÉDICA (2 profissionais)  
('11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Medicina', 'profissional1a.medicina@tenantdemo.local', 'dentist', 'medicina', 'CRM-54321-SP', 'SP', 200.00, 20.00, '33333333333', '(11) 3333-3333', true),
('11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Medicina', 'profissional1b.medicina@tenantdemo.local', 'dentist', 'medicina', 'CRM-54322-SP', 'SP', 250.00, 15.00, '44444444444', '(11) 4444-4444', true),

-- MODALIDADE RADIOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Radiologia', 'profissional1a.radiologia@tenantdemo.local', 'dentist', 'radiologia', 'CRM-98765-SP', 'SP', 300.00, 15.00, '55555555555', '(11) 5555-5555', true),
('11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Radiologia', 'profissional1b.radiologia@tenantdemo.local', 'dentist', 'radiologia', 'CRM-98766-SP', 'SP', 280.00, 10.00, '66666666666', '(11) 6666-6666', true);

-- =====================================================
-- PACIENTES MODELO (18 total = 3 por profissional)
-- Nomenclatura: Paciente [N][Letra] [Área]
-- =====================================================

-- Obter IDs dos profissionais criados
DO $$
DECLARE 
  prof_odonto_1a_id UUID;
  prof_odonto_1b_id UUID;
  prof_medicina_1a_id UUID;
  prof_medicina_1b_id UUID;
  prof_radio_1a_id UUID;
  prof_radio_1b_id UUID;
BEGIN
  -- Buscar IDs dos profissionais modelo
  SELECT id INTO prof_odonto_1a_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1a.odontologia@tenantdemo.local';
  SELECT id INTO prof_odonto_1b_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1b.odontologia@tenantdemo.local';
  SELECT id INTO prof_medicina_1a_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1a.medicina@tenantdemo.local';
  SELECT id INTO prof_medicina_1b_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1b.medicina@tenantdemo.local';
  SELECT id INTO prof_radio_1a_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1a.radiologia@tenantdemo.local';
  SELECT id INTO prof_radio_1b_id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND email = 'profissional1b.radiologia@tenantdemo.local';

  -- PACIENTES ODONTOLOGIA (6 pacientes)
  INSERT INTO patients (
    tenant_id, first_name, last_name, email, phone, cpf, birth_date, 
    gender, address, emergency_contact, insurance_info, preferred_professional_id
  ) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Paciente 1A', 'Odontologia', 'paciente1a.odontologia@tenantdemo.local', '(11) 91111-1111', '00000000111', '1985-01-15', 'Masculino', '{"street": "Rua Modelo 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', '{"name": "Contato 1A", "phone": "(11) 91111-0000"}', '{"plan": "Unimed", "number": "111111111"}', prof_odonto_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 1B', 'Odontologia', 'paciente1b.odontologia@tenantdemo.local', '(11) 92222-2222', '00000000222', '1990-02-20', 'Feminino', '{"street": "Rua Modelo 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', '{"name": "Contato 1B", "phone": "(11) 92222-0000"}', '{"plan": "Bradesco", "number": "222222222"}', prof_odonto_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 1C', 'Odontologia', 'paciente1c.odontologia@tenantdemo.local', '(11) 93333-3333', '00000000333', '1987-03-25', 'Masculino', '{"street": "Rua Modelo 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', '{"name": "Contato 1C", "phone": "(11) 93333-0000"}', '{"plan": "Particular", "number": ""}', prof_odonto_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 2A', 'Odontologia', 'paciente2a.odontologia@tenantdemo.local', '(11) 94444-4444', '00000000444', '1992-04-10', 'Feminino', '{"street": "Rua Modelo 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', '{"name": "Contato 2A", "phone": "(11) 94444-0000"}', '{"plan": "SulAmérica", "number": "444444444"}', prof_odonto_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 2B', 'Odontologia', 'paciente2b.odontologia@tenantdemo.local', '(11) 95555-5555', '00000000555', '1988-05-15', 'Masculino', '{"street": "Rua Modelo 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', '{"name": "Contato 2B", "phone": "(11) 95555-0000"}', '{"plan": "Amil", "number": "555555555"}', prof_odonto_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 2C', 'Odontologia', 'paciente2c.odontologia@tenantdemo.local', '(11) 96666-6666', '00000000666', '1993-06-20', 'Feminino', '{"street": "Rua Modelo 666", "city": "São Paulo", "state": "SP", "zip": "06666-666"}', '{"name": "Contato 2C", "phone": "(11) 96666-0000"}', '{"plan": "Particular", "number": ""}', prof_odonto_1b_id),

  -- PACIENTES MEDICINA (6 pacientes)
  ('11111111-1111-1111-1111-111111111111', 'Paciente 3A', 'Medicina', 'paciente3a.medicina@tenantdemo.local', '(11) 97777-7777', '00000000777', '1986-07-25', 'Masculino', '{"street": "Rua Modelo 777", "city": "São Paulo", "state": "SP", "zip": "07777-777"}', '{"name": "Contato 3A", "phone": "(11) 97777-0000"}', '{"plan": "Unimed", "number": "777777777"}', prof_medicina_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 3B', 'Medicina', 'paciente3b.medicina@tenantdemo.local', '(11) 98888-8888', '00000000888', '1991-08-30', 'Feminino', '{"street": "Rua Modelo 888", "city": "São Paulo", "state": "SP", "zip": "08888-888"}', '{"name": "Contato 3B", "phone": "(11) 98888-0000"}', '{"plan": "Bradesco", "number": "888888888"}', prof_medicina_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 3C', 'Medicina', 'paciente3c.medicina@tenantdemo.local', '(11) 99999-9999', '00000000999', '1989-09-05', 'Masculino', '{"street": "Rua Modelo 999", "city": "São Paulo", "state": "SP", "zip": "09999-999"}', '{"name": "Contato 3C", "phone": "(11) 99999-0000"}', '{"plan": "SulAmérica", "number": "999999999"}', prof_medicina_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 4A', 'Medicina', 'paciente4a.medicina@tenantdemo.local', '(11) 91010-1010', '00000001000', '1994-10-10', 'Feminino', '{"street": "Rua Modelo 1000", "city": "São Paulo", "state": "SP", "zip": "10000-000"}', '{"name": "Contato 4A", "phone": "(11) 91010-0000"}', '{"plan": "Amil", "number": "101010101"}', prof_medicina_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 4B', 'Medicina', 'paciente4b.medicina@tenantdemo.local', '(11) 91111-1212', '00000001111', '1987-11-15', 'Masculino', '{"street": "Rua Modelo 1111", "city": "São Paulo", "state": "SP", "zip": "11111-111"}', '{"name": "Contato 4B", "phone": "(11) 91111-0000"}', '{"plan": "Particular", "number": ""}', prof_medicina_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 4C', 'Medicina', 'paciente4c.medicina@tenantdemo.local', '(11) 91212-1313', '00000001212', '1995-12-20', 'Feminino', '{"street": "Rua Modelo 1212", "city": "São Paulo", "state": "SP", "zip": "12121-212"}', '{"name": "Contato 4C", "phone": "(11) 91212-0000"}', '{"plan": "Unimed", "number": "121212121"}', prof_medicina_1b_id),

  -- PACIENTES RADIOLOGIA (6 pacientes)
  ('11111111-1111-1111-1111-111111111111', 'Paciente 5A', 'Radiologia', 'paciente5a.radiologia@tenantdemo.local', '(11) 91313-1414', '00000001313', '1988-01-25', 'Masculino', '{"street": "Rua Modelo 1313", "city": "São Paulo", "state": "SP", "zip": "13131-313"}', '{"name": "Contato 5A", "phone": "(11) 91313-0000"}', '{"plan": "Bradesco", "number": "131313131"}', prof_radio_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 5B', 'Radiologia', 'paciente5b.radiologia@tenantdemo.local', '(11) 91414-1515', '00000001414', '1992-02-28', 'Feminino', '{"street": "Rua Modelo 1414", "city": "São Paulo", "state": "SP", "zip": "14141-414"}', '{"name": "Contato 5B", "phone": "(11) 91414-0000"}', '{"plan": "SulAmérica", "number": "141414141"}', prof_radio_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 5C', 'Radiologia', 'paciente5c.radiologia@tenantdemo.local', '(11) 91515-1616', '00000001515', '1990-03-30', 'Masculino', '{"street": "Rua Modelo 1515", "city": "São Paulo", "state": "SP", "zip": "15151-515"}', '{"name": "Contato 5C", "phone": "(11) 91515-0000"}', '{"plan": "Amil", "number": "151515151"}', prof_radio_1a_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 6A', 'Radiologia', 'paciente6a.radiologia@tenantdemo.local', '(11) 91616-1717', '00000001616', '1987-04-15', 'Feminino', '{"street": "Rua Modelo 1616", "city": "São Paulo", "state": "SP", "zip": "16161-616"}', '{"name": "Contato 6A", "phone": "(11) 91616-0000"}', '{"plan": "Particular", "number": ""}', prof_radio_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 6B', 'Radiologia', 'paciente6b.radiologia@tenantdemo.local', '(11) 91717-1818', '00000001717', '1993-05-20', 'Masculino', '{"street": "Rua Modelo 1717", "city": "São Paulo", "state": "SP", "zip": "17171-717"}', '{"name": "Contato 6B", "phone": "(11) 91717-0000"}', '{"plan": "Unimed", "number": "171717171"}', prof_radio_1b_id),
  ('11111111-1111-1111-1111-111111111111', 'Paciente 6C', 'Radiologia', 'paciente6c.radiologia@tenantdemo.local', '(11) 91818-1919', '00000001818', '1989-06-25', 'Feminino', '{"street": "Rua Modelo 1818", "city": "São Paulo", "state": "SP", "zip": "18181-818"}', '{"name": "Contato 6C", "phone": "(11) 91818-0000"}', '{"plan": "Bradesco", "number": "181818181"}', prof_radio_1b_id);

  -- =====================================================
  -- AGENDAMENTOS MODELO (18 total = 1 por paciente)
  -- =====================================================

  -- Criar agendamentos básicos para cada paciente
  INSERT INTO appointments (
    tenant_id, patient_id, professional_id, appointment_date, duration, 
    service, status, notes, created_at
  )
  SELECT 
    p.tenant_id,
    p.id as patient_id,
    p.preferred_professional_id,
    CURRENT_DATE + INTERVAL '1 day' + (ROW_NUMBER() OVER()) * INTERVAL '1 hour' as appointment_date,
    60 as duration,
    CASE 
      WHEN p.last_name = 'Odontologia' THEN 'Consulta Odontológica'
      WHEN p.last_name = 'Medicina' THEN 'Consulta Médica'
      WHEN p.last_name = 'Radiologia' THEN 'Exame Radiológico'
    END as service,
    'scheduled' as status,
    'Agendamento modelo para ' || p.first_name || ' ' || p.last_name as notes,
    CURRENT_TIMESTAMP as created_at
  FROM patients p 
  WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111';

END $$;
