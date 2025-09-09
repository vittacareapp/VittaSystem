#!/bin/bash
# 💎 RESTAURAR TESOURO - 2025
# Restaura dados corretos do tenant modelo com segurança

set -e

BACKUP_FILE=${1:-"local_dados_only.sql"}

echo "💎 Restaurando tesouro do tenant modelo..."
echo "📁 Arquivo: $BACKUP_FILE"
echo "📅 Data: $(date)"

# Verificações
if [ ! -f "$BACKUP_FILE" ]; then
    echo "❌ Arquivo não encontrado: $BACKUP_FILE"
    exit 1
fi

if ! supabase status > /dev/null 2>&1; then
    echo "❌ Supabase local não está rodando"
    echo "💡 Execute: supabase start"
    exit 1
fi

# 1. Backup de segurança antes da restauração
SAFETY_BACKUP="backups/pre_restore_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$SAFETY_BACKUP"

echo "🔒 Backup de segurança..."
supabase db dump --local > "$SAFETY_BACKUP/antes_restauracao.sql" 2>/dev/null || echo "Banco vazio"

# 2. Verificar conteúdo do arquivo
echo "🔍 Verificando conteúdo do backup..."
DADOS_ENCONTRADOS=$(grep -c "@tenantdemo.local\|@demo.local" "$BACKUP_FILE" || echo "0")

if [ "$DADOS_ENCONTRADOS" -eq "0" ]; then
    echo "❌ Arquivo não contém dados do tenant modelo padrão"
    echo "🔍 Procurando por: @tenantdemo.local ou @demo.local"
    exit 1
fi

echo "✅ Encontrados $DADOS_ENCONTRADOS registros do tenant modelo"

# 3. Confirmar restauração
echo ""
echo "⚠️  RESTAURAR TESOURO DO TENANT MODELO?"
echo "📁 Arquivo: $BACKUP_FILE"
echo "📊 Registros encontrados: $DADOS_ENCONTRADOS"
echo "🔒 Backup de segurança: $SAFETY_BACKUP"
echo ""
read -p "Digite 'RESTAURAR' para confirmar: " confirm

if [ "$confirm" != "RESTAURAR" ]; then
    echo "❌ Restauração cancelada"
    exit 1
fi

# 4. Desabilitar RLS temporariamente para restauração
echo "🔓 Desabilitando RLS temporariamente..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
ALTER TABLE patients DISABLE ROW LEVEL SECURITY;
ALTER TABLE profiles DISABLE ROW LEVEL SECURITY;
ALTER TABLE tenants DISABLE ROW LEVEL SECURITY;
ALTER TABLE services DISABLE ROW LEVEL SECURITY;
ALTER TABLE appointments DISABLE ROW LEVEL SECURITY;
" 2>/dev/null || echo "RLS já desabilitado"

# 5. Restaurar dados
echo "💎 Restaurando dados do tesouro..."
psql postgresql://postgres:postgres@localhost:54322/postgres -f "$BACKUP_FILE"

# 6. Reabilitar RLS
echo "🔒 Reabilitando RLS..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
ALTER TABLE patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
"

# 7. Validar restauração
echo "✅ Validando restauração..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
SELECT 'TESOURO_RESTAURADO' as status,
  (SELECT COUNT(*) FROM patients WHERE email LIKE '%@tenantdemo.local%') as patients_demo,
  (SELECT COUNT(*) FROM profiles WHERE email LIKE '%@demo.local%') as profiles_demo,
  (SELECT COUNT(*) FROM services) as services,
  (SELECT COUNT(*) FROM tenants WHERE name LIKE '%Clinical Default%') as tenant_modelo;
" > "$SAFETY_BACKUP/validacao_restauracao.txt"

# 8. Verificar credenciais
echo "🔑 Verificando credenciais..."
psql postgresql://postgres:postgres@localhost:54322/postgres -c "
SELECT 'CREDENCIAIS' as tipo, email, role, first_name, last_name
FROM profiles 
WHERE email = 'admin@demo.local' OR email LIKE '%@demo.local%'
ORDER BY role;
" > "$SAFETY_BACKUP/credenciais_restauradas.txt"

# 9. Relatório de restauração
echo "📋 RELATÓRIO RESTAURAÇÃO TESOURO" > "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "==============================" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "**Data**: $(date)" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "**Arquivo usado**: $BACKUP_FILE" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "**Backup segurança**: $SAFETY_BACKUP" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "**Dados Restaurados**:" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
cat "$SAFETY_BACKUP/validacao_restauracao.txt" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo "**Credenciais Disponíveis**:" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
cat "$SAFETY_BACKUP/credenciais_restauradas.txt" >> "$SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"

echo ""
echo "💎 TESOURO RESTAURADO COM SUCESSO!"
echo "📁 Backup de segurança: $SAFETY_BACKUP"
echo "📋 Relatório: $SAFETY_BACKUP/RELATORIO_RESTAURACAO.md"
echo ""
echo "🎯 PRÓXIMOS PASSOS:"
echo "1. Testar login com credenciais restauradas"
echo "2. Validar funcionalidades principais"
echo "3. Continuar desenvolvimento com segurança"
