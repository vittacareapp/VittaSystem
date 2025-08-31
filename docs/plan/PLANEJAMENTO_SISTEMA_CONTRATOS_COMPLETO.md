# 📋 Planejamento Completo - Sistema de Contratos e Centro de Resultados
**Data:** 08/01/2025  
**Desenvolvedor:** HelixDev  
**Objetivo:** Sistema completo de contratos digitais, aditivos e centro de resultados por especialidade  

---

## 📊 **ANÁLISE DO BANCO DE DADOS ATUAL**

### **Resumo das Tabelas - Tenant Modelo** ✅
```
SERVICES                  | 141 registros  ⭐ Principal tabela TUSS
APPOINTMENTS              |  10 registros  ⭐ Agendamentos de teste
ODONTOGRAM_ENTRIES        |   5 registros  
BANK_ACCOUNTS             |   3 registros  
COST_CENTERS              |   2 registros  ⚠️ Precisa expansão
FINANCIAL_CATEGORIES      |   2 registros  
QUOTES                    |   2 registros  
CONTRACT_TEMPLATES        |   1 registro   ⚠️ Precisa expansão
CONTRACTS                 |   1 registro   ⚠️ Precisa expansão
TENANTS                   |   1 registro   ✅ Clínica São João
PROFILES/USERS            |   1 registro   
PROFESSIONALS             |   1 registro   ⚠️ Precisa mais profissionais
PATIENTS                  |   1 registro   ⚠️ Precisa mais pacientes
SUPPLIERS/CUSTOMERS       |   1 registro   cada

TOTAL: 177 registros
```

### **Pontos Críticos Identificados:**
- ✅ **Services (141):** Base TUSS robusta para centro de resultados
- ⚠️ **Contract_templates (1):** Precisa modelos por especialidade
- ⚠️ **Cost_centers (2):** Precisa categorização por especialidade TUSS
- ⚠️ **Professionals (1):** Precisa diversidade de especialidades

---

## 🎯 **PLANEJAMENTO ESTRATÉGICO**

### **FASE 1: Fundação do Sistema (Semana 1-2)**
#### **1.1 Expansão de Dados Base**
- ✅ Criar profissionais por especialidade (médico, fisio, fono, radio)
- ✅ Expandir cost_centers baseado em categorias TUSS
- ✅ Criar mais pacientes para testes
- ✅ Estrutura de dados para contratos digitais

#### **1.2 Centro de Resultados TUSS**
- ✅ Mapear categorias TUSS por especialidade
- ✅ Classificar todos os 141 serviços por centro específico
- ✅ Interface de cadastro de centros de resultado
- ✅ Relatórios por especialidade

### **FASE 2: Sistema de Contratos (Semana 3-4)**
#### **2.1 Templates de Contrato por Especialidade**
- ✅ Odontologia: Modelo completo com procedimentos
- ✅ Medicina: Modelo para consultas e exames
- ✅ Fisioterapia: Modelo para tratamentos
- ✅ Fonoaudiologia: Modelo para terapias
- ✅ Radiologia: Modelo para exames de imagem

#### **2.2 Integração Assinatura Digital**
- ✅ Integração D4Sign API
- ✅ Integração Gov.br (quando disponível)
- ✅ Fluxo completo de assinatura
- ✅ Validação e armazenamento

### **FASE 3: Sistema de Aditivos (Semana 5-6)**
#### **3.1 Aditivos Contratuais**
- ✅ Geração automática via wizard
- ✅ Vinculação com procedimentos
- ✅ Condições de pagamento
- ✅ Cronograma de tratamento

#### **3.2 Integração Financeira**
- ✅ Geração automática de financeiro
- ✅ Contabilização automática
- ✅ Emissão de notas fiscais
- ✅ Centro de resultados por aditivo

### **FASE 4: Integração e Testes (Semana 7-8)**
- ✅ Testes end-to-end completos
- ✅ Validação jurídica dos contratos
- ✅ Performance e otimização
- ✅ Documentação completa

---

## 🏗️ **ARQUITETURA DETALHADA**

### **1. SISTEMA DE CONTRATOS**

#### **1.1 Estrutura de Dados**
```typescript
interface ContractTemplate {
  id: string;
  tenant_id: string;
  name: string;
  specialty: 'odontologia' | 'medicina' | 'fisioterapia' | 'fonoaudiologia' | 'radiologia';
  version: string;
  content: string; // Template com variáveis
  variables: ContractVariable[]; // Campos dinâmicos
  legal_basis: string[]; // Base legal
  active: boolean;
  created_at: string;
  updated_at: string;
}

interface ContractVariable {
  key: string; // {{clinic_name}}, {{patient_name}}
  label: string;
  type: 'text' | 'number' | 'date' | 'currency';
  source: 'clinic' | 'patient' | 'professional' | 'custom';
  required: boolean;
}

interface Contract {
  id: string;
  tenant_id: string;
  template_id: string;
  patient_id: string;
  professional_id: string;
  contract_number: string;
  content: string; // Conteúdo final processado
  status: 'draft' | 'pending_signature' | 'signed' | 'cancelled' | 'expired';
  signature_data: SignatureData;
  financial_integration: FinancialIntegration;
  created_at: string;
  signed_at?: string;
  expires_at?: string;
}

interface SignatureData {
  d4sign_document_id?: string;
  govbr_transaction_id?: string;
  signatures: ContractSignature[];
}

interface ContractSignature {
  signer_type: 'clinic' | 'patient' | 'professional' | 'witness';
  signer_id: string;
  signed_at?: string;
  signature_method: 'd4sign' | 'govbr' | 'digital_certificate';
  ip_address?: string;
  geolocation?: string;
}
```

#### **1.2 Templates por Especialidade**

##### **ODONTOLOGIA:**
```
CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

Entre {{clinic_name}}, CNPJ {{clinic_cnpj}}, estabelecida em {{clinic_address}},
doravante denominada CONTRATADA, e {{patient_name}}, CPF {{patient_cpf}},
residente em {{patient_address}}, doravante denominado CONTRATANTE.

CLÁUSULA 1ª - DO OBJETO
A CONTRATADA compromete-se a prestar serviços odontológicos ao CONTRATANTE,
conforme plano de tratamento estabelecido e acordado entre as partes.

CLÁUSULA 2ª - DOS PROCEDIMENTOS INCLUSOS
{{procedures_list}}

CLÁUSULA 3ª - DO VALOR E FORMA DE PAGAMENTO
O valor total dos serviços é de R$ {{total_value}}, a ser pago da seguinte forma:
{{payment_conditions}}

CLÁUSULA 4ª - DAS RESPONSABILIDADES
4.1 - Da CONTRATADA:
- Prestar os serviços com qualidade e segurança
- Utilizar materiais de primeira qualidade
- Manter sigilo profissional
- Fornecer garantia conforme especificado

4.2 - Do CONTRATANTE:
- Comparecer às consultas agendadas
- Seguir as orientações pós-tratamento
- Efetuar os pagamentos nas datas acordadas
- Informar problemas de saúde relevantes

CLÁUSULA 5ª - DA GARANTIA
Os procedimentos possuem garantia conforme especificação técnica:
{{warranty_terms}}

CLÁUSULA 6ª - DO CANCELAMENTO
{{cancellation_terms}}

CLÁUSULA 7ª - DO FORO
Fica eleito o foro de {{clinic_city}} para dirimir questões oriundas deste contrato.

{{clinic_city}}, {{contract_date}}

_____________________          _____________________
{{clinic_responsible}}         {{patient_name}}
CONTRATADA                     CONTRATANTE
```

##### **MEDICINA:**
```
CONTRATO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS

Entre {{clinic_name}}, CNPJ {{clinic_cnpj}}, estabelecida em {{clinic_address}},
doravante denominada CONTRATADA, e {{patient_name}}, CPF {{patient_cpf}},
doravante denominado CONTRATANTE.

CLÁUSULA 1ª - DO OBJETO
A CONTRATADA compromete-se a prestar serviços médicos especializados em {{specialty}},
incluindo consultas, exames e procedimentos conforme indicação médica.

CLÁUSULA 2ª - DOS SERVIÇOS INCLUSOS
{{services_list}}

CLÁUSULA 3ª - DAS CONSULTAS E RETORNOS
{{consultation_terms}}

CLÁUSULA 4ª - DOS EXAMES E PROCEDIMENTOS
{{procedures_terms}}

CLÁUSULA 5ª - DO VALOR E PAGAMENTO
{{payment_terms}}

CLÁUSULA 6ª - DAS RESPONSABILIDADES MÉDICAS
{{medical_responsibilities}}

CLÁUSULA 7ª - DO SIGILO MÉDICO
{{confidentiality_terms}}

CLÁUSULA 8ª - DAS DISPOSIÇÕES FINAIS
{{final_provisions}}
```

### **2. SISTEMA DE ADITIVOS**

#### **2.1 Estrutura de Aditivos**
```typescript
interface ContractAddendum {
  id: string;
  contract_id: string;
  tenant_id: string;
  addendum_number: number;
  type: 'service_addition' | 'payment_change' | 'schedule_change' | 'scope_change';
  description: string;
  content: string;
  
  // Serviços adicionais
  additional_services: AdditionalService[];
  
  // Alterações financeiras
  financial_changes: FinancialChange;
  
  // Status e aprovações
  status: 'draft' | 'pending_approval' | 'approved' | 'signed' | 'active';
  approval_workflow: ApprovalStep[];
  
  // Integração automática
  auto_generate_financial: boolean;
  auto_generate_nf: boolean;
  cost_center_id: string;
  
  created_at: string;
  effective_date: string;
  signed_at?: string;
}

interface AdditionalService {
  service_id: string;
  quantity: number;
  unit_price: number;
  total_price: number;
  schedule: ServiceSchedule[];
  warranty_terms?: string;
}

interface ServiceSchedule {
  session_number: number;
  scheduled_date: string;
  duration_minutes: number;
  professional_id: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
}

interface FinancialChange {
  total_addition: number;
  payment_terms: PaymentTerm[];
  discount?: number;
  installments?: InstallmentPlan;
}
```

#### **2.2 Fluxo de Geração de Aditivos**
```
1. WIZARD DE ATENDIMENTO
   ↓
2. PROFISSIONAL INDICA PROCEDIMENTOS ADICIONAIS
   ↓
3. SISTEMA GERA ADITIVO AUTOMATICAMENTE
   ↓
4. CÁLCULO DE PREÇOS E CONDIÇÕES
   ↓
5. APROVAÇÃO INTERNA (SE NECESSÁRIO)
   ↓
6. ENVIO PARA ASSINATURA DIGITAL
   ↓
7. INTEGRAÇÃO FINANCEIRA AUTOMÁTICA
   ↓
8. GERAÇÃO DE NOTAS FISCAIS
   ↓
9. CONTABILIZAÇÃO POR CENTRO DE RESULTADO
```

### **3. CENTRO DE RESULTADOS TUSS**

#### **3.1 Estrutura de Centros**
```typescript
interface ResultCenter {
  id: string;
  tenant_id: string;
  name: string;
  code: string; // Código interno
  tuss_category: string; // Categoria TUSS principal
  specialty: string;
  description: string;
  
  // Configurações financeiras
  revenue_account_id: string;
  cost_account_id: string;
  profit_margin_target: number;
  
  // Responsável
  manager_id: string;
  
  // Classificação automática
  service_classification_rules: ClassificationRule[];
  
  active: boolean;
  created_at: string;
}

interface ClassificationRule {
  rule_type: 'tuss_code' | 'service_category' | 'professional_type';
  pattern: string;
  priority: number;
}
```

#### **3.2 Categorização TUSS por Especialidade**
```typescript
const TUSS_CATEGORIES_BY_SPECIALTY = {
  odontologia: [
    '31101012', // Consulta odontológica inicial
    '31101020', // Consulta odontológica de retorno
    '31102016', // Radiografia intraoral
    '31201016', // Profilaxia dental
    // ... mais códigos
  ],
  medicina: [
    '10101012', // Consulta médica inicial
    '10101020', // Consulta médica de retorno
    '20101015', // Eletrocardiograma
    // ... mais códigos
  ],
  fisioterapia: [
    '50101010', // Consulta fisioterápica inicial
    '50201020', // Sessão de fisioterapia
    // ... mais códigos
  ],
  fonoaudiologia: [
    '60101012', // Consulta fonoaudiológica inicial
    '60201018', // Sessão de fonoterapia
    // ... mais códigos
  ],
  radiologia: [
    '40101015', // Radiografia simples
    '40201020', // Tomografia computadorizada
    '40301025', // Ressonância magnética
    // ... mais códigos
  ]
};
```

---

## 🔧 **IMPLEMENTAÇÃO TÉCNICA**

### **ETAPA 1: Expansão da Base de Dados**

#### **1.1 Novos Profissionais por Especialidade**
```typescript
// Adicionar ao mockData.ts
const newProfessionals = [
  {
    id: uuidv4(),
    tenant_id: TENANT_ID,
    first_name: 'Dr. Carlos',
    last_name: 'Oliveira',
    professional_type: 'doctor',
    specialty: 'Cardiologia',
    council: 'CRM-SP',
    council_number: '123456'
  },
  {
    id: uuidv4(),
    tenant_id: TENANT_ID,
    first_name: 'Dra. Ana',
    last_name: 'Silva',
    professional_type: 'physiotherapist',
    specialty: 'Fisioterapia Ortopédica',
    council: 'CREFITO-3',
    council_number: '12345-F'
  },
  // ... mais profissionais
];
```

#### **1.2 Centros de Resultado por Especialidade**
```typescript
const resultCenters = [
  {
    id: uuidv4(),
    name: 'Centro de Odontologia',
    code: 'ODONTO-001',
    tuss_category: '31',
    specialty: 'odontologia',
    services_count: 45 // Dos 141 serviços
  },
  {
    id: uuidv4(),
    name: 'Centro de Medicina Geral',
    code: 'MED-001',
    tuss_category: '10',
    specialty: 'medicina',
    services_count: 32
  },
  // ... mais centros
];
```

### **ETAPA 2: Sistema de Contratos**

#### **2.1 Componente ContractManager**
```typescript
// src/components/Contracts/ContractManager.tsx
export default function ContractManager() {
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  
  // Funcionalidades:
  // - Gestão de templates por especialidade
  // - Geração de contratos
  // - Integração com assinatura digital
  // - Acompanhamento de status
}
```

#### **2.2 Serviço de Assinatura Digital**
```typescript
// src/services/digitalSignatureService.ts
export class DigitalSignatureService {
  static async createD4SignDocument(contractData: Contract): Promise<string> {
    // Integração com D4Sign API
  }
  
  static async createGovBrSignature(contractData: Contract): Promise<string> {
    // Integração com Gov.br (futuro)
  }
  
  static async checkSignatureStatus(documentId: string): Promise<SignatureStatus> {
    // Verificar status da assinatura
  }
}
```

### **ETAPA 3: Sistema de Aditivos**

#### **3.1 Integração com Wizard**
```typescript
// src/components/Clinical/WizardAtendimento/EtapaFinalizacao.tsx
const handleGenerateAddendum = async (additionalProcedures: Procedure[]) => {
  const addendum = await ContractService.generateAddendum({
    contract_id: currentContract.id,
    additional_services: additionalProcedures,
    auto_generate_financial: true,
    auto_generate_nf: true
  });
  
  // Enviar para aprovação/assinatura
  await DigitalSignatureService.sendForSignature(addendum);
};
```

#### **3.2 Integração Financeira Automática**
```typescript
// src/services/contractIntegrationService.ts
export class ContractIntegrationService {
  static async processSignedAddendum(addendum: ContractAddendum) {
    // 1. Gerar lançamentos financeiros
    await FinancialService.createAccountsReceivable(addendum);
    
    // 2. Gerar contabilização
    await AccountingService.createJournalEntries(addendum);
    
    // 3. Gerar nota fiscal (se configurado)
    if (addendum.auto_generate_nf) {
      await NFService.generateNF(addendum);
    }
    
    // 4. Atualizar centro de resultados
    await ResultCenterService.updateResults(addendum);
  }
}
```

---

## 📊 **CRONOGRAMA DETALHADO**

### **SEMANA 1-2: Fundação**
- **Dia 1-2:** Expansão mockData com profissionais e centros
- **Dia 3-4:** Implementação centro de resultados TUSS
- **Dia 5-7:** Interface de cadastro de centros
- **Dia 8-10:** Classificação automática dos 141 serviços

### **SEMANA 3-4: Contratos**
- **Dia 11-12:** Templates de contrato por especialidade
- **Dia 13-14:** Sistema de variáveis dinâmicas
- **Dia 15-16:** Integração D4Sign
- **Dia 17-18:** Interface de gestão de contratos

### **SEMANA 5-6: Aditivos**
- **Dia 19-20:** Sistema de aditivos contratuais
- **Dia 21-22:** Integração com wizard de atendimento
- **Dia 23-24:** Integração financeira automática
- **Dia 25-26:** Sistema de aprovações

### **SEMANA 7-8: Finalização**
- **Dia 27-28:** Testes end-to-end
- **Dia 29-30:** Otimização e correções
- **Dia 31-32:** Documentação e entrega

---

## 🎯 **ENTREGÁVEIS**

### **MÓDULOS PRINCIPAIS**
1. **ContractManager** - Gestão completa de contratos
2. **ResultCenterManager** - Centro de resultados por especialidade
3. **AddendumGenerator** - Geração automática de aditivos
4. **DigitalSignatureIntegration** - Assinatura digital completa
5. **FinancialIntegration** - Integração financeira automática

### **TEMPLATES DE CONTRATO**
- ✅ Odontologia (completo com procedimentos)
- ✅ Medicina (consultas e exames)
- ✅ Fisioterapia (tratamentos)
- ✅ Fonoaudiologia (terapias)
- ✅ Radiologia (exames de imagem)

### **INTEGRAÇÕES**
- ✅ D4Sign API (assinatura digital)
- ✅ Gov.br (preparado para futuro)
- ✅ Sistema financeiro (automático)
- ✅ Contabilidade (automática)
- ✅ Nota fiscal (automática)

### **RELATÓRIOS**
- ✅ Centro de resultados por especialidade
- ✅ Contratos por status
- ✅ Aditivos pendentes
- ✅ Performance financeira por centro

---

## 💡 **INOVAÇÕES DO SISTEMA**

### **1. Geração Automática de Aditivos**
- Profissional indica procedimento no wizard → Aditivo gerado automaticamente
- Cálculo automático de preços baseado na tabela TUSS
- Integração imediata com financeiro

### **2. Centro de Resultados Inteligente**
- Classificação automática baseada em códigos TUSS
- Relatórios por especialidade em tempo real
- Margem de lucro por centro

### **3. Contratos Dinâmicos**
- Templates com variáveis que se adaptam à especialidade
- Integração com dados da clínica e paciente
- Assinatura digital integrada

### **4. Fluxo Completo Automatizado**
```
CONSULTA → INDICAÇÃO → ADITIVO → ASSINATURA → FINANCEIRO → NF → CONTABILIDADE
```

---

## ⚡ **PRÓXIMOS PASSOS IMEDIATOS**

### **1. APROVAR PLANEJAMENTO** ✅
- Validar estrutura proposta
- Confirmar especialidades
- Ajustar cronograma se necessário

### **2. INICIAR IMPLEMENTAÇÃO**
- Expandir mockData com novos dados
- Criar estrutura de centros de resultado
- Implementar classificação TUSS

### **3. PRIORIDADES**
1. **Centro de Resultados** (base para tudo)
2. **Templates de Contrato** (por especialidade)
3. **Sistema de Aditivos** (integração wizard)
4. **Assinatura Digital** (D4Sign)

---

## 🏆 **RESULTADO ESPERADO**

### **Sistema Completo de Contratos** ✅
- **5 especialidades** com templates específicos
- **Assinatura digital** integrada (D4Sign + Gov.br)
- **Aditivos automáticos** via wizard
- **Integração financeira** completa
- **Centro de resultados** por especialidade TUSS
- **141 serviços** classificados automaticamente

### **Benefícios para a Clínica:**
- ✅ **Contratos jurídicos** por especialidade
- ✅ **Assinatura digital** válida legalmente
- ✅ **Aditivos automáticos** sem retrabalho
- ✅ **Financeiro integrado** automaticamente
- ✅ **Notas fiscais** geradas automaticamente
- ✅ **Centro de resultados** em tempo real
- ✅ **Relatórios gerenciais** por especialidade

**O sistema será o mais completo do mercado para gestão de contratos em clínicas multiespecialidades!** 🚀

---

**Desenvolvido por:** HelixDev  
**Estimativa Total:** 8 semanas (32 dias úteis)  
**Complexidade:** Alta  
**Impacto:** Revolucionário  

*"A excelência está na integração perfeita entre jurídico, operacional e financeiro."* - HelixDev
