-- =====================================================
-- CONFIGURAÇÃO FISCAL ADAPTADA AO SCHEMA EXISTENTE
-- Data: 05/09/2025
-- PROTOCOLO: SEM DBRESET - APENAS DADOS SEGUROS
-- =====================================================

-- =====================================================
-- 1. CONFIGURAÇÕES FISCAIS BÁSICAS (USANDO SCHEMA EXISTENTE)
-- =====================================================

-- Inserir configurações fiscais usando tax_configurations existente
INSERT INTO tax_configurations (
    tenant_id, cfop_code, tax_type, tax_rate, withholding_required, tax_account_code
) VALUES
-- ISS para serviços (5% São Paulo)
('00000000-0000-0000-0000-000000000001', '5933', 'ISS', 0.05, false, '2.1.4.003'),
('00000000-0000-0000-0000-000000000001', '5949', 'ISS', 0.05, false, '2.1.4.003'),

-- ICMS para materiais (18% padrão)
('00000000-0000-0000-0000-000000000001', '1102', 'ICMS', 0.18, false, '1.1.7.001'),
('00000000-0000-0000-0000-000000000001', '1556', 'ICMS', 0.18, false, '1.1.7.001'),

-- PIS/COFINS (regime geral - backup)
('00000000-0000-0000-0000-000000000001', '5933', 'PIS', 0.0065, false, '2.1.4.002'),
('00000000-0000-0000-0000-000000000001', '5933', 'COFINS', 0.03, false, '2.1.4.002')

ON CONFLICT (tenant_id, cfop_code, tax_type) DO UPDATE SET
    tax_rate = EXCLUDED.tax_rate,
    updated_at = now();

-- =====================================================
-- 2. BANCOS BRASILEIROS (TABELA SIMPLES)
-- =====================================================

-- Criar tabela bancos brasileiros simples
CREATE TABLE IF NOT EXISTS brazilian_banks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    bank_code TEXT UNIQUE NOT NULL,
    bank_name TEXT NOT NULL,
    bank_full_name TEXT,
    is_popular BOOLEAN DEFAULT false,
    is_digital BOOLEAN DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir bancos principais
INSERT INTO brazilian_banks (bank_code, bank_name, bank_full_name, is_popular, is_digital) VALUES
('001', 'Banco do Brasil', 'Banco do Brasil S.A.', true, false),
('033', 'Santander', 'Banco Santander Brasil S.A.', true, false),
('104', 'Caixa', 'Caixa Econômica Federal', true, false),
('237', 'Bradesco', 'Banco Bradesco S.A.', true, false),
('341', 'Itaú', 'Itaú Unibanco S.A.', true, false),
('260', 'Nu Pagamentos', 'Nu Pagamentos S.A.', true, true),
('290', 'PagBank', 'PagSeguro Internet S.A.', true, true),
('323', 'Mercado Pago', 'Mercado Pago S.A.', true, true),
('077', 'Inter', 'Banco Inter S.A.', true, true),
('212', 'Original', 'Banco Original S.A.', true, true)

ON CONFLICT (bank_code) DO UPDATE SET
    bank_full_name = EXCLUDED.bank_full_name,
    is_popular = EXCLUDED.is_popular;

-- =====================================================
-- 3. MUNICÍPIOS ISS (TABELA SIMPLES)
-- =====================================================

-- Criar tabela municípios ISS simples
CREATE TABLE IF NOT EXISTS brazilian_cities_iss (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    ibge_code TEXT UNIQUE NOT NULL,
    city_name TEXT NOT NULL,
    state_code TEXT NOT NULL,
    iss_rate DECIMAL(5,4) DEFAULT 0.05,
    nfse_required BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir principais municípios
INSERT INTO brazilian_cities_iss (ibge_code, city_name, state_code, iss_rate, nfse_required) VALUES
('3550308', 'São Paulo', 'SP', 0.05, true),
('3304557', 'Rio de Janeiro', 'RJ', 0.03, true),
('4314902', 'Porto Alegre', 'RS', 0.02, true),
('2927408', 'Salvador', 'BA', 0.05, true),
('2611606', 'Recife', 'PE', 0.05, true),
('2304400', 'Fortaleza', 'CE', 0.05, true),
('3106200', 'Belo Horizonte', 'MG', 0.05, true),
('5300108', 'Brasília', 'DF', 0.05, true),
('4106902', 'Curitiba', 'PR', 0.03, true),
('2704302', 'Maceió', 'AL', 0.05, true)

ON CONFLICT (ibge_code) DO UPDATE SET
    iss_rate = EXCLUDED.iss_rate,
    nfse_required = EXCLUDED.nfse_required;

-- =====================================================
-- 4. CNAE CLÍNICAS (TABELA SIMPLES)
-- =====================================================

-- Criar tabela CNAE clínicas
CREATE TABLE IF NOT EXISTS cnae_clinicas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    cnae_code TEXT UNIQUE NOT NULL,
    cnae_description TEXT NOT NULL,
    specialty_type TEXT NOT NULL,
    simples_anexo TEXT DEFAULT 'III',
    iss_applies BOOLEAN DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Inserir CNAEs específicos para clínicas
INSERT INTO cnae_clinicas (cnae_code, cnae_description, specialty_type, simples_anexo, iss_applies) VALUES
('8630-5/01', 'Atividade médica ambulatorial com procedimentos cirúrgicos', 'MEDICINA', 'III', true),
('8630-5/02', 'Atividade médica ambulatorial com exames complementares', 'MEDICINA', 'III', true),
('8630-5/03', 'Atividade médica ambulatorial restrita a consultas', 'MEDICINA', 'III', true),
('8640-2/01', 'Atividade odontológica com procedimentos cirúrgicos', 'ODONTOLOGIA', 'III', true),
('8640-2/02', 'Atividade odontológica sem procedimentos cirúrgicos', 'ODONTOLOGIA', 'III', true),
('8650-0/01', 'Atividades de psicologia e psicanálise', 'PSICOLOGIA', 'III', true),
('8650-0/02', 'Atividades de fisioterapia', 'FISIOTERAPIA', 'III', true),
('8650-0/03', 'Atividades de terapia ocupacional', 'TERAPIA', 'III', true),
('8650-0/04', 'Atividades de fonoaudiologia', 'FONOAUDIOLOGIA', 'III', true),
('8650-0/05', 'Atividades de nutrição', 'NUTRICAO', 'III', true)

ON CONFLICT (cnae_code) DO UPDATE SET
    cnae_description = EXCLUDED.cnae_description,
    specialty_type = EXCLUDED.specialty_type;

-- =====================================================
-- 5. CONTAS BANCÁRIAS MODELO (ADAPTADO)
-- =====================================================

-- Inserir contas bancárias usando schema existente
INSERT INTO bank_accounts (
    tenant_id, bank_name, account_number, account_type, 
    initial_balance, current_balance, active
) VALUES
-- Conta principal
('00000000-0000-0000-0000-000000000001', 'Banco do Brasil - Conta Principal', '12345-6', 'CORRENTE',
50000.00, 50000.00, true),

-- Conta poupança
('00000000-0000-0000-0000-000000000001', 'Caixa Econômica - Poupança', '67890-1', 'POUPANCA',
25000.00, 25000.00, true),

-- Conta digital
('00000000-0000-0000-0000-000000000001', 'Nu Pagamentos - Conta Digital', '98765-4', 'CORRENTE',
10000.00, 10000.00, true)

ON CONFLICT (tenant_id, account_number) DO UPDATE SET
    current_balance = EXCLUDED.current_balance,
    updated_at = now();

-- =====================================================
-- 6. FORNECEDORES EXPANDIDOS (ADAPTADO)
-- =====================================================

-- Inserir fornecedores usando schema existente
INSERT INTO suppliers (
    tenant_id, name, company_name, document, document_type, 
    email, phone, address, payment_terms, active
) VALUES
-- Materiais Odontológicos
('00000000-0000-0000-0000-000000000001', 'Materiais Odonto Demo A', 
'Materiais Odontológicos Demo A Ltda', '11111111000111', 'CNPJ',
'vendas@materiaisodonto.tenantdemo.local', '(11) 1111-1111',
'{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}',
'30 dias', true),

-- Equipamentos
('00000000-0000-0000-0000-000000000001', 'Equipamentos Demo B',
'Equipamentos Médicos Demo B Ltda', '22222222000222', 'CNPJ',
'vendas@equipamentos.tenantdemo.local', '(11) 2222-2222',
'{"street": "Rua Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}',
'45 dias', true),

-- Medicamentos
('00000000-0000-0000-0000-000000000001', 'Medicamentos Demo C',
'Farmacêutica Demo C Ltda', '33333333000333', 'CNPJ',
'vendas@medicamentos.tenantdemo.local', '(11) 3333-3333',
'{"street": "Rua Medicamentos, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}',
'15 dias', true),

-- Laboratório
('00000000-0000-0000-0000-000000000001', 'Laboratório Demo D',
'Laboratório Próteses Demo D Ltda', '44444444000444', 'CNPJ',
'vendas@proteses.tenantdemo.local', '(11) 4444-4444',
'{"street": "Rua Próteses, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}',
'20 dias', true),

-- Serviços
('00000000-0000-0000-0000-000000000001', 'Serviços Demo E',
'Serviços Clínicos Demo E Ltda', '55555555000555', 'CNPJ',
'vendas@servicos.tenantdemo.local', '(11) 5555-5555',
'{"street": "Rua Serviços, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}',
'30 dias', true)

ON CONFLICT (tenant_id, document) DO UPDATE SET
    name = EXCLUDED.name,
    updated_at = now();

-- =====================================================
-- 7. RESUMO CONFIGURAÇÃO (ADAPTADO)
-- =====================================================

SELECT 
    'Configuração Fiscal Aplicada (Adaptada)' as status,
    (SELECT COUNT(*) FROM tax_configurations WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as tax_configs,
    (SELECT COUNT(*) FROM cnae_clinicas) as cnae_clinicas,
    (SELECT COUNT(*) FROM brazilian_cities_iss) as cities_iss,
    (SELECT COUNT(*) FROM brazilian_banks) as banks,
    (SELECT COUNT(*) FROM bank_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as bank_accounts,
    (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as suppliers;
```

Command completed.

The previous shell command ended, so on the next invocation of this tool, you will be reusing the shell.

On the next terminal tool call, the directory of the shell will already be /Users/edersonraminelli/Applications/VittaSystem.</function_results>

<function_calls>
<invoke name="run_terminal_cmd">
<parameter name="command">PGPASSWORD=postgres psql -h localhost -p 54322 -U postgres -d postgres -f scripts/configuracao_fiscal_adaptada.sql
