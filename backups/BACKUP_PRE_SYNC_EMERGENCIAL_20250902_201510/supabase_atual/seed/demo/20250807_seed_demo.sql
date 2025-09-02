-- Seed Demo Tenant (idempotente)
-- Created at: 2025-08-07

-- UUID fixo do tenant demo
-- 11111111-1111-1111-1111-111111111111

-- Ensure tenant exists
insert into public.tenants (id, name, cnpj, email, phone, active, onboarding_completed)
select '11111111-1111-1111-1111-111111111111'::uuid, 'Clínica Demo', '00000000000000', 'contato@clinica.demo', '(11) 3000-0000', true, true
where not exists (select 1 from public.tenants where id = '11111111-1111-1111-1111-111111111111'::uuid);

-- Professionals (minimal)
-- Omitido: seed de profissionais (usar migração de dados completos)


-- Patients (minimal masked)
insert into public.patients (id, tenant_id, first_name, last_name, cpf, phone, status)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Maria', 'Santos', '00000000000', '(11) 90000-0000', 'active'
where not exists (select 1 from public.patients where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid);

-- Result centers basics
insert into public.result_centers (id, tenant_id, name, code, tuss_category, specialty, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Centro de Odontologia', 'ODONTO-001', '31', 'odontologia', true
where not exists (select 1 from public.result_centers where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and code = 'ODONTO-001');

insert into public.result_centers (id, tenant_id, name, code, tuss_category, specialty, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Centro Médico Geral', 'MED-001', '10', 'medicina', true
where not exists (select 1 from public.result_centers where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and code = 'MED-001');

-- Contract templates (one per specialty)
insert into public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Contrato Odontológico Padrão', 'odontologia', '1', 'CONTRATO ODONTO {{clinic_name}}/{{patient_name}}', '[]', '[]', true
where not exists (select 1 from public.contract_templates where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and specialty = 'odontologia');

insert into public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Contrato Médico Padrão', 'medicina', '1', 'CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}', '[]', '[]', true
where not exists (select 1 from public.contract_templates where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and specialty = 'medicina');

insert into public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Contrato Fisioterapia Padrão', 'fisioterapia', '1', 'CONTRATO FISIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true
where not exists (select 1 from public.contract_templates where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and specialty = 'fisioterapia');

insert into public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Contrato Fonoaudiologia Padrão', 'fonoaudiologia', '1', 'CONTRATO FONO {{clinic_name}}/{{patient_name}}', '[]', '[]', true
where not exists (select 1 from public.contract_templates where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and specialty = 'fonoaudiologia');

insert into public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active)
select gen_random_uuid(), '11111111-1111-1111-1111-111111111111'::uuid, 'Contrato Radiologia Padrão', 'radiologia', '1', 'CONTRATO RADIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true
where not exists (select 1 from public.contract_templates where tenant_id = '11111111-1111-1111-1111-111111111111'::uuid and specialty = 'radiologia');
