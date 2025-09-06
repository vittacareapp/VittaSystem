# 🔍 AUDITORIA DADOS TENANT MODELO - PROBLEMAS LGPD IDENTIFICADOS

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Identificar dados soltos e violações LGPD para limpeza cirúrgica

---

## 🚨 **PROBLEMAS CRÍTICOS IDENTIFICADOS**

### **PROBLEMA #1: NOMES REAIS EM PROFISSIONAIS**
```sql
❌ VIOLAÇÃO LGPD DETECTADA:
- Dr. João Silva (joao.silva@clinicasaojoao.com.br)
- Dr. Carlos Mendes (carlos.mendes@clinicasaojoao.com.br)  
- Dra. Ana Rodrigues (ana.rodrigues@clinicasaojoao.com.br)
- Dr. Roberto Silva (roberto.silva@clinicasaojoao.com.br)
- Dra. Fernanda Lima (fernanda.lima@clinicasaojoao.com.br)
- Mariana Santos (mariana.santos@clinicasaojoao.com.br)
- Juliana Costa (juliana.costa@clinicasaojoao.com.br)
```

### **PROBLEMA #2: NOMES REAIS EM PACIENTES**
```sql
❌ VIOLAÇÃO LGPD DETECTADA:
- Maria Santos (maria.santos@email.com)
- Pedro Oliveira (pedro.oliveira@email.com)
- Ana Costa (ana.costa@email.com)
```

### **PROBLEMA #3: DADOS SOLTOS NÃO VINCULADOS**
```sql
❌ DADOS GERADOS SEM PROCESSO DE ATENDIMENTO:
- accounts_receivable: "Lucas Ferreira" (não existe nos pacientes)
- quotes: "ORC-001-2025" (não nasceu de wizard)
- Valor: R$ 5.472,00 (sem origem no atendimento)
```

---

## 📋 **AUDITORIA COMPLETA DOS MÓDULOS**

### **👥 MÓDULO PACIENTES**:
```yaml
Status: ⚠️ MISTO
✅ Corretos: "Paciente 01A Odontologia" (@tenantdemo.local)
❌ Incorretos: "Maria Santos" (email real)
Ação: Manter LGPD, limpar nomes reais
```

### **👨‍⚕️ MÓDULO PROFISSIONAIS**:
```yaml
Status: ❌ VIOLAÇÃO LGPD
❌ Todos com nomes reais: João, Carlos, Ana, Roberto, etc.
❌ Emails reais: @clinicasaojoao.com.br
Ação: Substituir por "Profissional 1A Dentista" (@tenantdemo.local)
```

### **💼 MÓDULO VENDAS/ORÇAMENTOS**:
```yaml
Status: ❌ DADOS SOLTOS
❌ "ORC-001-2025": Não nasceu de wizard
❌ "Lucas Ferreira": Nome não existe em pacientes
❌ Valor R$ 5.472,00: Sem origem em atendimento
Ação: Limpar todos os dados de vendas/orçamentos
```

### **📄 MÓDULO CONTRATOS**:
```yaml
Status: ❌ DADOS SOLTOS  
❌ Contratos não vinculados a wizards
❌ Referências a pacientes inexistentes
Ação: Limpar todos os contratos
```

### **💰 MÓDULO FINANCEIRO**:
```yaml
Status: ❌ DADOS SOLTOS
❌ Contas a receber sem origem em atendimento
❌ "Tratamento ortodôntico - Lucas Ferreira"
❌ Valores sem rastreabilidade
Ação: Limpar contas a receber/pagar não vinculadas
```

---

## 🧹 **PROPOSTA DE LIMPEZA CIRÚRGICA**

### **FASE 1: CORREÇÃO LGPD (PRESERVAR ESTRUTURA)**
```sql
-- Corrigir profissionais para padrão LGPD
UPDATE profiles SET 
  first_name = 'Profissional ' || row_number() OVER() || CASE 
    WHEN specialty_type = 'odontologia' THEN 'A Dentista'
    WHEN specialty_type = 'medicina' THEN 'A Médico'  
    WHEN specialty_type = 'radiologia' THEN 'A Radiologista'
    ELSE 'A Profissional'
  END,
  last_name = 'Demo',
  email = 'profissional' || row_number() OVER() || 'a.' || specialty_type || '@tenantdemo.local'
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND (first_name LIKE '%João%' OR first_name LIKE '%Carlos%' OR first_name LIKE '%Ana%');

-- Corrigir pacientes para padrão LGPD  
UPDATE patients SET
  first_name = 'Paciente Demo ' || row_number() OVER(),
  last_name = '',
  email = 'paciente' || row_number() OVER() || '@tenantdemo.local'
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND (first_name LIKE '%Maria%' OR first_name LIKE '%Pedro%' OR first_name LIKE '%Ana%');
```

### **FASE 2: LIMPEZA DE DADOS SOLTOS (PRESERVAR RELACIONADOS)**
```sql
-- Limpar dados que NÃO nasceram de processo de atendimento
DELETE FROM quotes 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND id NOT IN (
  SELECT quote_id FROM wizard_avaliacoes 
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND quote_id IS NOT NULL
);

DELETE FROM contracts
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND id NOT IN (
  SELECT contract_id FROM wizard_avaliacoes
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001' 
  AND contract_id IS NOT NULL
);

DELETE FROM accounts_receivable
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND id NOT IN (
  SELECT receivable_id FROM wizard_avaliacoes
  WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
  AND receivable_id IS NOT NULL
);
```

### **FASE 3: MANTER APENAS DADOS ESTRUTURAIS**
```sql
-- Manter apenas:
✅ Pacientes LGPD (Paciente Demo X)
✅ Profissionais LGPD (Profissional XA Especialidade)  
✅ Fornecedores LGPD (Fornecedor XA Categoria)
✅ Templates de contrato (estruturais)
✅ Plano de contas (estrutural)
✅ Centros de custo (estrutural)
✅ Serviços TUSS (estrutural)

-- Remover todos:
❌ Orçamentos soltos
❌ Contratos soltos
❌ Contas a receber soltas
❌ Lançamentos contábeis soltos
❌ Agendamentos antigos
```

---

## 🧪 **PROPOSTA DE TESTE AUTOMATIZADO COMPLETO**

### **🎯 TESTE: JORNADA COMPLETA EM TELA**

#### **CENÁRIO**: Paciente Novo → Primeira Consulta → Contrato → Atendimento
```yaml
Objetivo: Validar fluxo 100% integrado nascendo do atendimento
Duração: 45-60 minutos
Cobertura: Todos os módulos integrados
```

#### **📋 ETAPAS DO TESTE AUTOMATIZADO**:

##### **ETAPA 1: CADASTRO NOVO PACIENTE**
```typescript
// 1.1 Navegar para módulo Pacientes
await page.click('button:has-text("Pacientes")');
await page.click('[data-testid="new-patient"]');

// 1.2 Preencher dados LGPD
await fillPatientForm(page, {
  firstName: 'Paciente Teste',
  lastName: 'Jornada Completa',
  email: 'pacienteteste.jornada@tenantdemo.local',
  cpf: '000.000.001-91',
  phone: '(11) 99999-0001'
});

// 1.3 Salvar e validar
await page.click('[data-testid="save-patient"]');
await expect(page.locator('[data-testid="success-message"]')).toBeVisible();
```

##### **ETAPA 2: AGENDAMENTO PRIMEIRA CONSULTA**
```typescript
// 2.1 Navegar para agendamentos
await page.click('button:has-text("Agendar")');
await page.click('[data-testid="new-appointment"]');

// 2.2 Preencher agendamento
await fillAppointmentForm(page, {
  patient: 'Paciente Teste Jornada Completa',
  professional: 'Profissional 1A Dentista',
  service: 'Consulta Inicial',
  date: tomorrow(),
  time: '14:00'
});

// 2.3 Confirmar agendamento
await page.click('[data-testid="save-appointment"]');
await expect(page.locator('[data-testid="appointment-created"]')).toBeVisible();
```

##### **ETAPA 3: WIZARD DE AVALIAÇÃO (11 ETAPAS)**
```typescript
// 3.1 Iniciar wizard
await page.click('button:has-text("Wizard Avaliação")');
await page.click('[data-testid="select-patient"]:has-text("Paciente Teste")');

// 3.2 Percorrer todas as 11 etapas
for (let step = 1; step <= 11; step++) {
  await fillWizardAvaliacaoStep(page, step, {
    // Dados específicos por etapa
    complaint: 'Dor no dente posterior',
    diagnosis: 'Cárie profunda',
    treatments: ['Restauração', 'Limpeza'],
    budget: { discount: 5, installments: 3 }
  });
  
  if (step < 11) {
    await page.click('[data-testid="next-step"]');
  }
}

// 3.3 Finalizar avaliação
await page.click('[data-testid="finish-evaluation"]');
```

##### **ETAPA 4: ORÇAMENTO AUTOMÁTICO**
```typescript
// 4.1 Verificar orçamento gerado automaticamente
await expect(page.locator('[data-testid="quote-generated"]')).toBeVisible();

// 4.2 Capturar dados do orçamento
const quoteData = await page.evaluate(() => {
  return {
    quoteNumber: document.querySelector('[data-testid="quote-number"]')?.textContent,
    totalValue: document.querySelector('[data-testid="total-value"]')?.textContent,
    services: document.querySelector('[data-testid="services-list"]')?.textContent
  };
});

console.log('💰 Orçamento gerado:', quoteData);
```

##### **ETAPA 5: FORMALIZAÇÃO CONTRATO**
```typescript
// 5.1 Aprovar orçamento
await page.click('[data-testid="approve-quote"]');

// 5.2 Selecionar forma de pagamento
await page.selectOption('[data-testid="payment-method"]', 'CARTAO_CREDITO');
await page.fill('[data-testid="installments"]', '3');

// 5.3 Gerar contrato
await page.click('[data-testid="generate-contract"]');
await expect(page.locator('[data-testid="contract-generated"]')).toBeVisible();

// 5.4 Assinatura digital (simulada)
await page.click('[data-testid="sign-contract"]');
await expect(page.locator('[data-testid="contract-signed"]')).toBeVisible();
```

##### **ETAPA 6: ENTRADA NO CAIXA**
```typescript
// 6.1 Navegar para financeiro
await page.click('button:has-text("Contas a Receber")');

// 6.2 Localizar conta gerada automaticamente
await page.click('[data-testid="account-row"]:has-text("Paciente Teste")');

// 6.3 Registrar pagamento
await page.click('[data-testid="receive-payment"]');
await fillPaymentForm(page, {
  method: 'PIX',
  amount: '350.00',
  date: today()
});

// 6.4 Confirmar recebimento
await page.click('[data-testid="confirm-payment"]');
await expect(page.locator('[data-testid="payment-confirmed"]')).toBeVisible();
```

##### **ETAPA 7: NOTA FISCAL ELETRÔNICA**
```typescript
// 7.1 Verificar NFe gerada automaticamente
await page.click('button:has-text("Módulo Fiscal")');
await expect(page.locator('[data-testid="nfe-generated"]')).toBeVisible();

// 7.2 Validar dados da NFe
const nfeData = await page.evaluate(() => {
  return {
    nfeNumber: document.querySelector('[data-testid="nfe-number"]')?.textContent,
    patient: document.querySelector('[data-testid="nfe-patient"]')?.textContent,
    value: document.querySelector('[data-testid="nfe-value"]')?.textContent,
    status: document.querySelector('[data-testid="nfe-status"]')?.textContent
  };
});

console.log('📄 NFe gerada:', nfeData);
```

##### **ETAPA 8: VERIFICAR PARCELAS RESTANTES**
```typescript
// 8.1 Voltar para contas a receber
await page.click('button:has-text("Contas a Receber")');

// 8.2 Verificar parcelas pendentes
const remainingInstallments = await page.evaluate(() => {
  return {
    pendingCount: document.querySelectorAll('[data-testid="status"]:has-text("PENDENTE")').length,
    totalPending: document.querySelector('[data-testid="total-pending"]')?.textContent,
    nextDueDate: document.querySelector('[data-testid="next-due"]')?.textContent
  };
});

console.log('💳 Parcelas restantes:', remainingInstallments);
```

##### **ETAPA 9: AGENDAMENTO RETORNO**
```typescript
// 9.1 Navegar para agendamentos
await page.click('button:has-text("Agendar")');

// 9.2 Agendar primeiro serviço contratado
await page.click('[data-testid="new-appointment"]');
await fillAppointmentForm(page, {
  patient: 'Paciente Teste Jornada Completa',
  service: 'Restauração', // Do contrato
  date: nextWeek(),
  time: '15:00'
});

await page.click('[data-testid="save-appointment"]');
```

##### **ETAPA 10: WIZARD ATENDIMENTO (RETORNO)**
```typescript
// 10.1 Simular data do agendamento
await page.click('button:has-text("Wizard Atendimento")');

// 10.2 Selecionar agendamento do serviço contratado
await page.click('[data-testid="appointment-card"]:has-text("Restauração")');

// 10.3 Percorrer 6 etapas do atendimento
for (let step = 1; step <= 6; step++) {
  await fillWizardAtendimentoStep(page, step, {
    materials: ['Resina Composta', 'Anestésico'],
    procedures: ['Restauração dente 16'],
    evolution: 'Procedimento realizado com sucesso'
  });
  
  if (step < 6) {
    await page.click('[data-testid="next-step"]');
  }
}

// 10.4 Finalizar atendimento
await page.click('[data-testid="finish-attendance"]');
```

##### **ETAPA 11: VALIDAÇÃO FINAL INTEGRADA**
```typescript
// 11.1 Verificar todas as integrações automáticas
const finalValidation = await validateCompleteJourney(page, {
  patientCreated: true,
  appointmentScheduled: true,
  evaluationCompleted: true,
  quoteGenerated: true,
  contractSigned: true,
  paymentReceived: true,
  nfeIssued: true,
  serviceExecuted: true,
  inventoryUpdated: true,
  accountingEntriesCreated: true
});

console.log('🏆 Validação final:', finalValidation);
```

---

## 📊 **DADOS QUE DEVEM SER MANTIDOS (ESTRUTURAIS)**

### **✅ MANTER (CONFIGURAÇÃO INICIAL)**:
```sql
✅ Tenants (estrutura)
✅ Plano de contas (147 contas brasileiras)
✅ Centros de custo/resultado
✅ Templates de contrato (5 especialidades)
✅ Serviços TUSS (190 serviços)
✅ Fornecedores LGPD (Fornecedor XA Categoria @tenantdemo.local)
✅ Pacientes LGPD (Paciente Demo X @tenantdemo.local)
✅ Profissionais LGPD (após correção)
```

### **❌ LIMPAR (DADOS DE PROCESSO)**:
```sql
❌ quotes (orçamentos soltos)
❌ contracts (contratos soltos)  
❌ accounts_receivable (contas soltas)
❌ accounts_payable (contas soltas)
❌ accounting_entries (lançamentos soltos)
❌ appointments (agendamentos antigos)
❌ wizard_avaliacoes (sessões antigas)
❌ wizard_atendimentos (sessões antigas)
❌ fichas_avaliacao (fichas antigas)
```

---

## 🎯 **SCRIPT DE LIMPEZA CIRÚRGICA PROPOSTO**

```sql
-- =====================================================
-- LIMPEZA CIRÚRGICA - TENANT MODELO LGPD
-- Preserva estrutura, remove dados de processo soltos
-- =====================================================

BEGIN;

-- 1. CORRIGIR LGPD (profissionais com nomes reais)
UPDATE profiles SET 
  first_name = 'Profissional ' || (ROW_NUMBER() OVER(ORDER BY created_at))::text || 
    CASE 
      WHEN specialty_type = 'odontologia' THEN 'A'
      WHEN specialty_type = 'medicina' THEN 'B' 
      WHEN specialty_type = 'radiologia' THEN 'C'
      ELSE 'X'
    END,
  last_name = CASE 
    WHEN specialty_type = 'odontologia' THEN 'Dentista'
    WHEN specialty_type = 'medicina' THEN 'Médico'
    WHEN specialty_type = 'radiologia' THEN 'Radiologista'
    ELSE 'Profissional'
  END,
  email = 'profissional' || (ROW_NUMBER() OVER(ORDER BY created_at))::text || 
    '.' || COALESCE(specialty_type, 'geral') || '@tenantdemo.local'
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND email NOT LIKE '%@tenantdemo.local';

-- 2. CORRIGIR PACIENTES COM NOMES REAIS
UPDATE patients SET
  first_name = 'Paciente Demo ' || (ROW_NUMBER() OVER(ORDER BY created_at))::text,
  last_name = '',
  email = 'paciente' || (ROW_NUMBER() OVER(ORDER BY created_at))::text || '@tenantdemo.local'
WHERE tenant_id = '00000000-0000-0000-0000-000000000001'
AND email NOT LIKE '%@tenantdemo.local';

-- 3. LIMPAR DADOS DE PROCESSO SOLTOS (preservar estrutura)
DELETE FROM accounts_receivable WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM accounts_payable WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM contracts WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM quotes WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM accounting_entries WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM appointments WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM wizard_avaliacoes WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM wizard_atendimentos WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
DELETE FROM fichas_avaliacao WHERE tenant_id = '00000000-0000-0000-0000-000000000001';

COMMIT;
```

---

## 🚀 **BENEFÍCIOS DA LIMPEZA + TESTE AUTOMATIZADO**

### **✅ PÓS-LIMPEZA**:
- **LGPD 100% compliant**: Nomes genéricos + @tenantdemo.local
- **Dados limpos**: Só estrutura, sem processo solto
- **Rastreabilidade**: Tudo nascerá do atendimento
- **Auditoria**: Origem clara de cada dado

### **✅ TESTE AUTOMATIZADO**:
- **Jornada real**: Do cadastro ao atendimento
- **Integração validada**: Todos os módulos conectados
- **Dados nascendo**: Do processo de atendimento
- **Evidência completa**: Screenshots de cada etapa

### **🎯 RESULTADO ESPERADO**:
- **Tenant modelo limpo**: Só dados estruturais
- **Jornada validada**: 100% integrada e funcional
- **Conformidade**: LGPD + auditoria + rastreabilidade
- **Sistema produção**: Pronto para clínicas reais

---

## 📋 **APROVAÇÃO SOLICITADA**

### **AUTORIZAÇÃO PARA**:
1. ✅ **Executar limpeza cirúrgica** (preserva estrutura)
2. ✅ **Corrigir dados LGPD** (nomes genéricos)
3. ✅ **Implementar teste automatizado** (jornada completa)
4. ✅ **Validar integração** (todos os módulos)

### **GARANTIAS**:
- ✅ **Backup já realizado**: Dados preservados
- ✅ **Branch isolada**: Sem risco ao principal
- ✅ **Limpeza cirúrgica**: Preserva estrutura
- ✅ **Conformidade LGPD**: Nomes genéricos

---

**🎯 Aguardando aprovação para executar limpeza cirúrgica + teste automatizado da jornada completa!**

**🏆 RESULTADO**: Tenant modelo 100% LGPD + jornada completa validada automaticamente!** ✨
