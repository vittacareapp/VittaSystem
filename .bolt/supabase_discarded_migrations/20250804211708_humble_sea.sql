/*
  # Inserir Dados de Teste Completos

  1. Dados de Teste
    - Tenant demo (Clínica São João)
    - Profissional teste (Dr. João Silva)
    - Paciente teste (Maria Santos)
    - Serviços TUSS básicos
    - Agendamento de exemplo
    - Contrato de exemplo

  2. Configurações
    - Permissões completas para admin
    - Dados fiscais válidos
    - Relacionamentos corretos
*/

-- Inserir tenant demo
INSERT INTO tenants (
  id,
  name,
  cnpj,
  email,
  phone,
  address,
  settings,
  onboarding_completed,
  plan,
  active
) VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Clínica São João',
  '12.345.678/0001-90',
  'contato@clinicasaojoao.com.br',
  '(11) 3456-7890',
  '{"street": "Rua das Flores, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}',
  '{"specialty_focus": ["Odontologia Geral", "Ortodontia"], "operating_hours": {"monday": {"start": "08:00", "end": "18:00", "active": true}}}',
  true,
  'premium',
  true
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = now();

-- Inserir perfil admin demo
INSERT INTO profiles (
  id,
  tenant_id,
  first_name,
  last_name,
  email,
  role,
  professional_type,
  module_permissions,
  cpf,
  phone,
  status
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  '11111111-1111-1111-1111-111111111111',
  'Admin',
  'Demo',
  'admin@demo.com',
  'admin',
  'dentist',
  '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings"]}',
  '12345678901',
  '(11) 99999-9999',
  'active'
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  updated_at = now();

-- Inserir profissional teste
INSERT INTO professionals (
  id,
  tenant_id,
  first_name,
  last_name,
  cpf,
  email,
  phone,
  professional_type,
  council_number,
  council_state,
  specialties,
  work_schedule,
  commission_rate,
  status
) VALUES (
  '33333333-3333-3333-3333-333333333333',
  '11111111-1111-1111-1111-111111111111',
  'João',
  'Silva',
  '98765432100',
  'joao.silva@clinica.com',
  '(11) 98765-4321',
  'dentist',
  '12345',
  'SP',
  '["Ortodontia", "Implantodontia", "Dentística"]',
  '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "17:00", "active": true}}',
  15.0,
  'active'
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  updated_at = now();

-- Inserir paciente teste
INSERT INTO patients (
  id,
  tenant_id,
  first_name,
  last_name,
  cpf,
  rg,
  birth_date,
  gender,
  phone,
  email,
  emergency_contact,
  emergency_phone,
  address,
  fiscal_data,
  medical_history,
  allergies,
  medications,
  insurance_info,
  status
) VALUES (
  '44444444-4444-4444-4444-444444444444',
  '11111111-1111-1111-1111-111111111111',
  'Maria',
  'Santos',
  '12345678901',
  '12.345.678-9',
  '1985-03-15',
  'F',
  '(11) 91234-5678',
  'maria.santos@email.com',
  'José Santos',
  '(11) 98765-4321',
  '{"street": "Rua das Rosas, 456", "number": "456", "neighborhood": "Centro", "city": "São Paulo", "state": "SP", "zip_code": "01234-567"}',
  '{"full_name": "Maria Santos", "document_type": "CPF", "document_number": "12345678901", "email_nf": "maria.santos@email.com", "phone_nf": "(11) 91234-5678"}',
  '{"chronic_diseases": "", "previous_surgeries": "", "family_history": "Diabetes tipo 2 (mãe)", "smoking": false, "alcohol": false, "observations": "Paciente colaborativa"}',
  'Penicilina',
  'Vitamina D3',
  '{"has_insurance": true, "insurance_name": "Unimed", "policy_number": "123456789", "coverage_type": "Básico", "cardholder_name": "Maria Santos", "validity_date": "2024-12-31"}',
  'active'
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  updated_at = now();

-- Inserir alguns serviços TUSS básicos
INSERT INTO services (
  id,
  tenant_id,
  tuss_code,
  cbhpm_code,
  name,
  description,
  category,
  subcategory,
  specialty_category,
  unit_price,
  clinic_price,
  reference_price,
  duration_minutes,
  complexity_level,
  requires_authorization,
  is_official,
  active
) VALUES 
(
  '55555555-5555-5555-5555-555555555555',
  '11111111-1111-1111-1111-111111111111',
  '31101012',
  '81000030',
  'Consulta odontológica inicial',
  'Primeira consulta odontológica com anamnese completa',
  'Consultas',
  'Consulta inicial',
  'odontologia',
  85.00,
  120.00,
  85.00,
  60,
  'low',
  false,
  true,
  true
),
(
  '66666666-6666-6666-6666-666666666666',
  '11111111-1111-1111-1111-111111111111',
  '31301028',
  '82000023',
  'Restauração de resina composta - uma face',
  'Restauração dentária com resina composta em uma face',
  'Dentística',
  'Restaurações diretas',
  'odontologia',
  185.00,
  250.00,
  185.00,
  60,
  'medium',
  false,
  true,
  true
),
(
  '77777777-7777-7777-7777-777777777777',
  '11111111-1111-1111-1111-111111111111',
  '31501016',
  '83000011',
  'Tratamento endodôntico em dente anterior',
  'Tratamento de canal em dente anterior',
  'Endodontia',
  'Tratamento de canal',
  'odontologia',
  485.00,
  650.00,
  485.00,
  90,
  'high',
  true,
  true,
  true
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = now();

-- Inserir agendamento teste
INSERT INTO appointments (
  id,
  tenant_id,
  patient_id,
  professional_id,
  service_id,
  title,
  description,
  start_time,
  end_time,
  status,
  type,
  room,
  price,
  observations
) VALUES (
  '88888888-8888-8888-8888-888888888888',
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  '33333333-3333-3333-3333-333333333333',
  '55555555-5555-5555-5555-555555555555',
  'Consulta Inicial - Maria Santos',
  'Primeira consulta para avaliação geral',
  (now() + interval '1 day')::timestamp,
  (now() + interval '1 day' + interval '1 hour')::timestamp,
  'scheduled',
  'consultation',
  'Consultório 1',
  120.00,
  'Paciente nova, realizar anamnese completa'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  updated_at = now();

-- Inserir contrato teste
INSERT INTO contracts (
  id,
  tenant_id,
  customer_id,
  contract_number,
  title,
  content,
  total_value,
  start_date,
  end_date,
  status,
  signature_status,
  variables_data,
  created_by
) VALUES (
  '99999999-9999-9999-9999-999999999999',
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  'CONT-2024-001',
  'Contrato de Tratamento Odontológico - Maria Santos',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: Clínica São João
CNPJ: 12.345.678/0001-90

CONTRATADO: Maria Santos
CPF: 123.456.789-01

OBJETO: Prestação de serviços odontológicos especializados.
VALOR TOTAL: R$ 2.500,00
PRAZO: 12 meses
DATA DE INÍCIO: ' || current_date || '

São Paulo, ' || current_date || '

____________________        ____________________
     CONTRATANTE                 CONTRATADO',
  2500.00,
  current_date,
  current_date + interval '12 months',
  'RASCUNHO',
  'PENDENTE',
  '{"patient_name": "Maria Santos", "patient_cpf": "123.456.789-01", "total_value": 2500.00, "duration_months": 12}',
  '22222222-2222-2222-2222-222222222222'
) ON CONFLICT (id) DO UPDATE SET
  title = EXCLUDED.title,
  updated_at = now();

-- Inserir entrada no odontograma
INSERT INTO odontogram_entries (
  id,
  tenant_id,
  patient_id,
  professional_id,
  tooth_number,
  condition,
  surface,
  treatment_description,
  treatment_date,
  notes
) VALUES (
  'aaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa',
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  '33333333-3333-3333-3333-333333333333',
  11,
  'Cárie',
  'O',
  'Cárie oclusal detectada no exame inicial',
  current_date,
  'Necessário tratamento restaurador'
) ON CONFLICT (id) DO UPDATE SET
  condition = EXCLUDED.condition,
  updated_at = now();

-- Inserir conta a receber teste
INSERT INTO accounts_receivable (
  id,
  tenant_id,
  customer_id,
  cost_center_id,
  financial_category_id,
  document_number,
  description,
  total_amount,
  received_amount,
  remaining_amount,
  installments_count,
  issue_date,
  due_date,
  status,
  observations,
  tags
) VALUES (
  'bbbbbbb-bbbb-bbbb-bbbb-bbbbbbbbbbbb',
  '11111111-1111-1111-1111-111111111111',
  '44444444-4444-4444-4444-444444444444',
  (SELECT id FROM cost_centers WHERE tenant_id = '11111111-1111-1111-1111-111111111111' LIMIT 1),
  (SELECT id FROM financial_categories WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND type = 'RECEITA' LIMIT 1),
  'REC-2024-001',
  'Consulta inicial - Maria Santos',
  120.00,
  0.00,
  120.00,
  1,
  current_date,
  current_date + interval '30 days',
  'PENDENTE',
  'Primeira consulta da paciente',
  '["consulta", "inicial"]'
) ON CONFLICT (id) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();