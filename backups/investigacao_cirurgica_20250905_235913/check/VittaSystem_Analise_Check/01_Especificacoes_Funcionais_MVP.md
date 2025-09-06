# Especificações Funcionais Consolidadas para MVP - VittaSystem

**Data**: 31 de Agosto de 2025  
**Autor**: Manus AI  
**Projeto**: VittaSystem - Roteiro de Desenvolvimento para MVP  

---

## 1. Resumo Executivo

Esta análise completa das jornadas de usuário do VittaSystem revelou que, embora a base técnica seja sólida e moderna, existem gaps funcionais críticos que impedem sua utilização como um sistema de gestão completo para clínicas no Brasil. As jornadas, quando simuladas de ponta a ponta, quebram em pontos cruciais de transição entre os módulos clínico, administrativo e fiscal.

O sistema atual funciona bem em silos (cadastro de pacientes, agendamento básico), mas falha em integrar os processos de negócio essenciais: a conversão de uma avaliação clínica em um contrato, a automação do faturamento e da cobrança, a gestão de compras baseada em necessidades reais e, fundamentalmente, a conformidade fiscal e contábil exigida pela legislação brasileira.

Este documento organiza todos os gaps identificados em **temas centrais de desenvolvimento** e fornece especificações funcionais detalhadas para cada um, servindo como um guia preciso para a equipe de desenvolvimento. O objetivo é transformar o VittaSystem em um MVP robusto, coerente e comercialmente viável, capaz de automatizar as operações de uma clínica de ponta a ponta.

## 2. Tema 1: Módulo de Vendas, Orçamentos e Contratos

**Problema**: Não há conexão entre o diagnóstico clínico e a venda do serviço. O processo de orçamentação, negociação e contratação ocorre fora do sistema.

**Objetivo**: Criar um fluxo comercial completo, desde a proposta até a assinatura do contrato, integrando as áreas clínica e administrativa.

### Especificações:

1.  **Plano de Tratamento como Orçamento**:
    -   **Contexto**: O profissional de saúde, ao final da avaliação, montará um "Plano de Tratamento" detalhando os procedimentos recomendados.
    -   **Requisito**: Este plano deve funcionar como um orçamento, com valores associados a cada procedimento, gerando um valor total. Deve ser possível criar múltiplas versões do plano/orçamento.
    -   **Tabelas**: `treatment_plans`, `treatment_plan_items`.

2.  **Funil de Vendas (Kanban)**:
    -   **Contexto**: Para gerenciar as negociações, a secretária/administrador precisa de uma visão clara de todos os orçamentos em andamento.
    -   **Requisito**: Criar uma tela no estilo Kanban com as colunas: `Novo Orçamento`, `Apresentado`, `Em Negociação`, `Aprovado`, `Recusado`. Cada plano de tratamento/orçamento será um card que pode ser arrastado entre as colunas.
    -   **Tabelas**: A tabela `treatment_plans` (ou uma nova tabela `quotes`) deverá ter um campo `status` que reflita as colunas do Kanban.

3.  **Geração e Assinatura de Contratos**:
    -   **Contexto**: Um orçamento aprovado precisa ser formalizado em um contrato com validade jurídica.
    -   **Requisito**: Implementar um sistema de templates de contrato. Ao mover um card para "Aprovado", o sistema deve gerar um contrato em PDF a partir de um template, preenchendo os dados do paciente e do orçamento. Este PDF deve ser enviado para assinatura eletrônica (via integração com Clicksign/ZapSign) do paciente e do responsável da clínica.
    -   **Tabelas**: `contracts`, `contract_templates`.

4.  **Automação Financeira**:
    -   **Contexto**: A assinatura do contrato é o gatilho para o início da cobrança.
    -   **Requisito**: Após a confirmação da assinatura do contrato (via webhook do serviço de assinatura), o sistema deve automaticamente gerar as parcelas correspondentes no módulo de Contas a Receber, com as datas de vencimento e valores definidos na negociação.

## 3. Tema 2: Automação Financeira e Fiscal (Core do MVP)

**Problema**: O sistema não se conecta ao ecossistema financeiro e fiscal brasileiro, tornando a operação manual, lenta e sujeita a erros.

**Objetivo**: Automatizar todo o ciclo de faturamento, cobrança, pagamento, conciliação e conformidade fiscal.

### Especificações:

1.  **Integração com Gateway de Pagamentos (Asaas)**:
    -   **Contexto**: As cobranças geradas no Contas a Receber precisam ser enviadas aos pacientes de forma prática.
    -   **Requisito**: Integrar com a API do Asaas para permitir a geração de cobranças via PIX, Boleto e Link de Cartão de Crédito diretamente da tela de Contas a Receber. A baixa do recebimento deve ser automática via webhooks.
    -   **Tabelas**: `payment_gateway_configurations`, `payment_transactions`.

2.  **Emissão de Nota Fiscal de Serviço (NFS-e)**:
    -   **Contexto**: A emissão de NFS-e é uma obrigação legal para cada serviço prestado.
    -   **Requisito**: Desenvolver um microserviço em Python que utilize a biblioteca `nfselib` para emitir NFS-e para múltiplas prefeituras. O sistema principal (TypeScript) se comunicará com este microserviço. A emissão será acionada após a confirmação de pagamento de um serviço.
    -   **Tabelas**: `nfse_emissions`.

3.  **Importação de Nota Fiscal de Compra (NFe)**:
    -   **Contexto**: O processo de compras e alimentação do estoque é manual e demorado.
    -   **Requisito**: Criar um serviço de background que utilize o certificado digital A1 da clínica para se conectar ao Web Service de Distribuição DFe da SEFAZ. O serviço deve baixar as NFe emitidas contra o CNPJ da clínica, cadastrar automaticamente fornecedores e produtos (baseado no NCM), dar entrada no estoque e gerar a respectiva conta a pagar.
    -   **Tabelas**: `digital_certificates`, `nfe_imports`.

4.  **Conciliação Bancária (OFX)**:
    -   **Contexto**: O controle financeiro precisa ser validado contra o extrato real do banco.
    -   **Requisito**: Criar um módulo que permita o upload do extrato bancário em formato OFX. O sistema deve ler o extrato e apresentar uma tela de conciliação, sugerindo as contrapartidas (contas a pagar/receber) para cada transação bancária, baseado em data e valor.
    -   **Tabelas**: `bank_statement_imports`, `bank_transactions`.

## 4. Tema 3: Módulo Contábil e Conformidade com o SPED

**Problema**: Não há inteligência contábil no sistema. Os dados financeiros não são traduzidos em lançamentos contábeis, e não há como cumprir as obrigações fiscais acessórias como o SPED.

**Objetivo**: Transformar o VittaSystem em uma fonte confiável de informação para a contabilidade, automatizando a geração de lançamentos e a exportação para o SPED Contábil (ECD).

### Especificações:

1.  **Motor de Lançamentos Contábeis (De-Para)**:
    -   **Contexto**: Cada operação no sistema (venda, compra, pagamento) tem um impacto contábil que precisa ser registrado corretamente.
    -   **Requisito**: Criar uma tela de configuração avançada chamada "De-Para Contábil". Nesta tela, o contador poderá mapear eventos do sistema para lançamentos contábeis. Exemplo de regra: `Evento: 'Recebimento de Venda de Serviço' -> Débito: 'Caixa' (1.1.1.01), Crédito: 'Receita de Serviços' (3.1.1.01)`.
    -   **Tabelas**: `accounting_rules`, `chart_of_accounts`, `accounting_entries`, `accounting_entry_lines`.

2.  **Geração Automática de Lançamentos**:
    -   **Contexto**: Com o De-Para configurado, a contabilidade pode ser automatizada.
    -   **Requisito**: Para cada evento mapeado, o sistema deve disparar um gatilho que executa a regra correspondente e cria o registro na tabela `accounting_entries` com as respectivas partidas de débito e crédito. O sistema deve garantir que a soma dos débitos sempre seja igual à soma dos créditos.

3.  **Exportação para o SPED Contábil (ECD)**:
    -   **Contexto**: O contador precisa de um arquivo `.txt` para importar no Programa Validador e Assinador (PVA) da Receita Federal.
    -   **Requisito**: Criar um serviço (`spedService.ts`) que gere o arquivo texto do SPED Contábil. O serviço irá ler os dados das tabelas `accounting_entries`, `chart_of_accounts`, e outras tabelas cadastrais, e formatar cada linha do arquivo de acordo com o leiaute oficial da ECD, incluindo os blocos 0, I, J e 9.


