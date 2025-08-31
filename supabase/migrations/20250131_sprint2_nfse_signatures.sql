/*
  # SPRINT 2 - NFS-e Microserviço + Assinatura Digital de Contratos
  
  Implementa:
  1. Configuração fiscal por tenant (NFS-e)
  2. Registro de emissões NFS-e
  3. Configuração de assinatura digital
  4. Solicitações de assinatura de contratos
  
  Tenant Modelo: 00000000-0000-0000-0000-000000000001
  Microserviço: http://localhost:8001
*/

-- =============================================
-- CONFIGURAÇÃO FISCAL POR TENANT (NFS-e)
-- =============================================

CREATE TABLE IF NOT EXISTS nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Dados da empresa prestadora
  cnpj text NOT NULL,
  inscricao_municipal text,
  razao_social text NOT NULL,
  nome_fantasia text,
  
  -- Endereço da empresa
  endereco_completo text NOT NULL,
  municipio_codigo text NOT NULL,
  municipio_nome text NOT NULL,
  uf text NOT NULL,
  cep text,
  
  -- Certificado digital (armazenado criptografado)
  certificado_pfx bytea, -- Arquivo .pfx criptografado
  certificado_senha_encrypted text,
  certificado_valido_ate date,
  certificado_subject text, -- Subject do certificado para validação
  
  -- Configurações fiscais
  regime_tributario text DEFAULT 'simples_nacional' CHECK (regime_tributario IN ('simples_nacional', 'lucro_presumido', 'lucro_real')),
  optante_simples boolean DEFAULT true,
  aliquota_iss_padrao decimal(5,2) DEFAULT 5.00,
  
  -- Configuração do microserviço  
  nfse_service_url text DEFAULT 'http://localhost:8001',
  nfse_service_api_key text DEFAULT gen_random_uuid()::text,
  
  -- Configurações por município
  municipio_webservice_url text,
  municipio_usuario text,
  municipio_senha_encrypted text,
  
  -- Status e controle
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  test_results jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- REGISTRO DE EMISSÕES NFS-e
-- =============================================

CREATE TABLE IF NOT EXISTS nfse_emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Referência ao pagamento que originou a NFS-e
  payment_transaction_id uuid REFERENCES payment_transactions(id) NOT NULL,
  account_receivable_id uuid REFERENCES accounts_receivable(id) NOT NULL,
  
  -- Dados da NFS-e emitida
  numero_nfse text,
  serie text DEFAULT '1',
  protocolo text,
  data_emissao timestamptz DEFAULT now(),
  
  -- Dados do serviço
  descricao_servico text NOT NULL,
  codigo_servico text NOT NULL, -- Código municipal do serviço
  valor_servico decimal(12,2) NOT NULL,
  
  -- Impostos calculados
  iss_retido boolean DEFAULT false,
  valor_iss decimal(12,2),
  aliquota_iss decimal(5,2),
  base_calculo decimal(12,2),
  
  -- Status e controle
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'emitted', 'error', 'cancelled')),
  
  -- Dados técnicos da emissão
  xml_request text, -- XML enviado para o webservice
  xml_response text, -- XML de resposta recebido
  hash_verificacao text, -- Hash para validação de integridade
  link_visualizacao text, -- URL para visualizar a nota
  
  -- Controle de erro e retry
  error_message text,
  error_code text,
  retry_count integer DEFAULT 0,
  next_retry_at timestamptz,
  last_attempt_at timestamptz,
  
  -- Auditoria
  created_by uuid REFERENCES profiles(id),
  cancelled_by uuid REFERENCES profiles(id),
  cancelled_at timestamptz,
  cancellation_reason text,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  -- Unique constraint para evitar duplicação
  UNIQUE(tenant_id, numero_nfse)
);

-- =============================================
-- CONFIGURAÇÃO DE ASSINATURA DIGITAL
-- =============================================

CREATE TABLE IF NOT EXISTS digital_signature_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Provider de assinatura digital
  provider text DEFAULT 'clicksign' CHECK (provider IN ('clicksign', 'zapsign', 'docusign')),
  api_key_encrypted text NOT NULL,
  environment text DEFAULT 'sandbox' CHECK (environment IN ('sandbox', 'production')),
  
  -- Configuração de webhook
  webhook_url text,
  webhook_secret text DEFAULT gen_random_uuid()::text,
  
  -- Template de contrato padrão
  default_contract_template_id uuid,
  contract_template_content text, -- Template padrão em HTML/texto
  
  -- Configurações de comportamento
  auto_send_for_signature boolean DEFAULT true,
  require_cpf_validation boolean DEFAULT true,
  signature_deadline_days integer DEFAULT 7,
  
  -- Configurações específicas do provider
  provider_settings jsonb DEFAULT '{}'::jsonb,
  
  -- Status e controle
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  test_results jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- SOLICITAÇÕES DE ASSINATURA DE CONTRATOS
-- =============================================

CREATE TABLE IF NOT EXISTS signature_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  contract_id uuid REFERENCES contracts(id) NOT NULL,
  
  -- Dados do provider de assinatura
  provider_document_id text UNIQUE, -- ID no sistema do provider
  provider_document_key text, -- Chave do documento no provider
  
  -- Signatários (array JSON com dados dos signatários)
  signers jsonb DEFAULT '[]'::jsonb,
  
  -- URLs importantes
  signature_url text, -- URL para assinatura
  signed_document_url text, -- URL do documento assinado
  download_url text, -- URL para download
  
  -- Status da assinatura
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'sent', 'signed', 'cancelled', 'expired')),
  
  -- Dados de hash e segurança
  signed_document_hash text, -- Hash do documento final assinado
  signature_certificates jsonb DEFAULT '[]'::jsonb, -- Certificados digitais das assinaturas
  
  -- Timing e controle
  sent_at timestamptz,
  signed_at timestamptz,
  expires_at timestamptz,
  
  -- Webhook e dados técnicos
  webhook_received_at timestamptz,
  webhook_data jsonb DEFAULT '{}'::jsonb,
  provider_response jsonb DEFAULT '{}'::jsonb,
  
  -- Metadados
  signature_method text, -- 'digital_certificate', 'otp', 'biometry'
  ip_addresses jsonb DEFAULT '[]'::jsonb, -- IPs das assinaturas
  user_agents jsonb DEFAULT '[]'::jsonb, -- User agents das assinaturas
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- =============================================
-- TRIGGERS AUTOMÁTICOS PARA NFS-e
-- =============================================

-- Trigger para emitir NFS-e após pagamento confirmado
CREATE OR REPLACE FUNCTION trigger_nfse_emission()
RETURNS TRIGGER AS $$
BEGIN
  -- Emitir NFS-e quando pagamento for confirmado via ASAAS
  IF NEW.status = 'CONFIRMED' AND OLD.status != 'CONFIRMED' THEN
    
    -- Verificar se configuração NFS-e está ativa
    IF EXISTS (
      SELECT 1 FROM nfse_configurations 
      WHERE tenant_id = NEW.tenant_id 
        AND active = true
    ) THEN
      
      -- Inserir registro de emissão pendente
      INSERT INTO nfse_emissions (
        tenant_id,
        payment_transaction_id,
        account_receivable_id,
        descricao_servico,
        codigo_servico,
        valor_servico,
        status,
        created_by
      ) 
      SELECT 
        NEW.tenant_id,
        NEW.id,
        NEW.account_receivable_id,
        COALESCE(ar.description, 'Serviço médico/odontológico'), -- Descrição da conta a receber
        '8630501', -- Código CNAE padrão para atividades médicas
        NEW.amount,
        'pending',
        NULL -- Sistema automático
      FROM accounts_receivable ar
      WHERE ar.id = NEW.account_receivable_id
        AND NOT EXISTS (
          -- Evitar duplicação de emissão
          SELECT 1 FROM nfse_emissions 
          WHERE payment_transaction_id = NEW.id
        );
        
      -- Log da ação
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message, 
        related_entity_type, related_entity_id, priority
      ) VALUES (
        NEW.tenant_id,
        NULL, -- Notificação geral
        'system_alert',
        'NFS-e Agendada para Emissão',
        'Pagamento confirmado. NFS-e será emitida automaticamente.',
        'payment_transaction',
        NEW.id,
        'normal'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger se não existir
DROP TRIGGER IF EXISTS trigger_nfse_after_payment_confirmed ON payment_transactions;
CREATE TRIGGER trigger_nfse_after_payment_confirmed
  AFTER UPDATE ON payment_transactions
  FOR EACH ROW
  EXECUTE FUNCTION trigger_nfse_emission();

-- =============================================
-- TRIGGERS PARA ASSINATURA DIGITAL
-- =============================================

-- Trigger para enviar contrato para assinatura quando orçamento aprovado
CREATE OR REPLACE FUNCTION trigger_contract_signature()
RETURNS TRIGGER AS $$
BEGIN
  -- Enviar para assinatura quando contrato é criado
  IF TG_OP = 'INSERT' AND NEW.status = 'draft' THEN
    
    -- Verificar se configuração de assinatura está ativa
    IF EXISTS (
      SELECT 1 FROM digital_signature_configurations 
      WHERE tenant_id = NEW.tenant_id 
        AND active = true
        AND auto_send_for_signature = true
    ) THEN
      
      -- Criar solicitação de assinatura pendente
      INSERT INTO signature_requests (
        tenant_id,
        contract_id,
        status,
        expires_at
      ) VALUES (
        NEW.tenant_id,
        NEW.id,
        'pending',
        NOW() + INTERVAL '7 days' -- 7 dias para assinar
      );
      
      -- Notificar sobre novo contrato
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message,
        related_entity_type, related_entity_id, priority
      ) VALUES (
        NEW.tenant_id,
        NULL,
        'contract_signed',
        'Novo Contrato Criado',
        'Contrato #' || NEW.contract_number || ' foi criado e será enviado para assinatura.',
        'contract',
        NEW.id,
        'high'
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Aplicar trigger se não existir
DROP TRIGGER IF EXISTS trigger_contract_signature_request ON contracts;
CREATE TRIGGER trigger_contract_signature_request
  AFTER INSERT ON contracts
  FOR EACH ROW
  EXECUTE FUNCTION trigger_contract_signature();

-- =============================================
-- FUNÇÕES UTILITÁRIAS SPRINT 2
-- =============================================

-- Função para buscar configuração NFS-e de um tenant
CREATE OR REPLACE FUNCTION get_nfse_config(p_tenant_id uuid)
RETURNS nfse_configurations AS $$
DECLARE
  config nfse_configurations;
BEGIN
  SELECT * INTO config
  FROM nfse_configurations 
  WHERE tenant_id = p_tenant_id 
    AND active = true;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Configuração NFS-e não encontrada para tenant %', p_tenant_id;
  END IF;
  
  RETURN config;
END;
$$ LANGUAGE plpgsql;

-- Função para atualizar status de emissão NFS-e
CREATE OR REPLACE FUNCTION update_nfse_emission_status(
  p_emission_id uuid,
  p_status text,
  p_numero_nfse text DEFAULT NULL,
  p_protocolo text DEFAULT NULL,
  p_link_visualizacao text DEFAULT NULL,
  p_error_message text DEFAULT NULL
)
RETURNS void AS $$
BEGIN
  UPDATE nfse_emissions SET
    status = p_status,
    numero_nfse = COALESCE(p_numero_nfse, numero_nfse),
    protocolo = COALESCE(p_protocolo, protocolo),
    link_visualizacao = COALESCE(p_link_visualizacao, link_visualizacao),
    error_message = p_error_message,
    last_attempt_at = NOW(),
    updated_at = NOW()
  WHERE id = p_emission_id;
  
  -- Se sucesso, criar notificação
  IF p_status = 'emitted' AND p_numero_nfse IS NOT NULL THEN
    INSERT INTO internal_notifications (
      tenant_id, user_id, type, title, message,
      related_entity_type, related_entity_id, priority
    )
    SELECT 
      tenant_id,
      NULL,
      'nfse_emitted',
      'NFS-e Emitida com Sucesso',
      'NFS-e ' || p_numero_nfse || ' foi emitida. Valor: R$ ' || valor_servico::text,
      'nfse_emission',
      id,
      'normal'
    FROM nfse_emissions
    WHERE id = p_emission_id;
  END IF;
  
  -- Se erro, programar retry
  IF p_status = 'error' AND p_error_message IS NOT NULL THEN
    UPDATE nfse_emissions SET
      retry_count = retry_count + 1,
      next_retry_at = CASE 
        WHEN retry_count < 3 THEN NOW() + (INTERVAL '30 minutes' * POWER(2, retry_count))
        ELSE NULL -- Não tentar mais após 3 falhas
      END
    WHERE id = p_emission_id;
  END IF;
END;
$$ LANGUAGE plpgsql;

-- =============================================
-- DADOS PADRÃO TENANT MODELO
-- =============================================

-- Inserir configuração fiscal padrão no tenant modelo
INSERT INTO nfse_configurations (
  tenant_id,
  cnpj,
  inscricao_municipal,
  razao_social,
  nome_fantasia,
  endereco_completo,
  municipio_codigo,
  municipio_nome,
  uf,
  cep,
  regime_tributario,
  optante_simples,
  aliquota_iss_padrao,
  nfse_service_url,
  active
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Tenant modelo CORRETO
  '11111111000111', -- CNPJ do tenant modelo
  '123456789', -- Inscrição municipal exemplo
  'Clínica São João - Modelo Ltda',
  'Clínica São João',
  'Rua Exemplo, 123 - Centro',
  '3550308', -- São Paulo
  'São Paulo',
  'SP',
  '01234567',
  'simples_nacional',
  true,
  5.00, -- 5% ISS
  'http://localhost:8001',
  true
) ON CONFLICT (tenant_id) DO UPDATE SET
  cnpj = EXCLUDED.cnpj,
  razao_social = EXCLUDED.razao_social,
  municipio_codigo = EXCLUDED.municipio_codigo,
  updated_at = now();

-- Inserir configuração de assinatura digital padrão
INSERT INTO digital_signature_configurations (
  tenant_id,
  provider,
  api_key_encrypted,
  environment,
  webhook_url,
  default_contract_template_id,
  contract_template_content,
  auto_send_for_signature,
  require_cpf_validation,
  signature_deadline_days,
  active
) VALUES (
  '00000000-0000-0000-0000-000000000001', -- Tenant modelo CORRETO
  'clicksign',
  'sandbox-api-key-placeholder', -- Será substituída pela chave real
  'sandbox',
  'https://your-app.com/api/webhooks/clicksign',
  NULL,
  '<h1>CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS</h1>
   <p><strong>CONTRATANTE:</strong> {{paciente_nome}}</p>
   <p><strong>CPF:</strong> {{paciente_cpf}}</p>
   <p><strong>CONTRATADA:</strong> {{clinica_nome}}</p>
   <p><strong>CNPJ:</strong> {{clinica_cnpj}}</p>
   <p><strong>SERVIÇOS:</strong> {{servicos_descricao}}</p>
   <p><strong>VALOR TOTAL:</strong> R$ {{valor_total}}</p>
   <p><strong>FORMA DE PAGAMENTO:</strong> {{forma_pagamento}}</p>
   <p>São Paulo, {{data_contrato}}</p>',
  true,
  true,
  7,
  true
) ON CONFLICT (tenant_id) DO UPDATE SET
  provider = EXCLUDED.provider,
  contract_template_content = EXCLUDED.contract_template_content,
  updated_at = now();

-- =============================================
-- VIEWS PARA PERFORMANCE
-- =============================================

-- View para dashboard de NFS-e
CREATE OR REPLACE VIEW nfse_dashboard_view AS
SELECT 
  ne.id,
  ne.tenant_id,
  ne.numero_nfse,
  ne.data_emissao,
  ne.valor_servico,
  ne.status,
  ne.error_message,
  ne.link_visualizacao,
  
  -- Dados do pagamento
  pt.payment_method,
  pt.asaas_payment_id,
  
  -- Dados do paciente
  p.first_name || ' ' || p.last_name as patient_name,
  p.cpf as patient_cpf,
  
  -- Métricas calculadas
  CASE 
    WHEN ne.status = 'emitted' THEN 'success'
    WHEN ne.status = 'error' THEN 'error'
    WHEN ne.status = 'pending' THEN 'warning'
    ELSE 'info'
  END as status_color,
  
  EXTRACT(DAYS FROM NOW() - ne.created_at) as days_since_creation

FROM nfse_emissions ne
  LEFT JOIN payment_transactions pt ON ne.payment_transaction_id = pt.id
  LEFT JOIN accounts_receivable ar ON ne.account_receivable_id = ar.id
  LEFT JOIN patients p ON ar.patient_id = p.id;

-- View para dashboard de contratos
CREATE OR REPLACE VIEW contracts_dashboard_view AS
SELECT 
  c.id,
  c.tenant_id,
  c.contract_number,
  c.title,
  c.total_value,
  c.status as contract_status,
  c.created_at,
  c.signed_at,
  
  -- Dados da assinatura
  sr.status as signature_status,
  sr.signature_url,
  sr.signed_document_url,
  sr.sent_at,
  sr.expires_at,
  
  -- Dados do paciente
  p.first_name || ' ' || p.last_name as patient_name,
  p.email as patient_email,
  p.cpf as patient_cpf,
  
  -- Status consolidado
  CASE 
    WHEN sr.status = 'signed' THEN 'Assinado'
    WHEN sr.status = 'sent' THEN 'Enviado para Assinatura'
    WHEN sr.status = 'pending' THEN 'Aguardando Envio'
    WHEN sr.status = 'expired' THEN 'Expirado'
    WHEN sr.status = 'cancelled' THEN 'Cancelado'
    ELSE 'Rascunho'
  END as status_display,
  
  -- Indicadores visuais
  CASE 
    WHEN sr.expires_at < NOW() AND sr.status = 'sent' THEN true
    ELSE false
  END as is_expired

FROM contracts c
  LEFT JOIN signature_requests sr ON c.id = sr.contract_id
  LEFT JOIN patients p ON c.patient_id = p.id;

-- =============================================
-- ÍNDICES ADICIONAIS PARA PERFORMANCE
-- =============================================

-- Índices para nfse_configurations
CREATE INDEX IF NOT EXISTS idx_nfse_config_active 
  ON nfse_configurations(tenant_id, active);

-- Índices para nfse_emissions
CREATE INDEX IF NOT EXISTS idx_nfse_emissions_tenant_status 
  ON nfse_emissions(tenant_id, status);

CREATE INDEX IF NOT EXISTS idx_nfse_emissions_payment_transaction 
  ON nfse_emissions(payment_transaction_id);

CREATE INDEX IF NOT EXISTS idx_nfse_emissions_numero 
  ON nfse_emissions(numero_nfse);

CREATE INDEX IF NOT EXISTS idx_nfse_emissions_data 
  ON nfse_emissions(data_emissao DESC);

-- Índices para signature_requests
CREATE INDEX IF NOT EXISTS idx_signature_requests_contract 
  ON signature_requests(contract_id);

CREATE INDEX IF NOT EXISTS idx_signature_requests_provider_doc 
  ON signature_requests(provider_document_id);

CREATE INDEX IF NOT EXISTS idx_signature_requests_status 
  ON signature_requests(tenant_id, status);

CREATE INDEX IF NOT EXISTS idx_signature_requests_expires 
  ON signature_requests(expires_at);

-- =============================================
-- COMENTÁRIOS E DOCUMENTAÇÃO
-- =============================================

COMMENT ON TABLE nfse_configurations IS 'Configurações fiscais por tenant para emissão de NFS-e. Inclui dados da empresa, certificado digital e configurações do microserviço.';

COMMENT ON TABLE nfse_emissions IS 'Registro de todas as emissões de NFS-e. Vinculado aos pagamentos confirmados via ASAAS com controle de retry automático.';

COMMENT ON TABLE digital_signature_configurations IS 'Configurações de assinatura digital por tenant. Suporta múltiplos provedores (Clicksign, ZapSign, etc.) com templates customizáveis.';

COMMENT ON TABLE signature_requests IS 'Solicitações de assinatura de contratos. Rastreia todo o fluxo desde envio até assinatura final com dados de auditoria.';

COMMENT ON FUNCTION trigger_nfse_emission() IS 'Trigger automático que cria registro de emissão NFS-e quando pagamento é confirmado via ASAAS.';

COMMENT ON FUNCTION trigger_contract_signature() IS 'Trigger automático que cria solicitação de assinatura quando contrato é gerado.';

-- =============================================
-- AUDIT LOG SPRINT 2
-- =============================================

-- Registrar aplicação da migração Sprint 2
INSERT INTO internal_notifications (
  tenant_id,
  user_id, 
  type,
  title,
  message,
  priority
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  NULL,
  'system_alert',
  'Sprint 2 - NFS-e + Assinatura Digital Aplicada',
  'Microserviço NFS-e e sistema de assinatura digital implementados. Configurações padrão inseridas no tenant modelo.',
  'normal'
);
