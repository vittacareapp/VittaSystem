# 🏥 JORNADAS DUAIS - PACIENTE NOVO vs PACIENTE RETORNO

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Documentar as duas jornadas distintas e criar testes para ambas

---

## 🎯 **VISÃO GERAL DAS JORNADAS**

### **JORNADA A**: 🆕 **PACIENTE NOVO** (Primeira vez na clínica)
### **JORNADA B**: 🔄 **PACIENTE RETORNO** (Já contratou serviços)

---

## 🆕 **JORNADA A: PACIENTE NOVO - PRIMEIRA CONSULTA**

### **🎯 OBJETIVO**: Avaliação completa → Contratação → Agendamento futuro

### **📋 FLUXO DETALHADO**:

#### **ETAPA A1: PRÉ-CADASTRO E AGENDAMENTO**
**👩‍💼 Persona: SECRETÁRIA**
```yaml
Módulo: Pacientes
Ação: Novo Paciente
Dados Mínimos:
  - Nome, CPF, telefone, email
  - Status: "Pré-cadastro"
  
Módulo: Agendamentos  
Ação: Nova Consulta
Serviço: "Consulta Inicial/Avaliação"
Status: "Agendado"
```

#### **ETAPA A2: WIZARD DE AVALIAÇÃO COMPLETO**
**👨‍⚕️ Persona: PROFISSIONAL**
```yaml
Módulo: Wizard Avaliação (11 etapas)
Fluxo:
  1. Seleção paciente
  2. Complemento cadastro
  3. Seleção anamnese
  4. Preenchimento anamnese
  5. Abertura ficha (validade 1 ano)
  6. Odontograma/exame clínico
  7. Definição tratamentos
  8. Geração orçamento automático
  9. Conversão venda (consulta já realizada)
  10. Geração contrato
  11. Agendamento 1º procedimento

Resultado: Paciente avaliado + serviços contratados
```

#### **ETAPA A3: FORMALIZAÇÃO E INTEGRAÇÃO**
**👩‍💼 Persona: SECRETÁRIA + 🤖 Sistema**
```yaml
Automações Disparadas:
  ✅ Consulta faturada imediatamente
  ✅ Orçamento gerado e apresentado
  ✅ Contrato assinado digitalmente
  ✅ Contas a receber criadas
  ✅ NFe emitida (se aplicável)
  ✅ Lançamentos contábeis automáticos
  ✅ Agendamentos futuros liberados

Status Final: "Paciente Ativo - Serviços Contratados"
```

---

## 🔄 **JORNADA B: PACIENTE RETORNO - EXECUÇÃO DE SERVIÇOS**

### **🎯 OBJETIVO**: Atender serviços contratados + possível venda adicional

### **📋 REGRA DE ACESSO**:
```yaml
Pré-requisitos para Wizard Atendimento:
✅ Paciente passou por Wizard Avaliação completo
✅ Possui ficha de avaliação válida (< 1 ano)
✅ Tem serviços contratados ativos
✅ Agendamento é para serviço contratado

OU

✅ Serviço de urgência (exceção)
```

### **📋 FLUXO DETALHADO**:

#### **ETAPA B1: CHEGADA PARA ATENDIMENTO**
**👩‍💼 Persona: SECRETÁRIA**
```yaml
Módulo: Agendamentos
Validação:
  - Paciente tem serviços contratados ✅
  - Agendamento é para serviço válido ✅
  - Ficha de avaliação ativa ✅
  
Ação: Check-in
Status: "Em Atendimento"
```

#### **ETAPA B2: WIZARD DE ATENDIMENTO COMPLETO**
**👨‍⚕️ Persona: PROFISSIONAL**
```yaml
Módulo: Wizard Atendimento (6 etapas)
Fluxo:
  0. Seleção agendamento (filtrado: só serviços contratados)
  1. Preparação (sala, materiais, paciente)
  2. Procedimento (execução + timer + registro)
  3. Materiais (baixa estoque + custos)
  4. Evolução (prontuário + próximos passos)
  5. Prescrições (medicamentos + orientações)
  6. Finalização (pagamento + próximo agendamento)

Resultado: Serviço executado + prontuário atualizado
```

#### **ETAPA B3: VENDA ADICIONAL (OPCIONAL)**
**👨‍⚕️ Persona: PROFISSIONAL + 💼 Vendas**
```yaml
Cenário: Durante atendimento, identifica nova necessidade
Ação: Indicar novos tratamentos
Fluxo:
  1. Profissional adiciona novos serviços necessários
  2. Sistema gera orçamento complementar
  3. Apresenta ao paciente
  4. Se aceito: Gera aditivo contratual
  5. Novo contrato + condições específicas
  6. Integração financeira adicional

Resultado: Contrato expandido + novos serviços
```

#### **ETAPA B4: FINALIZAÇÃO E INTEGRAÇÃO**
**🤖 Sistema: AUTOMÁTICO**
```yaml
Automações:
  ✅ Serviço executado baixado do contrato
  ✅ Materiais baixados do estoque
  ✅ Custos calculados automaticamente
  ✅ Prontuário atualizado
  ✅ Prescrições geradas
  ✅ Próximo agendamento (se necessário)
  ✅ Lançamentos contábeis (custo + receita)
  ✅ Auditoria completa registrada

Status Final: "Serviço Executado - Contrato Atualizado"
```

---

## 🧪 **CENÁRIOS DE TESTE ESPECÍFICOS**

### **🆕 TESTE JORNADA A: PACIENTE NOVO**

#### **Cenário A1: Fluxo Completo Primeira Consulta**
```yaml
Persona: Secretária → Profissional → Sistema
Dados Entrada:
  - Paciente: Novo (não existe no sistema)
  - Tipo: Primeira consulta
  - Objetivo: Avaliação + contratação

Passos Teste:
  1. Secretária: Cadastro paciente novo
  2. Secretária: Agendamento "Consulta Inicial"
  3. Secretária: Check-in no dia/hora
  4. Profissional: Wizard Avaliação (11 etapas)
  5. Sistema: Orçamento gerado automaticamente
  6. Secretária: Apresenta orçamento
  7. Paciente: Aceita (fechamento imediato)
  8. Sistema: Contrato + NFe + contas a receber
  9. Secretária: Agenda primeiro procedimento

Validações:
  ✅ Ficha avaliação criada (validade 1 ano)
  ✅ Consulta faturada imediatamente
  ✅ Orçamento baseado em diagnósticos
  ✅ Contrato assinado digitalmente
  ✅ Lançamentos contábeis corretos
  ✅ Próximos agendamentos liberados
```

#### **Cenário A2: Orçamento em Stand-by**
```yaml
Diferença: Paciente não decide no momento
Resultado: 
  ✅ Orçamento fica ativo no módulo Vendas
  ✅ Validade: 30 dias
  ✅ Status: "Aguardando Decisão"
  ✅ Retomada posterior possível
```

### **🔄 TESTE JORNADA B: PACIENTE RETORNO**

#### **Cenário B1: Atendimento de Serviço Contratado**
```yaml
Persona: Secretária → Profissional → Sistema
Dados Entrada:
  - Paciente: Existente com ficha válida
  - Serviços: Contratados e ativos
  - Tipo: Execução de tratamento

Passos Teste:
  1. Secretária: Check-in paciente retorno
  2. Profissional: Wizard Atendimento (6 etapas)
     - Seleção: Só agendamentos de serviços contratados
     - Preparação: Sala + materiais específicos
     - Procedimento: Execução + timer
     - Materiais: Baixa automática estoque
     - Evolução: Atualiza prontuário
     - Finalização: Próximo agendamento
  3. Sistema: Integrações automáticas

Validações:
  ✅ Só aparece se tem serviços contratados
  ✅ Ficha avaliação válida (<1 ano)
  ✅ Serviços baixados do contrato
  ✅ Estoque atualizado automaticamente
  ✅ Prontuário complementado
  ✅ Custos calculados corretamente
```

#### **Cenário B2: Venda Adicional Durante Atendimento**
```yaml
Diferença: Profissional identifica nova necessidade
Fluxo Adicional:
  1. Durante Wizard Atendimento, profissional adiciona novos serviços
  2. Sistema gera orçamento complementar
  3. Apresenta ao paciente
  4. Se aceito: Gera aditivo contratual
  5. Condições específicas de pagamento
  6. Integração financeira adicional

Validações:
  ✅ Aditivo vinculado ao contrato original
  ✅ Novas condições de pagamento
  ✅ Lançamentos contábeis separados
  ✅ Auditoria do aditivo
```

#### **Cenário B3: Serviço de Urgência**
```yaml
Exceção: Paciente sem avaliação prévia
Critério: Urgência médica/odontológica
Fluxo:
  1. Secretária: Marca como "Urgência"
  2. Profissional: Acesso direto Wizard Atendimento
  3. Sistema: Cria ficha avaliação simplificada
  4. Execução normal do atendimento
  5. Pós-atendimento: Sugere avaliação completa

Validações:
  ✅ Acesso liberado por urgência
  ✅ Ficha simplificada criada
  ✅ Fluxo normal mantido
  ✅ Sugestão avaliação completa
```

---

## 📊 **DADOS NECESSÁRIOS PARA TESTES**

### **🆕 PACIENTE NOVO (Jornada A)**:
```yaml
Dados Teste:
  - Nome: "Paciente Teste Novo A"
  - CPF: "000.000.001-91"
  - Email: "pacientenovoA@tenantdemo.local"
  - Status: Não existe no sistema
  - Objetivo: Primeira consulta
```

### **🔄 PACIENTE RETORNO (Jornada B)**:
```yaml
Dados Teste:
  - Paciente: Usar "Paciente Demo 1" (já existe)
  - Ficha Avaliação: Válida e ativa
  - Serviços Contratados: 2-3 procedimentos
  - Agendamento: Para serviço específico contratado
  - Objetivo: Executar tratamento
```

---

## 🎯 **VALIDAÇÕES CRÍTICAS**

### **REGRAS DE NEGÓCIO**:
```yaml
Wizard Atendimento só aparece SE:
✅ Paciente tem ficha avaliação válida (<1 ano)
✅ Possui serviços contratados ativos
✅ Agendamento é para serviço contratado
OU
✅ Marcado como "Urgência" (exceção)
```

### **INTEGRAÇÕES OBRIGATÓRIAS**:
```yaml
Durante Wizard Atendimento:
✅ Baixa serviço do contrato ativo
✅ Atualiza estoque de materiais
✅ Registra custos reais
✅ Atualiza prontuário eletrônico
✅ Calcula margem (receita - custo)
✅ Agenda próximo procedimento (se necessário)
```

### **VENDA ADICIONAL**:
```yaml
Se profissional identifica nova necessidade:
✅ Gera orçamento complementar
✅ Cria aditivo contratual
✅ Condições específicas de pagamento
✅ Integração financeira separada
✅ Auditoria do aditivo
```

---

## 🧪 **PLANO DE TESTES EXECUTIVOS**

### **📅 TESTE 1: JORNADA PACIENTE NOVO (45 min)**
```yaml
Objetivo: Validar fluxo primeira consulta completo
Cobertura:
  ✅ Cadastro → Agendamento → Avaliação
  ✅ Orçamento → Contrato → Faturamento
  ✅ Integração todos os módulos
  ✅ Liberação agendamentos futuros
```

### **📅 TESTE 2: JORNADA PACIENTE RETORNO (30 min)**
```yaml
Objetivo: Validar execução serviços contratados
Cobertura:
  ✅ Validação pré-requisitos
  ✅ Wizard Atendimento completo
  ✅ Baixa estoque + custos
  ✅ Atualização prontuário
  ✅ Próximo agendamento
```

### **📅 TESTE 3: VENDA ADICIONAL (20 min)**
```yaml
Objetivo: Validar aditivo contratual
Cobertura:
  ✅ Identificação nova necessidade
  ✅ Orçamento complementar
  ✅ Aditivo contratual
  ✅ Integração financeira
```

### **📅 TESTE 4: SERVIÇO URGÊNCIA (15 min)**
```yaml
Objetivo: Validar exceção de urgência
Cobertura:
  ✅ Acesso sem avaliação prévia
  ✅ Ficha simplificada
  ✅ Atendimento normal
  ✅ Sugestão avaliação completa
```

---

## 🎯 **IMPLEMENTAÇÃO DOS TESTES**

### **TESTE A: PACIENTE NOVO - COMPLETO**
```typescript
test('JORNADA A: Paciente Novo - Primeira Consulta Completa', async ({ page }) => {
  console.log('🆕 TESTANDO JORNADA PACIENTE NOVO...');
  
  // Login como admin
  await loginAsAdmin(page);
  
  // ETAPA 1: Cadastro paciente novo
  await page.click('button:has-text("Pacientes")');
  await page.click('[data-testid="new-patient-button"]');
  
  await fillPatientForm(page, {
    firstName: 'Paciente Teste',
    lastName: 'Novo A',
    email: 'pacientenovoA@tenantdemo.local',
    cpf: '000.000.001-91',
    phone: '(11) 99999-0001'
  });
  
  await page.click('[data-testid="save-patient"]');
  await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
  
  // ETAPA 2: Agendamento primeira consulta
  await page.click('button:has-text("Agendar")');
  await page.click('[data-testid="new-appointment"]');
  
  await fillAppointmentForm(page, {
    patient: 'Paciente Teste Novo A',
    service: 'Consulta Inicial',
    date: tomorrow(),
    time: '14:00',
    professional: 'Dr. Dentista Demo'
  });
  
  await page.click('[data-testid="save-appointment"]');
  
  // ETAPA 3: Wizard Avaliação (11 etapas)
  await page.click('button:has-text("Wizard Avaliação")');
  
  // Simular percorrer todas as 11 etapas
  for (let step = 1; step <= 11; step++) {
    await fillWizardAvaliacaoStep(page, step);
    if (step < 11) {
      await page.click('[data-testid="next-step"]');
    }
  }
  
  await page.click('[data-testid="finish-evaluation"]');
  
  // VALIDAÇÕES FINAIS
  await expect(page.locator('[data-testid="evaluation-completed"]')).toBeVisible();
  await expect(page.locator('[data-testid="quote-generated"]')).toBeVisible();
  await expect(page.locator('[data-testid="contract-ready"]')).toBeVisible();
  
  console.log('✅ Jornada Paciente Novo concluída com sucesso');
});
```

### **TESTE B: PACIENTE RETORNO - ATENDIMENTO**
```typescript
test('JORNADA B: Paciente Retorno - Execução Serviços Contratados', async ({ page }) => {
  console.log('🔄 TESTANDO JORNADA PACIENTE RETORNO...');
  
  await loginAsAdmin(page);
  
  // PRÉ-REQUISITO: Verificar paciente tem serviços contratados
  await page.click('button:has-text("Pacientes")');
  
  // Selecionar paciente existente com contratos
  await page.click('[data-testid="patient-row"]:has-text("Paciente Demo 1")');
  
  // Verificar se tem serviços contratados
  const hasContracts = await page.locator('[data-testid="active-contracts"]').isVisible();
  expect(hasContracts).toBe(true);
  
  // ETAPA 1: Wizard Atendimento
  await page.click('button:has-text("Wizard Atendimento")');
  
  // Deve aparecer seleção de agendamentos (só serviços contratados)
  await expect(page.locator('text=Selecionar Agendamento')).toBeVisible();
  
  // Verificar se só mostra agendamentos válidos
  const appointmentCount = await page.locator('[class*="appointment-card"]').count();
  console.log(`📅 Agendamentos válidos encontrados: ${appointmentCount}`);
  
  if (appointmentCount > 0) {
    // Selecionar primeiro agendamento
    await page.click('[class*="appointment-card"]:first-child');
    
    // ETAPA 2: Percorrer 6 etapas do atendimento
    for (let step = 1; step <= 6; step++) {
      await fillWizardAtendimentoStep(page, step);
      if (step < 6) {
        await page.click('[data-testid="next-step"]');
      }
    }
    
    // ETAPA 3: Finalização
    await page.click('[data-testid="finish-attendance"]');
    
    // VALIDAÇÕES
    await expect(page.locator('[data-testid="attendance-completed"]')).toBeVisible();
    await expect(page.locator('[data-testid="service-executed"]')).toBeVisible();
    await expect(page.locator('[data-testid="inventory-updated"]')).toBeVisible();
  }
  
  console.log('✅ Jornada Paciente Retorno concluída com sucesso');
});
```

### **TESTE C: VENDA ADICIONAL DURANTE ATENDIMENTO**
```typescript
test('CENÁRIO C: Venda Adicional Durante Atendimento', async ({ page }) => {
  console.log('💰 TESTANDO VENDA ADICIONAL...');
  
  await loginAsAdmin(page);
  
  // Iniciar atendimento normal
  await startWizardAtendimento(page, 'Paciente Demo 1');
  
  // Durante etapa 4 (Evolução), identificar nova necessidade
  await navigateToStep(page, 4);
  
  // Profissional adiciona nova necessidade
  await page.click('[data-testid="add-additional-service"]');
  await page.selectOption('[data-testid="new-service"]', 'Restauração Adicional');
  await page.fill('[data-testid="service-justification"]', 'Cárie identificada durante procedimento');
  
  // Sistema gera orçamento complementar
  await page.click('[data-testid="generate-additional-quote"]');
  await expect(page.locator('[data-testid="additional-quote"]')).toBeVisible();
  
  // Simular aprovação do paciente
  await page.click('[data-testid="approve-additional-service"]');
  
  // Sistema deve gerar aditivo contratual
  await expect(page.locator('[data-testid="contract-addendum"]')).toBeVisible();
  
  // Finalizar atendimento com serviço adicional
  await finishWizardAtendimento(page);
  
  // VALIDAÇÕES
  await expect(page.locator('[data-testid="original-service-completed"]')).toBeVisible();
  await expect(page.locator('[data-testid="additional-service-contracted"]')).toBeVisible();
  await expect(page.locator('[data-testid="addendum-signed"]')).toBeVisible();
  
  console.log('✅ Venda adicional validada com sucesso');
});
```

---

## 🔒 **VALIDAÇÕES DE SEGURANÇA**

### **REGRAS DE ACESSO WIZARD ATENDIMENTO**:
```typescript
// Validação obrigatória antes de carregar wizard
const canAccessWizardAtendimento = async (patientId: string) => {
  // Verificar ficha de avaliação válida
  const evaluationFile = await getPatientEvaluationFile(patientId);
  const isValid = evaluationFile && 
                  evaluationFile.created_at > oneYearAgo() &&
                  evaluationFile.status === 'active';
  
  // Verificar serviços contratados
  const activeContracts = await getPatientActiveContracts(patientId);
  const hasActiveServices = activeContracts.length > 0;
  
  // Verificar se é urgência
  const isEmergency = appointment.type === 'emergency';
  
  return isValid && hasActiveServices || isEmergency;
};
```

---

## 📈 **MÉTRICAS DE SUCESSO**

### **JORNADA A (Paciente Novo)**:
- ⏱️ **Tempo médio**: 45 minutos (cadastro → contrato)
- 💰 **Taxa conversão**: >80% (orçamento → venda)
- 📋 **Completude dados**: 100% (ficha completa)
- 🔄 **Agendamentos futuros**: Liberados automaticamente

### **JORNADA B (Paciente Retorno)**:
- ⏱️ **Tempo médio**: 30 minutos (check-in → finalização)
- 📦 **Controle estoque**: 100% (baixa automática)
- 💰 **Controle custos**: Calculado em tempo real
- 📋 **Prontuário**: Atualizado automaticamente

---

## 🎯 **PRÓXIMOS PASSOS**

### **IMPLEMENTAÇÃO IMEDIATA**:
1. ✅ **Criar testes E2E** para ambas jornadas
2. ✅ **Validar regras de acesso** Wizard Atendimento
3. ✅ **Testar integrações** entre módulos
4. ✅ **Documentar issues** encontradas

### **REFINAMENTOS**:
1. ✅ **Implementar validação** de pré-requisitos
2. ✅ **Otimizar performance** dos wizards
3. ✅ **Adicionar auditoria** completa
4. ✅ **Testar cenários de erro**

---

**📋 Jornadas documentadas e prontas para implementação de testes!**  
**🚀 Próximo passo**: Executar ambas as jornadas automaticamente e documentar resultados!

**🏆 SISTEMA COM DUAS JORNADAS COMPLEMENTARES PERFEITAMENTE MAPEADAS!** ✨
