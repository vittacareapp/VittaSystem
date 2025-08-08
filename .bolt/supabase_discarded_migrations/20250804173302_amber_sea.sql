/*
  # Sistema de Ortodontia Recorrente, Contratos Obrigatórios e Auditoria

  1. Novas Tabelas
    - `contract_templates` - Modelos de contrato
    - `orthodontic_contracts` - Contratos ortodônticos recorrentes
    - `contract_installments` - Parcelas automáticas
    - `invoice_requests` - Solicitações de NF
    - `commission_reports` - Relatórios de comissão
    - `audit_logs` - Logs de auditoria

  2. Funcionalidades
    - Contratos obrigatórios para todos os serviços
    - Minuta padrão de prestação de serviços odontológicos
    - Ortodontia com parcelas recorrentes
    - Sistema de auditoria completo
    - Relatórios de comissão por profissional
*/

-- Modelos de contrato
CREATE TABLE IF NOT EXISTS contract_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  name text NOT NULL,
  description text,
  template_type text NOT NULL DEFAULT 'general', -- general, orthodontic, prosthetic, surgical
  content text NOT NULL,
  variables jsonb DEFAULT '{}',
  is_default boolean DEFAULT false,
  active boolean DEFAULT true,
  created_by uuid NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Contratos ortodônticos recorrentes
CREATE TABLE IF NOT EXISTS orthodontic_contracts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  patient_id uuid NOT NULL,
  dentist_id uuid NOT NULL,
  treatment_type text NOT NULL, -- fixed, removable, invisible, functional
  appliance_type text,
  total_sessions integer NOT NULL DEFAULT 24,
  session_duration integer DEFAULT 60, -- minutes
  monthly_fee numeric(10,2) NOT NULL,
  total_treatment_value numeric(10,2) NOT NULL,
  start_date date NOT NULL,
  expected_end_date date,
  actual_end_date date,
  payment_day integer DEFAULT 5, -- dia do mês para cobrança
  auto_generate_installments boolean DEFAULT true,
  status text DEFAULT 'active', -- active, paused, completed, cancelled
  treatment_notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Parcelas de contratos (automáticas)
CREATE TABLE IF NOT EXISTS contract_installments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  contract_id uuid NOT NULL REFERENCES contracts(id) ON DELETE CASCADE,
  orthodontic_contract_id uuid REFERENCES orthodontic_contracts(id) ON DELETE CASCADE,
  installment_number integer NOT NULL,
  due_date date NOT NULL,
  amount numeric(10,2) NOT NULL,
  status text DEFAULT 'pending', -- pending, paid, overdue, cancelled
  payment_date date,
  payment_method text,
  account_receivable_id uuid REFERENCES accounts_receivable(id),
  auto_generated boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Solicitações de Nota Fiscal
CREATE TABLE IF NOT EXISTS invoice_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  payment_id uuid NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable(id),
  customer_id uuid NOT NULL REFERENCES customers(id),
  invoice_type text DEFAULT 'service', -- service, product
  total_amount numeric(10,2) NOT NULL,
  tax_amount numeric(10,2) DEFAULT 0,
  description text NOT NULL,
  service_items jsonb DEFAULT '[]',
  status text DEFAULT 'requested', -- requested, generated, sent, cancelled
  invoice_number text,
  invoice_date date,
  xml_path text,
  pdf_path text,
  requested_by uuid NOT NULL,
  requested_at timestamptz DEFAULT now(),
  generated_at timestamptz,
  observations text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Relatórios de comissão
CREATE TABLE IF NOT EXISTS commission_reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  professional_id uuid NOT NULL,
  report_month integer NOT NULL,
  report_year integer NOT NULL,
  total_services integer DEFAULT 0,
  total_revenue numeric(10,2) DEFAULT 0,
  total_commission numeric(10,2) DEFAULT 0,
  commission_rate numeric(5,2) DEFAULT 0,
  payment_status text DEFAULT 'pending', -- pending, paid, cancelled
  payment_date date,
  payment_method text,
  bank_account_id uuid REFERENCES bank_accounts(id),
  observations text,
  generated_by uuid NOT NULL,
  generated_at timestamptz DEFAULT now(),
  paid_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Logs de auditoria
CREATE TABLE IF NOT EXISTS audit_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL,
  action text NOT NULL, -- create, update, delete, login, logout, payment, etc
  table_name text,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address inet,
  user_agent text,
  session_id text,
  timestamp timestamptz DEFAULT now(),
  additional_data jsonb DEFAULT '{}'
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_contract_templates_tenant_type ON contract_templates(tenant_id, template_type);
CREATE INDEX IF NOT EXISTS idx_orthodontic_contracts_patient ON orthodontic_contracts(tenant_id, patient_id);
CREATE INDEX IF NOT EXISTS idx_contract_installments_contract ON contract_installments(contract_id, due_date);
CREATE INDEX IF NOT EXISTS idx_invoice_requests_status ON invoice_requests(tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_commission_reports_professional_period ON commission_reports(professional_id, report_year, report_month);
CREATE INDEX IF NOT EXISTS idx_audit_logs_tenant_timestamp ON audit_logs(tenant_id, timestamp DESC);
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_action ON audit_logs(user_id, action, timestamp DESC);

-- RLS (Row Level Security)
ALTER TABLE contract_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE orthodontic_contracts ENABLE ROW LEVEL SECURITY;
ALTER TABLE contract_installments ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE commission_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE audit_logs ENABLE ROW LEVEL SECURITY;

-- Políticas RLS
CREATE POLICY "Users can access their tenant contract templates"
  ON contract_templates
  FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can access their tenant orthodontic contracts"
  ON orthodontic_contracts
  FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can access their tenant contract installments"
  ON contract_installments
  FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can access their tenant invoice requests"
  ON invoice_requests
  FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can access their tenant commission reports"
  ON commission_reports
  FOR ALL
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

CREATE POLICY "Users can access their tenant audit logs"
  ON audit_logs
  FOR SELECT
  TO authenticated
  USING (tenant_id = (SELECT tenant_id FROM profiles WHERE id = auth.uid()));

-- Inserir modelo padrão de contrato odontológico
INSERT INTO contract_templates (tenant_id, name, description, template_type, content, variables, is_default, created_by)
VALUES (
  '11111111-1111-1111-1111-111111111111',
  'Contrato Padrão de Prestação de Serviços Odontológicos',
  'Modelo padrão para prestação de serviços odontológicos e correlatos',
  'general',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS E CORRELATOS

CONTRATANTE:
Nome/Razão Social: {{clinica_nome}}
CNPJ: {{clinica_cnpj}}
Endereço: {{clinica_endereco}}
Telefone: {{clinica_telefone}}
E-mail: {{clinica_email}}
Responsável Técnico: {{responsavel_tecnico}}
CRO: {{cro_numero}}

CONTRATADO(A):
Nome: {{paciente_nome}}
CPF: {{paciente_cpf}}
RG: {{paciente_rg}}
Data de Nascimento: {{paciente_nascimento}}
Endereço: {{paciente_endereco}}
Telefone: {{paciente_telefone}}
E-mail: {{paciente_email}}

CLÁUSULA 1ª - DO OBJETO
O presente contrato tem por objeto a prestação de serviços odontológicos e correlatos, conforme discriminado abaixo:

{{servicos_detalhados}}

CLÁUSULA 2ª - DO VALOR E FORMA DE PAGAMENTO
O valor total dos serviços é de R$ {{valor_total}} ({{valor_extenso}}).
Forma de pagamento: {{forma_pagamento}}
{{#if parcelas}}
Parcelamento: {{parcelas_quantidade}}x de R$ {{parcela_valor}}
Vencimento da primeira parcela: {{primeira_parcela}}
Demais parcelas: Todo dia {{dia_vencimento}} de cada mês
{{/if}}

CLÁUSULA 3ª - DAS OBRIGAÇÕES DO CONTRATANTE
a) Prestar os serviços odontológicos com qualidade e dentro dos padrões técnicos;
b) Utilizar materiais de primeira qualidade;
c) Manter sigilo profissional;
d) Fornecer todas as orientações necessárias ao tratamento;
e) Emitir recibos dos pagamentos recebidos.

CLÁUSULA 4ª - DAS OBRIGAÇÕES DO CONTRATADO
a) Comparecer pontualmente às consultas agendadas;
b) Seguir rigorosamente as orientações profissionais;
c) Efetuar os pagamentos nas datas acordadas;
d) Comunicar qualquer alteração em seus dados pessoais;
e) Informar sobre alergias, medicamentos em uso ou condições de saúde relevantes.

CLÁUSULA 5ª - DO PRAZO
O presente contrato terá vigência de {{data_inicio}} até {{data_fim}}, podendo ser prorrogado mediante acordo entre as partes.

CLÁUSULA 6ª - DO CANCELAMENTO
O contrato poderá ser cancelado:
a) Por mútuo acordo entre as partes;
b) Por inadimplência superior a 30 dias;
c) Por descumprimento das obrigações contratuais;
d) Por impossibilidade técnica de continuidade do tratamento.

CLÁUSULA 7ª - DAS DISPOSIÇÕES GERAIS
a) Os casos omissos serão resolvidos de comum acordo;
b) Fica eleito o foro da comarca de {{cidade_foro}} para dirimir questões oriundas deste contrato;
c) O presente contrato substitui qualquer acordo anterior.

CLÁUSULA 8ª - DA GARANTIA
Os serviços prestados possuem garantia conforme estabelecido pelo Código de Defesa do Consumidor e normas do Conselho Federal de Odontologia.

{{cidade}}, {{data_assinatura}}

_________________________________    _________________________________
{{clinica_nome}}                     {{paciente_nome}}
CNPJ: {{clinica_cnpj}}              CPF: {{paciente_cpf}}
CONTRATANTE                          CONTRATADO(A)

Testemunhas:
1. _________________________ CPF: _________________
2. _________________________ CPF: _________________',
  '{
    "clinica_nome": "Nome da Clínica",
    "clinica_cnpj": "CNPJ da Clínica",
    "clinica_endereco": "Endereço da Clínica",
    "clinica_telefone": "Telefone da Clínica",
    "clinica_email": "Email da Clínica",
    "responsavel_tecnico": "Nome do Responsável Técnico",
    "cro_numero": "Número do CRO",
    "paciente_nome": "Nome do Paciente",
    "paciente_cpf": "CPF do Paciente",
    "paciente_rg": "RG do Paciente",
    "paciente_nascimento": "Data de Nascimento",
    "paciente_endereco": "Endereço do Paciente",
    "paciente_telefone": "Telefone do Paciente",
    "paciente_email": "Email do Paciente",
    "servicos_detalhados": "Lista de Serviços",
    "valor_total": "Valor Total",
    "valor_extenso": "Valor por Extenso",
    "forma_pagamento": "Forma de Pagamento",
    "parcelas_quantidade": "Quantidade de Parcelas",
    "parcela_valor": "Valor da Parcela",
    "primeira_parcela": "Data da Primeira Parcela",
    "dia_vencimento": "Dia do Vencimento",
    "data_inicio": "Data de Início",
    "data_fim": "Data de Fim",
    "cidade_foro": "Cidade do Foro",
    "cidade": "Cidade",
    "data_assinatura": "Data de Assinatura"
  }',
  true,
  '22222222-2222-2222-2222-222222222222'
);

-- Função para gerar parcelas automáticas de ortodontia
CREATE OR REPLACE FUNCTION generate_orthodontic_installments(
  p_orthodontic_contract_id uuid,
  p_start_date date,
  p_monthly_fee numeric,
  p_total_sessions integer,
  p_payment_day integer DEFAULT 5
) RETURNS void AS $$
DECLARE
  v_tenant_id uuid;
  v_contract_id uuid;
  v_current_date date;
  v_installment_number integer;
  v_months_total integer;
BEGIN
  -- Buscar dados do contrato ortodôntico
  SELECT tenant_id, contract_id INTO v_tenant_id, v_contract_id
  FROM orthodontic_contracts 
  WHERE id = p_orthodontic_contract_id;
  
  -- Calcular número de meses (baseado em sessões mensais)
  v_months_total := CEIL(p_total_sessions::numeric / 1); -- 1 sessão por mês
  
  -- Gerar parcelas mensais
  FOR v_installment_number IN 1..v_months_total LOOP
    v_current_date := p_start_date + INTERVAL '1 month' * (v_installment_number - 1);
    
    -- Ajustar para o dia específico do mês
    v_current_date := date_trunc('month', v_current_date) + INTERVAL '1 day' * (p_payment_day - 1);
    
    INSERT INTO contract_installments (
      tenant_id,
      contract_id,
      orthodontic_contract_id,
      installment_number,
      due_date,
      amount,
      auto_generated
    ) VALUES (
      v_tenant_id,
      v_contract_id,
      p_orthodontic_contract_id,
      v_installment_number,
      v_current_date,
      p_monthly_fee,
      true
    );
  END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Função para gerar relatório de comissão mensal
CREATE OR REPLACE FUNCTION generate_commission_report(
  p_tenant_id uuid,
  p_professional_id uuid,
  p_month integer,
  p_year integer
) RETURNS uuid AS $$
DECLARE
  v_report_id uuid;
  v_total_services integer;
  v_total_revenue numeric(10,2);
  v_total_commission numeric(10,2);
  v_avg_commission_rate numeric(5,2);
BEGIN
  -- Verificar se já existe relatório para o período
  SELECT id INTO v_report_id
  FROM commission_reports
  WHERE tenant_id = p_tenant_id
    AND professional_id = p_professional_id
    AND report_month = p_month
    AND report_year = p_year;
  
  IF v_report_id IS NOT NULL THEN
    RETURN v_report_id; -- Já existe
  END IF;
  
  -- Calcular totais do período
  SELECT 
    COUNT(*),
    COALESCE(SUM(cp.service_amount), 0),
    COALESCE(SUM(cp.commission_amount), 0),
    COALESCE(AVG(cp.commission_rate), 0)
  INTO v_total_services, v_total_revenue, v_total_commission, v_avg_commission_rate
  FROM commission_payments cp
  WHERE cp.tenant_id = p_tenant_id
    AND cp.professional_id = p_professional_id
    AND EXTRACT(MONTH FROM cp.service_date) = p_month
    AND EXTRACT(YEAR FROM cp.service_date) = p_year;
  
  -- Criar relatório
  INSERT INTO commission_reports (
    tenant_id,
    professional_id,
    report_month,
    report_year,
    total_services,
    total_revenue,
    total_commission,
    commission_rate,
    generated_by
  ) VALUES (
    p_tenant_id,
    p_professional_id,
    p_month,
    p_year,
    COALESCE(v_total_services, 0),
    COALESCE(v_total_revenue, 0),
    COALESCE(v_total_commission, 0),
    COALESCE(v_avg_commission_rate, 0),
    p_professional_id
  ) RETURNING id INTO v_report_id;
  
  RETURN v_report_id;
END;
$$ LANGUAGE plpgsql;

-- Função para log de auditoria
CREATE OR REPLACE FUNCTION log_audit_event(
  p_tenant_id uuid,
  p_user_id uuid,
  p_action text,
  p_table_name text DEFAULT NULL,
  p_record_id uuid DEFAULT NULL,
  p_old_values jsonb DEFAULT NULL,
  p_new_values jsonb DEFAULT NULL,
  p_additional_data jsonb DEFAULT '{}'
) RETURNS uuid AS $$
DECLARE
  v_log_id uuid;
BEGIN
  INSERT INTO audit_logs (
    tenant_id,
    user_id,
    action,
    table_name,
    record_id,
    old_values,
    new_values,
    additional_data
  ) VALUES (
    p_tenant_id,
    p_user_id,
    p_action,
    p_table_name,
    p_record_id,
    p_old_values,
    p_new_values,
    p_additional_data
  ) RETURNING id INTO v_log_id;
  
  RETURN v_log_id;
END;
$$ LANGUAGE plpgsql;

-- Trigger para auditoria automática em tabelas críticas
CREATE OR REPLACE FUNCTION audit_trigger_function() RETURNS trigger AS $$
DECLARE
  v_tenant_id uuid;
  v_user_id uuid;
  v_old_values jsonb;
  v_new_values jsonb;
BEGIN
  -- Tentar extrair tenant_id do registro
  IF TG_OP = 'DELETE' THEN
    v_tenant_id := OLD.tenant_id;
    v_old_values := to_jsonb(OLD);
    v_new_values := NULL;
  ELSE
    v_tenant_id := NEW.tenant_id;
    v_new_values := to_jsonb(NEW);
    IF TG_OP = 'UPDATE' THEN
      v_old_values := to_jsonb(OLD);
    ELSE
      v_old_values := NULL;
    END IF;
  END IF;
  
  -- Buscar user_id da sessão atual
  v_user_id := auth.uid();
  
  -- Registrar log
  IF v_tenant_id IS NOT NULL AND v_user_id IS NOT NULL THEN
    PERFORM log_audit_event(
      v_tenant_id,
      v_user_id,
      TG_OP,
      TG_TABLE_NAME,
      CASE WHEN TG_OP = 'DELETE' THEN OLD.id ELSE NEW.id END,
      v_old_values,
      v_new_values
    );
  END IF;
  
  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- Aplicar triggers de auditoria em tabelas críticas
DROP TRIGGER IF EXISTS audit_accounts_payable ON accounts_payable;
CREATE TRIGGER audit_accounts_payable
  AFTER INSERT OR UPDATE OR DELETE ON accounts_payable
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_accounts_receivable ON accounts_receivable;
CREATE TRIGGER audit_accounts_receivable
  AFTER INSERT OR UPDATE OR DELETE ON accounts_receivable
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_payments ON payments;
CREATE TRIGGER audit_payments
  AFTER INSERT OR UPDATE OR DELETE ON payments
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();

DROP TRIGGER IF EXISTS audit_contracts ON contracts;
CREATE TRIGGER audit_contracts
  AFTER INSERT OR UPDATE OR DELETE ON contracts
  FOR EACH ROW EXECUTE FUNCTION audit_trigger_function();