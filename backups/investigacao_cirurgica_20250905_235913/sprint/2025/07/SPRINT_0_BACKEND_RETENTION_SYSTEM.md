# SPRINT 0 - SISTEMA DE RETENÇÃO BACKEND
**Data:** 09/01/2025  
**Responsável:** HelixDev v2.0  
**Branch:** feature/sprint-0-retention-system  
**Objetivo:** Base de dados padronizada + Schema de retenção + Backend fixes

---

## 🎯 **NOMENCLATURA PADRONIZADA (SEM NOMES REAIS)**

### **👨‍⚕️ PROFISSIONAIS (6 total = 2 por modalidade)**

```sql
-- MODALIDADE ODONTOLÓGICA
├── Dr. Dentista 1A (CRO: 12345-SP)
│   ├── Email: dr.dentista1a@vittacare.local
│   ├── Especialidade: Clínica Geral
│   └── Retenção padrão: 25%
│
└── Dra. Dentista 1B (CRO: 12346-SP)  
    ├── Email: dra.dentista1b@vittacare.local
    ├── Especialidade: Endodontia
    └── Retenção padrão: 30%

-- MODALIDADE MÉDICA
├── Dr. Médico 1A (CRM: 54321-SP)
│   ├── Email: dr.medico1a@vittacare.local  
│   ├── Especialidade: Clínica Geral
│   └── Retenção padrão: 20%
│
└── Dra. Médico 1B (CRM: 54322-SP)
    ├── Email: dra.medico1b@vittacare.local
    ├── Especialidade: Cardiologia  
    └── Retenção padrão: 15%

-- MODALIDADE RADIOLÓGICA  
├── Dr. Radiologista 1A (CRM: 98765-SP)
│   ├── Email: dr.radio1a@vittacare.local
│   ├── Especialidade: Diagnóstico por Imagem
│   └── Retenção padrão: 15%
│
└── Dra. Radiologista 1B (CRM: 98766-SP)
    ├── Email: dra.radio1b@vittacare.local  
    ├── Especialidade: Radiologia Intervencionista
    └── Retenção padrão: 10%
```

### **👥 PACIENTES (18 total = 3 por profissional)**

```sql
-- Para Dr. Dentista 1A:
├── Paciente Odonto A1 (João Silva Santos) - CPF: 111.111.111-11
├── Paciente Odonto A2 (Maria Costa Lima) - CPF: 222.222.222-22  
└── Paciente Odonto A3 (Carlos Oliveira) - CPF: 333.333.333-33

-- Para Dra. Dentista 1B:
├── Paciente Odonto B1 (Ana Ferreira) - CPF: 444.444.444-44
├── Paciente Odonto B2 (Pedro Santos) - CPF: 555.555.555-55
└── Paciente Odonto B3 (Lucia Costa) - CPF: 666.666.666-66

-- Para Dr. Médico 1A:
├── Paciente Médico A1 (Roberto Lima) - CPF: 777.777.777-77
├── Paciente Médico A2 (Patricia Silva) - CPF: 888.888.888-88
└── Paciente Médico A3 (Fernando Costa) - CPF: 999.999.999-99

-- Para Dra. Médico 1B:  
├── Paciente Médico B1 (Camila Santos) - CPF: 101.101.101-01
├── Paciente Médico B2 (Ricardo Oliveira) - CPF: 202.202.202-02
└── Paciente Médico B3 (Juliana Lima) - CPF: 303.303.303-03

-- Para Dr. Radiologista 1A:
├── Paciente Radio A1 (Marcos Silva) - CPF: 404.404.404-04  
├── Paciente Radio A2 (Beatriz Costa) - CPF: 505.505.505-05
└── Paciente Radio A3 (Thiago Santos) - CPF: 606.606.606-06

-- Para Dra. Radiologista 1B:
├── Paciente Radio B1 (Renata Lima) - CPF: 707.707.707-07
├── Paciente Radio B2 (Lucas Oliveira) - CPF: 808.808.808-08  
└── Paciente Radio B3 (Fernanda Silva) - CPF: 909.909.909-09
```

---

## 🏗️ **SCHEMA DE RETENÇÃO (5 TABELAS NOVAS)**

### **1. REGRAS DE RETENÇÃO (Hierárquica)**
```sql
CREATE TABLE retention_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Configuração da regra
  rule_type TEXT NOT NULL CHECK (rule_type IN ('service', 'category', 'professional', 'clinic', 'plan')),
  target_id UUID, -- ID do alvo (service_id, professional_id, etc.)
  target_name TEXT, -- Nome para referência
  
  -- Percentual de retenção  
  retention_percentage DECIMAL(5,2) NOT NULL CHECK (retention_percentage >= 0 AND retention_percentage <= 100),
  
  -- Vigência
  effective_from DATE NOT NULL DEFAULT CURRENT_DATE,
  effective_until DATE,
  
  -- Controle
  is_active BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 1, -- 1=maior prioridade
  notes TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### **2. CÁLCULOS DE RETENÇÃO POR ATENDIMENTO**
```sql
CREATE TABLE retention_calculations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Relacionamentos
  appointment_id UUID NOT NULL REFERENCES appointments(id),
  service_id UUID NOT NULL REFERENCES services(id),
  professional_id UUID NOT NULL REFERENCES profiles(id),
  
  -- Valores financeiros
  gross_amount DECIMAL(10,2) NOT NULL, -- Valor bruto do serviço
  retention_percentage DECIMAL(5,2) NOT NULL, -- % aplicado
  retention_amount DECIMAL(10,2) NOT NULL, -- Valor retido pela clínica
  net_amount DECIMAL(10,2) NOT NULL, -- Valor líquido do profissional
  
  -- Auditoria
  applied_rule_id UUID REFERENCES retention_rules(id),
  calculation_date DATE NOT NULL DEFAULT CURRENT_DATE,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### **3. PRÉ-FATURAS DE REPASSE**
```sql
CREATE TABLE professional_pre_invoices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Profissional e período
  professional_id UUID NOT NULL REFERENCES profiles(id),
  period_start DATE NOT NULL,
  period_end DATE NOT NULL,
  
  -- Totais calculados
  total_gross DECIMAL(10,2) NOT NULL DEFAULT 0,
  total_retained DECIMAL(10,2) NOT NULL DEFAULT 0, 
  total_net DECIMAL(10,2) NOT NULL DEFAULT 0,
  
  -- Workflow de aprovação
  status TEXT NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'submitted', 'approved', 'paid', 'cancelled')),
  submitted_at TIMESTAMP,
  approved_at TIMESTAMP,
  approved_by UUID REFERENCES profiles(id),
  
  -- Observações
  notes TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### **4. ITENS DAS PRÉ-FATURAS**
```sql
CREATE TABLE professional_pre_invoice_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pre_invoice_id UUID NOT NULL REFERENCES professional_pre_invoices(id) ON DELETE CASCADE,
  
  -- Referência ao cálculo original
  retention_calculation_id UUID NOT NULL REFERENCES retention_calculations(id),
  
  -- Dados do atendimento (desnormalizados para histórico)
  appointment_date DATE NOT NULL,
  service_name TEXT NOT NULL,
  patient_name TEXT NOT NULL,
  
  -- Valores
  gross_amount DECIMAL(10,2) NOT NULL,
  retention_amount DECIMAL(10,2) NOT NULL,
  net_amount DECIMAL(10,2) NOT NULL,
  
  created_at TIMESTAMP DEFAULT NOW()
);
```

### **5. INTEGRAÇÃO COM CONTAS A PAGAR**
```sql
CREATE TABLE professional_payables (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID NOT NULL REFERENCES tenants(id),
  workspace_id UUID REFERENCES workspaces(id),
  
  -- Relacionamentos
  pre_invoice_id UUID NOT NULL REFERENCES professional_pre_invoices(id),
  accounts_payable_id UUID REFERENCES accounts_payable(id),
  
  -- Dados do pagamento
  professional_id UUID NOT NULL REFERENCES profiles(id),
  amount DECIMAL(10,2) NOT NULL,
  due_date DATE NOT NULL,
  
  -- Status
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'cancelled')),
  paid_at TIMESTAMP,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

---

## 🚨 **CORREÇÕES BACKEND CRÍTICAS (Sprint 0)**

### **1. src/services/clinicalService.ts**
```typescript
// ERRO ATUAL: Relações de tabelas incorretas
// LINHA ~45: getAppointments()
❌ .select('*, dentist:profiles(*)')
✅ .select('*, professional:profiles(*)')

// LINHA ~67: getProfessionals()  
❌ .from('professionals')
✅ .from('profiles').eq('role', 'professional')

// LINHA ~89: createProfessional()
❌ .insert(professional).into('professionals') 
✅ .insert({...professional, role: 'professional'}).into('profiles')

// LINHA ~156: getQuotes()
❌ .select('*, customer:customers(*)')
✅ .select('*, patient:patients(*)') 

// LINHA ~178: getSales()
❌ .select('*, customer:customers(*)')
✅ .select('*, patient:patients(*)')
```

### **2. Aplicar Seeds Preparados**
```bash
# Seeds com 180 serviços TUSS não aplicados
supabase/seed/demo/20250808_complete_tuss_services.sql ❌ (untracked)
supabase/seed/demo/20250808_robust_demo_data.sql ❌ (untracked)
```

---

## 📋 **TO-DO LIST SPRINT 0**

### **🔧 INFRAESTRUTURA (30 min)**
```bash
☐ 1. Commit arquivos untracked (seeds)
☐ 2. Criar branch: feature/sprint-0-retention-system  
☐ 3. Aplicar seeds existentes (180 serviços TUSS)
☐ 4. Validar dados carregados no banco
```

### **🗄️ DATABASE SCHEMA (45 min)**
```sql
☐ 5. Criar migration: 20250109000001_retention_system.sql
☐ 6. Implementar 5 tabelas de retenção
☐ 7. Criar índices para performance
☐ 8. Aplicar RLS policies por tenant
```

### **📊 DADOS DEMO (60 min)**  
```sql
☐ 9. Criar seed: 20250109_retention_demo_data.sql
☐ 10. Inserir 6 profissionais padronizados
☐ 11. Inserir 18 pacientes (3 por profissional)
☐ 12. Criar 18 agendamentos com serviços específicos
☐ 13. Configurar regras de retenção padrão
☐ 14. Calcular retenção para agendamentos existentes
```

### **⚙️ BACKEND SERVICES (45 min)**
```typescript
☐ 15. Corrigir src/services/clinicalService.ts (relações de tabelas)
☐ 16. Criar src/services/retentionService.ts (novo)
☐ 17. Criar src/types/retention.ts (tipos TypeScript)  
☐ 18. Atualizar src/lib/supabase.ts (helpers retenção)
```

### **✅ VALIDAÇÃO (30 min)**
```bash
☐ 19. Testar APIs corrigidas (GET /professionals, /appointments)
☐ 20. Validar cálculos de retenção 
☐ 21. Verificar console sem erros 404/500
☐ 22. Confirmar dados demo funcionais
```

---

## 🎯 **AGENDAMENTOS DEMO POR PROFISSIONAL**

### **Dr. Dentista 1A (3 agendamentos)**
```sql
├── Paciente Odonto A1 → Consulta odontológica (R$ 80,00) → Retenção: R$ 20,00 (25%)
├── Paciente Odonto A2 → Restauração posterior (R$ 120,00) → Retenção: R$ 30,00 (25%)  
└── Paciente Odonto A3 → Tratamento endodôntico (R$ 450,00) → Retenção: R$ 112,50 (25%)
```

### **Dra. Dentista 1B (3 agendamentos)**
```sql
├── Paciente Odonto B1 → Consulta odontológica (R$ 80,00) → Retenção: R$ 24,00 (30%)
├── Paciente Odonto B2 → Restauração posterior (R$ 120,00) → Retenção: R$ 36,00 (30%)
└── Paciente Odonto B3 → Tratamento endodôntico (R$ 450,00) → Retenção: R$ 135,00 (30%)
```

### **Dr. Médico 1A (3 agendamentos)**  
```sql
├── Paciente Médico A1 → Consulta médica (R$ 100,00) → Retenção: R$ 20,00 (20%)
├── Paciente Médico A2 → Exame clínico (R$ 80,00) → Retenção: R$ 16,00 (20%)
└── Paciente Médico A3 → Procedimento ambulatorial (R$ 200,00) → Retenção: R$ 40,00 (20%)
```

### **Dra. Médico 1B (3 agendamentos)**
```sql
├── Paciente Médico B1 → Consulta médica (R$ 100,00) → Retenção: R$ 15,00 (15%)
├── Paciente Médico B2 → Exame clínico (R$ 80,00) → Retenção: R$ 12,00 (15%) 
└── Paciente Médico B3 → Procedimento ambulatorial (R$ 200,00) → Retenção: R$ 30,00 (15%)
```

### **Dr. Radiologista 1A (3 agendamentos)**
```sql
├── Paciente Radio A1 → Radiografia simples (R$ 60,00) → Retenção: R$ 9,00 (15%)
├── Paciente Radio A2 → Tomografia (R$ 350,00) → Retenção: R$ 52,50 (15%)
└── Paciente Radio A3 → Ressonância (R$ 800,00) → Retenção: R$ 120,00 (15%)
```

### **Dra. Radiologista 1B (3 agendamentos)**
```sql  
├── Paciente Radio B1 → Radiografia simples (R$ 60,00) → Retenção: R$ 6,00 (10%)
├── Paciente Radio B2 → Tomografia (R$ 350,00) → Retenção: R$ 35,00 (10%)
└── Paciente Radio B3 → Ressonância (R$ 800,00) → Retenção: R$ 80,00 (10%)
```

---

## 💰 **RESUMO FINANCEIRO DEMO**

### **TOTAIS POR PROFISSIONAL**
```sql
Dr. Dentista 1A:    Bruto: R$ 650,00 | Retenção: R$ 162,50 | Líquido: R$ 487,50
Dra. Dentista 1B:   Bruto: R$ 650,00 | Retenção: R$ 195,00 | Líquido: R$ 455,00
Dr. Médico 1A:      Bruto: R$ 380,00 | Retenção: R$ 76,00  | Líquido: R$ 304,00  
Dra. Médico 1B:     Bruto: R$ 380,00 | Retenção: R$ 57,00  | Líquido: R$ 323,00
Dr. Radiologista 1A: Bruto: R$ 1.210,00 | Retenção: R$ 181,50 | Líquido: R$ 1.028,50
Dra. Radiologista 1B: Bruto: R$ 1.210,00 | Retenção: R$ 121,00 | Líquido: R$ 1.089,00

TOTAL GERAL: Bruto: R$ 4.480,00 | Retenção: R$ 793,00 | Líquido: R$ 3.687,00
```

---

## ✅ **CRITÉRIOS DE SUCESSO SPRINT 0**

### **Database:**
- [ ] 180 serviços TUSS carregados
- [ ] 6 profissionais criados com nomenclatura padronizada
- [ ] 18 pacientes distribuídos (3 por profissional)
- [ ] 18 agendamentos com cálculos de retenção
- [ ] Schema retention_* implementado e funcional

### **Backend:** 
- [ ] clinicalService.ts corrigido (relações de tabelas)
- [ ] retentionService.ts criado e funcional
- [ ] APIs retornando dados reais (não mock)
- [ ] Console sem erros 404/500

### **Validação:**
- [ ] Login → Dashboard com KPIs reais
- [ ] Tela Profissionais mostrando 6 profissionais
- [ ] Tela Pacientes listando 18 pacientes  
- [ ] Agenda com 18 agendamentos
- [ ] Cálculos de retenção visíveis

---

## 🚀 **PRÓXIMOS PASSOS APÓS SPRINT 0**

### **Sprint 1: Interface de Retenção (3h)**
- Tela configuração de regras
- Relatórios por período/profissional  
- Dashboard financeiro básico

### **Sprint 2: Pré-Faturas (4h)**  
- Geração automática de pré-faturas
- Workflow de aprovação
- Integração com contas a pagar

### **Sprint 3: Módulo Completo (3h)**
- Contabilização automática
- Auditoria de repasses
- Relatórios fiscais

---

## 📁 **ARQUIVOS A SEREM CRIADOS/MODIFICADOS**

### **Database:**
```
supabase/migrations/20250109000001_retention_system.sql (NOVO)
supabase/seed/demo/20250109_retention_demo_data.sql (NOVO)
```

### **Backend:**  
```
src/services/retentionService.ts (NOVO)
src/types/retention.ts (NOVO)
src/services/clinicalService.ts (MODIFICAR)
src/lib/supabase.ts (MODIFICAR)
```

### **Documentação:**
```
docs/SPRINT_0_BACKEND_RETENTION_SYSTEM.md (ESTE ARQUIVO)
```

---

**⏱️ TEMPO TOTAL ESTIMADO: 3h30min**  
**🎯 PRIORIDADE: CRÍTICA**  
**📍 STATUS: AGUARDANDO APROVAÇÃO PARA IMPLEMENTAÇÃO**

---

**IMPORTANTE:** Este Sprint 0 é a **base fundamental** para todo o sistema de retenção. Sem esta base, os Sprints seguintes não podem ser implementados.
