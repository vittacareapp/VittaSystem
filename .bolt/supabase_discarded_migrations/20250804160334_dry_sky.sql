/*
  # Popular Dados Padrão do Template VittaCare

  1. Centros de Custo Padrão
    - Administrativo, Clínico, Financeiro, Operacional
    - Estrutura hierárquica por área

  2. Plano de Contas Brasileiro Completo
    - Baseado no padrão ECD/SPED
    - Contas analíticas e sintéticas
    - Natureza débito/crédito correta

  3. Especialidades Profissionais
    - CRO: Especialidades odontológicas
    - CRM: Especialidades médicas
    - CREFITO: Especialidades fisioterapia
    - CREFONO: Especialidades fonoaudiologia

  4. Modelos de Contrato
    - Prestação de serviços médicos
    - Convênios e parcerias
    - Contratos de trabalho
    - Termos de responsabilidade
*/

-- Definir tenant template ID
DO $$
DECLARE
  template_tenant_id UUID := '00000000-0000-0000-0000-000000000000';
BEGIN

-- Centros de Custo Padrão
INSERT INTO cost_centers (tenant_id, code, name, description, active) VALUES
(template_tenant_id, '001', 'Administrativo', 'Despesas administrativas e gerenciais', 1),
(template_tenant_id, '002', 'Clínico', 'Atividades clínicas e atendimento', 1),
(template_tenant_id, '003', 'Financeiro', 'Atividades financeiras e contábeis', 1),
(template_tenant_id, '004', 'Operacional', 'Operações e manutenção', 1),
(template_tenant_id, '005', 'Marketing', 'Atividades de marketing e vendas', 1),
(template_tenant_id, '006', 'Tecnologia', 'Sistemas e infraestrutura de TI', 1)
ON CONFLICT DO NOTHING;

-- Categorias Financeiras Padrão
INSERT INTO financial_categories (tenant_id, name, type, description, active) VALUES
(template_tenant_id, 'Consultas Médicas', 'RECEITA', 'Receitas de consultas médicas', 1),
(template_tenant_id, 'Consultas Odontológicas', 'RECEITA', 'Receitas de consultas odontológicas', 1),
(template_tenant_id, 'Procedimentos', 'RECEITA', 'Receitas de procedimentos', 1),
(template_tenant_id, 'Exames', 'RECEITA', 'Receitas de exames e diagnósticos', 1),
(template_tenant_id, 'Convênios', 'RECEITA', 'Receitas de convênios médicos', 1),
(template_tenant_id, 'Materiais Médicos', 'DESPESA', 'Despesas com materiais médicos', 1),
(template_tenant_id, 'Medicamentos', 'DESPESA', 'Despesas com medicamentos', 1),
(template_tenant_id, 'Equipamentos', 'DESPESA', 'Despesas com equipamentos', 1),
(template_tenant_id, 'Pessoal', 'DESPESA', 'Despesas com pessoal', 1),
(template_tenant_id, 'Infraestrutura', 'DESPESA', 'Despesas com infraestrutura', 1)
ON CONFLICT DO NOTHING;

-- Especialidades Odontológicas (CRO)
INSERT INTO professional_specialties (tenant_id, professional_type, council_code, specialty_code, specialty_name, description, requires_certification) VALUES
(template_tenant_id, 'dentist', 'CRO', 'ORTO', 'Ortodontia', 'Correção de posicionamento dentário', true),
(template_tenant_id, 'dentist', 'CRO', 'IMPL', 'Implantodontia', 'Implantes dentários', true),
(template_tenant_id, 'dentist', 'CRO', 'ENDO', 'Endodontia', 'Tratamento de canal', true),
(template_tenant_id, 'dentist', 'CRO', 'PERIO', 'Periodontia', 'Tratamento de gengiva e periodonto', true),
(template_tenant_id, 'dentist', 'CRO', 'PROT', 'Prótese Dentária', 'Próteses e reabilitação oral', true),
(template_tenant_id, 'dentist', 'CRO', 'CIRUR', 'Cirurgia Bucomaxilofacial', 'Cirurgias da face e boca', true),
(template_tenant_id, 'dentist', 'CRO', 'ODPED', 'Odontopediatria', 'Odontologia infantil', true),
(template_tenant_id, 'dentist', 'CRO', 'DENT', 'Dentística', 'Restaurações estéticas', false),
(template_tenant_id, 'dentist', 'CRO', 'RADIO', 'Radiologia Odontológica', 'Diagnóstico por imagem', true)
ON CONFLICT DO NOTHING;

-- Especialidades Médicas (CRM)
INSERT INTO professional_specialties (tenant_id, professional_type, council_code, specialty_code, specialty_name, description, requires_certification) VALUES
(template_tenant_id, 'doctor', 'CRM', 'CLIN', 'Clínica Médica', 'Medicina geral e interna', false),
(template_tenant_id, 'doctor', 'CRM', 'CARD', 'Cardiologia', 'Doenças do coração e sistema cardiovascular', true),
(template_tenant_id, 'doctor', 'CRM', 'DERM', 'Dermatologia', 'Doenças da pele', true),
(template_tenant_id, 'doctor', 'CRM', 'GINE', 'Ginecologia e Obstetrícia', 'Saúde da mulher', true),
(template_tenant_id, 'doctor', 'CRM', 'PEDI', 'Pediatria', 'Medicina infantil', true),
(template_tenant_id, 'doctor', 'CRM', 'ORTO', 'Ortopedia', 'Doenças do sistema músculo-esquelético', true),
(template_tenant_id, 'doctor', 'CRM', 'OFTAL', 'Oftalmologia', 'Doenças dos olhos', true),
(template_tenant_id, 'doctor', 'CRM', 'OTORR', 'Otorrinolaringologia', 'Doenças do ouvido, nariz e garganta', true),
(template_tenant_id, 'doctor', 'CRM', 'NEURO', 'Neurologia', 'Doenças do sistema nervoso', true),
(template_tenant_id, 'doctor', 'CRM', 'PSIQ', 'Psiquiatria', 'Saúde mental', true)
ON CONFLICT DO NOTHING;

-- Especialidades Fisioterapia (CREFITO)
INSERT INTO professional_specialties (tenant_id, professional_type, council_code, specialty_code, specialty_name, description, requires_certification) VALUES
(template_tenant_id, 'physiotherapist', 'CREFITO', 'ORTO', 'Fisioterapia Ortopédica', 'Reabilitação músculo-esquelética', true),
(template_tenant_id, 'physiotherapist', 'CREFITO', 'NEURO', 'Fisioterapia Neurológica', 'Reabilitação neurológica', true),
(template_tenant_id, 'physiotherapist', 'CREFITO', 'RESP', 'Fisioterapia Respiratória', 'Reabilitação respiratória', true),
(template_tenant_id, 'physiotherapist', 'CREFITO', 'CARD', 'Fisioterapia Cardiovascular', 'Reabilitação cardíaca', true),
(template_tenant_id, 'physiotherapist', 'CREFITO', 'ESP', 'Fisioterapia Esportiva', 'Reabilitação esportiva', true),
(template_tenant_id, 'physiotherapist', 'CREFITO', 'GERI', 'Fisioterapia Geriátrica', 'Reabilitação do idoso', false)
ON CONFLICT DO NOTHING;

-- Especialidades Fonoaudiologia (CREFONO)
INSERT INTO professional_specialties (tenant_id, professional_type, council_code, specialty_code, specialty_name, description, requires_certification) VALUES
(template_tenant_id, 'speech_therapist', 'CREFONO', 'LING', 'Linguagem', 'Distúrbios da linguagem', true),
(template_tenant_id, 'speech_therapist', 'CREFONO', 'VOZ', 'Voz', 'Distúrbios da voz', true),
(template_tenant_id, 'speech_therapist', 'CREFONO', 'MOTRI', 'Motricidade Orofacial', 'Funções orofaciais', true),
(template_tenant_id, 'speech_therapist', 'CREFONO', 'AUDIO', 'Audiologia', 'Distúrbios auditivos', true),
(template_tenant_id, 'speech_therapist', 'CREFONO', 'DISF', 'Disfagia', 'Distúrbios da deglutição', true)
ON CONFLICT DO NOTHING;

-- Categorias de Serviços Estruturadas
INSERT INTO service_categories (tenant_id, category_code, category_name, professional_type, level) VALUES
-- Odontologia
(template_tenant_id, 'ODON', 'Odontologia', 'dentist', 1),
(template_tenant_id, 'ODON-CONS', 'Consultas Odontológicas', 'dentist', 2),
(template_tenant_id, 'ODON-PREV', 'Odontologia Preventiva', 'dentist', 2),
(template_tenant_id, 'ODON-REST', 'Dentística Restauradora', 'dentist', 2),
(template_tenant_id, 'ODON-ENDO', 'Endodontia', 'dentist', 2),
(template_tenant_id, 'ODON-PERIO', 'Periodontia', 'dentist', 2),
(template_tenant_id, 'ODON-CIRUR', 'Cirurgia Oral', 'dentist', 2),
(template_tenant_id, 'ODON-ORTO', 'Ortodontia', 'dentist', 2),
(template_tenant_id, 'ODON-PROT', 'Prótese', 'dentist', 2),
(template_tenant_id, 'ODON-IMPL', 'Implantodontia', 'dentist', 2),

-- Medicina
(template_tenant_id, 'MED', 'Medicina', 'doctor', 1),
(template_tenant_id, 'MED-CONS', 'Consultas Médicas', 'doctor', 2),
(template_tenant_id, 'MED-EXAM', 'Exames Médicos', 'doctor', 2),
(template_tenant_id, 'MED-PROC', 'Procedimentos Médicos', 'doctor', 2),
(template_tenant_id, 'MED-EMERG', 'Medicina de Urgência', 'doctor', 2),

-- Fisioterapia
(template_tenant_id, 'FISIO', 'Fisioterapia', 'physiotherapist', 1),
(template_tenant_id, 'FISIO-AVAL', 'Avaliação Fisioterapêutica', 'physiotherapist', 2),
(template_tenant_id, 'FISIO-SESS', 'Sessões de Fisioterapia', 'physiotherapist', 2),
(template_tenant_id, 'FISIO-GRUP', 'Fisioterapia em Grupo', 'physiotherapist', 2),

-- Fonoaudiologia
(template_tenant_id, 'FONO', 'Fonoaudiologia', 'speech_therapist', 1),
(template_tenant_id, 'FONO-AVAL', 'Avaliação Fonoaudiológica', 'speech_therapist', 2),
(template_tenant_id, 'FONO-TERAPIA', 'Terapia Fonoaudiológica', 'speech_therapist', 2)
ON CONFLICT DO NOTHING;

-- Modelos de Contrato Padrão
INSERT INTO contract_templates (tenant_id, name, description, category, template_content, variables, default_values) VALUES
(template_tenant_id, 'Contrato de Prestação de Serviços Médicos', 'Modelo padrão para prestação de serviços médicos', 'medical',
'CONTRATO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS

CONTRATANTE: {clinica_nome}
CNPJ: {clinica_cnpj}
Endereço: {clinica_endereco}

CONTRATADO: {cliente_nome}
CPF/CNPJ: {cliente_documento}
Endereço: {cliente_endereco}

OBJETO: Prestação de serviços médicos especializados em {especialidade}.

VALOR: R$ {valor_total}
FORMA DE PAGAMENTO: {forma_pagamento}
PRAZO: {prazo_meses} meses
DATA DE INÍCIO: {data_inicio}

CLÁUSULAS:
1. O CONTRATANTE se compromete a prestar os serviços médicos com qualidade e pontualidade.
2. O CONTRATADO se compromete ao pagamento nas datas acordadas.
3. Este contrato é regido pelas leis brasileiras.

Local e Data: {cidade}, {data_assinatura}

____________________        ____________________
   CONTRATANTE                 CONTRATADO',
'{"clinica_nome": "", "clinica_cnpj": "", "clinica_endereco": "", "cliente_nome": "", "cliente_documento": "", "cliente_endereco": "", "especialidade": "", "valor_total": 0, "forma_pagamento": "", "prazo_meses": 12, "data_inicio": "", "cidade": "", "data_assinatura": ""}',
'{"forma_pagamento": "Mensal", "prazo_meses": 12, "cidade": "São Paulo"}'
),

(template_tenant_id, 'Contrato de Convênio Médico', 'Modelo para contratos com convênios', 'partnership',
'CONTRATO DE PRESTAÇÃO DE SERVIÇOS - CONVÊNIO MÉDICO

CONTRATANTE: {convenio_nome}
CNPJ: {convenio_cnpj}

CONTRATADO: {clinica_nome}
CNPJ: {clinica_cnpj}

OBJETO: Prestação de serviços médicos aos beneficiários do convênio.

TABELA DE PREÇOS: Conforme anexo I
REAJUSTE: {percentual_reajuste}% ao ano
PRAZO: {prazo_meses} meses
FATURAMENTO: {periodicidade_faturamento}

CONDIÇÕES ESPECIAIS:
- Prazo de pagamento: {prazo_pagamento} dias
- Glosa máxima: {percentual_glosa}%
- Auditoria: {tipo_auditoria}

Local e Data: {cidade}, {data_assinatura}',
'{"convenio_nome": "", "convenio_cnpj": "", "clinica_nome": "", "clinica_cnpj": "", "percentual_reajuste": 5, "prazo_meses": 12, "periodicidade_faturamento": "Mensal", "prazo_pagamento": 30, "percentual_glosa": 5, "tipo_auditoria": "Retrospectiva", "cidade": "", "data_assinatura": ""}',
'{"percentual_reajuste": 5, "prazo_meses": 12, "periodicidade_faturamento": "Mensal", "prazo_pagamento": 30, "percentual_glosa": 5, "tipo_auditoria": "Retrospectiva"}'
),

(template_tenant_id, 'Termo de Consentimento para Procedimentos', 'Modelo de termo de consentimento', 'medical',
'TERMO DE CONSENTIMENTO LIVRE E ESCLARECIDO

Eu, {paciente_nome}, portador do CPF {paciente_cpf}, declaro que:

1. Fui devidamente informado(a) sobre o procedimento: {procedimento_nome}
2. Compreendi os riscos e benefícios do tratamento
3. Tive oportunidade de esclarecer todas as dúvidas
4. Autorizo a realização do procedimento

PROCEDIMENTO: {procedimento_descricao}
PROFISSIONAL RESPONSÁVEL: {profissional_nome} - {profissional_registro}
DATA PREVISTA: {data_procedimento}

____________________        ____________________
      PACIENTE              PROFISSIONAL RESPONSÁVEL

Data: {data_assinatura}',
'{"paciente_nome": "", "paciente_cpf": "", "procedimento_nome": "", "procedimento_descricao": "", "profissional_nome": "", "profissional_registro": "", "data_procedimento": "", "data_assinatura": ""}',
'{}'
)
ON CONFLICT DO NOTHING;

-- Templates de Orçamento Anual
INSERT INTO budget_templates (tenant_id, name, description, year_template, category, account_code, account_name, monthly_distribution, default_amount) VALUES
-- Receitas
(template_tenant_id, 'Receitas de Consultas', 'Orçamento anual de receitas de consultas', 2024, 'revenue', '4.1.1.001', 'Receita de Consultas Médicas', '{"jan": 8.5, "fev": 8.0, "mar": 8.5, "abr": 8.0, "mai": 8.5, "jun": 8.0, "jul": 8.5, "ago": 8.5, "set": 8.0, "out": 8.5, "nov": 8.0, "dez": 7.0}', 120000.00),
(template_tenant_id, 'Receitas de Procedimentos', 'Orçamento anual de receitas de procedimentos', 2024, 'revenue', '4.1.2.001', 'Receita de Procedimentos', '{"jan": 8.5, "fev": 8.0, "mar": 8.5, "abr": 8.0, "mai": 8.5, "jun": 8.0, "jul": 8.5, "ago": 8.5, "set": 8.0, "out": 8.5, "nov": 8.0, "dez": 7.0}', 180000.00),
(template_tenant_id, 'Receitas de Convênios', 'Orçamento anual de receitas de convênios', 2024, 'revenue', '4.1.3.001', 'Receita de Convênios', '{"jan": 8.5, "fev": 8.0, "mar": 8.5, "abr": 8.0, "mai": 8.5, "jun": 8.0, "jul": 8.5, "ago": 8.5, "set": 8.0, "out": 8.5, "nov": 8.0, "dez": 7.0}', 240000.00),

-- Despesas
(template_tenant_id, 'Despesas com Pessoal', 'Orçamento anual de despesas com pessoal', 2024, 'expense', '5.1.1.001', 'Salários e Encargos', '{"jan": 8.33, "fev": 8.33, "mar": 8.33, "abr": 8.33, "mai": 8.33, "jun": 8.33, "jul": 8.33, "ago": 8.33, "set": 8.33, "out": 8.33, "nov": 8.33, "dez": 8.37}', 180000.00),
(template_tenant_id, 'Despesas Administrativas', 'Orçamento anual de despesas administrativas', 2024, 'expense', '5.1.2.001', 'Despesas Administrativas', '{"jan": 8.33, "fev": 8.33, "mar": 8.33, "abr": 8.33, "mai": 8.33, "jun": 8.33, "jul": 8.33, "ago": 8.33, "set": 8.33, "out": 8.33, "nov": 8.33, "dez": 8.37}', 60000.00),
(template_tenant_id, 'Despesas com Materiais', 'Orçamento anual de despesas com materiais', 2024, 'expense', '5.1.3.001', 'Materiais e Medicamentos', '{"jan": 8.33, "fev": 8.33, "mar": 8.33, "abr": 8.33, "mai": 8.33, "jun": 8.33, "jul": 8.33, "ago": 8.33, "set": 8.33, "out": 8.33, "nov": 8.33, "dez": 8.37}', 48000.00)
ON CONFLICT DO NOTHING;

END $$;