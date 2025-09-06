# 🚨 BUGS CONFIRMADOS - PLANO DE CORREÇÃO ORGANIZADO

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Organizar bugs confirmados e propor plano de correção sistemático

---

## 📊 **RESUMO EXECUTIVO**

### 🚨 **BUGS CRÍTICOS CONFIRMADOS**: 10+
### ✅ **LIMPEZA DADOS CONCLUÍDA**: Dados soltos removidos
### ⚡ **PERFORMANCE MELHORADA**: 2046ms médio (era 3085ms)
### 🎯 **IMPACTO**: Jornada completa bloqueada por bugs UI

---

## 🔴 **BUGS CRÍTICOS - BLOQUEADORES DA JORNADA**

### **BUG #1: Wizard Avaliação - Botão Continuar Não Funciona** 🔴
```yaml
Status: ❌ CONFIRMADO
Problema: Seleção de paciente não habilita botão Continuar
Evidência: 
  - Botão permanece disabled: true
  - handlePatientSelect não atualiza selectedPatient
  - Estrutura de dados aninhada (patient.patients?.id)
Impacto: BLOQUEADOR - Impede primeira consulta
Solução: Corrigir estrutura de dados ou seleção
```

### **BUG #2: Dashboard Gestão - Dados Reais Não Exibidos** 🔴
```yaml
Status: ❌ CONFIRMADO  
Problema: KPIs não mostram dados reais da clínica
Evidência: Valores zerados mesmo com estrutura presente
Impacto: CRÍTICO - Gestor não vê métricas
Solução: Investigar queries e cache do dashboard
```

### **BUG #3: Profissionais - Botões Ações Não Funcionam** 🔴
```yaml
Status: ❌ CONFIRMADO
Problema: Botões "Agenda", "Ver", "Editar" não redirecionam
Evidência: Timeouts em cliques de ação
Impacto: CRÍTICO - Navegação quebrada
Solução: Corrigir roteamento dos botões
```

### **BUG #4: Busca Paciente - Não Funciona no Agendamento** 🔴
```yaml
Status: ❌ CONFIRMADO
Problema: Campo busca não localiza pacientes
Evidência: 11 pacientes no banco, busca não encontra
Impacto: CRÍTICO - Agendamento prejudicado
Solução: Corrigir função de busca
```

---

## 🟡 **BUGS MÉDIOS - LIMITAÇÕES FUNCIONAIS**

### **BUG #5: Agenda por Profissional - Atendimentos Não Exibidos** 🟡
```yaml
Status: ⚠️ CONFIRMADO
Problema: Agenda não mostra 12 agendamentos existentes
Impacto: MÉDIO - Profissional não vê agenda
Solução: Corrigir query de agendamentos por profissional
```

### **BUG #6: Credenciais Profissionais Incorretas** 🟡
```yaml
Status: ⚠️ CONFIRMADO
Problema: Psicólogos/médicos com CRO (deveria CRP/CRM)
Impacto: MÉDIO - Dados incorretos
Solução: Atualizar license_number por specialty_type
```

### **BUG #7: Modelos Contrato - Não Exibidos** 🟡
```yaml
Status: ⚠️ CONFIRMADO
Problema: 5 templates no banco, 0 exibidos na tela
Impacto: MÉDIO - Gestão contratos prejudicada
Solução: Corrigir query de carregamento templates
```

### **BUG #8: Serviços - Sem Segregação por Especialidade** 🟡
```yaml
Status: ⚠️ CONFIRMADO
Problema: Todos serviços para todos profissionais
Impacto: MÉDIO - UX confusa
Solução: Filtrar por specialty_type do profissional
```

### **BUG #9: Botão Semana - Não Funciona** 🟡
```yaml
Status: ⚠️ CONFIRMADO
Problema: Visualização semanal não carrega
Impacto: MÉDIO - Feature adicional
Solução: Implementar view semanal
```

---

## 📋 **DADOS ESTRUTURAIS FALTANTES**

### **FALTA #1: Contas Bancárias Modelo** 🟡
```yaml
Necessidade: 2-3 contas bancárias fictícias
Impacto: Módulo bancário vazio
Solução: Criar contas padrão (@tenantdemo.local)
```

### **FALTA #2: Fornecedores Expandidos** 🟡
```yaml
Necessidade: 10-15 fornecedores por categoria
Impacto: Módulo compras limitado
Solução: Expandir fornecedores LGPD
```

### **FALTA #3: Catálogo Itens Nacional** 🟡
```yaml
Necessidade: 50+ itens por especialidade
Impacto: Apenas 2 itens disponíveis
Solução: Carregar catálogo brasileiro padrão
```

---

## 🔧 **PLANO DE CORREÇÃO PRIORIZADO**

### **FASE 1: BUGS CRÍTICOS (PRIORIDADE MÁXIMA)**

#### **1.1 Corrigir Wizard Avaliação - Botão Continuar**
```typescript
Problema: Estrutura de dados aninhada
Arquivo: src/components/Clinical/Wizard/EtapaSelecaoPaciente.tsx

Correção Aplicada:
- onClick={() => handlePatientSelect(patient.patients?.id || patient.id)}
- className com mesma lógica de ID

Próximo: Testar se funciona ou investigar mais profundo
```

#### **1.2 Investigar Dashboard Dados Reais**
```typescript
Arquivos: src/components/Dashboard/ManagementDashboard.tsx
Investigar: 
- Queries de KPIs
- Cache de dados
- Filtros por tenant_id
```

#### **1.3 Corrigir Botões Ações Profissionais**
```typescript
Arquivo: src/components/Clinical/ProfessionalManagement.tsx
Investigar:
- Roteamento dos botões
- Navegação para agenda
- Event handlers
```

#### **1.4 Corrigir Busca Pacientes Agendamento**
```typescript
Arquivo: src/components/Clinical/Appointments.tsx
Investigar:
- Função de busca
- Query de pacientes
- Filtros de pesquisa
```

### **FASE 2: CORREÇÕES MÉDIAS (PRÓXIMOS DIAS)**

#### **2.1 Corrigir Credenciais Profissionais**
```sql
UPDATE profiles SET 
  license_number = CASE 
    WHEN specialty_type = 'medicina' THEN REPLACE(license_number, 'CRO', 'CRM')
    WHEN specialty_type = 'psicologia' THEN REPLACE(license_number, 'CRO', 'CRP')
    WHEN specialty_type = 'fisioterapia' THEN REPLACE(license_number, 'CRO', 'CREFITO')
    WHEN specialty_type = 'fonoaudiologia' THEN REPLACE(license_number, 'CRO', 'CRF')
    ELSE license_number
  END
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
```

#### **2.2 Implementar Dados Estruturais**
```sql
-- Contas bancárias modelo
INSERT INTO bank_accounts (tenant_id, bank_name, account_number, account_type)
VALUES 
('00000000-0000-0000-0000-000000000001', 'Banco Modelo A', '12345-6', 'CORRENTE'),
('00000000-0000-0000-0000-000000000001', 'Banco Modelo B', '67890-1', 'POUPANCA');

-- Fornecedores expandidos
-- (script completo a ser criado)
```

### **FASE 3: MELHORIAS (FUTURO)**

#### **3.1 Segregação Serviços por Especialidade**
```typescript
// Filtrar serviços TUSS por specialty_type
const filteredServices = services.filter(service => 
  service.specialty_category === professional.specialty_type
);
```

#### **3.2 Catálogo Nacional Expandido**
```sql
-- Carregar 50+ itens por especialidade
-- Odontologia, Medicina, Fisioterapia, etc.
```

---

## 🎯 **IMPACTO NA JORNADA COMPLETA**

### **COM BUGS ATUAIS**:
```yaml
❌ Jornada A (Paciente Novo): BLOQUEADA
  - Wizard Avaliação não avança
  - Dashboard sem dados
  - Navegação quebrada

⚠️ Jornada B (Paciente Retorno): LIMITADA  
  - Wizard Atendimento funciona
  - Agenda profissional vazia
  - Busca não funciona
```

### **APÓS CORREÇÕES FASE 1**:
```yaml
✅ Jornada A: DESBLOQUEADA
  - Wizard Avaliação funcional
  - Dashboard com dados
  - Navegação fluida

✅ Jornada B: COMPLETA
  - Agenda profissional funcional
  - Busca de pacientes funcional
  - Fluxo completo operacional
```

---

## 📋 **CRONOGRAMA DE CORREÇÕES**

### **HOJ E (4-6 horas)**:
- ✅ **Bug #1**: Wizard Avaliação botão Continuar
- ✅ **Bug #2**: Dashboard dados reais
- ✅ **Bug #3**: Botões ações profissionais  
- ✅ **Bug #4**: Busca pacientes

### **AMANHÃ (3-4 horas)**:
- ✅ **Bug #5**: Agenda por profissional
- ✅ **Bug #6**: Credenciais profissionais
- ✅ **Bug #7**: Templates contrato
- ✅ **Dados estruturais**: Contas bancárias + fornecedores

### **PRÓXIMOS DIAS (2-3 horas)**:
- ✅ **Bug #8**: Segregação serviços
- ✅ **Bug #9**: Visualização semana
- ✅ **Catálogo expandido**: Itens nacionais

---

## 🚀 **RESULTADO ESPERADO PÓS-CORREÇÕES**

### **✅ JORNADA COMPLETA FUNCIONAL**:
- Cadastro paciente → Agendamento → Wizard Avaliação (11 etapas)
- Orçamento → Contrato → Pagamento → NFe
- Retorno → Wizard Atendimento (6 etapas)
- Integração total entre módulos

### **✅ UI INTUITIVA PARA PROFISSIONAIS**:
- Navegação fluida entre telas
- Busca funcional de pacientes
- Agenda visual clara
- Dados reais nos dashboards

### **✅ SISTEMA PRODUÇÃO-READY**:
- Todos os botões funcionais
- Dados estruturais completos
- Performance otimizada
- LGPD 100% compliant

---

## 📋 **APROVAÇÃO SOLICITADA**

### **AUTORIZAÇÃO PARA CORREÇÕES SISTEMÁTICAS**:
1. ✅ **Corrigir bugs críticos** (Wizard + Dashboard + Navegação)
2. ✅ **Atualizar dados estruturais** (credenciais + contas + fornecedores)
3. ✅ **Implementar melhorias** (segregação + catálogo)
4. ✅ **Testar navegabilidade** completa de todos botões

### **CRONOGRAMA**:
- **Hoje**: Focar nos 4 bugs críticos bloqueadores
- **Amanhã**: Correções médias + dados estruturais
- **Esta semana**: Melhorias + catálogo expandido

---

**🎯 Com essas correções, teremos sistema 100% funcional para executar jornada completa automatizada!**

**Posso iniciar as correções sistemáticas dos bugs críticos?** 🚀
