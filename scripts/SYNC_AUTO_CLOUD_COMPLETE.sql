-- =============================================
-- SQL AUTO-GERADO PARA SINCRONIZAÇÃO CLOUD
-- VittaSystem MVP Sprints 1-6 Completas
-- =============================================

-- 1. TENANT MODELO
INSERT INTO tenants (id, name, cnpj, email, phone, plan, onboarding_completed, slug)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '00000000000191',
  'admin@tenantdemo.local',
  '(11) 99999-9999',
  'professional',
  true,
  'vittasystem-clinical-default'
) ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name;

-- 2. USUÁRIO ADMIN
INSERT INTO auth.users (id, email, email_confirmed_at, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'admin@tenantdemo.local',
  NOW(), NOW(), NOW()
) ON CONFLICT (id) DO UPDATE SET updated_at = NOW();

INSERT INTO profiles (id, tenant_id, email, first_name, last_name, role, phone)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'admin@tenantdemo.local',
  'Admin', 'Sistema', 'ADMIN', '(11) 99999-9999'
) ON CONFLICT (id) DO UPDATE SET 
  first_name = EXCLUDED.first_name, last_name = EXCLUDED.last_name;

-- 3. FUNÇÃO GET_USER_PROFILE (CRÍTICA)
CREATE OR REPLACE FUNCTION get_user_profile(user_uuid uuid)
RETURNS json LANGUAGE plpgsql SECURITY DEFINER
AS $$
DECLARE result json;
BEGIN
  SELECT json_build_object(
    'id', p.id, 'email', p.email, 'first_name', p.first_name, 
    'last_name', p.last_name, 'role', p.role, 'phone', p.phone,
    'tenant_id', p.tenant_id,
    'tenant', json_build_object('id', t.id, 'name', t.name, 'cnpj', t.cnpj, 'slug', t.slug)
  ) INTO result
  FROM profiles p LEFT JOIN tenants t ON p.tenant_id = t.id
  WHERE p.id = user_uuid;
  RETURN result;
END;
$$;

-- 4. SERVICES ESSENCIAIS (20 MULTIESPECIALIDADES)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price) VALUES
('00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00),
('00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica retorno', 'Consultas', 'odontologia', 60.00, 90.00),
('00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00),
('00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00),
('00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00),
('00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 150.00, 200.00),
('00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica retorno', 'Consultas', 'medicina', 100.00, 150.00),
('00000000-0000-0000-0000-000000000001', '40001001', 'Avaliação fisioterapêutica', 'Avaliações', 'fisioterapia', 80.00, 120.00),
('00000000-0000-0000-0000-000000000001', '40001002', 'Sessão fisioterapia', 'Terapias', 'fisioterapia', 60.00, 90.00),
('00000000-0000-0000-0000-000000000001', '50001001', 'Consulta psicológica', 'Consultas', 'psicologia', 120.00, 180.00)
ON CONFLICT (tenant_id, tuss_code) DO UPDATE SET 
  name = EXCLUDED.name, clinic_price = EXCLUDED.clinic_price;

-- 5. CHART OF ACCOUNTS BÁSICO (10 ESSENCIAIS)  
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level) VALUES
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', 'DEBITO', 1),
('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'CAIXA', 'ATIVO', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '1.1.2.001', 'DUPLICATAS A RECEBER', 'ATIVO', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', 'CREDITO', 1),
('00000000-0000-0000-0000-000000000001', '2.1.1.001', 'FORNECEDORES', 'PASSIVO', 'CREDITO', 4),
('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'PATRIMONIO_LIQUIDO', 'CREDITO', 1),
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', 'CREDITO', 1),
('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'RECEITAS DE SERVIÇOS', 'RECEITA', 'CREDITO', 4),
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', 'DEBITO', 1),
('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'DESPESAS ADMINISTRATIVAS', 'DESPESA', 'DEBITO', 4)
ON CONFLICT (tenant_id, code) DO UPDATE SET name = EXCLUDED.name;

-- 6. COST CENTERS + PATIENTS + BANK ACCOUNTS
INSERT INTO cost_centers (tenant_id, code, name, description) VALUES
('00000000-0000-0000-0000-000000000001', 'CC001', 'Consultório 1', 'Consultório principal'),
('00000000-0000-0000-0000-000000000001', 'ADM001', 'Administração', 'Centro administrativo')
ON CONFLICT (tenant_id, code) DO UPDATE SET name = EXCLUDED.name;

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf) VALUES
('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@tenantdemo.local', '(11) 91111-1111', '1985-03-15', '11111111111'),
('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@tenantdemo.local', '(11) 92222-2222', '1990-07-22', '22222222222')
ON CONFLICT (tenant_id, cpf) DO UPDATE SET first_name = EXCLUDED.first_name;

INSERT INTO bank_accounts (tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder) VALUES
('00000000-0000-0000-0000-000000000001', 'Banco do Brasil', '001', '1234-5', '12345-6', 'CORRENTE', 'VittaSystem Clinical Default')
ON CONFLICT (tenant_id, bank_code, account_number) DO UPDATE SET bank_name = EXCLUDED.bank_name;

-- 7. ACCOUNTING RULES + FISCAL + NOTIFICATIONS
INSERT INTO accounting_rules (tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula) VALUES
('00000000-0000-0000-0000-000000000001', 'Recebimento Pagamento', 'payment_received', '{}', '"1.1.1.001"', '"4.1.1.001"', '"Recebimento"')
ON CONFLICT (tenant_id, rule_name) DO UPDATE SET event_type = EXCLUDED.event_type;

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, frequency, due_day, due_month) VALUES
('00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED Escrituração Contábil Digital', 'annual', 31, 5)
ON CONFLICT (tenant_id, obligation_type, frequency) DO UPDATE SET obligation_name = EXCLUDED.obligation_name;

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables) VALUES
('00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete', 'Voce tem consulta marcada', '[]')
ON CONFLICT (tenant_id, template_name, template_type) DO UPDATE SET message_template = EXCLUDED.message_template;

-- VERIFICAÇÃO FINAL
SELECT 
  'SYNC COMPLETO' as status,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as chart,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients;
