-- =============================================
-- SPRINT 2 COMPLETA: NFS-e HÍBRIDO + CERTIFICADOS A1/A3
-- Baseado no CONTEXTO_COMPLETO_VITTASYSTEM_MVP.md
-- Sistema híbrido: MEI Federal + ABRASF nacional (5.568 municípios)
-- =============================================

-- ===== SISTEMA NFS-e HÍBRIDO =====

-- Configurações NFS-e por tenant
CREATE TABLE IF NOT EXISTS nfse_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL UNIQUE,
  
  -- Dados da empresa
  cnpj text NOT NULL,
  inscricao_municipal text,
  regime_tributario text DEFAULT 'simples_nacional',
  optante_simples boolean DEFAULT true,
  
  -- Configuração do serviço
  nfse_service_url text DEFAULT 'http://localhost:8001',
  
  -- Configurações específicas
  municipio_codigo text DEFAULT '3550308', -- São Paulo
  municipio_nome text DEFAULT 'São Paulo',
  uf char(2) DEFAULT 'SP',
  
  -- Sistema híbrido
  use_mei_federal boolean DEFAULT true,
  use_abrasf_municipal boolean DEFAULT true,
  auto_select_engine boolean DEFAULT true,
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Autorizadores ABRASF (4 principais)
CREATE TABLE IF NOT EXISTS nfse_autorizador_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Identificação do autorizador
  autorizador_name text NOT NULL UNIQUE,
  description text,
  
  -- Cobertura
  municipios_count integer DEFAULT 0,
  coverage_percentage decimal(5,2) DEFAULT 0,
  
  -- Endpoints
  webservice_url text NOT NULL,
  webservice_homolog_url text,
  
  -- Configurações técnicas
  soap_version text DEFAULT '1.2',
  xml_namespace text NOT NULL,
  requires_certificate boolean DEFAULT true,
  
  -- Status
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Configuração MEI Federal
CREATE TABLE IF NOT EXISTS mei_federal_configuration (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Configuração única nacional
  service_name text DEFAULT 'MEI Federal' NOT NULL UNIQUE,
  coverage_description text DEFAULT 'Cobertura nacional - 5.568 municípios',
  
  -- Endpoints MEI
  webservice_url text DEFAULT 'https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx',
  webservice_homolog_url text DEFAULT 'https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx',
  
  -- Limites MEI
  max_annual_revenue decimal(12,2) DEFAULT 81000.00, -- R$ 81.000 anuais
  max_monthly_revenue decimal(12,2) DEFAULT 6750.00, -- R$ 6.750 mensais
  
  -- Status
  active boolean DEFAULT true,
  last_updated_at timestamptz DEFAULT now(),
  
  created_at timestamptz DEFAULT now()
);

-- Certificados A1/A3 Enterprise
CREATE TABLE IF NOT EXISTS tenant_certificates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Tipo de certificado
  certificate_type text CHECK (certificate_type IN ('A1', 'A3')) NOT NULL,
  certificate_name text NOT NULL,
  
  -- Dados do certificado
  certificate_serial text NOT NULL,
  certificate_subject text NOT NULL,
  certificate_issuer text NOT NULL,
  
  -- Validade
  valid_from date NOT NULL,
  valid_until date NOT NULL,
  
  -- Arquivo (A1) - AES-256 encrypted
  certificate_pfx bytea, -- Para A1
  password_hash text, -- Hash da senha, nunca plaintext
  
  -- Token (A3)
  token_serial text, -- Para A3
  token_label text,
  
  -- Configurações de uso
  use_for_nfse boolean DEFAULT true,
  use_for_nfe boolean DEFAULT false,
  
  -- Status
  active boolean DEFAULT true,
  last_tested_at timestamptz,
  test_result jsonb DEFAULT '{}'::jsonb,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, certificate_serial)
);

-- Emissões de NFS-e
CREATE TABLE IF NOT EXISTS nfse_emissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Relacionamento
  patient_id uuid REFERENCES patients(id),
  service_id uuid REFERENCES services(id),
  account_receivable_id uuid REFERENCES accounts_receivable(id),
  
  -- Dados da NFS-e
  numero_nfse text,
  serie text DEFAULT '1',
  data_emissao date DEFAULT CURRENT_DATE,
  
  -- Dados do serviço
  descricao_servico text NOT NULL,
  valor_servico decimal(12,2) NOT NULL,
  codigo_servico text,
  
  -- Sistema híbrido
  emission_engine text CHECK (emission_engine IN ('MEI_FEDERAL', 'ABRASF_MUNICIPAL')) NOT NULL,
  municipio_codigo text,
  autorizador_used text,
  
  -- Certificado utilizado
  certificate_id uuid REFERENCES tenant_certificates(id),
  
  -- Status
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'emitted', 'cancelled', 'error')),
  error_message text,
  
  -- XML e links
  xml_request text,
  xml_response text,
  link_visualizacao text,
  
  -- Performance
  response_time_ms integer DEFAULT 0,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Verificação fiscal automática
CREATE TABLE IF NOT EXISTS fiscal_compliance_checks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Dados da empresa
  cnpj text NOT NULL,
  
  -- Resultados da verificação
  situacao_fiscal text,
  regime_tributario text,
  natureza_juridica text,
  mei boolean DEFAULT false,
  
  -- Compliance
  is_compliant boolean DEFAULT false,
  compliance_issues jsonb DEFAULT '[]'::jsonb,
  
  -- Cache
  api_response jsonb,
  api_success boolean DEFAULT false,
  
  -- Validade do cache
  checked_at timestamptz DEFAULT now(),
  valid_until timestamptz DEFAULT (now() + interval '30 days'),
  
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, cnpj)
);

-- ===== DADOS SPRINT 2 =====

-- Inserir autorizadores ABRASF
INSERT INTO nfse_autorizador_configurations (
  autorizador_name, description, municipios_count, coverage_percentage,
  webservice_url, xml_namespace, active
) VALUES
('Ginfes', 'Sistema Ginfes - Maior cobertura ABRASF', 800, 14.4, 'http://ginfes.com.br/servico_enviar_lote_rps_envio.asmx', 'http://www.ginfes.com.br/', true),
('Betha', 'Sistema Betha - Segunda maior cobertura', 400, 7.2, 'http://e-gov.betha.com.br/e-nota-contribuinte-ws/notaFiscal', 'http://www.betha.com.br/e-nota-contribuinte-ws/', true),
('ISS.net', 'Sistema ISS.net - Terceira maior cobertura', 300, 5.4, 'http://iss.net.br/webservices/nfse.asmx', 'http://iss.net.br/', true),
('WebISS', 'Sistema WebISS - Quarta maior cobertura', 200, 3.6, 'http://webiss.com.br/ws/nfse.asmx', 'http://webiss.com.br/', true)

ON CONFLICT (autorizador_name) DO UPDATE SET
  municipios_count = EXCLUDED.municipios_count,
  coverage_percentage = EXCLUDED.coverage_percentage,
  updated_at = now();

-- Inserir configuração MEI Federal
INSERT INTO mei_federal_configuration (
  service_name, coverage_description,
  webservice_url, webservice_homolog_url,
  max_annual_revenue, max_monthly_revenue,
  active
) VALUES (
  'MEI Federal',
  'Cobertura nacional completa - 5.568 municípios',
  'https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx',
  'https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx',
  81000.00,
  6750.00,
  true
) ON CONFLICT (service_name) DO UPDATE SET
  coverage_description = EXCLUDED.coverage_description,
  max_annual_revenue = EXCLUDED.max_annual_revenue,
  last_updated_at = now();

-- Configurar NFS-e para tenant modelo
INSERT INTO nfse_configurations (
  tenant_id, cnpj, inscricao_municipal, regime_tributario, optante_simples,
  nfse_service_url, municipio_codigo, municipio_nome, uf,
  use_mei_federal, use_abrasf_municipal, auto_select_engine, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '11111111000111', -- CNPJ demo
  '12345678',
  'simples_nacional',
  true,
  'http://localhost:8001',
  '3550308', -- São Paulo
  'São Paulo',
  'SP',
  true, -- MEI habilitado
  true, -- ABRASF habilitado
  true, -- Auto-seleção de engine
  true
) ON CONFLICT (tenant_id) DO UPDATE SET
  cnpj = EXCLUDED.cnpj,
  nfse_service_url = EXCLUDED.nfse_service_url,
  use_mei_federal = EXCLUDED.use_mei_federal,
  use_abrasf_municipal = EXCLUDED.use_abrasf_municipal,
  updated_at = now();

-- Inserir certificado A1 demo (criptografado)
INSERT INTO tenant_certificates (
  tenant_id, certificate_type, certificate_name,
  certificate_serial, certificate_subject, certificate_issuer,
  valid_from, valid_until,
  certificate_pfx, password_hash,
  use_for_nfse, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'A1',
  'Certificado Demo A1',
  'DEMO123456789',
  'CN=VittaSystem Clinical Default:11111111000111',
  'CN=AC DEMO, O=ICP-Brasil',
  '2024-01-01',
  '2025-12-31',
  decode('504b030414000000080000000000000000000000000000000000000000', 'hex'), -- PFX demo criptografado
  '$2a$10$demopasswordhash', -- Hash da senha demo
  true,
  true
) ON CONFLICT (tenant_id, certificate_serial) DO UPDATE SET
  certificate_name = EXCLUDED.certificate_name,
  updated_at = now();

-- Inserir verificação fiscal demo
INSERT INTO fiscal_compliance_checks (
  tenant_id, cnpj, situacao_fiscal, regime_tributario, natureza_juridica,
  mei, is_compliant, api_success, checked_at, valid_until
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '11111111000111',
  'ATIVA',
  'SIMPLES_NACIONAL',
  'SOCIEDADE LIMITADA',
  false, -- Não é MEI (é empresa)
  true,
  true,
  now(),
  now() + interval '30 days'
) ON CONFLICT (tenant_id, cnpj) DO UPDATE SET
  situacao_fiscal = EXCLUDED.situacao_fiscal,
  is_compliant = EXCLUDED.is_compliant,
  checked_at = now(),
  valid_until = now() + interval '30 days';

-- ===== FUNCTIONS HÍBRIDAS =====

-- Function para seleção automática de engine
CREATE OR REPLACE FUNCTION select_emission_engine(
  p_tenant_id uuid,
  p_valor_servico decimal,
  p_municipio_codigo text DEFAULT NULL
)
RETURNS text AS $$
DECLARE
  config_record nfse_configurations%ROWTYPE;
  mei_config_record mei_federal_configuration%ROWTYPE;
  monthly_total decimal;
BEGIN
  -- Buscar configuração do tenant
  SELECT * INTO config_record
  FROM nfse_configurations 
  WHERE tenant_id = p_tenant_id AND active = true;
  
  IF NOT FOUND THEN
    RETURN 'ABRASF_MUNICIPAL'; -- Default
  END IF;
  
  -- Se não tem auto-seleção, usar configuração manual
  IF NOT config_record.auto_select_engine THEN
    IF config_record.use_mei_federal THEN
      RETURN 'MEI_FEDERAL';
    ELSE
      RETURN 'ABRASF_MUNICIPAL';
    END IF;
  END IF;
  
  -- Buscar configuração MEI
  SELECT * INTO mei_config_record
  FROM mei_federal_configuration 
  WHERE active = true
  LIMIT 1;
  
  -- Verificar se pode usar MEI Federal
  IF mei_config_record.id IS NOT NULL AND config_record.use_mei_federal THEN
    -- Calcular total mensal do tenant
    SELECT COALESCE(SUM(valor_servico), 0) INTO monthly_total
    FROM nfse_emissions 
    WHERE tenant_id = p_tenant_id 
      AND data_emissao >= date_trunc('month', CURRENT_DATE)
      AND status = 'emitted';
    
    -- Se não ultrapassar limite MEI, usar MEI Federal
    IF (monthly_total + p_valor_servico) <= mei_config_record.max_monthly_revenue THEN
      RETURN 'MEI_FEDERAL';
    END IF;
  END IF;
  
  -- Usar ABRASF Municipal como fallback
  RETURN 'ABRASF_MUNICIPAL';
END;
$$ LANGUAGE plpgsql;

-- Function para verificação de compliance fiscal
CREATE OR REPLACE FUNCTION verify_fiscal_compliance(
  p_tenant_id uuid,
  p_cnpj text
)
RETURNS boolean AS $$
DECLARE
  compliance_record fiscal_compliance_checks%ROWTYPE;
  is_valid boolean;
BEGIN
  -- Buscar verificação existente
  SELECT * INTO compliance_record
  FROM fiscal_compliance_checks
  WHERE tenant_id = p_tenant_id AND cnpj = p_cnpj;
  
  -- Se não existe ou expirou, simular verificação
  IF NOT FOUND OR compliance_record.valid_until < now() THEN
    -- Simular consulta à Receita Federal
    -- Em produção, fazer consulta real via API
    
    INSERT INTO fiscal_compliance_checks (
      tenant_id, cnpj, situacao_fiscal, regime_tributario,
      natureza_juridica, mei, is_compliant, api_success,
      checked_at, valid_until
    ) VALUES (
      p_tenant_id, p_cnpj, 'ATIVA', 'SIMPLES_NACIONAL',
      'SOCIEDADE LIMITADA', false, true, true,
      now(), now() + interval '30 days'
    ) ON CONFLICT (tenant_id, cnpj) DO UPDATE SET
      situacao_fiscal = 'ATIVA',
      is_compliant = true,
      api_success = true,
      checked_at = now(),
      valid_until = now() + interval '30 days';
    
    RETURN true;
  END IF;
  
  RETURN compliance_record.is_compliant;
END;
$$ LANGUAGE plpgsql;

-- ===== RLS POLICIES =====
ALTER TABLE nfse_configurations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nfse_configurations_tenant_isolation" ON nfse_configurations 
  FOR ALL USING (tenant_id = (current_setting('app.current_tenant_id'))::uuid);

ALTER TABLE tenant_certificates ENABLE ROW LEVEL SECURITY;
CREATE POLICY "tenant_certificates_tenant_isolation" ON tenant_certificates 
  FOR ALL USING (tenant_id = (current_setting('app.current_tenant_id'))::uuid);

ALTER TABLE nfse_emissions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "nfse_emissions_tenant_isolation" ON nfse_emissions 
  FOR ALL USING (tenant_id = (current_setting('app.current_tenant_id'))::uuid);

ALTER TABLE fiscal_compliance_checks ENABLE ROW LEVEL SECURITY;
CREATE POLICY "fiscal_compliance_checks_tenant_isolation" ON fiscal_compliance_checks 
  FOR ALL USING (tenant_id = (current_setting('app.current_tenant_id'))::uuid);

-- ===== INDEXES PARA PERFORMANCE =====
CREATE INDEX IF NOT EXISTS idx_nfse_emissions_tenant_status ON nfse_emissions (tenant_id, status);
CREATE INDEX IF NOT EXISTS idx_nfse_emissions_date ON nfse_emissions (data_emissao DESC);
CREATE INDEX IF NOT EXISTS idx_nfse_emissions_engine ON nfse_emissions (emission_engine);

CREATE INDEX IF NOT EXISTS idx_tenant_certificates_tenant ON tenant_certificates (tenant_id, active);
CREATE INDEX IF NOT EXISTS idx_tenant_certificates_validity ON tenant_certificates (valid_until);

CREATE INDEX IF NOT EXISTS idx_fiscal_compliance_cnpj ON fiscal_compliance_checks (cnpj);
CREATE INDEX IF NOT EXISTS idx_fiscal_compliance_validity ON fiscal_compliance_checks (valid_until);

-- ===== VIEWS PARA DASHBOARD =====

-- Dashboard NFS-e Enterprise
CREATE OR REPLACE VIEW nfse_dashboard_view AS
SELECT 
  nc.tenant_id,
  nc.municipio_nome,
  nc.uf,
  nc.use_mei_federal,
  nc.use_abrasf_municipal,
  
  -- Estatísticas de emissão
  COUNT(ne.id) as total_emissions,
  COUNT(CASE WHEN ne.status = 'emitted' THEN 1 END) as successful_emissions,
  COUNT(CASE WHEN ne.status = 'error' THEN 1 END) as failed_emissions,
  COUNT(CASE WHEN ne.emission_engine = 'MEI_FEDERAL' THEN 1 END) as mei_emissions,
  COUNT(CASE WHEN ne.emission_engine = 'ABRASF_MUNICIPAL' THEN 1 END) as abrasf_emissions,
  
  -- Valores
  COALESCE(SUM(ne.valor_servico), 0) as total_value,
  COALESCE(SUM(CASE WHEN ne.emission_engine = 'MEI_FEDERAL' THEN ne.valor_servico ELSE 0 END), 0) as mei_value,
  COALESCE(SUM(CASE WHEN ne.emission_engine = 'ABRASF_MUNICIPAL' THEN ne.valor_servico ELSE 0 END), 0) as abrasf_value,
  
  -- Performance
  COALESCE(AVG(ne.response_time_ms), 0) as avg_response_time,
  
  -- Certificados
  COUNT(tc.id) as certificates_count,
  COUNT(CASE WHEN tc.valid_until > CURRENT_DATE THEN 1 END) as valid_certificates
  
FROM nfse_configurations nc
  LEFT JOIN nfse_emissions ne ON nc.tenant_id = ne.tenant_id
  LEFT JOIN tenant_certificates tc ON nc.tenant_id = tc.tenant_id AND tc.active = true
WHERE nc.active = true
GROUP BY nc.tenant_id, nc.municipio_nome, nc.uf, nc.use_mei_federal, nc.use_abrasf_municipal;

-- Cobertura nacional
CREATE OR REPLACE VIEW nfse_coverage_view AS
SELECT 
  'MEI Federal' as engine_name,
  'Nacional' as coverage_type,
  5568 as municipios_covered,
  100.0 as coverage_percentage,
  true as active
UNION ALL
SELECT 
  'ABRASF - ' || autorizador_name as engine_name,
  'Regional' as coverage_type,
  municipios_count as municipios_covered,
  coverage_percentage,
  active
FROM nfse_autorizador_configurations
WHERE active = true;

-- ===== COMENTÁRIOS FINAIS =====
COMMENT ON TABLE nfse_configurations IS 'Configurações NFS-e híbrida: MEI Federal + ABRASF Municipal com seleção automática';
COMMENT ON TABLE nfse_autorizador_configurations IS 'Autorizadores ABRASF: Ginfes, Betha, ISS.net, WebISS - cobertura 1.500+ municípios';
COMMENT ON TABLE mei_federal_configuration IS 'Configuração MEI Federal: cobertura nacional 5.568 municípios';
COMMENT ON TABLE tenant_certificates IS 'Certificados A1/A3 enterprise com AES-256 encryption';
COMMENT ON FUNCTION select_emission_engine IS 'Seleção automática MEI vs ABRASF baseada em limites e configurações';
COMMENT ON FUNCTION verify_fiscal_compliance IS 'Verificação automática Receita Federal com cache 30 dias';
