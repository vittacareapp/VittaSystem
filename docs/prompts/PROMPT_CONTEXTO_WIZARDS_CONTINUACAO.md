# 🧙‍♂️ PROMPT DE CONTEXTO: Continuação Implementação Wizards VitaCare

## 📋 **CONTEXTO GERAL**

Você está continuando a implementação da **Sprint Wizards VitaCare** em um sistema odontológico multi-tenant. O projeto usa:

- **Frontend:** React 18 + TypeScript + Vite + Tailwind CSS
- **Backend:** Supabase (PostgreSQL + Auth + RLS)
- **Arquitetura:** Multi-tenant com isolamento por `tenant_id`
- **Padrões:** Componentes funcionais, hooks personalizados, validação robusta

## 🎯 **STATUS ATUAL (IMPLEMENTADO)**

### ✅ **WIZARD DE AVALIAÇÃO - ETAPAS 1-6 COMPLETAS:**

**Etapa 1:** `EtapaSelecaoPaciente.tsx` - Seleção de paciente (agenda do dia + busca)
**Etapa 2:** `EtapaComplementoCadastro.tsx` - Dados complementares do paciente
**Etapa 3:** `EtapaSelecaoAnamnese.tsx` - Seleção do tipo de anamnese (6 tipos)
**Etapa 4:** `EtapaPreenchimentoAnamnese.tsx` - Formulário dinâmico por tipo de anamnese
**Etapa 5:** `EtapaAberturaFicha.tsx` - Criação da ficha de avaliação estruturada
**Etapa 6:** `EtapaAvaliacaoOdontograma.tsx` - Interface de odontograma simplificada (90% - timeout na integração com AnatomicalTooth)

### ✅ **INFRAESTRUTURA COMPLETA:**

- ✅ Tabelas: `wizard_avaliacoes`, `wizard_atendimentos`, `fichas_avaliacao`
- ✅ Tipos TypeScript: `src/types/wizardAvaliacao.ts`
- ✅ Serviços: `src/services/wizardAvaliacaoService.ts`
- ✅ Navegação: Integrado em `Sidebar.tsx` e `App.tsx`
- ✅ Componente principal: `WizardAvaliacao.tsx` (estrutura de 11 etapas)

### ✅ **ARQUIVOS PRINCIPAIS EXISTENTES:**

```
src/components/Clinical/
├── WizardAvaliacao.tsx ✅ (estrutura completa)
├── Wizard/
│   ├── EtapaSelecaoPaciente.tsx ✅
│   ├── EtapaComplementoCadastro.tsx ✅
│   ├── EtapaSelecaoAnamnese.tsx ✅
│   ├── EtapaPreenchimentoAnamnese.tsx ✅
│   ├── EtapaAberturaFicha.tsx ✅
│   ├── EtapaAvaliacaoOdontograma.tsx ✅ (90%)
│   ├── EtapaDefinicaoTratamentos.tsx 🚧 (placeholder)
│   ├── EtapaGeracaoOrcamento.tsx 🚧 (placeholder)
│   ├── EtapaConversaoVenda.tsx 🚧 (placeholder)
│   ├── EtapaGeracaoContrato.tsx 🚧 (placeholder)
│   └── EtapaAgendamentoProcedimento.tsx 🚧 (placeholder)
```

## 🚧 **TAREFAS PENDENTES PRIORITÁRIAS**

### **FASE 3: ETAPAS 7-9 (TRATAMENTOS → VENDA)**

#### **Etapa 7: Definição de Tratamentos** 
- **Arquivo:** `src/components/Clinical/Wizard/EtapaDefinicaoTratamentos.tsx`
- **Funcionalidades:**
  - Listar achados do odontograma
  - Associar procedimentos TUSS/CBHPM por achado
  - Definir prioridades e sequência de tratamento
  - Interface drag-and-drop para ordenação
  - Integração com catálogo de serviços existente

#### **Etapa 8: Geração de Orçamento**
- **Arquivo:** `src/components/Clinical/Wizard/EtapaGeracaoOrcamento.tsx`
- **Funcionalidades:**
  - Calcular valores baseados nos tratamentos selecionados
  - Aplicar descontos e promoções
  - Gerar múltiplas opções de orçamento
  - Exportar PDF do orçamento
  - Integração com `QuoteManager.tsx` existente

#### **Etapa 9: Conversão em Venda**
- **Arquivo:** `src/components/Clinical/Wizard/EtapaConversaoVenda.tsx`
- **Funcionalidades:**
  - Apresentar orçamento ao paciente
  - Capturar aprovação/rejeição
  - Definir condições de pagamento
  - Integração com sistema de vendas existente
  - Workflow de aprovação interna

### **FASE 4: ETAPAS 10-11 (CONTRATO → AGENDAMENTO)**

#### **Etapa 10: Geração do Contrato**
- **Arquivo:** `src/components/Clinical/Wizard/EtapaGeracaoContrato.tsx`
- **Funcionalidades:**
  - Gerar contrato baseado na venda aprovada
  - Templates de contrato por tipo de tratamento
  - Assinatura digital integrada
  - Integração com `ContractTemplateManager.tsx`

#### **Etapa 11: Agendamento do 1º Procedimento**
- **Arquivo:** `src/components/Clinical/Wizard/EtapaAgendamentoProcedimento.tsx`
- **Funcionalidades:**
  - Agendar primeira sessão do tratamento
  - Verificar disponibilidade de profissionais
  - Integração com `Appointments.tsx` existente
  - Notificações automáticas

### **FASE 5: WIZARD DE ATENDIMENTO (6 ETAPAS)**

#### **Estrutura Nova:**
- **Arquivo principal:** `src/components/Clinical/WizardAtendimento.tsx`
- **Etapas:** 6 componentes em `src/components/Clinical/WizardAtendimento/`

#### **Etapas do Atendimento:**
1. **Preparação:** Checklist pré-atendimento
2. **Procedimento:** Registro do procedimento executado
3. **Materiais:** Controle de materiais utilizados
4. **Evolução:** Registro da evolução do tratamento
5. **Prescrições:** Medicamentos e orientações
6. **Finalização:** Próximos passos e agendamentos

## 🔧 **PADRÕES E INTEGRAÇÕES OBRIGATÓRIAS**

### **Componentes Existentes para Integrar:**
- `Odontogram.tsx` - Odontograma completo
- `Sales/QuoteManager.tsx` - Gestão de orçamentos
- `Contracts/ContractTemplateManager.tsx` - Templates de contrato
- `Clinical/Appointments.tsx` - Sistema de agendamentos
- `Financial/` - Módulos financeiros

### **Serviços Existentes:**
- `FinancialService` - Operações financeiras
- `ClinicalService` - Operações clínicas
- `TenantService` - Gestão multi-tenant

### **Padrões de Qualidade:**
- Validação com `Yup` ou validação customizada
- Estados de loading e erro
- Acessibilidade WCAG 2.1 AA
- Responsividade mobile-first
- Internacionalização PT-BR

## 🎯 **PRIORIDADES DE IMPLEMENTAÇÃO**

### **ORDEM SUGERIDA:**
1. **Corrigir Etapa 6** - Resolver timeout da integração com AnatomicalTooth
2. **Implementar Etapas 7-9** - Fluxo comercial (tratamentos → venda)
3. **Implementar Etapas 10-11** - Finalização (contrato → agendamento)
4. **Criar Wizard de Atendimento** - Novo wizard completo
5. **Testes integrados** - Validação E2E de todo o fluxo

### **COMANDOS ÚTEIS:**
```bash
# Verificar linter
npm run lint

# Executar desenvolvimento
npm run dev

# Build de produção
npm run build

# Verificar tipos TypeScript
npx tsc --noEmit
```

## 📊 **MÉTRICAS DE SUCESSO**

### **Critérios de Aceitação:**
- ✅ Todas as 11 etapas do Wizard de Avaliação funcionais
- ✅ Wizard de Atendimento completo (6 etapas)
- ✅ Integração com todos os módulos existentes
- ✅ Fluxo E2E: Paciente → Avaliação → Venda → Contrato → Agendamento
- ✅ Zero erros de linter
- ✅ Cobertura de validação 100%
- ✅ Interface responsiva e acessível

### **Testes Obrigatórios:**
- Fluxo completo de avaliação (11 etapas)
- Fluxo completo de atendimento (6 etapas)
- Integração entre wizards
- Persistência de dados
- Validações de formulário
- Estados de erro e loading

## 🚀 **COMANDO DE INÍCIO**

Quando iniciar o novo chat, use este comando para verificar o estado atual:

```bash
cd /Users/edersonraminelli/Applications/VittaSystem
find src/components/Clinical/Wizard -name "*.tsx" -exec echo "=== {} ===" \; -exec head -10 {} \;
```

## 📋 **CHECKLIST FINAL**

- [ ] Etapa 6: Corrigir integração AnatomicalTooth
- [ ] Etapa 7: Definição de Tratamentos
- [ ] Etapa 8: Geração de Orçamento  
- [ ] Etapa 9: Conversão em Venda
- [ ] Etapa 10: Geração do Contrato
- [ ] Etapa 11: Agendamento do Procedimento
- [ ] Wizard de Atendimento (6 etapas)
- [ ] Testes E2E completos
- [ ] Documentação final

---

**🎯 OBJETIVO:** Concluir 100% da implementação dos Wizards VitaCare com qualidade enterprise e integração completa com todos os módulos existentes.

**⏱️ ESTIMATIVA:** ~5-6 horas de desenvolvimento focado.

**🔥 STATUS:** 54% concluído, infraestrutura sólida, pronto para sprint final!
