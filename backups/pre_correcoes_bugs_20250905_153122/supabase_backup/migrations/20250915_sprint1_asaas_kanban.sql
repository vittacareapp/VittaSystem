/*
  # SPRINT 1 - ASAAS Gateway + Funil de Vendas Kanban
  
  Implementa:
  1. Configuração de gateway de pagamentos (ASAAS)
  2. Transações de pagamento completas
  3. Sistema de notificações internas
  4. Extensões na tabela treatment_plans para kanban
  
  Tenant Modelo: 00000000-0000-0000-0000-000000000001
*/

-- =============================================
-- CONFIGURAÇÃO DE GATEWAY DE PAGAMENTOS
-- =============================================

CREATE TABLE IF NOT EXISTS payment_gateway_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Provider info
  provider text DEFAULT 'asaas' CHECK (provider IN ('asaas', 'stripe', 'pagarme', 'mercadopago')),
  
  -- Credentials (criptografadas em produção)
  api_key_sandbox text,
  api_key_production text,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  
  -- Webhook configuration
  webhook_url text,
  webhook_secret text DEFAULT gen_random_uuid()::text,
  
  -- Settings
  default_payment_methods text[] DEFAULT ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  auto_emit_nfse boolean DEFAULT false,
  
  -- PIX specific
  pix_expires_minutes integer DEFAULT 60,
  
  -- Boleto specific  
  boleto_expires_days integer DEFAULT 7,
  boleto_discount_days integer DEFAULT 0,
  boleto_discount_percentage decimal(5,2) DEFAULT 0,
  
  -- Credit card specific
  max_installments integer DEFAULT 12,
  min_installment_value decimal(10,2) DEFAULT 30.00,
  
  -- Status e controle
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  test_results jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT uq_payment_gateway_tenant_provider UNIQUE (tenant_id, provider)
);

-- =============================================
-- TRANSAÇÕES DE PAGAMENTO DETALHADAS
-- =============================================

CREATE TABLE IF NOT EXISTS payment_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable(id) NOT NULL,
  
  -- ASAAS identifiers
  asaas_payment_id text UNIQUE,
  asaas_customer_id text NOT NULL,
  
  -- Payment details
  amount decimal(12,2) NOT NULL,
  payment_method text CHECK (payment_method IN ('PIX', 'BOLETO', 'CREDIT_CARD')) NOT NULL,
  installments integer DEFAULT 1 CHECK (installments BETWEEN 1 AND 24),
  
  -- Status tracking detalhado
  status text DEFAULT 'PENDING' CHECK (status IN (
    'PENDING',           -- Criado, aguardando pagamento
    'RECEIVED',          -- Recebido pelo gateway
    'CONFIRMED',         -- Confirmado e processado
    'FAILED',            -- Falha no pagamento
    'CANCELLED',         -- Cancelado pelo sistema
    'REFUNDED',          -- Estornado
    'CHARGEBACK'         -- Contestado
  )),
  status_updated_at timestamptz DEFAULT now(),
  
  -- Payment-specific data
  pix_qr_code text,
  pix_qr_code_image text, -- Base64 da imagem
  pix_expires_at timestamptz,
  
  boleto_url text,
  boleto_barcode text,
  boleto_expires_at timestamptz,
  boleto_discount_value decimal(10,2) DEFAULT 0,
  
  credit_card_link text,
  credit_card_expires_at timestamptz,
  credit_card_fee decimal(10,2) DEFAULT 0,
  
  -- Webhook data
  webhook_received_at timestamptz,
  webhook_data jsonb DEFAULT '{}'::jsonb,
  confirmation_code text,
  
  -- Customer data (cache para performance)
  customer_data jsonb DEFAULT '{}'::jsonb,
  
  -- Metadata e controle
  description text NOT NULL,
  external_reference text,
  
  -- Retry control
  retry_count integer DEFAULT 0,
  last_retry_at timestamptz,
  next_retry_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Unique constraints para integridade
  CONSTRAINT uq_payment_transactions_asaas_payment UNIQUE (asaas_payment_id)
);

-- =============================================
-- EXTENSÕES TREATMENT_PLANS PARA KANBAN
-- =============================================

-- Adicionar colunas para funil de vendas se não existirem
ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_status text 
DEFAULT 'draft' CHECK (quote_status IN ('draft', 'sent', 'negotiating', 'approved', 'rejected'));

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS assigned_secretary_id uuid REFERENCES profiles(id);

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_sent_at timestamptz;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_responded_at timestamptz;

-- Campos financeiros para orçamentos
ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS total_value decimal(12,2) DEFAULT 0;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS payment_terms jsonb DEFAULT '{
  "installments": 1,
  "down_payment_percentage": 0,
  "discount_percentage": 0,
  "payment_methods": ["PIX", "BOLETO", "CREDIT_CARD"]
}'::jsonb;

-- Posição no kanban para ordenação
ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS kanban_position integer DEFAULT 0;

-- Dados do orçamento
ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_notes text;

ALTER TABLE treatment_plans 
ADD COLUMN IF NOT EXISTS quote_valid_until date;

-- =============================================
-- SISTEMA DE NOTIFICAÇÕES INTERNAS
-- =============================================

CREATE TABLE IF NOT EXISTS internal_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  user_id uuid REFERENCES profiles(id), -- NULL = notificação geral
  
  -- Notification details
  type text NOT NULL CHECK (type IN (
    'quote_created',        -- Orçamento criado
    'quote_updated',        -- Status do orçamento mudou
    'quote_approved',       -- Orçamento aprovado
    'payment_received',     -- Pagamento confirmado
    'payment_failed',       -- Pagamento falhou
    'contract_signed',      -- Contrato assinado
    'nfse_emitted',         -- NFS-e emitida
    'system_alert'          -- Alerta do sistema
  )),
  
  title text NOT NULL,
  message text NOT NULL,
  
  -- Related entity
  related_entity_type text CHECK (related_entity_type IN (
    'treatment_plan', 
    'payment_transaction', 
    'contract',
    'account_receivable',
    'nfse_emission'
  )),
  related_entity_id uuid,
  
  -- Ação sugerida
  action_url text,
  action_label text,
  
  -- Priority
  priority text DEFAULT 'normal' CHECK (priority IN ('low', 'normal', 'high', 'urgent')),
  
  -- Status
  read_at timestamptz,
  dismissed_at timestamptz,
  
  created_at timestamptz DEFAULT now()
);

-- =============================================
-- TRIGGERS AUTOMÁTICOS PARA NOTIFICAÇÕES
-- =============================================

-- Trigger para notificar mudanças de status no funil
CREATE OR REPLACE FUNCTION notify_quote_status_change()
RETURNS TRIGGER AS $$
BEGIN
  -- Notificar quando orçamento muda de status
  IF OLD.quote_status IS DISTINCT FROM NEW.quote_status THEN
    
    -- Notificar secretária responsável
    IF NEW.assigned_secretary_id IS NOT NULL THEN
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message, 
        related_entity_type, related_entity_id, action_url, priority
      ) VALUES (
        NEW.tenant_id,
        NEW.assigned_secretary_id,
        'quote_updated',
        'Orçamento atualizado',
        'Orçamento #' || NEW.plan_number || ' mudou para: ' || 
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'APROVADO ✅'
          WHEN 'rejected' THEN 'REJEITADO ❌'
          WHEN 'negotiating' THEN 'EM NEGOCIAÇÃO 💬'
          WHEN 'sent' THEN 'APRESENTADO 📤'
          ELSE NEW.quote_status
        END,
        'treatment_plan',
        NEW.id,
        '/sales/kanban?quote=' || NEW.id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'high'
          WHEN 'rejected' THEN 'normal'
          ELSE 'normal'
        END
      );
    END IF;
    
    -- Notificar dentista se orçamento foi aprovado/rejeitado
    IF NEW.quote_status IN ('approved', 'rejected') THEN
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message, 
        related_entity_type, related_entity_id, action_url, priority
      ) VALUES (
        NEW.tenant_id,
        NEW.dentist_id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'quote_approved'
          ELSE 'quote_updated'
        END,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'Orçamento Aprovado! 🎉'
          ELSE 'Orçamento Rejeitado'
        END,
        'Orçamento #' || NEW.plan_number || ' do paciente foi ' || 
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'aprovado pelo cliente'
          ELSE 'rejeitado pelo cliente'
        END,
        'treatment_plan',
        NEW.id,
        '/clinical/patients/' || NEW.patient_id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'high'
          ELSE 'normal'
        END
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger
DROP TRIGGER IF EXISTS trigger_notify_quote_status_change ON treatment_plans;
CREATE TRIGGER trigger_notify_quote_status_change
  AFTER UPDATE ON treatment_plans
  FOR EACH ROW
  EXECUTE FUNCTION notify_quote_status_change();

-- =============================================
-- DADOS PADRÃO TENANT MODELO
-- =============================================

-- Inserir configuração padrão ASAAS no tenant modelo
INSERT INTO payment_gateway_configurations (
  tenant_id,
  provider,
  api_key_sandbox,
  environment,
  webhook_url,
  default_payment_methods,
  auto_emit_nfse,
  pix_expires_minutes,
  boleto_expires_days,
  max_installments,
  min_installment_value,
  active
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Tenant modelo CORRETO
  'asaas',
  '$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4',
  'sandbox',
  'https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas',
  ARRAY['PIX', 'BOLETO', 'CREDIT_CARD'],
  false, -- Sandbox não emite NFS-e real
  60,    -- PIX expira em 60 minutos
  7,     -- Boleto expira em 7 dias
  12,    -- Máximo 12 parcelas no cartão
  30.00, -- Valor mínimo R$ 30 por parcela
  true
) ON CONFLICT (tenant_id, provider) DO UPDATE SET
  api_key_sandbox = EXCLUDED.api_key_sandbox,
  webhook_url = EXCLUDED.webhook_url,
  default_payment_methods = EXCLUDED.default_payment_methods,
  updated_at = now();

-- =============================================
-- FUNÇÕES UTILITÁRIAS
-- =============================================

-- Função para buscar configuração ASAAS de um tenant
CREATE OR REPLACE FUNCTION get_asaas_config(p_tenant_id uuid)
RETURNS payment_gateway_configurations AS $$
DECLARE
  config payment_gateway_configurations;
BEGIN
  SELECT * INTO config
  FROM payment_gateway_configurations 
  WHERE tenant_id = p_tenant_id 
    AND provider = 'asaas' 
    AND active = true;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ASAAS configuration not found for tenant %', p_tenant_id;
  END IF;
  
  RETURN config;
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar posição no kanban
CREATE OR REPLACE FUNCTION update_kanban_position(
  p_treatment_plan_id uuid,
  p_new_status text,
  p_user_id uuid DEFAULT NULL
)
RETURNS void AS $$
DECLARE
  v_tenant_id uuid;
  v_max_position integer;
BEGIN
  -- Buscar tenant_id do treatment_plan
  SELECT tenant_id INTO v_tenant_id
  FROM treatment_plans 
  WHERE id = p_treatment_plan_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Treatment plan not found: %', p_treatment_plan_id;
  END IF;
  
  -- Buscar maior posição na nova coluna
  SELECT COALESCE(MAX(kanban_position), 0) + 1 INTO v_max_position
  FROM treatment_plans 
  WHERE tenant_id = v_tenant_id 
    AND quote_status = p_new_status;
  
  -- Atualizar status e posição
  UPDATE treatment_plans SET
    quote_status = p_new_status,
    kanban_position = v_max_position,
    quote_responded_at = CASE 
      WHEN p_new_status IN ('approved', 'rejected') THEN now()
      ELSE quote_responded_at
    END,
    quote_sent_at = CASE 
      WHEN p_new_status = 'sent' THEN now()
      ELSE quote_sent_at  
    END,
    updated_at = now()
  WHERE id = p_treatment_plan_id;
  
  -- Log da mudança
  INSERT INTO internal_notifications (
    tenant_id, user_id, type, title, message, 
    related_entity_type, related_entity_id
  ) VALUES (
    v_tenant_id,
    p_user_id,
    'quote_updated',
    'Status atualizado via Kanban',
    'Orçamento movido para: ' || p_new_status,
    'treatment_plan',
    p_treatment_plan_id
  );
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- VIEWS PARA PERFORMANCE DO KANBAN
-- =============================================

-- View otimizada para dados do kanban
CREATE OR REPLACE VIEW kanban_quotes_view AS
SELECT 
  tp.id,
  tp.tenant_id,
  tp.patient_id,
  tp.dentist_id,
  tp.assigned_secretary_id,
  tp.plan_number,
  tp.title,
  tp.total_estimated_cost as total_value,
  tp.quote_status,
  tp.payment_terms,
  tp.created_at,
  tp.quote_sent_at,
  tp.quote_responded_at,
  tp.kanban_position,
  tp.quote_notes,
  tp.quote_valid_until,
  
  -- Dados do paciente
  (p.first_name || ' ' || p.last_name) as patient_name,
  p.email as patient_email,
  p.phone as patient_phone,
  p.cpf as patient_cpf,
  
  -- Dados do dentista
  (d.first_name || ' ' || d.last_name) as dentist_name,
  d.specializations[1] as dentist_specialty,
  
  -- Dados da secretária
  (s.first_name || ' ' || s.last_name) as secretary_name,
  
  -- Métricas calculadas
  CASE 
    WHEN tp.quote_responded_at IS NOT NULL THEN
      EXTRACT(DAYS FROM tp.quote_responded_at - tp.created_at)
    ELSE
      EXTRACT(DAYS FROM now() - tp.created_at)
  END as days_in_pipeline,
  
  CASE 
    WHEN tp.quote_valid_until IS NOT NULL AND tp.quote_valid_until < CURRENT_DATE THEN
      true
    ELSE false
  END as is_expired

FROM treatment_plans tp
  LEFT JOIN patients p ON tp.patient_id = p.id
  LEFT JOIN profiles d ON tp.dentist_id = d.id  
  LEFT JOIN profiles s ON tp.assigned_secretary_id = s.id
WHERE tp.quote_status IS NOT NULL;

-- =============================================
-- INDEXES ADICIONAIS PARA PERFORMANCE
-- =============================================

-- Indexes para payment_transactions
CREATE INDEX IF NOT EXISTS idx_payment_transactions_tenant_status 
  ON payment_transactions(tenant_id, status) 
  WHERE status IN ('PENDING', 'CONFIRMED');

CREATE INDEX IF NOT EXISTS idx_payment_transactions_method_status 
  ON payment_transactions(payment_method, status);

CREATE INDEX IF NOT EXISTS idx_payment_transactions_created_desc 
  ON payment_transactions(created_at DESC);

-- Indexes para treatment_plans (kanban)
CREATE INDEX IF NOT EXISTS idx_treatment_plans_quote_status_position 
  ON treatment_plans(tenant_id, quote_status, kanban_position) 
  WHERE quote_status IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_treatment_plans_assigned_secretary 
  ON treatment_plans(assigned_secretary_id, quote_status) 
  WHERE assigned_secretary_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_treatment_plans_quote_dates 
  ON treatment_plans(quote_sent_at, quote_responded_at) 
  WHERE quote_sent_at IS NOT NULL;

-- Indexes para notificações
CREATE INDEX IF NOT EXISTS idx_notifications_user_priority_unread 
  ON internal_notifications(user_id, priority, created_at DESC) 
  WHERE read_at IS NULL;

-- =============================================
-- COMENTÁRIOS E DOCUMENTAÇÃO
-- =============================================

COMMENT ON TABLE payment_gateway_configurations IS 'Configurações de gateways de pagamento por tenant. Suporta múltiplos providers (ASAAS, Stripe, etc.)';

COMMENT ON TABLE payment_transactions IS 'Transações de pagamento com integração completa aos gateways. Suporta PIX, Boleto e Cartão de Crédito.';

COMMENT ON TABLE internal_notifications IS 'Sistema de notificações internas do sistema. Usado para comunicação entre usuários e alertas automáticos.';

COMMENT ON COLUMN treatment_plans.quote_status IS 'Status do orçamento no funil de vendas: draft → sent → negotiating → approved/rejected';

COMMENT ON COLUMN treatment_plans.payment_terms IS 'Termos de pagamento em JSON: parcelas, entrada, desconto, métodos aceitos';

COMMENT ON COLUMN payment_transactions.webhook_data IS 'Dados brutos do webhook recebido do gateway de pagamento (ASAAS, etc.)';

-- =============================================
-- AUDIT LOG
-- =============================================

INSERT INTO audit_logs (
  tenant_id,
  user_id, 
  action,
  table_name,
  record_id,
  old_values,
  new_values,
  ip_address
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  NULL,
  'MIGRATION_APPLIED',
  'database',
  gen_random_uuid(),
  NULL,
  '{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}'::jsonb,
  '127.0.0.1'
);
