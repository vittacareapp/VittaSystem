# 🚀 SPRINT: RESTAURAÇÃO COMPLETA TENANT MODELO

**Data:** 09 de Janeiro de 2025  
**Objetivo:** Restaurar 100% dos dados de configuração faltantes no Tenant Modelo  
**Status:** 🔴 CRÍTICO - Sistema 85% DISFUNCIONAL  
**Estimativa:** 90 minutos de execução controlada

---

## 📊 AUDITORIA COMPLETA - ESTADO ATUAL

### ✅ **TABELAS COM DADOS (5 tabelas - 29 registros)**
| Tabela | Registros | Status |
|--------|-----------|--------|
| `patients` | **18** | ✅ Dados LGPD completos |
| `suppliers` | **5** | ✅ Fornecedores modelo |
| `purchase_orders` | **5** | ✅ Pedidos vinculados |
| `profiles` | **1** | ✅ Admin funcional |
| **TOTAL** | **29** | **Funcionais** |

### ❌ **TABELAS CRÍTICAS VAZIAS (9 tabelas - 0 registros)**
| Tabela | Impacto | Criticidade |
|--------|---------|-------------|
| `services` | Dashboard, wizards, orçamentos QUEBRADOS | 🔴 MÁXIMA |
| `chart_of_accounts` | DRE, contabilidade QUEBRADOS | 🔴 MÁXIMA |
| `result_centers` | Análise rentabilidade IMPOSSÍVEL | 🔴 MÁXIMA |
| `financial_categories` | Relatórios gerenciais QUEBRADOS | 🔴 ALTA |
| `bank_accounts` | Fluxo financeiro QUEBRADO | 🔴 ALTA |
| `accounts_payable` | Sem dados gerados por wizards | 🟡 MÉDIA |
| `accounts_receivable` | Sem dados gerados por wizards | 🟡 MÉDIA |
| `appointments` | Sem dados gerados por wizards | 🟡 MÉDIA |
| `contracts` | Sem dados gerados por wizards | 🟡 MÉDIA |
| `customers` | Tabela duplicada/legacy | 🟢 BAIXA |

---

## 🎯 OBJETIVOS DA SPRINT

### **PRIMARY GOALS (Criticidade MÁXIMA)**
1. **🏥 CATÁLOGO TUSS/SERVIÇOS**
   - Aplicar 180+ serviços por especialidade
   - Arquivo: `20250808_complete_tuss_services.sql`
   - Resultado: Dashboard e wizards funcionais

2. **💰 PLANO DE CONTAS**
   - Criar estrutura contábil completa (50+ contas)
   - Ativo, Passivo, Patrimônio Líquido, Receitas, Despesas
   - Resultado: DRE e contabilidade funcionais

3. **🎯 CENTROS DE RESULTADO**
   - Aplicar centros padrão por especialidade  
   - Arquivo: `20250109_seed_result_centers_defaults.sql`
   - Resultado: Análise de rentabilidade funcional

4. **📂 CATEGORIAS FINANCEIRAS**
   - Criar 15+ categorias padrão
   - Receitas, Despesas, Investimentos
   - Resultado: Relatórios gerenciais funcionais

5. **🏦 CONTAS BANCÁRIAS**
   - Criar contas modelo para demonstração
   - Resultado: Fluxo financeiro funcional

### **SECONDARY GOALS (Para dados gerados)**
6. **💳 CONTAS A PAGAR/RECEBER**
   - Criar dados modelo vinculados aos processos
   - Simular ciclo completo de negócio

7. **📅 AGENDAMENTOS**
   - Criar appointments modelo
   - Vincular a pacientes e serviços

8. **📄 CONTRATOS**
   - Criar contratos modelo
   - Vincular a pacientes e serviços

---

## 📁 ARQUIVOS IDENTIFICADOS E STATUS

### ✅ **SEEDS EXISTENTES (PRONTOS PARA APLICAR)**
| Arquivo | Conteúdo | Status |
|---------|----------|--------|
| `20250808_complete_tuss_services.sql` | 180+ serviços TUSS | ✅ Pronto |
| `20250109_seed_result_centers_defaults.sql` | Centros de resultado | ✅ Pronto |
| `20250109_tuss_oficial_odontologia.sql` | TUSS Odontologia | ✅ Alternativo |
| `20250807_seed_demo.sql` | Dados demo gerais | ⚠️ Verificar |

### ❌ **SEEDS NECESSÁRIOS (CRIAR)**
| Conteúdo | Prioridade | Estimativa |
|----------|------------|------------|
| Plano de contas completo | 🔴 MÁXIMA | 20 min |
| Categorias financeiras | 🔴 ALTA | 10 min |
| Contas bancárias modelo | 🔴 ALTA | 10 min |
| Accounts payable/receivable | 🟡 MÉDIA | 15 min |
| Appointments modelo | 🟡 MÉDIA | 10 min |
| Contratos modelo | 🟡 MÉDIA | 15 min |

---

## ⚡ PLANO DE EXECUÇÃO DETALHADO

### **🔧 FASE 1: PREPARAÇÃO E BACKUP (10 min)**
```bash
# 1. Backup completo do estado atual
PGPASSWORD=postgres pg_dump -h 127.0.0.1 -p 54322 -U postgres -d postgres \
  --data-only --table=patients --table=suppliers --table=purchase_orders \
  --table=profiles > docs/data/model/backup_pre_sprint_$(date +%Y%m%d_%H%M%S).sql

# 2. Criar branch específica  
git checkout -b sprint/restauracao-completa-tenant-modelo-$(date +%Y%m%d)
git add -A && git commit -m "BACKUP: Estado atual antes da restauração completa"
```

### **🏥 FASE 2: APLICAR CATÁLOGO TUSS (15 min)**
```sql
-- 2.1 Corrigir tenant_id no arquivo existente
sed 's/11111111-1111-1111-1111-111111111111/00000000-0000-0000-0000-000000000001/g' \
  supabase/seed/demo/20250808_complete_tuss_services.sql > \
  temp_services_corrected.sql

-- 2.2 Aplicar serviços corrigidos
PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres \
  -f temp_services_corrected.sql

-- 2.3 Verificar aplicação
SELECT COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
-- Resultado esperado: 180+ registros
```

### **🎯 FASE 3: APLICAR CENTROS DE RESULTADO (10 min)**
```sql  
-- 3.1 Corrigir tenant_id e aplicar
sed 's/11111111-1111-1111-1111-111111111111/00000000-0000-0000-0000-000000000001/g' \
  supabase/seed/demo/20250109_seed_result_centers_defaults.sql > \
  temp_result_centers_corrected.sql

PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres \
  -f temp_result_centers_corrected.sql

-- 3.2 Verificar
SELECT COUNT(*) FROM result_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
-- Resultado esperado: 10+ registros
```

### **💰 FASE 4: CRIAR PLANO DE CONTAS COMPLETO (20 min)**
```sql
-- 4.1 Criar seed completo plano de contas
-- Arquivo: supabase/seed/demo/20250109_chart_of_accounts_complete.sql

BEGIN;

-- ATIVO
INSERT INTO chart_of_accounts (tenant_id, code, name, type, parent_code, level, active) VALUES
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'ATIVO', NULL, 1, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'ATIVO', '1', 2, true),
('00000000-0000-0000-0000-000000000001', '1.1.01', 'Caixa e Equivalentes', 'ATIVO', '1.1', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.01.001', 'Caixa Geral', 'ATIVO', '1.1.01', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.01.002', 'Banco Conta Corrente', 'ATIVO', '1.1.01', 4, true),
-- ... [continuar com estrutura completa]

-- PASSIVO  
INSERT INTO chart_of_accounts (tenant_id, code, name, type, parent_code, level, active) VALUES
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'PASSIVO', NULL, 1, true),
-- ... [continuar]

-- RECEITAS
INSERT INTO chart_of_accounts (tenant_id, code, name, type, parent_code, level, active) VALUES  
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'RECEITA', NULL, 1, true),
-- ... [continuar]

-- DESPESAS
INSERT INTO chart_of_accounts (tenant_id, code, name, type, parent_code, level, active) VALUES
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'DESPESA', NULL, 1, true);
-- ... [continuar]

COMMIT;
```

### **📂 FASE 5: CRIAR CATEGORIAS FINANCEIRAS (10 min)**
```sql
-- 5.1 Criar seed categorias
INSERT INTO financial_categories (tenant_id, name, type, description, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Serviços Odontológicos', 'RECEITA', 'Receitas de procedimentos odontológicos', true),
('00000000-0000-0000-0000-000000000001', 'Exames e Diagnósticos', 'RECEITA', 'Receitas de exames', true),
('00000000-0000-0000-0000-000000000001', 'Materiais Odontológicos', 'DESPESA', 'Custos com materiais', true),
-- ... [continuar com 15+ categorias]
```

### **🏦 FASE 6: CRIAR CONTAS BANCÁRIAS (10 min)**
```sql
-- 6.1 Criar contas bancárias modelo
INSERT INTO bank_accounts (tenant_id, bank_name, agency, account_number, account_type, current_balance, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Banco Modelo S.A.', '1234', '567890-1', 'CORRENTE', 50000.00, true),
('00000000-0000-0000-0000-000000000001', 'Banco Poupança S.A.', '5678', '123456-7', 'POUPANCA', 25000.00, true);
```

### **📄 FASE 7: CRIAR DADOS GERADOS (25 min)**
```sql
-- 7.1 Accounts Receivable (10 min)
-- Criar recebíveis vinculados aos pacientes e serviços

-- 7.2 Accounts Payable (10 min)  
-- Criar pagáveis vinculados aos fornecedores

-- 7.3 Appointments modelo (5 min)
-- Criar agendamentos vinculados a pacientes e serviços
```

### **✅ FASE 8: VALIDAÇÃO E BACKUP FINAL (10 min)**
```bash
# 8.1 Validação completa
PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -c "
SELECT 'VALIDAÇÃO FINAL - TENANT MODELO COMPLETO';
SELECT 'services', COUNT(*) FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
SELECT 'chart_of_accounts', COUNT(*) FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
SELECT 'result_centers', COUNT(*) FROM result_centers WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
SELECT 'financial_categories', COUNT(*) FROM financial_categories WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
SELECT 'bank_accounts', COUNT(*) FROM bank_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001';
"

# 8.2 Backup final completo
PGPASSWORD=postgres pg_dump -h 127.0.0.1 -p 54322 -U postgres -d postgres \
  > docs/data/model/backup_tenant_modelo_completo_$(date +%Y%m%d_%H%M%S).sql

# 8.3 Export CSV das tabelas principais  
PGPASSWORD=postgres psql -h 127.0.0.1 -p 54322 -U postgres -d postgres -c "
\copy (SELECT * FROM services WHERE tenant_id = '00000000-0000-0000-0000-000000000001') TO 'docs/data/model/tenant_modelo_services_final.csv' CSV HEADER;
\copy (SELECT * FROM chart_of_accounts WHERE tenant_id = '00000000-0000-0000-0000-000000000001') TO 'docs/data/model/tenant_modelo_chart_accounts_final.csv' CSV HEADER;
"

# 8.4 Commit final
git add -A && git commit -m "✅ RESTAURAÇÃO COMPLETA: Tenant Modelo 100% funcional - $(date +%Y%m%d_%H%M%S)"
```

---

## 🎯 CRITÉRIOS DE SUCESSO

### **✅ VALIDAÇÕES OBRIGATÓRIAS**
| Validação | Meta | Status |
|-----------|------|--------|
| Serviços TUSS | 180+ registros | ⏳ Pendente |
| Plano de Contas | 50+ contas estruturadas | ⏳ Pendente |
| Centros de Resultado | 10+ centros | ⏳ Pendente |
| Categorias Financeiras | 15+ categorias | ⏳ Pendente |
| Contas Bancárias | 2+ contas | ⏳ Pendente |
| Dashboard funcionando | HTTP 200 + dados reais | ⏳ Pendente |
| Wizards funcionando | Sem erros + dados reais | ⏳ Pendente |
| DRE operacional | Dados contábeis válidos | ⏳ Pendente |

### **📊 MÉTRICAS DE SUCESSO**
- **ANTES:** 29 registros, 5 tabelas funcionais (15% do sistema)
- **DEPOIS:** 300+ registros, 14 tabelas funcionais (95% do sistema)
- **FUNCIONALIDADES:** Dashboard + Wizards + DRE + Relatórios = 100% operacionais

---

## 🚨 RISCOS E MITIGAÇÕES

| Risco | Probabilidade | Impacto | Mitigação |
|-------|---------------|---------|-----------|
| Erro nos seeds | MÉDIA | ALTO | Backup + rollback automático |
| Dependências quebradas | BAIXA | ALTO | Validação incremental |
| Dados inconsistentes | BAIXA | MÉDIO | Validação de integridade |
| Perda de tempo | MÉDIA | MÉDIO | Execução por fases |

---

## 📝 DOCUMENTAÇÃO PÓS-SPRINT

### **DELIVERABLES OBRIGATÓRIOS**
1. ✅ Backup completo pré-sprint
2. ✅ Backup completo pós-sprint  
3. ✅ CSV exports de todas as tabelas
4. ✅ Documentação de validação
5. ✅ Branch Git com todo o trabalho
6. ✅ Relatório de execução final

### **LOCALIZAÇÃO DOS ARQUIVOS**
```
docs/data/model/
├── backup_pre_sprint_YYYYMMDD_HHMMSS.sql
├── backup_tenant_modelo_completo_YYYYMMDD_HHMMSS.sql  
├── tenant_modelo_services_final.csv
├── tenant_modelo_chart_accounts_final.csv
├── tenant_modelo_result_centers_final.csv
├── tenant_modelo_financial_categories_final.csv
└── tenant_modelo_bank_accounts_final.csv
```

---

## 🔄 CONTINUIDADE

### **PARA SPRINTS FUTURAS**
1. **Dados gerados via wizards:** Criar fluxos completos de avaliação → atendimento
2. **Integrações:** Conectar todos os módulos com dados reais
3. **Performance:** Otimizar queries com grandes volumes
4. **Relatórios avançados:** DRE detalhado, análises comparativas

### **MANUTENÇÃO**
- Backup automático a cada alteração significativa
- Versionamento dos seeds por data
- Documentação das mudanças em CHANGELOG.md

---

**⚠️ CRITICIDADE:** Esta sprint é BLOQUEANTE para qualquer demo ou uso real do sistema.  
**⏰ PRAZO:** Executar em 1 sessão contínua para evitar estados inconsistentes.  
**🎯 SUCESSO:** Sistema completamente funcional para demonstrações e onboarding de novos clientes.

---

**Data de criação:** 09/01/2025  
**Responsável:** HelixDev v2.0  
**Status:** 🔴 AGUARDANDO AUTORIZAÇÃO
