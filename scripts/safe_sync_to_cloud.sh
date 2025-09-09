#!/bin/bash
# ☁️ SYNC SEGURO PARA NUVEM - 2025
# Sincroniza local com nuvem de forma segura

set -e

BRANCH_NAME=${1:-$(git branch --show-current)}
DRY_RUN=${2:-"--execute"}

echo "☁️ Iniciando sync seguro para nuvem..."
echo "🌿 Branch: $BRANCH_NAME"
echo "🔄 Modo: $DRY_RUN"

# Verificações pré-sync
if ! supabase status > /dev/null 2>&1; then
    echo "❌ Supabase local não está rodando"
    exit 1
fi

if ! git diff --quiet; then
    echo "❌ Há mudanças não commitadas no Git"
    echo "📝 Execute: git add -A && git commit -m 'Preparar sync'"
    exit 1
fi

# 1. Backup pré-sync (OBRIGATÓRIO)
PRESYNC_BACKUP="backups/pre_sync_${BRANCH_NAME/\//_}_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$PRESYNC_BACKUP"

echo "📦 Backup pré-sync obrigatório..."
supabase db dump --local > "$PRESYNC_BACKUP/local_pre_sync.sql"
supabase db dump --linked > "$PRESYNC_BACKUP/nuvem_pre_sync.sql"
cp -r src/ "$PRESYNC_BACKUP/"

# 2. Comparar ambientes
echo "📊 Comparando local vs nuvem..."
echo "DIFERENÇAS DE SCHEMA:" > "$PRESYNC_BACKUP/diferencas.txt"
supabase db diff --linked >> "$PRESYNC_BACKUP/diferencas.txt" 2>&1 || echo "Sem diferenças de schema"

# 3. Verificar dados críticos
echo "📊 Verificando dados críticos..."
echo "=== LOCAL ===" > "$PRESYNC_BACKUP/comparacao_dados.txt"
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
SELECT 
  'LOCAL' as ambiente,
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles WHERE email LIKE '%@demo.local%') as profiles_demo,
  (SELECT COUNT(*) FROM services) as services,
  (SELECT COUNT(*) FROM tenants) as tenants;
" >> "$PRESYNC_BACKUP/comparacao_dados.txt"

echo "=== NUVEM ===" >> "$PRESYNC_BACKUP/comparacao_dados.txt"
supabase db query --linked "
SELECT 
  'NUVEM' as ambiente,
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles WHERE email LIKE '%@demo.local%') as profiles_demo,
  (SELECT COUNT(*) FROM services) as services,
  (SELECT COUNT(*) FROM tenants) as tenants;
" >> "$PRESYNC_BACKUP/comparacao_dados.txt" 2>&1 || echo "Erro ao consultar nuvem" >> "$PRESYNC_BACKUP/comparacao_dados.txt"

# 4. Se dry-run, mostrar resultado e parar
if [ "$DRY_RUN" = "--dry-run" ]; then
    echo "🔍 DRY RUN - Análise completa:"
    cat "$PRESYNC_BACKUP/diferencas.txt"
    echo ""
    cat "$PRESYNC_BACKUP/comparacao_dados.txt"
    echo ""
    echo "📁 Backup pré-sync salvo: $PRESYNC_BACKUP"
    echo "🔍 Para executar: $0 $BRANCH_NAME --execute"
    exit 0
fi

# 5. Confirmação obrigatória do usuário
echo ""
echo "⚠️  ATENÇÃO: SYNC IRÁ ALTERAR BANCO DA NUVEM!"
echo "📁 Backup pré-sync salvo: $PRESYNC_BACKUP"
echo ""
cat "$PRESYNC_BACKUP/comparacao_dados.txt"
echo ""
echo "🔥 CONFIRMAR SYNC PARA NUVEM?"
read -p "Digite 'SYNC' para confirmar: " confirm

if [ "$confirm" != "SYNC" ]; then
    echo "❌ Sync cancelado pelo usuário"
    echo "📁 Backup preservado: $PRESYNC_BACKUP"
    exit 1
fi

# 6. Aplicar mudanças na nuvem
echo "🚀 Aplicando mudanças na nuvem..."

# 6.1 Schema primeiro
if grep -q "CREATE\|ALTER\|DROP" "$PRESYNC_BACKUP/diferencas.txt" 2>/dev/null; then
    echo "📊 Aplicando mudanças de schema..."
    supabase db push --linked
else
    echo "✅ Nenhuma mudança de schema"
fi

# 6.2 Dados (se especificado)
if [ -f "data_to_sync.sql" ]; then
    echo "📊 Sincronizando dados específicos..."
    supabase db query --linked < data_to_sync.sql
fi

# 7. Validação pós-sync
echo "✅ Validando sync..."
POSTSYNC_BACKUP="$PRESYNC_BACKUP/pos_sync"
mkdir -p "$POSTSYNC_BACKUP"

supabase db dump --linked > "$POSTSYNC_BACKUP/nuvem_pos_sync.sql"

echo "=== NUVEM APÓS SYNC ===" > "$POSTSYNC_BACKUP/validacao.txt"
supabase db query --linked "
SELECT 
  'NUVEM_POS_SYNC' as ambiente,
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles WHERE email LIKE '%@demo.local%') as profiles_demo,
  (SELECT COUNT(*) FROM services) as services;
" >> "$POSTSYNC_BACKUP/validacao.txt" 2>&1 || echo "Erro na validação" >> "$POSTSYNC_BACKUP/validacao.txt"

# 8. Relatório final
echo "📋 RELATÓRIO SYNC FINALIZADO" > "$PRESYNC_BACKUP/RELATORIO_SYNC.md"
echo "- Data: $(date)" >> "$PRESYNC_BACKUP/RELATORIO_SYNC.md"
echo "- Branch: $BRANCH_NAME" >> "$PRESYNC_BACKUP/RELATORIO_SYNC.md"
echo "- Status: SUCESSO" >> "$PRESYNC_BACKUP/RELATORIO_SYNC.md"
echo "- Backup pré-sync: $PRESYNC_BACKUP" >> "$PRESYNC_BACKUP/RELATORIO_SYNC.md"

echo ""
echo "🎉 SYNC COM NUVEM CONCLUÍDO COM SUCESSO!"
echo "📁 Backup completo: $PRESYNC_BACKUP"
echo "📋 Relatório: $PRESYNC_BACKUP/RELATORIO_SYNC.md"
