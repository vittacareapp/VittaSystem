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
  gender, address, emergency_contact, insurance_info, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Paciente ' || generate_series || 'A',
  'Odontologia',
  'paciente' || generate_series || 'a.odontologia@tenantdemo.local',
  '(11) 9' || LPAD(generate_series::text, 4, '0') || '-' || LPAD((generate_series + 1000)::text, 4, '0'),
  LPAD(generate_series::text, 11, '0'),
  '1985-01-01'::date + (generate_series || ' days')::interval,
  CASE WHEN generate_series % 2 = 0 THEN 'Masculino' ELSE 'Feminino' END,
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
  tenant_id, name, cnpj, contact_name, email, phone, address, category, payment_terms, active, created_at
)
VALUES
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Materiais Odontológicos', '11111111000111', 'Fornecedor 1A Materiais', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', 'MATERIALS', '30 dias', true, NOW() - INTERVAL '60 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 2A Equipamentos', '22222222000222', 'Fornecedor 2A Equipamentos', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', 'EQUIPMENT', '45 dias', true, NOW() - INTERVAL '45 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Medicamentos', '33333333000333', 'Fornecedor 1A Medicamentos', 'vendas@fornecedor1a.farmacia.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Farmácia, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', 'MEDICATION', '21 dias', true, NOW() - INTERVAL '30 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Próteses', '44444444000444', 'Fornecedor 1A Próteses', 'vendas@fornecedor1a.lab.tenantdemo.local', '(11) 4444-4444', '{"street": "Rua Laboratório, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', 'LABORATORY', '15 dias', true, NOW() - INTERVAL '25 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Serviços', '55555555000555', 'Fornecedor 1A Serviços', 'vendas@fornecedor1a.utilities.tenantdemo.local', '(11) 5555-5555', '{"street": "Av Serviços, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', 'SERVICES', '10 dias', true, NOW() - INTERVAL '20 days')
ON CONFLICT (tenant_id, cnpj) DO NOTHING;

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
  'COMPLETE',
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
  tenant_id, wizard_avaliacao_id, patient_id, professional_id, 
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
  tenant_id, wizard_id, ficha_avaliacao_id, status, current_step, completed_steps,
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
  order_date, expected_delivery, notes, created_at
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
  tenant_id, supplier_id, purchase_order_id, amount, due_date, 
  status, description, created_at
)
SELECT 
  po.tenant_id,
  po.supplier_id,
  po.id,
  po.total_amount,
  po.order_date + INTERVAL '30 days',
  'paid',
  'Pagamento de ' || s.name || ' - ' || po.order_number,
  po.created_at + INTERVAL '1 day'
FROM purchase_orders po
JOIN suppliers s ON po.supplier_id = s.id
WHERE po.tenant_id = '00000000-0000-0000-0000-000000000001';

-- 6.3) Contas a Receber (baseadas nos contratos dos wizards)
INSERT INTO accounts_receivable (
  tenant_id, patient_id, amount, due_date, status, 
  description, payment_method, created_at
)
SELECT 
  wa.tenant_id,
  (wa.patient_selection->>'patient_id')::uuid,
  (wa.budget_data->>'total_value')::decimal,
  CURRENT_DATE + INTERVAL '30 days',
  'paid',
  'Tratamento odontológico - ' || (wa.patient_selection->>'patient_name'),
  wa.sale_conversion->>'payment_method',
  wa.created_at + INTERVAL '1 day'
FROM wizard_avaliacoes wa
WHERE wa.tenant_id = '00000000-0000-0000-0000-000000000001'
AND wa.sale_conversion->>'converted' = 'true';

-- 6.4) Lançamentos Contábeis (receitas dos tratamentos)
INSERT INTO accounting_entries (
  tenant_id, entry_date, description, account_debit_id, account_credit_id,
  amount, document_number, entry_type, created_at
)
SELECT 
  ar.tenant_id,
  CURRENT_DATE - 15,
  'Receita de serviços odontológicos - ' || ar.description,
  (SELECT id FROM chart_of_accounts WHERE tenant_id = ar.tenant_id AND code = '1.1.01.02' LIMIT 1), -- Banco
  (SELECT id FROM chart_of_accounts WHERE tenant_id = ar.tenant_id AND code = '4.1.01.01' LIMIT 1), -- Receita
  ar.amount,
  'REC-' || EXTRACT(YEAR FROM ar.created_at) || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  'receita',
  ar.created_at
FROM accounts_receivable ar
WHERE ar.tenant_id = '00000000-0000-0000-0000-000000000001'
AND ar.status = 'paid';

-- 6.5) Lançamentos Contábeis (despesas com fornecedores)
INSERT INTO accounting_entries (
  tenant_id, entry_date, description, account_debit_id, account_credit_id,
  amount, document_number, entry_type, created_at
)
SELECT 
  ap.tenant_id,
  CURRENT_DATE - 20,
  'Despesa com materiais/serviços - ' || ap.description,
  (SELECT id FROM chart_of_accounts WHERE tenant_id = ap.tenant_id AND code = '5.1.03.01' LIMIT 1), -- Despesa Materiais
  (SELECT id FROM chart_of_accounts WHERE tenant_id = ap.tenant_id AND code = '1.1.01.02' LIMIT 1), -- Banco
  ap.amount,
  'DESP-' || EXTRACT(YEAR FROM ap.created_at) || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  'despesa',
  ap.created_at
FROM accounts_payable ap
WHERE ap.tenant_id = '00000000-0000-0000-0000-000000000001'
AND ap.status = 'paid';

-- 6.6) Atualizar saldos das contas bancárias baseado nos lançamentos
UPDATE bank_accounts 
SET current_balance = initial_balance + 
  COALESCE((
    SELECT SUM(CASE 
      WHEN ae.account_credit_id = ba.chart_account_id THEN ae.amount 
      WHEN ae.account_debit_id = ba.chart_account_id THEN -ae.amount 
      ELSE 0 
    END)
    FROM accounting_entries ae
    WHERE ae.tenant_id = ba.tenant_id
  ), 0)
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
