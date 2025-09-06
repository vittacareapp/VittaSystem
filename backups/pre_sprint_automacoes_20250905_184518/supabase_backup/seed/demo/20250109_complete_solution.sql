-- =====================================================
-- SOLUÇÃO COMPLETA: SPRINT 0 SISTEMA DE RETENÇÃO
-- Data: 09/01/2025  
-- Objetivo: Base completa funcional para sistema
-- Estratégia: Auth → Demo Data → Retention Schema
-- =====================================================

-- STEP 1: LIMPEZA SEGURA E COMPLETA
-- =====================================================

-- Limpar em ordem reversa das dependências
DELETE FROM appointments WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM quote_items WHERE quote_id IN (SELECT id FROM quotes WHERE patient_id IN (SELECT id FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111'));
DELETE FROM quotes WHERE patient_id IN (SELECT id FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111'); 
DELETE FROM odontogram_entries WHERE patient_id IN (SELECT id FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111');
DELETE FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
DELETE FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist';

-- STEP 2: CRIAR USUÁRIOS AUTH + PROFILES
-- =====================================================

-- Inserir usuários no sistema auth (usando IDs fixos para demo)
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, 
  created_at, updated_at, raw_user_meta_data, role
) VALUES
-- Profissionais Odontologia
('prof-odonto-1a-uuid-0000-000000000001', 'profissional1a.dentista@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1A", "last_name": "Dentista", "role": "professional"}', 'authenticated'),
('prof-odonto-1b-uuid-0000-000000000002', 'profissional1b.dentista@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1B", "last_name": "Dentista", "role": "professional"}', 'authenticated'),

-- Profissionais Medicina  
('prof-medico-1a-uuid-0000-000000000003', 'profissional1a.medico@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1A", "last_name": "Médico", "role": "professional"}', 'authenticated'),
('prof-medico-1b-uuid-0000-000000000004', 'profissional1b.medico@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1B", "last_name": "Médico", "role": "professional"}', 'authenticated'),

-- Profissionais Radiologia
('prof-radio-1a-uuid-0000-000000000005', 'profissional1a.radiologista@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1A", "last_name": "Radiologista", "role": "professional"}', 'authenticated'),
('prof-radio-1b-uuid-0000-000000000006', 'profissional1b.radiologista@clinicamodelo.demo', '$2a$10$dummy.password.hash.for.demo.purposes.only', NOW(), NOW(), NOW(), '{"first_name": "Profissional 1B", "last_name": "Radiologista", "role": "professional"}', 'authenticated')

ON CONFLICT (id) DO NOTHING; -- Evitar erro se já existirem

-- Criar profiles referenciando auth.users
INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role,
  specialty_type, license_number, license_state,
  hourly_rate, commission_rate, cpf, phone, active
) VALUES
-- Odontologia (2 profissionais)
('prof-odonto-1a-uuid-0000-000000000001', '11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Dentista', 'profissional1a.dentista@clinicamodelo.demo', 'dentist', 'odontologia', 'CRO-00001-SP', 'SP', 150.00, 25.00, '10000000001', '(11) 90001-0001', true),
('prof-odonto-1b-uuid-0000-000000000002', '11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Dentista', 'profissional1b.dentista@clinicamodelo.demo', 'dentist', 'odontologia', 'CRO-00002-SP', 'SP', 180.00, 30.00, '10000000002', '(11) 90002-0002', true),

-- Medicina (2 profissionais)
('prof-medico-1a-uuid-0000-000000000003', '11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Médico', 'profissional1a.medico@clinicamodelo.demo', 'dentist', 'medicina', 'CRM-00003-SP', 'SP', 200.00, 20.00, '10000000003', '(11) 90003-0003', true),
('prof-medico-1b-uuid-0000-000000000004', '11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Médico', 'profissional1b.medico@clinicamodelo.demo', 'dentist', 'medicina', 'CRM-00004-SP', 'SP', 250.00, 15.00, '10000000004', '(11) 90004-0004', true),

-- Radiologia (2 profissionais)  
('prof-radio-1a-uuid-0000-000000000005', '11111111-1111-1111-1111-111111111111', 'Profissional 1A', 'Radiologista', 'profissional1a.radiologista@clinicamodelo.demo', 'dentist', 'radiologia', 'CRM-00005-SP', 'SP', 300.00, 15.00, '10000000005', '(11) 90005-0005', true),
('prof-radio-1b-uuid-0000-000000000006', '11111111-1111-1111-1111-111111111111', 'Profissional 1B', 'Radiologista', 'profissional1b.radiologista@clinicamodelo.demo', 'dentist', 'radiologia', 'CRM-00006-SP', 'SP', 280.00, 10.00, '10000000006', '(11) 90006-0006', true);

-- STEP 3: CRIAR PACIENTES DEMO
-- =====================================================

INSERT INTO patients (
  tenant_id, first_name, last_name, cpf, birth_date, 
  gender, phone, email, address
) VALUES
-- Para Profissional 1A Dentista (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Paciente 1A', 'Odontologia', '20000000001', '1985-01-15', 'M', '(11) 91001-0001', 'paciente1a.odontologia@demo.local', '{"street": "Rua Demo 1A, 123", "city": "São Paulo", "state": "SP", "zipcode": "01001-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2A', 'Odontologia', '20000000002', '1990-02-20', 'F', '(11) 91002-0002', 'paciente2a.odontologia@demo.local', '{"street": "Rua Demo 2A, 456", "city": "São Paulo", "state": "SP", "zipcode": "01002-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3A', 'Odontologia', '20000000003', '1988-03-25', 'M', '(11) 91003-0003', 'paciente3a.odontologia@demo.local', '{"street": "Rua Demo 3A, 789", "city": "São Paulo", "state": "SP", "zipcode": "01003-000"}'),

-- Para Profissional 1B Dentista (3 pacientes)  
('11111111-1111-1111-1111-111111111111', 'Paciente 1B', 'Odontologia', '20000000004', '1992-04-10', 'F', '(11) 91004-0004', 'paciente1b.odontologia@demo.local', '{"street": "Rua Demo 1B, 321", "city": "São Paulo", "state": "SP", "zipcode": "01004-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2B', 'Odontologia', '20000000005', '1987-05-30', 'M', '(11) 91005-0005', 'paciente2b.odontologia@demo.local', '{"street": "Rua Demo 2B, 654", "city": "São Paulo", "state": "SP", "zipcode": "01005-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3B', 'Odontologia', '20000000006', '1995-06-12', 'F', '(11) 91006-0006', 'paciente3b.odontologia@demo.local', '{"street": "Rua Demo 3B, 987", "city": "São Paulo", "state": "SP", "zipcode": "01006-000"}'),

-- Para Profissional 1A Médico (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Paciente 1A', 'Medicina', '20000000007', '1980-07-18', 'M', '(11) 92001-0007', 'paciente1a.medicina@demo.local', '{"street": "Rua Demo 1A Med, 147", "city": "São Paulo", "state": "SP", "zipcode": "02001-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2A', 'Medicina', '20000000008', '1993-08-22', 'F', '(11) 92002-0008', 'paciente2a.medicina@demo.local', '{"street": "Rua Demo 2A Med, 258", "city": "São Paulo", "state": "SP", "zipcode": "02002-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3A', 'Medicina', '20000000009', '1986-09-14', 'M', '(11) 92003-0009', 'paciente3a.medicina@demo.local', '{"street": "Rua Demo 3A Med, 369", "city": "São Paulo", "state": "SP", "zipcode": "02003-000"}'),

-- Para Profissional 1B Médico (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Paciente 1B', 'Medicina', '20000000010', '1991-10-05', 'F', '(11) 92004-0010', 'paciente1b.medicina@demo.local', '{"street": "Rua Demo 1B Med, 741", "city": "São Paulo", "state": "SP", "zipcode": "02004-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2B', 'Medicina', '20000000011', '1984-11-28', 'M', '(11) 92005-0011', 'paciente2b.medicina@demo.local', '{"street": "Rua Demo 2B Med, 852", "city": "São Paulo", "state": "SP", "zipcode": "02005-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3B', 'Medicina', '20000000012', '1989-12-03', 'F', '(11) 92006-0012', 'paciente3b.medicina@demo.local', '{"street": "Rua Demo 3B Med, 963", "city": "São Paulo", "state": "SP", "zipcode": "02006-000"}'),

-- Para Profissional 1A Radiologista (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Paciente 1A', 'Radiologia', '20000000013', '1983-01-08', 'M', '(11) 93001-0013', 'paciente1a.radiologia@demo.local', '{"street": "Rua Demo 1A Radio, 159", "city": "São Paulo", "state": "SP", "zipcode": "03001-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2A', 'Radiologia', '20000000014', '1996-02-17', 'F', '(11) 93002-0014', 'paciente2a.radiologia@demo.local', '{"street": "Rua Demo 2A Radio, 267", "city": "São Paulo", "state": "SP", "zipcode": "03002-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3A', 'Radiologia', '20000000015', '1981-03-23', 'M', '(11) 93003-0015', 'paciente3a.radiologia@demo.local', '{"street": "Rua Demo 3A Radio, 375", "city": "São Paulo", "state": "SP", "zipcode": "03003-000"}'),

-- Para Profissional 1B Radiologista (3 pacientes)
('11111111-1111-1111-1111-111111111111', 'Paciente 1B', 'Radiologia', '20000000016', '1994-04-11', 'F', '(11) 93004-0016', 'paciente1b.radiologia@demo.local', '{"street": "Rua Demo 1B Radio, 483", "city": "São Paulo", "state": "SP", "zipcode": "03004-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 2B', 'Radiologia', '20000000017', '1997-05-29', 'M', '(11) 93005-0017', 'paciente2b.radiologia@demo.local', '{"street": "Rua Demo 2B Radio, 591", "city": "São Paulo", "state": "SP", "zipcode": "03005-000"}'),
('11111111-1111-1111-1111-111111111111', 'Paciente 3B', 'Radiologia', '20000000018', '1990-06-07', 'F', '(11) 93006-0018', 'paciente3b.radiologia@demo.local', '{"street": "Rua Demo 3B Radio, 639", "city": "São Paulo", "state": "SP", "zipcode": "03006-000"}');

-- STEP 4: CRIAR AGENDAMENTOS DEMO
-- =====================================================

-- Usando schema real: dentist_id + start_time/end_time
INSERT INTO appointments (
  tenant_id, patient_id, dentist_id, title, description,
  start_time, end_time, status, type, price
) 
SELECT 
  '11111111-1111-1111-1111-111111111111',
  p.id as patient_id,
  prof.id as dentist_id,
  'Consulta ' || prof.specialty_type || ' - ' || p.first_name,
  'Atendimento com ' || prof.first_name || ' ' || prof.last_name || ' para paciente ' || p.first_name || ' ' || p.last_name,
  CURRENT_DATE + INTERVAL '1 day' + (ROW_NUMBER() OVER(ORDER BY prof.id, p.id) * INTERVAL '1 hour'),
  CURRENT_DATE + INTERVAL '1 day' + (ROW_NUMBER() OVER(ORDER BY prof.id, p.id) * INTERVAL '1 hour') + INTERVAL '1 hour',
  'scheduled',
  'consultation',
  CASE prof.specialty_type
    WHEN 'odontologia' THEN 120.00
    WHEN 'medicina' THEN 150.00 
    WHEN 'radiologia' THEN 200.00
    ELSE 100.00
  END
FROM patients p
CROSS JOIN profiles prof
WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111'
AND prof.tenant_id = '11111111-1111-1111-1111-111111111111'
AND prof.role = 'dentist'
-- Mapear cada profissional com seus 3 pacientes específicos
AND (
  (prof.email = 'profissional1a.dentista@clinicamodelo.demo' AND p.last_name = 'Odontologia' AND p.first_name IN ('Paciente 1A', 'Paciente 2A', 'Paciente 3A')) OR
  (prof.email = 'profissional1b.dentista@clinicamodelo.demo' AND p.last_name = 'Odontologia' AND p.first_name IN ('Paciente 1B', 'Paciente 2B', 'Paciente 3B')) OR
  (prof.email = 'profissional1a.medico@clinicamodelo.demo' AND p.last_name = 'Medicina' AND p.first_name IN ('Paciente 1A', 'Paciente 2A', 'Paciente 3A')) OR
  (prof.email = 'profissional1b.medico@clinicamodelo.demo' AND p.last_name = 'Medicina' AND p.first_name IN ('Paciente 1B', 'Paciente 2B', 'Paciente 3B')) OR
  (prof.email = 'profissional1a.radiologista@clinicamodelo.demo' AND p.last_name = 'Radiologia' AND p.first_name IN ('Paciente 1A', 'Paciente 2A', 'Paciente 3A')) OR
  (prof.email = 'profissional1b.radiologista@clinicamodelo.demo' AND p.last_name = 'Radiologia' AND p.first_name IN ('Paciente 1B', 'Paciente 2B', 'Paciente 3B'))
);

-- STEP 5: SCHEMA DO SISTEMA DE RETENÇÃO  
-- =====================================================

-- Tabela 1: Regras de Retenção Hierárquica
CREATE TABLE IF NOT EXISTS retention_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Configuração da regra
  rule_type TEXT NOT NULL CHECK (rule_type IN ('service', 'category', 'professional', 'clinic', 'plan')),
  target_id UUID, -- ID do alvo (service_id, professional_id, etc.)
  target_name TEXT, -- Nome para referência
  
  -- Percentual de retenção
  retention_percentage DECIMAL(5,2) NOT NULL CHECK (retention_percentage >= 0 AND retention_percentage <= 100),
  
  -- Vigência
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_until DATE,
  
  -- Controle  
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 1, -- 1=maior prioridade
  notes TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela 2: Cálculos de Retenção por Atendimento
CREATE TABLE IF NOT EXISTS retention_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Relacionamentos
  appointment_id UUID NOT NULL REFERENCES appointments(id),
  service_id UUID REFERENCES services(id), -- Opcional se appointment não tem service
  professional_id UUID NOT NULL REFERENCES profiles(id),
  
  -- Valores financeiros
  gross_amount DECIMAL(10,2) NOT NULL, -- Valor bruto do atendimento
  retention_percentage DECIMAL(5,2) NOT NULL, -- % aplicado
  retention_amount DECIMAL(10,2) NOT NULL, -- Valor retido pela clínica  
  net_amount DECIMAL(10,2) NOT NULL, -- Valor líquido do profissional
  
  -- Auditoria
  applied_rule_id UUID REFERENCES retention_rules(id),
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela 3: Pré-faturas de Repasse
CREATE TABLE IF NOT EXISTS professional_pre_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Profissional e período
  professional_id UUID NOT NULL REFERENCES profiles(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  -- Totais calculados
  total_gross DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_retained DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_net DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- Workflow de aprovação
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'paid', 'cancelled')),
  submitted_at TIMESTAMP,
  approved_at TIMESTAMP,
  approved_by UUID REFERENCES profiles(id),
  
  -- Observações
  notes TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Tabela 4: Itens das Pré-faturas
CREATE TABLE IF NOT EXISTS professional_pre_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pre_invoice_id UUID NOT NULL REFERENCES professional_pre_invoices(id) ON DELETE CASCADE,
  
  -- Referência ao cálculo original
  retention_calculation_id UUID NOT NULL REFERENCES retention_calculations(id),
  
  -- Dados desnormalizados para histórico
  appointment_date DATE NOT NULL,
  service_name TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  
  -- Valores
  gross_amount DECIMAL(10,2) NOT NULL,
  retention_amount DECIMAL(10,2) NOT NULL,
  net_amount DECIMAL(10,2) NOT NULL,
  
  created_at TIMESTAMP DEFAULT NOW()
);

-- Tabela 5: Integração com Contas a Pagar
CREATE TABLE IF NOT EXISTS professional_payables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Relacionamentos
  pre_invoice_id UUID NOT NULL REFERENCES professional_pre_invoices(id),
  accounts_payable_id UUID REFERENCES accounts_payable(id),
  
  -- Dados do pagamento
  professional_id UUID NOT NULL REFERENCES profiles(id),
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  paid_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- STEP 6: CONFIGURAR REGRAS DE RETENÇÃO DEMO
-- =====================================================

-- Regras por modalidade (prioridade 3)
INSERT INTO retention_rules (
  tenant_id, rule_type, target_name, retention_percentage, 
  priority, notes, is_active
) VALUES
('11111111-1111-1111-1111-111111111111', 'category', 'Odontologia Geral', 25.00, 3, 'Retenção padrão para procedimentos odontológicos', true),
('11111111-1111-1111-1111-111111111111', 'category', 'Medicina Geral', 20.00, 3, 'Retenção padrão para consultas médicas', true),
('11111111-1111-1111-1111-111111111111', 'category', 'Radiologia Geral', 15.00, 3, 'Retenção padrão para exames radiológicos', true);

-- Regras por profissional específico (prioridade 2 - sobrescreve categoria)
INSERT INTO retention_rules (
  tenant_id, rule_type, target_id, target_name, retention_percentage,
  priority, notes, is_active  
) VALUES
('11111111-1111-1111-1111-111111111111', 'professional', 'prof-odonto-1b-uuid-0000-000000000002', 'Profissional 1B Dentista', 30.00, 2, 'Retenção especial para especialista em endodontia', true),
('11111111-1111-1111-1111-111111111111', 'professional', 'prof-medico-1b-uuid-0000-000000000004', 'Profissional 1B Médico', 15.00, 2, 'Retenção reduzida para especialista em cardiologia', true),
('11111111-1111-1111-1111-111111111111', 'professional', 'prof-radio-1b-uuid-0000-000000000006', 'Profissional 1B Radiologista', 10.00, 2, 'Retenção mínima para especialista sênior', true);

-- STEP 7: CALCULAR RETENÇÕES PARA AGENDAMENTOS EXISTENTES
-- =====================================================

INSERT INTO retention_calculations (
  tenant_id, appointment_id, professional_id, gross_amount,
  retention_percentage, retention_amount, net_amount, applied_rule_id
)
SELECT 
  a.tenant_id,
  a.id as appointment_id,
  a.dentist_id as professional_id,
  a.price as gross_amount,
  COALESCE(
    -- Buscar regra específica do profissional primeiro (prioridade 2)  
    (SELECT rr.retention_percentage FROM retention_rules rr 
     WHERE rr.rule_type = 'professional' AND rr.target_id::text = a.dentist_id::text 
     AND rr.tenant_id = a.tenant_id AND rr.is_active = true),
    -- Senão, usar regra de categoria (prioridade 3)
    (SELECT rr.retention_percentage FROM retention_rules rr, profiles p
     WHERE rr.rule_type = 'category' AND p.id = a.dentist_id AND p.tenant_id = a.tenant_id
     AND rr.tenant_id = a.tenant_id AND rr.is_active = true
     AND ((p.specialty_type = 'odontologia' AND rr.target_name = 'Odontologia Geral') OR
          (p.specialty_type = 'medicina' AND rr.target_name = 'Medicina Geral') OR  
          (p.specialty_type = 'radiologia' AND rr.target_name = 'Radiologia Geral'))),
    -- Fallback: 20%
    20.00
  ) as retention_percentage,
  -- Calcular valor retido
  a.price * (
    COALESCE(
      (SELECT rr.retention_percentage FROM retention_rules rr 
       WHERE rr.rule_type = 'professional' AND rr.target_id::text = a.dentist_id::text 
       AND rr.tenant_id = a.tenant_id AND rr.is_active = true),
      (SELECT rr.retention_percentage FROM retention_rules rr, profiles p
       WHERE rr.rule_type = 'category' AND p.id = a.dentist_id AND p.tenant_id = a.tenant_id
       AND rr.tenant_id = a.tenant_id AND rr.is_active = true
       AND ((p.specialty_type = 'odontologia' AND rr.target_name = 'Odontologia Geral') OR
            (p.specialty_type = 'medicina' AND rr.target_name = 'Medicina Geral') OR
            (p.specialty_type = 'radiologia' AND rr.target_name = 'Radiologia Geral'))),
      20.00
    ) / 100.0
  ) as retention_amount,
  -- Calcular valor líquido
  a.price * (1 - 
    COALESCE(
      (SELECT rr.retention_percentage FROM retention_rules rr 
       WHERE rr.rule_type = 'professional' AND rr.target_id::text = a.dentist_id::text 
       AND rr.tenant_id = a.tenant_id AND rr.is_active = true),
      (SELECT rr.retention_percentage FROM retention_rules rr, profiles p
       WHERE rr.rule_type = 'category' AND p.id = a.dentist_id AND p.tenant_id = a.tenant_id
       AND rr.tenant_id = a.tenant_id AND rr.is_active = true
       AND ((p.specialty_type = 'odontologia' AND rr.target_name = 'Odontologia Geral') OR
            (p.specialty_type = 'medicina' AND rr.target_name = 'Medicina Geral') OR
            (p.specialty_type = 'radiologia' AND rr.target_name = 'Radiologia Geral'))),
      20.00
    ) / 100.0
  ) as net_amount,
  -- Aplicar ID da regra usada
  COALESCE(
    (SELECT rr.id FROM retention_rules rr 
     WHERE rr.rule_type = 'professional' AND rr.target_id::text = a.dentist_id::text 
     AND rr.tenant_id = a.tenant_id AND rr.is_active = true),
    (SELECT rr.id FROM retention_rules rr, profiles p
     WHERE rr.rule_type = 'category' AND p.id = a.dentist_id AND p.tenant_id = a.tenant_id
     AND rr.tenant_id = a.tenant_id AND rr.is_active = true
     AND ((p.specialty_type = 'odontologia' AND rr.target_name = 'Odontologia Geral') OR
          (p.specialty_type = 'medicina' AND rr.target_name = 'Medicina Geral') OR
          (p.specialty_type = 'radiologia' AND rr.target_name = 'Radiologia Geral'))
     LIMIT 1)
  ) as applied_rule_id
FROM appointments a
WHERE a.tenant_id = '11111111-1111-1111-1111-111111111111'
AND a.price IS NOT NULL AND a.price > 0;

-- =====================================================
-- STEP 8: VALIDAÇÃO COMPLETA DOS RESULTADOS
-- =====================================================

SELECT '🎯 === RESUMO SPRINT 0 COMPLETO ===' as resultado;

SELECT '✅ PROFISSIONAIS POR MODALIDADE:' as categoria;
SELECT 
  specialty_type as modalidade,
  COUNT(*) as total_profissionais,
  STRING_AGG(first_name || ' ' || last_name, ', ') as nomes
FROM profiles 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'dentist'
GROUP BY specialty_type
ORDER BY specialty_type;

SELECT '✅ PACIENTES POR MODALIDADE:' as categoria;
SELECT 
  last_name as modalidade,
  COUNT(*) as total_pacientes,
  STRING_AGG(first_name, ', ') as nomes  
FROM patients
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
GROUP BY last_name
ORDER BY last_name;

SELECT '✅ AGENDAMENTOS POR PROFISSIONAL:' as categoria;
SELECT 
  p.first_name || ' ' || p.last_name as profissional,
  p.specialty_type as modalidade,
  COUNT(a.id) as total_agendamentos,
  ROUND(SUM(a.price), 2) as valor_total_bruto
FROM appointments a
JOIN profiles p ON a.dentist_id = p.id
WHERE a.tenant_id = '11111111-1111-1111-1111-111111111111'
GROUP BY p.id, p.first_name, p.last_name, p.specialty_type
ORDER BY p.specialty_type, p.first_name;

SELECT '✅ CÁLCULOS DE RETENÇÃO:' as categoria;
SELECT 
  p.first_name || ' ' || p.last_name as profissional,
  p.specialty_type as modalidade,
  COUNT(rc.id) as total_calculos,
  ROUND(SUM(rc.gross_amount), 2) as total_bruto,
  ROUND(AVG(rc.retention_percentage), 2) as percent_retencao_medio,
  ROUND(SUM(rc.retention_amount), 2) as total_retido,
  ROUND(SUM(rc.net_amount), 2) as total_liquido
FROM retention_calculations rc
JOIN profiles p ON rc.professional_id = p.id  
WHERE rc.tenant_id = '11111111-1111-1111-1111-111111111111'
GROUP BY p.id, p.first_name, p.last_name, p.specialty_type
ORDER BY p.specialty_type, p.first_name;

SELECT '✅ REGRAS DE RETENÇÃO CONFIGURADAS:' as categoria;
SELECT 
  rule_type as tipo_regra,
  target_name as alvo,
  retention_percentage as percentual,
  priority as prioridade,
  is_active as ativa
FROM retention_rules
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
ORDER BY priority, rule_type;

-- Totais gerais
SELECT '💰 RESUMO FINANCEIRO GERAL:' as categoria;
SELECT 
  COUNT(DISTINCT professional_id) as total_profissionais,
  COUNT(*) as total_atendimentos,
  ROUND(SUM(gross_amount), 2) as valor_bruto_total,
  ROUND(SUM(retention_amount), 2) as valor_retido_total,
  ROUND(SUM(net_amount), 2) as valor_liquido_total,
  ROUND(AVG(retention_percentage), 2) as percentual_retencao_medio
FROM retention_calculations
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

SELECT '🏁 SPRINT 0 CONCLUÍDO COM SUCESSO!' as status;
