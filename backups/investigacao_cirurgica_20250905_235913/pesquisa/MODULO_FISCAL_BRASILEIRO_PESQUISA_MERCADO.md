# 🔍 MÓDULO FISCAL BRASILEIRO - PESQUISA MERCADO + ESPECIFICAÇÃO

**Data:** 03/09/2025 21:55  
**Objetivo:** Implementar módulo fiscal completo conforme legislação brasileira

---

## 🇧🇷 **PESQUISA MERCADO FISCAL BRASILEIRO**

### **📋 CFOP - CÓDIGOS FISCAIS OPERAÇÕES (2025)**

**📊 CFOP ESSENCIAIS CLÍNICAS:**
```sql
-- VENDAS/SERVIÇOS (5.xxx)
5101 - Venda de produção do estabelecimento
5102 - Venda de mercadoria adquirida ou recebida de terceiros
5933 - Prestação de serviços sujeita ao ISSQN
5949 - Outra saída de mercadoria ou prestação de serviço não especificada

-- COMPRAS (1.xxx e 2.xxx)
1102 - Compra para comercialização
1556 - Compra de material para uso ou consumo
2102 - Compra para comercialização por estabelecimento comercial
2556 - Compra de material para uso ou consumo

-- DEVOLUÇÕES (1.2xx e 5.2xx)
1201 - Devolução de venda de produção do estabelecimento
5201 - Devolução de compra para comercialização

-- TRANSFERÊNCIAS (1.1xx e 5.1xx)  
1152 - Transferência de mercadoria adquirida ou recebida de terceiros
5152 - Transferência de mercadoria adquirida ou recebida de terceiros
```

### **💰 TRIBUTOS BRASILEIROS (AUTOMAÇÃO)**

**📊 TRIBUTOS PRINCIPAIS:**
```yaml
FEDERAIS:
  ✅ IRPJ (Imposto Renda Pessoa Jurídica)
  ✅ CSLL (Contribuição Social Lucro Líquido)  
  ✅ PIS/PASEP (Programa Integração Social)
  ✅ COFINS (Contribuição Financiamento Seguridade)
  ✅ IPI (Imposto Produtos Industrializados)

ESTADUAIS:
  ✅ ICMS (Imposto Circulação Mercadorias)
  ✅ ICMS-ST (Substituição Tributária)

MUNICIPAIS:
  ✅ ISS/ISSQN (Imposto Serviços)
  ✅ IPTU (Imposto Predial Territorial)

PREVIDENCIÁRIOS:
  ✅ INSS (Instituto Nacional Seguro Social)
  ✅ FGTS (Fundo Garantia Tempo Serviço)
```

### **🔧 RETENÇÕES AUTOMÁTICAS:**

**📊 RETENÇÕES OBRIGATÓRIAS:**
```yaml
IRRF (Imposto Renda Retido Fonte):
  ✅ Serviços profissionais: 1,5% a 4,5%
  ✅ Base cálculo: Valor bruto serviço
  ✅ Recolhimento: Até 20º dia mês seguinte

ISS RETIDO:
  ✅ Serviços prestados: 2% a 5% (conforme município)
  ✅ Base cálculo: Valor serviço
  ✅ Recolhimento: Conforme legislação municipal

PIS/COFINS RETIDO:
  ✅ Serviços: PIS 0,65% + COFINS 3%
  ✅ Base cálculo: Valor bruto
  ✅ Recolhimento: DARF específico

CSLL RETIDO:
  ✅ Serviços: 1% sobre valor bruto
  ✅ Base cálculo: Valor serviço
  ✅ Recolhimento: DARF mensal
```

---

## 🔧 **ESPECIFICAÇÃO MÓDULO FISCAL VITTASYSTEM**

### **📊 ESTRUTURA PROPOSTA:**

#### **1. TABELA CFOP NACIONAL**
```sql
CREATE TABLE cfop_codes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cfop_code text NOT NULL UNIQUE, -- 5933, 1102, etc.
  description text NOT NULL,
  operation_type text NOT NULL, -- 'ENTRADA', 'SAIDA', 'TRANSFERENCIA'
  tax_regime text NOT NULL, -- 'SIMPLES', 'REAL', 'PRESUMIDO'
  
  -- Contexto fiscal
  generates_icms boolean DEFAULT false,
  generates_ipi boolean DEFAULT false,
  generates_pis_cofins boolean DEFAULT false,
  generates_iss boolean DEFAULT false,
  
  -- Contabilização automática
  debit_account_pattern text, -- Padrão conta débito
  credit_account_pattern text, -- Padrão conta crédito
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);
```

#### **2. TRIBUTOS POR OPERAÇÃO**
```sql
CREATE TABLE tax_configurations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Configuração fiscal
  cfop_code text REFERENCES cfop_codes(cfop_code),
  tax_type text NOT NULL, -- 'ICMS', 'PIS', 'COFINS', 'ISS', 'IRRF'
  
  -- Alíquotas
  tax_rate decimal(5,4) NOT NULL, -- 0.0175 = 1,75%
  reduction_base decimal(5,4) DEFAULT 0,
  
  -- Retenção
  withholding_required boolean DEFAULT false,
  withholding_rate decimal(5,4) DEFAULT 0,
  
  -- Contabilização
  tax_account_code text, -- Conta contábil do tributo
  withholding_account_code text, -- Conta tributos a recolher
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, cfop_code, tax_type)
);
```

#### **3. MOTOR CONTÁBIL FISCAL**
```sql
CREATE TABLE accounting_automation_rules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Trigger automação
  trigger_event text NOT NULL, -- 'NFE_ENTRADA', 'NFSE_EMISSAO', 'PAGAMENTO'
  trigger_conditions jsonb DEFAULT '{}'::jsonb,
  
  -- Regras contabilização
  rule_name text NOT NULL,
  rule_description text,
  
  -- Partidas dobradas (até 10 linhas)
  accounting_entries jsonb NOT NULL, -- Array de débitos/créditos
  
  -- Exemplo NFe entrada:
  -- [
  --   {"type": "DEBIT", "account": "1.1.2.003", "formula": "nfe.valor_produtos"},
  --   {"type": "DEBIT", "account": "1.1.7.001", "formula": "nfe.icms_valor"},  
  --   {"type": "CREDIT", "account": "2.1.1.001", "formula": "nfe.valor_total"},
  --   {"type": "CREDIT", "account": "2.1.4.001", "formula": "nfe.icms_retido"}
  -- ]
  
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, rule_name)
);
```

#### **4. NFe FISCAL DETALHADA**
```sql
CREATE TABLE nfe_fiscal_details (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  nfe_id uuid REFERENCES imported_nfe(id) NOT NULL,
  
  -- Dados fiscais NFe
  cfop_code text REFERENCES cfop_codes(cfop_code),
  natureza_operacao text NOT NULL,
  
  -- Tributos calculados
  icms_base decimal(12,2) DEFAULT 0,
  icms_valor decimal(12,2) DEFAULT 0,
  icms_aliquota decimal(5,4) DEFAULT 0,
  
  pis_base decimal(12,2) DEFAULT 0,
  pis_valor decimal(12,2) DEFAULT 0,
  pis_aliquota decimal(5,4) DEFAULT 0,
  
  cofins_base decimal(12,2) DEFAULT 0,
  cofins_valor decimal(12,2) DEFAULT 0,
  cofins_aliquota decimal(5,4) DEFAULT 0,
  
  -- Retenções
  irrf_retido decimal(12,2) DEFAULT 0,
  iss_retido decimal(12,2) DEFAULT 0,
  pis_retido decimal(12,2) DEFAULT 0,
  cofins_retido decimal(12,2) DEFAULT 0,
  
  -- Centro resultado (rateio)
  cost_center_distribution jsonb DEFAULT '{}'::jsonb,
  
  -- XML/DANFE armazenados
  xml_content text,
  danfe_pdf bytea,
  
  created_at timestamptz DEFAULT now()
);
```

---

## 🔍 **PESQUISA MERCADO CONCORRENTES**

### **🏆 SISTEMAS FISCAIS BRASILEIROS:**

#### **✅ DOMÍNIO SISTEMAS**
```yaml
Módulos:
  ✅ CFOP automático
  ✅ Tributos por operação
  ✅ Retenções automáticas
  ✅ Contabilização partidas dobradas
  ✅ SPED completo

Diferenciais:
  ✅ Automação 100%
  ✅ Compliance Receita Federal
  ✅ Multi-regime tributário
```

#### **✅ ALTERDATA**
```yaml
Módulos:
  ✅ Fiscal automático
  ✅ CFOP inteligente
  ✅ Tributos configuráveis
  ✅ Retenções automáticas
  ✅ Contabilização automática

Diferenciais:
  ✅ Parametrização visual
  ✅ Regras por empresa
  ✅ Auditoria fiscal
```

#### **✅ TOTVS PROTHEUS**
```yaml
Módulos:
  ✅ Motor fiscal completo
  ✅ CFOP automático
  ✅ Livros fiscais
  ✅ Apuração tributos
  ✅ Contabilização integrada

Diferenciais:
  ✅ Compliance total
  ✅ Auditoria integrada
  ✅ Relatórios fiscais
```

---

## 🎯 **ESPECIFICAÇÃO VITTASYSTEM FISCAL**

### **🔧 MÓDULO FISCAL PROPOSTO:**

#### **FASE 1: CFOP + TRIBUTOS (2-3 dias)**
```yaml
1. Tabela CFOP nacional (500+ códigos)
2. Configuração tributos por CFOP
3. Alíquotas por regime tributário
4. Retenções automáticas
5. Interface parametrização
```

#### **FASE 2: AUTOMAÇÃO CONTÁBIL (3-4 dias)**  
```yaml
1. Motor contábil fiscal
2. Regras partidas dobradas
3. Contabilização automática NFe
4. Rateio centros resultado
5. Validação balancete
```

#### **FASE 3: NFe FISCAL COMPLETA (2-3 dias)**
```yaml
1. Parser tributos XML
2. Cálculo automático impostos
3. Retenções por fornecedor
4. Armazenamento XML/DANFE
5. Relatórios fiscais
```

#### **FASE 4: INTERFACE PARAMETRIZAÇÃO (2-3 dias)**
```yaml
1. Tela configuração CFOP
2. Parametrização tributos
3. Regras contabilização
4. Centro resultado rateio
5. Auditoria fiscal
```

---

## ⏱️ **CRONOGRAMA MÓDULO FISCAL:**

### **📅 SPRINT FISCAL (8-12 dias):**
```yaml
Semana 1:
  - CFOP nacional + tributos
  - Automação contábil básica
  
Semana 2:  
  - NFe fiscal completa
  - Interface parametrização
  - Testes integração
```

---

## 🛡️ **BACKUP CRIADO:**
- ✅ **Banco completo** preservado
- ✅ **190 services** + **20 centers** + **165+ chart** confirmados
- ✅ **Sistema NFS-e ABRASF** 5000+ municípios preservado

---

## ✨ **AGUARDANDO APROVAÇÃO:**

**Pesquisa mercado concluída - módulo fiscal brasileiro mapeado.**

**Posso implementar:**
1. **CFOP nacional** (500+ códigos)
2. **Tributos automáticos** por operação
3. **Motor contábil fiscal** (partidas dobradas)
4. **NFe fiscal completa** (retenções + rateios)
5. **Interface parametrização** visual

**Estimativa:** 8-12 dias desenvolvimento  
**Resultado:** Sistema fiscal enterprise nacional

**Posso prosseguir com implementação?** 🎯
