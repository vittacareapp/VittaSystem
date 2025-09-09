-- Restaurar dados básicos do tesouro
INSERT INTO tenants (id, name, cnpj, email, phone, address, active) VALUES 
('00000000-0000-0000-0000-000000000001', 'VittaSystem Clinical Default', '00.000.000/0001-00', 'admin@demo.local', '(11) 0000-0000', 'Endereço da Clínica', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO profiles (id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state, cpf, phone, email, active, professional_type, status) VALUES 
('00000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000001', 'Admin', 'Sistema Demo', 'ADMIN', 'administracao', 'ADMIN-001', 'SP', '00000000000', '(11) 0000-0000', 'admin@demo.local', true, 'dentist', 'active'),
('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000001', 'Dr. Dentista', 'Demo 1', 'professional', 'odontologia', 'CRO-SP-12345', 'SP', '12345678901', '(11) 99999-9999', 'dentista1@demo.local', true, 'dentist', 'active'),
('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000001', 'Dr. Dentista', 'Demo 2', 'professional', 'odontologia', 'CRO-SP-54321', 'SP', '98765432100', '(11) 98888-7777', 'dentista2@demo.local', true, 'dentist', 'active'),
('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000001', 'Dr. Médico', 'Demo 1', 'professional', 'medicina', 'CRM-SP-22222', 'SP', '22233344455', '(11) 96666-5555', 'medico1@demo.local', true, 'doctor', 'active'),
('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000001', 'Dra. Fisioterapeuta', 'Demo 1', 'professional', 'fisioterapia', 'CREFITO-SP-11111', 'SP', '11122233344', '(11) 97777-6666', 'fisio1@demo.local', true, 'physiotherapist', 'active'),
('66666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000001', 'Dra. Psicóloga', 'Demo 1', 'professional', 'psicologia', 'CRP-SP-33333', 'SP', '33344455566', '(11) 95555-4444', 'psico1@demo.local', true, 'psychologist', 'active')
ON CONFLICT (id) DO NOTHING;

-- Work schedule para os profissionais
UPDATE profiles SET work_schedule = '{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "sunday": {"active": false}}'
WHERE role IN ('professional', 'dentist') AND work_schedule IS NULL;
