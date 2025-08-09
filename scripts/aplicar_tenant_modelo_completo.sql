-- =====================================================
-- SCRIPT COMPLETO: TENANT MODELO PRONTO PARA TESTES
-- Data: 09/01/2025
-- Execução: psql -f scripts/aplicar_tenant_modelo_completo.sql
-- Resultado: Tenant modelo 100% funcional com todos os dados
-- =====================================================

\echo '🚀 INICIANDO CONFIGURAÇÃO COMPLETA DO TENANT MODELO...'

-- ETAPA 1: APLICAR CORREÇÕES LGPD
\echo '📋 ETAPA 1/2: Aplicando correções LGPD...'
\i supabase/migrations/20250109_correcoes_tenant_modelo_lgpd.sql

-- ETAPA 2: APLICAR DADOS COMPLETOS
\echo '📋 ETAPA 2/2: Aplicando dados de processo completos...'
\i supabase/seed/demo/20250109_APLICAR_tenant_modelo_completo.sql

-- VALIDAÇÃO FINAL
\echo '✅ VALIDANDO CONFIGURAÇÃO FINAL...'

SELECT 
  '🎯 TENANT MODELO CONFIGURADO COM SUCESSO!' as status,
  t.name as tenant_nome,
  COUNT(DISTINCT p.id) as total_pacientes,
  COUNT(DISTINCT pr.id) as total_profissionais,
  COUNT(DISTINCT s.id) as total_fornecedores,
  COUNT(DISTINCT wa.id) as wizards_avaliacao,
  COUNT(DISTINCT wat.id) as wizards_atendimento,
  COUNT(DISTINCT ar.id) as contas_receber,
  COUNT(DISTINCT ap.id) as contas_pagar,
  COUNT(DISTINCT ba.id) as contas_bancarias,
  COUNT(DISTINCT coa.id) as plano_contas
FROM tenants t
LEFT JOIN patients p ON p.tenant_id = t.id
LEFT JOIN profiles pr ON pr.tenant_id = t.id
LEFT JOIN suppliers s ON s.tenant_id = t.id
LEFT JOIN wizard_avaliacoes wa ON wa.tenant_id = t.id
LEFT JOIN wizard_atendimentos wat ON wat.tenant_id = t.id
LEFT JOIN accounts_receivable ar ON ar.tenant_id = t.id
LEFT JOIN accounts_payable ap ON ap.tenant_id = t.id
LEFT JOIN bank_accounts ba ON ba.tenant_id = t.id
LEFT JOIN chart_of_accounts coa ON coa.tenant_id = t.id
WHERE t.id = '11111111-1111-1111-1111-111111111111'
GROUP BY t.id, t.name;

-- CREDENCIAIS FINAIS
\echo '🔐 CREDENCIAIS PARA TESTES:'
\echo '👥 USUÁRIOS DISPONÍVEIS:'

SELECT 
  u.email as "📧 Email",
  CASE u.role
    WHEN 'admin' THEN '🔑 Admin (todos módulos)'
    WHEN 'clinica' THEN '🏥 Clínica (módulos clínicos)'
    WHEN 'financeiro' THEN '💰 Financeiro (módulos financeiros)'
    WHEN 'gestao' THEN '📊 Gestão (dashboards e relatórios)'
  END as "🎭 Perfil",
  CASE u.role
    WHEN 'admin' THEN 'Configurar no Supabase Auth'
    ELSE u.role || '123'
  END as "🔒 Senha"
FROM users u
WHERE u.tenant_id = '11111111-1111-1111-1111-111111111111'
AND u.active = true
ORDER BY 
  CASE u.role 
    WHEN 'admin' THEN 1
    WHEN 'clinica' THEN 2  
    WHEN 'financeiro' THEN 3
    WHEN 'gestao' THEN 4
  END;

\echo '✅ CONFIGURAÇÃO COMPLETA! Sistema pronto para testes.'
\echo '🚀 Acesse a aplicação e faça login com qualquer usuário acima.'
