# TODO — Sprint Hardening Multi‑Tenant + Backend (sem mock)

Status legendas: [ ] pendente · [~] em andamento · [x] concluído
Responsável: HelixDev v2.0

## Fundação e Segurança
- [x] Backup completo do projeto (excl. node_modules/dist/.git/backups)
- [x] Fail‑closed no Supabase client (mock apenas com VITE_FORCE_MOCK=true)
- [ ] Banner/indicador explícito de DEMO quando mock (somente dev)
- [ ] Wrapper multi‑tenant para queries (aplica `.eq('tenant_id', currentTenant)` por padrão)
- [ ] Script de verificação de hardcodes de tenant

## Banco (Supabase)
- [ ] Migração: contratos (`contracts`, `contract_templates`, `contract_signatures`)
- [ ] Migração: aditivos (`contract_addenda`, itens/serviços adicionais)
- [ ] Migração: centro de resultados (`result_centers`, `service_classifications`)
- [ ] Migração: auditoria (`audit_logs` + triggers)
- [ ] Políticas RLS em todas as tabelas (por `tenant_id`)
- [ ] Índices por `tenant_id` e FKs consistentes

## Seeds (tenant demo oficial)
- [ ] Tenant `demo` + perfis/usuários mínimos
- [ ] Profissionais por especialidade (odonto, médico, fisio, fono, radio)
- [ ] Pacientes de teste (PII mascarável em não‑prod)
- [ ] Serviços (141 TUSS) classificados por centro/especialidade
- [ ] Agenda de exemplo (10+ itens)
- [ ] Bancos/centros de custo/categorias financeiras mínimas
- [ ] Templates de contrato (5 especialidades)

## Contratos e Aditivos
- [ ] RPC: `generate_contract_from_template`
- [ ] RPC: `generate_addendum`
- [ ] Integração com financeiro/contábil/NF ao assinar (flags configuráveis)

## Assinatura Digital (Edge Functions)
- [ ] Function: `contracts-sign` (D4Sign)
- [ ] Webhook: `d4sign-webhook` (atualiza status e dispara integrações)
- [ ] Segurança: secrets, verificação de assinatura, retries idempotentes

## Centro de Resultados
- [ ] Classificação TUSS por especialidade
- [ ] Views: receitas/margens por centro
- [ ] Relatórios rápidos no app

## RBAC e PII
- [ ] Remover hardcodes `tenant_id: '1'`
- [ ] HOC/guard de permissões em rotas e ações sensíveis
- [ ] Mascaramento de PII (CPF/telefone) por role

## Documentação e Testes
- [ ] Atualizar README (Demo vs Produção, Supabase, seeds, Edge Functions)
- [ ] Docs: RLS/Auditoria, Contratos/Aditivos, Result Centers, D4Sign
- [ ] Testes de integração (RLS, RPCs, webhooks)
- [ ] Relatório diário em `docs/IMPLEMENTATION_LOG.md`
