-- =====================================================
-- SEED CORRIGIDO - COMPATÍVEL COM SCHEMA ATUAL
-- Data: 09/01/2025 - CORRIGIDO PÓS MIGRAÇÕES
-- Objetivo: Dados modelo compatíveis com o schema do banco
-- Tenant: 00000000-0000-0000-0000-000000000001 (Tenant Modelo)
-- =====================================================

BEGIN;

-- Limpar dados existentes
DELETE FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== PACIENTES MODELO (SCHEMA CORRIGIDO) =====
INSERT INTO patients (
  tenant_id, first_name, last_name, email, phone, cpf, birth_date, 
  gender, address, emergency_contact, insurance, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Paciente ' || LPAD(generate_series::text, 2, '0') || 'A',
  'Odontologia',
  'paciente' || LPAD(generate_series::text, 2, '0') || 'a.odontologia@tenantdemo.local',
  '(11) 9' || LPAD(generate_series::text, 4, '0') || '-' || LPAD((generate_series + 1000)::text, 4, '0'),
  LPAD(generate_series::text, 11, '0'),
  '1985-01-01'::date + (generate_series || ' days')::interval,
  CASE WHEN generate_series % 2 = 0 THEN 'M' ELSE 'F' END,
  ('{"street": "Rua Modelo ' || generate_series || '", "city": "São Paulo", "state": "SP", "zip": "0' || generate_series || '000-000"}')::jsonb,
  ('{"name": "Contato ' || generate_series || 'A", "phone": "(11) 9' || LPAD((generate_series + 8000)::text, 4, '0') || '-0000"}')::jsonb,
  ('{"plan": "Unimed", "number": "' || generate_series || generate_series || generate_series || '"}')::jsonb,
  'active',
  NOW() - (generate_series || ' hours')::interval
FROM generate_series(1, 15) AS generate_series;

-- ===== FORNECEDORES MODELO (SCHEMA CORRIGIDO) =====
INSERT INTO suppliers (
  tenant_id, name, company_name, document, document_type, email, phone, address, payment_terms, active, created_at
)
VALUES
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Materiais', 'Fornecedor 1A Materiais Odontológicos Ltda', '11111111000111', 'CNPJ', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', '30 dias', true, NOW() - INTERVAL '60 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 2A Equipamentos', 'Fornecedor 2A Equipamentos Médicos Ltda', '22222222000222', 'CNPJ', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', '45 dias', true, NOW() - INTERVAL '45 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 3A Produtos', 'Fornecedor 3A Produtos Odontológicos Ltda', '33333333000333', 'CNPJ', 'vendas@fornecedor3a.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Produtos, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', '30 dias', true, NOW() - INTERVAL '30 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 4A Laboratório', 'Fornecedor 4A Laboratório Protético Ltda', '44444444000444', 'CNPJ', 'vendas@fornecedor4a.tenantdemo.local', '(11) 4444-4444', '{"street": "Av Laboratório, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', '60 dias', true, NOW() - INTERVAL '20 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 5A Especialidades', 'Fornecedor 5A Especialidades Dentárias Ltda', '55555555000555', 'CNPJ', 'vendas@fornecedor5a.tenantdemo.local', '(11) 5555-5555', '{"street": "Rua Especialidades, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', '30 dias', true, NOW() - INTERVAL '10 days');

-- ===== WIZARD AVALIAÇÕES (SCHEMA CORRIGIDO) =====
INSERT INTO wizard_avaliacoes (
  tenant_id, status, current_step, completed_steps,
  patient_selection, complementary_data, anamnesis_type, anamnesis_data,
  evaluation_record, odontogram_findings, treatment_plan, budget_data,
  created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'completed',
  11,
  ARRAY[1,2,3,4,5,6,7,8,9,10,11],
  ('{"patient_id": "' || p.id || '", "patient_name": "' || p.first_name || ' ' || p.last_name || '"}')::jsonb,
  '{"updated_address": true, "emergency_contact_verified": true}'::jsonb,
  '{"type": "adult_comprehensive", "selected_template": "odontologia_geral"}'::jsonb,
  ('{"chief_complaint": "Dor no dente ' || (ROW_NUMBER() OVER() + 10) || '", "medical_history": "Sem comorbidades", "allergies": "Nenhuma alergia conhecida"}')::jsonb,
  ('{"record_id": "' || gen_random_uuid() || '", "dentist_id": "' || pr.id || '"}')::jsonb,
  '[{"tooth": ' || (ROW_NUMBER() OVER() + 10) || ', "condition": "carie", "severity": "moderate"}]'::jsonb,
  ('{"treatments": [{"procedure": "Restauração", "tooth": ' || (ROW_NUMBER() OVER() + 10) || ', "urgency": "medium"}]}')::jsonb,
  ('{"total_amount": ' || (ROW_NUMBER() OVER() * 150 + 300) || ', "treatments_count": 2}')::jsonb,
  NOW() - (ROW_NUMBER() OVER() || ' days')::interval
FROM patients p
CROSS JOIN profiles pr
WHERE p.tenant_id = '00000000-0000-0000-0000-000000000001'
AND pr.tenant_id = '00000000-0000-0000-0000-000000000001'
AND pr.role = 'admin'
LIMIT 8;

-- ===== PURCHASE ORDERS (SCHEMA CORRIGIDO) =====
INSERT INTO purchase_orders (
  tenant_id, supplier_id, order_number, description, total_amount, 
  order_date, expected_delivery_date, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  s.id,
  'PO-2025-' || LPAD(ROW_NUMBER() OVER()::text, 4, '0'),
  'Pedido materiais odontológicos ' || s.name,
  (ROW_NUMBER() OVER() * 500 + 1000)::numeric(12,2),
  CURRENT_DATE - (ROW_NUMBER() OVER() * 5 || ' days')::interval,
  CURRENT_DATE + (ROW_NUMBER() OVER() * 3 || ' days')::interval,
  CASE WHEN ROW_NUMBER() OVER() % 3 = 0 THEN 'ENTREGUE' ELSE 'APROVADO' END,
  NOW() - (ROW_NUMBER() OVER() * 2 || ' days')::interval
FROM suppliers s
WHERE s.tenant_id = '00000000-0000-0000-0000-000000000001'
LIMIT 5;

-- ===== ACCOUNTS PAYABLE (SCHEMA CORRIGIDO - SEM PURCHASE_ORDER_ID) =====
INSERT INTO accounts_payable (
  tenant_id, supplier_id, document_number, description, total_amount, 
  remaining_amount, installments_count, issue_date, due_date, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  s.id,
  'NF-' || LPAD(ROW_NUMBER() OVER()::text, 6, '0'),
  'Pagamento ' || s.name || ' - Materiais',
  (ROW_NUMBER() OVER() * 400 + 800)::numeric(12,2),
  (ROW_NUMBER() OVER() * 400 + 800)::numeric(12,2),
  1,
  CURRENT_DATE - (ROW_NUMBER() OVER() * 10 || ' days')::interval,
  CURRENT_DATE + (ROW_NUMBER() OVER() * 15 || ' days')::interval,
  CASE WHEN ROW_NUMBER() OVER() % 4 = 0 THEN 'PAGO' ELSE 'PENDENTE' END,
  NOW() - (ROW_NUMBER() OVER() * 3 || ' days')::interval
FROM suppliers s
WHERE s.tenant_id = '00000000-0000-0000-0000-000000000001'
LIMIT 6;

COMMIT;

-- ===== VERIFICAÇÃO FINAL =====
SELECT 
  'DADOS APLICADOS COM SUCESSO!' as status,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as total_pacientes,
  (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as total_fornecedores,
  (SELECT COUNT(*) FROM wizard_avaliacoes WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as wizards_avaliacao,
  (SELECT COUNT(*) FROM purchase_orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as purchase_orders,
  (SELECT COUNT(*) FROM accounts_payable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_pagar;
