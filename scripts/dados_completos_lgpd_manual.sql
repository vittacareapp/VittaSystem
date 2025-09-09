-- =====================================================
-- DADOS COMPLETOS LGPD MANUAL - BASEADO NO GIT DE ONTEM
-- Data: 06/01/2025
-- Tenant: 00000000-0000-0000-0000-000000000001
-- =====================================================

-- FORNECEDORES PADRÃO (LGPD)
INSERT INTO suppliers (tenant_id, name, document, document_type, email, phone, address, payment_terms, active, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'Fornecedor Demo Dental 1', '11111111000111', 'CNPJ', 'fornecedor1@demo.local', '(11) 99999-2001', '{"street": "Av Demo Dental, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}', '30 dias', true, now()),
('00000000-0000-0000-0000-000000000001', 'Fornecedor Demo Materiais 2', '22222222000222', 'CNPJ', 'fornecedor2@demo.local', '(11) 99999-2002', '{"street": "Rua Demo Materiais, 456", "city": "São Paulo", "state": "SP", "zip": "01234-568"}', '60 dias', true, now()),
('00000000-0000-0000-0000-000000000001', 'Fornecedor Demo Equipamentos 3', '33333333000333', 'CNPJ', 'fornecedor3@demo.local', '(11) 99999-2003', '{"street": "Av Demo Equipamentos, 789", "city": "São Paulo", "state": "SP", "zip": "01234-569"}', '45 dias', true, now())
ON CONFLICT (document) DO NOTHING;

-- PACIENTES DEMO ADICIONAIS (LGPD)
INSERT INTO patients (tenant_id, first_name, last_name, email, phone, cpf, birth_date, gender, address, emergency_contact, status, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'Paciente Demo', '04', 'paciente04@demo.local', '(11) 99999-1004', '00000000004', '1982-03-15', 'F', '{"street": "Rua Demo 4, 123", "city": "São Paulo", "state": "SP", "zip": "01234-570"}', '{"name": "Contato Demo 4", "phone": "(11) 99999-1014"}', 'active', now()),
('00000000-0000-0000-0000-000000000001', 'Paciente Demo', '05', 'paciente05@demo.local', '(11) 99999-1005', '00000000005', '1975-07-22', 'M', '{"street": "Av Demo 5, 456", "city": "São Paulo", "state": "SP", "zip": "01234-571"}', '{"name": "Contato Demo 5", "phone": "(11) 99999-1015"}', 'active', now()),
('00000000-0000-0000-0000-000000000001', 'Paciente Demo', '06', 'paciente06@demo.local', '(11) 99999-1006', '00000000006', '1988-11-30', 'F', '{"street": "Rua Demo Test 6, 789", "city": "São Paulo", "state": "SP", "zip": "01234-572"}', '{"name": "Contato Demo 6", "phone": "(11) 99999-1016"}', 'active', now()),
('00000000-0000-0000-0000-000000000001', 'Paciente Demo', '07', 'paciente07@demo.local', '(11) 99999-1007', '00000000007', '1992-04-18', 'M', '{"street": "Av Demo Central 7, 321", "city": "São Paulo", "state": "SP", "zip": "01234-573"}', '{"name": "Contato Demo 7", "phone": "(11) 99999-1017"}', 'active', now()),
('00000000-0000-0000-0000-000000000001', 'Paciente Demo', '08', 'paciente08@demo.local', '(11) 99999-1008', '00000000008', '1980-09-05', 'F', '{"street": "Rua Demo Norte 8, 654", "city": "São Paulo", "state": "SP", "zip": "01234-574"}', '{"name": "Contato Demo 8", "phone": "(11) 99999-1018"}', 'active', now())
ON CONFLICT (cpf) DO NOTHING;

-- MODELOS DE CONTRATO PADRÃO (LGPD)
INSERT INTO contract_templates (tenant_id, name, specialty, content, active, created_at) VALUES
('00000000-0000-0000-0000-000000000001', 'Contrato Odontologia Geral', 'odontologia', 'Contrato padrão para serviços odontológicos gerais com cláusulas de responsabilidades, pagamentos e cancelamentos.', true, now()),
('00000000-0000-0000-0000-000000000001', 'Contrato Ortodontia', 'ortodontia', 'Contrato específico para tratamentos ortodônticos com cláusulas de duração, manutenções e garantias.', true, now()),
('00000000-0000-0000-0000-000000000001', 'Contrato Implantodontia', 'implantodontia', 'Contrato para procedimentos de implantes com cláusulas de cirurgia, próteses e pós-operatório.', true, now()),
('00000000-0000-0000-0000-000000000001', 'Contrato Medicina Geral', 'medicina', 'Contrato para consultas médicas gerais com cláusulas de atendimentos, exames e encaminhamentos.', true, now()),
('00000000-0000-0000-0000-000000000001', 'Contrato Psicologia', 'psicologia', 'Contrato para atendimentos psicológicos com cláusulas de sessões, confidencialidade e frequência.', true, now())
ON CONFLICT (tenant_id, name) DO NOTHING;

-- VERIFICAR SE TABELA PRODUCTS EXISTE
DO $$ 
BEGIN
  IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') THEN
    -- ITENS/PRODUTOS DEMO (NCMs) - se tabela existir
    INSERT INTO products (tenant_id, name, description, category, unit, cost_price, sale_price, stock_quantity, min_stock, ncm_code, active, created_at) VALUES
    ('00000000-0000-0000-0000-000000000001', 'Resina Composta Demo A2', 'Material restaurador demo', 'Materiais Dentários', 'unidade', 45.00, 80.00, 50, 10, '30051000', true, now()),
    ('00000000-0000-0000-0000-000000000001', 'Anestésico Demo Lidocaína', 'Anestésico local demo', 'Medicamentos', 'unidade', 12.00, 25.00, 100, 20, '30042000', true, now()),
    ('00000000-0000-0000-0000-000000000001', 'Luvas Descartáveis Demo', 'Luvas procedimento demo', 'EPIs', 'caixa', 35.00, 60.00, 25, 5, '40151900', true, now()),
    ('00000000-0000-0000-0000-000000000001', 'Broca Diamantada Demo', 'Broca para preparo demo', 'Instrumentos', 'unidade', 25.00, 45.00, 30, 8, '82073000', true, now()),
    ('00000000-0000-0000-0000-000000000001', 'Moldeira Demo Superior', 'Moldeira para impressão demo', 'Moldagem', 'unidade', 15.00, 30.00, 40, 10, '90183100', true, now())
    ON CONFLICT (tenant_id, name) DO NOTHING;
  END IF;
END $$;

-- VERIFICAÇÃO FINAL
SELECT 
  'DADOS_LGPD_APLICADOS' as status,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients,
  (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as suppliers,
  (SELECT COUNT(*) FROM contract_templates WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contratos,
  (SELECT CASE WHEN EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'products') 
           THEN (SELECT COUNT(*) FROM products WHERE tenant_id = '00000000-0000-0000-0000-000000000001')
           ELSE 0 END) as produtos;
