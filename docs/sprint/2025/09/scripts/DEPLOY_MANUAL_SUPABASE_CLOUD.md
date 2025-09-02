# 🚀 DEPLOY MANUAL PARA SUPABASE CLOUD

**📅 Data**: 31 de Janeiro de 2025  
**🎯 Objetivo**: Replicar Sprints 1 e 2 completas para nuvem  
**👨‍💻 Executado por**: HelixDev v2.0  

---

## 🔗 **PROJETO SUPABASE CLOUD**

### **Novo Projeto Criado:**
- **Nome**: VittaSystemMVP
- **Project ID**: `mjaiopecnfuipkozhdww`
- **URL**: https://supabase.com/dashboard/project/mjaiopecnfuipkozhdww
- **Região**: São Paulo (sa-east-1)
- **Database Password**: VittaSystem2025

### **Projeto Existente (alternativo):**
- **Project ID**: `gkabguupvhezjgdfpkxw` 
- **URL**: https://supabase.com/dashboard/project/gkabguupvhezjgdfpkxw
- **Database Password**: `6&c2GsXL8%rCMWU`

---

## 📋 **INSTRUÇÕES DE DEPLOY MANUAL**

### **PASSO 1: Acessar SQL Editor**
1. Ir para: https://supabase.com/dashboard/project/mjaiopecnfuipkozhdww/sql
2. Ou: https://supabase.com/dashboard/project/gkabguupvhezjgdfpkxw/sql

### **PASSO 2: Executar Migrações em Ordem**
Copiar e executar os arquivos na ordem:

```sql
-- 1. Executar: supabase/migrations/20250101000000_bootstrap_updated_at_function.sql
-- 2. Executar: supabase/migrations/20250804120621_late_sea.sql  
-- 3. Executar: supabase/migrations/20250808000001_complete_missing_tables.sql
-- 4. Executar: supabase/migrations/20250808000002_insert_default_data.sql
-- 5. Executar: supabase/migrations/20250808000003_complete_test_data.sql
-- 6. Executar: supabase/migrations/20250915_sprint1_asaas_kanban.sql
-- 7. Executar: supabase/migrations/20250930_sprint2_complete_nfse_system.sql
-- 8. Executar: scripts/restore_complete_sprint1_sprint2_data.sql
```

### **PASSO 3: Verificar Dados**
Após executar todas as migrações, verificar:

```sql
-- Verificar tenant modelo
SELECT id, name, onboarding_completed FROM tenants 
WHERE id = '00000000-0000-0000-0000-000000000001';

-- Verificar serviços (deve ser 190+)
SELECT COUNT(*) as services_count FROM services 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- Verificar chart of accounts (deve ser 147+)
SELECT COUNT(*) as chart_count FROM chart_of_accounts 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

-- Verificar autorizadores NFS-e (deve ser 4)
SELECT autorizador_name, municipios_count FROM nfse_autorizador_configurations 
ORDER BY municipios_count DESC;

-- Verificar configuração NFS-e
SELECT cnpj, use_mei_federal, use_abrasf_municipal FROM nfse_configurations 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
```

---

## 🔧 **CONFIGURAÇÕES FRONTEND**

### **Environment Variables (.env.production):**
```env
VITE_SUPABASE_URL=https://mjaiopecnfuipkozhdww.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1qYWlvcGVjbmZ1aXBrb3poZHd3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3MjUxMjQ2NzEsImV4cCI6MjA0MDcwMDY3MX0.vH6rUGKOG7V9aCWCyxGZM3_3XQN6nM8JfGDy8vQVhQU
VITE_DEFAULT_TENANT_ID=00000000-0000-0000-0000-000000000001
```

---

## ✅ **RESULTADO ESPERADO**

Após o deploy manual, o sistema na nuvem deve ter:

### **📊 Dados Confirmados:**
- ✅ **Tenant**: 00000000-0000-0000-0000-000000000001
- ✅ **190 serviços**: Multiespecialidades TUSS/CBHPM
- ✅ **147 chart of accounts**: Plano contas brasileiro
- ✅ **10 cost centers**: Centros de custo
- ✅ **4 autorizadores ABRASF**: Ginfes, Betha, ISS.net, WebISS
- ✅ **Sistema NFS-e híbrido**: MEI Federal + ABRASF
- ✅ **Cobertura**: 5.568 municípios (100% Brasil)

### **🔐 Credenciais de Acesso:**
- **URL**: https://mjaiopecnfuipkozhdww.supabase.co
- **Email**: admin@demo.local
- **Senha**: admin123
- **Tenant**: VittaSystem Clinical Default

---

**Status**: 📋 **INSTRUÇÕES PRONTAS PARA DEPLOY MANUAL**

**HelixDev v2.0** - **"Schema completo documentado para replicação na nuvem"** 🚀⚡💎
