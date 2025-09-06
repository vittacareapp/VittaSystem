# 🏥 JORNADA COMPLETA DO PACIENTE NOVO - FLUXO INTEGRADO

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Documentar e testar o fluxo completo desde pré-cadastro até faturamento

---

## 🎯 VISÃO GERAL DA JORNADA

### **FLUXO PRINCIPAL**: Paciente Novo → Avaliação → Tratamentos → Vendas → Contratos → Faturamento

### **PERSONAS ENVOLVIDAS**:
- 👩‍💼 **Secretária**: Pré-cadastro, agendamento, formalização
- 👨‍⚕️ **Profissional**: Avaliação clínica, definição tratamentos
- 💼 **Vendas**: Orçamentos, contratos, fechamento
- 💰 **Financeiro**: Contas a receber, faturamento
- 📊 **Contábil**: Lançamentos automáticos, NFe

---

## 📋 ETAPAS DETALHADAS DA JORNADA

### **ETAPA 1: PRÉ-CADASTRO E AGENDAMENTO** 
**👩‍💼 Persona: SECRETÁRIA**

#### **1.1 Pré-cadastro Básico**
```yaml
Módulo: Pacientes
Ação: Novo Paciente (dados mínimos)
Campos Obrigatórios:
  - Nome completo
  - CPF
  - Telefone
  - Email (opcional)
  - Data nascimento
Status Inicial: "Pré-cadastro"
```

#### **1.2 Agendamento Primeira Consulta**
```yaml
Módulo: Agendamentos
Ação: Novo Agendamento
Dados:
  - Paciente: [selecionado do pré-cadastro]
  - Profissional: [escolha da secretária]
  - Serviço: "Consulta Inicial/Avaliação"
  - Data/Hora: [disponibilidade profissional]
  - Status: "Agendado"
Validações:
  - Profissional disponível
  - Paciente não pode ter consulta duplicada no dia
```

---

### **ETAPA 2: CHEGADA E ABERTURA DA FICHA**
**👩‍💼 Persona: SECRETÁRIA**

#### **2.1 Check-in do Paciente**
```yaml
Módulo: Agendamentos
Ação: Confirmar Chegada
Status: "Agendado" → "Em Atendimento"
Validações:
  - Horário dentro da tolerância (15min antes/depois)
  - Documentos conferidos
```

#### **2.2 Abertura Wizard Avaliação**
```yaml
Módulo: Wizard Avaliação
Ação: Iniciar Ficha de Avaliação
Dados Complementares:
  - Endereço completo
  - Profissão
  - Estado civil
  - Contato emergência
  - Convênio (se houver)
  - Histórico médico básico
Status Ficha: "Em Preenchimento"
Validade: Data atual + 1 ano
```

---

### **ETAPA 3: AVALIAÇÃO CLÍNICA PROFISSIONAL**
**👨‍⚕️ Persona: PROFISSIONAL**

#### **3.1 Recebimento do Paciente**
```yaml
Módulo: Wizard Avaliação
Status: "Em Preenchimento" → "Em Avaliação"
Profissional: Assume a ficha iniciada pela secretária
```

#### **3.2 Anamnese Especializada**
```yaml
Etapa: Anamnese por Especialidade
Dados Coletados:
  - Queixa principal
  - História doença atual
  - História médica pregressa
  - Medicamentos em uso
  - Alergias
  - Hábitos (fumo, álcool, etc.)
Especialidade Específica:
  - Odontologia: Higiene oral, dor, sensibilidade
  - Medicina: Sistemas orgânicos
  - Fisioterapia: Mobilidade, dor
```

#### **3.3 Exame Clínico**
```yaml
Etapa: Exame Físico/Clínico
Odontologia:
  - Odontograma interativo
  - Marcação de procedimentos por dente
  - Fotos intraorais (opcional)
Medicina:
  - Exame por sistemas
  - Sinais vitais
  - Achados físicos
Fisioterapia:
  - Avaliação postural
  - Testes funcionais
  - Amplitude movimento
```

#### **3.4 Diagnóstico e Plano Tratamento**
```yaml
Etapa: Diagnósticos e Tratamentos
Diagnósticos:
  - CID-10 principal
  - CIDs secundários
  - Classificação de risco
Tratamentos Necessários:
  - Lista de procedimentos TUSS
  - Prioridade (Alta/Média/Baixa)
  - Urgência (Imediato/30 dias/60 dias)
  - Estimativa sessões
  - Materiais necessários
```

---

### **ETAPA 4: GERAÇÃO AUTOMÁTICA DE ORÇAMENTO**
**🤖 Sistema: AUTOMÁTICO**

#### **4.1 Criação Pré-Venda**
```yaml
Trigger: Finalização diagnóstico no Wizard
Ação Automática: Criar orçamento
Módulo Destino: Vendas
Dados Orçamento:
  - Paciente: [dados da ficha]
  - Profissional: [quem fez avaliação]
  - Serviços: [procedimentos definidos]
  - Valores: [tabela TUSS + margem]
  - Validade: 30 dias
Status: "Orçamento Gerado"
```

#### **4.2 Formalização Consulta Realizada**
```yaml
Serviço Já Prestado: "Consulta Inicial"
Ação Automática:
  - Criar venda imediata
  - Gerar conta a receber
  - Lançamento contábil
  - Status: "Vendido - Realizado"
```

---

### **ETAPA 5: RETORNO À SECRETÁRIA**
**👩‍💼 Persona: SECRETÁRIA**

#### **5.1 Apresentação do Orçamento**
```yaml
Módulo: Vendas
Ação: Apresentar orçamento ao paciente
Opções Paciente:
  1. Aceitar tudo (fechamento imediato)
  2. Aceitar parcial (selecionar procedimentos)
  3. Recusar (orçamento fica em stand-by)
  4. Solicitar desconto (negociação)
```

#### **5.2 Cenário A: Fechamento Imediato**
```yaml
Se: Paciente aceita orçamento
Ação: Conversão Orçamento → Venda
Fluxo Automático:
  1. Gerar contrato
  2. Definir forma pagamento
  3. Criar contas a receber
  4. Gerar NFe (se aplicável)
  5. Lançamentos contábeis
  6. Liberar agendamentos futuros
Status: "Vendido - Contratado"
```

#### **5.3 Cenário B: Stand-by**
```yaml
Se: Paciente não decide no momento
Ação: Manter orçamento ativo
Status: "Orçamento - Aguardando Decisão"
Módulo: Vendas (para retomada posterior)
Prazo: 30 dias de validade
```

---

### **ETAPA 6: FORMALIZAÇÃO CONTRATUAL**
**💼 Persona: VENDAS (automático se fechamento imediato)**

#### **6.1 Geração de Contrato**
```yaml
Módulo: Contratos
Trigger: Aprovação do orçamento
Dados Contrato:
  - Template por especialidade
  - Serviços contratados
  - Valores e condições
  - Cronograma tratamento
  - Formas de pagamento
  - Cláusulas específicas
```

#### **6.2 Assinatura Digital**
```yaml
Processo: Assinatura Eletrônica
Signatários:
  - Paciente (obrigatório)
  - Responsável legal (se menor)
  - Profissional responsável
  - Representante clínica
Status: "Contrato Assinado"
```

---

### **ETAPA 7: INTEGRAÇÃO FINANCEIRA**
**💰 Persona: FINANCEIRO (automático)**

#### **7.1 Geração Contas a Receber**
```yaml
Trigger: Contrato assinado
Dados:
  - Valor total contratado
  - Forma pagamento escolhida
  - Datas vencimento
  - Juros/multa (se parcelado)
  - Centro de custo por profissional
Status: "A Receber - Ativo"
```

#### **7.2 Emissão NFe**
```yaml
Se: Valor > limite ou pessoa jurídica
Ação: Gerar NFe automaticamente
Dados:
  - Serviços contratados
  - Códigos TUSS
  - Alíquotas ISS
  - Retenções (se aplicável)
Status: "NFe Emitida"
```

---

### **ETAPA 8: LANÇAMENTOS CONTÁBEIS**
**📊 Persona: CONTÁBIL (automático)**

#### **8.1 Motor Contábil Automático**
```yaml
Trigger: Venda confirmada
Lançamentos:
  - Débito: Contas a Receber
  - Crédito: Receita de Serviços
  - Centro Custo: Por profissional
  - Centro Resultado: Por especialidade
Validação: Balancete sempre zerado
```

#### **8.2 Controle Tributário**
```yaml
Cálculos Automáticos:
  - ISS sobre serviços
  - Retenções (se aplicável)
  - Base cálculo Simples Nacional
  - Provisões tributárias
```

---

### **ETAPA 9: LIBERAÇÃO AGENDAMENTOS FUTUROS**
**👩‍💼 Persona: SECRETÁRIA + 👨‍⚕️ PROFISSIONAL**

#### **9.1 Habilitação Serviços**
```yaml
Regra: Só podem ser agendados serviços contratados
Módulo: Agendamentos
Validação:
  - Serviço existe no contrato ativo
  - Sessões ainda não utilizadas
  - Profissional habilitado para o serviço
```

#### **9.2 Agendamento Tratamentos**
```yaml
Processo: Agendamento sequencial
Critérios:
  - Prioridade definida na avaliação
  - Disponibilidade profissional
  - Preferência horário paciente
  - Sequência lógica tratamento
```

---

## 🔄 FLUXOS ALTERNATIVOS

### **FLUXO A: Retomada de Orçamento**
```yaml
Cenário: Paciente decide depois
Módulo: Vendas
Processo:
  1. Buscar orçamento em stand-by
  2. Verificar validade (30 dias)
  3. Reapresentar condições
  4. Se aceito: seguir Etapa 6
  5. Se vencido: gerar novo orçamento
```

### **FLUXO B: Alteração de Contrato**
```yaml
Cenário: Paciente quer adicionar/remover serviços
Módulo: Contratos
Processo:
  1. Gerar aditivo contratual
  2. Recalcular valores
  3. Ajustar contas a receber
  4. Nova assinatura digital
  5. Lançamentos contábeis complementares
```

### **FLUXO C: Cancelamento**
```yaml
Cenário: Paciente desiste
Módulo: Vendas/Contratos
Processo:
  1. Cancelar orçamento/contrato
  2. Estornar contas a receber
  3. Lançamentos contábeis estorno
  4. Bloquear agendamentos futuros
  5. Manter histórico auditoria
```

---

## 🧪 PONTOS CRÍTICOS PARA TESTE

### **TESTES OBRIGATÓRIOS**:

#### **1. Integridade dos Dados**
- ✅ Dados não se perdem entre etapas
- ✅ Ficha de avaliação persiste por 1 ano
- ✅ Vínculo paciente→ficha→orçamento→contrato

#### **2. Automações**
- ✅ Orçamento gerado automaticamente
- ✅ Consulta faturada imediatamente
- ✅ Lançamentos contábeis corretos
- ✅ NFe emitida quando necessário

#### **3. Validações de Negócio**
- ✅ Só agenda serviços contratados
- ✅ Profissional só vê suas fichas
- ✅ Valores batem em todos módulos
- ✅ Prazos respeitados

#### **4. Permissões**
- ✅ Secretária: pré-cadastro, agendamento
- ✅ Profissional: avaliação, diagnóstico
- ✅ Vendas: orçamentos, contratos
- ✅ Admin: acesso total

#### **5. Auditoria**
- ✅ Log de todas alterações
- ✅ Histórico de status
- ✅ Rastreabilidade completa
- ✅ Backup automático

---

## 📊 MÉTRICAS DE SUCESSO

### **KPIs da Jornada**:
- ⏱️ Tempo médio pré-cadastro → contrato: < 45min
- 💰 Taxa conversão orçamento → venda: > 70%
- 🔄 Zero perda de dados entre etapas
- 📋 100% dos contratos com NFe (quando aplicável)
- ⚖️ Balancete sempre equilibrado

---

## 🎯 VALIDAÇÃO FINAL

### **CRITÉRIOS DE APROVAÇÃO**:
1. ✅ Fluxo completo executável sem intervenção manual
2. ✅ Todas integrações funcionando
3. ✅ Dados consistentes em todos módulos
4. ✅ Permissões respeitadas
5. ✅ Performance adequada (< 3s por etapa)
6. ✅ Auditoria completa
7. ✅ Rollback possível em caso de erro

---

**📋 Documentação para Aprovação**  
**🎯 Próximo Passo**: Após aprovação, criar testes automatizados E2E para toda a jornada  
**⏱️ Estimativa Teste**: 15-20 cenários automatizados cobrindo fluxo principal + alternativos

---

**Aguardando sua aprovação para prosseguir com a implementação dos testes automatizados desta jornada integrada! 🚀**
