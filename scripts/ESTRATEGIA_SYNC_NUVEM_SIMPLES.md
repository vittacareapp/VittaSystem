# ☁️ ESTRATÉGIA SYNC NUVEM - SIMPLES E SEGURA

## 🎯 OBJETIVO:
**Replicar EXATAMENTE o tesouro local na nuvem VittaSystemMVP**

---

## 📋 ESTRATÉGIA RECOMENDADA:

### **OPÇÃO 1: VIA SUPABASE DASHBOARD (RECOMENDADA)**

#### **1. ACESSAR DASHBOARD NUVEM**:
```
https://supabase.com/dashboard/project/mjaiopecnfuipkozhdww
```

#### **2. FAZER BACKUP DA NUVEM**:
- Ir em **Database** → **Backups**
- Criar backup manual antes de alterar

#### **3. APLICAR SCHEMA**:
- Ir em **SQL Editor**
- Colar conteúdo de: `backups/TESOURO_COMPLETO_20250906_130654/tesouro_supabase_completo.sql`
- Executar

#### **4. APLICAR DADOS**:
- No **SQL Editor**
- Colar conteúdo de: `backups/TESOURO_COMPLETO_20250906_130654/dados_docker_completos.sql`
- Executar com `SET session_replication_role = replica;` no início

#### **5. VERIFICAR RESULTADO**:
```sql
SELECT 
  (SELECT COUNT(*) FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001') as tenants,
  (SELECT COUNT(*) FROM profiles WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as profiles,
  (SELECT COUNT(*) FROM patients WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as patients,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001' OR tenant_id IS NULL) as services;
```

---

### **OPÇÃO 2: VIA CLI (AUTOMÁTICA)**

#### **1. COMANDO ÚNICO**:
```bash
./scripts/sync_tesouro_para_nuvem.sh
```

#### **2. PROCESSO AUTOMÁTICO**:
- Backup nuvem atual
- Reset nuvem
- Aplicar schema local
- Aplicar dados local
- Verificar integridade

---

## 📊 RESULTADO ESPERADO:

### **NUVEM TERÁ EXATAMENTE**:
```yaml
Tenants: 1 (VittaSystem Clinical Default)
Profiles: 7 (admin@demo.local + profissionais)
Patients: 30 (dados demo LGPD)
Services: 213 (TUSS completos)
Chart_of_accounts: 87 (plano contas)
Cost_centers: 10 (centros resultado)
Suppliers: 2 (fornecedores demo)
Contract_templates: 2 (modelos contrato)
```

### **FUNCIONALIDADES NUVEM**:
- ✅ **Login**: admin@demo.local / demo123
- ✅ **Multi-tenant**: Isolamento por tenant_id
- ✅ **RLS**: Policies funcionando
- ✅ **Auth**: Sistema completo
- ✅ **Dados LGPD**: Conformes

---

## 🔒 SEGURANÇA:

### **BACKUPS GARANTIDOS**:
- **Local**: `backups/TESOURO_COMPLETO_20250906_130654/`
- **Nuvem pré-sync**: Criado automaticamente
- **Recovery**: Scripts de restauração

### **ROLLBACK**:
```bash
# Se algo der errado na nuvem:
supabase db reset --linked
# Depois aplicar backup da nuvem original
```

---

## 🎯 RECOMENDAÇÃO:

### **MAIS SEGURO**: OPÇÃO 1 (Dashboard manual)
- **Controle total** do processo
- **Visualização** em tempo real
- **Menos riscos** de erro CLI

### **MAIS RÁPIDO**: OPÇÃO 2 (CLI automático)
- **Processo automatizado**
- **Backups automáticos**
- **Verificação automática**

---

**🏆 ESCOLHA A OPÇÃO E REPLIQUE SEU TESOURO NA NUVEM COM SEGURANÇA TOTAL!**

