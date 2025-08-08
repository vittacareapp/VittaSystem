/*
  # VittaCare - Dados Completos para Testes e Validação
  
  1. Profissionais por Segmento
    - Dentista Geral, Ortodontista, Implantodontista, Periodontista
    - Auxiliares e Recepcionistas
    
  2. Pacientes Diversos
    - Diferentes idades, condições, tratamentos
    
  3. Modelos de Contratos
    - Templates para diferentes tipos de tratamento
    
  4. Dados Relacionais Completos
    - Agendamentos, Tratamentos, Orçamentos, Financeiro
*/

-- Pré-criar usuários em auth.users e users para os perfis abaixo
DO $$ BEGIN
  PERFORM 1 FROM auth.users WHERE id = '33333333-3333-3333-3333-333333333333';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('33333333-3333-3333-3333-333333333333', 'carlos.mendes@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '33333333-3333-3333-3333-333333333333';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('33333333-3333-3333-3333-333333333333', 'carlos.mendes@clinicasaojoao.com.br', now(), now());
  END IF;

  PERFORM 1 FROM auth.users WHERE id = '44444444-4444-4444-4444-444444444444';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('44444444-4444-4444-4444-444444444444', 'ana.rodrigues@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '44444444-4444-4444-4444-444444444444';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('44444444-4444-4444-4444-444444444444', 'ana.rodrigues@clinicasaojoao.com.br', now(), now());
  END IF;

  PERFORM 1 FROM auth.users WHERE id = '55555555-5555-5555-5555-555555555555';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('55555555-5555-5555-5555-555555555555', 'roberto.silva@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '55555555-5555-5555-5555-555555555555';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('55555555-5555-5555-5555-555555555555', 'roberto.silva@clinicasaojoao.com.br', now(), now());
  END IF;

  PERFORM 1 FROM auth.users WHERE id = '66666666-6666-6666-6666-666666666666';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('66666666-6666-6666-6666-666666666666', 'fernanda.lima@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '66666666-6666-6666-6666-666666666666';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('66666666-6666-6666-6666-666666666666', 'fernanda.lima@clinicasaojoao.com.br', now(), now());
  END IF;

  PERFORM 1 FROM auth.users WHERE id = '77777777-7777-7777-7777-777777777777';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('77777777-7777-7777-7777-777777777777', 'mariana.santos@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '77777777-7777-7777-7777-777777777777';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('77777777-7777-7777-7777-777777777777', 'mariana.santos@clinicasaojoao.com.br', now(), now());
  END IF;

  PERFORM 1 FROM auth.users WHERE id = '88888888-8888-8888-8888-888888888888';
  IF NOT FOUND THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('88888888-8888-8888-8888-888888888888', 'juliana.costa@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  PERFORM 1 FROM public.users WHERE id = '88888888-8888-8888-8888-888888888888';
  IF NOT FOUND THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('88888888-8888-8888-8888-888888888888', 'juliana.costa@clinicasaojoao.com.br', now(), now());
  END IF;
END $$;

-- =============================================
-- PROFISSIONAIS POR SEGMENTO
-- =============================================

-- Dentista Geral (Admin)
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'Dr. Carlos',
  'Mendes',
  'admin',
  'dentist',
  'CRO-SP-54321',
  'SP',
  ARRAY['Odontologia Geral', 'Clínica Geral', 'Urgências'],
  '{
    "monday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "08:00", "end": "12:00", "active": true},
    "sunday": {"active": false}
  }',
  180.00,
  15.0,
  '98765432100',
  '(11) 98888-7777',
  'carlos.mendes@clinicasaojoao.com.br',
  'dentist',
  '{
    "clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"],
    "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Ortodontista
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'Dra. Ana',
  'Rodrigues',
  'professional',
  'dentist',
  'CRO-SP-11111',
  'SP',
  ARRAY['Ortodontia', 'Ortopedia Facial', 'Alinhadores'],
  '{
    "monday": {"start": "09:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "09:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "09:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "09:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "09:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "08:00", "end": "12:00", "active": true},
    "sunday": {"active": false}
  }',
  220.00,
  18.0,
  '11122233344',
  '(11) 97777-6666',
  'ana.rodrigues@clinicasaojoao.com.br',
  'dentist',
  '{
    "clinical": ["patients", "appointments", "orthodontic", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["quotes", "contracts"],
    "management": []
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Implantodontista
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '55555555-5555-5555-5555-555555555555',
  '11111111-1111-1111-1111-111111111111',
  'Dr. Roberto',
  'Silva',
  'professional',
  'dentist',
  'CRO-SP-22222',
  'SP',
  ARRAY['Implantodontia', 'Cirurgia Oral', 'Enxertos Ósseos'],
  '{
    "monday": {"start": "08:00", "end": "16:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "08:00", "end": "16:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "08:00", "end": "16:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "08:00", "end": "16:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "08:00", "end": "16:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"active": false},
    "sunday": {"active": false}
  }',
  280.00,
  20.0,
  '22233344455',
  '(11) 96666-5555',
  'roberto.silva@clinicasaojoao.com.br',
  'dentist',
  '{
    "clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["quotes", "contracts"],
    "management": []
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Periodontista
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '66666666-6666-6666-6666-666666666666',
  '11111111-1111-1111-1111-111111111111',
  'Dra. Fernanda',
  'Lima',
  'professional',
  'dentist',
  'CRO-SP-33333',
  'SP',
  ARRAY['Periodontia', 'Cirurgia Periodontal', 'Enxertos Gengivais'],
  '{
    "monday": {"start": "14:00", "end": "20:00", "active": true},
    "tuesday": {"start": "14:00", "end": "20:00", "active": true},
    "wednesday": {"start": "14:00", "end": "20:00", "active": true},
    "thursday": {"start": "14:00", "end": "20:00", "active": true},
    "friday": {"start": "14:00", "end": "20:00", "active": true},
    "saturday": {"start": "08:00", "end": "14:00", "active": true},
    "sunday": {"active": false}
  }',
  200.00,
  16.0,
  '33344455566',
  '(11) 95555-4444',
  'fernanda.lima@clinicasaojoao.com.br',
  'dentist',
  '{
    "clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["quotes"],
    "management": []
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Auxiliar de Saúde Bucal
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '77777777-7777-7777-7777-777777777777',
  '11111111-1111-1111-1111-111111111111',
  'Mariana',
  'Santos',
  'assistant',
  'assistant',
  'ASB-SP-001',
  'SP',
  ARRAY['Auxiliar de Saúde Bucal', 'Instrumentação', 'Esterilização'],
  '{
    "monday": {"start": "07:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "07:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "07:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "07:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "07:00", "end": "17:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "07:00", "end": "13:00", "active": true},
    "sunday": {"active": false}
  }',
  35.00,
  5.0,
  '44455566677',
  '(11) 94444-3333',
  'mariana.santos@clinicasaojoao.com.br',
  'assistant',
  '{
    "clinical": ["appointments", "patients"],
    "financial": [],
    "management": []
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Recepcionista
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state,
  specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email,
  professional_type, module_permissions, status, active
) VALUES (
  '88888888-8888-8888-8888-888888888888',
  '11111111-1111-1111-1111-111111111111',
  'Juliana',
  'Costa',
  'receptionist',
  'receptionist',
  NULL,
  'SP',
  ARRAY['Atendimento ao Cliente', 'Agendamento', 'Financeiro'],
  '{
    "monday": {"start": "07:30", "end": "17:30", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "07:30", "end": "17:30", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "07:30", "end": "17:30", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "07:30", "end": "17:30", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "07:30", "end": "17:30", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "07:30", "end": "12:30", "active": true},
    "sunday": {"active": false}
  }',
  25.00,
  3.0,
  '55566677788',
  '(11) 93333-2222',
  'juliana.costa@clinicasaojoao.com.br',
  'receptionist',
  '{
    "clinical": ["appointments", "patients"],
    "financial": ["accounts_receivable", "cash_flow"],
    "management": []
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- =============================================
-- PACIENTES DIVERSOS PARA TESTES
-- =============================================

INSERT INTO patients (
  tenant_id, first_name, last_name, cpf, rg, birth_date, gender, phone, email,
  address, emergency_contact, medical_history, status
) VALUES

-- Paciente 1 - Jovem para ortodontia
('11111111-1111-1111-1111-111111111111', 'Lucas', 'Ferreira', '12312312312', '12.345.678-1', '2005-08-15', 'M', '(11) 91111-2222', 'lucas.ferreira@email.com',
 '{"street": "Rua das Palmeiras, 456", "city": "São Paulo", "state": "SP", "zip": "01234-567", "neighborhood": "Vila Madalena"}',
 '{"name": "Maria Ferreira", "relationship": "Mãe", "phone": "(11) 92222-3333"}',
 '{"allergies": [], "medications": [], "conditions": [], "orthodontic_need": true}',
 'active'),

-- Paciente 2 - Adulto para implante
('11111111-1111-1111-1111-111111111111', 'Sandra', 'Almeida', '23423423423', '23.456.789-2', '1978-03-22', 'F', '(11) 93333-4444', 'sandra.almeida@email.com',
 '{"street": "Av. Faria Lima, 789", "city": "São Paulo", "state": "SP", "zip": "04567-890", "neighborhood": "Itaim Bibi"}',
 '{"name": "Carlos Almeida", "relationship": "Marido", "phone": "(11) 94444-5555"}',
 '{"allergies": ["Penicilina"], "medications": ["Losartana 50mg"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "implant_candidate": true}',
 'active'),

-- Paciente 3 - Criança para odontopediatria
('11111111-1111-1111-1111-111111111111', 'Sofia', 'Ribeiro', '34534534534', '34.567.890-3', '2015-12-10', 'F', '(11) 95555-6666', 'sofia.ribeiro@email.com',
 '{"street": "Rua dos Girassóis, 321", "city": "São Paulo", "state": "SP", "zip": "05678-901", "neighborhood": "Morumbi"}',
 '{"name": "Patricia Ribeiro", "relationship": "Mãe", "phone": "(11) 96666-7777"}',
 '{"allergies": ["Látex"], "medications": [], "conditions": [], "pediatric_patient": true}',
 'active'),

-- Paciente 4 - Idoso para prótese
('11111111-1111-1111-1111-111111111111', 'José', 'Oliveira', '45645645645', '45.678.901-4', '1945-05-18', 'M', '(11) 97777-8888', 'jose.oliveira@email.com',
 '{"street": "Rua das Acácias, 654", "city": "São Paulo", "state": "SP", "zip": "06789-012", "neighborhood": "Tatuapé"}',
 '{"name": "Maria Oliveira", "relationship": "Esposa", "phone": "(11) 98888-9999"}',
 '{"allergies": [], "medications": ["Atenolol 25mg", "AAS 100mg"], "conditions": ["Hipertensão", "Cardiopatia"], "prosthesis_need": true}',
 'active'),

-- Paciente 5 - Jovem adulto para estética
('11111111-1111-1111-1111-111111111111', 'Camila', 'Martins', '56756756756', '56.789.012-5', '1992-09-30', 'F', '(11) 99999-0000', 'camila.martins@email.com',
 '{"street": "Av. Paulista, 1500", "city": "São Paulo", "state": "SP", "zip": "01310-100", "neighborhood": "Bela Vista"}',
 '{"name": "Roberto Martins", "relationship": "Pai", "phone": "(11) 90000-1111"}',
 '{"allergies": [], "medications": [], "conditions": [], "aesthetic_interest": true}',
 'active'),

-- Paciente 6 - Adulto para periodontia
('11111111-1111-1111-1111-111111111111', 'Ricardo', 'Lima', '67867867867', '67.890.123-6', '1985-11-12', 'M', '(11) 91111-0000', 'ricardo.lima@email.com',
 '{"street": "Rua Augusta, 2000", "city": "São Paulo", "state": "SP", "zip": "01305-100", "neighborhood": "Consolação"}',
 '{"name": "Ana Lima", "relationship": "Esposa", "phone": "(11) 92222-1111"}',
 '{"allergies": [], "medications": [], "conditions": [], "periodontal_disease": true}',
 'active'),

-- Paciente 7 - Emergência
('11111111-1111-1111-1111-111111111111', 'Fernando', 'Santos', '78978978978', '78.901.234-7', '1988-07-25', 'M', '(11) 93333-0000', 'fernando.santos@email.com',
 '{"street": "Rua do Bosque, 888", "city": "São Paulo", "state": "SP", "zip": "04567-123", "neighborhood": "Vila Olímpia"}',
 '{"name": "Carla Santos", "relationship": "Esposa", "phone": "(11) 94444-0000"}',
 '{"allergies": ["Ibuprofeno"], "medications": [], "conditions": [], "emergency_patient": true}',
 'active'),

-- Paciente 8 - Paciente VIP
('11111111-1111-1111-1111-111111111111', 'Patricia', 'Mendes', '89089089089', '89.012.345-8', '1975-01-08', 'F', '(11) 95555-0000', 'patricia.mendes@email.com',
 '{"street": "Rua Oscar Freire, 1200", "city": "São Paulo", "state": "SP", "zip": "01426-001", "neighborhood": "Jardins"}',
 '{"name": "Eduardo Mendes", "relationship": "Marido", "phone": "(11) 96666-0000"}',
 '{"allergies": [], "medications": ["Vitamina D"], "conditions": [], "vip_patient": true}',
 'active')

ON CONFLICT DO NOTHING;

-- =============================================
-- MODELOS DE CONTRATOS
-- =============================================

-- Template de Contrato - Ortodontia
INSERT INTO contracts (
  tenant_id, customer_id, template_id, contract_number, title, content, total_value,
  start_date, end_date, status, variables_data, created_by
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  NULL, -- Template, sem cliente específico
  gen_random_uuid(),
  'TEMPLATE_ORTODONTIA',
  'Contrato de Tratamento Ortodôntico',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS - ORTODONTIA

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Tratamento ortodôntico completo conforme plano de tratamento apresentado.

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

PRAZO: {{treatment_duration}} meses

RESPONSABILIDADES DO PACIENTE:
- Comparecer às consultas mensais
- Seguir as orientações do ortodontista
- Manter higiene adequada do aparelho

RESPONSABILIDADES DA CLÍNICA:
- Fornecer tratamento ortodôntico de qualidade
- Realizar ajustes mensais
- Orientar sobre cuidados

GARANTIA: 12 meses após término do tratamento ativo.

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}',
  0.00, -- Valor será preenchido por tratamento
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '24 months',
  'RASCUNHO',
  '{
    "template_type": "ortodontia",
    "variables": [
      "patient_name", "patient_cpf", "patient_address",
      "clinic_name", "clinic_cnpj", "clinic_cro",
      "total_value", "payment_terms", "treatment_duration",
      "contract_date", "doctor_name", "doctor_cro"
    ]
  }',
  '22222222-2222-2222-2222-222222222222'
) ON CONFLICT (tenant_id, contract_number) DO NOTHING;

-- Template de Contrato - Implantodontia
INSERT INTO contracts (
  tenant_id, customer_id, template_id, contract_number, title, content, total_value,
  start_date, end_date, status, variables_data, created_by
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  NULL,
  gen_random_uuid(),
  'TEMPLATE_IMPLANTE',
  'Contrato de Implante Dentário',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS - IMPLANTODONTIA

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Implante dentário osteointegrado com prótese conforme planejamento.

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

ETAPAS DO TRATAMENTO:
1. Cirurgia de implante
2. Período de osseointegração (3-6 meses)
3. Confecção e instalação da prótese

GARANTIAS:
- Implante: 5 anos
- Prótese: 2 anos

CONTRAINDICAÇÕES:
- Gravidez
- Doenças sistêmicas descompensadas
- Tabagismo excessivo

O paciente declara estar ciente dos riscos e benefícios do tratamento.

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}',
  0.00,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '12 months',
  'RASCUNHO',
  '{
    "template_type": "implantodontia",
    "variables": [
      "patient_name", "patient_cpf", "patient_address",
      "clinic_name", "clinic_cnpj", "clinic_cro",
      "total_value", "payment_terms",
      "contract_date", "doctor_name", "doctor_cro"
    ]
  }',
  '22222222-2222-2222-2222-222222222222'
) ON CONFLICT (tenant_id, contract_number) DO NOTHING;

-- Template de Contrato - Tratamento Geral
INSERT INTO contracts (
  tenant_id, customer_id, template_id, contract_number, title, content, total_value,
  start_date, end_date, status, variables_data, created_by
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  NULL,
  gen_random_uuid(),
  'TEMPLATE_GERAL',
  'Contrato de Tratamento Odontológico Geral',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Prestação de serviços odontológicos conforme plano de tratamento.

PROCEDIMENTOS INCLUSOS:
{{procedures_list}}

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

PRAZO DE EXECUÇÃO: {{treatment_duration}}

TERMOS GERAIS:
- Todos os materiais utilizados são de primeira qualidade
- Garantia conforme tabela específica por procedimento
- Reagendamento com 24h de antecedência
- Tolerância de 15 minutos de atraso

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}',
  0.00,
  CURRENT_DATE,
  CURRENT_DATE + INTERVAL '6 months',
  'RASCUNHO',
  '{
    "template_type": "geral",
    "variables": [
      "patient_name", "patient_cpf", "patient_address",
      "clinic_name", "clinic_cnpj", "clinic_cro",
      "procedures_list", "total_value", "payment_terms",
      "treatment_duration", "contract_date", "doctor_name", "doctor_cro"
    ]
  }',
  '22222222-2222-2222-2222-222222222222'
) ON CONFLICT (tenant_id, contract_number) DO NOTHING;

-- =============================================
-- AGENDAMENTOS EXEMPLO
-- =============================================

-- Buscar IDs dos pacientes e profissionais
DO $$
DECLARE
  patient_lucas_id uuid;
  patient_sandra_id uuid;
  patient_sofia_id uuid;
  patient_jose_id uuid;
  patient_camila_id uuid;
  patient_ricardo_id uuid;
  patient_fernando_id uuid;
  patient_patricia_id uuid;
  
  dentist_joao_id uuid := '22222222-2222-2222-2222-222222222222';
  dentist_carlos_id uuid := '33333333-3333-3333-3333-333333333333';
  orthodontist_ana_id uuid := '44444444-4444-4444-4444-444444444444';
  implantologist_roberto_id uuid := '55555555-5555-5555-5555-555555555555';
  periodontist_fernanda_id uuid := '66666666-6666-6666-6666-666666666666';
BEGIN
  -- Buscar IDs dos pacientes
  SELECT id INTO patient_lucas_id FROM patients WHERE cpf = '12312312312' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_sandra_id FROM patients WHERE cpf = '23423423423' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_sofia_id FROM patients WHERE cpf = '34534534534' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_jose_id FROM patients WHERE cpf = '45645645645' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_camila_id FROM patients WHERE cpf = '56756756756' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_ricardo_id FROM patients WHERE cpf = '67867867867' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_fernando_id FROM patients WHERE cpf = '78978978978' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_patricia_id FROM patients WHERE cpf = '89089089089' AND tenant_id = '11111111-1111-1111-1111-111111111111';

  -- Agendamentos para hoje e próximos dias
  INSERT INTO appointments (tenant_id, patient_id, dentist_id, title, description, start_time, end_time, status, type, price) VALUES
  
  -- Hoje
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 'Consulta Ortodôntica Inicial', 'Primeira consulta para avaliação ortodôntica', CURRENT_DATE + TIME '09:00', CURRENT_DATE + TIME '10:00', 'scheduled', 'consultation', 450.00),
  ('11111111-1111-1111-1111-111111111111', patient_sandra_id, implantologist_roberto_id, 'Avaliação para Implante', 'Consulta para planejamento de implante dentário', CURRENT_DATE + TIME '10:30', CURRENT_DATE + TIME '11:30', 'scheduled', 'consultation', 280.00),
  ('11111111-1111-1111-1111-111111111111', patient_sofia_id, dentist_carlos_id, 'Consulta Odontopediátrica', 'Primeira consulta odontológica da criança', CURRENT_DATE + TIME '14:00', CURRENT_DATE + TIME '14:45', 'scheduled', 'pediatric', 120.00),
  ('11111111-1111-1111-1111-111111111111', patient_fernando_id, dentist_joao_id, 'Urgência - Dor de Dente', 'Atendimento de urgência por dor intensa', CURRENT_DATE + TIME '16:00', CURRENT_DATE + TIME '16:45', 'scheduled', 'emergency', 150.00),
  
  -- Amanhã
  ('11111111-1111-1111-1111-111111111111', patient_jose_id, dentist_carlos_id, 'Consulta para Prótese', 'Avaliação para confecção de prótese total', CURRENT_DATE + 1 + TIME '08:00', CURRENT_DATE + 1 + TIME '09:00', 'scheduled', 'consultation', 120.00),
  ('11111111-1111-1111-1111-111111111111', patient_camila_id, dentist_joao_id, 'Clareamento Dental', 'Sessão de clareamento em consultório', CURRENT_DATE + 1 + TIME '10:00', CURRENT_DATE + 1 + TIME '11:30', 'scheduled', 'aesthetic', 650.00),
  ('11111111-1111-1111-1111-111111111111', patient_ricardo_id, periodontist_fernanda_id, 'Raspagem Periodontal', 'Tratamento periodontal - primeira sessão', CURRENT_DATE + 1 + TIME '15:00', CURRENT_DATE + 1 + TIME '16:00', 'scheduled', 'treatment', 200.00),
  ('11111111-1111-1111-1111-111111111111', patient_patricia_id, orthodontist_ana_id, 'Manutenção Ortodôntica', 'Consulta mensal de manutenção', CURRENT_DATE + 1 + TIME '16:30', CURRENT_DATE + 1 + TIME '17:00', 'scheduled', 'maintenance', 220.00),
  
  -- Próxima semana
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 'Instalação de Aparelho', 'Instalação do aparelho ortodôntico fixo', CURRENT_DATE + 7 + TIME '09:00', CURRENT_DATE + 7 + TIME '11:00', 'scheduled', 'treatment', 1800.00),
  ('11111111-1111-1111-1111-111111111111', patient_sandra_id, implantologist_roberto_id, 'Cirurgia de Implante', 'Cirurgia para instalação de implante', CURRENT_DATE + 7 + TIME '14:00', CURRENT_DATE + 7 + TIME '15:30', 'scheduled', 'surgery', 2500.00)
  
  ON CONFLICT DO NOTHING;
END $$;

-- =============================================
-- REGISTROS DE ODONTOGRAMA EXEMPLO
-- =============================================

-- Registros para alguns pacientes
DO $$
DECLARE
  patient_lucas_id uuid;
  patient_sandra_id uuid;
  patient_ricardo_id uuid;
  dentist_joao_id uuid := '22222222-2222-2222-2222-222222222222';
  orthodontist_ana_id uuid := '44444444-4444-4444-4444-444444444444';
  periodontist_fernanda_id uuid := '66666666-6666-6666-6666-666666666666';
BEGIN
  -- Buscar IDs dos pacientes
  SELECT id INTO patient_lucas_id FROM patients WHERE cpf = '12312312312' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_sandra_id FROM patients WHERE cpf = '23423423423' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO patient_ricardo_id FROM patients WHERE cpf = '67867867867' AND tenant_id = '11111111-1111-1111-1111-111111111111';

  -- Registros para Lucas (ortodontia)
  INSERT INTO odontogram_entries (tenant_id, patient_id, dentist_id, tooth_number, surface, condition, procedure, date_recorded) VALUES
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 11, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 12, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 13, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 21, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 22, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_lucas_id, orthodontist_ana_id, 23, NULL, 'Saudável', 'Avaliação ortodôntica', CURRENT_DATE - 1),
  
  -- Registros para Sandra (implante)
  ('11111111-1111-1111-1111-111111111111', patient_sandra_id, dentist_joao_id, 16, NULL, 'Ausente', 'Dente perdido - candidato a implante', CURRENT_DATE - 2),
  ('11111111-1111-1111-1111-111111111111', patient_sandra_id, dentist_joao_id, 15, 'D', 'Cárie', 'Cárie distal - necessita restauração', CURRENT_DATE - 2),
  ('11111111-1111-1111-1111-111111111111', patient_sandra_id, dentist_joao_id, 17, 'O', 'Restauração', 'Restauração oclusal em amálgama', CURRENT_DATE - 30),
  
  -- Registros para Ricardo (periodontia)
  ('11111111-1111-1111-1111-111111111111', patient_ricardo_id, periodontist_fernanda_id, 31, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_ricardo_id, periodontist_fernanda_id, 32, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_ricardo_id, periodontist_fernanda_id, 41, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', CURRENT_DATE - 1),
  ('11111111-1111-1111-1111-111111111111', patient_ricardo_id, periodontist_fernanda_id, 42, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', CURRENT_DATE - 1)
  
  ON CONFLICT DO NOTHING;
END $$;

-- =============================================
-- ORÇAMENTOS EXEMPLO
-- =============================================

-- Orçamento para tratamento ortodôntico
DO $$
DECLARE
  patient_lucas_id uuid;
  orthodontist_ana_id uuid := '44444444-4444-4444-4444-444444444444';
  quote_id uuid;
  service_orthodontic_id uuid;
  service_maintenance_id uuid;
BEGIN
  SELECT id INTO patient_lucas_id FROM patients WHERE cpf = '12312312312' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO service_orthodontic_id FROM services WHERE tuss_code = '31201024' AND tenant_id IS NULL;
  SELECT id INTO service_maintenance_id FROM services WHERE tuss_code = '31201032' AND tenant_id IS NULL;

  INSERT INTO quotes (
    tenant_id, patient_id, professional_id, quote_number, title, description,
    subtotal, discount_percent, discount_amount, total_amount,
    payment_method, installments_count, down_payment, installment_value,
    issue_date, validity_date, status, terms_conditions
  ) VALUES (
    '11111111-1111-1111-1111-111111111111',
    patient_lucas_id,
    orthodontist_ana_id,
    'ORC-001-2025',
    'Orçamento - Tratamento Ortodôntico Completo',
    'Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses',
    6080.00,
    10.0,
    608.00,
    5472.00,
    'Cartão de crédito em 24x',
    24,
    500.00,
    207.17,
    CURRENT_DATE,
    CURRENT_DATE + 30,
    'ENVIADO',
    'Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.'
  ) RETURNING id INTO quote_id;

  -- Itens do orçamento
  INSERT INTO quote_items (tenant_id, quote_id, service_id, description, quantity, unit_price, total_price, sequence_order) VALUES
  ('11111111-1111-1111-1111-111111111111', quote_id, service_orthodontic_id, 'Instalação de aparelho ortodôntico fixo', 1, 1800.00, 1800.00, 1),
  ('11111111-1111-1111-1111-111111111111', quote_id, service_maintenance_id, 'Manutenção ortodôntica mensal (24 sessões)', 24, 220.00, 5280.00, 2);
END $$;

-- =============================================
-- CONTAS A RECEBER EXEMPLO
-- =============================================

-- Buscar IDs necessários e criar contas a receber
DO $$
DECLARE
  customer_id uuid;
  cost_center_id uuid;
  category_id uuid;
BEGIN
  -- Buscar customer correspondente ao paciente Lucas
  SELECT c.id INTO customer_id 
  FROM customers c 
  JOIN patients p ON p.cpf = c.document 
  WHERE p.cpf = '12312312312' AND c.tenant_id = '11111111-1111-1111-1111-111111111111';
  
  -- Se não existe, criar customer
  IF customer_id IS NULL THEN
    INSERT INTO customers (tenant_id, name, document, document_type, email, phone, active)
    SELECT '11111111-1111-1111-1111-111111111111', 
           p.first_name || ' ' || p.last_name,
           p.cpf,
           'CPF',
           p.email,
           p.phone,
           true
    FROM patients p 
    WHERE p.cpf = '12312312312' AND p.tenant_id = '11111111-1111-1111-1111-111111111111'
    RETURNING id INTO customer_id;
  END IF;

  SELECT id INTO cost_center_id FROM cost_centers WHERE code = '004' AND tenant_id = '11111111-1111-1111-1111-111111111111';
  SELECT id INTO category_id FROM financial_categories WHERE name = 'Ortodontia' AND tenant_id = '11111111-1111-1111-1111-111111111111';

  -- Criar conta a receber para o tratamento ortodôntico
  INSERT INTO accounts_receivable (
    tenant_id, customer_id, cost_center_id, financial_category_id,
    document_number, description, total_amount, received_amount, remaining_amount,
    installments_count, issue_date, due_date, status
  ) VALUES (
    '11111111-1111-1111-1111-111111111111',
    customer_id,
    cost_center_id,
    category_id,
    'REC-001-2025',
    'Tratamento ortodôntico - Lucas Ferreira',
    5472.00,
    500.00,
    4972.00,
    24,
    CURRENT_DATE,
    CURRENT_DATE + 30,
    'PARCIAL'
  );
END $$;

-- =============================================
-- DADOS FINAIS E LIMPEZA
-- =============================================

-- Atualizar estatísticas das tabelas
ANALYZE tenants;
ANALYZE profiles;
ANALYZE patients;
ANALYZE appointments;
ANALYZE odontogram_entries;
ANALYZE services;
ANALYZE quotes;
ANALYZE contracts;
ANALYZE accounts_receivable;

-- Log de conclusão
INSERT INTO audit_logs (
  tenant_id, action, table_name, record_id, new_values
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'SYSTEM_SETUP',
  'complete_test_data',
  gen_random_uuid(),
  json_build_object('message','Dados completos para testes inseridos com sucesso','timestamp', now())
);
