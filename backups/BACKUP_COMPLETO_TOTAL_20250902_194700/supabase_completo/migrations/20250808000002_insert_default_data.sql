/*
  # VittaCare - Dados Padrão para Tenant Modelo
  
  Inserção de dados padrão no tenant 11111111-1111-1111-1111-111111111111
  que servirá como modelo para novas clínicas:
  
  1. Serviços TUSS/CBHPM completos
  2. Plano de contas brasileiro padrão
  3. Centros de custo modelo
  4. Configurações padrão
  5. Dados exemplo para demonstração
*/

-- =============================================
-- TENANT MODELO E CONFIGURAÇÕES
-- =============================================

-- Inserir/Atualizar tenant modelo
INSERT INTO tenants (
  id,
  name,
  cnpj,
  plan,
  limits,
  onboarding_completed,
  cro_clinic,
  responsible_dentist_cro,
  specialty_focus,
  operating_hours,
  address,
  phone,
  email,
  website,
  ie,
  cnae,
  tax_regime,
  active,
  created_at,
  updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '12345678000190',
  'professional',
  '{"dentists": 10, "patients": 500, "appointments_month": 1000}',
  true,
  'CRO-SP-CLINIC-001',
  'CRO-SP-12345',
  ARRAY['Odontologia Geral', 'Ortodontia', 'Implantodontia', 'Periodontia'],
  '{
    "monday": {"start": "08:00", "end": "18:00", "active": true},
    "tuesday": {"start": "08:00", "end": "18:00", "active": true},
    "wednesday": {"start": "08:00", "end": "18:00", "active": true},
    "thursday": {"start": "08:00", "end": "18:00", "active": true},
    "friday": {"start": "08:00", "end": "18:00", "active": true},
    "saturday": {"start": "08:00", "end": "12:00", "active": true},
    "sunday": {"start": "00:00", "end": "00:00", "active": false}
  }',
  '{
    "street": "Rua das Flores, 123",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zip": "01234-567",
    "complement": "Sala 101"
  }',
  '(11) 3456-7890',
  'contato@clinicasaojoao.com.br',
  'www.clinicasaojoao.com.br',
  '123456789123',
  '8630501',
  'SIMPLES_NACIONAL',
  true,
  now(),
  now()
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = now();

-- Configurações do tenant modelo
INSERT INTO tenant_settings (
  tenant_id,
  business_hours,
  appointment_duration_default,
  appointment_buffer_minutes,
  default_payment_terms,
  interest_rate_monthly,
  penalty_rate,
  odontogram_default_view,
  require_treatment_plan,
  auto_generate_quotes,
  email_notifications,
  sms_notifications,
  session_timeout_minutes,
  require_2fa,
  password_expiry_days
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '{
    "monday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "08:00", "end": "12:00", "active": true},
    "sunday": {"active": false}
  }',
  60,
  15,
  'À vista com 5% desconto ou 30 dias',
  2.0,
  2.0,
  'adult_permanent',
  true,
  false,
  '{
    "appointments": true,
    "payments": true,
    "reports": true,
    "marketing": false,
    "reminders": true
  }',
  '{
    "appointments": true,
    "payments": true,
    "reminders": true,
    "marketing": false
  }',
  480,
  false,
  90
) ON CONFLICT (tenant_id) DO UPDATE SET
  updated_at = now();

-- =============================================
-- PLANO DE CONTAS BRASILEIRO PADRÃO
-- =============================================

-- Contas do Ativo
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, class, level, accepts_entry, active) VALUES
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'SINTETICA', 'DEBITO', 'ATIVO', 1, false, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 2, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.01', 'DISPONIBILIDADES', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.01.01', 'Caixa', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.01.02', 'Bancos Conta Movimento', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.01.03', 'Aplicações Financeiras de Liquidez Imediata', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '1.1.02', 'DIREITOS REALIZÁVEIS NO CURSO DO EXERCÍCIO SEGUINTE', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.02.01', 'Clientes', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.02.02', 'Duplicatas a Receber', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.02.03', 'Provisão para Créditos de Liquidação Duvidosa', 'ANALITICA', 'CREDITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.02.04', 'Adiantamentos a Fornecedores', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.02.05', 'Impostos a Recuperar', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '1.1.03', 'ESTOQUES', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.1.03.01', 'Materiais Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.03.02', 'Medicamentos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.1.03.03', 'Material de Expediente', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),

-- Ativo Não Circulante
('00000000-0000-0000-0000-000000000001', '1.2', 'ATIVO NÃO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 2, false, true),
('00000000-0000-0000-0000-000000000001', '1.2.01', 'REALIZÁVEL A LONGO PRAZO', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.2.01.01', 'Títulos a Receber a Longo Prazo', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '1.2.02', 'INVESTIMENTOS', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.2.02.01', 'Participações em Outras Empresas', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '1.2.03', 'IMOBILIZADO', 'SINTETICA', 'DEBITO', 'ATIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.01', 'Equipamentos Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.02', 'Móveis e Utensílios', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.03', 'Veículos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.04', 'Computadores e Periféricos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.05', 'Depreciação Acumulada - Equipamentos', 'ANALITICA', 'CREDITO', 'ATIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '1.2.03.06', 'Depreciação Acumulada - Móveis', 'ANALITICA', 'CREDITO', 'ATIVO', 4, true, true),

-- Contas do Passivo
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'SINTETICA', 'CREDITO', 'PASSIVO', 1, false, true),
('00000000-0000-0000-0000-000000000001', '2.1', 'PASSIVO CIRCULANTE', 'SINTETICA', 'CREDITO', 'PASSIVO', 2, false, true),
('00000000-0000-0000-0000-000000000001', '2.1.01', 'OBRIGAÇÕES TRABALHISTAS', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '2.1.01.01', 'Salários a Pagar', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.01.02', 'INSS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.01.03', 'FGTS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '2.1.02', 'OBRIGAÇÕES FISCAIS', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '2.1.02.01', 'ICMS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.02.02', 'ISS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.02.03', 'Simples Nacional a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),

('00000000-0000-0000-0000-000000000001', '2.1.03', 'CONTAS A PAGAR', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, false, true),
('00000000-0000-0000-0000-000000000001', '2.1.03.01', 'Fornecedores', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.03.02', 'Duplicatas a Pagar', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),
('00000000-0000-0000-0000-000000000001', '2.1.03.03', 'Empréstimos e Financiamentos', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true, true),

-- Patrimônio Líquido
('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 1, false, true),
('00000000-0000-0000-0000-000000000001', '3.1', 'CAPITAL SOCIAL', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 2, false, true),
('00000000-0000-0000-0000-000000000001', '3.1.01', 'Capital Social Subscrito', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 3, true, true),
('00000000-0000-0000-0000-000000000001', '3.1.02', 'Capital Social a Integralizar', 'ANALITICA', 'DEBITO', 'PATRIMONIO', 3, true, true),

('00000000-0000-0000-0000-000000000001', '3.2', 'RESERVAS', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 2, false, true),
('00000000-0000-0000-0000-000000000001', '3.2.01', 'Reservas de Lucros', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 3, true, true),

('00000000-0000-0000-0000-000000000001', '3.3', 'LUCROS OU PREJUÍZOS ACUMULADOS', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 2, true, true),

-- Contas de Receita
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'SINTETICA', 'CREDITO', 'RECEITA', 1, false, true),
('00000000-0000-0000-0000-000000000001', '4.1', 'RECEITA BRUTA', 'SINTETICA', 'CREDITO', 'RECEITA', 2, false, true),
('00000000-0000-0000-0000-000000000001', '4.1.01', 'RECEITA DE SERVIÇOS', 'SINTETICA', 'CREDITO', 'RECEITA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '4.1.01.01', 'Consultas Odontológicas', 'ANALITICA', 'CREDITO', 'RECEITA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4.1.01.02', 'Procedimentos Odontológicos', 'ANALITICA', 'CREDITO', 'RECEITA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4.1.01.03', 'Tratamentos Ortodônticos', 'ANALITICA', 'CREDITO', 'RECEITA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4.1.01.04', 'Implantes Dentários', 'ANALITICA', 'CREDITO', 'RECEITA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '4.1.01.05', 'Próteses Dentárias', 'ANALITICA', 'CREDITO', 'RECEITA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '4.2', 'DEDUÇÕES DA RECEITA BRUTA', 'SINTETICA', 'DEBITO', 'RECEITA', 2, false, true),
('00000000-0000-0000-0000-000000000001', '4.2.01', 'Impostos sobre Serviços', 'ANALITICA', 'DEBITO', 'RECEITA', 3, true, true),
('00000000-0000-0000-0000-000000000001', '4.2.02', 'Descontos Concedidos', 'ANALITICA', 'DEBITO', 'RECEITA', 3, true, true),

-- Contas de Despesa
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', 1, false, true),
('00000000-0000-0000-0000-000000000001', '5.1', 'DESPESAS OPERACIONAIS', 'SINTETICA', 'DEBITO', 'DESPESA', 2, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.01', 'DESPESAS COM PESSOAL', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.01.01', 'Salários e Ordenados', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.01.02', 'Encargos Sociais', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.01.03', 'Benefícios', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '5.1.02', 'DESPESAS GERAIS E ADMINISTRATIVAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.01', 'Aluguel', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.02', 'Energia Elétrica', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.03', 'Telefone e Internet', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.04', 'Material de Expediente', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.05', 'Material de Limpeza', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.06', 'Manutenção e Conservação', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.02.07', 'Seguros', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '5.1.03', 'DESPESAS COM MATERIAIS ODONTOLÓGICOS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.03.01', 'Materiais de Consumo', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.03.02', 'Medicamentos', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.03.03', 'Próteses e Laboratório', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '5.1.04', 'DESPESAS TRIBUTÁRIAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.04.01', 'Simples Nacional', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.04.02', 'ISS', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '5.1.05', 'DESPESAS FINANCEIRAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.05.01', 'Juros Passivos', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.05.02', 'Tarifas Bancárias', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),

('00000000-0000-0000-0000-000000000001', '5.1.06', 'OUTRAS DESPESAS OPERACIONAIS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, false, true),
('00000000-0000-0000-0000-000000000001', '5.1.06.01', 'Depreciações', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true),
('00000000-0000-0000-0000-000000000001', '5.1.06.02', 'Perdas com Clientes', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true, true)

ON CONFLICT (tenant_id, code) DO NOTHING;

-- =============================================
-- CENTROS DE CUSTO PADRÃO
-- =============================================

INSERT INTO cost_centers (tenant_id, code, name, description, active) VALUES
('00000000-0000-0000-0000-000000000001', '001', 'Administrativo', 'Despesas administrativas e gerenciais da clínica', true),
('00000000-0000-0000-0000-000000000001', '002', 'Consultório 1', 'Atendimentos e procedimentos do consultório principal', true),
('00000000-0000-0000-0000-000000000001', '003', 'Consultório 2', 'Atendimentos e procedimentos do consultório secundário', true),
('00000000-0000-0000-0000-000000000001', '004', 'Ortodontia', 'Centro de custo específico para tratamentos ortodônticos', true),
('00000000-0000-0000-0000-000000000001', '005', 'Implantodontia', 'Centro de custo para implantes e cirurgias', true),
('00000000-0000-0000-0000-000000000001', '006', 'Laboratório', 'Despesas com próteses e laboratório externo', true),
('00000000-0000-0000-0000-000000000001', '007', 'Radiologia', 'Exames radiológicos e de imagem', true),
('00000000-0000-0000-0000-000000000001', '008', 'Marketing', 'Campanhas publicitárias e marketing digital', true),
('00000000-0000-0000-0000-000000000001', '009', 'Tecnologia', 'Sistemas, software e equipamentos de TI', true),
('00000000-0000-0000-0000-000000000001', '010', 'Manutenção', 'Manutenção de equipamentos e infraestrutura', true)

ON CONFLICT (tenant_id, code) DO NOTHING;

-- =============================================
-- CATEGORIAS FINANCEIRAS PADRÃO
-- =============================================

-- Dados padrão para categorias financeiras por tenant

-- Garantir unique index para (tenant_id, name)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 
    FROM pg_indexes 
    WHERE schemaname = 'public' 
      AND indexname = 'uq_financial_categories_tenant_name'
  ) THEN
    CREATE UNIQUE INDEX uq_financial_categories_tenant_name 
    ON public.financial_categories (tenant_id, name);
  END IF;
END $$;

-- Inserção idempotente via NOT EXISTS
WITH payload (tenant_id, name, type, description, active) AS (
  VALUES
  ('00000000-0000-0000-0000-000000000001', 'Consultas Odontológicas', 'RECEITA', 'Receitas de consultas e avaliações', true),
  ('00000000-0000-0000-0000-000000000001', 'Procedimentos Restauradores', 'RECEITA', 'Restaurações, obturações e afins', true),
  ('00000000-0000-0000-0000-000000000001', 'Tratamentos Endodônticos', 'RECEITA', 'Tratamentos de canal e retratamentos', true),
  ('00000000-0000-0000-0000-000000000001', 'Procedimentos Cirúrgicos', 'RECEITA', 'Extrações, implantes e cirurgias', true),
  ('00000000-0000-0000-0000-000000000001', 'Ortodontia', 'RECEITA', 'Aparelhos ortodônticos e manutenções', true),
  ('00000000-0000-0000-0000-000000000001', 'Próteses Dentárias', 'RECEITA', 'Coroas, pontes e próteses removíveis', true),
  ('00000000-0000-0000-0000-000000000001', 'Periodontia', 'RECEITA', 'Tratamentos gengivais e periodontais', true),
  ('00000000-0000-0000-0000-000000000001', 'Estética Dental', 'RECEITA', 'Clareamentos, facetas e procedimentos estéticos', true),
  ('00000000-0000-0000-0000-000000000001', 'Materiais Odontológicos', 'DESPESA', 'Compra de materiais de consumo', true),
  ('00000000-0000-0000-0000-000000000001', 'Medicamentos', 'DESPESA', 'Anestésicos, antibióticos e medicamentos', true),
  ('00000000-0000-0000-0000-000000000001', 'Laboratório Externo', 'DESPESA', 'Próteses e trabalhos de laboratório', true),
  ('00000000-0000-0000-0000-000000000001', 'Pessoal e Encargos', 'DESPESA', 'Salários, encargos e benefícios', true),
  ('00000000-0000-0000-0000-000000000001', 'Aluguel e Condomínio', 'DESPESA', 'Despesas com instalações', true),
  ('00000000-0000-0000-0000-000000000001', 'Utilities', 'DESPESA', 'Energia, água, telefone e internet', true),
  ('00000000-0000-0000-0000-000000000001', 'Marketing e Publicidade', 'DESPESA', 'Campanhas e material publicitário', true),
  ('00000000-0000-0000-0000-000000000001', 'Manutenção Equipamentos', 'DESPESA', 'Manutenção preventiva e corretiva', true),
  ('00000000-0000-0000-0000-000000000001', 'Impostos e Taxas', 'DESPESA', 'Tributos e taxas regulamentares', true),
  ('00000000-0000-0000-0000-000000000001', 'Despesas Bancárias', 'DESPESA', 'Tarifas e juros bancários', true)
)
INSERT INTO financial_categories (tenant_id, name, type, description, active)
SELECT p.tenant_id::uuid, p.name, p.type, p.description, p.active
FROM payload p
WHERE NOT EXISTS (
  SELECT 1 FROM financial_categories fc
  WHERE fc.tenant_id = p.tenant_id::uuid AND fc.name = p.name
);

-- =============================================
-- CONTAS BANCÁRIAS MODELO
-- =============================================

-- Buscar conta do ativo para relacionar
DO $$
DECLARE
  account_id uuid;
BEGIN
  SELECT id INTO account_id 
  FROM chart_of_accounts 
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
    AND code = '1.1.01.02';

  INSERT INTO bank_accounts (tenant_id, chart_account_id, name, bank_code, bank_name, agency, account_number, account_type, initial_balance, current_balance, active) VALUES
  ('00000000-0000-0000-0000-000000000001', account_id, 'Banco do Brasil - Conta Corrente', '001', 'Banco do Brasil S.A.', '1234-5', '12345-6', 'CORRENTE', 50000.00, 50000.00, true),
  ('00000000-0000-0000-0000-000000000001', account_id, 'Bradesco - Conta Corrente', '237', 'Banco Bradesco S.A.', '0987-6', '98765-4', 'CORRENTE', 25000.00, 25000.00, true),
  ('00000000-0000-0000-0000-000000000001', account_id, 'Itaú - Poupança', '341', 'Itaú Unibanco S.A.', '5678-9', '56789-0', 'POUPANCA', 10000.00, 10000.00, true)
  
  ON CONFLICT DO NOTHING;
END $$;

-- =============================================
-- INSERIR SERVIÇOS TUSS/CBHPM OFICIAIS
-- =============================================

INSERT INTO services (
  tenant_id, tuss_code, cbhpm_code, sus_code, name, description, category, subcategory,
  specialty_category, complexity_level, duration_minutes, reference_price, clinic_price,
  requires_authorization, age_restriction, gender_restriction, frequency_limit, is_official, active
) VALUES

-- Consultas Odontológicas
(NULL, '31101012', '81000030', NULL, 'Consulta odontológica inicial', 'Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento', 'Consultas', 'Consulta inicial', 'odontologia', 'low', 60, 85.00, 120.00, false, NULL, NULL, NULL, true, true),
(NULL, '31101020', '81000048', NULL, 'Consulta odontológica de retorno', 'Consulta de acompanhamento e reavaliação do tratamento em andamento', 'Consultas', 'Consulta retorno', 'odontologia', 'low', 30, 55.00, 80.00, false, NULL, NULL, NULL, true, true),
(NULL, '31101038', '81000056', NULL, 'Consulta de urgência odontológica', 'Atendimento odontológico de urgência para alívio da dor', 'Consultas', 'Urgência', 'odontologia', 'medium', 45, 95.00, 150.00, false, NULL, NULL, NULL, true, true),

-- Dentística Restauradora
(NULL, '31301010', '82000015', NULL, 'Restauração de amálgama - uma face', 'Restauração dentária com amálgama em uma face do dente', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 45, 125.00, 180.00, false, NULL, NULL, NULL, true, true),
(NULL, '31301028', '82000023', NULL, 'Restauração de resina composta - uma face', 'Restauração dentária com resina composta fotopolimerizável em uma face', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 60, 185.00, 250.00, false, NULL, NULL, NULL, true, true),
(NULL, '31301036', '82000031', NULL, 'Restauração de resina composta - duas faces', 'Restauração dentária com resina composta em duas faces do dente', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 75, 245.00, 320.00, false, NULL, NULL, NULL, true, true),

-- Endodontia
(NULL, '31501016', '83000011', NULL, 'Tratamento endodôntico em dente anterior', 'Tratamento de canal em dente anterior (incisivos e caninos)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 90, 485.00, 650.00, true, NULL, NULL, NULL, true, true),
(NULL, '31501024', '83000029', NULL, 'Tratamento endodôntico em pré-molar', 'Tratamento de canal em dente pré-molar (um ou dois canais)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 120, 685.00, 850.00, true, NULL, NULL, NULL, true, true),
(NULL, '31501032', '83000037', NULL, 'Tratamento endodôntico em molar', 'Tratamento de canal em dente molar (três ou mais canais)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 150, 885.00, 1200.00, true, NULL, NULL, NULL, true, true),

-- Periodontia
(NULL, '31401014', '85000013', NULL, 'Raspagem alisamento e polimento supragengival', 'Limpeza dental - remoção de tártaro supragengival por sextante', 'Periodontia', 'Profilaxia', 'odontologia', 'low', 45, 105.00, 150.00, false, NULL, NULL, NULL, true, true),
(NULL, '31401022', '85000021', NULL, 'Raspagem alisamento e polimento subgengival', 'Raspagem subgengival por sextante', 'Periodontia', 'Tratamento periodontal', 'odontologia', 'medium', 60, 145.00, 200.00, false, NULL, NULL, NULL, true, true),

-- Cirurgia Oral
(NULL, '31701016', '84000017', NULL, 'Exodontia de dente decíduo', 'Extração de dente de leite', 'Cirurgia Oral', 'Exodontia simples', 'odontologia', 'low', 30, 85.00, 120.00, false, '0-12', NULL, NULL, true, true),
(NULL, '31701024', '84000025', NULL, 'Exodontia de dente permanente', 'Extração de dente permanente erupcionado', 'Cirurgia Oral', 'Exodontia simples', 'odontologia', 'medium', 45, 155.00, 220.00, false, NULL, NULL, NULL, true, true),
(NULL, '31701040', '84000041', NULL, 'Exodontia de dente incluso/impactado', 'Extração cirúrgica de dente incluso ou impactado', 'Cirurgia Oral', 'Exodontia complexa', 'odontologia', 'high', 120, 485.00, 650.00, true, NULL, NULL, NULL, true, true),

-- Ortodontia
(NULL, '31201016', '87000015', NULL, 'Documentação ortodôntica', 'Documentação completa para planejamento ortodôntico', 'Ortodontia', 'Documentação', 'odontologia', 'medium', 90, 325.00, 450.00, false, NULL, NULL, NULL, true, true),
(NULL, '31201024', '87000023', NULL, 'Instalação de aparelho ortodôntico fixo', 'Instalação de aparelho ortodôntico fixo metálico', 'Ortodontia', 'Instalação', 'odontologia', 'high', 120, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true),
(NULL, '31201032', '87000031', NULL, 'Manutenção ortodôntica mensal', 'Consulta mensal de manutenção ortodôntica com ajustes', 'Ortodontia', 'Manutenção', 'odontologia', 'medium', 30, 165.00, 220.00, false, NULL, NULL, NULL, true, true),

-- Prótese Dentária
(NULL, '31901014', '86000019', NULL, 'Coroa total metálica', 'Confecção e instalação de coroa total metálica', 'Prótese', 'Coroas unitárias', 'odontologia', 'high', 120, 885.00, 1200.00, true, NULL, NULL, NULL, true, true),
(NULL, '31901022', '86000027', NULL, 'Coroa total metalocerâmica', 'Confecção e instalação de coroa total metalocerâmica', 'Prótese', 'Coroas unitárias', 'odontologia', 'high', 150, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true),
(NULL, '31901064', '86000069', NULL, 'Prótese total', 'Confecção de prótese total (dentadura)', 'Prótese', 'Próteses totais', 'odontologia', 'high', 150, 1485.00, 2000.00, true, NULL, NULL, NULL, true, true),

-- Implantodontia
(NULL, '31801012', '88000011', NULL, 'Implante dentário osteointegrado', 'Instalação de implante dentário osteointegrado', 'Implantodontia', 'Implantes', 'odontologia', 'high', 90, 1885.00, 2500.00, true, NULL, NULL, NULL, true, true),
(NULL, '31801038', '88000037', NULL, 'Coroa sobre implante', 'Confecção de coroa protética sobre implante', 'Implantodontia', 'Próteses sobre implantes', 'odontologia', 'high', 120, 1485.00, 2000.00, true, NULL, NULL, NULL, true, true),

-- Odontopediatria
(NULL, '31601012', '89000013', NULL, 'Aplicação tópica de flúor', 'Aplicação tópica de flúor para prevenção de cáries', 'Odontopediatria', 'Prevenção', 'odontologia', 'low', 20, 45.00, 70.00, false, '0-18', NULL, NULL, true, true),
(NULL, '31601020', '89000021', NULL, 'Selante de fóssulas e fissuras', 'Aplicação de selante em fóssulas e fissuras', 'Odontopediatria', 'Prevenção', 'odontologia', 'low', 30, 65.00, 95.00, false, '0-18', NULL, NULL, true, true),

-- Radiologia Odontológica
(NULL, '40201015', '40201015', NULL, 'Radiografia periapical', 'Radiografia periapical de dente específico', 'Radiologia', 'Radiografia intraoral', 'radiologia', 'low', 10, 25.00, 40.00, false, NULL, NULL, NULL, true, true),
(NULL, '40201049', '40201049', NULL, 'Radiografia panorâmica', 'Radiografia panorâmica dos maxilares', 'Radiologia', 'Radiografia extraoral', 'radiologia', 'medium', 20, 85.00, 120.00, false, NULL, NULL, NULL, true, true),
(NULL, '40801020', '40801020', NULL, 'Tomografia cone beam', 'Tomografia computadorizada cone beam para implantodontia', 'Radiologia', 'Tomografia', 'radiologia', 'high', 25, 385.00, 520.00, true, NULL, NULL, NULL, true, true),

-- Estética Dental
(NULL, '31301078', '82000081', NULL, 'Clareamento dental em consultório', 'Clareamento dental supervisionado em consultório', 'Estética', 'Clareamento', 'odontologia', 'medium', 90, 485.00, 650.00, false, NULL, NULL, NULL, true, true),
(NULL, '31301094', '82000107', NULL, 'Faceta de porcelana', 'Confecção e instalação de faceta de porcelana', 'Estética', 'Facetas', 'odontologia', 'high', 120, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true),

-- Harmonização Orofacial
(NULL, '33001012', '92000013', NULL, 'Aplicação de toxina botulínica', 'Aplicação de toxina botulínica para fins terapêuticos', 'Harmonização', 'Toxina botulínica', 'odontologia', 'medium', 45, 485.00, 650.00, false, NULL, NULL, NULL, true, true),
(NULL, '33001020', '92000021', NULL, 'Preenchimento com ácido hialurônico', 'Preenchimento facial com ácido hialurônico', 'Harmonização', 'Preenchimentos', 'odontologia', 'medium', 60, 685.00, 900.00, false, NULL, NULL, NULL, true, true)

ON CONFLICT (tenant_id, tuss_code) WHERE tenant_id IS NOT NULL DO NOTHING;

-- =============================================
-- DADOS EXEMPLO PARA DEMONSTRAÇÃO
-- =============================================

-- Criar usuário demo no auth.users e users (apenas ambiente local)
DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO auth.users (id, email, raw_user_meta_data, created_at, updated_at)
    VALUES ('22222222-2222-2222-2222-222222222222', 'joao.silva@clinicasaojoao.com.br', '{"tenant_id":"11111111-1111-1111-1111-111111111111"}', now(), now());
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.users WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO public.users (id, email, created_at, updated_at)
    VALUES ('22222222-2222-2222-2222-222222222222', 'joao.silva@clinicasaojoao.com.br', now(), now());
  END IF;
END $$;

-- Profissional exemplo
INSERT INTO profiles (
  id,
  tenant_id,
  first_name,
  last_name,
  role,
  specialty_type,
  license_number,
  license_state,
  specializations,
  work_schedule,
  hourly_rate,
  commission_rate,
  cpf,
  phone,
  email,
  professional_type,
  module_permissions,
  status,
  active
) VALUES (
  '22222222-2222-2222-2222-222222222222',
  '00000000-0000-0000-0000-000000000001',
  'Dr. João',
  'Silva',
  'admin',
  'dentist',
  'CRO-SP-12345',
  'SP',
  ARRAY['Odontologia Geral', 'Ortodontia', 'Implantodontia'],
  '{
    "monday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "tuesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "wednesday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "thursday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "friday": {"start": "08:00", "end": "18:00", "active": true, "lunch_start": "12:00", "lunch_end": "13:00"},
    "saturday": {"start": "08:00", "end": "12:00", "active": true},
    "sunday": {"active": false}
  }',
  150.00,
  12.0,
  '12345678901',
  '(11) 99999-9999',
  'joao.silva@clinicasaojoao.com.br',
  'dentist',
  '{
    "clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"],
    "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"],
    "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]
  }',
  'active',
  true
) ON CONFLICT (id) DO UPDATE SET
  tenant_id = EXCLUDED.tenant_id,
  updated_at = now();

-- Pacientes exemplo
INSERT INTO patients (
  tenant_id, first_name, last_name, cpf, rg, birth_date, gender, phone, email,
  address, emergency_contact, medical_history, status
) VALUES
('00000000-0000-0000-0000-000000000001', 'Maria', 'Santos', '00000000001', '12.345.678-9', '1985-03-15', 'F', '(11) 91234-5678', 'maria.santos@email.com',
 '{"street": "Rua das Flores, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}',
 '{"name": "João Santos", "relationship": "Esposo", "phone": "(11) 98765-4321"}',
 '{"allergies": ["Penicilina"], "medications": ["Losartana 50mg"], "conditions": ["Hipertensão"]}',
 'active'),

('00000000-0000-0000-0000-000000000001', 'Pedro', 'Oliveira', '00000000002', '23.456.789-0', '1990-07-22', 'M', '(11) 92345-6789', 'pedro.oliveira@email.com',
 '{"street": "Av. Paulista, 1000", "city": "São Paulo", "state": "SP", "zip": "01310-100"}',
 '{"name": "Ana Oliveira", "relationship": "Mãe", "phone": "(11) 97654-3210"}',
 '{"allergies": [], "medications": [], "conditions": []}',
 'active'),

('00000000-0000-0000-0000-000000000001', 'Ana', 'Costa', '00000000003', '34.567.890-1', '1978-11-08', 'F', '(11) 93456-7890', 'ana.costa@email.com',
 '{"street": "Rua Augusta, 456", "city": "São Paulo", "state": "SP", "zip": "01305-000"}',
 '{"name": "Carlos Costa", "relationship": "Marido", "phone": "(11) 96543-2109"}',
 '{"allergies": ["Látex"], "medications": [], "conditions": ["Diabetes tipo 2"]}',
 'active')

ON CONFLICT DO NOTHING;

