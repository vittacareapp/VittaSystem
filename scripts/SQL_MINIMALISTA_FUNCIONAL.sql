-- =============================================
-- 🚀 SQL MINIMALISTA FUNCIONAL - VITTASYSTEM
-- APENAS COLUNAS EXISTENTES GARANTIDAS
-- =============================================

-- =============================================
-- 1. TENANT MODELO
-- =============================================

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
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name;

-- =============================================
-- 2. USUÁRIO ADMIN (SEM HASH COMPLEXO)
-- =============================================

INSERT INTO auth.users (id, email, email_confirmed_at, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'admin@tenantdemo.local',
  NOW(),
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  updated_at = NOW();

-- Profile admin (SEM CAMPO ACTIVE)
INSERT INTO profiles (id, tenant_id, email, first_name, last_name, role, phone)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'admin@tenantdemo.local',
  'Admin',
  'Sistema',
  'ADMIN',
  '(11) 99999-9999'
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name;

-- =============================================
-- 3. FUNÇÃO GET_USER_PROFILE (CRÍTICA)
-- =============================================

CREATE OR REPLACE FUNCTION get_user_profile(user_uuid uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  result json;
BEGIN
  SELECT json_build_object(
    'id', p.id,
    'email', p.email,
    'first_name', p.first_name,
    'last_name', p.last_name,
    'role', p.role,
    'phone', p.phone,
    'tenant_id', p.tenant_id,
    'tenant', json_build_object(
      'id', t.id,
      'name', t.name,
      'cnpj', t.cnpj,
      'slug', t.slug
    )
  ) INTO result
  FROM profiles p
  LEFT JOIN tenants t ON p.tenant_id = t.id
  WHERE p.id = user_uuid;
  
  RETURN result;
END;
$$;

-- =============================================
-- 4. SERVICES ESSENCIAIS (10 MÍNIMOS)
-- =============================================

-- Odontologia (5 principais)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica de retorno', 'Consultas', 'odontologia', 60.00, 90.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00);

-- Medicina (3 principais)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 150.00, 200.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica de retorno', 'Consultas', 'medicina', 100.00, 150.00);

-- Fisioterapia (2 principais)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '40001001', 'Avaliação fisioterapêutica', 'Avaliações', 'fisioterapia', 80.00, 120.00);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '40001002', 'Sessão de fisioterapia', 'Terapias', 'fisioterapia', 60.00, 90.00);

-- Psicologia (1 principal)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price)
VALUES ('00000000-0000-0000-0000-000000000001', '50001001', 'Consulta psicológica individual', 'Consultas', 'psicologia', 120.00, 180.00);

-- =============================================
-- 5. CHART OF ACCOUNTS MÍNIMO (8 CONTAS)
-- =============================================

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', 'DEBITO', 1);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'CAIXA', 'ATIVO', 'DEBITO', 4);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1.2.001', 'DUPLICATAS A RECEBER', 'ATIVO', 'DEBITO', 4);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', 'CREDITO', 1);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '2.1.1.001', 'FORNECEDORES', 'PASSIVO', 'CREDITO', 4);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'PATRIMONIO_LIQUIDO', 'CREDITO', 1);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', 'CREDITO', 1);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'RECEITAS DE SERVIÇOS', 'RECEITA', 'CREDITO', 4);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', 'DEBITO', 1);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level)
VALUES ('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'DESPESAS ADMINISTRATIVAS', 'DESPESA', 'DEBITO', 4);

-- =============================================
-- 6. COST CENTERS MÍNIMO (2)
-- =============================================

INSERT INTO cost_centers (tenant_id, code, name, description)
VALUES ('00000000-0000-0000-0000-000000000001', 'CC001', 'Consultório 1', 'Consultório principal');

INSERT INTO cost_centers (tenant_id, code, name, description)
VALUES ('00000000-0000-0000-0000-000000000001', 'ADM001', 'Administração', 'Centro administrativo');

-- =============================================
-- 7. PATIENTS DEMO (2 MÍNIMOS)
-- =============================================

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf)
VALUES ('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@tenantdemo.local', '(11) 91111-1111', '1985-03-15', '11111111111');

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf)
VALUES ('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@tenantdemo.local', '(11) 92222-2222', '1990-07-22', '22222222222');

-- =============================================
-- 8. BANK ACCOUNTS (1 MÍNIMO)
-- =============================================

INSERT INTO bank_accounts (tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder)
VALUES ('00000000-0000-0000-0000-000000000001', 'Banco do Brasil', '001', '1234-5', '12345-6', 'CORRENTE', 'VittaSystem Clinical Default');

-- =============================================
-- 9. ACCOUNTING RULES (1 ESSENCIAL)
-- =============================================

INSERT INTO accounting_rules (tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula)
VALUES ('00000000-0000-0000-0000-000000000001', 'Recebimento de Pagamento', 'payment_received', '{}', '"1.1.1.001"', '"4.1.1.001"', '"Recebimento"');

-- =============================================
-- 10. FISCAL OBLIGATIONS (1 SPRINT 5)
-- =============================================

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, frequency, due_day, due_month)
VALUES ('00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED - Escrituração Contábil Digital', 'annual', 31, 5);

-- =============================================
-- 11. NOTIFICATION TEMPLATES (1 SPRINT 6)
-- =============================================

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables)
VALUES ('00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete', 'Você tem consulta marcada', '[]');

-- =============================================
-- 12. VERIFICAÇÃO FINAL
-- =============================================

SELECT 
  '✅ VITTASYSTEM SINCRONIZADO!' as resultado,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services_total,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as chart_total,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients_total;

-- =============================================
-- 🏆 ACESSO CLOUD:
-- Email: admin@tenantdemo.local
-- Tenant: VittaSystem Clinical Default
-- =============================================
