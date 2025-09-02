-- =====================================================
-- MIGRAÇÃO UUID SEGURA - COM TRANSACTION E CONSTRAINTS
-- Data: 09/01/2025
-- Objetivo: Migrar tenant modelo para UUID sequencial
-- DE: 11111111-1111-1111-1111-111111111111
-- PARA: 00000000-0000-0000-0000-000000000001
-- + Remover tenant teste 22222222-2222-2222-2222-222222222222
-- =====================================================

-- Iniciar transação para rollback em caso de erro
BEGIN;

\echo '🔄 INICIANDO MIGRAÇÃO UUID SEGURA...'

-- ===== VALIDAÇÃO INICIAL =====
\echo '📋 Estado atual dos tenants:'
SELECT id, name, active FROM tenants ORDER BY created_at;

-- ===== ETAPA 1: REMOVER TENANT TESTE =====
\echo '🗑️ ETAPA 1: Removendo tenant teste...'

-- Deletar dados relacionados primeiro
DELETE FROM profiles WHERE tenant_id = '22222222-2222-2222-2222-222222222222';
DELETE FROM patients WHERE tenant_id = '22222222-2222-2222-2222-222222222222';
DELETE FROM auth.users WHERE raw_user_meta_data->>'tenant_id' = '22222222-2222-2222-2222-222222222222';

-- Deletar tenant teste
DELETE FROM tenants WHERE id = '22222222-2222-2222-2222-222222222222';

\echo '✅ Tenant teste removido'

-- ===== ETAPA 2: DESABILITAR FOREIGN KEY CHECKS =====
\echo '🔧 ETAPA 2: Desabilitando foreign key constraints temporariamente...'
ALTER TABLE profiles DROP CONSTRAINT profiles_tenant_id_fkey;
ALTER TABLE patients DROP CONSTRAINT patients_tenant_id_fkey;
ALTER TABLE appointments DROP CONSTRAINT appointments_tenant_id_fkey;
ALTER TABLE services DROP CONSTRAINT services_tenant_id_fkey;
ALTER TABLE contracts DROP CONSTRAINT contracts_tenant_id_fkey;
ALTER TABLE quotes DROP CONSTRAINT quotes_tenant_id_fkey;
ALTER TABLE accounts_receivable DROP CONSTRAINT accounts_receivable_tenant_id_fkey;
ALTER TABLE accounts_payable DROP CONSTRAINT accounts_payable_tenant_id_fkey;
ALTER TABLE accounting_entries DROP CONSTRAINT accounting_entries_tenant_id_fkey;
ALTER TABLE suppliers DROP CONSTRAINT suppliers_tenant_id_fkey;
ALTER TABLE purchase_orders DROP CONSTRAINT purchase_orders_tenant_id_fkey;
ALTER TABLE chart_of_accounts DROP CONSTRAINT chart_of_accounts_tenant_id_fkey;
ALTER TABLE cost_centers DROP CONSTRAINT cost_centers_tenant_id_fkey;
ALTER TABLE financial_categories DROP CONSTRAINT financial_categories_tenant_id_fkey;
ALTER TABLE bank_accounts DROP CONSTRAINT bank_accounts_tenant_id_fkey;
ALTER TABLE wizard_avaliacoes DROP CONSTRAINT wizard_avaliacoes_tenant_id_fkey;
ALTER TABLE wizard_atendimentos DROP CONSTRAINT wizard_atendimentos_tenant_id_fkey;
ALTER TABLE fichas_avaliacao DROP CONSTRAINT fichas_avaliacao_tenant_id_fkey;

-- ===== ETAPA 3: MIGRAÇÃO UUID SEGURA =====
\echo '🎯 ETAPA 3: Migrando UUID do tenant modelo...'

-- Atualizar tenant principal (agora sem constraints)
UPDATE tenants 
SET id = '00000000-0000-0000-0000-000000000001',
    name = 'Tenant Modelo'
WHERE id = '11111111-1111-1111-1111-111111111111';

-- Atualizar auth.users
UPDATE auth.users 
SET raw_user_meta_data = jsonb_set(
      raw_user_meta_data,
      '{tenant_id}',
      '"00000000-0000-0000-0000-000000000001"'
    )
WHERE raw_user_meta_data->>'tenant_id' = '11111111-1111-1111-1111-111111111111';

-- Atualizar todas as tabelas relacionadas
UPDATE profiles SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE patients SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE appointments SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE services SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE contracts SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE quotes SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE accounts_receivable SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE accounts_payable SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE accounting_entries SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE suppliers SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE purchase_orders SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE chart_of_accounts SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE cost_centers SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE financial_categories SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE bank_accounts SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE wizard_avaliacoes SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE wizard_atendimentos SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE fichas_avaliacao SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- Outras tabelas que possam existir
UPDATE odontogram_entries SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE quote_items SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE installments SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE treatment_plans SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE treatment_plan_items SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE journal_entries SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE customers SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';
UPDATE tenant_settings SET tenant_id = '00000000-0000-0000-0000-000000000001' WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== ETAPA 4: RECRIAR FOREIGN KEY CONSTRAINTS =====
\echo '🔗 ETAPA 4: Recriando foreign key constraints...'
ALTER TABLE profiles ADD CONSTRAINT profiles_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE patients ADD CONSTRAINT patients_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE appointments ADD CONSTRAINT appointments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE services ADD CONSTRAINT services_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE contracts ADD CONSTRAINT contracts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE quotes ADD CONSTRAINT quotes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE accounts_receivable ADD CONSTRAINT accounts_receivable_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE accounts_payable ADD CONSTRAINT accounts_payable_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE accounting_entries ADD CONSTRAINT accounting_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE suppliers ADD CONSTRAINT suppliers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE purchase_orders ADD CONSTRAINT purchase_orders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE chart_of_accounts ADD CONSTRAINT chart_of_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE cost_centers ADD CONSTRAINT cost_centers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE financial_categories ADD CONSTRAINT financial_categories_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE bank_accounts ADD CONSTRAINT bank_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id);
ALTER TABLE wizard_avaliacoes ADD CONSTRAINT wizard_avaliacoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE wizard_atendimentos ADD CONSTRAINT wizard_atendimentos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;
ALTER TABLE fichas_avaliacao ADD CONSTRAINT fichas_avaliacao_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES tenants(id) ON DELETE CASCADE;

-- ===== VALIDAÇÃO FINAL =====
\echo '✅ ETAPA 5: Validação final...'
SELECT 'TENANT MODELO FINAL:' as status, id, name, active FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001';

-- Contagem de registros migrados
SELECT 
  'REGISTROS MIGRADOS:' as status,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients,
  (SELECT COUNT(*) FROM accounts_receivable WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas_receber;

-- Verificação de limpeza (deve ser 0)
SELECT 
  'VERIFICAÇÃO UUID ANTIGO:' as status,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as profiles_antigos,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '11111111-1111-1111-1111-111111111111') as patients_antigos;

-- Confirmar transação
COMMIT;

\echo ''
\echo '🎉 MIGRAÇÃO UUID CONCLUÍDA COM SUCESSO!'
\echo '📋 Tenant Modelo: 00000000-0000-0000-0000-000000000001'
\echo '🗑️ Tenant teste removido: 22222222-2222-2222-2222-222222222222'
\echo '🎯 Próximo tenant será: 00000000-0000-0000-0000-000000000002'
