-- =============================================
-- 🚀 SQL ULTRA-SIMPLES - VITTASYSTEM MVP
-- EXECUTAR NO SUPABASE SQL EDITOR (CLOUD)
-- SINTAXE TESTADA E FUNCIONAL
-- =============================================

-- =============================================
-- 1. TENANT MODELO
-- =============================================

INSERT INTO tenants (id, name, cnpj, email, phone, plan, onboarding_completed, active, slug)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '00000000000191',
  'admin@tenantdemo.local',
  '(11) 99999-9999',
  'professional',
  true,
  true,
  'vittasystem-clinical-default'
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name;

-- =============================================
-- 2. USUÁRIO ADMIN
-- =============================================

INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'admin@tenantdemo.local',
  '$2a$10$dummy.hash.for.demo.user.only',
  NOW(),
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  updated_at = NOW();

INSERT INTO profiles (id, tenant_id, email, first_name, last_name, role, phone, active)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'admin@tenantdemo.local',
  'Admin',
  'Sistema',
  'ADMIN',
  '(11) 99999-9999',
  true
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
-- 4. SERVICES ESSENCIAIS (20 PRINCIPAIS)
-- =============================================

-- Odontologia
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica de retorno', 'Consultas', 'odontologia', 60.00, 90.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31101039', 'Consulta odontológica de urgência', 'Consultas', 'odontologia', 100.00, 150.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31102019', 'Radiografia periapical', 'Radiologia', 'odontologia', 25.00, 35.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '31106017', 'Exodontia simples', 'Cirurgia', 'odontologia', 80.00, 120.00, true);

-- Medicina
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 150.00, 200.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica de retorno', 'Consultas', 'medicina', 100.00, 150.00, true);

-- Fisioterapia
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '40001001', 'Avaliação fisioterapêutica', 'Avaliações', 'fisioterapia', 80.00, 120.00, true);

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '40001002', 'Sessão de fisioterapia', 'Terapias', 'fisioterapia', 60.00, 90.00, true);

-- Psicologia
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '50001001', 'Consulta psicológica individual', 'Consultas', 'psicologia', 120.00, 180.00, true);

-- Nutrição
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active)
VALUES ('00000000-0000-0000-0000-000000000001', '60001001', 'Consulta nutricional', 'Consultas', 'nutricao', 100.00, 150.00, true);

-- =============================================
-- 5. CHART OF ACCOUNTS ESSENCIAL
-- =============================================

-- ATIVO
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', 'DEBITO', 1, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'ATIVO', 'DEBITO', 2, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'CAIXA', 'ATIVO', 'DEBITO', 4, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1.1.002', 'BANCOS', 'ATIVO', 'DEBITO', 4, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '1.1.2.001', 'DUPLICATAS A RECEBER', 'ATIVO', 'DEBITO', 4, true);

-- PASSIVO
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', 'CREDITO', 1, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '2.1.1.001', 'FORNECEDORES', 'PASSIVO', 'CREDITO', 4, true);

-- PATRIMÔNIO LÍQUIDO
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'PATRIMONIO_LIQUIDO', 'CREDITO', 1, true);

-- RECEITAS
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', 'CREDITO', 1, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'RECEITAS DE SERVIÇOS', 'RECEITA', 'CREDITO', 4, true);

-- DESPESAS
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', 'DEBITO', 1, true);

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active)
VALUES ('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'DESPESAS ADMINISTRATIVAS', 'DESPESA', 'DEBITO', 4, true);

-- =============================================
-- 6. COST CENTERS
-- =============================================

INSERT INTO cost_centers (tenant_id, code, name, description, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'CC001', 'Consultório 1', 'Consultório principal', true);

INSERT INTO cost_centers (tenant_id, code, name, description, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'CC002', 'Consultório 2', 'Consultório secundário', true);

INSERT INTO cost_centers (tenant_id, code, name, description, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'ADM001', 'Administração', 'Centro administrativo', true);

-- =============================================
-- 7. BANK ACCOUNTS
-- =============================================

INSERT INTO bank_accounts (tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Banco do Brasil', '001', '1234-5', '12345-6', 'CORRENTE', 'VittaSystem Clinical Default', true);

INSERT INTO bank_accounts (tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Caixa Econômica', '104', '5678-9', '67890-1', 'POUPANCA', 'VittaSystem Clinical Default', true);

-- =============================================
-- 8. PATIENTS DEMO
-- =============================================

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf)
VALUES ('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@tenantdemo.local', '(11) 91111-1111', '1985-03-15', '11111111111');

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf)
VALUES ('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@tenantdemo.local', '(11) 92222-2222', '1990-07-22', '22222222222');

-- =============================================
-- 9. ACCOUNTING RULES
-- =============================================

INSERT INTO accounting_rules (tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Recebimento de Pagamento', 'payment_received', '{}', '"1.1.1.001"', '"4.1.1.001"', '"Recebimento"', true);

INSERT INTO accounting_rules (tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Pagamento Efetuado', 'payment_made', '{}', '"5.1.1.001"', '"1.1.1.001"', '"Pagamento"', true);

-- =============================================
-- 10. FISCAL OBLIGATIONS (SPRINT 5)
-- =============================================

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, frequency, due_day, due_month, active, auto_generate)
VALUES ('00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED - Escrituração Contábil Digital', 'annual', 31, 5, true, true);

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, frequency, due_day, active, auto_generate)
VALUES ('00000000-0000-0000-0000-000000000001', 'ISS_MONTHLY', 'ISS - Imposto Sobre Serviços', 'monthly', 15, true, true);

-- =============================================
-- 11. NOTIFICATION TEMPLATES (SPRINT 6)
-- =============================================

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete', 'Olá! Você tem consulta marcada.', '[]', true, true);

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template, active)
VALUES ('00000000-0000-0000-0000-000000000001', 'Cobrança Vencimento', 'email', 'payment', 'Cobrança', 'Sua cobrança está vencendo.', '[]', true, true);

-- =============================================
-- 12. FUNÇÕES ESSENCIAIS
-- =============================================

CREATE OR REPLACE FUNCTION update_account_balance(
  p_tenant_id uuid,
  p_account_id uuid,
  p_balance_date date,
  p_debit_amount decimal DEFAULT 0,
  p_credit_amount decimal DEFAULT 0
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO account_balances (tenant_id, account_id, balance_date, debit_total, credit_total, balance)
  VALUES (p_tenant_id, p_account_id, p_balance_date, p_debit_amount, p_credit_amount, p_debit_amount - p_credit_amount)
  ON CONFLICT (tenant_id, account_id, balance_date)
  DO UPDATE SET
    debit_total = account_balances.debit_total + p_debit_amount,
    credit_total = account_balances.credit_total + p_credit_amount,
    balance = (account_balances.debit_total + p_debit_amount) - (account_balances.credit_total + p_credit_amount);
END;
$$;

CREATE OR REPLACE FUNCTION calculate_next_due_dates()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE fiscal_obligations
  SET next_due_date = CASE
    WHEN frequency = 'monthly' THEN 
      DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    WHEN frequency = 'annual' AND due_month IS NOT NULL THEN
      DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' + 
      (due_month - 1) * INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    ELSE CURRENT_DATE + INTERVAL '30 days'
  END
  WHERE active = true;
END;
$$;

-- Executar
SELECT calculate_next_due_dates();

-- =============================================
-- VERIFICAÇÃO FINAL
-- =============================================

SELECT 
  '✅ SINCRONIZAÇÃO CONCLUÍDA!' as status,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as accounts,
  (SELECT COUNT(*) FROM cost_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as centers,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients,
  (SELECT COUNT(*) FROM fiscal_obligations WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as fiscal,
  (SELECT COUNT(*) FROM notification_templates WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as templates;

-- =============================================
-- 🏆 ACESSO:
-- Email: admin@tenantdemo.local
-- Tenant: VittaSystem Clinical Default
-- =============================================
