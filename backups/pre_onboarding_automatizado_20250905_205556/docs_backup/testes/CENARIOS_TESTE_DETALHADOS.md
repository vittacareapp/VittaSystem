# 🧪 CENÁRIOS DE TESTE DETALHADOS - VITTASYSTEM MVP

**Complemento:** JORNADA_TESTES_COMPLETA_PERSONAS.md  
**Foco:** Cenários específicos + casos extremos + validações técnicas

---

## 🏥 **MÓDULO CLÍNICO - CENÁRIOS DETALHADOS**

### **🔬 CENÁRIO A1: PRIMEIRO ATENDIMENTO ODONTOLÓGICO**

#### **👨‍⚕️ DENTISTA + 👩‍💼 SECRETÁRIA**
```yaml
Setup:
  - Login: profissional1@tenantdemo.local (dentista)
  - Paciente: Novo (primeiro atendimento)
  - Especialidade: Odontologia Geral

Passos:
  1. Secretária agenda primeira consulta
  2. Dentista inicia Wizard Avaliação
  3. Preenchimento anamnese odontológica
  4. Exame clínico + odontograma interativo
  5. Identificação necessidades (5 procedures)
  6. Geração orçamento automático TUSS
  7. Apresentação paciente + aprovação
  8. Conversão contrato + assinatura digital
  9. Agendamento sessões tratamento

Validações:
  - Anamnese salva completa
  - Odontograma atualizado corretamente  
  - Orçamento usa preços TUSS corretos
  - Contrato gerado com dados precisos
  - Agendamento respeita disponibilidade
  - Notificação WhatsApp enviada
```

### **🔬 CENÁRIO A2: ATENDIMENTO MULTIDISCIPLINAR**
```yaml
Setup:
  - Paciente: Tratamento ortodôntico + fisioterapia
  - Profissionais: Dentista + Fisioterapeuta
  - Integração: Prontuário compartilhado

Passos:
  1. Dentista: Avaliação ortodôntica
  2. Encaminhamento fisioterapia ATM
  3. Fisioterapeuta: Avaliação complementar
  4. Plano tratamento integrado
  5. Orçamento conjunto especialidades
  6. Cronograma alternado sessões
  7. Evolução compartilhada

Validações:
  - Prontuário único paciente
  - Comunicação entre profissionais
  - Orçamento especialidades correto
  - Agendamento coordenado
  - Faturamento proporcional
```

---

## 💰 **MÓDULO FINANCEIRO - CENÁRIOS DETALHADOS**

### **🔬 CENÁRIO B1: CICLO COMPLETO RECEBIMENTO**

#### **👩‍💼 SECRETÁRIA + 📊 CONTÁBIL**
```yaml
Setup:
  - Consulta realizada: R$ 150,00
  - Forma pagamento: PIX
  - Integration: ASAAS + Motor Contábil

Passos:
  1. Profissional finaliza atendimento
  2. Secretária registra pagamento PIX
  3. Motor contábil gera lançamento automático:
     - Débito: 1.1.1.001 (CAIXA)
     - Crédito: 4.1.1.001 (RECEITAS SERVIÇOS)
  4. Atualização account_balances automática
  5. Envio comprovante email paciente
  6. Conciliação bancária automática

Validações:
  - Lançamento gerado automaticamente
  - Balancete permanece equilibrado
  - ASAAS webhook recebido
  - Email comprovante enviado
  - Receita contabilizada centro custo correto
```

### **🔬 CENÁRIO B2: CONCILIAÇÃO BANCÁRIA OFX**
```yaml
Setup:
  - Banco: Banco do Brasil
  - Período: 30 dias transações
  - Arquivo: OFX real exemplo

Passos:
  1. Contábil acessa Conciliação Bancária
  2. Upload arquivo OFX banco
  3. Parser identifica 25 transações
  4. Fuzzy matching sugere 20 matches
  5. Contábil aprova 18, rejeita 2
  6. Criação manual 7 novos lançamentos
  7. Relatório final divergências

Validações:
  - Parser OFX funciona sem erro
  - Matching accuracy >80%
  - Lançamentos criados automaticamente
  - Saldo bancário reconciliado
  - Relatório divergências gerado
```

---

## 📋 **MÓDULO COMPLIANCE - CENÁRIOS DETALHADOS**

### **🔬 CENÁRIO C1: EXPORTAÇÃO SPED ECD MENSAL**

#### **📊 CONTÁBIL**
```yaml
Setup:
  - Período: Janeiro 2025
  - Lançamentos: 50+ movimentos contábeis
  - Chart: 147 contas brasileiras ativas

Passos:
  1. Contábil acessa SPED Export
  2. Seleciona período (01/2025)
  3. Sistema valida balancete automático
  4. Validação retorna: APROVADO
  5. Geração arquivo SPED ECD
  6. Download arquivo .txt (2.5KB)
  7. Validação formato Receita Federal

Validações:
  - Balancete débito = crédito
  - Arquivo formato padrão SPED
  - Registros I050 (plano contas) corretos
  - Registros I200/I250 (lançamentos) completos
  - Header 0000 com CNPJ correto
  - Footer 9999 contagem linhas exata
```

### **🔬 CENÁRIO C2: CALENDÁRIO FISCAL AUTOMÁTICO**
```yaml
Setup:
  - Ano: 2025 completo
  - Obrigações: ISS mensal + SPED ECD anual + DEFIS

Passos:
  1. Contábil acessa Calendário Fiscal
  2. Visualiza 12 meses obrigações
  3. ISS aparece todo dia 15
  4. SPED ECD em 31/05
  5. DEFIS em 31/03
  6. Alertas próximos vencimentos
  7. Auto-geração ativada

Validações:
  - Calendário preciso Brasil
  - Alertas 15 dias antes vencimento
  - Score compliance calculado
  - Notificações push funcionando
```

---

## 🛒 **MÓDULO COMPRAS - CENÁRIOS DETALHADOS**

### **🔬 CENÁRIO D1: AUTOMAÇÃO NFe COMPLETA**

#### **🛒 COMPRAS**
```yaml
Setup:
  - Fornecedor: Dental Speed (novo)
  - NFe: R$ 2.500,00 materiais odonto
  - SEFAZ: Mock download automático

Passos:
  1. SEFAZ baixa NFe automaticamente
  2. Parser XML extrai dados:
     - CNPJ: 12.345.678/0001-90
     - Razão: Dental Speed Ltda
     - Itens: 15 produtos odonto
     - Valor: R$ 2.500,00
  3. Sistema cria fornecedor automático
  4. Cadastra 15 produtos catálogo
  5. Gera pedido compra automático
  6. Cria conta a pagar vencimento 30 dias
  7. Motor contábil lança automático

Validações:
  - Fornecedor criado dados corretos
  - Produtos cadastrados preços atualizados
  - Conta a pagar valor/vencimento exatos
  - Lançamento contábil gerado:
    - Débito: Estoque Materiais
    - Crédito: Fornecedores
```

---

## 💼 **MÓDULO VENDAS - CENÁRIOS DETALHADOS**

### **🔬 CENÁRIO E1: KANBAN VENDAS ORTODONTIA**

#### **💼 VENDAS**
```yaml
Setup:
  - Lead: Tratamento ortodôntico R$ 8.000
  - Ciclo: 6 meses vendas
  - Probabilidade: 40% → 80% → 100%

Passos:
  1. Criação lead no Kanban (coluna LEAD)
  2. Primeira consulta → OPORTUNIDADE
  3. Apresentação orçamento detalhado
  4. Negociação condições (12x cartão)
  5. Aprovação → FECHAMENTO
  6. Contrato assinado → GANHO
  7. Primeira sessão agendada

Validações:
  - Cards movem entre colunas fluido
  - Probabilidade atualiza automático
  - Histórico atividades registrado
  - Métricas pipeline atualizadas
  - Conversão calculada corretamente
```

---

## 🎯 **CASOS EXTREMOS E EDGE CASES**

### **⚠️ CASO 1: MULTI-TENANT ISOLAMENTO**
```yaml
Teste: Dados vazamento entre tenants
Setup: 2 tenants ativos simultâneos
Validação:
  - Tenant A NÃO vê dados Tenant B
  - Queries sempre incluem tenant_id
  - RLS policies funcionando
  - Cache isolado por tenant
  - Uploads separados por tenant
```

### **⚠️ CASO 2: PERFORMANCE SOB STRESS**
```yaml
Teste: Sistema com alta carga
Setup: 100 usuários simultâneos
Validação:
  - Dashboards respondem <5s
  - Cache hit rate mantido >70%
  - Memory leaks detectados
  - Database connections controladas
  - Error rate <1%
```

### **⚠️ CASO 3: DADOS CORROMPIDOS**
```yaml
Teste: Recuperação dados inconsistentes
Setup: Lançamentos desbalanceados
Validação:
  - Sistema detecta inconsistência
  - Bloqueia novas operações
  - Oferece correção automática
  - Audit log completo mantido
  - Rollback possível
```

---

## 📊 **MÉTRICAS SUCESSO POR MÓDULO**

### **🏥 CLÍNICO:**
- ✅ **Wizard completion rate:** >95%
- ✅ **Tempo médio avaliação:** <20 min
- ✅ **Odontograma save rate:** 100%
- ✅ **Prescrição digital:** PDF gerado sempre

### **💰 FINANCEIRO:**
- ✅ **Motor contábil accuracy:** 100%
- ✅ **Balancete equilibrio:** Sempre zerado
- ✅ **ASAAS integration:** >98% success
- ✅ **DRE generation time:** <10s

### **📋 COMPLIANCE:**
- ✅ **SPED ECD format:** 100% Receita Federal
- ✅ **Fiscal calendar accuracy:** Brasil compliance
- ✅ **Export file size:** <5MB período
- ✅ **Validation errors:** Zero

### **💼 VENDAS:**
- ✅ **Kanban fluidity:** Drag-drop sem lag
- ✅ **Quote generation:** <30s completo
- ✅ **Conversion tracking:** Real-time
- ✅ **Contract signature:** Digital functional

---

## 🎯 **PROMPT EXECUÇÃO TESTES**

### **🚀 COMO USAR ESTE PLANO:**

```bash
1. EXECUTAR SQL na cloud primeiro
2. CRIAR usuários todas personas  
3. SEGUIR jornadas sequenciais
4. MARCAR checklist cada funcionalidade
5. DOCUMENTAR bugs/melhorias
6. VALIDAR critérios sucesso
7. APROVAR produção se 95%+ funcionando
```

### **📋 RESULTADO FINAL:**
**VITTASYSTEM MVP VALIDADO POR 6 PERSONAS = PRODUÇÃO READY** 🏆

---

**📅 Plano detalhado:** 02/09/2025 21:52  
**🎯 Cobertura:** 100% funcionalidades implementadas  
**🏆 Objetivo:** MVP enterprise aprovado para o Brasil!
