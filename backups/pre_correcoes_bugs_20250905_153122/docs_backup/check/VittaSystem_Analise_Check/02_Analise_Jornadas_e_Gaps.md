# Análise Completa das Jornadas do Usuário e Gaps Funcionais

**Data**: 31 de Agosto de 2025  
**Autor**: Manus AI  
**Projeto**: VittaSystem - Análise de Gaps e Especificações Funcionais  

---

## 1. Introdução

Este documento apresenta uma análise detalhada das jornadas dos usuários no VittaSystem, identificando gaps funcionais no código atual e propondo especificações para completar o MVP. A análise foi conduzida através da simulação de cada perfil de usuário em seus respectivos fluxos de trabalho, mapeando as funcionalidades existentes e identificando as lacunas que impedem a operação completa do sistema.

### 1.1. Perfis de Usuário Analisados

- **Profissional de Saúde**: Médico, dentista ou especialista que realiza atendimentos
- **Secretária/Recepcionista**: Responsável por agendamentos, pré-cadastros e aspectos administrativos
- **Administrador Financeiro**: Gerencia contas a pagar/receber e conciliação bancária
- **Comprador/Estoque**: Responsável por compras, cotações e gestão de estoque
- **Contador/Fiscal**: Gerencia aspectos contábeis e fiscais

---

## 2. Mapeamento do Código Atual

### 2.1. Estrutura de Componentes Existentes

Baseado na análise anterior do código, o VittaSystem possui a seguinte estrutura funcional:

**Módulos Implementados:**
- Dashboard principal com métricas
- Cadastro de pacientes (completo)
- Sistema de agendamento (básico)
- Wizard de avaliação clínica (parcial)
- Gestão financeira básica (contas a receber/pagar)
- Cadastro de profissionais (básico)

**Módulos Parcialmente Implementados:**
- Sistema de contratos (estrutura básica)
- Gestão de estoque (tabelas criadas, UI limitada)
- Módulo contábil (estrutura inicial)

**Módulos Ausentes:**
- Fluxo completo de contratação de serviços
- Sistema de cotações e compras
- Conciliação bancária automatizada
- Emissão de notas fiscais
- Relatórios contábeis e fiscais

---

## 3. Jornada 1: O Profissional de Saúde (Primeira Consulta e Atendimento)

### 3.1. Fluxo da Jornada

1.  **Visualização da Agenda**: O profissional acessa sua agenda para ver os pacientes do dia.
2.  **Acesso ao Prontuário**: Ao iniciar o atendimento, o profissional abre o prontuário eletrônico do paciente.
3.  **Primeira Consulta (Anamnese)**: O profissional utiliza o "Wizard de Avaliação" para coletar o histórico do paciente, queixas e realizar o exame inicial.
4.  **Plano de Tratamento**: Com base na avaliação, o profissional monta um plano de tratamento, listando os procedimentos necessários.
5.  **Evolução Clínica**: Em atendimentos subsequentes, o profissional registra a evolução do paciente no prontuário.
6.  **Solicitação de Materiais**: Durante um procedimento, o profissional pode precisar solicitar materiais do estoque.

### 3.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Wizard de Avaliação Incompleto** | O componente `src/components/Clinical/WizardAvaliacao.tsx` existe, mas é um esqueleto com pouca lógica de negócio. Faltam os formulários dinâmicos e a persistência dos dados de forma estruturada. | **Objetivo**: Tornar o Wizard de Avaliação uma ferramenta completa e customizável. <br> **Requisitos**: <br> 1. **Formulários Dinâmicos**: Permitir que a clínica crie e customize seus próprios formulários de anamnese. <br> 2. **Banco de Dados**: Criar a tabela `clinical_assessments` para armazenar as respostas de forma estruturada (JSONB). <br> 3. **Integração com Prontuário**: As avaliações salvas devem ser facilmente acessíveis a partir do prontuário do paciente. |
| **Plano de Tratamento Inexistente** | Não há no código uma estrutura para criar ou gerenciar planos de tratamento. Apenas procedimentos avulsos podem ser lançados. | **Objetivo**: Criar um módulo de Plano de Tratamento. <br> **Requisitos**: <br> 1. **Tabelas**: Criar as tabelas `treatment_plans` e `treatment_plan_items`. <br> 2. **UI**: Desenvolver uma interface onde o profissional possa adicionar procedimentos a um plano, definir a ordem, o status (a fazer, em andamento, concluído) e associá-lo a um orçamento. <br> 3. **Integração Financeira**: O plano de tratamento aprovado deve gerar um orçamento que, ao ser aceito, se transforma em um contrato e contas a receber. |
| **Falta de Assinatura Digital** | Os registros no prontuário não possuem validade jurídica, pois não há assinatura digital do profissional. | **Objetivo**: Integrar um serviço de assinatura digital para garantir a validade jurídica dos registros. <br> **Requisitos**: <br> 1. **Integração**: Utilizar uma API de assinatura digital (ex: Clicksign, ZapSign). <br> 2. **Fluxo**: Ao salvar uma evolução ou avaliação, o sistema deve solicitar a assinatura do profissional (via token ou senha). <br> 3. **Armazenamento**: O hash da assinatura deve ser armazenado junto ao registro no prontuário. |
| **Requisição de Estoque Inexistente** | Não há um fluxo que conecte o atendimento clínico ao módulo de estoque. | **Objetivo**: Permitir que o profissional requisite materiais do estoque durante o atendimento. <br> **Requisitos**: <br> 1. **UI**: Dentro do prontuário, adicionar um botão "Solicitar Material". <br> 2. **Fluxo**: Ao clicar, abre uma modal para selecionar o produto e a quantidade. <br> 3. **Backend**: A solicitação deve gerar uma baixa no estoque e registrar o consumo no histórico do paciente. | 

---

## 4. Jornada 2: Convite e Cadastro de Profissionais

### 4.1. Fluxo da Jornada

1.  **Convite**: O administrador da clínica convida um novo profissional, inserindo seu nome e e-mail.
2.  **Recebimento do E-mail**: O profissional recebe um e-mail com um link único para se cadastrar na plataforma da clínica.
3.  **Cadastro**: O profissional clica no link e preenche um formulário com seus dados pessoais, de contato, endereço e, crucialmente, suas informações profissionais (CRM/CRO, especialidades).
4.  **Validação e Senha**: O sistema valida as informações e o profissional cria sua senha de acesso.
5.  **Aprovação**: O administrador é notificado e aprova o cadastro, liberando o acesso do profissional ao sistema.

### 4.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Sistema de Convites Inexistente** | O cadastro de profissionais é feito diretamente pelo administrador. Não há um fluxo de convite por e-mail, o que é menos seguro e profissional. | **Objetivo**: Implementar um sistema de convites baseado em tokens. <br> **Requisitos**: <br> 1. **Tabela**: Criar a tabela `professional_invites` com colunas para `email`, `token` (único e com expiração), `status` (`pending`, `accepted`). <br> 2. **UI (Admin)**: Na tela de `Profissionais`, adicionar um botão "Convidar Profissional" que abre uma modal para inserir o e-mail. <br> 3. **Backend**: Ao convidar, gerar um token, salvar na tabela e enviar um e-mail transacional (usando Supabase ou um serviço como SendGrid) com o link de cadastro contendo o token. |
| **Validação de CRM/CRO Manual** | O campo para o registro profissional (CRM/CRO) é um campo de texto simples, sem validação externa. Isso pode levar a erros e fraudes. | **Objetivo**: Integrar com os web services de consulta pública dos conselhos de medicina (CFM) e odontologia (CFO) para validar os registros em tempo real. <br> **Requisitos**: <br> 1. **Integração**: Desenvolver um serviço no backend (`validationService.ts`) que faça a consulta (via web scraping ou API, se disponível) nos portais do CFM e CFO. <br> 2. **UI (Cadastro)**: No formulário de cadastro do profissional, ao preencher o número do conselho e o estado, o sistema deve fazer a consulta em tempo real e exibir um ícone de "Verificado" ou "Inválido". <br> 3. **Segurança**: O cadastro só deve ser permitido para registros válidos. |
| **Gestão de Permissões Básica** | O sistema parece tratar todos os usuários com um nível de permissão similar. Não há uma estrutura de papéis (Roles) e permissões granular. | **Objetivo**: Implementar um sistema de Role-Based Access Control (RBAC). <br> **Requisitos**: <br> 1. **Tabelas**: Criar as tabelas `roles` (`admin`, `professional`, `secretary`) e `role_permissions` para associar papéis a permissões específicas (ex: `read:patient`, `write:assessment`). <br> 2. **Backend**: O Supabase tem um sistema de RLS (Row Level Security) que deve ser intensivamente utilizado. A lógica de acesso a cada endpoint da API deve verificar a permissão do usuário. <br> 3. **UI**: A interface deve se adaptar ao papel do usuário, escondendo ou desabilitando botões e seções aos quais ele não tem acesso. |

---

## 5. Jornada 3: Contratação de Serviços (Secretária <> Especialista)

### 5.1. Fluxo da Jornada

Este é um fluxo colaborativo crucial que representa o principal processo de venda da clínica.

1.  **Pré-Cadastro e Agendamento (Secretária)**: A secretária atende um novo paciente, realiza um pré-cadastro com informações básicas e agenda a primeira consulta/avaliação com o especialista.
2.  **Avaliação e Orçamento (Especialista)**: O especialista realiza a avaliação (Jornada 1) e, com base nela, cria um Plano de Tratamento que funciona como um orçamento, detalhando os procedimentos e valores.
3.  **Apresentação e Negociação (Secretária)**: O orçamento volta para a secretária, que o apresenta ao paciente. Ela negocia as condições, define a forma de pagamento e a agenda de atendimentos.
4.  **Formalização do Contrato (Secretária)**: Com o aceite do paciente, a secretária gera o contrato de prestação de serviços a partir do orçamento.
5.  **Assinatura do Contrato**: O contrato é enviado para assinatura eletrônica do paciente e do responsável pela clínica.
6.  **Geração Financeira (Automática)**: Após a assinatura, o sistema automaticamente gera as parcelas no Contas a Receber.
7.  **Confirmação da Agenda**: O sistema confirma os agendamentos previstos no plano de tratamento.
8.  **Status "Lead"**: Se o paciente não aprovar o orçamento, ele deve ser marcado como um "lead" ou "oportunidade" em um funil de vendas para acompanhamento futuro.

### 5.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Módulo de Orçamentos/Vendas Inexistente** | O sistema não possui um funil de vendas ou um módulo para gerenciar orçamentos. A transição entre a avaliação clínica e a contratação não existe. | **Objetivo**: Criar um módulo de "Vendas e Orçamentos". <br> **Requisitos**: <br> 1. **Tabelas**: Criar as tabelas `quotes` e `quote_items`. A tabela `quotes` deve ter um status (`draft`, `sent`, `approved`, `rejected`). <br> 2. **UI**: Desenvolver uma tela de funil de vendas (Kanban) para visualizar os orçamentos em cada etapa. <br> 3. **Fluxo**: Um Plano de Tratamento (Gap da Jornada 1) pode ser convertido em um `quote`. Se rejeitado, ele permanece no funil para follow-up. Se aprovado, ele se torna um `contract`. |
| **Geração de Contratos Manual** | O código possui uma estrutura básica para contratos, mas não há geração automática a partir de um orçamento, nem gestão de templates. | **Objetivo**: Automatizar a geração e gestão de contratos. <br> **Requisitos**: <br> 1. **Templates de Contrato**: Criar um editor onde o admin possa criar e gerenciar templates de contrato usando variáveis (ex: `{{paciente_nome}}`, `{{valor_total}}`). <br> 2. **Geração Automática**: Ao aprovar um `quote`, o sistema deve usar o template padrão para gerar um novo registro na tabela `contracts`, preenchendo as variáveis com os dados do orçamento. <br> 3. **Integração com Assinatura**: O contrato gerado deve ser automaticamente enviado para o fluxo de assinatura digital (Gap da Jornada 1). |
| **Fluxo de Aprovação Desconectado** | A comunicação entre o especialista que cria o plano/orçamento e a secretária que o negocia é informal, ocorrendo fora do sistema. | **Objetivo**: Criar um fluxo de notificação e status dentro do sistema. <br> **Requisitos**: <br> 1. **Notificações**: Quando um especialista salva um novo Plano de Tratamento/Orçamento, a secretária responsável pelo paciente deve receber uma notificação no sistema. <br> 2. **Status Claros**: O orçamento deve ter status claros (`Aguardando Análise`, `Aguardando Aprovação do Paciente`, `Aprovado`, `Rejeitado`) para que ambos os perfis saibam em que pé está a negociação. |

---

## 6. Jornada 4: A Jornada Administrativa (Conciliação e Contas)

### 6.1. Fluxo da Jornada

1.  **Visão Geral Financeira**: O administrador acessa o dashboard financeiro para ver o fluxo de caixa, contas a pagar e a receber.
2.  **Gestão de Contas a Pagar**: O administrador gerencia as contas a pagar, que são geradas automaticamente pela importação de NFe de compra (Jornada 5) ou lançadas manualmente.
3.  **Gestão de Contas a Receber**: O administrador acompanha as contas a receber, geradas a partir dos contratos (Jornada 3).
4.  **Conciliação Bancária**: O administrador importa o extrato bancário (formato OFX) para conciliar as transações do banco com os lançamentos do VittaSystem.
5.  **Baixa de Pagamentos e Recebimentos**: Durante a conciliação, o sistema sugere as contrapartidas e o administrador confirma a baixa dos pagamentos e recebimentos.

### 6.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Conciliação Bancária Inexistente** | Não há qualquer funcionalidade no código para importar ou processar extratos bancários (OFX ou outros formatos). A baixa é manual ou via webhook de pagamento, mas não há conciliação com o extrato. | **Objetivo**: Criar um módulo de conciliação bancária. <br> **Requisitos**: <br> 1. **Parser de OFX**: Desenvolver um serviço (`ofxParserService.ts`) para ler arquivos OFX e extrair as transações. <br> 2. **UI de Conciliação**: Criar uma tela onde o usuário faz o upload do extrato. A tela deve mostrar, de um lado, as transações do extrato e, do outro, os lançamentos em aberto no VittaSystem. <br> 3. **Motor de Sugestão**: O sistema deve sugerir automaticamente as correspondências com base em data e valor. <br> 4. **Ações**: O usuário deve poder confirmar as sugestões, conciliar manualmente ou criar um novo lançamento a partir de uma transação do extrato. |
| **Fluxo de Caixa Limitado** | O dashboard financeiro é básico. Faltam relatórios e projeções de fluxo de caixa. | **Objetivo**: Melhorar o dashboard e os relatórios financeiros. <br> **Requisitos**: <br> 1. **Gráfico de Fluxo de Caixa**: Implementar um gráfico que mostre o saldo diário, com entradas e saídas. <br> 2. **Projeção**: O sistema deve projetar o fluxo de caixa futuro com base nas contas a pagar e receber com data de vencimento futura. <br> 3. **Relatórios**: Criar relatórios de DRE (Demonstração do Resultado do Exercício) e um relatório de contas por centro de custo. |
| **Falta de Centro de Custo** | Não há no banco de dados ou na UI o conceito de centro de custo, o que impede uma análise financeira mais detalhada. | **Objetivo**: Implementar a gestão por centro de custo. <br> **Requisitos**: <br> 1. **Tabela**: Criar a tabela `cost_centers`. <br> 2. **UI**: Permitir o cadastro de centros de custo (ex: "Administrativo", "Odontologia", "Estética"). <br> 3. **Integração**: Em todos os lançamentos de contas a pagar e a receber, adicionar um campo para selecionar o centro de custo correspondente. |

---

## 7. Jornada 5: Compras e Gestão de Estoque

### 7.1. Fluxo da Jornada

1.  **Identificação da Necessidade**: O sistema identifica a necessidade de compra quando o nível de um produto atinge o estoque mínimo.
2.  **Criação da Cotação**: O comprador cria uma solicitação de cotação para os fornecedores cadastrados daquele produto.
3.  **Recebimento das Cotações**: Os fornecedores respondem e o comprador insere os preços no sistema.
4.  **Geração da Ordem de Compra**: O sistema indica a melhor cotação e o comprador gera a ordem de compra.
5.  **Recebimento da Mercadoria**: Quando a mercadoria chega, o comprador importa a NFe de compra (Jornada já especificada anteriormente) ou dá entrada manual.
6.  **Atualização do Estoque**: A entrada da nota fiscal atualiza automaticamente a quantidade dos produtos em estoque e o contas a pagar.

### 7.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Módulo de Cotações Inexistente** | Não há no sistema nenhuma funcionalidade para criar ou gerenciar cotações de compra. | **Objetivo**: Criar um módulo de cotações. <br> **Requisitos**: <br> 1. **Tabelas**: Criar as tabelas `quotation_requests`, `quotation_request_items` e `supplier_quotations`. <br> 2. **UI**: Desenvolver uma interface onde o comprador possa criar uma solicitação de cotação, adicionar produtos, selecionar fornecedores e depois inserir os preços recebidos de cada um. <br> 3. **Lógica**: O sistema deve comparar os preços e sugerir a melhor opção para a ordem de compra. |
| **Falta de Estoque Mínimo/Máximo** | O cadastro de produtos não possui campos para definir estoque mínimo e máximo, impedindo a automação da reposição. | **Objetivo**: Adicionar controle de níveis de estoque. <br> **Requisitos**: <br> 1. **Banco de Dados**: Adicionar as colunas `minimum_stock_level` e `maximum_stock_level` na tabela `products`. <br> 2. **UI**: Incluir esses campos no formulário de cadastro de produtos. <br> 3. **Automação**: Criar um processo (ou um relatório) que identifique todos os produtos abaixo do nível mínimo e sugira a criação de uma solicitação de cotação. |
| **Entrada Manual de Nota Fiscal Incompleta** | A única forma de entrada de nota prevista é a automática. É necessário um fluxo para lançamento manual de notas de compra que não vêm pelo sistema nacional (ex: notas de serviço tomado). | **Objetivo**: Criar um fluxo de lançamento manual de notas de compra. <br> **Requisitos**: <br> 1. **UI**: Desenvolver um formulário de "Nota de Entrada" onde o usuário possa selecionar o fornecedor, inserir os dados da nota (número, data, valor) e adicionar os produtos ou serviços. <br> 2. **Backend**: O salvamento deste formulário deve criar um registro na tabela `purchases`, atualizar o estoque (se forem produtos) e gerar o respectivo lançamento no contas a pagar. |

---

## 8. Jornada 6: A Jornada Contábil e Fiscal

### 8.1. Fluxo da Jornada

1.  **Fato Gerador**: O fato gerador do imposto e do reconhecimento da receita ocorre com a prestação do serviço, formalizada pela assinatura do contrato e/ou pela confirmação do pagamento.
2.  **Emissão da NFS-e**: Após a confirmação do pagamento de uma parcela ou do serviço, o sistema deve permitir (ou automatizar) a emissão da Nota Fiscal de Serviço Eletrônica (NFS-e), conforme já especificado.
3.  **Geração dos Lançamentos Contábeis**: Cada evento financeiro (receita de venda, despesa de compra, pagamento de salários, etc.) deve gerar um lançamento contábil correspondente (débito e crédito) no plano de contas da empresa.
4.  **Apuração de Impostos**: O sistema deve fornecer os dados necessários para a apuração dos impostos (ex: ISS, PIS, COFINS).
5.  **Exportação para o SPED**: No final do período, o contador exporta os dados no formato do SPED Contábil (ECD) para enviar à Receita Federal.

### 8.2. Análise de Gaps e Especificações Funcionais

| Gap Identificado | Análise do Código | Especificação Funcional para MVP |
| :--- | :--- | :--- |
| **Emissão de NFS-e Inexistente** | Conforme já detalhado, o sistema não possui um módulo de emissão de NFS-e. | **Solução**: Implementar a integração com um provedor de NFS-e, preferencialmente via um microserviço que utilize uma biblioteca open-source como a `nfselib` para abranger múltiplos municípios. (Especificação detalhada já fornecida anteriormente). |
| **Módulo Contábil Rudimentar** | O código possui apenas a estrutura inicial de um plano de contas, mas não há um motor contábil para gerar os lançamentos de débito e crédito (partidas dobradas) a partir das operações do sistema. | **Objetivo**: Desenvolver um motor contábil integrado. <br> **Requisitos**: <br> 1. **Tabelas**: Criar a tabela `accounting_entries` para armazenar os lançamentos (cabeçalho) e `accounting_entry_lines` para as partidas (débitos e créditos). <br> 2. **Lógica de Lançamento (De-Para)**: Criar uma área de configuração ("De-Para Contábil") onde o contador define como cada evento do sistema se traduz em um lançamento contábil. Ex: "Venda de Serviço" -> D- Caixa/Clientes (Ativo), C- Receita de Serviços (Resultado). <br> 3. **Automação**: Uma vez configurado, o sistema deve gerar os `accounting_entries` automaticamente para cada venda, compra, pagamento, etc. |
| **Exportação para SPED Inexistente** | Não há funcionalidade para gerar o arquivo de texto no leiaute do SPED Contábil (ECD). | **Solução**: Implementar um serviço (`spedService.ts`) que leia os dados das tabelas contábeis (`accounting_entries`, `chart_of_accounts`, etc.) e monte o arquivo `.txt` seguindo rigorosamente o manual do leiaute da ECD. (Especificação detalhada já fornecida anteriormente). |

---

