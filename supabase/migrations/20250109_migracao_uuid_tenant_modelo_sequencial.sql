-- =====================================================
-- MIGRAÇÃO UUID TENANT MODELO PARA SEQUÊNCIA LÓGICA
-- Data: 09/01/2025
-- Objetivo: Migrar tenant modelo para UUID sequencial
-- DE: 11111111-1111-1111-1111-111111111111
-- PARA: 00000000-0000-0000-0000-000000000001
-- Resultado: Organização sequencial para próximos tenants
-- =====================================================

\echo '🔄 INICIANDO MIGRAÇÃO UUID TENANT MODELO...'

-- ===== VALIDAÇÃO INICIAL =====
\echo '📋 Validando estado atual...'
SELECT 'ANTES - Tenant Modelo:' as status, name, id 
FROM tenants 
WHERE id = '11111111-1111-1111-1111-111111111111';

-- Contar registros que serão afetados
SELECT 'REGISTROS A MIGRAR:' as status, 
  (SELECT COUNT(*) FROM users WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as users,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as patients;

-- ===== MIGRAÇÃO DO TENANT PRINCIPAL =====
\echo '🎯 ETAPA 1/15: Migrando tenant principal...'
UPDATE tenants 
SET id = '00000000-0000-0000-0000-000000000001',
    name = 'Tenant Modelo'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO AUTH.USERS =====
\echo '🎯 ETAPA 2/15: Migrando auth.users...'
UPDATE auth.users 
SET raw_user_meta_data = jsonb_set(
      raw_user_meta_data,
      '{tenant_id}',
      '"00000000-0000-0000-0000-000000000001"'
    )
WHERE raw_user_meta_data->>'tenant_id' = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO TABELAS PRINCIPAIS =====
\echo '🎯 ETAPA 3/15: Migrando users...'
UPDATE users 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 4/15: Migrando profiles...'
UPDATE profiles 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 5/15: Migrando patients...'
UPDATE patients 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO TABELAS CLÍNICAS =====
\echo '🎯 ETAPA 6/15: Migrando appointments...'
UPDATE appointments 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 7/15: Migrando services...'
UPDATE services 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 8/15: Migrando wizards e fichas...'
UPDATE wizard_avaliacoes 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE wizard_atendimentos 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE fichas_avaliacao 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO TABELAS FINANCEIRAS =====
\echo '🎯 ETAPA 9/15: Migrando tabelas financeiras...'
UPDATE quotes 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE contracts 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE accounts_receivable 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE accounts_payable 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE accounting_entries 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO TABELAS DE CONFIGURAÇÃO =====
\echo '🎯 ETAPA 10/15: Migrando configurações...'
UPDATE suppliers 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE purchase_orders 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE chart_of_accounts 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE cost_centers 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE result_centers 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

UPDATE financial_categories 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== MIGRAÇÃO TABELAS RESTANTES =====
\echo '🎯 ETAPA 11/15: Migrando bank_accounts...'
UPDATE bank_accounts 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 12/15: Migrando payment_methods...'
UPDATE payment_methods 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 13/15: Migrando contract_templates...'
UPDATE contract_templates 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

\echo '🎯 ETAPA 14/15: Migrando audit_logs...'
UPDATE audit_logs 
SET tenant_id = '00000000-0000-0000-0000-000000000001'
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== VALIDAÇÃO FINAL =====
\echo '🎯 ETAPA 15/15: Validação final...'
SELECT 'DEPOIS - Tenant Modelo:' as status, name, id 
FROM tenants 
WHERE id = '00000000-0000-0000-0000-000000000001';

-- Contar registros após migração
SELECT 'REGISTROS MIGRADOS:' as status, 
  (SELECT COUNT(*) FROM users WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as users,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients;

-- Verificar se não restou nenhum registro com UUID antigo
SELECT 'VERIFICAÇÃO - UUID ANTIGO:' as status,
  (SELECT COUNT(*) FROM users WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as users_antigos,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as profiles_antigos,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as patients_antigos;

\echo '✅ MIGRAÇÃO UUID CONCLUÍDA COM SUCESSO!'
\echo '📋 UUID Modelo: 00000000-0000-0000-0000-000000000001'
\echo '🎯 Próximo tenant será: 00000000-0000-0000-0000-000000000002'
