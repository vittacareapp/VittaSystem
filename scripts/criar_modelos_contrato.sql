-- Criar modelos de contrato para o tenant padrão
-- Seguindo padrões brasileiros de contratos médicos/odontológicos

INSERT INTO contract_templates (
  tenant_id,
  name,
  specialty,
  content,
  variables,
  legal_basis,
  active
) VALUES 

-- 1. Modelo Geral Odontológico
(
  '00000000-0000-0000-0000-000000000001',
  'Contrato Geral de Prestação de Serviços Odontológicos',
  'odontologia',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: {{PATIENT_NAME}}, {{PATIENT_DOCUMENT}}, residente à {{PATIENT_ADDRESS}}
CONTRATADO: {{CLINIC_NAME}}, CNPJ {{CLINIC_CNPJ}}

CLÁUSULA 1ª - DO OBJETO
O presente contrato tem por objeto a prestação de serviços odontológicos especificados no plano de tratamento anexo.

CLÁUSULA 2ª - DOS SERVIÇOS
Os serviços incluem: {{SERVICES_LIST}}
Valor total: {{TOTAL_VALUE}}

CLÁUSULA 3ª - DO PAGAMENTO
Forma de pagamento: {{PAYMENT_TERMS}}
Vencimento: {{DUE_DATE}}

CLÁUSULA 4ª - DAS RESPONSABILIDADES
O paciente compromete-se a seguir as orientações profissionais e comparecer nas consultas agendadas.

Local e Data: {{CITY}}, {{CONTRACT_DATE}}

_________________________        _________________________
{{PATIENT_NAME}}                 {{PROFESSIONAL_NAME}}
CPF: {{PATIENT_DOCUMENT}}        {{PROFESSIONAL_COUNCIL}}',
  '["PATIENT_NAME", "PATIENT_DOCUMENT", "PATIENT_ADDRESS", "CLINIC_NAME", "CLINIC_CNPJ", "SERVICES_LIST", "TOTAL_VALUE", "PAYMENT_TERMS", "DUE_DATE", "CITY", "CONTRACT_DATE", "PROFESSIONAL_NAME", "PROFESSIONAL_COUNCIL"]',
  '["Lei 8.078/90 - Código de Defesa do Consumidor", "Resolução CFO 118/2012", "Lei 13.709/18 - LGPD"]',
  true
),

-- 2. Modelo Ortodôntico
(
  '00000000-0000-0000-0000-000000000001',
  'Contrato de Tratamento Ortodôntico',
  'odontologia',
  'CONTRATO DE TRATAMENTO ORTODÔNTICO

CONTRATANTE: {{PATIENT_NAME}}, {{PATIENT_DOCUMENT}}
CONTRATADO: {{CLINIC_NAME}}, {{PROFESSIONAL_NAME}} - {{PROFESSIONAL_COUNCIL}}

OBJETO: Tratamento ortodôntico conforme plano apresentado
Duração estimada: {{TREATMENT_DURATION}} meses
Valor total: {{TOTAL_VALUE}}

FORMA DE PAGAMENTO:
- Entrada: {{DOWN_PAYMENT}}
- Parcelas: {{INSTALLMENTS_COUNT}}x de {{INSTALLMENT_VALUE}}

RESPONSABILIDADES DO PACIENTE:
- Comparecer às consultas mensais
- Cuidar adequadamente do aparelho
- Seguir orientações de higiene

Assinatura: _________________ Data: {{CONTRACT_DATE}}',
  '["PATIENT_NAME", "PATIENT_DOCUMENT", "CLINIC_NAME", "PROFESSIONAL_NAME", "PROFESSIONAL_COUNCIL", "TREATMENT_DURATION", "TOTAL_VALUE", "DOWN_PAYMENT", "INSTALLMENTS_COUNT", "INSTALLMENT_VALUE", "CONTRACT_DATE"]',
  '["Resolução CFO 118/2012", "Lei 8.078/90 - CDC"]',
  true
),

-- 3. Modelo Protético
(
  '00000000-0000-0000-0000-000000000001',
  'Contrato de Serviços Protéticos',
  'odontologia',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS PROTÉTICOS

Paciente: {{PATIENT_NAME}}
Documento: {{PATIENT_DOCUMENT}}

SERVIÇOS PROTÉTICOS:
{{PROSTHETIC_SERVICES}}

Valor: {{TOTAL_VALUE}}
Prazo de entrega: {{DELIVERY_DEADLINE}}
Garantia: {{WARRANTY_PERIOD}}

Forma de pagamento: {{PAYMENT_TERMS}}

Local: {{CITY}}, {{CONTRACT_DATE}}

Assinaturas:
Paciente: _________________
Profissional: _____________',
  '["PATIENT_NAME", "PATIENT_DOCUMENT", "PROSTHETIC_SERVICES", "TOTAL_VALUE", "DELIVERY_DEADLINE", "WARRANTY_PERIOD", "PAYMENT_TERMS", "CITY", "CONTRACT_DATE"]',
  '["Resolução CFO 118/2012"]',
  true
),

-- 4. Modelo Médico Geral
(
  '00000000-0000-0000-0000-000000000001',
  'Contrato de Prestação de Serviços Médicos',
  'medicina',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS

CONTRATANTE: {{PATIENT_NAME}}, {{PATIENT_DOCUMENT}}
CONTRATADO: {{CLINIC_NAME}}, Dr(a). {{PROFESSIONAL_NAME}} - {{PROFESSIONAL_CRM}}

OBJETO: Prestação de serviços médicos conforme especialidade
Serviços: {{SERVICES_LIST}}
Valor: {{TOTAL_VALUE}}

PAGAMENTO: {{PAYMENT_TERMS}}

Responsabilidades médicas conforme Código de Ética Médica.

{{CITY}}, {{CONTRACT_DATE}}

_________________________
{{PROFESSIONAL_NAME}}
{{PROFESSIONAL_CRM}}',
  '["PATIENT_NAME", "PATIENT_DOCUMENT", "CLINIC_NAME", "PROFESSIONAL_NAME", "PROFESSIONAL_CRM", "SERVICES_LIST", "TOTAL_VALUE", "PAYMENT_TERMS", "CITY", "CONTRACT_DATE"]',
  '["Lei 8.078/90 - CDC", "Resolução CFM 2.217/18", "Lei 13.709/18 - LGPD"]',
  true
),

-- 5. Modelo Fisioterapia
(
  '00000000-0000-0000-0000-000000000001',
  'Contrato de Fisioterapia',
  'fisioterapia',
  'CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE FISIOTERAPIA

Paciente: {{PATIENT_NAME}}
Documento: {{PATIENT_DOCUMENT}}
Profissional: {{PROFESSIONAL_NAME}} - {{PROFESSIONAL_CREFITO}}

TRATAMENTO FISIOTERÁPICO:
Objetivo: {{TREATMENT_GOAL}}
Sessões: {{SESSIONS_COUNT}}
Valor por sessão: {{SESSION_VALUE}}
Total: {{TOTAL_VALUE}}

Pagamento: {{PAYMENT_TERMS}}

{{CITY}}, {{CONTRACT_DATE}}

Assinaturas:
Paciente: _________________
Fisioterapeuta: ___________',
  '["PATIENT_NAME", "PATIENT_DOCUMENT", "PROFESSIONAL_NAME", "PROFESSIONAL_CREFITO", "TREATMENT_GOAL", "SESSIONS_COUNT", "SESSION_VALUE", "TOTAL_VALUE", "PAYMENT_TERMS", "CITY", "CONTRACT_DATE"]',
  '["Lei 8.078/90 - CDC", "Resolução COFFITO 424/2013"]',
  true
);
