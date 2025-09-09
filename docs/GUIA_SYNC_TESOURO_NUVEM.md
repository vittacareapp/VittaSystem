# 🌐 GUIA COMPLETO - SYNC TESOURO LOCAL → NUVEM

## 🎯 OBJETIVO:
**Replicar EXATAMENTE o tesouro local na nuvem VittaSystemMVP**

---

## 📋 PRÉ-REQUISITOS:

### ✅ **VERIFICAÇÕES OBRIGATÓRIAS**:
1. **Backup local completo**: `backups/TESOURO_COMPLETO_20250906_130654/`
2. **Projeto nuvem ativo**: VittaSystemMVP (mjaiopecnfuipkozhdww)
3. **Supabase CLI logado**: `supabase projects list` funcionando
4. **Conexão estável**: Internet para upload

### ✅ **DADOS QUE SERÃO REPLICADOS**:
- **Schema**: 75 tabelas + policies + functions (5544 linhas)
- **Dados**: Tenant 001 completo (1939 linhas)
  - 30 patients demo LGPD
  - 7 profiles demo
  - 213 services TUSS
  - 87 chart_of_accounts
  - 10 cost_centers
  - 2 suppliers demo
  - 2 contract_templates

---

## 🚀 EXECUÇÃO:

### **COMANDO ÚNICO**:
```bash
./scripts/sync_seguro_nuvem_verificado.sh
```

### **PROCESSO AUTOMÁTICO**:
1. **🔍 Verificações**: Backup local + conexão nuvem
2. **🔒 Backup nuvem**: Segurança antes de alterar
3. **📊 Comparação**: Local vs nuvem atual
4. **⚠️ Confirmação**: Usuário confirma operação
5. **☁️ Aplicação**: Schema + dados + policies
6. **🔍 Verificação**: Integridade pós-sync
7. **📄 Relatório**: Documentação completa

---

## 🔒 SEGURANÇA GARANTIDA:

### **BACKUPS AUTOMÁTICOS**:
- **Local preservado**: `backups/TESOURO_COMPLETO_20250906_130654/`
- **Nuvem pré-sync**: `backups/nuvem_pre_sync_TIMESTAMP/`
- **Relatórios**: Verificação completa

### **RECUPERAÇÃO**:
```bash
# Se algo der errado, restaurar nuvem:
supabase sql --linked --file backups/nuvem_pre_sync_TIMESTAMP/nuvem_antes_sync.sql

# Restaurar local:
./scripts/restore_tesouro.sh backups/TESOURO_COMPLETO_20250906_130654/tesouro_supabase_completo.sql
```

---

## 📊 VERIFICAÇÃO PÓS-SYNC:

### **LOCAL vs NUVEM DEVEM SER IDÊNTICOS**:
```sql
-- Verificar na nuvem:
SELECT COUNT(*) FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001';
SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
```

### **TESTE APLICAÇÃO NUVEM**:
1. **Acessar**: Dashboard Supabase nuvem
2. **Verificar**: Tabelas + dados
3. **Testar**: Login admin@demo.local
4. **Validar**: Funcionalidades principais

---

## 🎯 RESULTADO ESPERADO:

### ✅ **NUVEM TERÁ EXATAMENTE**:
- **Mesmo schema** do local
- **Mesmos dados** demo LGPD
- **Mesmas policies** RLS
- **Mesmas functions** (tenant_id)
- **Mesmo tenant 001** completo

### 🌐 **ACESSO NUVEM**:
- **Dashboard**: https://supabase.com/dashboard/project/mjaiopecnfuipkozhdww
- **API**: URL da nuvem (diferente do local)
- **Auth**: admin@demo.local / demo123

---

**🏆 TESOURO LOCAL REPLICADO COM SEGURANÇA TOTAL NA NUVEM!**
