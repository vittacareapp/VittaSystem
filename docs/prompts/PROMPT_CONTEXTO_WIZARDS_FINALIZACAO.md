# 📋 PROMPT DE CONTEXTO - FINALIZAÇÃO WIZARDS VITACARE
**Data**: 07/08/2025 | **Status**: 85% Completo | **Próxima Fase**: Etapas 10-11 + Wizard Atendimento

---

## 🎯 **OBJETIVO PRINCIPAL**
Finalizar a implementação completa dos Wizards VitaCare, corrigir erros de linter identificados e implementar o Wizard de Atendimento, mantendo qualidade enterprise e integração total com módulos existentes.

---

## 📊 **STATUS ATUAL DETALHADO**

### ✅ **ETAPAS CONCLUÍDAS E FUNCIONAIS (85%)**
- **Etapa 1-5**: Seleção Paciente → Cadastro → Anamnese → Ficha → Avaliação ✅
- **Etapa 6**: Avaliação Odontograma (integração AnatomicalTooth resolvida) ✅
- **Etapa 7**: Definição de Tratamentos (TUSS/CBHPM integrado) ✅
- **Etapa 8**: Geração de Orçamento (cálculos + QuoteManager) ✅
- **Etapa 9**: Conversão em Venda (aprovação + pagamento) ✅

### 🚧 **ETAPAS PENDENTES (15%)**
- **Etapa 10**: Geração do Contrato (integração ContractTemplateManager)
- **Etapa 11**: Agendamento do 1º Procedimento (integração Appointments)
- **Wizard de Atendimento**: 6 etapas completas (novo sistema)

---

## 🔧 **ARQUIVOS IMPLEMENTADOS E FUNCIONAIS**

### **Componentes Wizard Avaliação**
```
src/components/Clinical/Wizard/
├── EtapaAvaliacaoOdontograma.tsx    ✅ Implementado (integração Odontogram)
├── EtapaDefinicaoTratamentos.tsx    ✅ Implementado (catálogo TUSS)
├── EtapaGeracaoOrcamento.tsx        ✅ Implementado (cálculos financeiros)
├── EtapaConversaoVenda.tsx          ✅ Implementado (workflow aprovação)
├── EtapaGeracaoContrato.tsx         🚧 Placeholder (precisa implementar)
└── EtapaAgendamentoProcedimento.tsx 🚧 Placeholder (precisa implementar)
```

### **Integração Principal**
```
src/components/Clinical/WizardAvaliacao.tsx ✅ Funcionando com navegação
```

---

## 🚨 **ERROS DE LINTER CRÍTICOS IDENTIFICADOS**

### **ANÁLISE DETALHADA - 39 ERROS ENCONTRADOS**

#### **1. AnatomicalTooth.tsx (12 erros - CSS inline)**
```typescript
// ❌ PROBLEMA: CSS inline styles em múltiplas linhas (171, 190, 224, 244, 276, 297, 316, 352, 370, 389, 408, 453)
// SOLUÇÃO: Mover todos os styles para AnatomicalTooth.css ou usar classes CSS

// Exemplo do erro:
style={{ cursor: 'pointer' }}  // ❌ Linha 171, 190, etc.

// Correção necessária:
className="tooth-surface-clickable"  // ✅ Usar classe CSS
```

#### **2. ProfessionalManagement.tsx (7 erros - Acessibilidade)**
```typescript
// ❌ PROBLEMA: Form elements sem labels adequados (linhas 520, 558, 648, 718, 731)
<input type="text" />  // ❌ Sem title/placeholder

// ❌ PROBLEMA: Select sem accessible name (linhas 593, 632)  
<select>...</select>   // ❌ Sem title attribute

// ✅ CORREÇÃO NECESSÁRIA:
<input 
  type="text" 
  title="Nome do profissional"
  placeholder="Digite o nome"
  aria-label="Nome do profissional"
/>
<select title="Selecione a especialidade" aria-label="Especialidade">
```

#### **3. OrthodonticTreatments.tsx (6 erros - CSS + Acessibilidade)**
```typescript
// ❌ PROBLEMA: CSS inline (linha 336)
style={{ display: 'flex' }}  // ❌ CSS inline

// ❌ PROBLEMA: Form elements sem labels (linhas 484, 497)
<input type="date" />  // ❌ Sem title/placeholder

// ❌ PROBLEMA: Select sem accessible name (linhas 217, 416, 435)
<select>...</select>   // ❌ Sem title

// ✅ CORREÇÃO:
className="flex-container"  // CSS externo
<input type="date" title="Data do tratamento" />
<select title="Status do tratamento" aria-label="Status">
```

#### **4. PatientDetailView.tsx (14 erros - Acessibilidade)**
```typescript
// ❌ PROBLEMA: Button sem texto discernível (linha 328)
<button><Icon /></button>  // ❌ Só ícone, sem title

// ❌ PROBLEMA: 13 Form elements sem labels (linhas 475, 491, 507, 523, 538, 553, 576, 595, 622, 641, 660, 679, 697)
<input type="text" />  // ❌ Sem title/placeholder/aria-label

// ✅ CORREÇÃO NECESSÁRIA:
<button title="Editar paciente" aria-label="Editar paciente">
  <Edit className="h-4 w-4" />
</button>

<input 
  type="text"
  title="Nome do paciente"
  placeholder="Digite o nome completo"
  aria-label="Nome do paciente"
/>
```

### **PRIORIDADE 2: Componentes Wizard**

#### **5. EtapaConversaoVenda.tsx (5 erros)**
```typescript
// Imports não utilizados
import { Calendar, User, Phone, Mail, Banknote } from 'lucide-react'; // ❌ ERRO
// Variável não usada
const selectedPayment = getSelectedPaymentOption(); // ❌ ERRO: linha 125
```

#### **6. EtapaDefinicaoTratamentos.tsx (3 erros)**
```typescript
// Imports não utilizados
import { ArrowUp, ArrowDown } from 'lucide-react'; // ❌ ERRO
// Parâmetro não usado
.map((treatment, index) => ( // ❌ ERRO: index não usado (linha 344)
```

#### **7. EtapaGeracaoOrcamento.tsx (2 erros)**
```typescript
// Função não usada
const formatDate = (dateString: string) => { // ❌ ERRO: linha 149
// Parâmetro não usado  
.map((treatment, index) => ( // ❌ ERRO: index não usado (linha 199)
```

---

## 📋 **PLANO DE AÇÃO DETALHADO**

### **FASE 1: CORREÇÃO CRÍTICA DE LINTER (2-3h)**

#### **1.1 AnatomicalTooth.tsx - 12 Erros CSS Inline**
```typescript
// AÇÃO: Criar/atualizar AnatomicalTooth.css
// Mover todos os styles inline para classes CSS:

.tooth-surface-clickable { cursor: pointer; }
.tooth-container { position: relative; }
.tooth-tooltip { position: absolute; z-index: 10; /* etc */ }

// Substituir em 12 locais:
style={{ cursor: 'pointer' }}  →  className="tooth-surface-clickable"
```

#### **1.2 ProfessionalManagement.tsx - 7 Erros Acessibilidade**
```typescript
// AÇÃO: Adicionar title, placeholder, aria-label em todos os form elements

// Linhas 520, 558, 648, 718, 731:
<input 
  type="text"
  title="Campo obrigatório"
  placeholder="Digite aqui..."
  aria-label="Descrição do campo"
/>

// Linhas 593, 632:
<select 
  title="Selecione uma opção"
  aria-label="Lista de opções"
>
```

#### **1.3 OrthodonticTreatments.tsx - 6 Erros CSS + Acessibilidade**
```typescript
// AÇÃO 1: Remover CSS inline (linha 336)
style={{ display: 'flex' }}  →  className="flex-container"

// AÇÃO 2: Corrigir form elements (linhas 484, 497)
<input type="date" title="Data do tratamento" />

// AÇÃO 3: Corrigir selects (linhas 217, 416, 435)  
<select title="Status" aria-label="Status do tratamento">
```

#### **1.4 PatientDetailView.tsx - 14 Erros Acessibilidade**
```typescript
// AÇÃO 1: Button com ícone (linha 328)
<button 
  title="Ação específica"
  aria-label="Descrição da ação"
>
  <Icon />
</button>

// AÇÃO 2: 13 Form elements (linhas 475-697)
// Cada input precisa de title + placeholder + aria-label
<input 
  type="text"
  title="Nome completo do paciente"
  placeholder="Digite o nome completo"
  aria-label="Nome completo do paciente"
/>
```

#### **1.5 Correções Adicionais (Componentes Wizard)**
```typescript
// EtapaConversaoVenda.tsx: remover imports não utilizados
import { Calendar, User, Phone, Mail, Banknote } from 'lucide-react'; // ❌

// EtapaDefinicaoTratamentos.tsx: remover imports não utilizados  
import { ArrowUp, ArrowDown } from 'lucide-react'; // ❌

// EtapaGeracaoOrcamento.tsx: remover função não usada
const formatDate = (dateString: string) => { // ❌
```

### **FASE 2: IMPLEMENTAÇÃO ETAPAS 10-11 (2-3h)**

#### **2.1 Etapa 10: Geração do Contrato**
```typescript
// Arquivo: EtapaGeracaoContrato.tsx
- Integração com ContractTemplateManager.tsx existente
- Seleção de templates dinâmicos
- Preenchimento automático de variáveis
- Assinatura digital (integração DigitalSignatureModal)
- Geração de PDF do contrato
- Workflow de aprovação
```

#### **2.2 Etapa 11: Agendamento do 1º Procedimento**
```typescript
// Arquivo: EtapaAgendamentoProcedimento.tsx  
- Integração com Appointments.tsx existente
- Verificação de disponibilidade de profissionais
- Seleção de data/hora automática
- Notificações automáticas (paciente + profissional)
- Integração com ProfessionalSchedule.tsx
- Confirmação de agendamento
```

### **FASE 3: WIZARD DE ATENDIMENTO (3-4h)**

#### **3.1 Estrutura Base**
```typescript
// Criar: src/components/Clinical/WizardAtendimento.tsx
// Criar: src/components/Clinical/WizardAtendimento/
├── EtapaPreparacao.tsx           // Setup sala, materiais, paciente
├── EtapaProcedimento.tsx         // Execução do tratamento
├── EtapaMateriais.tsx            // Registro de materiais usados
├── EtapaEvolucao.tsx             // Anotações clínicas
├── EtapaPrescricoes.tsx          // Medicamentos, orientações
└── EtapaFinalizacao.tsx          // Próximos passos, retorno
```

#### **3.2 Integração com Módulos Existentes**
- **Appointments.tsx**: status do agendamento
- **PatientDetailView.tsx**: histórico do paciente
- **ServicesCatalog.tsx**: procedimentos realizados
- **Odontogram.tsx**: atualização de condições
- **FinancialService**: cobrança de procedimentos

### **FASE 4: TESTES E VALIDAÇÃO (1h)**

#### **4.1 Testes E2E**
```bash
# Fluxo completo de teste
1. Seleção de Paciente → Cadastro → Anamnese
2. Ficha → Odontograma → Tratamentos  
3. Orçamento → Venda → Contrato → Agendamento
4. Atendimento: Preparação → Execução → Finalização
```

#### **4.2 Verificações Finais**
- Build sem erros: `npm run build`
- Linter 100% limpo: `npm run lint`
- Testes unitários: `npm test`
- Responsividade mobile

---

## 🔗 **INTEGRAÇÕES OBRIGATÓRIAS**

### **Módulos Existentes para Integrar**
1. **ContractTemplateManager.tsx** → Etapa 10
2. **Appointments.tsx** → Etapa 11
3. **ProfessionalSchedule.tsx** → Etapa 11
4. **DigitalSignatureModal.tsx** → Etapa 10
5. **FinancialService** → Todas as etapas
6. **Odontogram.tsx** → Wizard Atendimento

### **Serviços Disponíveis**
- `FinancialService`: CRUD completo
- `WizardAvaliacaoService`: gestão de estado
- `CEPService`: validações
- `SecurityUtils`: auditoria e logs

---

## 📐 **PADRÕES E QUALIDADE**

### **Código Enterprise Obrigatório**
- **TypeScript**: 100% tipado, zero `any`
- **ESLint**: Zero erros e warnings
- **Acessibilidade**: WCAG 2.1 AA completa
- **Responsividade**: Mobile-first design
- **Testes**: Cobertura mínima 80%

### **Padrões de UI/UX**
- **Design System**: Consistente com Apple-level
- **Estados**: Loading, error, success tratados
- **Validações**: Em tempo real
- **Feedback**: Visual para todas as ações
- **Performance**: Lazy loading quando necessário

---

## 📊 **ESTRUTURA DE DADOS**

### **Interfaces TypeScript Existentes**
```typescript
// src/types/wizardAvaliacao.ts
- WizardAvaliacaoData: estado completo do wizard
- ContractGeneration: dados do contrato (Etapa 10)
- ProcedureScheduling: dados do agendamento (Etapa 11)
- TreatmentPlan, BudgetData, SaleConversion: já implementados
```

### **Supabase Tables**
```sql
-- Tabelas já existentes e funcionais
- patients, professionals, appointments
- odontogram_entries, services, quotes  
- contracts, contract_templates
- wizard_evaluation_sessions (dados persistidos)
```

---

## 🎯 **MÉTRICAS DE SUCESSO**

### **Qualidade Técnica**
- [ ] Build sem erros (npm run build)
- [ ] Linter 100% limpo (0 erros, 0 warnings)
- [ ] TypeScript sem `any` types
- [ ] Acessibilidade WCAG 2.1 AA
- [ ] Cobertura de testes > 80%

### **Funcionalidade**
- [ ] Fluxo E2E completo funcionando
- [ ] Integrações com módulos existentes
- [ ] Persistência de dados no Supabase
- [ ] Estados de loading/error tratados
- [ ] Validações em tempo real

### **UX/UI**
- [ ] Design consistente e responsivo
- [ ] Feedback visual em todas as ações
- [ ] Navegação fluida entre etapas
- [ ] Performance otimizada
- [ ] Usabilidade testada

---

## 🚀 **COMANDOS ÚTEIS**

```bash
# Desenvolvimento
npm run dev              # Servidor desenvolvimento
npm run build           # Build produção
npm run lint            # Verificar erros linter
npm run lint:fix        # Corrigir erros automáticos

# Testes
npm test                # Testes unitários
npm run test:e2e        # Testes end-to-end

# Supabase
npx supabase start      # Iniciar local
npx supabase status     # Verificar status
```

---

## 📝 **NOTAS IMPORTANTES**

1. **Prioridade Absoluta**: Corrigir erros de linter antes de implementar novas funcionalidades
2. **Integração**: Sempre reutilizar componentes existentes, nunca recriar
3. **Qualidade**: Manter padrão enterprise em 100% do código
4. **Performance**: Considerar lazy loading para componentes pesados
5. **Acessibilidade**: Testar com screen readers e navegação por teclado
6. **Mobile**: Testar em dispositivos reais, não apenas desktop
7. **Dados**: Validar persistência no Supabase em todas as etapas
8. **Logs**: Implementar auditoria completa das ações do usuário

---

## 📋 **CHECKLIST DETALHADO PARA PRÓXIMO CHAT**

### **🚨 PRIORIDADE CRÍTICA: Correção de Linter (39 erros)**

#### **AnatomicalTooth.tsx** (12 erros)
- [ ] Criar/atualizar AnatomicalTooth.css com classes para cursor: pointer
- [ ] Substituir 12 ocorrências de style={{}} por className
- [ ] Testar funcionalidade do componente após mudanças

#### **ProfessionalManagement.tsx** (7 erros)  
- [ ] Adicionar title/placeholder em inputs (linhas 520, 558, 648, 718, 731)
- [ ] Adicionar title/aria-label em selects (linhas 593, 632)
- [ ] Testar acessibilidade com screen reader

#### **OrthodonticTreatments.tsx** (6 erros)
- [ ] Remover style={{ display: 'flex' }} da linha 336
- [ ] Adicionar title em inputs date (linhas 484, 497)  
- [ ] Adicionar title/aria-label em selects (linhas 217, 416, 435)

#### **PatientDetailView.tsx** (14 erros)
- [ ] Adicionar title/aria-label em button da linha 328
- [ ] Corrigir 13 form elements (linhas 475, 491, 507, 523, 538, 553, 576, 595, 622, 641, 660, 679, 697)
- [ ] Cada input precisa: title + placeholder + aria-label

#### **Componentes Wizard** (imports não utilizados)
- [ ] EtapaConversaoVenda.tsx: remover Calendar, User, Phone, Mail, Banknote
- [ ] EtapaDefinicaoTratamentos.tsx: remover ArrowUp, ArrowDown  
- [ ] EtapaGeracaoOrcamento.tsx: remover função formatDate não usada

### **🏗️ IMPLEMENTAÇÃO: Etapas 10-11**

#### **Etapa 10: Geração do Contrato**
- [ ] Integrar com ContractTemplateManager.tsx
- [ ] Seleção de templates dinâmicos
- [ ] Preenchimento automático de variáveis
- [ ] Integração DigitalSignatureModal.tsx
- [ ] Geração de PDF do contrato
- [ ] Workflow de aprovação

#### **Etapa 11: Agendamento do 1º Procedimento**  
- [ ] Integrar com Appointments.tsx
- [ ] Verificação disponibilidade profissionais
- [ ] Seleção automática de data/hora
- [ ] Notificações automáticas
- [ ] Integração ProfessionalSchedule.tsx
- [ ] Confirmação de agendamento

### **🆕 WIZARD DE ATENDIMENTO (6 etapas)**
- [ ] Criar WizardAtendimento.tsx principal
- [ ] EtapaPreparacao.tsx (setup sala/materiais)
- [ ] EtapaProcedimento.tsx (execução tratamento)
- [ ] EtapaMateriais.tsx (registro materiais)
- [ ] EtapaEvolucao.tsx (anotações clínicas)
- [ ] EtapaPrescricoes.tsx (medicamentos/orientações)
- [ ] EtapaFinalizacao.tsx (próximos passos)

### **✅ VALIDAÇÃO FINAL**
- [ ] npm run lint (0 erros, 0 warnings)
- [ ] npm run build (sucesso)
- [ ] Teste E2E completo do fluxo
- [ ] Verificação acessibilidade WCAG 2.1 AA
- [ ] Teste responsividade mobile
- [ ] Validação integração Supabase

---

## 🎊 **ESTADO ATUAL: 85% CONCLUÍDO**
**Estimativa atualizada para 100%**: 7-9 horas de desenvolvimento focado
- **Correção Linter**: 2-3h (39 erros específicos)
- **Etapas 10-11**: 2-3h (integrações complexas)  
- **Wizard Atendimento**: 3-4h (6 etapas novas)
- **Testes/Validação**: 1h (E2E + acessibilidade)

**Qualidade**: Enterprise-ready com padrões profissionais mantidos
**Bloqueadores**: 39 erros de linter devem ser corrigidos PRIMEIRO

---

## 📞 **PROMPT PARA O PRÓXIMO CHAT**

```
Continue a implementação dos Wizards VitaCare a partir deste contexto detalhado. 

PRIORIDADE ABSOLUTA: Corrija os 39 erros de linter identificados nos componentes anexados antes de qualquer nova implementação:

1. AnatomicalTooth.tsx (12 erros CSS inline)
2. ProfessionalManagement.tsx (7 erros acessibilidade)  
3. OrthodonticTreatments.tsx (6 erros CSS + acessibilidade)
4. PatientDetailView.tsx (14 erros acessibilidade)

Após linter 100% limpo, implemente:
- Etapas 10-11 do Wizard Avaliação
- Wizard de Atendimento completo (6 etapas)
- Testes E2E e validação final

Mantenha qualidade enterprise, integração total com módulos existentes, e acessibilidade WCAG 2.1 AA.

Meta: Wizards VitaCare 100% funcionais e production-ready.
```
