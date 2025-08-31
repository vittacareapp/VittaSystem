# Sprint Hardening Multi-Tenant + Backend Supabase (sem mock)

Data: $(date)
Responsável: HelixDev v2.0
Branch: feature/hardening-multitenant-backend

- Escopo imutável: sem alterações de design; foco em segurança, dados reais, multi-tenant e backend.
- Princípio: fail-closed; produção só roda com Supabase válido; demo apenas explícito.

## Etapas
1) Backup completo e branch isolada (concluído)
2) Supressão do mock + fail-closed no cliente Supabase (concluído)
3) RLS em todas as tabelas + auditoria (migração criada)
4) Seeds do tenant demo (profissionais, pacientes, serviços TUSS classificados, agenda, bancos, centros) (seed base criada)
5) Contratos e aditivos (RPCs) + assinatura D4Sign (Edge Functions + Webhook) (em planejamento)
6) Centro de Resultados TUSS (classificações + views) (em planejamento)
7) Remoção de hardcodes de tenant e RBAC UI (parcialmente concluído)
8) Atualização README + testes de integração (pendente)

## Estado das Migrações/Seed
- Migração criada: `supabase/migrations/20250807203000_contracts_result_centers_audit.sql`
- Seed raiz: `supabase/seed.sql` inclui `seed/demo/20250807_seed_demo.sql`
- Aplicação local pendente: Docker Desktop indisponível no host (supabase start falhou)
- Aplicação remota pendente: necessário executar `supabase link` com o projeto Supabase alvo

## Como aplicar (local ou remoto)
- Local (requer Docker Desktop):
  - supabase start
  - supabase db reset (aplica migrações + seed)
- Remoto:
  - supabase link --project-ref <REF>
  - supabase db push
  - supabase db seed

## Próximos Passos
- [ ] Receber REF/API do projeto Supabase remoto para `supabase link`
- [ ] Executar `supabase db push` e `supabase db seed`
- [ ] Implementar Edge Functions (D4Sign) e webhook
- [ ] Seed de classificação dos 141 serviços por centro/especialidade
- [ ] Atualizar README e criar testes de integração

## Critérios de Aceite
- App em produção não usa mock; RLS bloqueia cross-tenant
- Contrato e aditivo gerados e assinados alteram status e geram financeiro
- 141 serviços classificados por centro/especialidade com relatórios
- README permite subir ambiente do zero

## Evidências e Logs
- backups/* tar.gz com timestamp
- supabase/migrations/* e supabase/functions/*
- docs/* atualizados
