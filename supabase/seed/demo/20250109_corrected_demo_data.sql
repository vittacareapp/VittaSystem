-- =====================================================
-- SEED CORRIGIDO: DADOS DEMO SPRINT 0 RETENTION SYSTEM
-- Data: 09/01/2025
-- Schema: Atualizado para match com tabelas existentes
-- Especialidades: Apenas as 4 permitidas pelo constraint
-- =====================================================

-- Limpar dados demo existentes
DELETE FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';

-- =====================================================
-- PROFISSIONAIS (6 total = 2 por modalidade)
-- Usando specialty_type (não specialty)
-- =====================================================

INSERT INTO profiles (
  tenant_id, first_name, last_name, email, role, 
  specialty_type, license_number, license_state, 
  hourly_rate, commission_rate, cpf, phone, active
) VALUES
-- MODALIDADE ODONTOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Dr. Dentista', '1A', 'dr.dentista1a@vittacare.local', 'dentist', 'odontologia', 'CRO-12345-SP', 'SP', 150.00, 25.00, '11111111111', '(11) 1111-1111', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Dentista', '1B', 'dra.dentista1b@vittacare.local', 'dentist', 'odontologia', 'CRO-12346-SP', 'SP', 180.00, 30.00, '22222222222', '(11) 2222-2222', true),

-- MODALIDADE MÉDICA (2 profissionais)  
('11111111-1111-1111-1111-111111111111', 'Dr. Médico', '1A', 'dr.medico1a@vittacare.local', 'dentist', 'medicina', 'CRM-54321-SP', 'SP', 200.00, 20.00, '33333333333', '(11) 3333-3333', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Médico', '1B', 'dra.medico1b@vittacare.local', 'dentist', 'medicina', 'CRM-54322-SP', 'SP', 250.00, 15.00, '44444444444', '(11) 4444-4444', true),

-- MODALIDADE RADIOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Dr. Radiologista', '1A', 'dr.radio1a@vittacare.local', 'dentist', 'radiologia', 'CRM-98765-SP', 'SP', 300.00, 15.00, '55555555555', '(11) 5555-5555', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Radiologista', '1B', 'dra.radio1b@vittacare.local', 'dentist', 'radiologia', 'CRM-98766-SP', 'SP', 280.00, 10.00, '66666666666', '(11) 6666-6666', true);

-- =====================================================
-- PACIENTES (18 total = 3 por profissional)
-- Usando address jsonb (não address_street)
-- =====================================================

-- Obter IDs dos profissionais criados
DO $$
DECLARE 
  prof_dentista_1a_id UUID;
  prof_dentista_1b_id UUID;
  prof_medico_1a_id UUID;
  prof_medico_1b_id UUID;
  prof_radio_1a_id UUID;
  prof_radio_1b_id UUID;
BEGIN
  -- Buscar IDs dos profissionais
  SELECT id INTO prof_dentista_1a_id FROM profiles WHERE email = 'dr.dentista1a@vittacare.local';
  SELECT id INTO prof_dentista_1b_id FROM profiles WHERE email = 'dra.dentista1b@vittacare.local';
  SELECT id INTO prof_medico_1a_id FROM profiles WHERE email = 'dr.medico1a@vittacare.local';
  SELECT id INTO prof_medico_1b_id FROM profiles WHERE email = 'dra.medico1b@vittacare.local';
  SELECT id INTO prof_radio_1a_id FROM profiles WHERE email = 'dr.radio1a@vittacare.local';
  SELECT id INTO prof_radio_1b_id FROM profiles WHERE email = 'dra.radio1b@vittacare.local';

  -- PACIENTES PARA DR. DENTISTA 1A
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'João Silva', 'Santos', '11111111111', '1985-03-15', 'M', '(11) 91111-1111', 'joao.santos@email.com', '{"street": "Rua A, 123", "city": "São Paulo", "state": "SP", "zipcode": "01234-567"}'),
  ('11111111-1111-1111-1111-111111111111', 'Maria Costa', 'Lima', '22222222222', '1990-07-22', 'F', '(11) 92222-2222', 'maria.lima@email.com', '{"street": "Rua B, 456", "city": "São Paulo", "state": "SP", "zipcode": "02345-678"}'),
  ('11111111-1111-1111-1111-111111111111', 'Carlos', 'Oliveira', '33333333333', '1982-11-08', 'M', '(11) 93333-3333', 'carlos.oliveira@email.com', '{"street": "Rua C, 789", "city": "São Paulo", "state": "SP", "zipcode": "03456-789"}');

  -- PACIENTES PARA DRA. DENTISTA 1B  
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Ana', 'Ferreira', '44444444444', '1988-01-12', 'F', '(11) 94444-4444', 'ana.ferreira@email.com', '{"street": "Rua D, 321", "city": "São Paulo", "state": "SP", "zipcode": "04567-890"}'),
  ('11111111-1111-1111-1111-111111111111', 'Pedro', 'Santos', '55555555555', '1993-05-30', 'M', '(11) 95555-5555', 'pedro.santos@email.com', '{"street": "Rua E, 654", "city": "São Paulo", "state": "SP", "zipcode": "05678-901"}'),
  ('11111111-1111-1111-1111-111111111111', 'Lucia', 'Costa', '66666666666', '1986-09-18', 'F', '(11) 96666-6666', 'lucia.costa@email.com', '{"street": "Rua F, 987", "city": "São Paulo", "state": "SP", "zipcode": "06789-012"}');

  -- PACIENTES PARA DR. MÉDICO 1A
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Roberto', 'Lima', '77777777777', '1980-04-25', 'M', '(11) 97777-7777', 'roberto.lima@email.com', '{"street": "Rua G, 147", "city": "São Paulo", "state": "SP", "zipcode": "07890-123"}'),
  ('11111111-1111-1111-1111-111111111111', 'Patricia', 'Silva', '88888888888', '1992-08-14', 'F', '(11) 98888-8888', 'patricia.silva@email.com', '{"street": "Rua H, 258", "city": "São Paulo", "state": "SP", "zipcode": "08901-234"}'),
  ('11111111-1111-1111-1111-111111111111', 'Fernando', 'Costa', '99999999999', '1987-12-03', 'M', '(11) 99999-9999', 'fernando.costa@email.com', '{"street": "Rua I, 369", "city": "São Paulo", "state": "SP", "zipcode": "09012-345"}');

  -- PACIENTES PARA DRA. MÉDICO 1B
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Camila', 'Santos', '10110110110', '1991-02-17', 'F', '(11) 90101-0101', 'camila.santos@email.com', '{"street": "Rua J, 741", "city": "São Paulo", "state": "SP", "zipcode": "10123-456"}'),
  ('11111111-1111-1111-1111-111111111111', 'Ricardo', 'Oliveira', '20220220220', '1984-06-09', 'M', '(11) 90202-0202', 'ricardo.oliveira@email.com', '{"street": "Rua K, 852", "city": "São Paulo", "state": "SP", "zipcode": "11234-567"}'),
  ('11111111-1111-1111-1111-111111111111', 'Juliana', 'Lima', '30330330330', '1989-10-28', 'F', '(11) 90303-0303', 'juliana.lima@email.com', '{"street": "Rua L, 963", "city": "São Paulo", "state": "SP", "zipcode": "12345-678"}');

  -- PACIENTES PARA DR. RADIOLOGISTA 1A
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Marcos', 'Silva', '40440440440', '1983-07-11', 'M', '(11) 90404-0404', 'marcos.silva@email.com', '{"street": "Rua M, 159", "city": "São Paulo", "state": "SP", "zipcode": "13456-789"}'),
  ('11111111-1111-1111-1111-111111111111', 'Beatriz', 'Costa', '50550550550', '1994-11-05', 'F', '(11) 90505-0505', 'beatriz.costa@email.com', '{"street": "Rua N, 267", "city": "São Paulo", "state": "SP", "zipcode": "14567-890"}'),
  ('11111111-1111-1111-1111-111111111111', 'Thiago', 'Santos', '60660660660', '1981-03-19', 'M', '(11) 90606-0606', 'thiago.santos@email.com', '{"street": "Rua O, 375", "city": "São Paulo", "state": "SP", "zipcode": "15678-901"}');

  -- PACIENTES PARA DRA. RADIOLOGISTA 1B
  INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
  ('11111111-1111-1111-1111-111111111111', 'Renata', 'Lima', '70770770770', '1986-05-23', 'F', '(11) 90707-0707', 'renata.lima@email.com', '{"street": "Rua P, 483", "city": "São Paulo", "state": "SP", "zipcode": "16789-012"}'),
  ('11111111-1111-1111-1111-111111111111', 'Lucas', 'Oliveira', '80880880880', '1995-09-07', 'M', '(11) 90808-0808', 'lucas.oliveira@email.com', '{"street": "Rua Q, 591", "city": "São Paulo", "state": "SP", "zipcode": "17890-123"}'),
  ('11111111-1111-1111-1111-111111111111', 'Fernanda', 'Silva', '90990990990', '1990-01-15', 'F', '(11) 90909-0909', 'fernanda.silva@email.com', '{"street": "Rua R, 639", "city": "São Paulo", "state": "SP", "zipcode": "18901-234"}');

  -- =====================================================
  -- AGENDAMENTOS (18 total = 3 por profissional)
  -- Com serviços específicos por modalidade
  -- =====================================================

  -- Buscar IDs de serviços por modalidade
  DECLARE
    service_consulta_odonto_id UUID;
    service_restauracao_id UUID;
    service_endodontia_id UUID;
    service_consulta_medica_id UUID;
    service_exame_clinico_id UUID;
    service_procedimento_amb_id UUID;
    service_radiografia_id UUID;
    service_tomografia_id UUID;
    service_ressonancia_id UUID;
  BEGIN

    -- Serviços Odontológicos
    SELECT id INTO service_consulta_odonto_id FROM services WHERE tuss_code = '31101012' AND tenant_id = '11111111-1111-1111-1111-111111111111';
    SELECT id INTO service_restauracao_id FROM services WHERE tuss_code = '31102017' AND tenant_id = '11111111-1111-1111-1111-111111111111';
    SELECT id INTO service_endodontia_id FROM services WHERE tuss_code = '31104011' AND tenant_id = '11111111-1111-1111-1111-111111111111';
    
    -- Serviços Médicos (usar códigos genéricos se não existirem específicos)
    SELECT id INTO service_consulta_medica_id FROM services WHERE specialty_category = 'medicina' AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;
    SELECT id INTO service_exame_clinico_id FROM services WHERE specialty_category = 'medicina' AND reference_price < 100 AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;
    SELECT id INTO service_procedimento_amb_id FROM services WHERE specialty_category = 'medicina' AND reference_price > 150 AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;
    
    -- Serviços Radiológicos
    SELECT id INTO service_radiografia_id FROM services WHERE specialty_category = 'radiologia' AND reference_price < 100 AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;
    SELECT id INTO service_tomografia_id FROM services WHERE specialty_category = 'radiologia' AND reference_price BETWEEN 300 AND 400 AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;
    SELECT id INTO service_ressonancia_id FROM services WHERE specialty_category = 'radiologia' AND reference_price > 600 AND tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1;

    -- AGENDAMENTOS DR. DENTISTA 1A (com pacientes correspondentes)
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes) 
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_dentista_1a_id,
      p.id,
      CASE 
        WHEN p.first_name = 'João Silva' THEN service_consulta_odonto_id
        WHEN p.first_name = 'Maria Costa' THEN service_restauracao_id
        WHEN p.first_name = 'Carlos' THEN service_endodontia_id
      END,
      CURRENT_DATE + INTERVAL '1 day',
      '09:00:00',
      60,
      'scheduled',
      'Agendamento demo - Dr. Dentista 1A'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('João Silva', 'Maria Costa', 'Carlos');

    -- AGENDAMENTOS DRA. DENTISTA 1B
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes)
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_dentista_1b_id,
      p.id,
      CASE 
        WHEN p.first_name = 'Ana' THEN service_consulta_odonto_id
        WHEN p.first_name = 'Pedro' THEN service_restauracao_id
        WHEN p.first_name = 'Lucia' THEN service_endodontia_id
      END,
      CURRENT_DATE + INTERVAL '2 day',
      '14:00:00',
      60,
      'scheduled',
      'Agendamento demo - Dra. Dentista 1B'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('Ana', 'Pedro', 'Lucia');

    -- AGENDAMENTOS DR. MÉDICO 1A  
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes)
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_medico_1a_id,
      p.id,
      CASE 
        WHEN p.first_name = 'Roberto' THEN COALESCE(service_consulta_medica_id, service_consulta_odonto_id)
        WHEN p.first_name = 'Patricia' THEN COALESCE(service_exame_clinico_id, service_restauracao_id)
        WHEN p.first_name = 'Fernando' THEN COALESCE(service_procedimento_amb_id, service_endodontia_id)
      END,
      CURRENT_DATE + INTERVAL '3 day',
      '10:30:00',
      45,
      'scheduled',
      'Agendamento demo - Dr. Médico 1A'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('Roberto', 'Patricia', 'Fernando');

    -- AGENDAMENTOS DRA. MÉDICO 1B
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes)
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_medico_1b_id,
      p.id,
      CASE 
        WHEN p.first_name = 'Camila' THEN COALESCE(service_consulta_medica_id, service_consulta_odonto_id)
        WHEN p.first_name = 'Ricardo' THEN COALESCE(service_exame_clinico_id, service_restauracao_id)
        WHEN p.first_name = 'Juliana' THEN COALESCE(service_procedimento_amb_id, service_endodontia_id)
      END,
      CURRENT_DATE + INTERVAL '4 day',
      '15:15:00',
      30,
      'scheduled',
      'Agendamento demo - Dra. Médico 1B'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('Camila', 'Ricardo', 'Juliana');

    -- AGENDAMENTOS DR. RADIOLOGISTA 1A
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes)
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_radio_1a_id,
      p.id,
      CASE 
        WHEN p.first_name = 'Marcos' THEN COALESCE(service_radiografia_id, service_consulta_odonto_id)
        WHEN p.first_name = 'Beatriz' THEN COALESCE(service_tomografia_id, service_restauracao_id)
        WHEN p.first_name = 'Thiago' THEN COALESCE(service_ressonancia_id, service_endodontia_id)
      END,
      CURRENT_DATE + INTERVAL '5 day',
      '08:00:00',
      90,
      'scheduled',
      'Agendamento demo - Dr. Radiologista 1A'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('Marcos', 'Beatriz', 'Thiago');

    -- AGENDAMENTOS DRA. RADIOLOGISTA 1B
    INSERT INTO appointments (tenant_id, professional_id, patient_id, service_id, appointment_date, appointment_time, duration_minutes, status, notes)
    SELECT 
      '11111111-1111-1111-1111-111111111111',
      prof_radio_1b_id,
      p.id,
      CASE 
        WHEN p.first_name = 'Renata' THEN COALESCE(service_radiografia_id, service_consulta_odonto_id)
        WHEN p.first_name = 'Lucas' THEN COALESCE(service_tomografia_id, service_restauracao_id)
        WHEN p.first_name = 'Fernanda' THEN COALESCE(service_ressonancia_id, service_endodontia_id)
      END,
      CURRENT_DATE + INTERVAL '6 day',
      '16:30:00',
      120,
      'scheduled',
      'Agendamento demo - Dra. Radiologista 1B'
    FROM patients p 
    WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111' 
    AND p.first_name IN ('Renata', 'Lucas', 'Fernanda');

  END;
END $$;

-- =====================================================
-- RESUMO DOS DADOS CRIADOS
-- =====================================================
SELECT 'RESUMO DADOS CRIADOS:' as resultado;
SELECT 'Profissionais: ' || COUNT(*) as total FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';
SELECT 'Pacientes: ' || COUNT(*) as total FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
SELECT 'Agendamentos: ' || COUNT(*) as total FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
SELECT 'Serviços disponíveis: ' || COUNT(*) as total FROM services WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
