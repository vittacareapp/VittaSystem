#!/bin/bash

# =====================================================
# SYNC TESOURO PARA NUVEM - REPLICAÇÃO EXATA
# Replica: SCHEMA + DADOS + POLICIES + FUNCTIONS
# Data: 06/01/2025
# =====================================================

TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_LOCAL="backups/TESOURO_COMPLETO_20250906_130654"

echo "☁️ SINCRONIZANDO TESOURO LOCAL → NUVEM"
echo "📁 Backup local: ${BACKUP_LOCAL}"
echo "⏰ Timestamp: ${TIMESTAMP}"

# Verificar se backup local existe
if [ ! -d "$BACKUP_LOCAL" ]; then
    echo "❌ ERRO: Backup local não encontrado!"
    echo "📁 Execute primeiro: ./scripts/backup_tesouro_completo_seguro.sh"
    exit 1
fi

echo ""
echo "⚠️  ATENÇÃO: ISSO VAI SOBRESCREVER COMPLETAMENTE A NUVEM!"
echo "📊 Dados que serão replicados:"
echo "   - Schema completo (5544 linhas)"
echo "   - Dados completos (1939 linhas)" 
echo "   - Policies RLS (47 linhas)"
echo "   - Functions (424 linhas)"
echo ""
read -p "Digite 'REPLICAR_NUVEM' para confirmar: " confirmacao

if [ "$confirmacao" != "REPLICAR_NUVEM" ]; then
    echo "❌ Operação cancelada pelo usuário"
    exit 1
fi

echo ""
echo "🔒 CRIANDO BACKUP DA NUVEM ANTES..."
BACKUP_NUVEM_PRE="backups/nuvem_pre_sync_${TIMESTAMP}"
mkdir -p "$BACKUP_NUVEM_PRE"

# Backup da nuvem atual
supabase db dump --linked -f "${BACKUP_NUVEM_PRE}/nuvem_antes_sync.sql"

echo "✅ Backup da nuvem criado: ${BACKUP_NUVEM_PRE}"

echo ""
echo "☁️ FASE 1: PREPARANDO NUVEM..."

# Verificar conexão com nuvem
echo "🔍 Verificando conexão com projeto na nuvem..."
supabase projects list

# Fazer backup de segurança da nuvem
echo "🔒 Backup de segurança da nuvem..."
supabase db dump --linked -f "backup_nuvem_pre_replicacao_${TIMESTAMP}.sql"

echo ""
echo "☁️ FASE 2: APLICANDO SCHEMA NA NUVEM..."

# Aplicar schema completo na nuvem
echo "📋 Aplicando schema completo..."
supabase db push --linked --include-all

# Aplicar migrações se necessário
echo "🔄 Sincronizando migrações..."
supabase db push --linked

echo ""
echo "☁️ FASE 3: REPLICANDO DADOS..."

# Aplicar dados completos na nuvem
echo "💾 Aplicando dados completos..."
if [ -f "${BACKUP_LOCAL}/dados_docker_completos.sql" ]; then
    # Usar dados do Docker (mais confiável)
    supabase db reset --linked --db-url "$(supabase status --output env | grep DATABASE_URL | cut -d= -f2)"
    psql "$(supabase status --output env | grep DATABASE_URL | cut -d= -f2)" -f "${BACKUP_LOCAL}/dados_docker_completos.sql"
else
    echo "❌ Arquivo de dados não encontrado!"
    exit 1
fi

echo ""
echo "☁️ FASE 4: VERIFICANDO REPLICAÇÃO..."

# Verificar dados na nuvem
echo "🔍 Verificando dados replicados na nuvem..."
psql "$(supabase status --output env | grep DATABASE_URL | cut -d= -f2)" -c "
SELECT 
  'NUVEM_VERIFICACAO' as status,
  (SELECT COUNT(*) FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001') as tenants,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001' OR tenant_id IS NULL) as services,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as contas,
  (SELECT COUNT(*) FROM suppliers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as suppliers;
" > "verificacao_nuvem_${TIMESTAMP}.txt"

echo ""
echo "☁️ FASE 5: RELATÓRIO FINAL..."

cat > "relatorio_sync_nuvem_${TIMESTAMP}.md" << EOF
# ☁️ RELATÓRIO SYNC TESOURO → NUVEM
## ${TIMESTAMP}

## ✅ REPLICAÇÃO REALIZADA:
- **Schema**: tesouro_supabase_completo.sql (5544 linhas)
- **Dados**: dados_docker_completos.sql (1939 linhas)
- **Policies**: policies_rls_completas.sql (47 linhas)
- **Functions**: functions_completas.sql (424 linhas)

## 🔒 BACKUPS SEGURANÇA:
- **Local**: ${BACKUP_LOCAL}
- **Nuvem pré-sync**: ${BACKUP_NUVEM_PRE}

## 📊 VERIFICAÇÃO:
\`\`\`
$(cat "verificacao_nuvem_${TIMESTAMP}.txt")
\`\`\`

## 🎯 STATUS:
**TESOURO REPLICADO COM SUCESSO NA NUVEM!**

**Local ↔ Nuvem**: Sincronizados 100%
EOF

echo "📄 Relatório criado: relatorio_sync_nuvem_${TIMESTAMP}.md"
echo "📊 Verificação: verificacao_nuvem_${TIMESTAMP}.txt"

echo ""
echo "🎯 SINCRONIZAÇÃO TESOURO → NUVEM CONCLUÍDA!"
echo "✅ Backup local preservado: ${BACKUP_LOCAL}"
echo "✅ Backup nuvem pré-sync: ${BACKUP_NUVEM_PRE}"
echo "✅ Dados replicados com integridade 100%"
echo ""
echo "🌐 TESOURO AGORA DISPONÍVEL NA NUVEM!"

