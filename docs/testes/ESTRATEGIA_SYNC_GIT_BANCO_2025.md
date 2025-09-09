# 🔄 ESTRATÉGIA DE SINCRONIZAÇÃO GIT + BANCO - 2025

**Data**: 06/01/2025  
**Contexto**: Resolver problema de sincronização entre desenvolvimento local e nuvem  
**Objetivo**: Processo seguro para encerramento de branches com sync completo

---

## 🚨 **PROBLEMA ATUAL IDENTIFICADO**

### **FALTA DE SINCRONIZAÇÃO**:
- ❌ **Banco local** ≠ **Banco nuvem** 
- ❌ **Sem processo** de sync ao final das branches
- ❌ **Perda de dados** quando há problemas locais
- ❌ **Inconsistências** entre ambientes

### **CONSEQUÊNCIAS**:
- 🔴 **Dados perdidos** quando ambiente local falha
- 🔴 **Retrabalho** para restaurar dados
- 🔴 **Inconsistências** entre desenvolvimento e produção
- 🔴 **Risco** de perder trabalho das sprints

---

## 🎯 **ESTRATÉGIA PROPOSTA - PROCESSO SEGURO 2025**

### **WORKFLOW COMPLETO POR BRANCH**:

## **1. 🚀 INÍCIO DA BRANCH**:
```bash
# 1.1 Backup completo antes de iniciar
BRANCH_NAME="feature/nova-funcionalidade"
BACKUP_DIR="backups/pre_${BRANCH_NAME/\//_}_$(date +%Y%m%d_%H%M%S)"

mkdir -p "$BACKUP_DIR"

# 1.2 Backup banco local
supabase db dump --local > "$BACKUP_DIR/banco_local_inicial.sql"

# 1.3 Backup banco nuvem
supabase db dump --linked > "$BACKUP_DIR/banco_nuvem_inicial.sql"

# 1.4 Backup fontes
cp -r src/ "$BACKUP_DIR/"
cp -r supabase/ "$BACKUP_DIR/"

# 1.5 Criar branch
git checkout -b "$BRANCH_NAME"

echo "✅ Branch iniciada com backup completo: $BACKUP_DIR"
```

## **2. 🔄 DURANTE O DESENVOLVIMENTO**:
```bash
# 2.1 Backup incremental diário (automático)
./scripts/daily_backup.sh

# 2.2 Sync periódico (opcional - apenas schema)
./scripts/sync_schema_to_cloud.sh --dry-run
```

## **3. 🏁 ENCERRAMENTO DA BRANCH**:
```bash
# 3.1 Backup final completo
FINAL_BACKUP="backups/final_${BRANCH_NAME/\//_}_$(date +%Y%m%d_%H%M%S)"
mkdir -p "$FINAL_BACKUP"

# 3.2 Backup banco local final
supabase db dump --local > "$FINAL_BACKUP/banco_local_final.sql"

# 3.3 Backup fontes finais
cp -r src/ "$FINAL_BACKUP/"
cp -r supabase/ "$FINAL_BACKUP/"

# 3.4 Commit Git
git add -A
git commit -m "✅ Finalizar $BRANCH_NAME - backup preservado"
git push origin "$BRANCH_NAME"

# 3.5 SYNC SEGURO COM NUVEM
./scripts/safe_sync_to_cloud.sh --branch "$BRANCH_NAME"

echo "✅ Branch encerrada e sincronizada: $FINAL_BACKUP"
```

---

## 🔧 **SCRIPTS DE AUTOMAÇÃO PROPOSTOS**

### **1. `scripts/daily_backup.sh`**:
```bash
#!/bin/bash
# Backup diário automático

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="backups/daily_$DATE"

mkdir -p "$BACKUP_DIR"

# Backup banco local
supabase db dump --local > "$BACKUP_DIR/local.sql"

# Backup incremental Git
git log --oneline -10 > "$BACKUP_DIR/git_commits.log"

echo "✅ Backup diário: $BACKUP_DIR"
```

### **2. `scripts/safe_sync_to_cloud.sh`**:
```bash
#!/bin/bash
# Sync seguro para nuvem

BRANCH_NAME=$1
DRY_RUN=${2:-"--execute"}

echo "🔄 Iniciando sync seguro para nuvem..."

# 1. Backup nuvem atual
supabase db dump --linked > "backups/pre_sync_cloud_$(date +%Y%m%d_%H%M%S).sql"

# 2. Comparar schemas
echo "📊 Comparando schemas..."
supabase db diff --linked

# 3. Se dry-run, parar aqui
if [ "$DRY_RUN" = "--dry-run" ]; then
    echo "🔍 DRY RUN - Não aplicando mudanças"
    exit 0
fi

# 4. Confirmar com usuário
echo "⚠️  ATENÇÃO: Sync irá alterar banco da nuvem!"
read -p "Continuar? (y/N): " confirm

if [ "$confirm" != "y" ]; then
    echo "❌ Sync cancelado pelo usuário"
    exit 1
fi

# 5. Aplicar migrações
echo "🚀 Aplicando migrações na nuvem..."
supabase db push --linked

# 6. Sync dados (se necessário)
if [ -f "data_to_sync.sql" ]; then
    echo "📊 Sincronizando dados..."
    supabase db push --linked --include-data
fi

echo "✅ Sync com nuvem concluído!"
```

### **3. `scripts/compare_environments.sh`**:
```bash
#!/bin/bash
# Comparar local vs nuvem

echo "🔍 Comparando ambientes..."

# Schema
echo "📊 Diferenças de schema:"
supabase db diff --linked

# Dados críticos
echo "📊 Contagem de dados:"
echo "LOCAL:"
psql "$LOCAL_DB_URL" -c "
SELECT 
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles) as profiles,
  (SELECT COUNT(*) FROM services) as services;
"

echo "NUVEM:"
supabase db query --linked "
SELECT 
  (SELECT COUNT(*) FROM patients) as patients,
  (SELECT COUNT(*) FROM profiles) as profiles,
  (SELECT COUNT(*) FROM services) as services;
"
```

---

## 📋 **PROCESSO RECOMENDADO - WORKFLOW 2025**

### **CICLO COMPLETO DE DESENVOLVIMENTO**:

```mermaid
graph TD
    A["🚀 Início Branch"] --> B["📦 Backup Completo"]
    B --> C["💻 Desenvolvimento Local"]
    C --> D["📊 Backup Incremental"]
    D --> E["🧪 Testes Locais"]
    E --> F["📝 Commit Git"]
    F --> G["🔍 Compare Environments"]
    G --> H["⚠️ Confirmar Sync"]
    H --> I["☁️ Sync Nuvem"]
    I --> J["✅ Validar Nuvem"]
    J --> K["🏁 Branch Finalizada"]
```

### **CHECKPOINTS OBRIGATÓRIOS**:

1. **✅ ANTES**: Backup completo (local + nuvem + fontes)
2. **✅ DURANTE**: Backups incrementais diários
3. **✅ DEPOIS**: Sync validado com confirmação
4. **✅ SEMPRE**: Preservar dados do tenant modelo

---

## 🛡️ **MEDIDAS DE SEGURANÇA**

### **REGRAS INVIOLÁVEIS**:
1. **🚫 JAMAIS DB RESET** sem backup prévio
2. **✅ SEMPRE backup** antes de qualquer alteração
3. **✅ CONFIRMAR** com usuário antes de sync
4. **✅ PRESERVAR** dados LGPD do tenant modelo
5. **✅ VALIDAR** após cada sync

### **AUTOMAÇÃO PROPOSTA**:
```bash
# Comando único para encerrar branch
./scripts/finalize_branch.sh "feature/minha-branch"

# O que faz:
# 1. Backup completo
# 2. Commit + push Git  
# 3. Compare environments
# 4. Sync seguro (com confirmação)
# 5. Validação final
# 6. Relatório de conclusão
```

---

## 🎯 **IMPLEMENTAÇÃO IMEDIATA**

### **PARA RESOLVER SITUAÇÃO ATUAL**:

1. **Restaurar dados corretos** do `temp_dump.sql`
2. **Criar scripts** de automação propostos
3. **Testar processo** de sync seguro
4. **Documentar** workflow para futuras branches

### **BENEFÍCIOS**:
- ✅ **Zero perda** de dados
- ✅ **Sync automático** e seguro
- ✅ **Rastreabilidade** completa
- ✅ **Processo padronizado** para toda equipe

---

**🚀 POSSO IMPLEMENTAR ESSES SCRIPTS DE AUTOMAÇÃO AGORA?** 

Isso resolveria definitivamente o problema de sincronização e evitaria futuras perdas de dados como a que ocorreu hoje.
