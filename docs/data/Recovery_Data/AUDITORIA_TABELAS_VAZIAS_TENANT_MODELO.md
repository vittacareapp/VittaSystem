# 🔍 AUDITORIA COMPLETA - TABELAS VAZIAS TENANT MODELO
**Data:** 09/01/2025  
**Tenant ID:** `00000000-0000-0000-0000-000000000001`  
**Status:** Sistema 29% funcional

---

## 📊 SITUAÇÃO ATUAL DO SCHEMA

### ✅ TABELAS COM DADOS (9 tabelas - 29% do schema)

| Tabela | Registros | Status | Funcionalidade |
|--------|-----------|--------|----------------|
| **services** | 182 | ✅ FUNCIONAL | Catálogo TUSS completo |
| **chart_of_accounts** | 87 | ✅ FUNCIONAL | Plano de contas padrão |
| **patients** | 21 | ✅ FUNCIONAL | Pacientes modelo |
| **audit_logs** | 21 | ✅ FUNCIONAL | Logs do sistema |
| **financial_categories** | 18 | ✅ FUNCIONAL | Categorias financeiras |
| **cost_centers** | 10 | ✅ FUNCIONAL | Centros de custo |
| **suppliers** | 5 | ✅ FUNCIONAL | Fornecedores modelo |
| **purchase_orders** | 5 | ✅ FUNCIONAL | Pedidos modelo |
| **bank_accounts** | 3 | ✅ FUNCIONAL | Contas bancárias |

---

## ❌ TABELAS VAZIAS (22 tabelas - 71% do schema)

### 🏥 TABELAS CLÍNICAS (6 tabelas)
- `appointments` - Agendamentos
- `odontogram_entries` - Odontograma  
- `fichas_avaliacao` - Fichas de avaliação
- `wizard_avaliacoes` - Wizard de avaliação
- `wizard_atendimentos` - Wizard de atendimento
- `treatment_plans` - Planos de tratamento

**IMPACTO:** Wizards não funcionais, agendamentos impossíveis

### 💰 TABELAS FINANCEIRAS (5 tabelas)
- `accounts_payable` - Contas a pagar
- `accounts_receivable` - Contas a receber
- `accounting_entries` - Lançamentos contábeis
- `journal_entries` - Diário contábil
- `installments` - Parcelas

**IMPACTO:** Ciclo financeiro incompleto, relatórios limitados

### 📋 TABELAS DE CONTRATOS/ORÇAMENTOS (6 tabelas)
- `contracts` - Contratos
- `contract_templates` - Templates de contrato
- `contract_signatures` - Assinaturas de contrato
- `contract_addenda` - Aditivos contratuais
- `quotes` - Orçamentos
- `quote_items` - Itens de orçamento

**IMPACTO:** Sistema de contratos não funcional

### ⚙️ TABELAS OPERACIONAIS (5 tabelas)
- `customers` - Clientes
- `treatment_plan_items` - Itens do plano tratamento
- `result_centers` - Centros de resultado
- `service_classifications` - Classificações de serviços
- `service_classification_rules` - Regras de classificação

**IMPACTO:** Funcionalidades avançadas não disponíveis

---

## 🎯 RESUMO EXECUTIVO

### 📈 MÉTRICAS FINAIS
- **✅ Tabelas funcionais:** 9 de 31 (29%)
- **❌ Tabelas vazias:** 22 de 31 (71%)
- **🎯 Funcionalidade geral:** 29% operacional

### 🚨 FUNCIONALIDADES QUEBRADAS
- **Dashboard:** Funcional básico apenas
- **Wizards de avaliação:** Não funcionais
- **Wizards de atendimento:** Não funcionais
- **Sistema de agendamentos:** Não funcional
- **Ciclo financeiro completo:** Não funcional
- **Sistema de contratos:** Não funcional
- **Relatórios avançados:** Limitados

### ⚡ PRIORIDADES PARA PRÓXIMA SPRINT
1. **result_centers** - Falhou na aplicação anterior
2. **appointments** - Agendamentos modelo
3. **treatment_plans** + **treatment_plan_items**
4. **quotes** + **quote_items**
5. **accounts_payable** + **accounts_receivable**
6. **wizard_avaliacoes** + **wizard_atendimentos**

---

## 🔧 COMANDOS UTILIZADOS NA AUDITORIA

```sql
-- Verificação geral das tabelas
SELECT table_name FROM information_schema.tables 
WHERE table_schema = 'public' AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- Contagem por tenant para cada tabela
SELECT COUNT(*) FROM [tabela] 
WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
```

---

## 📋 HISTÓRICO DE ALTERAÇÕES

| Data | Ação | Resultado |
|------|------|-----------|
| 09/01/2025 | Aplicação seeds TUSS | 182 serviços inseridos |
| 09/01/2025 | Aplicação dados padrão | 87 contas + 18 categorias + 3 bancos |
| 09/01/2025 | Falha centros resultado | Schema incompatível |
| 09/01/2025 | Auditoria completa | 22 tabelas vazias identificadas |

---

## 🎯 TENANT INFORMATION
- **ID:** `00000000-0000-0000-0000-000000000001`
- **Nome:** Tenant Modelo 
- **Branch:** `sprint/restauracao-completa-tenant-modelo-20250809`
- **Commit:** `d2f0130`
- **Status:** Parcialmente restaurado (29% funcional)

---

**📅 Criado:** 09/01/2025  
**🎯 Próximo passo:** Sprint de população das tabelas críticas vazias  
**⚠️ Nota:** Sistema adequado para demonstração básica, inadequado para uso completo
