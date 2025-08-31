# 🔍 **ESTRATÉGIA PARA CATÁLOGO TUSS COMPLETO - VITTACARE**

## 📊 **STATUS ATUAL vs OBJETIVO**

**SITUAÇÃO ATUAL:**
- ✅ 5 serviços TUSS implementados
- ✅ Estrutura de dados preservada
- ✅ Segmentação por especialidade (`specialty_category`)

**OBJETIVO:**
- 🎯 85+ serviços odontológicos (padrão da comunidade)
- 🎯 Segmentação completa por especialidades
- 🎯 Códigos TUSS/CBHPM oficiais
- 🎯 Preços de referência atualizados

---

## 🏗️ **ESTRUTURA ATUAL PRESERVADA**

### 📋 **Schema de Dados (NÃO ALTERAR)**
```typescript
interface Service {
  id: string;
  tenant_id: string | null;    // null = serviço oficial
  tuss_code: string;           // Código TUSS oficial
  cbhpm_code: string;          // Código CBHPM oficial  
  name: string;                // Nome do procedimento
  description: string;         // Descrição detalhada
  category: string;            // Categoria principal
  subcategory: string;         // Subcategoria específica
  specialty_category: string;  // 'odontologia' (manter)
  complexity_level: 'low' | 'medium' | 'high';
  duration_minutes: number;    // Duração estimada
  reference_price: number;     // Preço tabela TUSS
  clinic_price: number;        // Preço praticado clínica
  requires_authorization: boolean;
  is_official: boolean;        // true para serviços oficiais
  active: boolean;
  created_at: string;
  updated_at: string;
}
```

---

## 🎯 **ESTRATÉGIA DE IMPLEMENTAÇÃO**

### **FASE 1: MAPEAMENTO E PESQUISA (1-2 dias)**

#### 1.1 **Fontes Oficiais Identificadas**
- ✅ **ANS (Agência Nacional de Saúde Suplementar)** - Resolução RN 465/2021
- ✅ **Tabela TUSS oficial 2024** - Terminologia Unificada
- ✅ **CBHPM** - Classificação Brasileira Hierarquizada de Procedimentos Médicos
- ✅ **CFO** - Conselho Federal de Odontologia

#### 1.2 **Benchmarks da Comunidade**
- ✅ Planos Amil Dental (376 procedimentos)
- ✅ SulAmérica Odonto (400+ procedimentos)
- ✅ Catálogos regionais (85 serviços odontológicos padrão)

### **FASE 2: SEGMENTAÇÃO POR ESPECIALIDADES (1 dia)**

#### 2.1 **Especialidades Odontológicas Identificadas**
```javascript
const ESPECIALIDADES_ODONTOLOGIA = {
  // Básicas
  'odontologia_geral': 'Odontologia Geral',
  'dentistica': 'Dentística',
  'preventiva': 'Odontologia Preventiva',
  
  // Especializadas
  'endodontia': 'Endodontia',
  'periodontia': 'Periodontia', 
  'cirurgia_oral': 'Cirurgia Oral',
  'ortodontia': 'Ortodontia',
  'protese': 'Prótese Dentária',
  'implantodontia': 'Implantodontia',
  'odontopediatria': 'Odontopediatria',
  
  // Especiais
  'radiologia_oral': 'Radiologia Oral',
  'patologia_oral': 'Patologia Oral',
  'dtm': 'DTM e Dor Orofacial',
  'estetica': 'Odontologia Estética'
};
```

#### 2.2 **Estrutura de Categorização**
```javascript
const ESTRUTURA_CATEGORIAS = {
  // Preventivos
  'Consultas': ['Consulta inicial', 'Consulta retorno', 'Urgência'],
  'Prevenção': ['Limpeza', 'Aplicação flúor', 'Selantes'],
  'Diagnóstico': ['Radiografias', 'Exames', 'Biópsias'],
  
  // Restauradores
  'Dentística': ['Restaurações diretas', 'Restaurações indiretas'],
  'Endodontia': ['Tratamento canal', 'Retratamento', 'Apicectomia'],
  'Periodontia': ['Raspagem', 'Cirurgia periodontal', 'Enxertos'],
  
  // Cirúrgicos
  'Cirurgia Oral': ['Exodontia simples', 'Exodontia complexa', 'Implantes'],
  'Prótese': ['Próteses fixas', 'Próteses removíveis', 'Próteses totais'],
  'Ortodontia': ['Aparelhos fixos', 'Aparelhos móveis', 'Contenções']
};
```

### **FASE 3: COLETA DE DADOS OFICIAIS (2-3 dias)**

#### 3.1 **Scripts de Extração Automatizada**
```javascript
// Script para extrair dados da tabela TUSS oficial
const extrairTUSSOdontologia = async () => {
  const especialidades = [
    '311', // Odontologia Geral  
    '312', // Dentística
    '313', // Endodontia
    '314', // Periodontia
    '315', // Cirurgia Oral
    '316', // Ortodontia
    '317', // Prótese
    '318', // Implantodontia
    '319'  // Odontopediatria
  ];
  
  // Extrair procedimentos por código de especialidade
  // Mapear códigos TUSS → CBHPM
  // Obter preços de referência
  // Classificar por complexidade
};
```

#### 3.2 **Fontes de Preços Atualizados**
- **CBHPM 2024** - Preços de referência oficiais
- **Pesquisas regionais** - Preços praticados no mercado
- **Planos de saúde** - Valores de reembolso
- **Sindicatos odontológicos** - Tabelas regionais

### **FASE 4: ESTRUTURAÇÃO DOS DADOS (1-2 dias)**

#### 4.1 **Template de Serviço Completo**
```javascript
const templateServicoTUSS = {
  id: 'uuid-v4-gerado',
  tenant_id: null, // Serviço oficial
  tuss_code: '31101012', // Código TUSS oficial
  cbhpm_code: '81000030', // Código CBHPM correspondente
  name: 'Nome oficial do procedimento',
  description: 'Descrição técnica completa do procedimento',
  category: 'Categoria principal (ex: Consultas)',
  subcategory: 'Subcategoria específica (ex: Consulta inicial)',
  specialty_category: 'odontologia', // SEMPRE 'odontologia'
  complexity_level: 'low|medium|high',
  duration_minutes: 60, // Tempo estimado
  reference_price: 85.00, // Preço tabela oficial
  clinic_price: 120.00, // Preço sugerido clínica (+40%)
  requires_authorization: false, // true para procedimentos complexos
  is_official: true, // SEMPRE true para serviços oficiais
  active: true,
  created_at: '2024-01-01T00:00:00Z',
  updated_at: '2024-01-01T00:00:00Z'
};
```

#### 4.2 **Critérios de Classificação**
```javascript
const CRITERIOS_CLASSIFICACAO = {
  complexity_level: {
    'low': ['Consultas', 'Prevenção', 'Restaurações simples'],
    'medium': ['Endodontia', 'Periodontia', 'Exodontias'],
    'high': ['Implantes', 'Cirurgias', 'Próteses complexas']
  },
  
  requires_authorization: {
    true: ['Implantes', 'Cirurgias complexas', 'Ortodontia'],
    false: ['Consultas', 'Limpezas', 'Restaurações']
  },
  
  duration_minutes: {
    30: ['Consultas simples', 'Aplicação flúor'],
    60: ['Consultas completas', 'Limpezas'],
    90: ['Restaurações', 'Endodontia simples'],
    120: ['Cirurgias', 'Endodontia complexa'],
    150: ['Implantes', 'Próteses']
  }
};
```

---

## 🚀 **PLANO DE EXECUÇÃO DETALHADO**

### **SEMANA 1: COLETA E ESTRUTURAÇÃO**

#### **Dia 1: Setup e Pesquisa**
```bash
# 1. Criar estrutura de trabalho
mkdir -p scripts/tuss-expansion/{data,scripts,templates}

# 2. Scripts de coleta
touch scripts/tuss-expansion/scripts/{
  extract-tuss-codes.js,
  map-cbhpm-codes.js,
  fetch-market-prices.js,
  validate-data.js
}

# 3. Templates de dados
touch scripts/tuss-expansion/templates/{
  service-template.js,
  category-mapping.js,
  specialty-groups.js
}
```

#### **Dia 2-3: Extração de Dados**
- ✅ Extrair códigos TUSS oficiais para odontologia
- ✅ Mapear códigos CBHPM correspondentes
- ✅ Coletar preços de referência atualizados
- ✅ Classificar por especialidade e complexidade

#### **Dia 4-5: Estruturação e Validação**
- ✅ Estruturar dados no formato do schema atual
- ✅ Validar integridade dos dados
- ✅ Testar compatibilidade com sistema atual
- ✅ Gerar arquivo final de importação

### **SEMANA 2: IMPLEMENTAÇÃO E TESTES**

#### **Dia 6: Importação**
```javascript
// Script de importação para mockData.ts
const importTUSSServices = () => {
  // 1. Backup dos dados atuais
  // 2. Merge dos novos serviços
  // 3. Validação da estrutura
  // 4. Atualização do arquivo
};
```

#### **Dia 7: Testes e Validação**
- ✅ Testes de carregamento dos dados
- ✅ Validação da interface de usuário
- ✅ Verificação dos filtros por especialidade
- ✅ Testes de performance

---

## 📊 **ESTRUTURA FINAL ESPERADA**

### **Distribuição por Especialidades (85+ serviços)**
```javascript
const DISTRIBUICAO_SERVICOS = {
  'Consultas': 8,           // Inicial, retorno, urgência, etc.
  'Prevenção': 12,          // Limpeza, flúor, selantes, etc.
  'Diagnóstico': 10,        // Radiografias, exames, etc.
  'Dentística': 15,         // Restaurações variadas
  'Endodontia': 8,          // Canal, retratamento, etc.
  'Periodontia': 10,        // Raspagem, cirurgias, etc.
  'Cirurgia Oral': 12,      // Exodontias, implantes, etc.
  'Prótese': 10,            // Fixas, removíveis, totais
  'Ortodontia': 6,          // Aparelhos, contenções
  'Especialidades': 4       // DTM, estética, etc.
  
  // TOTAL: 95 serviços
};
```

### **Exemplo de Expansão por Categoria**

#### **CONSULTAS (8 serviços)**
```javascript
const CONSULTAS_EXPANDIDAS = [
  {
    tuss_code: '31101012',
    name: 'Consulta odontológica inicial',
    category: 'Consultas',
    subcategory: 'Consulta inicial',
    complexity_level: 'low'
  },
  {
    tuss_code: '31101020',
    name: 'Consulta odontológica de retorno',
    category: 'Consultas', 
    subcategory: 'Consulta retorno',
    complexity_level: 'low'
  },
  {
    tuss_code: '31101039',
    name: 'Consulta odontológica de urgência',
    category: 'Consultas',
    subcategory: 'Urgência',
    complexity_level: 'medium'
  }
  // ... mais 5 tipos de consulta
];
```

#### **DENTÍSTICA (15 serviços)**
```javascript
const DENTISTICA_EXPANDIDA = [
  // Restaurações diretas (5)
  {
    tuss_code: '31301052',
    name: 'Restauração de resina composta - uma face',
    category: 'Dentística',
    subcategory: 'Restaurações diretas',
    complexity_level: 'low'
  },
  {
    tuss_code: '31301060',
    name: 'Restauração de resina composta - duas faces',
    category: 'Dentística',
    subcategory: 'Restaurações diretas', 
    complexity_level: 'medium'
  },
  // ... até 5 faces
  
  // Restaurações indiretas (5)
  {
    tuss_code: '31302010',
    name: 'Inlay/onlay em resina composta',
    category: 'Dentística',
    subcategory: 'Restaurações indiretas',
    complexity_level: 'high'
  },
  // ... mais tipos
  
  // Tratamentos estéticos (5)
  {
    tuss_code: '31303018',
    name: 'Clareamento dental',
    category: 'Dentística',
    subcategory: 'Estética',
    complexity_level: 'medium'
  }
  // ... mais tratamentos
];
```

---

## 🛠️ **FERRAMENTAS E RECURSOS**

### **Scripts Automatizados**
```javascript
// 1. Extrator de dados TUSS
const extractTUSSData = {
  source: 'https://www.ans.gov.br/tuss',
  target: 'odontologia',
  format: 'json'
};

// 2. Mapeador CBHPM
const mapCBHPMCodes = {
  input: 'tuss-codes.json',
  output: 'tuss-cbhpm-mapping.json'
};

// 3. Gerador de preços
const generatePrices = {
  reference: 'cbhpm-2024.json',
  markup: 0.4, // 40% acima da tabela
  region: 'nacional'
};
```

### **Validadores de Dados**
```javascript
const validateTUSSService = (service) => {
  const required = [
    'tuss_code', 'cbhpm_code', 'name', 
    'category', 'specialty_category'
  ];
  
  const valid = required.every(field => service[field]);
  const validSpecialty = service.specialty_category === 'odontologia';
  const validComplexity = ['low', 'medium', 'high'].includes(service.complexity_level);
  
  return valid && validSpecialty && validComplexity;
};
```

---

## 🎯 **BENEFÍCIOS ESPERADOS**

### **Para o Sistema**
- ✅ **Catálogo completo** com 85+ procedimentos
- ✅ **Segmentação profissional** por especialidades
- ✅ **Códigos oficiais** TUSS/CBHPM válidos
- ✅ **Preços atualizados** baseados no mercado

### **Para as Clínicas**
- ✅ **Cobertura total** dos procedimentos odontológicos
- ✅ **Filtros inteligentes** por especialidade
- ✅ **Precificação assertiva** baseada em referências
- ✅ **Conformidade regulatória** com ANS/CFO

### **Para os Usuários**
- ✅ **Busca eficiente** por tipo de tratamento
- ✅ **Informações completas** sobre procedimentos
- ✅ **Transparência** nos preços e códigos
- ✅ **Experiência profissional** na plataforma

---

## 📅 **CRONOGRAMA DE EXECUÇÃO**

### **SPRINT PREPARATÓRIA (3 dias)**
- **Dia 1:** Setup do ambiente e coleta inicial
- **Dia 2:** Extração de dados oficiais TUSS/CBHPM
- **Dia 3:** Estruturação e validação dos dados

### **SPRINT DE IMPLEMENTAÇÃO (2 dias)**
- **Dia 4:** Importação e merge com dados existentes
- **Dia 5:** Testes, validação e documentação

### **ENTREGA**
- ✅ **85+ serviços** odontológicos implementados
- ✅ **Segmentação completa** por especialidades
- ✅ **Documentação técnica** da expansão
- ✅ **Scripts reutilizáveis** para futuras atualizações

---

## 🔍 **PRÓXIMOS PASSOS RECOMENDADOS**

### **1. APROVAÇÃO DA ESTRATÉGIA**
- [ ] Revisão do plano pelo Visionário
- [ ] Aprovação do cronograma de 5 dias
- [ ] Definição de prioridades de especialidades

### **2. PREPARAÇÃO DO AMBIENTE**
- [ ] Setup dos scripts de extração
- [ ] Configuração das fontes de dados
- [ ] Preparação dos templates

### **3. EXECUÇÃO MONITORADA**
- [ ] Coleta incremental de dados
- [ ] Validação contínua da qualidade
- [ ] Testes paralelos durante implementação

---

## 💡 **CONSIDERAÇÕES TÉCNICAS**

### **Compatibilidade**
- ✅ **Schema preservado** - zero breaking changes
- ✅ **Dados existentes** mantidos integralmente
- ✅ **APIs compatíveis** com estrutura atual
- ✅ **Interface consistente** com padrão atual

### **Performance**
- ✅ **Indexação otimizada** por especialidade
- ✅ **Lazy loading** para grandes volumes
- ✅ **Cache inteligente** para consultas frequentes
- ✅ **Paginação eficiente** nos resultados

### **Manutenibilidade**
- ✅ **Scripts automatizados** para atualizações
- ✅ **Versionamento controlado** dos dados
- ✅ **Logs detalhados** de modificações
- ✅ **Rollback seguro** em caso de problemas

---

**🎉 RESULTADO FINAL ESPERADO:**
**Catálogo TUSS VittaCare com 85+ procedimentos odontológicos, segmentados por especialidades, códigos oficiais válidos e preços atualizados, mantendo 100% da compatibilidade com a estrutura atual.**

**🚀 PRONTO PARA INICIAR A IMPLEMENTAÇÃO! 🚀**
