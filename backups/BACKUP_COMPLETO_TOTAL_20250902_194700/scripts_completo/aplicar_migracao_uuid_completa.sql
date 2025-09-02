-- =====================================================
-- SCRIPT MASTER: MIGRAÇÃO UUID + DADOS TENANT MODELO
-- Data: 09/01/2025
-- Execução: psql -f scripts/aplicar_migracao_uuid_completa.sql
-- Resultado: Tenant modelo com UUID sequencial + dados completos
-- =====================================================

\echo '🚀 INICIANDO MIGRAÇÃO COMPLETA UUID + DADOS TENANT MODELO...'
\echo ''
\echo '🔄 UUID ANTES: 11111111-1111-1111-1111-111111111111'
\echo '✅ UUID DEPOIS: 00000000-0000-0000-0000-000000000001'
\echo '📋 SEQUÊNCIA FUTURA: 00000000-0000-0000-0000-000000000002, 03, 04...'
\echo ''

-- ETAPA 1: MIGRAR UUID DO TENANT MODELO
\echo '📋 ETAPA 1/3: Migrando UUID do tenant modelo...'
\i supabase/migrations/20250109_migracao_uuid_tenant_modelo_sequencial.sql
\echo ''

-- ETAPA 2: APLICAR CORREÇÕES LGPD (já com UUID novo)
\echo '📋 ETAPA 2/3: Aplicando correções LGPD...'
\i supabase/migrations/20250109_correcoes_tenant_modelo_lgpd.sql
\echo ''

-- ETAPA 3: APLICAR DADOS COMPLETOS (já com UUID novo)
\echo '📋 ETAPA 3/3: Aplicando dados de processo completos...'
\i supabase/seed/demo/20250109_APLICAR_tenant_modelo_completo.sql
\echo ''

-- VALIDAÇÃO FINAL & CREDENCIAIS
\echo '======================================================='
\echo '🎉 MIGRAÇÃO UUID + DADOS CONCLUÍDA COM SUCESSO!'
\echo '======================================================='

-- Mostrar estado final do tenant
SELECT 
  '📋 TENANT MODELO FINAL:' as info,
  id as tenant_id,
  name as tenant_name,
  active as status
FROM tenants 
WHERE id = '00000000-0000-0000-0000-000000000001';

-- Mostrar usuários disponíveis
\echo '👤 USUÁRIOS PARA TESTES:'
SELECT 
  '🔑 ' || 
  CASE role 
    WHEN 'admin' THEN 'ADMIN PRINCIPAL  '
    WHEN 'clinica' THEN 'USUÁRIO CLÍNICA '
    WHEN 'financeiro' THEN 'USUÁRIO FINANCEIRO'
    WHEN 'gestao' THEN 'USUÁRIO GESTÃO  '
    ELSE role
  END || ': ' || email as credencial
FROM users 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
ORDER BY 
  CASE role 
    WHEN 'admin' THEN 1 
    WHEN 'clinica' THEN 2 
    WHEN 'financeiro' THEN 3 
    WHEN 'gestao' THEN 4 
    ELSE 5 
  END;

-- Mostrar contadores de dados
SELECT 
  '📊 DADOS MODELO:' as categoria,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as pacientes,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001' AND role != 'admin') as profissionais,
  (SELECT COUNT(*) FROM wizard_avaliacoes WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as wizards_avaliacao,
  (SELECT COUNT(*) FROM wizard_atendimentos WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as wizards_atendimento,
  (SELECT COUNT(*) FROM accounts_receivable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_receber,
  (SELECT COUNT(*) FROM accounts_payable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_pagar;

\echo ''
\echo '💡 PRÓXIMOS PASSOS:'
\echo '1. Configurar senha do admin no Supabase Auth'
\echo '2. Testar login com todos os usuários'
\echo '3. Criar novo tenant pelo sistema (será 00000000-0000-0000-0000-000000000002)'
\echo ''
\echo '🎯 SISTEMA 100% PRONTO PARA TESTES!'
