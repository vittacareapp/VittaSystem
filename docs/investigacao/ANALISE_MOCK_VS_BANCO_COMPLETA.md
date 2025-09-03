# 🔍 ANÁLISE MOCK vs BANCO - ESTRATÉGIA CORREÇÃO

**Data:** 03/09/2025 19:15  
**Branch:** `feature/auth-security-fix`  
**Investigação:** Dados mock vs dados banco real

---

## 📊 **COMPARATIVO DADOS MOCK vs BANCO REAL**

### **🏥 PATIENTS (PACIENTES):**
```yaml
BANCO REAL (11 pacientes):
  ✅ Paciente Demo 1-11 @demo.local
  ✅ LGPD-compliant (dados anonimizados)
  ✅ CPFs demo (11111111111, 22222222222...)

MOCK DATA (arquivo):
  ❌ Nomes reais (Maria Santos, Pedro Oliveira...)
  ❌ Emails @email.com (não @demo.local)
  ❌ Dados não LGPD-compliant
```

### **👨‍⚕️ PROFESSIONALS (PROFISSIONAIS):**
```yaml
BANCO REAL (5 profissionais):
  ✅ Dr. Dentista Demo 1, Dr. Dentista Demo 2
  ✅ Dr. Médico Demo 1, Dra. Fisioterapeuta Demo 1
  ✅ Dra. Psicóloga Demo 1
  ✅ Emails @demo.local

MOCK DATA (arquivo):
  ❌ Dr. João Silva, Dr. Carlos Mendes
  ❌ Emails @clinicasaojoao.com.br
  ❌ Dados não anonimizados
```

### **📅 APPOINTMENTS (AGENDAMENTOS):**
```yaml
BANCO REAL (10 appointments):
  ✅ Agendamentos reais no banco
  ✅ Vinculados aos pacientes/profissionais reais

MOCK DATA (arquivo):
  ❌ Agendamentos fictícios
  ❌ IDs não correspondem ao banco
  ❌ Dados desatualizados
```

### **🏥 SERVICES (SERVIÇOS):**
```yaml
BANCO REAL (190 services):
  ✅ TUSS/CBHPM multiespecialidades
  ✅ Preços atualizados
  ✅ Categorias corretas

MOCK DATA (arquivo):
  ❌ Services antigos/desatualizados
  ❌ Preços incorretos
  ❌ Categorias antigas
```

---

## 🚨 **PROBLEMAS IDENTIFICADOS**

### **❌ COMPONENTE APPOINTMENTS.TSX (CRÍTICO):**
```typescript
// LINHA 73-82: USA MOCK AO INVÉS DO BANCO
const appointmentsData = mockData.appointments || [];  // ❌ MOCK
const patientsData = mockData.patients || [];          // ❌ MOCK
const professionalsData = mockData.professionals || []; // ❌ MOCK
const servicesData = mockData.services || [];          // ❌ MOCK

// DEVERIA SER:
const { data: appointmentsData } = await supabase.from('appointments').select('*');
const { data: patientsData } = await supabase.from('patients').select('*');
```

### **❌ BUSCA POR CPF AO INVÉS DE NOME:**
```typescript
// PROBLEMA: Busca por CPF (interface complexa)
// SOLUÇÃO: Busca por nome (mais intuitiva)
```

### **❌ DEMO INDICATOR INCORRETO:**
```typescript
// LINHA 9: "DEMO - Clínica São João" (INCORRETO)
// DEVE: "DEMO - VittaSystem Clinical Default"
```

---

## 🎯 **ESTRATÉGIA DE CORREÇÃO PROPOSTA**

### **🔧 OPÇÃO 1: SUBSTITUIR MOCK POR BANCO (RECOMENDADA)**

#### **✅ VANTAGENS:**
- Usa dados reais preservados (190 services + 11 patients)
- LGPD-compliant (dados anonimizados)
- Funcionalidades reais funcionando
- Testes com dados consistentes

#### **📋 CORREÇÕES:**
1. **Appointments.tsx:** Remover mockData, usar queries Supabase
2. **ProfessionalSchedule.tsx:** Remover mockData, usar queries Supabase  
3. **DemoIndicator.tsx:** Corrigir nome para "VittaSystem Clinical Default"
4. **Busca pacientes:** Por nome ao invés de CPF

#### **⏱️ TEMPO:** 30-45 minutos
#### **🛡️ RISCO:** Baixo (apenas frontend)

### **🔧 OPÇÃO 2: ATUALIZAR MOCK COM DADOS BANCO**

#### **⚠️ DESVANTAGENS:**
- Mantém dependência de mock
- Duplicação de dados (banco + mock)
- Inconsistências futuras
- Menos real para testes

---

## 🚨 **PROBLEMAS FUNCIONAIS IDENTIFICADOS**

### **❌ NOVO AGENDAMENTO (CRÍTICOS):**
1. **Busca paciente por CPF** (complexo/desnecessário)
2. **Dados mock** ao invés do banco real
3. **Profissionais mock** não correspondem ao banco
4. **Services mock** desatualizados

### **❌ ERROS 400 (CONSOLE):**
```javascript
❌ Failed to load resource: 400 (Bad Request)
❌ Erro ao carregar contas a receber
❌ Password field is not contained in a form
```

---

## 📋 **RECOMENDAÇÃO TÉCNICA PARA APROVAÇÃO**

### **🥇 ESTRATÉGIA RECOMENDADA:**

**SUBSTITUIR MOCK POR BANCO REAL (Opção 1)**

#### **🎯 CORREÇÕES PRIORITÁRIAS:**
1. **Appointments.tsx:** Queries reais do banco
2. **Busca pacientes:** Por nome (UX melhor)
3. **DemoIndicator:** Nome correto
4. **Remover dependências** mockData críticas

#### **✅ BENEFÍCIOS:**
- Sistema usa dados reais preservados
- LGPD-compliant garantido  
- Funcionalidades testáveis
- Performance melhor (sem mock)
- Dados consistentes

#### **🛡️ SEGURANÇA:**
- Backup 7.6MB criado
- Branch isolada para correção
- Rollback disponível
- Zero risco aos dados

---

## ✨ **AGUARDANDO APROVAÇÃO VISIONÁRIO:**

**RESUMO INVESTIGAÇÃO:**
- ❌ **Appointments usa mock** ao invés do banco (11 patients reais)
- ❌ **DemoIndicator** mostra "Clínica São João" incorreto
- ❌ **Busca CPF** complexa (deveria ser nome)
- ✅ **Banco tem dados reais** (190 services + 11 patients + 10 appointments)

**RECOMENDAÇÃO:** Substituir mock por queries banco real

**Posso prosseguir com correção Opção 1 (substituir mock por banco)?** 🛡️
