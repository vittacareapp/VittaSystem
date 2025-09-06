-- Contracts, Addenda, Result Centers and Audit Logs (multi-tenant hardening)
-- Created at: 2025-08-07 20:30:00

-- Extensions
create extension if not exists "pgcrypto";

-- =============================
-- Contracts Domain
-- =============================
create table if not exists public.contract_templates (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  name text not null,
  specialty text not null check (specialty in ('odontologia','medicina','fisioterapia','fonoaudiologia','radiologia')),
  version text not null default '1',
  content text not null,
  variables jsonb not null default '[]'::jsonb,
  legal_basis jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_contract_templates_tenant on public.contract_templates(tenant_id);

create table if not exists public.contracts (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  template_id uuid not null references public.contract_templates(id) on delete restrict,
  patient_id uuid not null,
  professional_id uuid not null,
  contract_number text not null,
  content text not null,
  status text not null check (status in ('draft','pending_signature','signed','cancelled','expired')) default 'draft',
  signature_data jsonb not null default '{}'::jsonb,
  financial_integration jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  signed_at timestamptz,
  expires_at timestamptz
);

create index if not exists idx_contracts_tenant on public.contracts(tenant_id);
create unique index if not exists uq_contracts_number_tenant on public.contracts(tenant_id, contract_number);

create table if not exists public.contract_signatures (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  contract_id uuid not null references public.contracts(id) on delete cascade,
  signer_type text not null check (signer_type in ('clinic','patient','professional','witness')),
  signer_id uuid not null,
  signature_method text not null check (signature_method in ('d4sign','govbr','digital_certificate')),
  signed_at timestamptz,
  ip_address text,
  geolocation text,
  created_at timestamptz not null default now()
);

create index if not exists idx_contract_signatures_tenant on public.contract_signatures(tenant_id);
create index if not exists idx_contract_signatures_contract on public.contract_signatures(contract_id);

create table if not exists public.contract_addenda (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  contract_id uuid not null references public.contracts(id) on delete cascade,
  addendum_number int not null,
  type text not null check (type in ('service_addition','payment_change','schedule_change','scope_change')),
  description text,
  content text,
  additional_services jsonb not null default '[]'::jsonb,
  financial_changes jsonb not null default '{}'::jsonb,
  status text not null check (status in ('draft','pending_approval','approved','signed','active')) default 'draft',
  approval_workflow jsonb not null default '[]'::jsonb,
  auto_generate_financial boolean not null default true,
  auto_generate_nf boolean not null default false,
  cost_center_id uuid,
  created_at timestamptz not null default now(),
  effective_date date not null default now(),
  signed_at timestamptz
);

create index if not exists idx_contract_addenda_tenant on public.contract_addenda(tenant_id);
create unique index if not exists uq_contract_addenda_seq on public.contract_addenda(tenant_id, contract_id, addendum_number);

-- =============================
-- Result Centers Domain
-- =============================
create table if not exists public.result_centers (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  name text not null,
  code text not null,
  tuss_category text,
  specialty text not null,
  description text,
  revenue_account_id uuid,
  cost_account_id uuid,
  profit_margin_target numeric(5,2) default 0,
  manager_id uuid,
  service_classification_rules jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_result_centers_code_tenant on public.result_centers(tenant_id, code);
create index if not exists idx_result_centers_tenant on public.result_centers(tenant_id);

create table if not exists public.service_classifications (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  service_id uuid not null,
  result_center_id uuid not null references public.result_centers(id) on delete cascade,
  specialty text not null,
  rule jsonb,
  created_at timestamptz not null default now()
);

create unique index if not exists uq_service_classification on public.service_classifications(tenant_id, service_id);
create index if not exists idx_service_classifications_tenant on public.service_classifications(tenant_id);

-- =============================
-- Audit Logs
-- =============================
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid not null,
  user_id uuid,
  action text not null,
  table_name text not null,
  record_id uuid,
  old_values jsonb,
  new_values jsonb,
  ip_address text,
  created_at timestamptz not null default now()
);

create index if not exists idx_audit_logs_tenant on public.audit_logs(tenant_id);
create index if not exists idx_audit_logs_table on public.audit_logs(table_name);

-- =============================
-- RLS and Policies (Tenant Isolation)
-- =============================
alter table public.contract_templates enable row level security;
alter table public.contracts enable row level security;
alter table public.contract_signatures enable row level security;
alter table public.contract_addenda enable row level security;
alter table public.result_centers enable row level security;
alter table public.service_classifications enable row level security;
alter table public.audit_logs enable row level security;

-- Policies (idempotentes via DO $$)
-- contract_templates
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_templates' AND policyname = 'contract_templates_tenant_isolation_select'
  ) THEN
    CREATE POLICY contract_templates_tenant_isolation_select ON public.contract_templates FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_templates' AND policyname = 'contract_templates_tenant_isolation_dml'
  ) THEN
    CREATE POLICY contract_templates_tenant_isolation_dml ON public.contract_templates FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- contracts
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contracts' AND policyname = 'contracts_tenant_isolation_select'
  ) THEN
    CREATE POLICY contracts_tenant_isolation_select ON public.contracts FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contracts' AND policyname = 'contracts_tenant_isolation_dml'
  ) THEN
    CREATE POLICY contracts_tenant_isolation_dml ON public.contracts FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- contract_signatures
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_signatures' AND policyname = 'contract_signatures_tenant_isolation_select'
  ) THEN
    CREATE POLICY contract_signatures_tenant_isolation_select ON public.contract_signatures FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_signatures' AND policyname = 'contract_signatures_tenant_isolation_dml'
  ) THEN
    CREATE POLICY contract_signatures_tenant_isolation_dml ON public.contract_signatures FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- contract_addenda
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_addenda' AND policyname = 'contract_addenda_tenant_isolation_select'
  ) THEN
    CREATE POLICY contract_addenda_tenant_isolation_select ON public.contract_addenda FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'contract_addenda' AND policyname = 'contract_addenda_tenant_isolation_dml'
  ) THEN
    CREATE POLICY contract_addenda_tenant_isolation_dml ON public.contract_addenda FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- result_centers
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'result_centers' AND policyname = 'result_centers_tenant_isolation_select'
  ) THEN
    CREATE POLICY result_centers_tenant_isolation_select ON public.result_centers FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'result_centers' AND policyname = 'result_centers_tenant_isolation_dml'
  ) THEN
    CREATE POLICY result_centers_tenant_isolation_dml ON public.result_centers FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- service_classifications
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'service_classifications' AND policyname = 'service_classifications_tenant_isolation_select'
  ) THEN
    CREATE POLICY service_classifications_tenant_isolation_select ON public.service_classifications FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'service_classifications' AND policyname = 'service_classifications_tenant_isolation_dml'
  ) THEN
    CREATE POLICY service_classifications_tenant_isolation_dml ON public.service_classifications FOR ALL USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid) WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- audit_logs (select/insert)
DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'audit_logs' AND policyname = 'audit_logs_tenant_isolation_select'
  ) THEN
    CREATE POLICY audit_logs_tenant_isolation_select ON public.audit_logs FOR SELECT USING (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE schemaname = 'public' AND tablename = 'audit_logs' AND policyname = 'audit_logs_tenant_isolation_insert'
  ) THEN
    CREATE POLICY audit_logs_tenant_isolation_insert ON public.audit_logs FOR INSERT WITH CHECK (tenant_id = (auth.jwt() ->> 'tenant_id')::uuid);
  END IF;
END $$;

-- Optional: triggers for updated_at
create or replace function public.set_updated_at() returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

create trigger set_updated_at_contract_templates before update on public.contract_templates for each row execute function public.set_updated_at();
create trigger set_updated_at_contracts before update on public.contracts for each row execute function public.set_updated_at();
create trigger set_updated_at_result_centers before update on public.result_centers for each row execute function public.set_updated_at();
