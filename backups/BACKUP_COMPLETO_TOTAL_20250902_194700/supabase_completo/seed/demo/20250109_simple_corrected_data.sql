-- =====================================================
-- SEED SIMPLIFICADO: SPRINT 0 RETENTION SYSTEM  
-- Data: 09/01/2025
-- Schema: 100% compatível com tabelas existentes
-- Foco: Base mínima para sistema de retenção
-- =====================================================

-- Limpeza segura (sem cascade issues)
DELETE FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';

-- =====================================================
-- PROFISSIONAIS (6 total = 2 por modalidade)
-- =====================================================

INSERT INTO profiles (
  tenant_id, first_name, last_name, email, role, 
  specialty_type, license_number, license_state, 
  hourly_rate, commission_rate, cpf, phone, active
) VALUES
-- ODONTOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Dr. Dentista', '1A', 'dr.dentista1a@vittacare.local', 'dentist', 'odontologia', 'CRO-12345-SP', 'SP', 150.00, 25.00, '11111111111', '(11) 1111-1111', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Dentista', '1B', 'dra.dentista1b@vittacare.local', 'dentist', 'odontologia', 'CRO-12346-SP', 'SP', 180.00, 30.00, '22222222222', '(11) 2222-2222', true),

-- MÉDICA (2 profissionais)  
('11111111-1111-1111-1111-111111111111', 'Dr. Médico', '1A', 'dr.medico1a@vittacare.local', 'dentist', 'medicina', 'CRM-54321-SP', 'SP', 200.00, 20.00, '33333333333', '(11) 3333-3333', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Médico', '1B', 'dra.medico1b@vittacare.local', 'dentist', 'medicina', 'CRM-54322-SP', 'SP', 250.00, 15.00, '44444444444', '(11) 4444-4444', true),

-- RADIOLÓGICA (2 profissionais)
('11111111-1111-1111-1111-111111111111', 'Dr. Radiologista', '1A', 'dr.radio1a@vittacare.local', 'dentist', 'radiologia', 'CRM-98765-SP', 'SP', 300.00, 15.00, '55555555555', '(11) 5555-5555', true),
('11111111-1111-1111-1111-111111111111', 'Dra. Radiologista', '1B', 'dra.radio1b@vittacare.local', 'dentist', 'radiologia', 'CRM-98766-SP', 'SP', 280.00, 10.00, '66666666666', '(11) 6666-6666', true);

-- =====================================================
-- PACIENTES (18 total = 3 por profissional)
-- =====================================================

INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, address) VALUES
-- Para Dr. Dentista 1A (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'João Silva', 'Santos', '11111111111', '1985-03-15', 'M', '(11) 91111-1111', 'joao.santos@email.com', '{"street": "Rua A, 123", "city": "São Paulo", "state": "SP", "zipcode": "01234-567"}'),
('11111111-1111-1111-1111-111111111111', 'Maria Costa', 'Lima', '22222222222', '1990-07-22', 'F', '(11) 92222-2222', 'maria.lima@email.com', '{"street": "Rua B, 456", "city": "São Paulo", "state": "SP", "zipcode": "02345-678"}'),
('11111111-1111-1111-1111-111111111111', 'Carlos', 'Oliveira', '33333333333', '1982-11-08', 'M', '(11) 93333-3333', 'carlos.oliveira@email.com', '{"street": "Rua C, 789", "city": "São Paulo", "state": "SP", "zipcode": "03456-789"}'),

-- Para Dra. Dentista 1B (3 pacientes)  
('11111111-1111-1111-1111-111111111111', 'Ana', 'Ferreira', '44444444444', '1988-01-12', 'F', '(11) 94444-4444', 'ana.ferreira@email.com', '{"street": "Rua D, 321", "city": "São Paulo", "state": "SP", "zipcode": "04567-890"}'),
('11111111-1111-1111-1111-111111111111', 'Pedro', 'Santos', '55555555555', '1993-05-30', 'M', '(11) 95555-5555', 'pedro.santos@email.com', '{"street": "Rua E, 654", "city": "São Paulo", "state": "SP", "zipcode": "05678-901"}'),
('11111111-1111-1111-1111-111111111111', 'Lucia', 'Costa', '66666666666', '1986-09-18', 'F', '(11) 96666-6666', 'lucia.costa@email.com', '{"street": "Rua F, 987", "city": "São Paulo", "state": "SP", "zipcode": "06789-012"}'),

-- Para Dr. Médico 1A (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Roberto', 'Lima', '77777777777', '1980-04-25', 'M', '(11) 97777-7777', 'roberto.lima@email.com', '{"street": "Rua G, 147", "city": "São Paulo", "state": "SP", "zipcode": "07890-123"}'),
('11111111-1111-1111-1111-111111111111', 'Patricia', 'Silva', '88888888888', '1992-08-14', 'F', '(11) 98888-8888', 'patricia.silva@email.com', '{"street": "Rua H, 258", "city": "São Paulo", "state": "SP", "zipcode": "08901-234"}'),
('11111111-1111-1111-1111-111111111111', 'Fernando', 'Costa', '99999999999', '1987-12-03', 'M', '(11) 99999-9999', 'fernando.costa@email.com', '{"street": "Rua I, 369", "city": "São Paulo", "state": "SP", "zipcode": "09012-345"}'),

-- Para Dra. Médico 1B (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Camila', 'Santos', '10110110110', '1991-02-17', 'F', '(11) 90101-0101', 'camila.santos@email.com', '{"street": "Rua J, 741", "city": "São Paulo", "state": "SP", "zipcode": "10123-456"}'),
('11111111-1111-1111-1111-111111111111', 'Ricardo', 'Oliveira', '20220220220', '1984-06-09', 'M', '(11) 90202-0202', 'ricardo.oliveira@email.com', '{"street": "Rua K, 852", "city": "São Paulo", "state": "SP", "zipcode": "11234-567"}'),
('11111111-1111-1111-1111-111111111111', 'Juliana', 'Lima', '30330330330', '1989-10-28', 'F', '(11) 90303-0303', 'juliana.lima@email.com', '{"street": "Rua L, 963", "city": "São Paulo", "state": "SP", "zipcode": "12345-678"}'),

-- Para Dr. Radiologista 1A (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Marcos', 'Silva', '40440440440', '1983-07-11', 'M', '(11) 90404-0404', 'marcos.silva@email.com', '{"street": "Rua M, 159", "city": "São Paulo", "state": "SP", "zipcode": "13456-789"}'),
('11111111-1111-1111-1111-111111111111', 'Beatriz', 'Costa', '50550550550', '1994-11-05', 'F', '(11) 90505-0505', 'beatriz.costa@email.com', '{"street": "Rua N, 267", "city": "São Paulo", "state": "SP", "zipcode": "14567-890"}'),
('11111111-1111-1111-1111-111111111111', 'Thiago', 'Santos', '60660660660', '1981-03-19', 'M', '(11) 90606-0606', 'thiago.santos@email.com', '{"street": "Rua O, 375", "city": "São Paulo", "state": "SP", "zipcode": "15678-901"}'),

-- Para Dra. Radiologista 1B (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Renata', 'Lima', '70770770770', '1986-05-23', 'F', '(11) 90707-0707', 'renata.lima@email.com', '{"street": "Rua P, 483", "city": "São Paulo", "state": "SP", "zipcode": "16789-012"}'),
('11111111-1111-1111-1111-111111111111', 'Lucas', 'Oliveira', '80880880880', '1995-09-07', 'M', '(11) 90808-0808', 'lucas.oliveira@email.com', '{"street": "Rua Q, 591", "city": "São Paulo", "state": "SP", "zipcode": "17890-123"}'),
('11111111-1111-1111-1111-111111111111', 'Fernanda', 'Silva', '90990990990', '1990-01-15', 'F', '(11) 90909-0909', 'fernanda.silva@email.com', '{"street": "Rua R, 639", "city": "São Paulo", "state": "SP", "zipcode": "18901-234"}');

-- =====================================================
-- AGENDAMENTOS SIMPLIFICADOS (18 total)
-- Usando dentist_id e start_time/end_time corretos
-- =====================================================

INSERT INTO appointments (
  tenant_id, patient_id, dentist_id, title, description, 
  start_time, end_time, status, type, price
)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  p.id,
  prof.id,
  'Consulta ' || prof.specialty_type,
  'Consulta com ' || prof.first_name || ' ' || prof.last_name,
  CURRENT_TIMESTAMP + INTERVAL '1 day' + (ROW_NUMBER() OVER() * INTERVAL '2 hours'),
  CURRENT_TIMESTAMP + INTERVAL '1 day' + (ROW_NUMBER() OVER() * INTERVAL '2 hours') + INTERVAL '1 hour',
  'scheduled',
  'consultation',
  CASE prof.specialty_type 
    WHEN 'odontologia' THEN 120.00
    WHEN 'medicina' THEN 150.00
    WHEN 'radiologia' THEN 200.00
  END
FROM patients p
CROSS JOIN profiles prof
WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111'
AND prof.tenant_id = '11111111-1111-1111-1111-111111111111'
AND prof.role = 'dentist'
AND (
  -- Cada profissional com 3 pacientes específicos
  (prof.email = 'dr.dentista1a@vittacare.local' AND p.first_name IN ('João Silva', 'Maria Costa', 'Carlos')) OR
  (prof.email = 'dra.dentista1b@vittacare.local' AND p.first_name IN ('Ana', 'Pedro', 'Lucia')) OR
  (prof.email = 'dr.medico1a@vittacare.local' AND p.first_name IN ('Roberto', 'Patricia', 'Fernando')) OR
  (prof.email = 'dra.medico1b@vittacare.local' AND p.first_name IN ('Camila', 'Ricardo', 'Juliana')) OR
  (prof.email = 'dr.radio1a@vittacare.local' AND p.first_name IN ('Marcos', 'Beatriz', 'Thiago')) OR
  (prof.email = 'dra.radio1b@vittacare.local' AND p.first_name IN ('Renata', 'Lucas', 'Fernanda'))
);

-- =====================================================
-- VALIDAÇÃO DOS DADOS CRIADOS
-- =====================================================
SELECT '=== RESUMO SPRINT 0 DADOS ===' as resultado;
SELECT 'Profissionais criados: ' || COUNT(*) as total FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';
SELECT 'Pacientes criados: ' || COUNT(*) as total FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
SELECT 'Agendamentos criados: ' || COUNT(*) as total FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
SELECT 'Serviços TUSS disponíveis: ' || COUNT(*) as total FROM services WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Validação por modalidade
SELECT 'PROFISSIONAIS POR MODALIDADE:' as resultado;
SELECT specialty_type, COUNT(*) as total, 
       STRING_AGG(first_name || ' ' || last_name, ', ') as nomes
FROM profiles 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist'
GROUP BY specialty_type
ORDER BY specialty_type;
