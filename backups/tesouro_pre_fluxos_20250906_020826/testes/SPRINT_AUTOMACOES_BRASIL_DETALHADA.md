# 🚀 SPRINT AUTOMAÇÕES BRASIL - DETALHAMENTO FUNCIONAL

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Sprint focada em automações essenciais para clínicas brasileiras

---

## 📊 **ANÁLISE DO QUE JÁ TEMOS CONSTRUÍDO**

### ✅ **MÓDULO FISCAL - BASE SÓLIDA EXISTENTE**:

#### **🏗️ ESTRUTURA JÁ IMPLEMENTADA**:
```sql
✅ cfop_codes: CFOP brasileiros (entrada/saída)
✅ tax_configurations: Tributos por CFOP + regime
✅ fiscal_accounting_rules: Motor contábil automático
✅ nfe_fiscal_details: NFe com tributos
✅ supplier_tax_settings: Retenções por fornecedor

Dados Pré-Carregados:
✅ CFOP essenciais clínicas (5933, 5949, 1102, 1556)
✅ Tributos Simples Nacional (ISS 5%, ICMS 18%)
✅ Regras contabilização automática
✅ PIS/COFINS configurados
```

#### **🎯 COMPONENTE FISCAL EXISTENTE**:
```typescript
✅ FiscalModule.tsx: 4 abas (Dashboard, CFOP, Tributos, Automação)
✅ FiscalBrazilService.ts: Cálculos automáticos
✅ Interface completa: "Legislação 2025"
✅ Compliance: SEFAZ + NFS-e automática
```

---

## 🎯 **SPRINT DETALHADA - AUTOMAÇÕES PRIORITÁRIAS**

### **📅 DURAÇÃO**: 10 dias úteis (2 semanas)
### **🎯 FOCO**: Produto funcional com automações brasileiras
### **💰 ORÇAMENTO**: APIs gratuitas prioritárias

---

## 🔴 **SEMANA 1: MOTOR CONTÁBIL + PARAMETRIZAÇÃO**

### **DIA 1-2: TELA PARAMETRIZAÇÃO TRIBUTOS** (16h)

#### **Funcionalidade**: Tela configuração regime tributário da clínica
```typescript
// Novo componente: TaxParameterization.tsx
interface ClinicTaxSettings {
  regime_tributario: 'SIMPLES_NACIONAL' | 'LUCRO_PRESUMIDO' | 'LUCRO_REAL' | 'MEI';
  cnae_principal: string; // 8630-5/01 (Atividade médica ambulatorial)
  municipio_sede: string; // Para ISS municipal
  optante_simples: boolean;
  
  // Alíquotas por regime
  simples_anexo: 'III' | 'V'; // Anexo III (serviços) ou V (específico)
  iss_municipal_rate: number; // 2% a 5% por município
  
  // Deduções permitidas
  deducoes_permitidas: string[]; // Materiais, medicamentos, etc.
}
```

#### **Automação Implementar**:
```yaml
1. Campo CNAE → Consulta tabela CNAE clínicas
2. Campo Município → Consulta ISS municipal (API gratuita)
3. Regime tributário → Carrega alíquotas automáticas
4. Simples Nacional → Identifica anexo correto
5. Pré-cadastro → Usuário confirma configurações
```

#### **APIs Gratuitas**:
```javascript
// IBGE API (gratuita) - Municípios
const municipios = await fetch('https://servicodados.ibge.gov.br/api/v1/localidades/municipios');

// CNAE API (gratuita) - Atividades
const cnaes = await fetch('https://servicodados.ibge.gov.br/api/v2/cnae/classes');

// ISS por município (scraping ou base local)
const issRates = {
  '3550308': 5.0, // São Paulo - 5%
  '3304557': 3.0, // Rio de Janeiro - 3%
  '4314902': 2.0  // Porto Alegre - 2%
};
```

### **DIA 3-4: MOTOR CONTÁBIL INTELIGENTE** (16h)

#### **Funcionalidade**: Tela regras contabilização automática
```typescript
// Novo componente: AccountingRulesEngine.tsx
interface AccountingRule {
  evento: 'VENDA' | 'COMPRA' | 'NFE_ENTRADA' | 'PAGAMENTO' | 'RECEBIMENTO';
  categoria_item: 'SERVICO_ODONTO' | 'MATERIAL_ODONTO' | 'MEDICAMENTO';
  centro_resultado: string; // Por profissional/especialidade
  
  // Partidas dobradas automáticas
  lancamentos: {
    debito: { conta: string; formula: string; descricao: string };
    credito: { conta: string; formula: string; descricao: string };
  }[];
}
```

#### **Regras Pré-Configuradas**:
```sql
-- Venda serviço odontológico
EVENTO: 'VENDA' + CATEGORIA: 'SERVICO_ODONTO'
→ DÉBITO: 1.1.2.001 (Duplicatas a Receber) 
→ CRÉDITO: 4.1.1.001 (Receita Serviços Odonto)
→ CENTRO: Profissional responsável

-- Compra material odontológico  
EVENTO: 'COMPRA' + CATEGORIA: 'MATERIAL_ODONTO'
→ DÉBITO: 1.1.3.001 (Estoque Materiais)
→ CRÉDITO: 2.1.1.001 (Fornecedores)
→ CENTRO: Administrativo
```

### **DIA 5: INTEGRAÇÃO MOTOR COM WIZARDS** (8h)

#### **Funcionalidade**: Wizards disparam motor contábil
```typescript
// No Wizard Avaliação - Etapa Conversão Venda
const finalizarVenda = async (vendaData) => {
  // 1. Criar venda
  const venda = await VendaService.create(vendaData);
  
  // 2. Disparar motor contábil automático
  await AccountingEngine.processEvent('VENDA', {
    valor: venda.valor_total,
    categoria: 'SERVICO_ODONTO',
    profissional_id: venda.profissional_id,
    centro_resultado: venda.centro_resultado
  });
  
  // 3. Calcular tributos automático
  const tributos = await FiscalEngine.calculateTaxes(venda);
  
  // 4. Gerar lançamentos automáticos
  await AccountingEngine.createEntries(tributos);
};
```

---

## 🔴 **SEMANA 2: AUTOMAÇÕES CPF/CNPJ + NFE**

### **DIA 6-7: AUTOMAÇÃO CONSULTA CPF/CNPJ** (16h)

#### **APIs Gratuitas Identificadas**:
```javascript
// BrasilAPI (100% gratuita)
npm install @brasil-api/cep @brasil-api/cnpj

// Implementação
import { cnpj } from '@brasil-api/cnpj';
import { cep } from '@brasil-api/cep';

const autoFillByCNPJ = async (cnpjInput) => {
  const dados = await cnpj(cnpjInput);
  return {
    razao_social: dados.razao_social,
    endereco: await cep(dados.cep),
    atividade: dados.cnae_fiscal_descricao,
    situacao: dados.situacao
  };
};
```

#### **Componentes a Criar**:
```typescript
// AutoFillCPFInput.tsx - Campo CPF com automação
// AutoFillCNPJInput.tsx - Campo CNPJ com automação  
// AddressAutoComplete.tsx - Endereço por CEP
// ProfessionalValidator.tsx - Validação CRO/CRM
```

### **DIA 8-9: CAPTURA NFE SEFAZ** (16h)

#### **API SEFAZ/RS Gratuita**:
```javascript
// Integração SEFAZ/RS (gratuita para consultas)
const consultaNFE = async (chaveNFE) => {
  const response = await fetch(
    `https://www.sefaz.rs.gov.br/ws/nfe/nfe.asmx/nfeConsultaNF`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/soap+xml' },
      body: buildSOAPRequest(chaveNFE)
    }
  );
  
  return parseNFEResponse(response);
};
```

#### **Automação Completa**:
```yaml
1. Monitor CNPJ clínica → SEFAZ webhook
2. NFe recebida → Download XML automático
3. Parse XML → Extração dados estruturados
4. Fornecedor novo → Criação automática
5. Itens → Cadastro estoque automático
6. Conta a pagar → Geração automática
7. Motor contábil → Lançamento automático
```

### **DIA 10: INTEGRAÇÃO + TESTES** (8h)

#### **Funcionalidade**: Testes integração completa
```yaml
Teste Cenário Completo:
1. Cadastro paciente → CPF automático
2. Cadastro fornecedor → CNPJ automático
3. NFe recebida → Processamento automático
4. Venda realizada → Contabilização automática
5. Tributos → Cálculo automático
6. Relatórios → Dados consistentes
```

---

## 📊 **COMPONENTES ESPECÍFICOS A DESENVOLVER**

### **1. TELA PARAMETRIZAÇÃO FISCAL** (Nova)
```typescript
// src/components/Fiscal/TaxParameterization.tsx
const TaxParameterization = () => {
  return (
    <div className="space-y-6">
      {/* Regime Tributário */}
      <section>
        <h3>Regime Tributário da Clínica</h3>
        <select value={regime} onChange={handleRegimeChange}>
          <option value="SIMPLES_NACIONAL">Simples Nacional</option>
          <option value="LUCRO_PRESUMIDO">Lucro Presumido</option>
          <option value="LUCRO_REAL">Lucro Real</option>
          <option value="MEI">MEI</option>
        </select>
      </section>
      
      {/* CNAE + Município */}
      <section>
        <AutoCompleteField 
          label="CNAE Principal"
          api="ibge-cnae"
          onSelect={handleCNAESelect}
        />
        <AutoCompleteField 
          label="Município Sede"
          api="ibge-municipios"
          onSelect={handleMunicipioSelect}
        />
      </section>
      
      {/* Alíquotas Automáticas */}
      <section>
        <h3>Alíquotas Configuradas</h3>
        {regime === 'SIMPLES_NACIONAL' && (
          <SimplesNacionalRates anexo={anexo} />
        )}
        <ISSMunicipalRate municipio={municipio} />
      </section>
    </div>
  );
};
```

### **2. MOTOR CONTÁBIL VISUAL** (Nova)
```typescript
// src/components/Fiscal/AccountingRulesEngine.tsx
const AccountingRulesEngine = () => {
  return (
    <div>
      {/* Regras por Evento */}
      <section>
        <h3>Regras de Contabilização</h3>
        {eventos.map(evento => (
          <RuleBuilder 
            evento={evento}
            categorias={categorias}
            centrosResultado={centros}
            contasContabeis={contas}
          />
        ))}
      </section>
      
      {/* Preview Lançamentos */}
      <section>
        <h3>Preview Lançamentos</h3>
        <DoubleEntryPreview 
          regra={selectedRule}
          valorTeste={1000}
        />
      </section>
    </div>
  );
};
```

### **3. AUTOMAÇÃO CADASTROS** (Melhorar existentes)
```typescript
// src/components/Clinical/Patients.tsx - Melhorar
const PatientFormWithAutomation = () => {
  const handleCPFBlur = async (cpf) => {
    if (cpf.length === 11) {
      const dados = await BrasilAPIService.consultaCPF(cpf);
      setFormData(prev => ({ ...prev, ...dados }));
    }
  };
  
  return (
    <input 
      onBlur={handleCPFBlur}
      placeholder="CPF - preenchimento automático"
    />
  );
};
```

---

## 🎯 **CRONOGRAMA DETALHADO**

### **📅 SEMANA 1: PARAMETRIZAÇÃO FISCAL**

#### **Segunda (8h): Tela Parametrização Tributos**
```yaml
Manhã (4h):
  - Componente TaxParameterization.tsx
  - Integração IBGE API (municípios + CNAE)
  - Layout responsivo

Tarde (4h):
  - Lógica regime tributário
  - Alíquotas automáticas
  - Validações + salvamento
```

#### **Terça (8h): Regras Simples Nacional**
```yaml
Manhã (4h):
  - Anexo III vs V automático
  - Tabela alíquotas por faturamento
  - Cálculo DAS automático

Tarde (4h):
  - ISS municipal por cidade
  - Deduções permitidas
  - Preview cálculos
```

#### **Quarta (8h): Motor Contábil Visual**
```yaml
Manhã (4h):
  - Componente AccountingRulesEngine.tsx
  - Interface drag-drop regras
  - Preview partidas dobradas

Tarde (4h):
  - Integração com plano contas
  - Centros resultado automático
  - Validação balancete real-time
```

#### **Quinta (8h): Integração Wizards**
```yaml
Manhã (4h):
  - Wizard Avaliação → Motor contábil
  - Wizard Atendimento → Motor contábil
  - Eventos automáticos

Tarde (4h):
  - Testes integração
  - Validação lançamentos
  - Debug + logs
```

#### **Sexta (8h): Validação Semana 1**
```yaml
Manhã (4h):
  - Testes parametrização completa
  - Cenários por regime tributário
  - Validação cálculos

Tarde (4h):
  - Documentação técnica
  - Screenshots funcionalidades
  - Preparação semana 2
```

### **📅 SEMANA 2: AUTOMAÇÕES CPF/CNPJ + NFE**

#### **Segunda (8h): APIs Brasileiras Gratuitas**
```yaml
Manhã (4h):
  - Integração BrasilAPI
  - Serviços CPF/CNPJ/CEP
  - Cache consultas

Tarde (4h):
  - Validações robustas
  - Fallbacks offline
  - Rate limiting
```

#### **Terça (8h): Automação Cadastros**
```yaml
Manhã (4h):
  - Pacientes: CPF → preenchimento automático
  - Profissionais: CPF + validação CRO/CRM
  - UX otimizada

Tarde (4h):
  - Fornecedores: CNPJ → Receita Federal
  - Endereços: CEP → preenchimento automático
  - Duplicatas: Detecção automática
```

#### **Quarta (8h): NFE SEFAZ Automação**
```yaml
Manhã (4h):
  - Webhook SEFAZ setup
  - Parser XML NFe
  - Estrutura dados

Tarde (4h):
  - Criação fornecedor automática
  - Cadastro itens estoque
  - Geração conta a pagar
```

#### **Quinta (8h): Motor Contábil Automático**
```yaml
Manhã (4h):
  - NFe → Lançamentos automáticos
  - Venda → Lançamentos automáticos
  - Tributos → Provisões automáticas

Tarde (4h):
  - Centros resultado distribuição
  - Validação balancete
  - Auditoria lançamentos
```

#### **Sexta (8h): Validação + Deploy**
```yaml
Manhã (4h):
  - Testes jornada completa
  - Validação automações
  - Performance check

Tarde (4h):
  - Documentação usuário
  - Deploy staging
  - Preparação produção
```

---

## 🛠️ **ARQUITETURA TÉCNICA**

### **NOVOS SERVIÇOS**:
```typescript
// src/services/BrasilAPIService.ts (Novo)
export class BrasilAPIService {
  static async consultaCNPJ(cnpj: string) {
    // BrasilAPI gratuita
  }
  
  static async consultaCEP(cep: string) {
    // ViaCEP gratuita
  }
  
  static async getMunicipios() {
    // IBGE API gratuita
  }
}

// src/services/AccountingEngine.ts (Melhorar existente)
export class AccountingEngine {
  static async processEvent(evento: string, dados: any) {
    // Motor inteligente baseado em regras
  }
  
  static async calculateTaxes(transacao: any) {
    // Cálculos automáticos por regime
  }
}
```

### **COMPONENTES VISUAIS**:
```typescript
// src/components/Fiscal/TaxParameterization.tsx (Novo)
// src/components/Fiscal/AccountingRulesEngine.tsx (Novo)
// src/components/Fiscal/SimplesNacionalCalculator.tsx (Novo)
// src/components/Common/AutoFillCPFInput.tsx (Novo)
// src/components/Common/AutoFillCNPJInput.tsx (Novo)
```

---

## 📊 **RESULTADO ESPERADO**

### **✅ APÓS SPRINT (10 dias)**:
```yaml
🏥 Clínica configurada: Regime + CNAE + Município automático
👥 Cadastros: 90% preenchimento automático CPF/CNPJ
⚙️ Motor contábil: 100% lançamentos automáticos
📄 NFe: Processamento automático SEFAZ
💰 Tributos: Cálculo automático por regime
📊 Relatórios: Dados consistentes e auditáveis
```

### **🎯 DIFERENCIAL COMPETITIVO**:
- **Único sistema** com motor contábil brasileiro inteligente
- **Automação CPF/CNPJ** nativa gratuita
- **SEFAZ integrado** automático
- **Simples Nacional** calculado corretamente
- **ISS municipal** por cidade automático

---

## 📋 **APROVAÇÃO SPRINT**

### **ESCOPO FOCADO**:
1. ✅ **Parametrização fiscal** (tela configuração clínica)
2. ✅ **Motor contábil visual** (regras automáticas)
3. ✅ **Automação CPF/CNPJ** (APIs gratuitas)
4. ✅ **NFe SEFAZ** (processamento automático)
5. ✅ **Integração wizards** (eventos automáticos)

### **BENEFÍCIO IMEDIATO**:
- **Clínicas configuradas** automaticamente
- **Cadastros 90% automáticos**
- **Contabilização 100% correta**
- **Compliance fiscal** automático

---

**🎯 Sprint focada em tornar o sistema verdadeiramente útil para clínicas brasileiras!**

**🇧🇷 Diferencial nacional: Motor contábil inteligente + automações gratuitas!**

**⚙️ Base sólida: Aproveitando estrutura fiscal já implementada!**

**🚀 Posso iniciar a sprint de automações essenciais?** ✨
