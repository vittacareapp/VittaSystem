# 🚀 SPRINT 9: CORREÇÃO GAPS FUNCIONAIS - VITTASYSTEM MVP

**Data:** 03/09/2025 19:30  
**Branch:** `feature/auth-security-fix`  
**Pré-requisito:** Sprint 8 (erros críticos) concluída  
**Objetivo:** Implementar funcionalidades faltantes identificadas na auditoria

---

## 📊 **GAPS FUNCIONAIS IDENTIFICADOS**

### **🔍 AUDITORIA REVELOU:**

**✅ 80% FUNCIONALIDADES IMPLEMENTADAS:**
- 🏢 **ResultCenters** (5 componentes, 2.700 linhas) ✓
- 🩺 **WizardAtendimento** (6 etapas, 344 linhas) ✓  
- 🏦 **BankReconciliation** (OFX backend completo) ✓
- 📦 **AssetManagement** (ativos fixos) ✓

**❌ 20% NÃO INTEGRADAS/INCOMPLETAS:**
- Menu sidebar não inclui componentes existentes
- Interface OFX upload ausente
- Plano de contas básico (147 vs 500+ necessárias)
- Módulo estoque materiais separado

---

## 🎯 **PLANO SPRINT 9 - GAPS FUNCIONAIS**

### **🔧 FASE 1: INTEGRAÇÃO MENU (2-3 horas)**

#### **1.1 ADICIONAR RESULTCENTERS AO SIDEBAR**
```typescript
// src/components/Layout/Sidebar.tsx
// ADICIONAR na seção GESTÃO:
{ id: 'result-centers', label: 'Centros de Resultado', icon: Target, module: 'management', action: 'result_centers' },
{ id: 'result-dashboard', label: 'Dashboard Resultados', icon: BarChart3, module: 'management', action: 'result_dashboard' },
```

#### **1.2 ADICIONAR WIZARD ATENDIMENTO AO MENU**
```typescript
// src/components/Layout/Sidebar.tsx  
// ADICIONAR na seção CLÍNICO:
{ id: 'wizard-atendimento', label: 'Wizard Atendimento', icon: ClipboardCheck, module: 'clinical', action: 'wizard_atendimento' },
```

#### **1.3 INTEGRAR NO APP.TSX**
```typescript
// Adicionar cases para novos componentes:
case 'result-centers': return <ResultCenterManager />;
case 'result-dashboard': return <ResultCenterDashboard />;
case 'wizard-atendimento': return <WizardAtendimento />;
```

### **🔧 FASE 2: INTERFACE OFX UPLOAD (3-4 horas)**

#### **2.1 ADICIONAR BOTÃO OFX EM BANKRECONCILIATION**
```typescript
// src/components/Banking/BankReconciliation.tsx
// ADICIONAR seção upload:
<div className="mb-6">
  <h3>Importar Extrato OFX</h3>
  <input 
    type="file" 
    accept=".ofx,.qfx" 
    onChange={handleOFXUpload}
    className="..."
  />
  <button onClick={processOFXFile}>Processar Extrato</button>
</div>
```

#### **2.2 IMPLEMENTAR HANDLER OFX**
```typescript
const handleOFXUpload = async (file: File) => {
  const ofxService = new OFXParserService(profile.tenant_id);
  const result = await ofxService.parseOFXFile(file, selectedBankAccount);
  // Atualizar UI com transações encontradas
};
```

### **🔧 FASE 3: EXPANSÃO PLANO CONTAS (4-6 horas)**

#### **3.1 ADICIONAR CONTAS PROFISSIONAIS FALTANTES**
```sql
-- ATIVO IMOBILIZADO (50+ contas)
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level) VALUES
('00000000-0000-0000-0000-000000000001', '1.2', 'ATIVO NÃO CIRCULANTE', 'ATIVO', 'DEBITO', 2),
('00000000-0000-0000-0000-000000000001', '1.2.1', 'IMOBILIZADO', 'ATIVO', 'DEBITO', 3),
('00000000-0000-0000-0000-000000000001', '1.2.1.001', 'EQUIPAMENTOS ODONTOLÓGICOS', 'ATIVO', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '1.2.1.002', 'MÓVEIS E UTENSÍLIOS CLÍNICA', 'ATIVO', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '1.2.1.003', 'EQUIPAMENTOS INFORMÁTICA', 'ATIVO', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '1.2.1.004', 'INSTALAÇÕES CLÍNICA', 'ATIVO', 'DEBITO', 4);

-- DESPESAS DETALHADAS (100+ contas)  
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, level) VALUES
('00000000-0000-0000-0000-000000000001', '5.1.2', 'DESPESAS OPERACIONAIS DIRETAS', 'DESPESA', 'DEBITO', 3),
('00000000-0000-0000-0000-000000000001', '5.1.2.001', 'MATERIAL ODONTOLÓGICO', 'DESPESA', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '5.1.2.002', 'MEDICAMENTOS E ANESTÉSICOS', 'DESPESA', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '5.1.2.003', 'MATERIAL LABORATÓRIO', 'DESPESA', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '5.1.3.001', 'MARKETING E PUBLICIDADE', 'DESPESA', 'DEBITO', 4),
('00000000-0000-0000-0000-000000000001', '5.1.3.002', 'TREINAMENTO PROFISSIONAL', 'DESPESA', 'DEBITO', 4);
```

#### **3.2 CATEGORIAS ESPECÍFICAS CLÍNICAS**
```sql
-- RECEITAS DETALHADAS POR ESPECIALIDADE
4.1.1.001 - RECEITAS ODONTOLOGIA GERAL
4.1.1.002 - RECEITAS ORTODONTIA  
4.1.1.003 - RECEITAS IMPLANTODONTIA
4.1.1.004 - RECEITAS ENDODONTIA
4.1.1.005 - RECEITAS PERIODONTIA
4.1.1.006 - RECEITAS PRÓTESE
4.1.1.007 - RECEITAS CIRURGIA ORAL

-- DESPESAS POR CENTRO CUSTO
5.1.1.001 - DESPESAS CONSULTÓRIO 1
5.1.1.002 - DESPESAS CONSULTÓRIO 2  
5.1.1.003 - DESPESAS SALA CIRURGIA
5.1.1.004 - DESPESAS RECEPÇÃO
5.1.1.005 - DESPESAS ADMINISTRAÇÃO
```

### **🔧 FASE 4: MÓDULO ESTOQUE MATERIAIS (6-8 horas)**

#### **4.1 CRIAR COMPONENTE INVENTORY.TSX**
```typescript
// src/components/Inventory/InventoryManagement.tsx
interface InventoryItem {
  id: string;
  tenant_id: string;
  code: string;
  name: string;
  category: string; // 'MATERIAL_ODONTO', 'MEDICAMENTO', 'CONSUMIVEL'
  unit: string; // 'UN', 'ML', 'G', 'CX'
  current_stock: number;
  minimum_stock: number;
  maximum_stock: number;
  average_cost: number;
  last_purchase_price: number;
  supplier_id: string;
  storage_location: string;
  expiry_date?: string;
  batch_number?: string;
  active: boolean;
}
```

#### **4.2 FUNCIONALIDADES ESTOQUE**
```typescript
// Entrada materiais (via NFe ou manual)
// Baixa por procedimento (automática)
// Relatório giro estoque
// Alerta estoque mínimo
// Inventário físico
// Custo médio ponderado
```

#### **4.3 INTEGRAÇÃO COM PROCEDIMENTOS**
```typescript
// Baixa automática ao finalizar procedimento:
const updateInventoryAfterProcedure = async (procedureId: string) => {
  // Buscar materiais usados no procedimento
  // Dar baixa no estoque
  // Atualizar custo médio
  // Gerar lançamento contábil automático
};
```

### **🔧 FASE 5: MELHORIAS UX/UI (2-3 horas)**

#### **5.1 BUSCA PACIENTES POR NOME**
```typescript
// Substituir busca CPF por busca nome:
const searchPatients = (term: string) => {
  return patients.filter(p => 
    p.first_name.toLowerCase().includes(term.toLowerCase()) ||
    p.last_name.toLowerCase().includes(term.toLowerCase())
  );
};
```

#### **5.2 CORRIGIR FORMATOS DATETIME**
```typescript
// Utilitário para inputs datetime-local:
export const formatForDateTimeLocal = (isoDate: string) => {
  return new Date(isoDate).toISOString().slice(0, 16);
};
```

---

## 📋 **CRONOGRAMA SPRINT 9 (3-4 DIAS)**

### **🗓️ DIA 1: INTEGRAÇÃO MENU**
```yaml
Manhã (2-3h):
  - Adicionar ResultCenters ao Sidebar
  - Adicionar WizardAtendimento ao menu
  - Integrar no App.tsx
  - Testar navegação

Tarde (2-3h):  
  - Interface OFX upload
  - Botão importar extrato
  - Preview transações
  - Testar conciliação
```

### **🗓️ DIA 2: PLANO CONTAS PROFISSIONAL**
```yaml
Manhã (3-4h):
  - Migration expansão chart (147 → 350+ contas)
  - Contas ativo imobilizado
  - Despesas detalhadas por especialidade
  
Tarde (2-3h):
  - Receitas por centro resultado
  - Categorização automática
  - Testes DRE expandido
```

### **🗓️ DIA 3: MÓDULO ESTOQUE**
```yaml
Manhã (4h):
  - InventoryManagement.tsx
  - Tabelas inventory + movements
  - CRUD materiais
  
Tarde (3h):
  - Integração com procedimentos
  - Baixa automática estoque
  - Relatórios giro
```

### **🗓️ DIA 4: VALIDAÇÃO + REFINAMENTOS**
```yaml
Manhã (2-3h):
  - Testes todas funcionalidades
  - Correção bugs encontrados
  
Tarde (2h):
  - Documentação funcionalidades
  - Preparação deploy cloud
```

---

## 🎖️ **RESULTADO ESPERADO SPRINT 9**

### **✅ MVP COMPLETO 100%:**
```yaml
FUNCIONALIDADES:
  ✅ Todos componentes no menu
  ✅ OFX import funcionando  
  ✅ Plano contas profissional (350+ contas)
  ✅ Estoque materiais completo
  ✅ Busca pacientes por nome
  ✅ Formatos datetime corretos

DADOS:
  ✅ 190 services preservados
  ✅ 350+ chart accounts expandido
  ✅ Módulo estoque funcional
  ✅ Todas integrações funcionando
```

---

## 🛡️ **PROTOCOLO PRESERVAÇÃO:**
- ✅ **Backup 7.6MB** antes de iniciar
- ✅ **Migrations evolutivas** (IF NOT EXISTS)
- ✅ **Zero breaking changes**
- ✅ **Dados preservados** integralmente

---

## ✨ **AGUARDANDO APROVAÇÃO VISIONÁRIO:**

**Sprints 8 + 9 planejadas detalhadamente:**

**SPRINT 8:** Corrigir erros críticos (1h 15min)  
**SPRINT 9:** Implementar gaps funcionais (3-4 dias)

**Posso prosseguir com Sprint 8 (correção erros) primeiro?** 🎯
