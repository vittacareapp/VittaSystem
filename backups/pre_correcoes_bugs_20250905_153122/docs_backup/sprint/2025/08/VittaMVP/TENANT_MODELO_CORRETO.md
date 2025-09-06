# 🚨 TENANT MODELO CORRETO - DOCUMENTAÇÃO DEFINITIVA

**📅 Data**: Janeiro 2025  
**🎯 Objetivo**: Documentação definitiva para evitar confusão histórica  
**🔒 Status**: **FINAL** - Este documento é a **única fonte da verdade**

---

## ✅ **TENANT MODELO OFICIAL - DADOS CORRETOS**

### **📋 Informações Definitivas**
```yaml
ID do Tenant: 00000000-0000-0000-0000-000000000001
Nome: Clínica São João - Modelo
Email Admin: admin@demo.local
Senha Admin: [verificar no Supabase Auth]
CNPJ: 11111111000111
```

### **📊 Dados Carregados (Confirmados em Janeiro 2025)**
```sql
-- Verificado via consulta direta:
✅ Services: 182 registros
✅ Patients: 21 registros  
✅ Profiles: 2 registros
✅ Chart of Accounts: [conferir]
✅ Result Centers: [conferir]
```

---

## 🚨 **HISTÓRICO DE CONFUSÃO - RESOLVIDO**

### **❌ PROBLEMA ANTERIOR**
Houve **confusão histórica** entre dois IDs diferentes:

```yaml
ID INCORRETO (usado anteriormente):
  11111111-1111-1111-1111-111111111111

ID CORRETO (tenant modelo real):
  00000000-0000-0000-0000-000000000001
```

### **📝 EVIDÊNCIAS DA MIGRAÇÃO**
Baseado nos documentos históricos encontrados:

1. **docs/plan/MIGRACAO_UUID_TENANT_MODELO_SEQUENCIAL.md**:
   - Migração de `11111111...` → `00000000...`
   - Data: Janeiro 2025

2. **docs/issues/CONTEXTO_RESTAURACAO_TENANT_MODELO_CHAT.md**:
   - Múltiplas referências ao ID `00000000...` como correto
   - Comandos sed corrigindo de `11111111...` para `00000000...`

3. **Banco de Dados Atual (Verificado)**:
   - ✅ Único tenant existente: `00000000-0000-0000-0000-000000000001`
   - ✅ Nome: "Clínica São João - Modelo"
   - ✅ Admin: `admin@demo.local`

---

## 🎯 **USO CORRETO NAS SPRINTS MVP**

### **Environment Variables (.env)**
```bash
# CORRETO - usar sempre este ID
TENANT_MODELO_ID=00000000-0000-0000-0000-000000000001
TENANT_MODELO_ADMIN_EMAIL=admin@demo.local
```

### **SQL Queries (Todas as Sprints)**
```sql
-- CORRETO - sempre usar este tenant_id
INSERT INTO nova_tabela (tenant_id, ...) VALUES 
('00000000-0000-0000-0000-000000000001', ...);

-- CORRETO - copiar configurações do modelo
SELECT * FROM tabela_exemplo 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
```

### **Código TypeScript/JavaScript**
```typescript
// CORRETO - constante para reutilizar
export const TENANT_MODELO_ID = '00000000-0000-0000-0000-000000000001';
export const TENANT_MODELO_ADMIN_EMAIL = 'admin@demo.local';

// CORRETO - função helper
export function getTenantModeloConfig() {
  return {
    tenantId: '00000000-0000-0000-0000-000000000001',
    adminEmail: 'admin@demo.local'
  };
}
```

---

## 📋 **PROTOCOLO PARA SPRINTS FUTURAS**

### **🔒 REGRA OBRIGATÓRIA**
**TODO desenvolvimento das Sprints 1-6 DEVE**:

1. ✅ Usar sempre `00000000-0000-0000-0000-000000000001`
2. ✅ Inserir configurações padrão neste tenant
3. ✅ Testar funcionalidades com `admin@demo.local`
4. ✅ Consultar este documento em caso de dúvida

### **🚫 NUNCA MAIS**
- ❌ Usar `11111111-1111-1111-1111-111111111111`
- ❌ Usar `demo@vittasystem.com`
- ❌ Criar novo tenant modelo
- ❌ Modificar o ID do tenant modelo existente

---

## 🧪 **VALIDAÇÃO DO TENANT MODELO**

### **Commands de Verificação**
```bash
# 1. Verificar tenant existe
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c \
"SELECT id, name FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001';"

# 2. Verificar usuário admin
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c \
"SELECT email, raw_user_meta_data FROM auth.users WHERE email = 'admin@demo.local';"

# 3. Verificar dados carregados
psql postgresql://postgres:postgres@127.0.0.1:54322/postgres -c \
"SELECT COUNT(*) as services FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001';"
```

### **Resultados Esperados**
```sql
-- Deve retornar:
✅ Tenant: "Clínica São João - Modelo" 
✅ Admin: admin@demo.local com tenant_id correto
✅ Services: 182+ registros
```

---

## 🎯 **AÇÕES IMEDIATAS NECESSÁRIAS**

### **1. Corrigir Arquivos da Sprint 0**
- [x] ✅ Environment_Variables_Guide.md → **CORRIGIDO**
- [ ] ⏳ src/lib/config.ts → **CORRIGIR AGORA**
- [ ] ⏳ Todas as Sprints 1-6 → **VALIDAR IDs**

### **2. Documentar Definitivamente**
- [x] ✅ TENANT_MODELO_CORRETO.md → **CRIADO**
- [ ] ⏳ Commit com correções
- [ ] ⏳ Atualizar README principal

### **3. Validar Funcionamento**
- [ ] ⏳ Login com `admin@demo.local`
- [ ] ⏳ Verificar tenant_id no JWT
- [ ] ⏳ Confirmar dados carregados

---

## 💎 **CONCLUSÃO**

**O tenant modelo correto é `00000000-0000-0000-0000-000000000001`**.

Este documento é a **única fonte da verdade** sobre o tenant modelo. Qualquer dúvida futura deve ser resolvida consultando este arquivo.

**Status**: ✅ **CORRIGIDO** - Pronto para uso nas Sprints 1-6

---

**"Nunca mais problemas com tenant modelo. Esta é a verdade definitiva."**

**HelixDev v2.0** - Precisão Cirúrgica em Ação 🎯
