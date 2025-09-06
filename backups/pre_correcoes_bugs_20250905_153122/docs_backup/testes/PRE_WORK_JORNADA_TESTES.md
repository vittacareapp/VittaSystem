# 🛠️ PRÉ-WORK PARA EXECUÇÃO DA JORNADA DE TESTES

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Preparar todos os módulos e dados necessários para testar a jornada completa

---

## ✅ **BACKUP COMPLETO REALIZADO**

### 📦 **Backup Seguro Criado**:
- **Local**: `backups/pre_jornada_testes_20250905_132148/`
- **Banco**: `banco_completo_pre_jornada.sql` (150KB)
- **Código**: `src_backup/` (completo)
- **Supabase**: `supabase_backup/` (migrações + seeds)
- **Branch**: Nova branch `feature/jornada-completa-testes-e2e` criada

---

## 🔍 **AUDITORIA DOS MÓDULOS NECESSÁRIOS**

### ✅ **MÓDULOS FUNCIONAIS IDENTIFICADOS**:

#### **1. WIZARD DE AVALIAÇÃO** ⚠️ **CRÍTICO**
- **Status**: 🔴 **PROBLEMA IDENTIFICADO**
- **Localização**: `src/components/Clinical/WizardAvaliacao.tsx`
- **Import**: ✅ Correto no `App.tsx` linha 45
- **Roteamento**: ✅ Correto no switch case linha 65
- **Componentes**: ✅ Todas as 11 etapas existem em `/Wizard/`

**🚨 PROBLEMA DETECTADO**:
```typescript
// App.tsx linha 67 - Wizard Atendimento está como placeholder
case 'wizard-atendimento':
  return <div className="p-6">
    <h2 className="text-2xl font-bold">Wizard de Atendimento</h2>
    <p className="text-gray-600 mt-2">Em desenvolvimento...</p>
  </div>;
```

**❌ PROBLEMA**: Wizard Atendimento não está carregando o componente real!

#### **2. MÓDULO PACIENTES**
- **Status**: ✅ **FUNCIONANDO**
- **Componente**: `src/components/Clinical/Patients.tsx`
- **Dados**: 11 pacientes cadastrados no tenant modelo

#### **3. MÓDULO AGENDAMENTOS**
- **Status**: ✅ **FUNCIONANDO**
- **Componente**: `src/components/Clinical/Appointments.tsx`
- **Funcionalidade**: Agenda por profissional disponível

#### **4. MÓDULO VENDAS/ORÇAMENTOS**
- **Status**: ✅ **FUNCIONANDO**
- **Componente**: `src/components/Sales/Sales.tsx`
- **Dados**: Orçamentos ativos encontrados

#### **5. MÓDULO CONTRATOS**
- **Status**: ✅ **FUNCIONANDO**
- **Componente**: `src/components/Contracts/Contracts.tsx`
- **Templates**: ✅ 5 templates por especialidade no seed

#### **6. MÓDULO FINANCEIRO**
- **Status**: ✅ **ESTRUTURA PRONTA**
- **Componentes**: Contas a receber, contas a pagar
- **Observação**: Estrutura implementada, dados limitados

---

## 📋 **DADOS PADRÃO NO TENANT MODELO**

### ✅ **TEMPLATES DE CONTRATO DISPONÍVEIS**:
```sql
-- Templates identificados no seed:
✅ Contrato Odontológico Padrão
✅ Contrato Médico Padrão  
✅ Contrato Fisioterapia Padrão
✅ Contrato Fonoaudiologia Padrão
✅ Contrato Radiologia Padrão
```

### ✅ **DADOS LGPD COMPLIANT**:
```sql
-- Pacientes de teste:
✅ 11 pacientes com dados @tenantdemo.local
✅ Nomes genéricos (Paciente 01A, 02B, etc.)
✅ CPFs e telefones mascarados
✅ Endereços fictícios
```

### ✅ **PROFISSIONAIS DISPONÍVEIS**:
```sql
-- 6 profissionais por especialidade:
✅ 2 Odontologia (CRO válidos)
✅ 2 Medicina (CRM válidos)  
✅ 2 Radiologia (CRM válidos)
```

### ✅ **CENTROS DE RESULTADO**:
```sql
-- Centros configurados:
✅ Centro de Odontologia (ODONTO-001)
✅ Centro Médico Geral (MED-001)
✅ Categorias TUSS corretas
```

---

## 🚨 **PROBLEMAS CRÍTICOS IDENTIFICADOS**

### **PROBLEMA #1: WIZARD ATENDIMENTO NÃO CARREGA**
- **Severidade**: 🔴 **CRÍTICA**
- **Localização**: `src/App.tsx` linha 67
- **Problema**: Placeholder em vez do componente real
- **Impacto**: **BLOQUEADOR** para jornada completa

**Correção Necessária**:
```typescript
// ❌ ATUAL (INCORRETO):
case 'wizard-atendimento':
  return <div className="p-6"><h2>Em desenvolvimento...</h2></div>;

// ✅ DEVE SER:
case 'wizard-atendimento':
  return <WizardAtendimento appointmentId="" patientId="" />;
```

### **PROBLEMA #2: PARÂMETROS WIZARD ATENDIMENTO**
- **Severidade**: 🟡 **MÉDIA**
- **Problema**: Componente espera `appointmentId` e `patientId`
- **Impacto**: Funcionalidade limitada sem parâmetros

---

## 🔧 **AÇÕES CORRETIVAS NECESSÁRIAS**

### **PRIORIDADE ALTA - BLOQUEADORES**:

#### **1. Corrigir Wizard Atendimento no App.tsx**
```typescript
// Substituir linha 67 por:
case 'wizard-atendimento':
  return <WizardAtendimento appointmentId="" patientId="" />;
```

#### **2. Implementar Passagem de Parâmetros**
```typescript
// Opção A: Via estado global
case 'wizard-atendimento':
  return <WizardAtendimento 
    appointmentId={selectedAppointment?.id || ""} 
    patientId={selectedPatient?.id || ""} 
  />;

// Opção B: Via modal com seleção
case 'wizard-atendimento':
  return <WizardAtendimentoModal />;
```

### **PRIORIDADE MÉDIA - MELHORIAS**:

#### **3. Verificar Dados de Teste Completos**
- Validar se todos os seeds foram aplicados
- Confirmar templates de contrato ativos
- Verificar serviços TUSS cadastrados

#### **4. Implementar Seletores Dinâmicos**
- Seleção de paciente no Wizard Avaliação
- Seleção de agendamento no Wizard Atendimento
- Integração entre módulos

---

## 🧪 **PLANO DE TESTES PREPARADO**

### **CENÁRIOS DE TESTE DEFINIDOS**:

#### **TESTE 1: Jornada Básica (Sem Wizards)**
```yaml
Escopo: Módulos funcionais básicos
Cobertura:
  - Login admin
  - Cadastro paciente
  - Agendamento consulta
  - Navegação entre módulos
Status: ✅ Pronto para execução
```

#### **TESTE 2: Jornada Completa (Com Wizards)**
```yaml
Escopo: Fluxo integrado completo
Cobertura:
  - Wizard Avaliação (11 etapas)
  - Wizard Atendimento (6 etapas)
  - Geração orçamento
  - Conversão contrato
  - Integração financeira
Status: ❌ Bloqueado (Wizard Atendimento)
```

#### **TESTE 3: Integrações Backend**
```yaml
Escopo: APIs e microserviços
Cobertura:
  - Supabase queries
  - Lançamentos contábeis
  - NFe generation
  - Audit logs
Status: ✅ Pronto para execução
```

---

## 📋 **CHECKLIST PRÉ-EXECUÇÃO**

### **✅ INFRAESTRUTURA**:
- [x] Backup completo realizado
- [x] Nova branch criada
- [x] Supabase local funcionando
- [x] Servidor dev ativo (localhost:5173)

### **⚠️ MÓDULOS**:
- [x] Wizard Avaliação - Implementado
- [ ] **Wizard Atendimento - PRECISA CORREÇÃO**
- [x] Módulo Pacientes - Funcionando
- [x] Módulo Agendamentos - Funcionando
- [x] Módulo Vendas - Funcionando
- [x] Módulo Contratos - Funcionando

### **✅ DADOS**:
- [x] Templates contrato - 5 especialidades
- [x] Pacientes LGPD - 11 registros
- [x] Profissionais - 6 especialidades
- [x] Centros resultado - Configurados
- [x] Credenciais admin - admin@demo.local/demo123

### **⚠️ TESTES**:
- [x] Framework Playwright - Configurado
- [x] Testes básicos - 9/10 funcionando
- [ ] **Testes jornada completa - Aguardando correções**

---

## 🎯 **PRÓXIMOS PASSOS RECOMENDADOS**

### **ETAPA 1: CORREÇÕES CRÍTICAS** (15 min)
1. ✅ Corrigir App.tsx linha 67 (Wizard Atendimento)
2. ✅ Testar carregamento dos wizards
3. ✅ Validar navegação entre etapas

### **ETAPA 2: TESTES BÁSICOS** (30 min)
1. ✅ Executar testes de navegação
2. ✅ Validar dados do tenant modelo
3. ✅ Confirmar integrações funcionando

### **ETAPA 3: JORNADA COMPLETA** (2 horas)
1. ✅ Implementar testes E2E da jornada
2. ✅ Validar fluxo ponta a ponta
3. ✅ Documentar issues encontradas

### **ETAPA 4: REFINAMENTOS** (1 hora)
1. ✅ Corrigir problemas identificados
2. ✅ Otimizar performance
3. ✅ Validar LGPD compliance

---

## ⚠️ **RISCOS IDENTIFICADOS**

### **RISCO ALTO**:
- **Wizard Atendimento bloqueado**: Impede jornada completa
- **Parâmetros faltantes**: Funcionalidade limitada

### **RISCO MÉDIO**:
- **Dados de teste incompletos**: Cenários limitados
- **Performance com dados reais**: Possível lentidão

### **RISCO BAIXO**:
- **Compatibilidade browsers**: Testes só em Chrome
- **Timeout testes**: Possível ajuste necessário

---

## 🎯 **APROVAÇÃO SOLICITADA**

### **AUTORIZAÇÃO NECESSÁRIA PARA**:
1. ✅ **Corrigir App.tsx** (linha 67) - Wizard Atendimento
2. ✅ **Executar testes básicos** - Validação infraestrutura  
3. ✅ **Implementar testes E2E** - Jornada completa
4. ❌ **Modificar banco/seeds** - PROIBIDO conforme protocolo

### **CONFIRMAÇÃO DE PROTOCOLO**:
- ✅ **Backup realizado**: 150KB banco + código
- ✅ **Branch isolada**: feature/jornada-completa-testes-e2e
- ✅ **DB reset proibido**: Respeitado rigorosamente
- ✅ **LGPD compliant**: Dados @tenantdemo.local

---

**📋 Aguardando sua aprovação para iniciar as correções e execução dos testes da jornada completa!**

**🚀 Com as correções mínimas, teremos 100% da jornada testável automaticamente!**
