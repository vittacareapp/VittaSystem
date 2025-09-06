# 🚨 SPRINT 8: CORREÇÃO ERROS CRÍTICOS - VITTASYSTEM

**Data:** 03/09/2025 19:25  
**Branch:** `feature/auth-security-fix`  
**Objetivo:** Corrigir TODOS os erros identificados nos testes

---

## 🔍 **ERROS CRÍTICOS IDENTIFICADOS**

### **❌ ERRO 1: FinancialService.searchPatients is not a function**

**📍 Local:** `EtapaSelecaoPaciente.tsx:65`  
**🚨 Problema:** Função `searchPatients` não existe em FinancialService  
**💡 Solução:** Implementar função ou usar query direta Supabase

```typescript
// ERRO:
const results = await FinancialService.searchPatients(searchTerm);

// CORREÇÃO:
const { data: results } = await supabase
  .from('patients')
  .select('*')
  .eq('tenant_id', tenant_id)
  .ilike('first_name', `%${searchTerm}%`);
```

### **❌ ERRO 2: column contracts.patient_id does not exist**

**📍 Local:** `financialService.ts:1040` + `PatientDetailView.tsx:198`  
**🚨 Problema:** Query busca coluna `patient_id` que não existe em `contracts`  
**💡 Solução:** Usar coluna correta da tabela contracts

```sql
-- VERIFICAR ESTRUTURA REAL:
\d contracts

-- POSSÍVEIS COLUNAS CORRETAS:
- customer_id (ao invés de patient_id)
- quote_id → quotes.patient_id
```

### **❌ ERRO 3: FinancialService.createProsthesis is not a function**

**📍 Local:** `Prostheses.tsx:91`  
**🚨 Problema:** Função `createProsthesis` não implementada  
**💡 Solução:** Implementar função ou usar insert direto

### **❌ ERRO 4: column patients.active does not exist**

**📍 Local:** `financialService.ts:566`  
**🚨 Problema:** Query busca coluna `active` inexistente em `patients`  
**💡 Solução:** Remover filtro `.eq('active', true)` ou usar coluna existente

### **❌ ERRO 5: Formato datetime HTML inputs**

**📍 Local:** Múltiplos componentes  
**🚨 Problema:** Formato ISO `2025-09-03T11:00:00.000Z` não aceito em `<input type="datetime-local">`  
**💡 Solução:** Converter para formato `YYYY-MM-DDTHH:mm`

---

## 🔧 **PLANO CORREÇÃO SPRINT 8**

### **🎯 CORREÇÕES PRIORITÁRIAS:**

#### **1. CORRIGIR FinancialService (30 min)**
```typescript
// ADICIONAR função searchPatients
export const searchPatients = async (searchTerm: string) => {
  const { data, error } = await supabase
    .from('patients')
    .select('*')
    .eq('tenant_id', getCurrentTenantId())
    .or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,cpf.ilike.%${searchTerm}%`);
  return data || [];
};

// ADICIONAR função createProsthesis
export const createProsthesis = async (prosthesisData: any) => {
  const { data, error } = await supabase
    .from('prostheses')
    .insert(prosthesisData)
    .select();
  return data?.[0];
};
```

#### **2. CORRIGIR QUERIES COLUNAS INEXISTENTES (20 min)**
```typescript
// financialService.ts linha 566:
// REMOVER: .eq('active', true)
// MANTER: .eq('tenant_id', tenant_id)

// financialService.ts linha 1040:
// ALTERAR: contracts.patient_id
// PARA: contracts.customer_id OU quotes.patient_id
```

#### **3. CORRIGIR FORMATO DATETIME (15 min)**
```typescript
// FUNÇÃO UTILITÁRIA:
const formatDateTimeLocal = (isoString: string) => {
  return isoString.slice(0, 16); // Remove .000Z
};
```

#### **4. VERIFICAR ESTRUTURAS BANCO (10 min)**
```sql
-- CONFIRMAR COLUNAS EXISTENTES:
\d patients   -- Verificar se tem 'active'
\d contracts  -- Verificar FK correto
\d prostheses -- Verificar se tabela existe
```

---

## ⏱️ **ESTIMATIVA SPRINT 8:** 1h 15min

### **📋 CRONOGRAMA:**
```yaml
0-30min: Implementar funções faltantes FinancialService
30-50min: Corrigir queries colunas inexistentes  
50-65min: Corrigir formatos datetime
65-75min: Testes validação correções
```

---

## 🛡️ **DADOS PRESERVADOS:**
- ✅ **190 services** + **147 chart** intactos
- ✅ **Backup 7.6MB** seguro
- ✅ **Auth funcionando** corretamente
- ✅ **Sistema real** (mock removido)

---

## ✨ **AGUARDANDO APROVAÇÃO SPRINT 8:**

**Erros críticos identificados e mapeados.**

**Posso prosseguir com correção dos erros em sequência?**
1. **FinancialService** funções faltantes
2. **Queries** colunas inexistentes  
3. **Formatos** datetime
4. **Validação** funcionamento

**Após Sprint 8, prosseguir com Sprint 9 (gaps funcionais)?** 🎯
