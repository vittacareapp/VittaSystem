-- =====================================================
-- SEED CONSOLIDADO FINAL - TENANT MODELO COMPLETO
-- Data: 09/01/2025 - ATUALIZADO UUID SEQUENCIAL
-- Objetivo: Aplicar TODOS os dados necessários no tenant modelo único
-- Tenant: 00000000-0000-0000-0000-000000000001 (Tenant Modelo - UUID Sequencial)
-- IMPORTANTE: Este é o ÚNICO seed que precisa ser executado
-- =====================================================

-- Limpar dados duplicados/antigos antes de inserir novos
DELETE FROM wizard_atendimentos WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM wizard_avaliacoes WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM fichas_avaliacao WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM purchase_orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== PARTE 1: DADOS LGPD COMPLEMENTARES (PACIENTES + PROFISSIONAIS) =====

-- Inserir pacientes LGPD adicionais (sem conflito com existentes)
INSERT INTO patients (
  tenant_id, first_name, last_name, email, phone, cpf, birth_date, 
  gender, address, emergency_contact, insurance, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Paciente ' || generate_series || 'A',
  'Odontologia',
  'paciente' || generate_series || 'a.odontologia@tenantdemo.local',
  '(11) 9' || LPAD(generate_series::text, 4, '0') || '-' || LPAD((generate_series + 1000)::text, 4, '0'),
  LPAD(generate_series::text, 11, '0'),
  '1985-01-01'::date + (generate_series || ' days')::interval,
  CASE WHEN generate_series % 2 = 0 THEN 'M' ELSE 'F' END,
  ('{"street": "Rua Modelo ' || generate_series || '", "city": "São Paulo", "state": "SP", "zip": "0' || generate_series || '000-000"}')::jsonb,
  ('{"name": "Contato ' || generate_series || 'A", "phone": "(11) 9' || LPAD((generate_series + 8000)::text, 4, '0') || '-0000"}')::jsonb,
  ('{"plan": "Unimed", "number": "' || generate_series || generate_series || generate_series || '"}')::jsonb,
  'active',
  NOW() - (generate_series || ' hours')::interval
FROM generate_series(4, 21) AS generate_series
WHERE NOT EXISTS (
  SELECT 1 FROM patients 
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
  AND email = 'paciente' || generate_series || 'a.odontologia@tenantdemo.local'
);

-- ===== PARTE 2: FORNECEDORES MODELO =====
INSERT INTO suppliers (
  tenant_id, name, company_name, document, document_type, email, phone, address, payment_terms, active, created_at
)
VALUES
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Materiais', 'Fornecedor 1A Materiais Odontológicos Ltda', '11111111000111', 'CNPJ', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', '30 dias', true, NOW() - INTERVAL '60 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 2A Equipamentos', 'Fornecedor 2A Equipamentos Médicos Ltda', '22222222000222', 'CNPJ', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', '45 dias', true, NOW() - INTERVAL '45 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 3A Produtos', 'Fornecedor 3A Produtos Odontológicos Ltda', '33333333000333', 'CNPJ', 'vendas@fornecedor3a.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Produtos, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', '30 dias', true, NOW() - INTERVAL '30 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 4A Laboratório', 'Fornecedor 4A Laboratório Protético Ltda', '44444444000444', 'CNPJ', 'vendas@fornecedor4a.tenantdemo.local', '(11) 4444-4444', '{"street": "Av Laboratório, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', '60 dias', true, NOW() - INTERVAL '20 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 5A Especialidades', 'Fornecedor 5A Especialidades Dentárias Ltda', '55555555000555', 'CNPJ', 'vendas@fornecedor5a.tenantdemo.local', '(11) 5555-5555', '{"street": "Rua Especialidades, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', '30 dias', true, NOW() - INTERVAL '10 days')
ON CONFLICT (tenant_id, document) DO NOTHING;

-- ===== PARTE 3: WIZARDS DE AVALIAÇÃO (18 COMPLETOS) =====
INSERT INTO wizard_avaliacoes (
  tenant_id, wizard_id, status, current_step, completed_steps,
  patient_selection, complementary_data, anamnesis_type, anamnesis_data,
  evaluation_record, odontogram_findings, treatment_plan, budget_data,
  sale_conversion, contract_generation, procedure_scheduling, created_at
)
SELECT 
  p.tenant_id,
  'WA-' || TO_CHAR(NOW(), 'YYYY-MM-DD') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
  'completed',
  11,
  ARRAY[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  jsonb_build_object(
    'patient_id', p.id,
    'patient_name', p.first_name || ' ' || p.last_name,
    'selected_at', NOW()
  ),
  jsonb_build_object(
    'cpf', p.cpf,
    'rg', '12.345.678-9',
    'profession', 'Profissional Liberal',
    'marital_status', 'Solteiro(a)'
  ),
  'completed',
  jsonb_build_object(
    'main_complaint', 'Dor no dente ' || (ROW_NUMBER() OVER() % 32 + 1),
    'symptoms', ARRAY['Dor', 'Sensibilidade'],
    'allergies', ARRAY['Nenhuma'],
    'medications', ARRAY['Nenhum'],
    'previous_treatments', 'Limpeza há 6 meses'
  ),
  jsonb_build_object(
    'diagnosis', 'Cárie no dente ' || (ROW_NUMBER() OVER() % 32 + 1),
    'findings', 'Lesão cariosa classe II',
    'photos', ARRAY['photo1.jpg', 'photo2.jpg']
  ),
  jsonb_build_object(
    'tooth_' || (ROW_NUMBER() OVER() % 32 + 1), 'Cárie classe II',
    'status', 'Necessita restauração'
  ),
  jsonb_build_object(
    'procedures', ARRAY['Restauração em resina composta'],
    'sessions', 1,
    'priority', 'Alta',
    'estimated_duration', '60 minutos'
  ),
  jsonb_build_object(
    'total_value', 350.00 + (ROW_NUMBER() OVER() * 50),
    'payment_options', ARRAY['À vista', 'Cartão', '2x'],
    'discount_applied', 0
  ),
  jsonb_build_object(
    'converted', true,
    'sale_value', 350.00 + (ROW_NUMBER() OVER() * 50),
    'payment_method', 'Cartão de crédito'
  ),
  jsonb_build_object(
    'contract_generated', true,
    'contract_type', 'Tratamento Odontológico',
    'terms_accepted', true
  ),
  jsonb_build_object(
    'scheduled', true,
    'appointment_date', CURRENT_DATE + INTERVAL '1 week',
    'professional_id', (SELECT id FROM profiles WHERE tenant_id = p.tenant_id AND role = 'dentist' LIMIT 1)
  ),
  NOW() - ((ROW_NUMBER() OVER()) || ' days')::interval
FROM patients p 
WHERE p.tenant_id = '00000000-0000-0000-0000-000000000001'
ORDER BY p.created_at
LIMIT 18;

-- ===== PARTE 4: FICHAS DE AVALIAÇÃO (BASEADAS NOS WIZARDS) =====
INSERT INTO fichas_avaliacao (
  tenant_id, wizard_id, patient_id, dentist_id, 
  anamnesis_data, clinical_examination, diagnosis, treatment_plan,
  photos, notes, status, created_at
)
SELECT 
  wa.tenant_id,
  wa.id,
  (wa.patient_selection->>'patient_id')::uuid,
  (wa.procedure_scheduling->>'professional_id')::uuid,
  wa.anamnesis_data,
  jsonb_build_object(
    'blood_pressure', '120/80',
    'temperature', '36.5',
    'observations', 'Paciente cooperativo'
  ),
  wa.evaluation_record->>'diagnosis',
  wa.treatment_plan,
  ARRAY['foto_inicial.jpg', 'raio_x.jpg'],
  'Ficha gerada automaticamente pelo wizard de avaliação',
  'active',
  wa.created_at
FROM wizard_avaliacoes wa
WHERE wa.tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== PARTE 5: WIZARDS DE ATENDIMENTO (12 EXECUÇÕES) =====
INSERT INTO wizard_atendimentos (
  tenant_id, wizard_id, status, current_step, completed_steps,
  preparation_data, procedure_data, materials_used, evolution_data,
  prescriptions_data, finalization_data, created_at
)
SELECT 
  fa.tenant_id,
  'WAt-' || TO_CHAR(NOW(), 'YYYY-MM-DD') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
  fa.id,
  'completed',
  6,
  ARRAY[1, 2, 3, 4, 5, 6],
  jsonb_build_object(
    'pre_medication', 'Não necessária',
    'anesthesia', 'Lidocaína 2%',
    'isolation', 'Dique de borracha'
  ),
  jsonb_build_object(
    'procedure', 'Restauração em resina composta',
    'technique', 'Técnica incremental',
    'duration', '45 minutos'
  ),
  jsonb_build_object(
    'resina_composta', '2g',
    'acido_fosforico', '1ml',
    'adesivo', '0.5ml'
  ),
  jsonb_build_object(
    'evolution', 'Procedimento realizado sem intercorrências',
    'patient_condition', 'Estável',
    'next_session', false
  ),
  jsonb_build_object(
    'medications', ARRAY['Ibuprofeno 400mg - tomar se dor'],
    'instructions', 'Evitar alimentos duros por 24h'
  ),
  jsonb_build_object(
    'completed', true,
    'patient_discharged', true,
    'follow_up_date', CURRENT_DATE + INTERVAL '1 week'
  ),
  NOW() - ((ROW_NUMBER() OVER()) || ' days')::interval
FROM fichas_avaliacao fa
WHERE fa.tenant_id = '00000000-0000-0000-0000-000000000001'
ORDER BY fa.created_at
LIMIT 12;

-- ===== PARTE 6: DADOS FINANCEIROS BASEADOS NOS PROCESSOS =====

-- 6.1) Pedidos de Compra (baseados no consumo de materiais dos atendimentos)
INSERT INTO purchase_orders (
  tenant_id, supplier_id, order_number, total_amount, status, 
  order_date, expected_delivery_date, notes, created_at
)
SELECT 
  s.tenant_id,
  s.id,
  'PO-' || TO_CHAR(NOW(), 'YYYYMM') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  CASE 
    WHEN s.category = 'MATERIALS' THEN 2500.00
    WHEN s.category = 'EQUIPMENT' THEN 15000.00
    WHEN s.category = 'MEDICATION' THEN 800.00
    WHEN s.category = 'LABORATORY' THEN 1200.00
    ELSE 500.00
  END,
  'delivered',
  CURRENT_DATE - (ROW_NUMBER() OVER() * 15 + 30),
  CURRENT_DATE - (ROW_NUMBER() OVER() * 15 + 15),
  'Pedido baseado no consumo dos atendimentos realizados',
  NOW() - ((ROW_NUMBER() OVER() * 10) || ' days')::interval
FROM suppliers s
WHERE s.tenant_id = '00000000-0000-0000-0000-000000000001';

-- 6.2) Contas a Pagar (baseadas nos pedidos de compra)
INSERT INTO accounts_payable (
  tenant_id, supplier_id, document_number, description, total_amount, 
  remaining_amount, issue_date, due_date, status, created_at
)
SELECT 
  po.tenant_id,
  po.supplier_id,
  'PO-' || po.order_number,
  'Pagamento referente a ' || po.order_number,
  po.total_amount,
  0.00,
  po.order_date,
  po.order_date + INTERVAL '30 days',
  'PAGO',
  po.created_at + INTERVAL '1 day'
FROM purchase_orders po
JOIN suppliers s ON po.supplier_id = s.id
WHERE po.tenant_id = '00000000-0000-0000-0000-000000000001';

-- 6.3) Contas a Receber (baseadas nos contratos dos wizards)
INSERT INTO accounts_receivable (
  tenant_id, customer_id, document_number, description, total_amount, 
  remaining_amount, issue_date, due_date, status, created_at
)
SELECT 
  wa.tenant_id,
  (wa.patient_selection->>'patient_id')::uuid,
  'TR-' || LPAD(ROW_NUMBER() OVER()::text, 4, '0'),
  'Tratamento odontológico - ' || (wa.patient_selection->>'patient_name'),
  (wa.budget_data->>'total_value')::decimal,
  0.00,
  wa.created_at::date,
  CURRENT_DATE + INTERVAL '30 days',
  'PAGO',
  wa.created_at + INTERVAL '1 day'
FROM wizard_avaliacoes wa
WHERE wa.tenant_id = '00000000-0000-0000-0000-000000000001'
AND wa.sale_conversion->>'converted' = 'true';

-- 6.4) Lançamentos Contábeis (receitas dos tratamentos)
INSERT INTO accounting_entries (
  tenant_id, entry_number, entry_date, description, total_debit, total_credit,
  entry_type, status, created_at
)
SELECT 
  ar.tenant_id,
  'REC-' || EXTRACT(YEAR FROM ar.created_at) || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  CURRENT_DATE - 15,
  'Receita de serviços odontológicos - ' || ar.description,
  ar.total_amount,
  ar.total_amount,
  'receita',
  'posted',
  ar.created_at
FROM accounts_receivable ar
WHERE ar.tenant_id = '00000000-0000-0000-0000-000000000001'
AND ar.status = 'PAGO';

-- 6.5) Lançamentos Contábeis (despesas com fornecedores)
INSERT INTO accounting_entries (
  tenant_id, entry_number, entry_date, description, total_debit, total_credit,
  entry_type, status, created_at
)
SELECT 
  ap.tenant_id,
  'DESP-' || EXTRACT(YEAR FROM ap.created_at) || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  CURRENT_DATE - 20,
  'Despesa com materiais/serviços - ' || ap.description,
  ap.total_amount,
  ap.total_amount,
  'despesa',
  'posted',
  ap.created_at
FROM accounts_payable ap
WHERE ap.tenant_id = '00000000-0000-0000-0000-000000000001'
AND ap.status = 'PAGO';

-- 6.6) Atualizar saldos das contas bancárias (simplificado para compatibilidade)
UPDATE bank_accounts 
SET current_balance = initial_balance + 10000.00  -- Saldo exemplo para demonstração
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== RESUMO DE APLICAÇÃO =====
SELECT 
  'Tenant Modelo Configurado Completamente' as status,
  COUNT(DISTINCT p.id) as total_pacientes,
  COUNT(DISTINCT pr.id) as total_profissionais,
  COUNT(DISTINCT s.id) as total_fornecedores,
  COUNT(DISTINCT wa.id) as wizards_avaliacao,
  COUNT(DISTINCT wat.id) as wizards_atendimento,
  COUNT(DISTINCT fa.id) as fichas_avaliacao,
  COUNT(DISTINCT ar.id) as contas_receber,
  COUNT(DISTINCT ap.id) as contas_pagar
FROM patients p
FULL OUTER JOIN profiles pr ON pr.tenant_id = p.tenant_id
FULL OUTER JOIN suppliers s ON s.tenant_id = p.tenant_id
FULL OUTER JOIN wizard_avaliacoes wa ON wa.tenant_id = p.tenant_id
FULL OUTER JOIN wizard_atendimentos wat ON wat.tenant_id = p.tenant_id
FULL OUTER JOIN fichas_avaliacao fa ON fa.tenant_id = p.tenant_id
FULL OUTER JOIN accounts_receivable ar ON ar.tenant_id = p.tenant_id
FULL OUTER JOIN accounts_payable ap ON ap.tenant_id = p.tenant_id
WHERE p.tenant_id = '00000000-0000-0000-0000-000000000001';
