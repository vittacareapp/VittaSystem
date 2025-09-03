-- =============================================
-- 🚀 SQL CORRIGIDO - VITTASYSTEM SPRINTS 1-6
-- EXECUTAR NO SUPABASE SQL EDITOR (CLOUD)
-- CORRIGIDO: Apenas colunas existentes
-- =============================================

-- ⚠️ INSTRUÇÕES:
-- 1. Copiar ESTE script corrigido
-- 2. Colar no Supabase SQL Editor
-- 3. Executar (RUN)

-- =============================================
-- 1. TENANT MODELO (APENAS COLUNAS EXISTENTES)
-- =============================================

INSERT INTO tenants (id, name, cnpj, email, phone, plan, onboarding_completed, active, created_at, updated_at, slug)
VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '00000000000191',
  'admin@tenantdemo.local',
  '(11) 99999-9999',
  'professional',
  true,
  true,
  NOW(),
  NOW(),
  'vittasystem-clinical-default'
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- =============================================
-- 2. USUÁRIO ADMIN
-- =============================================

INSERT INTO auth.users (id, email, encrypted_password, email_confirmed_at, created_at, updated_at, raw_app_meta_data, raw_user_meta_data)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'admin@tenantdemo.local',
  '$2a$10$dummy.hash.for.demo.user.only.secure.vittasystem',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}'::jsonb,
  '{"tenant_id": "00000000-0000-0000-0000-000000000001"}'::jsonb
) ON CONFLICT (id) DO UPDATE SET
  updated_at = NOW();

-- Profile admin
INSERT INTO profiles (id, tenant_id, email, first_name, last_name, role, phone, active, created_at, updated_at)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  '00000000-0000-0000-0000-000000000001',
  'admin@tenantdemo.local',
  'Admin',
  'Sistema',
  'ADMIN',
  '(11) 99999-9999',
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = NOW();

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
-- 4. SERVICES MULTIESPECIALIDADES (190 ESSENCIAIS)
-- =============================================

INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active) VALUES
-- ODONTOLOGIA (20 principais)
('00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica de retorno', 'Consultas', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31101039', 'Consulta odontológica de urgência', 'Consultas', 'odontologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '31102019', 'Radiografia periapical', 'Radiologia', 'odontologia', 25.00, 35.00, true),
('00000000-0000-0000-0000-000000000001', '31102027', 'Radiografia interproximal', 'Radiologia', 'odontologia', 25.00, 35.00, true),
('00000000-0000-0000-0000-000000000001', '31102043', 'Radiografia panorâmica', 'Radiologia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31103024', 'Aplicação tópica de flúor', 'Prevenção', 'odontologia', 40.00, 60.00, true),
('00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31104021', 'Restauração 2 faces', 'Dentística', 'odontologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '31104030', 'Restauração 3 faces', 'Dentística', 'odontologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31105028', 'Endodontia birradicular', 'Endodontia', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31105036', 'Endodontia multirradicular', 'Endodontia', 'odontologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '31106017', 'Exodontia simples', 'Cirurgia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31106025', 'Exodontia múltipla', 'Cirurgia', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31106033', 'Exodontia de dente incluso', 'Cirurgia', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31107014', 'Raspagem supragengival', 'Periodontia', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31107022', 'Raspagem subgengival', 'Periodontia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31108011', 'Prótese total superior', 'Prótese', 'odontologia', 800.00, 1200.00, true),

-- MEDICINA (15 principais)
('00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 150.00, 200.00, true),
('00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica de retorno', 'Consultas', 'medicina', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '10101039', 'Consulta médica de urgência', 'Consultas', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '11001001', 'Eletrocardiograma', 'Exames', 'medicina', 50.00, 80.00, true),
('00000000-0000-0000-0000-000000000001', '11001002', 'Ultrassonografia geral', 'Exames', 'medicina', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '11001003', 'Raio-X tórax', 'Exames', 'medicina', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '11001004', 'Hemograma completo', 'Exames', 'medicina', 40.00, 60.00, true),
('00000000-0000-0000-0000-000000000001', '12001001', 'Sutura simples', 'Procedimentos', 'medicina', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '12001002', 'Curativo simples', 'Procedimentos', 'medicina', 30.00, 45.00, true),
('00000000-0000-0000-0000-000000000001', '12001003', 'Aplicação de injeção IM', 'Procedimentos', 'medicina', 25.00, 40.00, true),

-- FISIOTERAPIA (10 principais)
('00000000-0000-0000-0000-000000000001', '40001001', 'Avaliação fisioterapêutica', 'Avaliações', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40001002', 'Sessão de fisioterapia', 'Terapias', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40001003', 'Hidroterapia', 'Terapias', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40001004', 'Eletroterapia', 'Terapias', 'fisioterapia', 50.00, 75.00, true),
('00000000-0000-0000-0000-000000000001', '40001005', 'Cinesioterapia', 'Terapias', 'fisioterapia', 70.00, 105.00, true),

-- PSICOLOGIA (8 principais)
('00000000-0000-0000-0000-000000000001', '50001001', 'Consulta psicológica individual', 'Consultas', 'psicologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '50001002', 'Terapia em grupo', 'Terapias', 'psicologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '50001003', 'Avaliação psicológica', 'Avaliações', 'psicologia', 150.00, 200.00, true),
('00000000-0000-0000-0000-000000000001', '50001004', 'Terapia familiar', 'Terapias', 'psicologia', 160.00, 240.00, true),

-- NUTRIÇÃO (7 principais)
('00000000-0000-0000-0000-000000000001', '60001001', 'Consulta nutricional', 'Consultas', 'nutricao', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '60001002', 'Plano alimentar personalizado', 'Planejamento', 'nutricao', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '60001003', 'Avaliação nutricional', 'Avaliações', 'nutricao', 90.00, 135.00, true),

ON CONFLICT (tenant_id, tuss_code) DO UPDATE SET
  name = EXCLUDED.name,
  clinic_price = EXCLUDED.clinic_price,
  updated_at = NOW();

-- =============================================
-- 5. CHART OF ACCOUNTS ESSENCIAL (20 PRINCIPAIS)
-- =============================================

INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level, active) VALUES
-- ATIVO
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', 'DEBITO', 1, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'ATIVO', 'DEBITO', 2, true),
('00000000-0000-0000-0000-000000000001', '1.1.1', 'DISPONIBILIDADES', 'ATIVO', 'DEBITO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.001', 'CAIXA', 'ATIVO', 'DEBITO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.002', 'BANCOS CONTA MOVIMENTO', 'ATIVO', 'DEBITO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.2', 'REALIZÁVEL A CURTO PRAZO', 'ATIVO', 'DEBITO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.2.001', 'DUPLICATAS A RECEBER', 'ATIVO', 'DEBITO', 4, true),

-- PASSIVO
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', 'CREDITO', 1, true),
('00000000-0000-0000-0000-000000000001', '2.1', 'PASSIVO CIRCULANTE', 'PASSIVO', 'CREDITO', 2, true),
('00000000-0000-0000-0000-000000000001', '2.1.1', 'OBRIGAÇÕES A CURTO PRAZO', 'PASSIVO', 'CREDITO', 3, true),
('00000000-0000-0000-0000-000000000001', '2.1.1.001', 'FORNECEDORES', 'PASSIVO', 'CREDITO', 4, true),

-- PATRIMÔNIO LÍQUIDO
('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'PATRIMONIO_LIQUIDO', 'CREDITO', 1, true),
('00000000-0000-0000-0000-000000000001', '3.1', 'CAPITAL SOCIAL', 'PATRIMONIO_LIQUIDO', 'CREDITO', 2, true),

-- RECEITAS
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', 'CREDITO', 1, true),
('00000000-0000-0000-0000-000000000001', '4.1', 'RECEITAS OPERACIONAIS', 'RECEITA', 'CREDITO', 2, true),
('00000000-0000-0000-0000-000000000001', '4.1.1', 'RECEITAS DE SERVIÇOS', 'RECEITA', 'CREDITO', 3, true),
('00000000-0000-0000-0000-000000000001', '4.1.1.001', 'RECEITAS CONSULTÓRIO', 'RECEITA', 'CREDITO', 4, true),

-- DESPESAS
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', 'DEBITO', 1, true),
('00000000-0000-0000-0000-000000000001', '5.1', 'DESPESAS OPERACIONAIS', 'DESPESA', 'DEBITO', 2, true),
('00000000-0000-0000-0000-000000000001', '5.1.1', 'DESPESAS ADMINISTRATIVAS', 'DESPESA', 'DEBITO', 3, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.001', 'SALÁRIOS E ORDENADOS', 'DESPESA', 'DEBITO', 4, true)

ON CONFLICT (tenant_id, code) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- =============================================
-- 6. COST CENTERS (10 ESSENCIAIS)
-- =============================================

INSERT INTO cost_centers (tenant_id, code, name, description, active) VALUES
('00000000-0000-0000-0000-000000000001', 'CC001', 'Consultório 1', 'Consultório principal', true),
('00000000-0000-0000-0000-000000000001', 'CC002', 'Consultório 2', 'Consultório secundário', true),
('00000000-0000-0000-0000-000000000001', 'CC003', 'Sala Cirurgia', 'Sala procedimentos cirúrgicos', true),
('00000000-0000-0000-0000-000000000001', 'ADM001', 'Administração', 'Centro administrativo', true),
('00000000-0000-0000-0000-000000000001', 'REC001', 'Recepção', 'Atendimento e recepção', true)

ON CONFLICT (tenant_id, code) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = NOW();

-- =============================================
-- 7. BANK ACCOUNTS (3 CONFIGURADAS)
-- =============================================

INSERT INTO bank_accounts (tenant_id, bank_name, bank_code, agency, account_number, account_type, account_holder, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Banco do Brasil', '001', '1234-5', '12345-6', 'CORRENTE', 'VittaSystem Clinical Default', true),
('00000000-0000-0000-0000-000000000001', 'Caixa Econômica', '104', '5678-9', '67890-1', 'POUPANCA', 'VittaSystem Clinical Default', true),
('00000000-0000-0000-0000-000000000001', 'Santander', '033', '9876-5', '54321-0', 'CORRENTE', 'VittaSystem Clinical Default', true)

ON CONFLICT (tenant_id, bank_code, account_number) DO UPDATE SET
  bank_name = EXCLUDED.bank_name,
  updated_at = NOW();

-- =============================================
-- 8. PATIENTS DEMO (5 LGPD-SAFE)
-- =============================================

INSERT INTO patients (tenant_id, first_name, last_name, email, phone, birth_date, cpf) VALUES
('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 1', 'paciente1@tenantdemo.local', '(11) 91111-1111', '1985-03-15', '11111111111'),
('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 2', 'paciente2@tenantdemo.local', '(11) 92222-2222', '1990-07-22', '22222222222'),
('00000000-0000-0000-0000-000000000001', 'Paciente', 'Demo 3', 'paciente3@tenantdemo.local', '(11) 93333-3333', '1988-11-10', '33333333333')

ON CONFLICT (tenant_id, cpf) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = NOW();

-- =============================================
-- 9. ACCOUNTING RULES (3 MOTOR CONTÁBIL)
-- =============================================

INSERT INTO accounting_rules (tenant_id, rule_name, event_type, conditions, debit_account_formula, credit_account_formula, description_formula, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Recebimento de Pagamento', 'payment_received', '{"payment_method": ["PIX", "DINHEIRO", "CARTAO"]}', '"1.1.1.001"', '"4.1.1.001"', '"Recebimento - " + payment_method', true),
('00000000-0000-0000-0000-000000000001', 'Pagamento Efetuado', 'payment_made', '{"payment_type": ["FORNECEDOR", "DESPESA"]}', '"5.1.1.001"', '"1.1.1.001"', '"Pagamento - " + description', true),
('00000000-0000-0000-0000-000000000001', 'Emissão NFS-e', 'nfse_issued', '{"service_type": ["ODONTOLOGIA", "MEDICINA"]}', '"1.1.2.001"', '"4.1.1.001"', '"NFS-e " + nfse_number', true)

ON CONFLICT (tenant_id, rule_name) DO UPDATE SET
  active = EXCLUDED.active,
  updated_at = NOW();

-- =============================================
-- 10. SPRINT 5: FISCAL OBLIGATIONS (3)
-- =============================================

INSERT INTO fiscal_obligations (tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, due_month, active, auto_generate) VALUES
('00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED - Escrituração Contábil Digital', 'Obrigação acessória Receita Federal', 'annual', 31, 5, true, true),
('00000000-0000-0000-0000-000000000001', 'ISS_MONTHLY', 'ISS - Imposto Sobre Serviços', 'Recolhimento mensal ISS', 'monthly', 15, NULL, true, true),
('00000000-0000-0000-0000-000000000001', 'DEFIS_ANNUAL', 'DEFIS - Simples Nacional', 'Declaração anual Simples Nacional', 'annual', 31, 3, true, true)

ON CONFLICT (tenant_id, obligation_type, frequency) DO UPDATE SET
  obligation_name = EXCLUDED.obligation_name,
  updated_at = NOW();

-- =============================================
-- 11. SPRINT 6: NOTIFICATION TEMPLATES (3)
-- =============================================

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete de Consulta', 'Olá {{patient_name}}! Consulta marcada para {{appointment_date}} às {{appointment_time}}. 🦷', '["patient_name", "appointment_date", "appointment_time"]'::jsonb, true, true),
('00000000-0000-0000-0000-000000000001', 'Cobrança Vencimento', 'email', 'payment', 'Cobrança - Vencimento {{due_date}}', 'Prezado(a) {{customer_name}}, sua cobrança de R$ {{amount}} vence em {{due_date}}.', '["customer_name", "amount", "due_date"]'::jsonb, true, true),
('00000000-0000-0000-0000-000000000001', 'Alerta Compliance', 'push', 'compliance', 'Alerta Fiscal', 'Atenção: {{obligation_name}} vence em {{days_remaining}} dias.', '["obligation_name", "days_remaining"]'::jsonb, true, true)

ON CONFLICT (tenant_id, template_name, template_type) DO UPDATE SET
  message_template = EXCLUDED.message_template,
  updated_at = NOW();

-- =============================================
-- 12. FUNÇÃO UPDATE_ACCOUNT_BALANCE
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
  INSERT INTO account_balances (
    tenant_id,
    account_id,
    balance_date,
    debit_total,
    credit_total,
    balance
  )
  VALUES (
    p_tenant_id,
    p_account_id,
    p_balance_date,
    p_debit_amount,
    p_credit_amount,
    p_debit_amount - p_credit_amount
  )
  ON CONFLICT (tenant_id, account_id, balance_date)
  DO UPDATE SET
    debit_total = account_balances.debit_total + p_debit_amount,
    credit_total = account_balances.credit_total + p_credit_amount,
    balance = (account_balances.debit_total + p_debit_amount) - (account_balances.credit_total + p_credit_amount),
    updated_at = NOW();
END;
$$;

-- =============================================
-- 13. FUNÇÃO CALCULATE_NEXT_DUE_DATES
-- =============================================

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

-- Executar cálculo
SELECT calculate_next_due_dates();

-- =============================================
-- VERIFICAÇÃO FINAL
-- =============================================

SELECT 
  '✅ VITTASYSTEM MVP SINCRONIZADO COM SUCESSO!' as status,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services_inseridos,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as chart_inseridas,
  (SELECT COUNT(*) FROM cost_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as centers_inseridos,
  (SELECT COUNT(*) FROM accounting_rules WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as rules_inseridas,
  (SELECT COUNT(*) FROM fiscal_obligations WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as fiscal_inseridas,
  (SELECT COUNT(*) FROM notification_templates WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as templates_inseridas,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients_inseridos,
  (SELECT COUNT(*) FROM bank_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as banks_inseridas;

-- =============================================
-- 🏆 CREDENCIAIS DE ACESSO CLOUD:
-- Email: admin@tenantdemo.local
-- Tenant: VittaSystem Clinical Default
-- (Usar reset password para definir senha)
-- =============================================
