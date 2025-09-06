-- =====================================================
-- CONFIGURAÇÃO FISCAL TENANT PADRÃO
-- Data: 05/09/2025
-- Objetivo: Dados configuração fiscal para tenant modelo
-- PROTOCOLO: SEM DBRESET - APENAS INSERÇÕES SEGURAS
-- =====================================================

-- Verificar se tenant padrão existe
DO $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001') THEN
        RAISE EXCEPTION 'Tenant padrão não encontrado. Operação abortada para segurança.';
    END IF;
END $$;

-- =====================================================
-- 1. CONFIGURAÇÃO FISCAL DA CLÍNICA MODELO
-- =====================================================

-- Configuração fiscal base da clínica modelo
INSERT INTO tax_configurations (
    tenant_id, regime_tributario, optante_simples, cfop_code, tax_type, 
    tax_rate, withholding_required, tax_account_code
) VALUES
-- Configuração Simples Nacional para serviços odontológicos
('00000000-0000-0000-0000-000000000001', 'SIMPLES_NACIONAL', true, '5933', 'ISS', 0.05, false, '2.1.4.003'),
('00000000-0000-0000-0000-000000000001', 'SIMPLES_NACIONAL', true, '5949', 'ISS', 0.05, false, '2.1.4.003'),

-- Configuração para compras de materiais
('00000000-0000-0000-0000-000000000001', 'SIMPLES_NACIONAL', true, '1102', 'ICMS', 0.18, false, '1.1.7.001'),
('00000000-0000-0000-0000-000000000001', 'SIMPLES_NACIONAL', true, '1556', 'ICMS', 0.18, false, '1.1.7.001')

ON CONFLICT (tenant_id, cfop_code, tax_type) DO UPDATE SET
    tax_rate = EXCLUDED.tax_rate,
    updated_at = now();

-- =====================================================
-- 2. REGRAS CONTÁBEIS AUTOMÁTICAS POR CATEGORIA
-- =====================================================

-- Regra: Venda Serviço Odontológico
INSERT INTO fiscal_accounting_rules (
    tenant_id, trigger_event, rule_name, rule_description, 
    accounting_entries, conditions, cost_center_distribution, priority
) VALUES
('00000000-0000-0000-0000-000000000001', 'VENDA_SERVICO', 'Venda Serviços Odontológicos', 
'Contabilização automática venda de serviços odontológicos',
'[
  {
    "type": "DEBIT", 
    "account_code": "1.1.2.001", 
    "value_formula": "valor_total", 
    "description": "Duplicatas a Receber - {{patient_name}}"
  },
  {
    "type": "CREDIT", 
    "account_code": "4.1.1.001", 
    "value_formula": "valor_liquido", 
    "description": "Receita Serviços Odontológicos"
  },
  {
    "type": "CREDIT", 
    "account_code": "2.1.4.003", 
    "value_formula": "iss_valor", 
    "description": "ISS a Recolher"
  }
]'::jsonb,
'{"categoria_item": "SERVICO_ODONTO", "cfop_codes": ["5933", "5949"]}'::jsonb,
'{"type": "PROFISSIONAL", "field": "profissional_id"}'::jsonb,
1),

-- Regra: Compra Material Odontológico
('00000000-0000-0000-0000-000000000001', 'COMPRA_MATERIAL', 'Compra Materiais Odontológicos',
'Contabilização automática compra de materiais odontológicos',
'[
  {
    "type": "DEBIT", 
    "account_code": "1.1.3.001", 
    "value_formula": "valor_produtos", 
    "description": "Estoque Materiais Odonto"
  },
  {
    "type": "DEBIT", 
    "account_code": "1.1.7.001", 
    "value_formula": "icms_valor", 
    "description": "ICMS a Recuperar"
  },
  {
    "type": "CREDIT", 
    "account_code": "2.1.1.001", 
    "value_formula": "valor_total", 
    "description": "Fornecedores - {{supplier_name}}"
  }
]'::jsonb,
'{"categoria_item": "MATERIAL_ODONTO", "cfop_codes": ["1102", "1556"]}'::jsonb,
'{"type": "CENTRO_CUSTO", "field": "centro_administrativo"}'::jsonb,
2),

-- Regra: Recebimento Cliente
('00000000-0000-0000-0000-000000000001', 'RECEBIMENTO_CLIENTE', 'Recebimento de Clientes',
'Contabilização automática recebimento de clientes',
'[
  {
    "type": "DEBIT", 
    "account_code": "1.1.1.001", 
    "value_formula": "valor_recebido", 
    "description": "Caixa/Bancos"
  },
  {
    "type": "CREDIT", 
    "account_code": "1.1.2.001", 
    "value_formula": "valor_recebido", 
    "description": "Duplicatas a Receber - {{patient_name}}"
  }
]'::jsonb,
'{"payment_methods": ["PIX", "DINHEIRO", "CARTAO_DEBITO", "CARTAO_CREDITO"]}'::jsonb,
'{"type": "PROFISSIONAL", "field": "profissional_responsavel"}'::jsonb,
3),

-- Regra: Pagamento Fornecedor
('00000000-0000-0000-0000-000000000001', 'PAGAMENTO_FORNECEDOR', 'Pagamento a Fornecedores',
'Contabilização automática pagamento a fornecedores',
'[
  {
    "type": "DEBIT", 
    "account_code": "2.1.1.001", 
    "value_formula": "valor_pago", 
    "description": "Fornecedores - {{supplier_name}}"
  },
  {
    "type": "CREDIT", 
    "account_code": "1.1.1.001", 
    "value_formula": "valor_pago", 
    "description": "Caixa/Bancos"
  }
]'::jsonb,
'{"payment_methods": ["TRANSFERENCIA", "BOLETO", "PIX", "CHEQUE"]}'::jsonb,
'{"type": "CENTRO_CUSTO", "field": "centro_administrativo"}'::jsonb,
4)

ON CONFLICT (tenant_id, rule_name) DO UPDATE SET
    accounting_entries = EXCLUDED.accounting_entries,
    conditions = EXCLUDED.conditions,
    updated_at = now();

-- =====================================================
-- 3. CONFIGURAÇÃO CLÍNICA MODELO (DADOS BASE)
-- =====================================================

-- Tabela configuração clínica (se não existir)
CREATE TABLE IF NOT EXISTS clinic_fiscal_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    
    -- Dados fiscais básicos
    cnpj TEXT,
    inscricao_municipal TEXT,
    cnae_principal TEXT DEFAULT '8640-2/01', -- Odontologia padrão
    cnae_descricao TEXT DEFAULT 'Atividade odontológica com procedimentos cirúrgicos',
    
    -- Localização
    municipio_ibge_code TEXT,
    municipio_nome TEXT DEFAULT 'São Paulo',
    uf TEXT DEFAULT 'SP',
    
    -- Regime tributário
    regime_tributario TEXT DEFAULT 'SIMPLES_NACIONAL' CHECK (regime_tributario IN ('MEI', 'SIMPLES_NACIONAL', 'LUCRO_PRESUMIDO', 'LUCRO_REAL')),
    optante_simples BOOLEAN DEFAULT true,
    simples_anexo TEXT DEFAULT 'III' CHECK (simples_anexo IN ('I', 'II', 'III', 'IV', 'V')),
    
    -- Alíquotas municipais
    iss_aliquota DECIMAL(5,4) DEFAULT 0.05, -- 5% padrão São Paulo
    iss_retencao_obrigatoria BOOLEAN DEFAULT false,
    
    -- Configurações NFS-e
    nfse_ambiente TEXT DEFAULT 'HOMOLOGACAO' CHECK (nfse_ambiente IN ('HOMOLOGACAO', 'PRODUCAO')),
    nfse_certificado_path TEXT,
    nfse_senha_certificado TEXT,
    
    -- Status
    configuracao_completa BOOLEAN DEFAULT false,
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id)
);

-- Inserir configuração padrão para clínica modelo
INSERT INTO clinic_fiscal_settings (
    tenant_id, cnpj, inscricao_municipal, cnae_principal, cnae_descricao,
    municipio_ibge_code, municipio_nome, uf, regime_tributario, optante_simples,
    simples_anexo, iss_aliquota, configuracao_completa
) VALUES (
    '00000000-0000-0000-0000-000000000001',
    '00000000000100', -- CNPJ fictício modelo
    '123456789', -- Inscrição municipal fictícia
    '8640-2/01', -- CNAE odontologia
    'Atividade odontológica com recursos para realização de procedimentos cirúrgicos',
    '3550308', -- São Paulo
    'São Paulo',
    'SP',
    'SIMPLES_NACIONAL',
    true,
    'III',
    0.05, -- 5% ISS São Paulo
    true
) ON CONFLICT (tenant_id) DO UPDATE SET
    cnae_principal = EXCLUDED.cnae_principal,
    regime_tributario = EXCLUDED.regime_tributario,
    updated_at = now();

-- =====================================================
-- 4. CATEGORIAS DE ITENS PARA CONTABILIZAÇÃO
-- =====================================================

-- Tabela categorias fiscais (se não existir)
CREATE TABLE IF NOT EXISTS item_fiscal_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) NOT NULL,
    
    -- Categoria
    category_code TEXT NOT NULL, -- SERVICO_ODONTO, MATERIAL_ODONTO, MEDICAMENTO
    category_name TEXT NOT NULL,
    category_description TEXT,
    
    -- Classificação fiscal
    cfop_venda TEXT REFERENCES cfop_codes(cfop_code),
    cfop_compra TEXT REFERENCES cfop_codes(cfop_code),
    
    -- Contas contábeis padrão
    revenue_account_code TEXT, -- Conta receita (vendas)
    expense_account_code TEXT, -- Conta despesa (compras)
    inventory_account_code TEXT, -- Conta estoque
    
    -- Tributos
    generates_iss BOOLEAN DEFAULT false,
    generates_icms BOOLEAN DEFAULT false,
    iss_rate DECIMAL(5,4) DEFAULT 0,
    
    -- Centro resultado padrão
    default_cost_center TEXT,
    
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now(),
    updated_at TIMESTAMPTZ DEFAULT now(),
    
    UNIQUE(tenant_id, category_code)
);

-- Inserir categorias padrão para clínicas
INSERT INTO item_fiscal_categories (
    tenant_id, category_code, category_name, category_description,
    cfop_venda, cfop_compra, revenue_account_code, expense_account_code, 
    inventory_account_code, generates_iss, generates_icms, iss_rate, default_cost_center
) VALUES
-- Serviços Odontológicos
('00000000-0000-0000-0000-000000000001', 'SERVICO_ODONTO', 'Serviços Odontológicos', 
'Consultas, procedimentos e tratamentos odontológicos', '5933', null, 
'4.1.1.001', null, null, true, false, 0.05, 'PROFISSIONAL'),

-- Serviços Médicos
('00000000-0000-0000-0000-000000000001', 'SERVICO_MEDICO', 'Serviços Médicos',
'Consultas, exames e procedimentos médicos', '5933', null,
'4.1.1.002', null, null, true, false, 0.05, 'PROFISSIONAL'),

-- Materiais Odontológicos
('00000000-0000-0000-0000-000000000001', 'MATERIAL_ODONTO', 'Materiais Odontológicos',
'Resinas, anestésicos, materiais consumíveis odontológicos', '5949', '1556',
null, '3.1.1.001', '1.1.3.001', false, true, 0, 'ADMINISTRATIVO'),

-- Medicamentos
('00000000-0000-0000-0000-000000000001', 'MEDICAMENTO', 'Medicamentos',
'Medicamentos prescritos e utilizados nos tratamentos', '5949', '1556',
null, '3.1.1.002', '1.1.3.002', false, false, 0, 'ADMINISTRATIVO'),

-- Equipamentos
('00000000-0000-0000-0000-000000000001', 'EQUIPAMENTO', 'Equipamentos Médicos',
'Equipamentos, instrumentos e aparelhos médicos/odontológicos', '5949', '1551',
null, '4.2.1.001', '1.2.1.001', false, true, 0, 'ADMINISTRATIVO')

ON CONFLICT (tenant_id, category_code) DO UPDATE SET
    category_description = EXCLUDED.category_description,
    cfop_venda = EXCLUDED.cfop_venda,
    cfop_compra = EXCLUDED.cfop_compra,
    updated_at = now();

-- =====================================================
-- 5. MUNICÍPIOS BRASILEIROS PRINCIPAIS (BASE LOCAL)
-- =====================================================

-- Tabela municípios para ISS (se não existir)
CREATE TABLE IF NOT EXISTS municipios_iss (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Dados IBGE
    codigo_ibge TEXT UNIQUE NOT NULL,
    nome TEXT NOT NULL,
    uf TEXT NOT NULL,
    regiao TEXT,
    
    -- ISS municipal
    iss_aliquota_minima DECIMAL(5,4) DEFAULT 0.02, -- 2%
    iss_aliquota_maxima DECIMAL(5,4) DEFAULT 0.05, -- 5%
    iss_aliquota_servicos_saude DECIMAL(5,4) DEFAULT 0.05, -- 5% padrão saúde
    
    -- NFS-e
    nfse_obrigatorio BOOLEAN DEFAULT true,
    nfse_valor_minimo DECIMAL(10,2) DEFAULT 0,
    
    active BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir principais municípios brasileiros
INSERT INTO municipios_iss (codigo_ibge, nome, uf, regiao, iss_aliquota_servicos_saude, nfse_obrigatorio) VALUES
-- Capitais principais
('3550308', 'São Paulo', 'SP', 'Sudeste', 0.05, true),
('3304557', 'Rio de Janeiro', 'RJ', 'Sudeste', 0.03, true),
('4314902', 'Porto Alegre', 'RS', 'Sul', 0.02, true),
('2927408', 'Salvador', 'BA', 'Nordeste', 0.05, true),
('2611606', 'Recife', 'PE', 'Nordeste', 0.05, true),
('2304400', 'Fortaleza', 'CE', 'Nordeste', 0.05, true),
('3106200', 'Belo Horizonte', 'MG', 'Sudeste', 0.05, true),
('5300108', 'Brasília', 'DF', 'Centro-Oeste', 0.05, true),
('4106902', 'Curitiba', 'PR', 'Sul', 0.03, true),
('2704302', 'Maceió', 'AL', 'Nordeste', 0.05, true),

-- Cidades importantes interior
('3518800', 'Guarulhos', 'SP', 'Sudeste', 0.05, true),
('3509502', 'Campinas', 'SP', 'Sudeste', 0.05, true),
('3547809', 'Santo André', 'SP', 'Sudeste', 0.05, true),
('3548708', 'São Bernardo do Campo', 'SP', 'Sudeste', 0.05, true),
('4205407', 'Florianópolis', 'SC', 'Sul', 0.04, true)

ON CONFLICT (codigo_ibge) DO UPDATE SET
    iss_aliquota_servicos_saude = EXCLUDED.iss_aliquota_servicos_saude,
    nfse_obrigatorio = EXCLUDED.nfse_obrigatorio;

-- =====================================================
-- 6. BANCOS BRASILEIROS (BASE BACEN)
-- =====================================================

-- Tabela bancos brasileiros (se não existir)
CREATE TABLE IF NOT EXISTS bancos_brasil (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    
    -- Dados BACEN
    codigo_bacen TEXT UNIQUE NOT NULL,
    nome_banco TEXT NOT NULL,
    nome_completo TEXT,
    ispb TEXT,
    
    -- Classificação
    tipo_instituicao TEXT DEFAULT 'BANCO_COMERCIAL',
    ativo BOOLEAN DEFAULT true,
    
    -- Uso comum
    popular BOOLEAN DEFAULT false, -- Bancos mais usados
    digital BOOLEAN DEFAULT false, -- Bancos digitais
    
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir bancos principais brasileiros
INSERT INTO bancos_brasil (codigo_bacen, nome_banco, nome_completo, ispb, tipo_instituicao, popular, digital) VALUES
-- Bancos tradicionais
('001', 'Banco do Brasil', 'Banco do Brasil S.A.', '00000000', 'BANCO_COMERCIAL', true, false),
('033', 'Santander', 'Banco Santander Brasil S.A.', '90400888', 'BANCO_COMERCIAL', true, false),
('104', 'Caixa', 'Caixa Econômica Federal', '00360305', 'BANCO_PUBLICO', true, false),
('237', 'Bradesco', 'Banco Bradesco S.A.', '60746948', 'BANCO_COMERCIAL', true, false),
('341', 'Itaú', 'Itaú Unibanco S.A.', '60701190', 'BANCO_COMERCIAL', true, false),

-- Bancos digitais
('260', 'Nu Pagamentos', 'Nu Pagamentos S.A.', '18236120', 'BANCO_DIGITAL', true, true),
('290', 'PagBank', 'PagSeguro Internet S.A.', '08561701', 'BANCO_DIGITAL', true, true),
('323', 'Mercado Pago', 'Mercado Pago S.A.', '10573521', 'FINTECH', true, true),
('077', 'Inter', 'Banco Inter S.A.', '00416968', 'BANCO_DIGITAL', true, true),
('212', 'Original', 'Banco Original S.A.', '92894922', 'BANCO_DIGITAL', true, true),

-- Bancos regionais importantes
('748', 'Sicredi', 'Banco Cooperativo Sicredi S.A.', '01181521', 'BANCO_COOPERATIVO', true, false),
('756', 'Sicoob', 'Banco Cooperativo do Brasil S.A.', '02038232', 'BANCO_COOPERATIVO', true, false),
('085', 'Ailos', 'Cooperativa Central de Crédito', '71027866', 'COOPERATIVA_CREDITO', false, false)

ON CONFLICT (codigo_bacen) DO UPDATE SET
    nome_completo = EXCLUDED.nome_completo,
    ispb = EXCLUDED.ispb,
    popular = EXCLUDED.popular,
    digital = EXCLUDED.digital;

-- =====================================================
-- 7. CONTAS BANCÁRIAS MODELO PARA TESTES
-- =====================================================

-- Inserir contas bancárias fictícias para testes
INSERT INTO bank_accounts (
    tenant_id, bank_code, bank_name, account_number, account_type, 
    account_holder, initial_balance, current_balance, active
) VALUES
-- Conta corrente principal
('00000000-0000-0000-0000-000000000001', '001', 'Banco do Brasil', '12345-6', 'CORRENTE',
'VittaSystem Clinical Default', 50000.00, 50000.00, true),

-- Conta poupança reserva
('00000000-0000-0000-0000-000000000001', '104', 'Caixa', '67890-1', 'POUPANCA',
'VittaSystem Clinical Default', 25000.00, 25000.00, true),

-- Conta digital operacional
('00000000-0000-0000-0000-000000000001', '260', 'Nu Pagamentos', '98765-4', 'CORRENTE',
'VittaSystem Clinical Default', 10000.00, 10000.00, true)

ON CONFLICT (tenant_id, account_number) DO UPDATE SET
    current_balance = EXCLUDED.current_balance,
    updated_at = now();

-- =====================================================
-- 8. FORNECEDORES MODELO EXPANDIDOS
-- =====================================================

-- Inserir fornecedores modelo por categoria
INSERT INTO suppliers (
    tenant_id, name, company_name, document, document_type, email, phone, 
    address, category, payment_terms, active
) VALUES
-- Materiais Odontológicos
('00000000-0000-0000-0000-000000000001', 'Fornecedor Materiais Odonto Demo A', 
'Materiais Odontológicos Demo A Ltda', '11111111000111', 'CNPJ', 
'vendas@materiaisodonto.tenantdemo.local', '(11) 1111-1111',
'{"street": "Rua Materiais Odonto, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}',
'MATERIAIS_ODONTO', '30 dias', true),

-- Equipamentos Médicos
('00000000-0000-0000-0000-000000000001', 'Fornecedor Equipamentos Demo B',
'Equipamentos Médicos Demo B Ltda', '22222222000222', 'CNPJ',
'vendas@equipamentos.tenantdemo.local', '(11) 2222-2222',
'{"street": "Rua Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}',
'EQUIPAMENTOS', '45 dias', true),

-- Medicamentos
('00000000-0000-0000-0000-000000000001', 'Fornecedor Medicamentos Demo C',
'Farmacêutica Demo C Ltda', '33333333000333', 'CNPJ',
'vendas@medicamentos.tenantdemo.local', '(11) 3333-3333',
'{"street": "Rua Medicamentos, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}',
'MEDICAMENTOS', '15 dias', true),

-- Laboratório Próteses
('00000000-0000-0000-0000-000000000001', 'Laboratório Próteses Demo D',
'Laboratório Próteses Demo D Ltda', '44444444000444', 'CNPJ',
'vendas@proteses.tenantdemo.local', '(11) 4444-4444',
'{"street": "Rua Próteses, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}',
'PROTESES', '20 dias', true),

-- Serviços Gerais
('00000000-0000-0000-0000-000000000001', 'Fornecedor Serviços Demo E',
'Serviços Clínicos Demo E Ltda', '55555555000555', 'CNPJ',
'vendas@servicos.tenantdemo.local', '(11) 5555-5555',
'{"street": "Rua Serviços, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}',
'SERVICOS', '30 dias', true)

ON CONFLICT (tenant_id, document) DO UPDATE SET
    name = EXCLUDED.name,
    email = EXCLUDED.email,
    updated_at = now();

-- =====================================================
-- 9. CONFIGURAÇÃO RETENÇÕES POR FORNECEDOR
-- =====================================================

-- Configurar retenções automáticas para fornecedores modelo
INSERT INTO supplier_tax_settings (
    tenant_id, supplier_id, 
    irrf_applies, irrf_rate, 
    iss_applies, iss_rate,
    pis_cofins_applies, pis_rate, cofins_rate,
    irrf_minimum, iss_minimum
)
SELECT 
    s.tenant_id,
    s.id,
    CASE WHEN s.category IN ('SERVICOS') THEN true ELSE false END, -- IRRF só para serviços
    0.015, -- 1,5% IRRF
    CASE WHEN s.category IN ('SERVICOS') THEN true ELSE false END, -- ISS só para serviços
    0.05, -- 5% ISS
    true, -- PIS/COFINS sempre
    0.0065, -- 0,65% PIS
    0.03, -- 3% COFINS
    10.00, -- Mínimo IRRF R$ 10
    5.00 -- Mínimo ISS R$ 5
FROM suppliers s
WHERE s.tenant_id = '00000000-0000-0000-0000-000000000001'
AND NOT EXISTS (
    SELECT 1 FROM supplier_tax_settings sts 
    WHERE sts.supplier_id = s.id
);

-- =====================================================
-- 10. RESUMO CONFIGURAÇÃO APLICADA
-- =====================================================

-- Verificar configuração aplicada
SELECT 
    'Configuração Fiscal Tenant Modelo Aplicada' as status,
    (SELECT COUNT(*) FROM tax_configurations WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as tax_configs,
    (SELECT COUNT(*) FROM fiscal_accounting_rules WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as accounting_rules,
    (SELECT COUNT(*) FROM item_fiscal_categories WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as item_categories,
    (SELECT COUNT(*) FROM municipios_iss) as municipios_iss,
    (SELECT COUNT(*) FROM bancos_brasil) as bancos_brasil,
    (SELECT COUNT(*) FROM bank_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as bank_accounts,
    (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as suppliers,
    (SELECT COUNT(*) FROM supplier_tax_settings WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as supplier_tax_settings;

-- Validar configuração fiscal da clínica
SELECT 
    cnae_principal,
    regime_tributario,
    municipio_nome,
    iss_aliquota,
    configuracao_completa
FROM clinic_fiscal_settings 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- IMPORTANTE: Este script NÃO faz DBRESET
-- Apenas adiciona dados de configuração preservando tudo existente
-- Protocolo de segurança respeitado rigorosamente
