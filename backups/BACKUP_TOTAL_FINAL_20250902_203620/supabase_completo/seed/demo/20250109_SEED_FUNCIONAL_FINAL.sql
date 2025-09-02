-- =====================================================
-- SEED FUNCIONAL FINAL - DADOS MODELO COMPLETOS
-- Data: 09/01/2025 - SOMENTE O QUE FUNCIONA
-- Tenant: 00000000-0000-0000-0000-000000000001
-- =====================================================

BEGIN;

-- Limpar dados existentes
DELETE FROM accounts_receivable WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM accounts_payable WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM purchase_orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- ===== PACIENTES MODELO (FUNCIONANDO) =====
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
FROM generate_series(1, 20) AS generate_series;

-- ===== FORNECEDORES MODELO (FUNCIONANDO) =====
INSERT INTO suppliers (
  tenant_id, name, company_name, document, document_type, email, phone, address, payment_terms, active, created_at
)
VALUES
('00000000-0000-0000-0000-000000000001', 'Fornecedor 1A Materiais', 'Fornecedor 1A Materiais Odontológicos Ltda', '11111111000111', 'CNPJ', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', '30 dias', true, NOW() - INTERVAL '60 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 2A Equipamentos', 'Fornecedor 2A Equipamentos Médicos Ltda', '22222222000222', 'CNPJ', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', '45 dias', true, NOW() - INTERVAL '45 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 3A Produtos', 'Fornecedor 3A Produtos Odontológicos Ltda', '33333333000333', 'CNPJ', 'vendas@fornecedor3a.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Produtos, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', '30 dias', true, NOW() - INTERVAL '30 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 4A Laboratório', 'Fornecedor 4A Laboratório Protético Ltda', '44444444000444', 'CNPJ', 'vendas@fornecedor4a.tenantdemo.local', '(11) 4444-4444', '{"street": "Av Laboratório, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', '60 dias', true, NOW() - INTERVAL '20 days'),
('00000000-0000-0000-0000-000000000001', 'Fornecedor 5A Especialidades', 'Fornecedor 5A Especialidades Dentárias Ltda', '55555555000555', 'CNPJ', 'vendas@fornecedor5a.tenantdemo.local', '(11) 5555-5555', '{"street": "Rua Especialidades, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', '30 dias', true, NOW() - INTERVAL '10 days');

-- ===== PURCHASE ORDERS (FUNCIONANDO) =====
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
LIMIT 8;

-- ===== ACCOUNTS PAYABLE (FUNCIONANDO) =====
INSERT INTO accounts_payable (
  tenant_id, supplier_id, document_number, description, total_amount, 
  remaining_amount, issue_date, due_date, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  s.id,
  'NF-' || LPAD(ROW_NUMBER() OVER()::text, 6, '0'),
  'Pagamento ' || s.name || ' - Materiais',
  (ROW_NUMBER() OVER() * 400 + 800)::numeric(12,2),
  (ROW_NUMBER() OVER() * 200)::numeric(12,2),
  CURRENT_DATE - (ROW_NUMBER() OVER() * 10 || ' days')::interval,
  CURRENT_DATE + (ROW_NUMBER() OVER() * 15 || ' days')::interval,
  CASE WHEN ROW_NUMBER() OVER() % 4 = 0 THEN 'PAGO' ELSE 'PENDENTE' END,
  NOW() - (ROW_NUMBER() OVER() * 3 || ' days')::interval
FROM suppliers s
WHERE s.tenant_id = '00000000-0000-0000-0000-000000000001'
LIMIT 10;

-- ===== ACCOUNTS RECEIVABLE (FUNCIONANDO) =====
INSERT INTO accounts_receivable (
  tenant_id, customer_id, document_number, description, total_amount, 
  remaining_amount, issue_date, due_date, status, created_at
)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  p.id,
  'TR-' || LPAD(ROW_NUMBER() OVER()::text, 4, '0'),
  'Tratamento odontológico - ' || p.first_name || ' ' || p.last_name,
  (ROW_NUMBER() OVER() * 300 + 500)::numeric(12,2),
  (ROW_NUMBER() OVER() * 100)::numeric(12,2),
  CURRENT_DATE - (ROW_NUMBER() OVER() * 7 || ' days')::interval,
  CURRENT_DATE + (ROW_NUMBER() OVER() * 20 || ' days')::interval,
  CASE WHEN ROW_NUMBER() OVER() % 3 = 0 THEN 'PAGO' ELSE 'PENDENTE' END,
  NOW() - (ROW_NUMBER() OVER() * 1 || ' days')::interval
FROM patients p
WHERE p.tenant_id = '00000000-0000-0000-0000-000000000001'
LIMIT 12;

COMMIT;

-- ===== VERIFICAÇÃO FINAL =====
SELECT 
  'DADOS APLICADOS COM SUCESSO!' as status,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as total_pacientes,
  (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as total_fornecedores,
  (SELECT COUNT(*) FROM purchase_orders WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as purchase_orders,
  (SELECT COUNT(*) FROM accounts_payable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_pagar,
  (SELECT COUNT(*) FROM accounts_receivable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_receber;
