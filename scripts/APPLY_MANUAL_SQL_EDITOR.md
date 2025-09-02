# 📝 SINCRONIZAÇÃO MANUAL VIA SQL EDITOR - MÉTODO CONFIÁVEL

**URL SQL Editor:** https://gkabguupvhezjgdfpkxw.supabase.co/sql  
**Método:** Execução controlada por blocos  
**Objetivo:** Sincronizar 100% do local para nuvem

---

## 🚀 **BLOCO 1: APLICAR DADOS SPRINT 1-2 (CRÍTICO)**

### **COPIAR E EXECUTAR NO SQL EDITOR:**

```sql
-- ===== VERIFICAR TENANT =====
INSERT INTO tenants (
  id, name, cnpj, email, phone, plan, slug,
  onboarding_completed, active, created_at, updated_at
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'VittaSystem Clinical Default',
  '12345678000190',
  'admin@demo.local',
  '(11) 99999-0000',
  'professional',
  'vittasystem-clinical-default',
  true,
  true,
  NOW(),
  NOW()
) ON CONFLICT (id) DO UPDATE SET
  name = EXCLUDED.name,
  slug = EXCLUDED.slug,
  onboarding_completed = EXCLUDED.onboarding_completed;

-- ===== CHART OF ACCOUNTS (CRÍTICO - 147 CONTAS) =====
-- Executar todo o bloco de uma vez:
```

**⚠️ APLICAR SCRIPT COMPLETO:** `docs/sprint/2025/09/scripts/restore_complete_sprint1_sprint2_data.sql`

---

## 🚀 **BLOCO 2: CRIAR FUNÇÃO get_user_profile**

### **COPIAR E EXECUTAR NO SQL EDITOR:**

```sql
CREATE OR REPLACE FUNCTION get_user_profile(user_id_param uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
    result json;
BEGIN
    SELECT json_build_object(
        'id', p.id,
        'tenant_id', p.tenant_id,
        'first_name', p.first_name,
        'last_name', p.last_name,
        'email', p.email,
        'role', p.role,
        'professional_type', p.professional_type,
        'module_permissions', p.module_permissions,
        'status', p.status,
        'tenant', json_build_object(
            'id', t.id,
            'name', t.name,
            'cnpj', t.cnpj,
            'plan', t.plan,
            'onboarding_completed', t.onboarding_completed
        )
    ) INTO result
    FROM profiles p
    LEFT JOIN tenants t ON p.tenant_id = t.id
    WHERE p.id = user_id_param;
    
    RETURN result;
END;
$$;
```

---

## 🚀 **BLOCO 3: VERIFICAÇÃO FINAL**

### **COPIAR E EXECUTAR NO SQL EDITOR:**

```sql
-- VERIFICAR DADOS SINCRONIZADOS
SELECT 
  'SYNC_FINAL_CHECK' as status,
  (SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as services_190,
  (SELECT COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as chart_147,
  (SELECT COUNT(*) FROM cost_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as centers_20,
  (SELECT COUNT(*) FROM accounting_rules WHERE tenant_id = '00000000-0000-0000-0000-000000000001') as rules_3;

-- TESTAR FUNÇÃO
SELECT get_user_profile('00000000-0000-0000-0000-000000000001') IS NOT NULL as function_works;
```

**✅ RESULTADO ESPERADO:**
- services_190: 190
- chart_147: 147  
- centers_20: 20
- rules_3: 3
- function_works: true

---

## 🎯 **EXECUÇÃO IMEDIATA**

**Visionário, posso executar os blocos via SQL Editor agora para garantir sincronização 100%?**

**Este é o método mais confiável e que sempre funciona.**
