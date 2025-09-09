#!/bin/bash
# 📦 BACKUP DIÁRIO AUTOMÁTICO - 2025
# Preserva dados do tesouro diariamente

set -e

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="backups/daily_$DATE"

echo "📦 Iniciando backup diário: $DATE"

# Criar diretório
mkdir -p "$BACKUP_DIR"

# Verificar se Supabase está rodando
if ! supabase status > /dev/null 2>&1; then
    echo "❌ Supabase local não está rodando"
    exit 1
fi

# 1. Backup banco local completo (schema + dados)
echo "🔄 Backup banco local..."
supabase db dump --local > "$BACKUP_DIR/banco_local_completo.sql"

# 2. Backup apenas dados
echo "🔄 Backup dados apenas..."
supabase db dump --local --data-only > "$BACKUP_DIR/dados_local_only.sql"

# 3. Backup fontes críticos
echo "🔄 Backup fontes..."
cp -r src/ "$BACKUP_DIR/"
cp -r supabase/migrations/ "$BACKUP_DIR/"
cp package.json "$BACKUP_DIR/"

# 4. Git log recente
echo "🔄 Backup Git log..."
git log --oneline -20 > "$BACKUP_DIR/git_commits_recent.log"
git status > "$BACKUP_DIR/git_status.log"

# 5. Verificar dados críticos
echo "🔄 Verificando dados críticos..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
SELECT 
  'DADOS_CRITICOS' as tipo,
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles WHERE role IN ('professional', 'dentist')) as profiles,
  (SELECT COUNT(*) FROM services) as services,
  (SELECT COUNT(*) FROM appointments) as appointments;
" > "$BACKUP_DIR/dados_criticos_count.txt"

# 6. Backup tenant modelo específico
echo "🔄 Backup tenant modelo..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
SELECT first_name, last_name, email, role 
FROM profiles 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
  AND email LIKE '%@demo.local%';
" > "$BACKUP_DIR/tenant_modelo_profiles.txt"

# 7. Resumo do backup
echo "📊 RESUMO BACKUP DIÁRIO - $DATE" > "$BACKUP_DIR/RESUMO.md"
echo "- Data: $(date)" >> "$BACKUP_DIR/RESUMO.md"
echo "- Branch: $(git branch --show-current)" >> "$BACKUP_DIR/RESUMO.md"
echo "- Último commit: $(git log -1 --oneline)" >> "$BACKUP_DIR/RESUMO.md"
echo "- Arquivos salvos:" >> "$BACKUP_DIR/RESUMO.md"
ls -la "$BACKUP_DIR/" >> "$BACKUP_DIR/RESUMO.md"

echo "✅ Backup diário concluído: $BACKUP_DIR"
echo "📁 Arquivos preservados: $(ls "$BACKUP_DIR/" | wc -l)"

# 8. Limpeza de backups antigos (manter últimos 7 dias)
find backups/ -name "daily_*" -type d -mtime +7 -exec rm -rf {} \; 2>/dev/null || true

echo "🧹 Limpeza de backups antigos concluída"
echo "🎯 BACKUP DIÁRIO FINALIZADO COM SUCESSO!"
