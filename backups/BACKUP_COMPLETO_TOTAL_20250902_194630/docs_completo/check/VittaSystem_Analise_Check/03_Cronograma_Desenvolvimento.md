# Cronograma de Desenvolvimento Sugerido para o MVP

**Data**: 31 de Agosto de 2025  
**Autor**: Manus AI  
**Projeto**: VittaSystem - Roteiro de Desenvolvimento para MVP  

---

## 1. Metodologia

A metodologia proposta é baseada em **Sprints de 2 semanas**, utilizando um framework ágil como o Scrum. Cada Sprint terá um objetivo claro e entregáveis funcionais que podem ser testados, garantindo um progresso incremental e constante. O foco é atacar os temas de maior impacto primeiro, construindo a fundação para as funcionalidades subsequentes.

## 2. Cronograma Detalhado

| Sprint | Tema Principal | Entregáveis Chave | Duração Estimada |
| :--- | :--- | :--- | :--- |
| **Sprint 1** | **Fundação Financeira** | - Integração com Gateway de Pagamentos (Asaas) - API e Webhooks. <br> - Estrutura inicial do Módulo de Vendas (Tabelas de Orçamento e Contrato). | 2 Semanas |
| **Sprint 2** | **Contratos e Vendas** | - Geração de Contratos a partir de Orçamentos. <br> - Integração com Assinatura Eletrônica. <br> - Funil de Vendas (Kanban UI). | 2 Semanas |
| **Sprint 3** | **Operação Fiscal (NFS-e)** | - Desenvolvimento e deploy do Microserviço de NFS-e (Python). <br> - Integração do backend principal com o microserviço. <br> - UI para emissão e consulta de NFS-e. | 2 Semanas |
| **Sprint 4** | **Automação de Compras (NFe)** | - Serviço de busca e download de NFe da SEFAZ. <br> - Lógica para cadastro automático de fornecedores e produtos. <br> - Geração automática da nota de entrada e conta a pagar. | 2 Semanas |
| **Sprint 5** | **Contabilidade - Parte 1** | - Módulo de Plano de Contas. <br> - Tela de configuração do "De-Para Contábil". <br> - Início do desenvolvimento do motor de lançamentos contábeis. | 2 Semanas |
| **Sprint 6** | **Contabilidade - Parte 2** | - Finalização do motor contábil (geração automática de lançamentos). <br> - Desenvolvimento do serviço de exportação para o SPED Contábil (ECD). | 2 Semanas |
| **Sprint 7** | **Refinamento e Testes** | - Implementação da Conciliação Bancária (OFX). <br> - Testes completos de todas as jornadas de usuário. <br> - Coleta de feedback e ajustes finais. | 2 Semanas |

**Total Estimado para o MVP**: **14 Semanas**

---


