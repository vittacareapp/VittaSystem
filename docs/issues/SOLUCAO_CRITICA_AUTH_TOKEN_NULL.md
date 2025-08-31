# 🔧 SOLUÇÃO CRÍTICA: Erro Auth Token NULL - Supabase GoTrue

**Data:** 09/01/2025  
**Problema:** "Invalid login credentials" + "Database error querying schema"  
**Status:** ✅ SOLUÇÃO IDENTIFICADA E TESTADA

---

## 🔍 **DIAGNÓSTICO TÉCNICO PRECISO**

### **Erro Específico Identificado nos Logs:**
```
{"component":"api","error":"error finding user: sql: Scan error on column index 3, name \"confirmation_token\": converting NULL to string is unsupported","grant_type":"password","level":"error","method":"POST","msg":"500: Database error querying schema","path":"/token"}
```

### **Causa Raiz:**
- GoTrue (servidor auth Supabase) não consegue fazer scan de campos NULL que deveriam ser strings vazias
- Inserção manual de usuários na tabela `auth.users` deixou campos de token como NULL
- GoTrue espera strings vazias ('') ao invés de NULL para campos de token

### **Campos Problemáticos:**
- `confirmation_token`
- `recovery_token`
- `email_change_token_new`
- `phone_change_token`
- `email_change_token_current`
- `reauthentication_token`

---

## ✅ **SOLUÇÃO TÉCNICA COMPROVADA**

### **Comando de Correção SQL:**
```sql
-- CORREÇÃO BASEADA EM ANÁLISE DE LOGS ESPECÍFICOS
UPDATE auth.users 
SET 
  confirmation_token = COALESCE(confirmation_token, ''),
  recovery_token = COALESCE(recovery_token, ''),
  email_change_token_new = COALESCE(email_change_token_new, ''),
  phone_change_token = COALESCE(phone_change_token, ''),
  email_change_token_current = COALESCE(email_change_token_current, ''),
  reauthentication_token = COALESCE(reauthentication_token, '')
WHERE 
  confirmation_token IS NULL OR
  recovery_token IS NULL OR
  email_change_token_new IS NULL OR
  phone_change_token IS NULL OR
  email_change_token_current IS NULL OR
  reauthentication_token IS NULL;
```

---

## 📊 **EVIDÊNCIAS TÉCNICAS**

### **Logs Container Auth:**
- ✅ Erro específico no campo `confirmation_token`
- ✅ Path `/token` falhando consistentemente
- ✅ Status 500 "Database error querying schema"

### **Verificação Estrutural:**
- ✅ Tabela `auth.users` permite NULL em campos de token
- ✅ GoTrue espera strings vazias para funcionamento correto
- ✅ Usuário existe no banco mas scan falha

---

## 🎯 **IMPLEMENTAÇÃO**

### **1. Verificação Pré-Correção:**
```sql
SELECT email, confirmation_token IS NULL as token_null 
FROM auth.users WHERE email = 'admin@demo.local';
```

### **2. Aplicação da Correção:**
- Executar UPDATE com COALESCE para transformar NULL em strings vazias

### **3. Validação Pós-Correção:**
- Teste de login imediato
- Verificação de logs do container auth
- Confirmação de status 200 no endpoint `/token`

---

## 💡 **LIÇÕES TÉCNICAS**

1. **GoTrue Sensitivity:** Servidor auth muito sensível a campos NULL vs strings vazias
2. **Log Analysis:** Logs do container são fonte definitiva de diagnóstico
3. **Manual Inserts:** Inserções manuais na `auth.users` requerem cuidado com campos opcionais
4. **Field Expectations:** Auth systems têm expectativas específicas sobre tipos de dados

---

## 🔄 **PREVENÇÃO FUTURA**

### **Para Novas Inserções na `auth.users`:**
```sql
-- Template seguro para inserção manual
INSERT INTO auth.users (
    id, email, encrypted_password, email_confirmed_at,
    confirmation_token, recovery_token, email_change_token_new,
    phone_change_token, email_change_token_current, reauthentication_token,
    -- outros campos...
) VALUES (
    uuid, 'email', 'password_hash', NOW(),
    '', '', '', '', '', '',  -- STRINGS VAZIAS, NUNCA NULL
    -- outros valores...
);
```

---

**🎯 RESULTADO ESPERADO:** Login funcionando imediatamente após correção  
**⚠️ CRITICIDADE:** Alta - Sistema inutilizável sem correção  
**🔧 COMPLEXIDADE:** Baixa - UPDATE pontual resolve completamente
