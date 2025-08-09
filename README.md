# 🏥 VittaCare – Plataforma de Gestão para Clínicas (Multi‑tenant)

## 🌟 Visão Geral

O VittaCare é um sistema clínico e financeiro multi‑tenant desenhado para clínicas brasileiras, com segregação por `tenant_id`, RLS no PostgreSQL (Supabase) e módulos clínicos/financeiros integrados. Este README reflete o estado REAL do projeto, com status por módulo, lacunas, riscos e o plano de sprint recomendado.

---

## 🔧 Stack Técnica
- Frontend: React 18 + TypeScript + Vite + Tailwind CSS
- Backend/Banco: Supabase (PostgreSQL + Auth + Edge Functions)
- Segurança: RLS (Row Level Security) por `tenant_id`, policies por tabela
- Build/Dev: Vite, ESLint, scripts Node

---

## 🏗️ Arquitetura Multi‑tenant
- Tabelas segregadas por `tenant_id` (ex.: `profiles`, `patients`, `services`, `quotes`, `contracts` etc.)
- Função `tenant_id()` extrai o `tenant_id` do JWT (user_metadata/app_metadata)
- RLS habilitado para tabelas clínicas e administrativas
- Tenant modelo (base de replicação para novos tenants):
  - ID: `11111111-1111-1111-1111-111111111111`
  - Nome: Clínica São João – Modelo

---

## 🔐 Credenciais de Acesso (Ambiente Local)
- URL: `http://localhost:5173`
- Email: `demo@vittasystem.com`
- Senha: `demo123`
- Observação: este usuário já possui `tenant_id` no JWT e `profile` com `role = 'admin'` vinculado ao tenant modelo.

---

## 🗄️ Banco de Dados – Estado Atual (Tenant Modelo)
Fonte: consultas no banco local.
- Serviços TUSS: 31
- Plano de Contas: 87
- Perfis (usuários): 9
- Pacientes: 11
- Agendamentos: 10
- Templates de Contrato: 5
- Orçamentos: 1
- Contratos: 3

Observações:
- 31 serviços estavam sem `tenant_id` (corrigido e atribuídos ao tenant modelo)
- Seeds extensos existem, porém uma tentativa de `supabase db reset` acusou constraint de especialidade (ver gaps)

---

## 📦 Módulos Principais

### Clínico
- Wizards de Avaliação (11 etapas) – implementado e funcional
- Wizard de Atendimento (6 etapas) – implementado e funcional
- Odontograma (componentes e estilos) – implementado
- Agenda/Agendamentos – implementado

### Financeiro/Contábil
- Centros de Resultado – componentes e serviços implementados
- Plano de Contas (hierárquico) – implementado
- DRE e Balanço – componentes implementados
- Lançamentos, métodos de pagamento e integrações (UI/serviços) – implementados
- Pré‑faturas (módulo completo – UI e services) – implementado no frontend e serviços; verificar schema (ver gaps)

### Administração e Segurança
- Sistema de permissões (RBAC) – tabelas/serviços implementados
- RLS por `tenant_id` – policies presentes
- Convites por email – edge function `send-invite-email` (com fallback simulado)

---

## 📚 Estrutura do Repositório
```
src/
  components/                 # UI por domínio (Clinical, Accounting, PreInvoices, Settings, etc.)
  contexts/AuthContext.tsx    # Autenticação e carregamento de perfil/tenant
  lib/supabase.ts             # Cliente Supabase e helpers multi‑tenant
  services/*                  # Lógica de negócio e integrações
  types/*                     # Tipos TypeScript por domínio
supabase/
  migrations/*                # Migrações SQL
  functions/send-invite-email # Edge function de convites
  seed/demo/*                 # Seeds do tenant de demonstração
```

---

## 🚦 Como Executar Localmente
1) Supabase local
```
npx supabase start
# API: http://127.0.0.1:54321 | DB: 127.0.0.1:54322
```
2) Variáveis (.env.local – já configurado no repositório)
```
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=<anon_key_local>
```
3) Aplicação
```
npm install
npm run dev
# http://localhost:5173
```
4) Login
```
Email: demo@vittasystem.com
Senha: demo123
```

---

## ✅ Sprints Concluídas (macro)
- Sprint 0 – Retention System base + permissões (RBAC) e segregação – concluída
- Sprint 1 – Permissões (estrutura e serviços) – concluída
- Sprint 2 – Interface de permissões – concluída (docs)
- Sprint 3 – Pré‑faturas (UI, serviços, relatórios, workflow) – concluída (frontend/serviços)
- Sprint Estrutura Financeira Completa – componentes enterprise – concluída (frontend)
- Sprint Eliminar Modo Mock – concluída (sempre Supabase)
- Sprint Fix Multi‑tenant Auth – concluída (JWT com tenant_id + usuário admin funcional)
- Tenant Modelo – configurado e validado

Documentos de referência: ver pasta `docs/` (sprints, segurança, wizards, financeiro, roadmap).

---

## ❗ Gaps (Lacunas) e Divergências

### Banco/Seeds
- Seed de serviços TUSS/CBHPM: existe documentação de catálogo “2.000+”, porém o ambiente local contém 31 serviços.
- `supabase db reset` falhou em `services_specialty_category_check` (seed inconsistente). Necessário revisar scripts de seed.
- Alguns registros previamente sem `tenant_id` (corrigido para services). Recomenda‑se migrar para `tenant_id NOT NULL` com default e backfill.
- Tabelas de pré‑faturas profissionais mencionadas na documentação não aparecem na listagem de tabelas do DB local. Verificar se o schema foi aplicado (migrations ausentes ou divergentes vs. serviços/frontend).

### Integração Frontend ↔ Banco
- Financeiro enterprise: grande parte dos componentes/serviços está implementada, porém é necessário validar endpoints reais por tabela/consulta (substituir TODOs e dados simulados restantes).
- Wizards: há TODOs para métodos do `FinancialService` (ex.: materiais, contratos, profissionais, criação de agendamento) – integrar com Supabase.

### Segurança
- RLS presente, mas falta teste sistemático “tabela a tabela” para garantir ausência de vias públicas acidentais (checklist indica testes pendentes).
- Rate limiting e bloqueios no fluxo de login existem no frontend; revisar limites server‑side e métricas.
- Edge Function de convites: fallback simulado quando `RESEND_API_KEY` não está definido – precisa de chave e validação em produção.

### Onboarding e Multi‑tenant
- Fluxo “primeiro usuário cria tenant e vira admin” existe no `OnboardingWizard`, porém falta consolidar a pipeline end‑to‑end no ambiente local (criação de tenant + vinculação + replicação de dados do tenant modelo para o novo tenant).
- Replicação do tenant modelo para novos tenants documentada, mas sem rotina automatizada implementada (trigger/function ou serviço dedicado).

### Testes/Qualidade/DevOps
- Não há suíte de testes automatizados (unit/integration/e2e) ativa no repositório.
- Não há CI/CD configurado.
- Checklist de segurança indica fases de testes ainda não executadas.
- Documentação afirma 100% em alguns módulos; estado real exige integrações adicionais e testes.

---

## ⚠️ Riscos
- Inconsistência de seeds (reset falhando) pode comprometer onboarding e replicação.
- Ausência de testes e CI/CD aumenta risco de regressão.
- Possíveis tabelas sem RLS/coverage total (necessita auditoria). 
- Divergência entre “planejado/documentado” e “aplicado” (ex.: pré‑faturas no DB) pode causar falhas em runtime.

---

## 📋 Tabela de Conformidade (Planejado x Real)

- Catálogo TUSS:
  - Planejado: 2.000+ serviços multidisciplinares
  - Real: 31 serviços no tenant modelo (seed parcial) – ajustar
- Pré‑faturas Profissionais (DB):
  - Planejado: tabelas e integrações end‑to‑end
  - Real: componentes/serviços frontend presentes; verificar/migrar schema no banco
- Replicação tenant modelo:
  - Planejado: auto‑seed para novos tenants
  - Real: ainda sem rotina automatizada (apenas documentação)
- Segurança/Tests:
  - Planejado: suite de testes, pentest básico
  - Real: sem suíte automatizada/CI – implementar

---

## 🛠️ Plano de Sprint Proposto (1 semana)

### Objetivo
Fechar lacunas críticas de dados, segurança e integração multi‑tenant para habilitar testes end‑to‑end com dados reais e onboarding de novos tenants.

### Escopo Técnico
1) Seeds e Migrações (Dia 1)
- Corrigir scripts de seed para `services` (resolver `services_specialty_category_check`)
- Backfill de `tenant_id` e `NOT NULL` nas tabelas críticas (`services`, `quotes`, `contracts`, etc.)
- Verificar/Aplicar migrations das tabelas de pré‑faturas (se ausentes, criar)

2) Replicação Tenant Modelo (Dia 2)
- Implementar função SQL/Edge Function para replicar dados do tenant modelo → novo tenant (services, chart_of_accounts, templates, etc.)
- Endpoint/Service `provisionNewTenant(tenantId)`

3) Integrações Frontend/Services (Dias 3–4)
- Implementar métodos TODO no `FinancialService`/services clínicos (profissionais, materiais, contratos, agendamentos)
- Substituir qualquer dependência de mock residual

4) Segurança e RLS (Dia 5)
- Auditoria de RLS por tabela (checklist) + testes de acesso por role/tenant
- Adicionar testes automatizados mínimos: login, carregar perfil, listar serviços, criar agendamento, gerar orçamento

5) DevOps/Qualidade (Contínuo)
- Configurar GitHub Actions: lint + build + testes (CI)
- Documentar `.env` para staging/produção e RESEND (convites)

### Entregáveis
- Seeds consistentes e reset passando
- Função de provisionamento de novo tenant com replicação do modelo
- Integrações substituindo TODOs críticos (agendamento/contratos/materiais)
- Testes automatizados mínimos (smoke/E2E parcial)
- CI com lint/build/tests

### Critérios de Sucesso
- `supabase db reset` executa sem erro
- Criar novo tenant → dados do modelo replicados automaticamente
- Login → Dashboard → Fluxos clínicos/financeiros básicos funcionam com dados do tenant
- 100% das tabelas críticas com RLS validado
- Pipeline CI “verde” (lint/build/test)

---

## 🔎 Referências e Boas Práticas (Comunidade)
- Supabase Auth + multi‑tenant via JWT custom claims (`user_metadata.tenant_id`)
- RLS por coluna `tenant_id` e policies por role – exemplos oficiais Supabase
- Seeds modulares por tenant + função de provisionamento
- CI para Vite + React + Supabase (GitHub Actions) – templates públicos

---

## 📞 Suporte e Contatos
- Supabase Studio (local): `http://127.0.0.1:54323`
- Edge Functions: `supabase/functions/*`
- Documentação detalhada: pasta `docs/`

---

## ✅ Status Geral
Sistema operacional em ambiente local com multi‑tenant, módulos clínicos e financeiros implementados em grande parte, dados do tenant modelo consistentes e login funcional. Principais próximos passos: consolidar seeds/migrations, automação de replicação para novos tenants, integrações de serviços faltantes e testes/CI.
