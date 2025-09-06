# 🔍 VARREDURA DADOS MOCK - VITTASYSTEM MVP

**Data:** 03/09/2025 19:10  
**Branch:** `feature/auth-security-fix`  
**Objetivo:** Identificar TODOS os dados mock fora do banco

---

## 🚨 **DADOS MOCK ENCONTRADOS NA APLICAÇÃO**

### **📁 ARQUIVO PRINCIPAL: src/lib/mockData.ts (3.707 linhas)**

**❌ DADOS MOCK HARDCODED:**
```typescript
// LINHA 42: Clínica São João (INCORRETO)
name: 'Clínica São João',
slug: 'clinica-sao-joao', 
cnpj: '12.345.678/0001-90',
email: 'contato@clinicasaojoao.com.br',

// DEVERIA SER:
name: 'VittaSystem Clinical Default',
slug: 'vittasystem-clinical-default',
cnpj: '00000000000191', 
email: 'admin@demo.local',
```

### **📁 COMPONENTES USANDO mockData:**

#### **🚨 CRÍTICOS (DADOS INCORRETOS):**
1. **`src/components/Layout/DemoIndicator.tsx`**
   - Exibe: "DEMO - Clínica São João" ❌
   - Deve: "DEMO - VittaSystem Clinical Default" ✅

2. **`src/components/Clinical/Appointments.tsx`**
   - Importa: `mockData.appointments` ❌
   - Deve: Buscar do banco via Supabase ✅

3. **`src/components/Clinical/ProfessionalSchedule.tsx`**
   - Importa: `mockData.professionals` ❌
   - Deve: Buscar do banco via Supabase ✅

#### **⚠️ MÉDIOS (DADOS EXEMPLO):**
4. **`src/components/Accounting/PaymentMethodManager.tsx`**
   - CNPJ: `12.345.678/0001-90` (hardcoded)
   - NFe keys: Com CNPJ antigo

5. **`src/components/NFe/NFe.tsx`**
   - NFe keys: `35240112345678000190...` (CNPJ antigo)

### **📊 IMPACTO IDENTIFICADO:**

#### **🚨 ALTO RISCO:**
- **DemoIndicator:** Mostra nome incorreto
- **Appointments:** Pode carregar dados mock ao invés do banco
- **ProfessionalSchedule:** Pode carregar dados mock

#### **⚠️ MÉDIO RISCO:**
- **Componentes contábeis:** CNPJs hardcoded
- **NFe:** Chaves com CNPJ antigo

---

## 🛡️ **BACKUP CRIADO (SEGURO):**

### **✅ BACKUPS CONFIRMADOS:**
```bash
✅ backups/VITTASYSTEM_AUTH_CORRIGIDO_COMPLETO_20250903_191030.tar.gz (7.6MB)
✅ backups/BACKUP_AUTH_CORRIGIDO_20250903_191040/banco_completo.sql
✅ Branch: feature/auth-security-fix (ativa)
✅ Estado: Auth corrigido + dados preservados
```

### **📊 DADOS PRESERVADOS CONFIRMADOS:**
```sql
✅ 190 services multiespecialidades
✅ 147 chart of accounts brasileiros
✅ 12 patients demo LGPD-safe
✅ 8 profiles @demo.local
✅ 1 tenant VittaSystem Clinical Default
✅ Função tenant_id() funcionando
✅ RLS policies ativas
```

---

## 🎯 **PLANO CORREÇÃO DADOS MOCK**

### **🔧 CORREÇÕES NECESSÁRIAS:**

#### **1. ATUALIZAR mockData.ts (CRÍTICO)**
```typescript
// CORRIGIR LINHA 42:
name: 'VittaSystem Clinical Default',
slug: 'vittasystem-clinical-default',
cnpj: '00000000000191',
email: 'admin@demo.local',
```

#### **2. CORRIGIR DemoIndicator.tsx**
```typescript
// CORRIGIR:
"DEMO - Clínica São João" → "DEMO - VittaSystem Clinical Default"
```

#### **3. SUBSTITUIR mockData POR QUERIES REAIS**
```typescript
// EM Appointments.tsx:
// REMOVER: import { mockData } from '../../lib/mockData';
// ADICIONAR: Queries Supabase diretas
```

#### **4. ATUALIZAR CNPJs HARDCODED**
```typescript
// SUBSTITUIR: 12.345.678/0001-90
// POR: 00000000000191
```

---

## 📋 **RECOMENDAÇÃO PARA APROVAÇÃO:**

### **🥇 PRIORIDADE CRÍTICA:**
1. **Corrigir DemoIndicator** (usuário vê nome incorreto)
2. **Atualizar mockData.ts** (dados principais)
3. **Substituir imports mockData** por queries reais

### **🥈 PRIORIDADE MÉDIA:**
1. **Corrigir CNPJs hardcoded** nos componentes
2. **Atualizar NFe keys** com CNPJ correto

### **⏱️ TEMPO ESTIMADO:** 45-60 minutos
### **🛡️ RISCO:** Baixo (apenas correção frontend)
### **✅ ROLLBACK:** Backup 7.6MB criado

---

## ✨ **AGUARDANDO APROVAÇÃO VISIONÁRIO:**

**Encontrei dados mock em vários componentes que podem estar causando exibição incorreta.**

**Posso prosseguir com a correção cirúrgica dos dados mock?**

1. **Corrigir** dados hardcoded
2. **Substituir** mockData por queries reais  
3. **Validar** exibição correta
4. **Sincronizar** Git + Cloud

**Aguardo sua aprovação para prosseguir.** 🛡️
