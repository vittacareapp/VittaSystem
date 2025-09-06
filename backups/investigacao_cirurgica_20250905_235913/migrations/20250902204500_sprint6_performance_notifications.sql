-- =============================================
-- MIGRAÇÃO SPRINT 6: PERFORMANCE + NOTIFICAÇÕES
-- Data: 02/09/2025 20:45
-- Estratégia: EVOLUTIVA (preservar TODAS estruturas existentes)
-- =============================================

-- 1. NOTIFICAÇÕES AVANÇADAS (WhatsApp, SMS, Email, Push)
CREATE TABLE IF NOT EXISTS notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Destinatário
  recipient_type text CHECK (recipient_type IN ('user', 'patient', 'supplier', 'external')) NOT NULL,
  recipient_id uuid, -- FK para profiles, patients, suppliers
  recipient_email text,
  recipient_phone text,
  recipient_name text NOT NULL,
  
  -- Conteúdo da notificação
  notification_type text CHECK (notification_type IN ('email', 'sms', 'whatsapp', 'push', 'internal')) NOT NULL,
  subject text NOT NULL,
  message text NOT NULL,
  template_used text,
  
  -- Canal e status
  channel_config jsonb DEFAULT '{}'::jsonb, -- Configurações específicas do canal
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'delivered', 'failed', 'read')),
  
  -- Delivery tracking
  sent_at timestamptz,
  delivered_at timestamptz,
  read_at timestamptz,
  failed_at timestamptz,
  failure_reason text,
  
  -- Origem da notificação
  source_type text, -- 'appointment_reminder', 'payment_due', 'compliance_alert'
  source_reference_id uuid,
  
  -- Prioridade
  priority integer DEFAULT 1 CHECK (priority BETWEEN 1 AND 5), -- 1=baixa, 5=crítica
  
  -- Agendamento
  scheduled_for timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 2. TEMPLATES DE NOTIFICAÇÃO
CREATE TABLE IF NOT EXISTS notification_templates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Identificação do template
  template_name text NOT NULL,
  template_type text CHECK (template_type IN ('email', 'sms', 'whatsapp', 'push')) NOT NULL,
  category text NOT NULL, -- 'appointment', 'payment', 'compliance', 'marketing'
  
  -- Conteúdo
  subject_template text,
  message_template text NOT NULL,
  
  -- Variáveis disponíveis
  available_variables jsonb DEFAULT '[]'::jsonb,
  
  -- Configurações
  active boolean DEFAULT true,
  default_template boolean DEFAULT false,
  
  -- Personalização
  brand_colors jsonb DEFAULT '{}'::jsonb,
  custom_css text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, template_name, template_type)
);

-- 3. CONFIGURAÇÕES DE INTEGRAÇÃO
CREATE TABLE IF NOT EXISTS integration_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Tipo de integração
  integration_type text CHECK (integration_type IN ('whatsapp_business', 'twilio_sms', 'sendgrid_email', 'firebase_push')) NOT NULL,
  integration_name text NOT NULL,
  
  -- Configurações da API
  api_credentials jsonb NOT NULL, -- Encrypted credentials
  api_settings jsonb DEFAULT '{}'::jsonb,
  
  -- Status
  active boolean DEFAULT true,
  last_test_at timestamptz,
  last_test_result text,
  
  -- Limites e usage
  monthly_limit integer DEFAULT 1000,
  current_usage integer DEFAULT 0,
  reset_date date,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, integration_type)
);

-- 4. PERFORMANCE METRICS (cache + optimization)
CREATE TABLE IF NOT EXISTS performance_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Métrica
  metric_type text CHECK (metric_type IN ('query_performance', 'component_render', 'api_response', 'user_interaction')) NOT NULL,
  metric_name text NOT NULL,
  
  -- Dados da métrica
  measured_value numeric(10,3) NOT NULL, -- em ms, MB, ou contadores
  metric_unit text NOT NULL, -- 'ms', 'mb', 'count', 'percentage'
  
  -- Contexto
  context_data jsonb DEFAULT '{}'::jsonb,
  user_agent text,
  session_id text,
  
  -- Timestamp
  measured_at timestamptz DEFAULT now()
);

-- 5. CACHE INTELIGENTE
CREATE TABLE IF NOT EXISTS intelligent_cache (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Chave do cache
  cache_key text NOT NULL,
  cache_category text NOT NULL, -- 'dashboard', 'reports', 'charts', 'lists'
  
  -- Dados cacheados
  cached_data jsonb NOT NULL,
  data_size integer,
  
  -- Invalidação
  expires_at timestamptz NOT NULL,
  dependencies text[], -- Tabelas que invalidam este cache
  
  -- Estatísticas de uso
  hit_count integer DEFAULT 0,
  last_accessed_at timestamptz DEFAULT now(),
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, cache_key)
);

-- ÍNDICES OTIMIZADOS
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(tenant_id, recipient_type, recipient_id);
CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status, scheduled_for);
CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(notification_type, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_templates_category ON notification_templates(tenant_id, category, template_type);
CREATE INDEX IF NOT EXISTS idx_integrations_type ON integration_configurations(tenant_id, integration_type, active);

-- POLÍTICAS RLS PARA ISOLAMENTO MULTI-TENANT
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE integration_configurations ENABLE ROW LEVEL SECURITY;
ALTER TABLE performance_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE intelligent_cache ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON notifications USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON notification_templates USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON integration_configurations USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON performance_metrics USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON intelligent_cache USING (tenant_id = tenant_id());

-- TEMPLATES PADRÃO DE NOTIFICAÇÃO
INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Lembrete Consulta',
  'whatsapp',
  'appointment',
  'Lembrete de Consulta',
  'Olá {{patient_name}}! Você tem uma consulta marcada para {{appointment_date}} às {{appointment_time}} com {{professional_name}}. 🦷',
  '["patient_name", "appointment_date", "appointment_time", "professional_name"]'::jsonb,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, template_name, template_type) DO NOTHING;

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Cobrança Vencimento',
  'email',
  'payment',
  'Cobrança - Vencimento {{due_date}}',
  'Prezado(a) {{customer_name}},<br><br>Informamos que sua cobrança no valor de R$ {{amount}} vence em {{due_date}}.<br><br>Para quitação, acesse: {{payment_link}}',
  '["customer_name", "amount", "due_date", "payment_link"]'::jsonb,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, template_name, template_type) DO NOTHING;

INSERT INTO notification_templates (tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, default_template)
SELECT 
  '00000000-0000-0000-0000-000000000001',
  'Alerta Compliance',
  'push',
  'compliance',
  'Alerta Fiscal',
  'Atenção: {{obligation_name}} vence em {{days_remaining}} dias.',
  '["obligation_name", "days_remaining", "due_date"]'::jsonb,
  true
WHERE EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001')
ON CONFLICT (tenant_id, template_name, template_type) DO NOTHING;

-- FUNÇÃO PARA LIMPEZA AUTOMÁTICA DE CACHE EXPIRADO
CREATE OR REPLACE FUNCTION cleanup_expired_cache()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  DELETE FROM intelligent_cache 
  WHERE expires_at < NOW();
  
  -- Log da limpeza
  INSERT INTO performance_metrics (tenant_id, metric_type, metric_name, measured_value, metric_unit, context_data)
  SELECT 
    tenant_id,
    'cache_cleanup',
    'expired_entries_removed',
    OLD.count,
    'count',
    json_build_object('cleanup_timestamp', NOW())
  FROM (SELECT COUNT(*) as count, tenant_id FROM intelligent_cache GROUP BY tenant_id) OLD;
END;
$$;

-- FUNÇÃO PARA INVALIDAR CACHE POR DEPENDÊNCIAS
CREATE OR REPLACE FUNCTION invalidate_cache_by_table(table_name text)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  UPDATE intelligent_cache
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE table_name = ANY(dependencies);
END;
$$;

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE notifications IS 'Sprint 6: Sistema de notificações multi-canal';
COMMENT ON TABLE notification_templates IS 'Sprint 6: Templates personalizáveis de notificação';
COMMENT ON TABLE integration_configurations IS 'Sprint 6: Configurações de APIs externas';
COMMENT ON TABLE performance_metrics IS 'Sprint 6: Métricas de performance para otimização';
COMMENT ON TABLE intelligent_cache IS 'Sprint 6: Cache inteligente com invalidação automática';

-- ✅ MIGRAÇÃO SPRINT 6 CONCLUÍDA
-- Performance optimization + Notificações multi-canal implementado
-- Preservação 100%: TODAS estruturas anteriores intactas
