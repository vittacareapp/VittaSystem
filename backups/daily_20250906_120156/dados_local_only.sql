SET session_replication_role = replica;

--
-- PostgreSQL database dump
--

-- Dumped from database version 17.4
-- Dumped by pg_dump version 17.4

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET transaction_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

INSERT INTO "auth"."users" ("instance_id", "id", "aud", "role", "email", "encrypted_password", "email_confirmed_at", "invited_at", "confirmation_token", "confirmation_sent_at", "recovery_token", "recovery_sent_at", "email_change_token_new", "email_change", "email_change_sent_at", "last_sign_in_at", "raw_app_meta_data", "raw_user_meta_data", "is_super_admin", "created_at", "updated_at", "phone", "phone_confirmed_at", "phone_change", "phone_change_token", "phone_change_sent_at", "email_change_token_current", "email_change_confirm_status", "banned_until", "reauthentication_token", "reauthentication_sent_at", "is_sso_user", "deleted_at", "is_anonymous") VALUES
	(NULL, '22222222-2222-2222-2222-222222222222', NULL, NULL, 'joao.silva@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.768139+00', '2025-09-02 23:02:59.768139+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '33333333-3333-3333-3333-333333333333', NULL, NULL, 'carlos.mendes@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '44444444-4444-4444-4444-444444444444', NULL, NULL, 'ana.rodrigues@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '55555555-5555-5555-5555-555555555555', NULL, NULL, 'roberto.silva@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '66666666-6666-6666-6666-666666666666', NULL, NULL, 'fernanda.lima@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '77777777-7777-7777-7777-777777777777', NULL, NULL, 'mariana.santos@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '88888888-8888-8888-8888-888888888888', NULL, NULL, 'juliana.costa@clinicasaojoao.com.br', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"tenant_id": "11111111-1111-1111-1111-111111111111"}', NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false),
	(NULL, '00000000-0000-0000-0000-000000000001', NULL, 'authenticated', 'admin@demo.local', '$2a$10$admin123hashedpasswordhere', '2025-09-02 23:03:16.17561+00', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '{"provider": "email", "providers": ["email"]}', '{"name": "Admin VittaSystem", "role": "ADMIN", "tenant_id": "00000000-0000-0000-0000-000000000001"}', false, '2025-09-02 23:03:16.17561+00', '2025-09-02 23:03:16.17561+00', NULL, NULL, '', '', NULL, '', 0, NULL, '', NULL, false, NULL, false);


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."tenants" ("id", "name", "cnpj", "plan", "limits", "onboarding_completed", "cro_clinic", "responsible_dentist_cro", "anvisa_license", "specialty_focus", "operating_hours", "address", "phone", "email", "website", "ie", "im", "cnae", "tax_regime", "active", "created_at", "updated_at") VALUES
	('00000000-0000-0000-0000-000000000001', 'VittaSystem Clinical Default', '12345678000190', 'professional', '{"dentists": 10, "patients": 500, "appointments_month": 1000}', true, 'CRO-SP-CLINIC-001', 'CRO-SP-12345', '', '{"Odontologia Geral",Ortodontia,Implantodontia,Periodontia}', '{"friday": {"end": "18:00", "start": "08:00", "active": true}, "monday": {"end": "18:00", "start": "08:00", "active": true}, "sunday": {"end": "00:00", "start": "00:00", "active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true}, "wednesday": {"end": "18:00", "start": "08:00", "active": true}}', '{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123", "complement": "Sala 101", "neighborhood": "Centro"}', '(11) 3456-7890', 'contato@clinicasaojoao.com.br', 'www.clinicasaojoao.com.br', '123456789123', '', '8630501', 'SIMPLES_NACIONAL', true, '2025-08-31 21:52:07.195816+00', '2025-08-31 21:52:07.195816+00'),
	('11111111-1111-1111-1111-111111111111', 'Clínica Demo', '00000000000000', 'starter', '{"dentists": 1, "patients": 50}', true, '', '', '', '{""}', 'null', 'null', '(11) 3000-0000', 'contato@clinica.demo', '', '', '', '', 'SIMPLES_NACIONAL', true, '2025-08-31 21:52:08.069966+00', '2025-08-31 21:52:08.069966+00');


--
-- Data for Name: chart_of_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."chart_of_accounts" ("id", "tenant_id", "code", "name", "type", "nature", "class", "parent_id", "level", "accepts_entry", "active", "created_at", "updated_at") VALUES
	('0cbe3f36-2e3b-4fd5-aaca-5a89a5e9fc9f', '00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 1, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('56e4a38d-fa77-4eda-a3f1-f2519b3cda36', '00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('0541072d-e6f7-4b4e-9e63-cf21caaa0197', '00000000-0000-0000-0000-000000000001', '1.1.01', 'DISPONIBILIDADES', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f22b4a8c-4aed-4cb8-8b27-578728b8c082', '00000000-0000-0000-0000-000000000001', '1.1.01.01', 'Caixa', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('532271c8-cb6e-4ed5-a326-ea30dddb9ffc', '00000000-0000-0000-0000-000000000001', '1.1.01.02', 'Bancos Conta Movimento', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('6b1b9869-4cfc-4267-9bbf-11644a836ae9', '00000000-0000-0000-0000-000000000001', '1.1.01.03', 'Aplicações Financeiras de Liquidez Imediata', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('74a874d3-ea96-4ee4-a12f-31ebe3f73733', '00000000-0000-0000-0000-000000000001', '1.1.02', 'DIREITOS REALIZÁVEIS NO CURSO DO EXERCÍCIO SEGUINTE', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('852a795c-87cd-4b29-8c0c-e8d4d2ef0944', '00000000-0000-0000-0000-000000000001', '1.1.02.01', 'Clientes', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('caebb2fd-b191-4816-9b68-fc3c46559ee9', '00000000-0000-0000-0000-000000000001', '1.1.02.02', 'Duplicatas a Receber', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('00ebd857-d49a-4257-8b87-794d034212ba', '00000000-0000-0000-0000-000000000001', '1.1.02.03', 'Provisão para Créditos de Liquidação Duvidosa', 'ANALITICA', 'CREDITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('cfd43e60-f864-47d6-b26a-95bfdd085257', '00000000-0000-0000-0000-000000000001', '1.1.02.04', 'Adiantamentos a Fornecedores', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('31663f30-faaa-4930-8fa5-6ba57f2922a8', '00000000-0000-0000-0000-000000000001', '1.1.02.05', 'Impostos a Recuperar', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('318c92ab-90b2-4b95-8dcb-e3bdf46afba5', '00000000-0000-0000-0000-000000000001', '1.1.03', 'ESTOQUES', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('4177a469-1399-483f-8055-7535fe2bf8ba', '00000000-0000-0000-0000-000000000001', '1.1.03.01', 'Materiais Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('9963adae-cbce-4fcf-ab2f-76134291ac76', '00000000-0000-0000-0000-000000000001', '1.1.03.02', 'Medicamentos', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a022d93e-948d-4641-9301-e8cee4626d78', '00000000-0000-0000-0000-000000000001', '1.1.03.03', 'Material de Expediente', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('82e6e81d-ff91-4f75-ab8d-83b3a25a8285', '00000000-0000-0000-0000-000000000001', '1.2', 'ATIVO NÃO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c5dbb357-4622-4214-954c-971588a79370', '00000000-0000-0000-0000-000000000001', '1.2.01', 'REALIZÁVEL A LONGO PRAZO', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c8602343-6863-4f7e-b30f-31291c26188e', '00000000-0000-0000-0000-000000000001', '1.2.01.01', 'Títulos a Receber a Longo Prazo', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bb25c9b0-7bfe-4278-9b0f-f4de4fed164a', '00000000-0000-0000-0000-000000000001', '1.2.02', 'INVESTIMENTOS', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3f66b71a-aab4-482c-8668-77adf0cdf272', '00000000-0000-0000-0000-000000000001', '1.2.02.01', 'Participações em Outras Empresas', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('e04fa782-008d-4ca1-9222-de20e1f509d1', '00000000-0000-0000-0000-000000000001', '1.2.03', 'IMOBILIZADO', 'SINTETICA', 'DEBITO', 'ATIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('ab624793-0129-44ce-98c7-c471ca8a650a', '00000000-0000-0000-0000-000000000001', '1.2.03.01', 'Equipamentos Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('45ef7182-720f-4f8e-a484-27a9157adccc', '00000000-0000-0000-0000-000000000001', '1.2.03.02', 'Móveis e Utensílios', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('cd991a67-e960-471e-8501-774ce505f07c', '00000000-0000-0000-0000-000000000001', '1.2.03.03', 'Veículos', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3b453516-a978-49ce-8990-e0d6ce021f0d', '00000000-0000-0000-0000-000000000001', '1.2.03.04', 'Computadores e Periféricos', 'ANALITICA', 'DEBITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('02233aca-acb7-4ab3-89d1-674dc76ca17e', '00000000-0000-0000-0000-000000000001', '1.2.03.05', 'Depreciação Acumulada - Equipamentos', 'ANALITICA', 'CREDITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('446f12b7-287d-4220-aa1c-918859fa2c15', '00000000-0000-0000-0000-000000000001', '1.2.03.06', 'Depreciação Acumulada - Móveis', 'ANALITICA', 'CREDITO', 'ATIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('b8b7823a-a4df-45cf-9bff-54ec0bd4ad1f', '00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'SINTETICA', 'CREDITO', 'PASSIVO', NULL, 1, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f7950c10-1aaa-481d-93e0-7c2d98c3fb97', '00000000-0000-0000-0000-000000000001', '2.1', 'PASSIVO CIRCULANTE', 'SINTETICA', 'CREDITO', 'PASSIVO', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('1fa5bdce-590d-495f-9e16-0f8e8de2492a', '00000000-0000-0000-0000-000000000001', '2.1.01', 'OBRIGAÇÕES TRABALHISTAS', 'SINTETICA', 'CREDITO', 'PASSIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3a60c108-002d-4f73-b223-c92db554b54b', '00000000-0000-0000-0000-000000000001', '2.1.01.01', 'Salários a Pagar', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('de86b4b0-6207-4246-9406-0b2c6fbcedb0', '00000000-0000-0000-0000-000000000001', '2.1.01.02', 'INSS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('220fb2f8-56ee-4043-83f8-6e9b9654f433', '00000000-0000-0000-0000-000000000001', '2.1.01.03', 'FGTS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('188ccf8b-a71b-4b19-9206-ef2ff4abdd07', '00000000-0000-0000-0000-000000000001', '2.1.02', 'OBRIGAÇÕES FISCAIS', 'SINTETICA', 'CREDITO', 'PASSIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('45cf9e11-1a79-4723-9357-3246ac85c5b1', '00000000-0000-0000-0000-000000000001', '2.1.02.01', 'ICMS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bc7fa5c1-e41d-417a-8aa9-87f9eb33cfbe', '00000000-0000-0000-0000-000000000001', '2.1.02.02', 'ISS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('5f3cc90f-faa1-42ef-b039-60291045253d', '00000000-0000-0000-0000-000000000001', '2.1.02.03', 'Simples Nacional a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('51a98554-59c1-401f-b0c2-a6c3904c8f5d', '00000000-0000-0000-0000-000000000001', '2.1.03', 'CONTAS A PAGAR', 'SINTETICA', 'CREDITO', 'PASSIVO', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('cd37de6d-9491-4dac-b16e-4104176d2bc3', '00000000-0000-0000-0000-000000000001', '2.1.03.01', 'Fornecedores', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('d7fd89f4-40f9-4f3a-8087-2592d0d200c8', '00000000-0000-0000-0000-000000000001', '2.1.03.02', 'Duplicatas a Pagar', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('5ad83a9b-c0b3-4687-ab0f-e9d6e56c56f7', '00000000-0000-0000-0000-000000000001', '2.1.03.03', 'Empréstimos e Financiamentos', 'ANALITICA', 'CREDITO', 'PASSIVO', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8779bdf9-adb5-4d38-b2a4-15e9bb515d65', '00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'SINTETICA', 'CREDITO', 'PATRIMONIO', NULL, 1, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('ca0e6b3d-425f-400a-8666-92f494293467', '00000000-0000-0000-0000-000000000001', '3.1', 'CAPITAL SOCIAL', 'SINTETICA', 'CREDITO', 'PATRIMONIO', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('78ac0d1d-f79b-49be-af58-1d16ce917694', '00000000-0000-0000-0000-000000000001', '3.1.01', 'Capital Social Subscrito', 'ANALITICA', 'CREDITO', 'PATRIMONIO', NULL, 3, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('04d288e1-8630-4418-a946-06efd1e88e03', '00000000-0000-0000-0000-000000000001', '3.1.02', 'Capital Social a Integralizar', 'ANALITICA', 'DEBITO', 'PATRIMONIO', NULL, 3, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('0cb8b995-52ad-4767-9faa-f8b7520a1be5', '00000000-0000-0000-0000-000000000001', '3.2', 'RESERVAS', 'SINTETICA', 'CREDITO', 'PATRIMONIO', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('e91a1a65-5e1a-40f4-9ade-a72130b0cb0d', '00000000-0000-0000-0000-000000000001', '3.2.01', 'Reservas de Lucros', 'ANALITICA', 'CREDITO', 'PATRIMONIO', NULL, 3, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('1f351910-aa9b-4f80-9d72-1d1e0306aac7', '00000000-0000-0000-0000-000000000001', '3.3', 'LUCROS OU PREJUÍZOS ACUMULADOS', 'ANALITICA', 'CREDITO', 'PATRIMONIO', NULL, 2, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('cde5e190-7bbe-4040-af7c-b73d0068d97e', '00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'SINTETICA', 'CREDITO', 'RECEITA', NULL, 1, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c547ef26-6215-4116-98e7-95a11e1652cc', '00000000-0000-0000-0000-000000000001', '4.1', 'RECEITA BRUTA', 'SINTETICA', 'CREDITO', 'RECEITA', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('e7b090a8-8695-44ee-977d-8ebb9187e118', '00000000-0000-0000-0000-000000000001', '4.1.01', 'RECEITA DE SERVIÇOS', 'SINTETICA', 'CREDITO', 'RECEITA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f8fe0c93-090b-403c-aa6f-dacf2b679a29', '00000000-0000-0000-0000-000000000001', '4.1.01.01', 'Consultas Odontológicas', 'ANALITICA', 'CREDITO', 'RECEITA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('37b83ca2-a0b7-410f-a3d6-b9a5f4c966f4', '00000000-0000-0000-0000-000000000001', '4.1.01.02', 'Procedimentos Odontológicos', 'ANALITICA', 'CREDITO', 'RECEITA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('b937f24a-79f3-4910-b5fb-a62f38d694c8', '00000000-0000-0000-0000-000000000001', '4.1.01.03', 'Tratamentos Ortodônticos', 'ANALITICA', 'CREDITO', 'RECEITA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('fbbb1bae-e459-4a24-b3e4-308027747a03', '00000000-0000-0000-0000-000000000001', '4.1.01.04', 'Implantes Dentários', 'ANALITICA', 'CREDITO', 'RECEITA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('71a6662d-7064-43e4-8d24-e73545c48109', '00000000-0000-0000-0000-000000000001', '4.1.01.05', 'Próteses Dentárias', 'ANALITICA', 'CREDITO', 'RECEITA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bf8a05d0-1a5c-46b3-8fdf-b1f6b929626a', '00000000-0000-0000-0000-000000000001', '4.2', 'DEDUÇÕES DA RECEITA BRUTA', 'SINTETICA', 'DEBITO', 'RECEITA', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('142f3e8e-aece-4c3c-bda5-3a2624f3f647', '00000000-0000-0000-0000-000000000001', '4.2.01', 'Impostos sobre Serviços', 'ANALITICA', 'DEBITO', 'RECEITA', NULL, 3, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('13d3f6a3-dba5-431d-a7c8-1a176057ffe2', '00000000-0000-0000-0000-000000000001', '4.2.02', 'Descontos Concedidos', 'ANALITICA', 'DEBITO', 'RECEITA', NULL, 3, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('13e3f953-b30a-4836-8635-75c095dd2baf', '00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 1, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('ce063680-208a-4ae9-813a-bc5f90b4f28b', '00000000-0000-0000-0000-000000000001', '5.1', 'DESPESAS OPERACIONAIS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 2, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8c811830-adb7-49cf-a801-e75eddeb4adc', '00000000-0000-0000-0000-000000000001', '5.1.01', 'DESPESAS COM PESSOAL', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('83494a49-25ba-42d5-9a99-30649335e968', '00000000-0000-0000-0000-000000000001', '5.1.01.01', 'Salários e Ordenados', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('d67139e2-c95e-44bc-9818-3532993cb455', '00000000-0000-0000-0000-000000000001', '5.1.01.02', 'Encargos Sociais', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('12f312a3-22cd-4906-a0a3-6a2dc60a4250', '00000000-0000-0000-0000-000000000001', '5.1.01.03', 'Benefícios', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('b9373155-b042-4efd-9056-e56ed07c0039', '00000000-0000-0000-0000-000000000001', '5.1.02', 'DESPESAS GERAIS E ADMINISTRATIVAS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('2bd191de-e84f-4a0e-a923-ba2688e4563f', '00000000-0000-0000-0000-000000000001', '5.1.02.01', 'Aluguel', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('eb660765-0588-45d0-99d8-dec328d8c2c8', '00000000-0000-0000-0000-000000000001', '5.1.02.02', 'Energia Elétrica', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a13e77cc-7291-4a61-af02-8d664aca3830', '00000000-0000-0000-0000-000000000001', '5.1.02.03', 'Telefone e Internet', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('e966a04c-2b61-417b-aec1-0a3d881adfca', '00000000-0000-0000-0000-000000000001', '5.1.02.04', 'Material de Expediente', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('75a576d7-2652-4fd4-8fb9-2553892e5cbf', '00000000-0000-0000-0000-000000000001', '5.1.02.05', 'Material de Limpeza', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('d38fc26d-8c80-484d-8684-a12288c7cfb3', '00000000-0000-0000-0000-000000000001', '5.1.02.06', 'Manutenção e Conservação', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('83bd1b49-6129-45ab-a769-def8eb1eee20', '00000000-0000-0000-0000-000000000001', '5.1.02.07', 'Seguros', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('13f8d0c2-0b0a-4a25-a07e-a4354304e4d9', '00000000-0000-0000-0000-000000000001', '5.1.03', 'DESPESAS COM MATERIAIS ODONTOLÓGICOS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('645880cb-2163-4dc7-8bd8-307ebe8359c4', '00000000-0000-0000-0000-000000000001', '5.1.03.01', 'Materiais de Consumo', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8014fd69-024f-4c64-a519-c4d7e94bf1dc', '00000000-0000-0000-0000-000000000001', '5.1.03.02', 'Medicamentos', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bd9eaa2b-6d84-49a1-9ba2-c89d69bfa91e', '00000000-0000-0000-0000-000000000001', '5.1.03.03', 'Próteses e Laboratório', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('55296677-8546-40f6-ba5e-4c419b3aa63a', '00000000-0000-0000-0000-000000000001', '5.1.04', 'DESPESAS TRIBUTÁRIAS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('0b043ad8-0ab1-44b6-a90d-5bf871669c93', '00000000-0000-0000-0000-000000000001', '5.1.04.01', 'Simples Nacional', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('7e5330dd-5f30-4932-88e9-c1bc5fa4f361', '00000000-0000-0000-0000-000000000001', '5.1.04.02', 'ISS', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('54636c1d-64a2-413c-b878-126e8f4103de', '00000000-0000-0000-0000-000000000001', '5.1.05', 'DESPESAS FINANCEIRAS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8bd8712f-2819-461a-a370-1f4ab26eb4b3', '00000000-0000-0000-0000-000000000001', '5.1.05.01', 'Juros Passivos', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3d8b612e-d43d-49ce-a47b-e7d4d57e2bf9', '00000000-0000-0000-0000-000000000001', '5.1.05.02', 'Tarifas Bancárias', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f717837d-a257-4042-a077-2c592d912839', '00000000-0000-0000-0000-000000000001', '5.1.06', 'OUTRAS DESPESAS OPERACIONAIS', 'SINTETICA', 'DEBITO', 'DESPESA', NULL, 3, false, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a8596d20-99ac-43a8-956d-ce0e3129cc5d', '00000000-0000-0000-0000-000000000001', '5.1.06.01', 'Depreciações', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('cb4825ee-74a9-43de-8126-552f83d4f6c7', '00000000-0000-0000-0000-000000000001', '5.1.06.02', 'Perdas com Clientes', 'ANALITICA', 'DEBITO', 'DESPESA', NULL, 4, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00');


--
-- Data for Name: cost_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."cost_centers" ("id", "tenant_id", "code", "name", "description", "parent_id", "active", "created_at", "updated_at") VALUES
	('48d7c4f9-f106-4e40-9713-71bf475f7e50', '00000000-0000-0000-0000-000000000001', '001', 'Administrativo', 'Despesas administrativas e gerenciais da clínica', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('11d3bc3c-7871-4034-885e-876dac0a82c0', '00000000-0000-0000-0000-000000000001', '002', 'Consultório 1', 'Atendimentos e procedimentos do consultório principal', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f215d5a1-5df7-4548-b010-ec3bbeb7a75a', '00000000-0000-0000-0000-000000000001', '003', 'Consultório 2', 'Atendimentos e procedimentos do consultório secundário', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('dd3e80b3-d0a5-472b-9fda-b19b50e282ed', '00000000-0000-0000-0000-000000000001', '004', 'Ortodontia', 'Centro de custo específico para tratamentos ortodônticos', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('2556c72a-b7ea-42b8-a2dc-f24fd0936527', '00000000-0000-0000-0000-000000000001', '005', 'Implantodontia', 'Centro de custo para implantes e cirurgias', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a5ae6c89-701e-4114-8bfb-b220d1955c3c', '00000000-0000-0000-0000-000000000001', '006', 'Laboratório', 'Despesas com próteses e laboratório externo', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('42a8cfbe-c5a2-4163-a79d-732880f67c1a', '00000000-0000-0000-0000-000000000001', '007', 'Radiologia', 'Exames radiológicos e de imagem', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('805c65fa-c92b-4e8a-b912-308d8c6809e2', '00000000-0000-0000-0000-000000000001', '008', 'Marketing', 'Campanhas publicitárias e marketing digital', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('fb7c33a4-5102-4f95-a633-b07b4b355531', '00000000-0000-0000-0000-000000000001', '009', 'Tecnologia', 'Sistemas, software e equipamentos de TI', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('ebe88df7-885d-4a5b-9b46-825c604fb90c', '00000000-0000-0000-0000-000000000001', '010', 'Manutenção', 'Manutenção de equipamentos e infraestrutura', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00');


--
-- Data for Name: account_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounting_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."accounting_rules" ("id", "tenant_id", "trigger_event", "event_conditions", "rule_name", "rule_description", "journal_entries", "active", "priority", "created_at", "updated_at") VALUES
	('85e5b061-8065-49a0-8049-15ae136e42c5', '00000000-0000-0000-0000-000000000001', 'payment_received', '{}', 'Recebimento de Serviços', 'Lançamento de recebimento de prestação de serviços', '[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]', true, 1, '2025-09-02 23:21:33.135681+00', '2025-09-02 23:21:33.135681+00'),
	('6ecd06b0-a03c-405d-94d4-c94d2c7a01a5', '00000000-0000-0000-0000-000000000001', 'payment_made', '{}', 'Pagamento Fornecedor', 'Pagamento de compras/fornecedores', '[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]', true, 2, '2025-09-02 23:21:33.135681+00', '2025-09-02 23:21:33.135681+00'),
	('04f25744-c36d-4d86-b858-bae186af3496', '00000000-0000-0000-0000-000000000001', 'nfse_issued', '{}', 'Emissão NFS-e', 'Reconhecimento de receita pela emissão da NFS-e', '[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]', true, 3, '2025-09-02 23:21:33.135681+00', '2025-09-02 23:21:33.135681+00'),
	('d9695a27-42e6-48c1-b63e-b94de0a2fd42', '00000000-0000-0000-0000-000000000001', 'payment_received', '{}', 'Recebimento de Serviços', 'Lançamento de recebimento de prestação de serviços', '[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]', true, 1, '2025-09-02 23:03:00.178662+00', '2025-09-02 23:03:00.178662+00'),
	('5e918a26-d22f-41d3-be06-b18e5d0b50e4', '00000000-0000-0000-0000-000000000001', 'payment_made', '{}', 'Pagamento Fornecedor', 'Pagamento de compras/fornecedores', '[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]', true, 2, '2025-09-02 23:03:00.178662+00', '2025-09-02 23:03:00.178662+00'),
	('267eab71-7812-4b9b-84df-64741ed6a54c', '00000000-0000-0000-0000-000000000001', 'nfse_issued', '{}', 'Emissão NFS-e', 'Reconhecimento de receita pela emissão da NFS-e', '[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]', true, 3, '2025-09-02 23:03:00.178662+00', '2025-09-02 23:03:00.178662+00');


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."profiles" ("id", "tenant_id", "first_name", "last_name", "role", "specialty_type", "license_number", "license_state", "specializations", "work_schedule", "hourly_rate", "commission_rate", "cpf", "phone", "email", "address", "active", "created_at", "updated_at", "professional_type", "module_permissions", "status") VALUES
	('22222222-2222-2222-2222-222222222222', '00000000-0000-0000-0000-000000000001', 'Dr. João', 'Silva', 'admin', 'dentist', 'CRO-SP-12345', 'SP', '{"Odontologia Geral",Ortodontia,Implantodontia}', '{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 150.00, 12.00, '12345678901', '(11) 99999-9999', 'joao.silva@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00', 'dentist', '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}', 'active'),
	('33333333-3333-3333-3333-333333333333', '00000000-0000-0000-0000-000000000001', 'Dr. Carlos', 'Mendes', 'admin', 'dentist', 'CRO-SP-54321', 'SP', '{"Odontologia Geral","Clínica Geral",Urgências}', '{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 180.00, 15.00, '98765432100', '(11) 98888-7777', 'carlos.mendes@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'dentist', '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}', 'active'),
	('44444444-4444-4444-4444-444444444444', '00000000-0000-0000-0000-000000000001', 'Dra. Ana', 'Rodrigues', 'professional', 'dentist', 'CRO-SP-11111', 'SP', '{Ortodontia,"Ortopedia Facial",Alinhadores}', '{"friday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 220.00, 18.00, '11122233344', '(11) 97777-6666', 'ana.rodrigues@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'dentist', '{"clinical": ["patients", "appointments", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}', 'active'),
	('55555555-5555-5555-5555-555555555555', '00000000-0000-0000-0000-000000000001', 'Dr. Roberto', 'Silva', 'professional', 'dentist', 'CRO-SP-22222', 'SP', '{Implantodontia,"Cirurgia Oral","Enxertos Ósseos"}', '{"friday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"active": false}, "thursday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 280.00, 20.00, '22233344455', '(11) 96666-5555', 'roberto.silva@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'dentist', '{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}', 'active'),
	('66666666-6666-6666-6666-666666666666', '00000000-0000-0000-0000-000000000001', 'Dra. Fernanda', 'Lima', 'professional', 'dentist', 'CRO-SP-33333', 'SP', '{Periodontia,"Cirurgia Periodontal","Enxertos Gengivais"}', '{"friday": {"end": "20:00", "start": "14:00", "active": true}, "monday": {"end": "20:00", "start": "14:00", "active": true}, "sunday": {"active": false}, "tuesday": {"end": "20:00", "start": "14:00", "active": true}, "saturday": {"end": "14:00", "start": "08:00", "active": true}, "thursday": {"end": "20:00", "start": "14:00", "active": true}, "wednesday": {"end": "20:00", "start": "14:00", "active": true}}', 200.00, 16.00, '33344455566', '(11) 95555-4444', 'fernanda.lima@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'dentist', '{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes"], "management": []}', 'active'),
	('77777777-7777-7777-7777-777777777777', '00000000-0000-0000-0000-000000000001', 'Mariana', 'Santos', 'assistant', 'assistant', 'ASB-SP-001', 'SP', '{"Auxiliar de Saúde Bucal",Instrumentação,Esterilização}', '{"friday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "13:00", "start": "07:00", "active": true}, "thursday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 35.00, 5.00, '44455566677', '(11) 94444-3333', 'mariana.santos@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'assistant', '{"clinical": ["appointments", "patients"], "financial": [], "management": []}', 'active'),
	('88888888-8888-8888-8888-888888888888', '00000000-0000-0000-0000-000000000001', 'Juliana', 'Costa', 'receptionist', 'receptionist', NULL, 'SP', '{"Atendimento ao Cliente",Agendamento,Financeiro}', '{"friday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:30", "start": "07:30", "active": true}, "thursday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 25.00, 3.00, '55566677788', '(11) 93333-2222', 'juliana.costa@clinicasaojoao.com.br', NULL, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'receptionist', '{"clinical": ["appointments", "patients"], "financial": ["accounts_receivable", "cash_flow"], "management": []}', 'active');


--
-- Data for Name: accounting_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounting_entry_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: financial_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."financial_categories" ("id", "tenant_id", "name", "type", "description", "active", "created_at", "updated_at") VALUES
	('d045433d-c225-4f58-b1c6-5cf59b66f356', '00000000-0000-0000-0000-000000000001', 'Consultas Odontológicas', 'RECEITA', 'Receitas de consultas e avaliações', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('77a9d3a3-99f5-4277-8def-824e707de372', '00000000-0000-0000-0000-000000000001', 'Manutenção Equipamentos', 'DESPESA', 'Manutenção preventiva e corretiva', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('e3deb97a-5377-4986-9208-ddbcfca28571', '00000000-0000-0000-0000-000000000001', 'Aluguel e Condomínio', 'DESPESA', 'Despesas com instalações', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('72238c38-b33e-4d98-92db-39e312d4ca79', '00000000-0000-0000-0000-000000000001', 'Estética Dental', 'RECEITA', 'Clareamentos, facetas e procedimentos estéticos', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c231f196-5071-4f20-826e-9457b4dba8f1', '00000000-0000-0000-0000-000000000001', 'Ortodontia', 'RECEITA', 'Aparelhos ortodônticos e manutenções', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('82dab087-16cb-4b5c-9447-a3733eff7b6b', '00000000-0000-0000-0000-000000000001', 'Utilities', 'DESPESA', 'Energia, água, telefone e internet', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('834e3bac-2337-4c48-a21c-971fb6f75470', '00000000-0000-0000-0000-000000000001', 'Procedimentos Cirúrgicos', 'RECEITA', 'Extrações, implantes e cirurgias', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('83876fd8-9837-4da9-8084-a6cc250eda6d', '00000000-0000-0000-0000-000000000001', 'Laboratório Externo', 'DESPESA', 'Próteses e trabalhos de laboratório', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('1d7472ae-4c76-45e7-a9a3-17ffa986415d', '00000000-0000-0000-0000-000000000001', 'Medicamentos', 'DESPESA', 'Anestésicos, antibióticos e medicamentos', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('9c305ed0-5949-4add-8a42-bfe4f2af4d08', '00000000-0000-0000-0000-000000000001', 'Despesas Bancárias', 'DESPESA', 'Tarifas e juros bancários', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('593fb152-5334-45a2-b2af-f0ce5b083c13', '00000000-0000-0000-0000-000000000001', 'Periodontia', 'RECEITA', 'Tratamentos gengivais e periodontais', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('893936d7-70d7-4f28-bcaf-8eb379a18735', '00000000-0000-0000-0000-000000000001', 'Materiais Odontológicos', 'DESPESA', 'Compra de materiais de consumo', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('15598fb0-d748-4da0-80f8-d163872d7c97', '00000000-0000-0000-0000-000000000001', 'Pessoal e Encargos', 'DESPESA', 'Salários, encargos e benefícios', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a4b0c12b-0e43-46d3-bbfa-ff78fff3018d', '00000000-0000-0000-0000-000000000001', 'Marketing e Publicidade', 'DESPESA', 'Campanhas e material publicitário', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('65751f00-baf2-43ce-9b9c-e572f33f99ae', '00000000-0000-0000-0000-000000000001', 'Impostos e Taxas', 'DESPESA', 'Tributos e taxas regulamentares', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('943da4d6-e519-44c1-ae3e-2e31ff0a9f8b', '00000000-0000-0000-0000-000000000001', 'Procedimentos Restauradores', 'RECEITA', 'Restaurações, obturações e afins', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('b5e475bb-9548-4fd9-80e1-b8448bdab408', '00000000-0000-0000-0000-000000000001', 'Próteses Dentárias', 'RECEITA', 'Coroas, pontes e próteses removíveis', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3042aeb9-92ed-4a0f-b949-3fe4ade5d803', '00000000-0000-0000-0000-000000000001', 'Tratamentos Endodônticos', 'RECEITA', 'Tratamentos de canal e retratamentos', true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00');


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounts_payable; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."customers" ("id", "tenant_id", "chart_account_id", "name", "document", "document_type", "email", "phone", "address", "credit_limit", "active", "created_at", "updated_at") VALUES
	('369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99', '00000000-0000-0000-0000-000000000001', NULL, 'Lucas Ferreira', '12312312312', 'CPF', 'lucas.ferreira@email.com', '(11) 91111-2222', NULL, 0.00, true, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('3ffddcc9-803d-4f72-8fa8-fa43243bfa83', '00000000-0000-0000-0000-000000000001', NULL, 'Lucas Ferreira', '12312312312', 'CPF', 'lucas.ferreira@email.com', '(11) 91111-2222', NULL, 0.00, true, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00');


--
-- Data for Name: accounts_receivable; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."accounts_receivable" ("id", "tenant_id", "customer_id", "cost_center_id", "financial_category_id", "document_number", "description", "total_amount", "received_amount", "remaining_amount", "installments_count", "issue_date", "due_date", "status", "observations", "tags", "created_at", "updated_at") VALUES
	('288ae6c7-303c-424c-a363-012f3b6bc34b', '00000000-0000-0000-0000-000000000001', '369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99', 'dd3e80b3-d0a5-472b-9fda-b19b50e282ed', 'c231f196-5071-4f20-826e-9457b4dba8f1', 'REC-001-2025', 'Tratamento ortodôntico - Lucas Ferreira', 5472.00, 500.00, 4972.00, 24, '2025-08-31', '2025-09-30', 'PARCIAL', NULL, NULL, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('1088eca6-077e-4ed6-86be-a72a79f5637d', '00000000-0000-0000-0000-000000000001', '3ffddcc9-803d-4f72-8fa8-fa43243bfa83', 'bf888a75-66f9-4e53-b649-446a814faaf4', 'e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc', 'REC-001-2025', 'Tratamento ortodôntico - Lucas Ferreira', 5472.00, 500.00, 4972.00, 24, '2025-09-02', '2025-10-02', 'PARCIAL', NULL, NULL, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00');


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."patients" ("id", "tenant_id", "first_name", "last_name", "cpf", "rg", "rg_issuer", "rg_state", "birth_date", "gender", "marital_status", "profession", "nationality", "phone", "email", "address", "emergency_contact", "medical_history", "insurance", "responsible_id", "status", "created_at", "updated_at") VALUES
	('b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9', '00000000-0000-0000-0000-000000000001', 'Paciente 12A', 'Odontologia', '00000000012', NULL, NULL, NULL, '1985-01-13', 'M', NULL, NULL, 'Brasileira', '(11) 90012-1012', 'paciente12a.odontologia@tenantdemo.local', '{"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}', '{"name": "Contato 12A", "phone": "(11) 98012-0000"}', NULL, '{"plan": "Unimed", "number": "121212"}', NULL, 'active', '2025-09-05 17:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16', '00000000-0000-0000-0000-000000000001', 'Paciente 9A', 'Odontologia', '00000000009', NULL, NULL, NULL, '1985-01-10', 'F', NULL, NULL, 'Brasileira', '(11) 90009-1009', 'paciente9a.odontologia@tenantdemo.local', '{"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}', '{"name": "Contato 9A", "phone": "(11) 98009-0000"}', NULL, '{"plan": "Unimed", "number": "999"}', NULL, 'active', '2025-09-05 20:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('dfef517e-d626-4d8a-ad50-44befc953329', '00000000-0000-0000-0000-000000000001', 'Paciente 16A', 'Odontologia', '00000000016', NULL, NULL, NULL, '1985-01-17', 'M', NULL, NULL, 'Brasileira', '(11) 90016-1016', 'paciente16a.odontologia@tenantdemo.local', '{"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}', '{"name": "Contato 16A", "phone": "(11) 98016-0000"}', NULL, '{"plan": "Unimed", "number": "161616"}', NULL, 'active', '2025-09-05 13:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('156bf629-b988-4ece-b3a2-3823a0746505', '00000000-0000-0000-0000-000000000001', 'Paciente 17A', 'Odontologia', '00000000017', NULL, NULL, NULL, '1985-01-18', 'F', NULL, NULL, 'Brasileira', '(11) 90017-1017', 'paciente17a.odontologia@tenantdemo.local', '{"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}', '{"name": "Contato 17A", "phone": "(11) 98017-0000"}', NULL, '{"plan": "Unimed", "number": "171717"}', NULL, 'active', '2025-09-05 12:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('63d3af3d-1053-405e-9635-7b52b37c4f70', '00000000-0000-0000-0000-000000000001', 'Paciente 7A', 'Odontologia', '00000000007', NULL, NULL, NULL, '1985-01-08', 'F', NULL, NULL, 'Brasileira', '(11) 90007-1007', 'paciente7a.odontologia@tenantdemo.local', '{"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}', '{"name": "Contato 7A", "phone": "(11) 98007-0000"}', NULL, '{"plan": "Unimed", "number": "777"}', NULL, 'active', '2025-09-05 22:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('5a23c8b3-350f-429b-bfe5-b9f123d5a439', '00000000-0000-0000-0000-000000000001', 'Paciente 4A', 'Odontologia', '00000000004', NULL, NULL, NULL, '1985-01-05', 'M', NULL, NULL, 'Brasileira', '(11) 90004-1004', 'paciente4a.odontologia@tenantdemo.local', '{"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}', '{"name": "Contato 4A", "phone": "(11) 98004-0000"}', NULL, '{"plan": "Unimed", "number": "444"}', NULL, 'active', '2025-09-06 01:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('4ada7976-2da9-442e-ba86-205ea8a23fc8', '00000000-0000-0000-0000-000000000001', 'Paciente 13A', 'Odontologia', '00000000013', NULL, NULL, NULL, '1985-01-14', 'F', NULL, NULL, 'Brasileira', '(11) 90013-1013', 'paciente13a.odontologia@tenantdemo.local', '{"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}', '{"name": "Contato 13A", "phone": "(11) 98013-0000"}', NULL, '{"plan": "Unimed", "number": "131313"}', NULL, 'active', '2025-09-05 16:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('91f44d56-a824-4761-b49b-2dfe40320c20', '00000000-0000-0000-0000-000000000001', 'Paciente 11A', 'Odontologia', '00000000011', NULL, NULL, NULL, '1985-01-12', 'F', NULL, NULL, 'Brasileira', '(11) 90011-1011', 'paciente11a.odontologia@tenantdemo.local', '{"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}', '{"name": "Contato 11A", "phone": "(11) 98011-0000"}', NULL, '{"plan": "Unimed", "number": "111111"}', NULL, 'active', '2025-09-05 18:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('5d737e34-0ce0-473f-bdb6-3bd1c263a4df', '00000000-0000-0000-0000-000000000001', 'Paciente 21A', 'Odontologia', '00000000021', NULL, NULL, NULL, '1985-01-22', 'F', NULL, NULL, 'Brasileira', '(11) 90021-1021', 'paciente21a.odontologia@tenantdemo.local', '{"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}', '{"name": "Contato 21A", "phone": "(11) 98021-0000"}', NULL, '{"plan": "Unimed", "number": "212121"}', NULL, 'active', '2025-09-05 08:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('83c6b4f1-5f8a-4126-8bc7-2f4e26970143', '00000000-0000-0000-0000-000000000001', 'Paciente 18A', 'Odontologia', '00000000018', NULL, NULL, NULL, '1985-01-19', 'M', NULL, NULL, 'Brasileira', '(11) 90018-1018', 'paciente18a.odontologia@tenantdemo.local', '{"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}', '{"name": "Contato 18A", "phone": "(11) 98018-0000"}', NULL, '{"plan": "Unimed", "number": "181818"}', NULL, 'active', '2025-09-05 11:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('ddc06e12-6fae-4384-880d-cf8e7088b86b', '00000000-0000-0000-0000-000000000001', 'Paciente 14A', 'Odontologia', '00000000014', NULL, NULL, NULL, '1985-01-15', 'M', NULL, NULL, 'Brasileira', '(11) 90014-1014', 'paciente14a.odontologia@tenantdemo.local', '{"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}', '{"name": "Contato 14A", "phone": "(11) 98014-0000"}', NULL, '{"plan": "Unimed", "number": "141414"}', NULL, 'active', '2025-09-05 15:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('06a674f7-6e8f-4859-8d81-bc95fc0a28e9', '00000000-0000-0000-0000-000000000001', 'Paciente 19A', 'Odontologia', '00000000019', NULL, NULL, NULL, '1985-01-20', 'F', NULL, NULL, 'Brasileira', '(11) 90019-1019', 'paciente19a.odontologia@tenantdemo.local', '{"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}', '{"name": "Contato 19A", "phone": "(11) 98019-0000"}', NULL, '{"plan": "Unimed", "number": "191919"}', NULL, 'active', '2025-09-05 10:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('4a2c1116-196b-4d36-87dd-b4beb8e50809', '00000000-0000-0000-0000-000000000001', 'Paciente 20A', 'Odontologia', '00000000020', NULL, NULL, NULL, '1985-01-21', 'M', NULL, NULL, 'Brasileira', '(11) 90020-1020', 'paciente20a.odontologia@tenantdemo.local', '{"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}', '{"name": "Contato 20A", "phone": "(11) 98020-0000"}', NULL, '{"plan": "Unimed", "number": "202020"}', NULL, 'active', '2025-09-05 09:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8', '00000000-0000-0000-0000-000000000001', 'Paciente 5A', 'Odontologia', '00000000005', NULL, NULL, NULL, '1985-01-06', 'F', NULL, NULL, 'Brasileira', '(11) 90005-1005', 'paciente5a.odontologia@tenantdemo.local', '{"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}', '{"name": "Contato 5A", "phone": "(11) 98005-0000"}', NULL, '{"plan": "Unimed", "number": "555"}', NULL, 'active', '2025-09-06 00:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d', '00000000-0000-0000-0000-000000000001', 'Paciente 6A', 'Odontologia', '00000000006', NULL, NULL, NULL, '1985-01-07', 'M', NULL, NULL, 'Brasileira', '(11) 90006-1006', 'paciente6a.odontologia@tenantdemo.local', '{"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}', '{"name": "Contato 6A", "phone": "(11) 98006-0000"}', NULL, '{"plan": "Unimed", "number": "666"}', NULL, 'active', '2025-09-05 23:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('25aeb25d-a3de-4945-ad4d-26b4257c880e', '00000000-0000-0000-0000-000000000001', 'Paciente 10A', 'Odontologia', '00000000010', NULL, NULL, NULL, '1985-01-11', 'M', NULL, NULL, 'Brasileira', '(11) 90010-1010', 'paciente10a.odontologia@tenantdemo.local', '{"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}', '{"name": "Contato 10A", "phone": "(11) 98010-0000"}', NULL, '{"plan": "Unimed", "number": "101010"}', NULL, 'active', '2025-09-05 19:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('6eee2891-e921-44f4-a319-4e831d33fbee', '00000000-0000-0000-0000-000000000001', 'Paciente 15A', 'Odontologia', '00000000015', NULL, NULL, NULL, '1985-01-16', 'F', NULL, NULL, 'Brasileira', '(11) 90015-1015', 'paciente15a.odontologia@tenantdemo.local', '{"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}', '{"name": "Contato 15A", "phone": "(11) 98015-0000"}', NULL, '{"plan": "Unimed", "number": "151515"}', NULL, 'active', '2025-09-05 14:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('1170b656-7992-4e7a-a7a1-7fadd253f7b5', '00000000-0000-0000-0000-000000000001', 'Paciente 8A', 'Odontologia', '00000000008', NULL, NULL, NULL, '1985-01-09', 'M', NULL, NULL, 'Brasileira', '(11) 90008-1008', 'paciente8a.odontologia@tenantdemo.local', '{"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}', '{"name": "Contato 8A", "phone": "(11) 98008-0000"}', NULL, '{"plan": "Unimed", "number": "888"}', NULL, 'active', '2025-09-05 21:41:06.083535+00', '2025-09-06 05:41:06.083535+00'),
	('3612445a-1522-4a07-83bb-735071bd9763', '00000000-0000-0000-0000-000000000001', 'Maria', 'Santos', '00000000001', '12.345.678-9', NULL, NULL, '1985-03-15', 'F', NULL, NULL, 'Brasileira', '(11) 91234-5678', 'maria.santos@email.com', '{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}', '{"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}', '{"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}', NULL, NULL, 'active', '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5', '00000000-0000-0000-0000-000000000001', 'Pedro', 'Oliveira', '00000000002', '23.456.789-0', NULL, NULL, '1990-07-22', 'M', NULL, NULL, 'Brasileira', '(11) 92345-6789', 'pedro.oliveira@email.com', '{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}', '{"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}', '{"allergies": [], "conditions": [], "medications": []}', NULL, NULL, 'active', '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('966031fe-b023-4384-9f12-20907b953794', '00000000-0000-0000-0000-000000000001', 'Ana', 'Costa', '00000000003', '34.567.890-1', NULL, NULL, '1978-11-08', 'F', NULL, NULL, 'Brasileira', '(11) 93456-7890', 'ana.costa@email.com', '{"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}', '{"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}', '{"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}', NULL, NULL, 'active', '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', '00000000-0000-0000-0000-000000000001', 'Lucas', 'Ferreira', '12312312312', '12.345.678-1', NULL, NULL, '2005-08-15', 'M', NULL, NULL, 'Brasileira', '(11) 91111-2222', 'lucas.ferreira@email.com', '{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}', '{"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}', '{"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('0aece068-3385-4e3f-ad31-370779d9614f', '00000000-0000-0000-0000-000000000001', 'Sandra', 'Almeida', '23423423423', '23.456.789-2', NULL, NULL, '1978-03-22', 'F', NULL, NULL, 'Brasileira', '(11) 93333-4444', 'sandra.almeida@email.com', '{"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}', '{"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}', '{"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('86379d01-c884-4ec9-aeff-46df2229aa09', '00000000-0000-0000-0000-000000000001', 'Sofia', 'Ribeiro', '34534534534', '34.567.890-3', NULL, NULL, '2015-12-10', 'F', NULL, NULL, 'Brasileira', '(11) 95555-6666', 'sofia.ribeiro@email.com', '{"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}', '{"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}', '{"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('9164de27-0f3a-45d3-9486-7cd205acb0a4', '00000000-0000-0000-0000-000000000001', 'José', 'Oliveira', '45645645645', '45.678.901-4', NULL, NULL, '1945-05-18', 'M', NULL, NULL, 'Brasileira', '(11) 97777-8888', 'jose.oliveira@email.com', '{"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}', '{"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}', '{"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('b965cda3-4a9f-4b3d-bdc4-84e40e6b244b', '00000000-0000-0000-0000-000000000001', 'Camila', 'Martins', '56756756756', '56.789.012-5', NULL, NULL, '1992-09-30', 'F', NULL, NULL, 'Brasileira', '(11) 99999-0000', 'camila.martins@email.com', '{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}', '{"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}', '{"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('53121223-bdf3-46c4-8993-db32fa9b017e', '00000000-0000-0000-0000-000000000001', 'Ricardo', 'Lima', '67867867867', '67.890.123-6', NULL, NULL, '1985-11-12', 'M', NULL, NULL, 'Brasileira', '(11) 91111-0000', 'ricardo.lima@email.com', '{"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}', '{"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}', '{"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('65cce4b0-29d6-4e4e-a4f8-343c6d264f6a', '00000000-0000-0000-0000-000000000001', 'Fernando', 'Santos', '78978978978', '78.901.234-7', NULL, NULL, '1988-07-25', 'M', NULL, NULL, 'Brasileira', '(11) 93333-0000', 'fernando.santos@email.com', '{"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}', '{"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}', '{"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('f718e9e4-ac41-4631-a53a-ebe68f13775c', '00000000-0000-0000-0000-000000000001', 'Patricia', 'Mendes', '89089089089', '89.012.345-8', NULL, NULL, '1975-01-08', 'F', NULL, NULL, 'Brasileira', '(11) 95555-0000', 'patricia.mendes@email.com', '{"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}', '{"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}', '{"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}', NULL, NULL, 'active', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('73a9b728-89d2-4e47-92cd-5df455713f8d', '11111111-1111-1111-1111-111111111111', 'Maria', 'Santos', '00000000000', NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Brasileira', '(11) 90000-0000', NULL, NULL, NULL, NULL, NULL, NULL, 'active', '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00');


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."appointments" ("id", "tenant_id", "patient_id", "dentist_id", "title", "description", "start_time", "end_time", "status", "type", "room", "price", "created_at", "updated_at") VALUES
	('9e1b8884-1aaa-4a12-b026-31fdd943b3d3', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', '44444444-4444-4444-4444-444444444444', 'Consulta Ortodôntica Inicial', 'Primeira consulta para avaliação ortodôntica', '2025-08-31 09:00:00+00', '2025-08-31 10:00:00+00', 'scheduled', 'consultation', NULL, 450.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('f95162b3-18e4-4997-865e-b52984476c58', '00000000-0000-0000-0000-000000000001', '0aece068-3385-4e3f-ad31-370779d9614f', '55555555-5555-5555-5555-555555555555', 'Avaliação para Implante', 'Consulta para planejamento de implante dentário', '2025-08-31 10:30:00+00', '2025-08-31 11:30:00+00', 'scheduled', 'consultation', NULL, 280.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('cf0d3a8c-e0fa-40bd-a138-54c8ae339da5', '00000000-0000-0000-0000-000000000001', '86379d01-c884-4ec9-aeff-46df2229aa09', '33333333-3333-3333-3333-333333333333', 'Consulta Odontopediátrica', 'Primeira consulta odontológica da criança', '2025-08-31 14:00:00+00', '2025-08-31 14:45:00+00', 'scheduled', 'pediatric', NULL, 120.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('61b6028c-189f-49be-9bb9-63f9db742a46', '00000000-0000-0000-0000-000000000001', '65cce4b0-29d6-4e4e-a4f8-343c6d264f6a', '22222222-2222-2222-2222-222222222222', 'Urgência - Dor de Dente', 'Atendimento de urgência por dor intensa', '2025-08-31 16:00:00+00', '2025-08-31 16:45:00+00', 'scheduled', 'emergency', NULL, 150.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('045fe668-0f17-462b-9b87-c27e92af6489', '00000000-0000-0000-0000-000000000001', '9164de27-0f3a-45d3-9486-7cd205acb0a4', '33333333-3333-3333-3333-333333333333', 'Consulta para Prótese', 'Avaliação para confecção de prótese total', '2025-09-01 08:00:00+00', '2025-09-01 09:00:00+00', 'scheduled', 'consultation', NULL, 120.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546', '00000000-0000-0000-0000-000000000001', 'b965cda3-4a9f-4b3d-bdc4-84e40e6b244b', '22222222-2222-2222-2222-222222222222', 'Clareamento Dental', 'Sessão de clareamento em consultório', '2025-09-01 10:00:00+00', '2025-09-01 11:30:00+00', 'scheduled', 'aesthetic', NULL, 650.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('c21d5ceb-460c-44d5-9217-4aa6019f5597', '00000000-0000-0000-0000-000000000001', '53121223-bdf3-46c4-8993-db32fa9b017e', '66666666-6666-6666-6666-666666666666', 'Raspagem Periodontal', 'Tratamento periodontal - primeira sessão', '2025-09-01 15:00:00+00', '2025-09-01 16:00:00+00', 'scheduled', 'treatment', NULL, 200.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('946ea68b-61f7-4149-a0c4-66714d364a18', '00000000-0000-0000-0000-000000000001', 'f718e9e4-ac41-4631-a53a-ebe68f13775c', '44444444-4444-4444-4444-444444444444', 'Manutenção Ortodôntica', 'Consulta mensal de manutenção', '2025-09-01 16:30:00+00', '2025-09-01 17:00:00+00', 'scheduled', 'maintenance', NULL, 220.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('2b918448-80da-46eb-b3e9-23fcfb1bba81', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', '44444444-4444-4444-4444-444444444444', 'Instalação de Aparelho', 'Instalação do aparelho ortodôntico fixo', '2025-09-07 09:00:00+00', '2025-09-07 11:00:00+00', 'scheduled', 'treatment', NULL, 1800.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('405d524d-d18a-4af2-8d01-1a52f9c6cc26', '00000000-0000-0000-0000-000000000001', '0aece068-3385-4e3f-ad31-370779d9614f', '55555555-5555-5555-5555-555555555555', 'Cirurgia de Implante', 'Cirurgia para instalação de implante', '2025-09-07 14:00:00+00', '2025-09-07 15:30:00+00', 'scheduled', 'surgery', NULL, 2500.00, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('6133e19d-4881-4bb2-ae00-6216e7165120', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', '44444444-4444-4444-4444-444444444444', 'Consulta Ortodôntica Inicial', 'Primeira consulta para avaliação ortodôntica', '2025-09-02 09:00:00+00', '2025-09-02 10:00:00+00', 'scheduled', 'consultation', NULL, 450.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('f264d78c-373e-4cf2-8219-dfc82ac9a106', '00000000-0000-0000-0000-000000000001', '916e8cca-b562-4bee-9dc1-3ec87908a584', '55555555-5555-5555-5555-555555555555', 'Avaliação para Implante', 'Consulta para planejamento de implante dentário', '2025-09-02 10:30:00+00', '2025-09-02 11:30:00+00', 'scheduled', 'consultation', NULL, 280.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('3b318695-a239-4b4d-8db7-eac5e1e839a0', '00000000-0000-0000-0000-000000000001', 'b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302', '33333333-3333-3333-3333-333333333333', 'Consulta Odontopediátrica', 'Primeira consulta odontológica da criança', '2025-09-02 14:00:00+00', '2025-09-02 14:45:00+00', 'scheduled', 'pediatric', NULL, 120.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('129c53ba-e4a9-4cf2-bd90-ba939e794a0c', '00000000-0000-0000-0000-000000000001', 'bf14ab46-bebb-4bf4-a667-313c01fd2481', '22222222-2222-2222-2222-222222222222', 'Urgência - Dor de Dente', 'Atendimento de urgência por dor intensa', '2025-09-02 16:00:00+00', '2025-09-02 16:45:00+00', 'scheduled', 'emergency', NULL, 150.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('598d7f83-4d9f-4f07-8bc3-1e1f494b9575', '00000000-0000-0000-0000-000000000001', 'af519203-ccdb-471e-9f1c-3ca437e7ddf4', '33333333-3333-3333-3333-333333333333', 'Consulta para Prótese', 'Avaliação para confecção de prótese total', '2025-09-03 08:00:00+00', '2025-09-03 09:00:00+00', 'scheduled', 'consultation', NULL, 120.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('40cb2438-15bd-41a9-af07-b4798efe598a', '00000000-0000-0000-0000-000000000001', 'd84382dc-3c1c-45e7-8507-c38cd0ac6563', '22222222-2222-2222-2222-222222222222', 'Clareamento Dental', 'Sessão de clareamento em consultório', '2025-09-03 10:00:00+00', '2025-09-03 11:30:00+00', 'scheduled', 'aesthetic', NULL, 650.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('5b76f6ca-8465-49f0-bfd5-75963d75fbde', '00000000-0000-0000-0000-000000000001', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', '66666666-6666-6666-6666-666666666666', 'Raspagem Periodontal', 'Tratamento periodontal - primeira sessão', '2025-09-03 15:00:00+00', '2025-09-03 16:00:00+00', 'scheduled', 'treatment', NULL, 200.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('72d85c64-65bc-4d46-886d-67d05cb57482', '00000000-0000-0000-0000-000000000001', '28463302-c252-4683-8089-2d13cf0882d1', '44444444-4444-4444-4444-444444444444', 'Manutenção Ortodôntica', 'Consulta mensal de manutenção', '2025-09-03 16:30:00+00', '2025-09-03 17:00:00+00', 'scheduled', 'maintenance', NULL, 220.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('dd8a3664-9b77-4273-b9ff-1ed78eab70f4', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', '44444444-4444-4444-4444-444444444444', 'Instalação de Aparelho', 'Instalação do aparelho ortodôntico fixo', '2025-09-09 09:00:00+00', '2025-09-09 11:00:00+00', 'scheduled', 'treatment', NULL, 1800.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('0ad8da16-ce51-4b83-9373-b492efe75b7f', '00000000-0000-0000-0000-000000000001', '916e8cca-b562-4bee-9dc1-3ec87908a584', '55555555-5555-5555-5555-555555555555', 'Cirurgia de Implante', 'Cirurgia para instalação de implante', '2025-09-09 14:00:00+00', '2025-09-09 15:30:00+00', 'scheduled', 'surgery', NULL, 2500.00, '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00');


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."audit_logs" ("id", "tenant_id", "user_id", "action", "table_name", "record_id", "old_values", "new_values", "ip_address", "created_at") VALUES
	('c29fdd60-5bfb-453a-a6ae-4adda3ba45e2', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9', NULL, '{"id": "b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9", "rg": null, "cpf": "00000000012", "email": "paciente12a.odontologia@tenantdemo.local", "phone": "(11) 90012-1012", "gender": "M", "status": "active", "address": {"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "121212"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-13", "created_at": "2025-09-05T17:41:06.083535+00:00", "first_name": "Paciente 12A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 12A", "phone": "(11) 98012-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('8de7979b-a0d6-4c10-88db-812ed23cda3a', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16', NULL, '{"id": "a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16", "rg": null, "cpf": "00000000009", "email": "paciente9a.odontologia@tenantdemo.local", "phone": "(11) 90009-1009", "gender": "F", "status": "active", "address": {"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "999"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-10", "created_at": "2025-09-05T20:41:06.083535+00:00", "first_name": "Paciente 9A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 9A", "phone": "(11) 98009-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('50aa8ed2-a9af-46fd-9ed2-beefd53b4bf5', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'dfef517e-d626-4d8a-ad50-44befc953329', NULL, '{"id": "dfef517e-d626-4d8a-ad50-44befc953329", "rg": null, "cpf": "00000000016", "email": "paciente16a.odontologia@tenantdemo.local", "phone": "(11) 90016-1016", "gender": "M", "status": "active", "address": {"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "161616"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-17", "created_at": "2025-09-05T13:41:06.083535+00:00", "first_name": "Paciente 16A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 16A", "phone": "(11) 98016-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('6113c7fc-debe-41a0-a1f0-0f30561c0dd3', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '156bf629-b988-4ece-b3a2-3823a0746505', NULL, '{"id": "156bf629-b988-4ece-b3a2-3823a0746505", "rg": null, "cpf": "00000000017", "email": "paciente17a.odontologia@tenantdemo.local", "phone": "(11) 90017-1017", "gender": "F", "status": "active", "address": {"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "171717"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-18", "created_at": "2025-09-05T12:41:06.083535+00:00", "first_name": "Paciente 17A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 17A", "phone": "(11) 98017-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('9e266d26-cda5-49fc-89a8-98c3ffe533b3', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '63d3af3d-1053-405e-9635-7b52b37c4f70', NULL, '{"id": "63d3af3d-1053-405e-9635-7b52b37c4f70", "rg": null, "cpf": "00000000007", "email": "paciente7a.odontologia@tenantdemo.local", "phone": "(11) 90007-1007", "gender": "F", "status": "active", "address": {"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "777"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-08", "created_at": "2025-09-05T22:41:06.083535+00:00", "first_name": "Paciente 7A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 7A", "phone": "(11) 98007-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('0e268776-8f14-4bfd-bfcf-767980fe6248', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '5a23c8b3-350f-429b-bfe5-b9f123d5a439', NULL, '{"id": "5a23c8b3-350f-429b-bfe5-b9f123d5a439", "rg": null, "cpf": "00000000004", "email": "paciente4a.odontologia@tenantdemo.local", "phone": "(11) 90004-1004", "gender": "M", "status": "active", "address": {"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "444"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-05", "created_at": "2025-09-06T01:41:06.083535+00:00", "first_name": "Paciente 4A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 4A", "phone": "(11) 98004-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('4524066e-89a8-483f-b67e-09d729c4080e', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '4ada7976-2da9-442e-ba86-205ea8a23fc8', NULL, '{"id": "4ada7976-2da9-442e-ba86-205ea8a23fc8", "rg": null, "cpf": "00000000013", "email": "paciente13a.odontologia@tenantdemo.local", "phone": "(11) 90013-1013", "gender": "F", "status": "active", "address": {"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "131313"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-14", "created_at": "2025-09-05T16:41:06.083535+00:00", "first_name": "Paciente 13A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 13A", "phone": "(11) 98013-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('98c2daf8-fe6c-41c5-bd6e-494b69cdf9c9', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '91f44d56-a824-4761-b49b-2dfe40320c20', NULL, '{"id": "91f44d56-a824-4761-b49b-2dfe40320c20", "rg": null, "cpf": "00000000011", "email": "paciente11a.odontologia@tenantdemo.local", "phone": "(11) 90011-1011", "gender": "F", "status": "active", "address": {"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "111111"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-12", "created_at": "2025-09-05T18:41:06.083535+00:00", "first_name": "Paciente 11A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 11A", "phone": "(11) 98011-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('33edac77-ea0f-4d2a-98c3-3ee8dc096589', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '5d737e34-0ce0-473f-bdb6-3bd1c263a4df', NULL, '{"id": "5d737e34-0ce0-473f-bdb6-3bd1c263a4df", "rg": null, "cpf": "00000000021", "email": "paciente21a.odontologia@tenantdemo.local", "phone": "(11) 90021-1021", "gender": "F", "status": "active", "address": {"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "212121"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-22", "created_at": "2025-09-05T08:41:06.083535+00:00", "first_name": "Paciente 21A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 21A", "phone": "(11) 98021-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('f7516661-7a0d-42b6-9e9e-d4dbbdcbd484', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '83c6b4f1-5f8a-4126-8bc7-2f4e26970143', NULL, '{"id": "83c6b4f1-5f8a-4126-8bc7-2f4e26970143", "rg": null, "cpf": "00000000018", "email": "paciente18a.odontologia@tenantdemo.local", "phone": "(11) 90018-1018", "gender": "M", "status": "active", "address": {"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "181818"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-19", "created_at": "2025-09-05T11:41:06.083535+00:00", "first_name": "Paciente 18A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 18A", "phone": "(11) 98018-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('9a824f19-a1c4-46b9-bd58-422626ec6221', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'ddc06e12-6fae-4384-880d-cf8e7088b86b', NULL, '{"id": "ddc06e12-6fae-4384-880d-cf8e7088b86b", "rg": null, "cpf": "00000000014", "email": "paciente14a.odontologia@tenantdemo.local", "phone": "(11) 90014-1014", "gender": "M", "status": "active", "address": {"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "141414"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-15", "created_at": "2025-09-05T15:41:06.083535+00:00", "first_name": "Paciente 14A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 14A", "phone": "(11) 98014-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('8408c86b-3005-494d-bf84-09118eccc746', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '06a674f7-6e8f-4859-8d81-bc95fc0a28e9', NULL, '{"id": "06a674f7-6e8f-4859-8d81-bc95fc0a28e9", "rg": null, "cpf": "00000000019", "email": "paciente19a.odontologia@tenantdemo.local", "phone": "(11) 90019-1019", "gender": "F", "status": "active", "address": {"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "191919"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-20", "created_at": "2025-09-05T10:41:06.083535+00:00", "first_name": "Paciente 19A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 19A", "phone": "(11) 98019-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('2d2f9462-31cc-4eed-b27f-730f0fa3081b', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '4a2c1116-196b-4d36-87dd-b4beb8e50809', NULL, '{"id": "4a2c1116-196b-4d36-87dd-b4beb8e50809", "rg": null, "cpf": "00000000020", "email": "paciente20a.odontologia@tenantdemo.local", "phone": "(11) 90020-1020", "gender": "M", "status": "active", "address": {"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "202020"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-21", "created_at": "2025-09-05T09:41:06.083535+00:00", "first_name": "Paciente 20A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 20A", "phone": "(11) 98020-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('f79ec495-e7a1-4fe0-9fd2-33e98696ca29', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8', NULL, '{"id": "c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8", "rg": null, "cpf": "00000000005", "email": "paciente5a.odontologia@tenantdemo.local", "phone": "(11) 90005-1005", "gender": "F", "status": "active", "address": {"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "555"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-06", "created_at": "2025-09-06T00:41:06.083535+00:00", "first_name": "Paciente 5A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 5A", "phone": "(11) 98005-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('6cd06d99-b325-40b2-833f-be5ed210bbff', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d', NULL, '{"id": "f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d", "rg": null, "cpf": "00000000006", "email": "paciente6a.odontologia@tenantdemo.local", "phone": "(11) 90006-1006", "gender": "M", "status": "active", "address": {"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "666"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-07", "created_at": "2025-09-05T23:41:06.083535+00:00", "first_name": "Paciente 6A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 6A", "phone": "(11) 98006-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('0db77ad5-65cc-4a5c-a95c-d218b2049d22', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '25aeb25d-a3de-4945-ad4d-26b4257c880e', NULL, '{"id": "25aeb25d-a3de-4945-ad4d-26b4257c880e", "rg": null, "cpf": "00000000010", "email": "paciente10a.odontologia@tenantdemo.local", "phone": "(11) 90010-1010", "gender": "M", "status": "active", "address": {"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "101010"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-11", "created_at": "2025-09-05T19:41:06.083535+00:00", "first_name": "Paciente 10A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 10A", "phone": "(11) 98010-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('8a56029f-1b10-402f-aa0f-7519495a9df1', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '6eee2891-e921-44f4-a319-4e831d33fbee', NULL, '{"id": "6eee2891-e921-44f4-a319-4e831d33fbee", "rg": null, "cpf": "00000000015", "email": "paciente15a.odontologia@tenantdemo.local", "phone": "(11) 90015-1015", "gender": "F", "status": "active", "address": {"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "151515"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-16", "created_at": "2025-09-05T14:41:06.083535+00:00", "first_name": "Paciente 15A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 15A", "phone": "(11) 98015-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('6fcf2187-4d91-45e2-bdb9-5a314cd211de', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '1170b656-7992-4e7a-a7a1-7fadd253f7b5', NULL, '{"id": "1170b656-7992-4e7a-a7a1-7fadd253f7b5", "rg": null, "cpf": "00000000008", "email": "paciente8a.odontologia@tenantdemo.local", "phone": "(11) 90008-1008", "gender": "M", "status": "active", "address": {"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "888"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-09", "created_at": "2025-09-05T21:41:06.083535+00:00", "first_name": "Paciente 8A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 8A", "phone": "(11) 98008-0000"}}', NULL, '2025-09-06 05:41:06.083535+00'),
	('ca477d4c-9c34-4504-bf76-9242e193b658', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '3612445a-1522-4a07-83bb-735071bd9763', NULL, '{"id": "3612445a-1522-4a07-83bb-735071bd9763", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}', NULL, '2025-08-31 22:23:48.919887+00'),
	('216fc2d3-6a8d-4d08-a3ee-7efac9f598e1', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5', NULL, '{"id": "bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}', NULL, '2025-08-31 22:23:48.919887+00'),
	('5ee2cd24-f067-4f8e-b2d0-3e2442f4b9f5', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '966031fe-b023-4384-9f12-20907b953794', NULL, '{"id": "966031fe-b023-4384-9f12-20907b953794", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}', NULL, '2025-08-31 22:23:48.919887+00'),
	('5a895b2e-b328-4d58-84bc-d0ae391ce935', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', NULL, '{"id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('5307e493-8ec4-4e6e-a5f7-117e2cfb0bfa', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '0aece068-3385-4e3f-ad31-370779d9614f', NULL, '{"id": "0aece068-3385-4e3f-ad31-370779d9614f", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('c2e98eb9-656e-48db-b57d-84326f6d63c5', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '86379d01-c884-4ec9-aeff-46df2229aa09', NULL, '{"id": "86379d01-c884-4ec9-aeff-46df2229aa09", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('a98ae4e6-3246-4725-882f-fa985299b429', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '9164de27-0f3a-45d3-9486-7cd205acb0a4', NULL, '{"id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "José", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('70d1037f-9df2-4a5f-8ba5-f8479522ef71', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546', NULL, '{"id": "bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-01T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "start_time": "2025-09-01T10:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Sessão de clareamento em consultório"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('e25ff237-0d98-47f1-a6ee-358dac79d2b2', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'b965cda3-4a9f-4b3d-bdc4-84e40e6b244b', NULL, '{"id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('b4283854-5ec9-4967-8391-135242d903a5', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '53121223-bdf3-46c4-8993-db32fa9b017e', NULL, '{"id": "53121223-bdf3-46c4-8993-db32fa9b017e", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('43f77e00-9dfb-400e-8319-be072a71f779', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '65cce4b0-29d6-4e4e-a4f8-343c6d264f6a', NULL, '{"id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('891ef1dd-eef7-40ca-9b72-0e0f97182b9d', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'f718e9e4-ac41-4631-a53a-ebe68f13775c', NULL, '{"id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}', NULL, '2025-08-31 22:23:48.975277+00'),
	('1053096d-bc89-4d35-8bac-bcfcb3320b18', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '9e1b8884-1aaa-4a12-b026-31fdd943b3d3', NULL, '{"id": "9e1b8884-1aaa-4a12-b026-31fdd943b3d3", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-08-31T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-08-31T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta para avaliação ortodôntica"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('9c72cde8-3010-4f8e-9c30-0c25fd5c1366', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'f95162b3-18e4-4997-865e-b52984476c58', NULL, '{"id": "f95162b3-18e4-4997-865e-b52984476c58", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-08-31T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-08-31T10:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta para planejamento de implante dentário"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('b7922636-3358-4708-b880-de7eb94ff2b6', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'cf0d3a8c-e0fa-40bd-a138-54c8ae339da5', NULL, '{"id": "cf0d3a8c-e0fa-40bd-a138-54c8ae339da5", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-08-31T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "86379d01-c884-4ec9-aeff-46df2229aa09", "start_time": "2025-08-31T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta odontológica da criança"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('89525424-550e-4099-9038-599e54bc7def', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '61b6028c-189f-49be-9bb9-63f9db742a46', NULL, '{"id": "61b6028c-189f-49be-9bb9-63f9db742a46", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-08-31T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "start_time": "2025-08-31T16:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Atendimento de urgência por dor intensa"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('d0ab3c1c-51b3-459f-89ea-4542e83ddf0b', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '045fe668-0f17-462b-9b87-c27e92af6489', NULL, '{"id": "045fe668-0f17-462b-9b87-c27e92af6489", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-01T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "start_time": "2025-09-01T08:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Avaliação para confecção de prótese total"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('e69fe627-6e19-414f-8b57-98ebea9ad487', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'c21d5ceb-460c-44d5-9217-4aa6019f5597', NULL, '{"id": "c21d5ceb-460c-44d5-9217-4aa6019f5597", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-01T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "53121223-bdf3-46c4-8993-db32fa9b017e", "start_time": "2025-09-01T15:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Tratamento periodontal - primeira sessão"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('1584cadc-b3d7-4a7f-85a1-879c8e582bc0', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '946ea68b-61f7-4149-a0c4-66714d364a18', NULL, '{"id": "946ea68b-61f7-4149-a0c4-66714d364a18", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-01T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "start_time": "2025-09-01T16:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta mensal de manutenção"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('fd08e8cb-d821-4e29-b8a4-8fb1e96c6269', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '2b918448-80da-46eb-b3e9-23fcfb1bba81', NULL, '{"id": "2b918448-80da-46eb-b3e9-23fcfb1bba81", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-07T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-09-07T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Instalação do aparelho ortodôntico fixo"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('e9ec47ed-a4d1-4111-8cc5-1b7f38965eb4', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '405d524d-d18a-4af2-8d01-1a52f9c6cc26', NULL, '{"id": "405d524d-d18a-4af2-8d01-1a52f9c6cc26", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-07T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-09-07T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Cirurgia para instalação de implante"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('bf7dbcc9-81a6-4a7c-9c77-55f7ac6400bb', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'quotes', 'd43cd6cd-ba6c-46cf-9420-13a0ee74d762', NULL, '{"id": "d43cd6cd-ba6c-46cf-9420-13a0ee74d762", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "updated_at": "2025-08-31T22:23:48.975277+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-09-30", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}', NULL, '2025-08-31 22:23:48.975277+00'),
	('e5baae54-633d-48d9-becd-e131c917c261', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'accounts_receivable', '288ae6c7-303c-424c-a363-012f3b6bc34b', NULL, '{"id": "288ae6c7-303c-424c-a363-012f3b6bc34b", "tags": null, "status": "PARCIAL", "due_date": "2025-09-30", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "updated_at": "2025-08-31T22:23:48.975277+00:00", "customer_id": "369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "dd3e80b3-d0a5-472b-9fda-b19b50e282ed", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "c231f196-5071-4f20-826e-9457b4dba8f1"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('89608e7c-0141-4f7d-8cae-ebc498addfa0', '00000000-0000-0000-0000-000000000001', NULL, 'SYSTEM_SETUP', 'complete_test_data', '4a3ce408-4d33-40db-b555-9beaecff3559', NULL, '{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-08-31T22:23:48.975277+00:00"}', NULL, '2025-08-31 22:23:48.975277+00'),
	('c19280d2-9fb9-43ba-9c2f-15e13d9550bd', '00000000-0000-0000-0000-000000000001', NULL, 'MIGRATION_APPLIED', 'database', '32180121-7b92-4342-8ece-6eecc405b92a', NULL, '{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}', '127.0.0.1', '2025-08-31 22:23:49.124803+00'),
	('6194d674-0b23-471e-81f0-978795a1161e', '11111111-1111-1111-1111-111111111111', NULL, 'INSERT', 'patients', '73a9b728-89d2-4e47-92cd-5df455713f8d', NULL, '{"id": "73a9b728-89d2-4e47-92cd-5df455713f8d", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-08-31T22:23:49.541575+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:49.541575+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}', NULL, '2025-08-31 22:23:49.541575+00'),
	('98389df9-251e-49cd-bb1d-72e0588ac92c', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '99d07d1e-04b4-4e3e-945b-07e3bd60ef7e', NULL, '{"id": "99d07d1e-04b4-4e3e-945b-07e3bd60ef7e", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}', NULL, '2025-09-02 23:02:59.768139+00'),
	('7f007556-6b42-4201-be7e-1275094a9f23', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '20644fe6-6796-4e7c-8806-9cd5052a1c99', NULL, '{"id": "20644fe6-6796-4e7c-8806-9cd5052a1c99", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}', NULL, '2025-09-02 23:02:59.768139+00'),
	('0050a3b3-f831-4e47-a6e8-79174fe72611', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '6482be88-552d-444e-a348-d6809e442fc3', NULL, '{"id": "6482be88-552d-444e-a348-d6809e442fc3", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}', NULL, '2025-09-02 23:02:59.768139+00'),
	('40bcfb15-d4fb-4c94-98b3-4e1b4430202c', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'be001506-1373-4692-916a-cb59ed471609', NULL, '{"id": "be001506-1373-4692-916a-cb59ed471609", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('479c8d5d-36de-4d0c-b607-26f042d4e3d1', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '916e8cca-b562-4bee-9dc1-3ec87908a584', NULL, '{"id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('d61ff2da-f613-4f8e-ab1f-4cabfd4050dc', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302', NULL, '{"id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('047dac01-23dc-4d0a-ae54-7d3f13ecdc6b', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '129c53ba-e4a9-4cf2-bd90-ba939e794a0c', NULL, '{"id": "129c53ba-e4a9-4cf2-bd90-ba939e794a0c", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-09-02T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "start_time": "2025-09-02T16:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Atendimento de urgência por dor intensa"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('a2f269f4-abe4-48c4-9056-46dfa3ea385f', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'af519203-ccdb-471e-9f1c-3ca437e7ddf4', NULL, '{"id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "José", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('52faaaad-097e-4b3f-8217-55af2eb60798', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '40cb2438-15bd-41a9-af07-b4798efe598a', NULL, '{"id": "40cb2438-15bd-41a9-af07-b4798efe598a", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-03T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "start_time": "2025-09-03T10:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Sessão de clareamento em consultório"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('7120a7b1-efa5-4ae4-8770-d991011e1952', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'd84382dc-3c1c-45e7-8507-c38cd0ac6563', NULL, '{"id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('33ffa999-1564-4c1f-ba05-73325613fb65', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', NULL, '{"id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('0103e83c-7023-4c20-9ca2-76e773030e1e', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', 'bf14ab46-bebb-4bf4-a667-313c01fd2481', NULL, '{"id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('664bdbd3-4e81-4f96-a6ba-23f92844465b', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '28463302-c252-4683-8089-2d13cf0882d1', NULL, '{"id": "28463302-c252-4683-8089-2d13cf0882d1", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}', NULL, '2025-09-02 23:02:59.824472+00'),
	('cfde3200-aa10-4045-aa8a-049dc58b883f', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '6133e19d-4881-4bb2-ae00-6216e7165120', NULL, '{"id": "6133e19d-4881-4bb2-ae00-6216e7165120", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-09-02T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-02T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta para avaliação ortodôntica"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('7bbe50f9-f041-439c-8590-2e38561df4ce', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'f264d78c-373e-4cf2-8219-dfc82ac9a106', NULL, '{"id": "f264d78c-373e-4cf2-8219-dfc82ac9a106", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-09-02T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-02T10:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta para planejamento de implante dentário"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('f3652e6e-f016-4d67-ba3b-002673d8afe3', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '3b318695-a239-4b4d-8db7-eac5e1e839a0', NULL, '{"id": "3b318695-a239-4b4d-8db7-eac5e1e839a0", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-09-02T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "start_time": "2025-09-02T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta odontológica da criança"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('4f8ee1d1-8ca0-4e8f-8f54-c6c735afd6a7', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '598d7f83-4d9f-4f07-8bc3-1e1f494b9575', NULL, '{"id": "598d7f83-4d9f-4f07-8bc3-1e1f494b9575", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-03T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "start_time": "2025-09-03T08:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Avaliação para confecção de prótese total"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('3a29961e-464a-42a2-9593-a004271dedf9', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '5b76f6ca-8465-49f0-bfd5-75963d75fbde', NULL, '{"id": "5b76f6ca-8465-49f0-bfd5-75963d75fbde", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-03T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "start_time": "2025-09-03T15:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Tratamento periodontal - primeira sessão"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('61aa987d-dd57-40be-8f67-9866cce5ebee', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '72d85c64-65bc-4d46-886d-67d05cb57482', NULL, '{"id": "72d85c64-65bc-4d46-886d-67d05cb57482", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-03T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "28463302-c252-4683-8089-2d13cf0882d1", "start_time": "2025-09-03T16:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta mensal de manutenção"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('fb1b5ab1-59e0-47cc-875a-dee4c4dc8b7d', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', 'dd8a3664-9b77-4273-b9ff-1ed78eab70f4', NULL, '{"id": "dd8a3664-9b77-4273-b9ff-1ed78eab70f4", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-09T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-09T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Instalação do aparelho ortodôntico fixo"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('08af512b-d120-472c-8792-89e5ff2e9a65', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'appointments', '0ad8da16-ce51-4b83-9373-b492efe75b7f', NULL, '{"id": "0ad8da16-ce51-4b83-9373-b492efe75b7f", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-09T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-09T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Cirurgia para instalação de implante"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('798efc85-703a-4bfa-9b6f-5c107c08017d', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'quotes', '4b8252a9-01a2-495c-8b07-2d516bc376eb', NULL, '{"id": "4b8252a9-01a2-495c-8b07-2d516bc376eb", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "updated_at": "2025-09-02T23:02:59.824472+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-10-02", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}', NULL, '2025-09-02 23:02:59.824472+00'),
	('7be28b55-e43e-4f7b-a856-2fe22c96c5b8', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'accounts_receivable', '1088eca6-077e-4ed6-86be-a72a79f5637d', NULL, '{"id": "1088eca6-077e-4ed6-86be-a72a79f5637d", "tags": null, "status": "PARCIAL", "due_date": "2025-10-02", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "updated_at": "2025-09-02T23:02:59.824472+00:00", "customer_id": "3ffddcc9-803d-4f72-8fa8-fa43243bfa83", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "bf888a75-66f9-4e53-b649-446a814faaf4", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('fde7efcd-8544-497b-9830-e2cda35ffd64', '00000000-0000-0000-0000-000000000001', NULL, 'SYSTEM_SETUP', 'complete_test_data', '41ab0c83-a76c-4e39-87cc-4397794e8cc4', NULL, '{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-09-02T23:02:59.824472+00:00"}', NULL, '2025-09-02 23:02:59.824472+00'),
	('1e894abc-7dc6-4403-a6bf-d04f20143e19', '00000000-0000-0000-0000-000000000001', NULL, 'MIGRATION_APPLIED', 'database', 'd82fcb2c-0ca4-4e58-840f-2cd23ac8d67b', NULL, '{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}', '127.0.0.1', '2025-09-02 23:03:00.241275+00'),
	('09172c69-22c9-46ff-ae1d-603b526f0fde', '11111111-1111-1111-1111-111111111111', NULL, 'INSERT', 'patients', 'ca173e25-c9c4-448d-bf04-57c509822754', NULL, '{"id": "ca173e25-c9c4-448d-bf04-57c509822754", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-09-02T23:03:00.598086+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:03:00.598086+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}', NULL, '2025-09-02 23:03:00.598086+00');


--
-- Data for Name: bancos_brasil; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: bank_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."bank_accounts" ("id", "tenant_id", "chart_account_id", "name", "bank_code", "bank_name", "agency", "account_number", "account_type", "initial_balance", "current_balance", "active", "created_at", "updated_at", "auto_import", "ofx_import_enabled", "last_statement_date", "last_reconciled_date") VALUES
	('833a4e21-98e2-4313-9c3d-f6597f233e7e', '00000000-0000-0000-0000-000000000001', '532271c8-cb6e-4ed5-a326-ea30dddb9ffc', 'Banco do Brasil - Conta Corrente', '001', 'Banco do Brasil S.A.', '1234-5', '12345-6', 'CORRENTE', 50000.00, 50000.00, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00', false, true, NULL, NULL),
	('a8546f01-6107-4c97-804f-2e4f38ef6e7b', '00000000-0000-0000-0000-000000000001', '532271c8-cb6e-4ed5-a326-ea30dddb9ffc', 'Bradesco - Conta Corrente', '237', 'Banco Bradesco S.A.', '0987-6', '98765-4', 'CORRENTE', 25000.00, 25000.00, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00', false, true, NULL, NULL),
	('0974fa56-cac6-4139-9fe8-77d507cf9189', '00000000-0000-0000-0000-000000000001', '532271c8-cb6e-4ed5-a326-ea30dddb9ffc', 'Itaú - Poupança', '341', 'Itaú Unibanco S.A.', '5678-9', '56789-0', 'POUPANCA', 10000.00, 10000.00, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00', false, true, NULL, NULL),
	('f8a510d1-0de3-49b2-bafb-38ac2f1d4f24', '00000000-0000-0000-0000-000000000001', 'f631c94d-62aa-4483-9a92-33d3a4c1fc9f', 'Banco do Brasil - Conta Corrente', '001', 'Banco do Brasil S.A.', '1234-5', '12345-6', 'CORRENTE', 50000.00, 50000.00, true, '2025-09-02 23:02:59.768139+00', '2025-09-02 23:02:59.768139+00', false, true, NULL, NULL),
	('bb44e63f-f1c2-4300-9c50-306cfb532895', '00000000-0000-0000-0000-000000000001', 'f631c94d-62aa-4483-9a92-33d3a4c1fc9f', 'Bradesco - Conta Corrente', '237', 'Banco Bradesco S.A.', '0987-6', '98765-4', 'CORRENTE', 25000.00, 25000.00, true, '2025-09-02 23:02:59.768139+00', '2025-09-02 23:02:59.768139+00', false, true, NULL, NULL),
	('bf536da2-4215-494f-a7b7-ccc7a025b7fb', '00000000-0000-0000-0000-000000000001', 'f631c94d-62aa-4483-9a92-33d3a4c1fc9f', 'Itaú - Poupança', '341', 'Itaú Unibanco S.A.', '5678-9', '56789-0', 'POUPANCA', 10000.00, 10000.00, true, '2025-09-02 23:02:59.768139+00', '2025-09-02 23:02:59.768139+00', false, true, NULL, NULL);


--
-- Data for Name: bank_statement_imports; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: bank_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: bank_reconciliation_suggestions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: brazilian_banks; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: brazilian_cities_iss; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: cfop_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: clinic_fiscal_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: cnae_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: cnae_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: compliance_validations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: contracts; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."contracts" ("id", "tenant_id", "customer_id", "template_id", "contract_number", "title", "content", "total_value", "start_date", "end_date", "status", "variables_data", "created_by", "created_at", "updated_at", "contract_type", "parent_contract_id", "patient_id", "total_procedures", "completed_procedures") VALUES
	('62d081dc-cc15-4b58-8cb8-96526295e4e3', '00000000-0000-0000-0000-000000000001', NULL, 'd9e4a876-0229-4481-b07c-d9847b638ac9', 'TEMPLATE_ORTODONTIA', 'Contrato de Tratamento Ortodôntico', 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS - ORTODONTIA

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Tratamento ortodôntico completo conforme plano de tratamento apresentado.

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

PRAZO: {{treatment_duration}} meses

RESPONSABILIDADES DO PACIENTE:
- Comparecer às consultas mensais
- Seguir as orientações do ortodontista
- Manter higiene adequada do aparelho

RESPONSABILIDADES DA CLÍNICA:
- Fornecer tratamento ortodôntico de qualidade
- Realizar ajustes mensais
- Orientar sobre cuidados

GARANTIA: 12 meses após término do tratamento ativo.

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}', 0.00, '2025-08-31', '2027-08-31', 'RASCUNHO', '{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "ortodontia"}', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'MACRO', NULL, NULL, 0, 0),
	('82038edd-7698-4903-ae9b-8e3a2bdb5d65', '00000000-0000-0000-0000-000000000001', NULL, 'dd28f0c2-e989-4094-96cb-932ecbdd8614', 'TEMPLATE_IMPLANTE', 'Contrato de Implante Dentário', 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS - IMPLANTODONTIA

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Implante dentário osteointegrado com prótese conforme planejamento.

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

ETAPAS DO TRATAMENTO:
1. Cirurgia de implante
2. Período de osseointegração (3-6 meses)
3. Confecção e instalação da prótese

GARANTIAS:
- Implante: 5 anos
- Prótese: 2 anos

CONTRAINDICAÇÕES:
- Gravidez
- Doenças sistêmicas descompensadas
- Tabagismo excessivo

O paciente declara estar ciente dos riscos e benefícios do tratamento.

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}', 0.00, '2025-08-31', '2026-08-31', 'RASCUNHO', '{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "contract_date", "doctor_name", "doctor_cro"], "template_type": "implantodontia"}', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'MACRO', NULL, NULL, 0, 0),
	('0e58cd5f-e096-4c6d-bd1c-ccde51672adf', '00000000-0000-0000-0000-000000000001', NULL, 'c096f2f4-35d5-4976-81e5-04bb58d76425', 'TEMPLATE_GERAL', 'Contrato de Tratamento Odontológico Geral', 'CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
ENDEREÇO: {{patient_address}}

CONTRATADA: {{clinic_name}}
CNPJ: {{clinic_cnpj}}
CRO: {{clinic_cro}}

OBJETO: Prestação de serviços odontológicos conforme plano de tratamento.

PROCEDIMENTOS INCLUSOS:
{{procedures_list}}

VALOR TOTAL: R$ {{total_value}}
FORMA DE PAGAMENTO: {{payment_terms}}

PRAZO DE EXECUÇÃO: {{treatment_duration}}

TERMOS GERAIS:
- Todos os materiais utilizados são de primeira qualidade
- Garantia conforme tabela específica por procedimento
- Reagendamento com 24h de antecedência
- Tolerância de 15 minutos de atraso

São Paulo, {{contract_date}}

_________________________    _________________________
{{patient_name}}              {{doctor_name}}
Paciente                      CRO {{doctor_cro}}', 0.00, '2025-08-31', '2026-02-28', 'RASCUNHO', '{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "procedures_list", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "geral"}', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00', 'MACRO', NULL, NULL, 0, 0);


--
-- Data for Name: contract_addenda; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: contract_signatures; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: contract_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."contract_templates" ("id", "tenant_id", "name", "specialty", "version", "content", "variables", "legal_basis", "active", "created_at", "updated_at") VALUES
	('9335d89a-96d8-4442-8bf0-321ee57a07dc', '11111111-1111-1111-1111-111111111111', 'Contrato Odontológico Padrão', 'odontologia', '1', 'CONTRATO ODONTO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00'),
	('9de14757-2e11-4155-a015-b42ca6ea2a01', '11111111-1111-1111-1111-111111111111', 'Contrato Médico Padrão', 'medicina', '1', 'CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00'),
	('fa4709cc-e6f1-49bc-b96e-c7c660ea37e0', '11111111-1111-1111-1111-111111111111', 'Contrato Fisioterapia Padrão', 'fisioterapia', '1', 'CONTRATO FISIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00'),
	('36adf2dc-5bff-48b4-81f6-f034b411aec9', '11111111-1111-1111-1111-111111111111', 'Contrato Fonoaudiologia Padrão', 'fonoaudiologia', '1', 'CONTRATO FONO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00'),
	('de39e9de-a4a0-46f7-bcda-d845cd1f3393', '11111111-1111-1111-1111-111111111111', 'Contrato Radiologia Padrão', 'radiologia', '1', 'CONTRATO RADIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-08-31 22:23:49.541575+00', '2025-08-31 22:23:49.541575+00'),
	('858dd417-87c5-4c4e-9968-00302da9e4e4', '11111111-1111-1111-1111-111111111111', 'Contrato Odontológico Padrão', 'odontologia', '1', 'CONTRATO ODONTO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-09-02 23:03:00.598086+00', '2025-09-02 23:03:00.598086+00'),
	('b5c89b3a-7de0-4924-af6d-8cef3ab6a2e8', '11111111-1111-1111-1111-111111111111', 'Contrato Médico Padrão', 'medicina', '1', 'CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-09-02 23:03:00.598086+00', '2025-09-02 23:03:00.598086+00'),
	('ec767f2b-c9ea-49c2-ba20-6de6a494becd', '11111111-1111-1111-1111-111111111111', 'Contrato Fisioterapia Padrão', 'fisioterapia', '1', 'CONTRATO FISIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-09-02 23:03:00.598086+00', '2025-09-02 23:03:00.598086+00'),
	('26c6863c-6950-4ccf-8613-ee7ecc6daa1b', '11111111-1111-1111-1111-111111111111', 'Contrato Fonoaudiologia Padrão', 'fonoaudiologia', '1', 'CONTRATO FONO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-09-02 23:03:00.598086+00', '2025-09-02 23:03:00.598086+00'),
	('63927dde-0c51-4448-84b3-88aee48e3d00', '11111111-1111-1111-1111-111111111111', 'Contrato Radiologia Padrão', 'radiologia', '1', 'CONTRATO RADIO {{clinic_name}}/{{patient_name}}', '[]', '[]', true, '2025-09-02 23:03:00.598086+00', '2025-09-02 23:03:00.598086+00');


--
-- Data for Name: wizard_avaliacoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."wizard_avaliacoes" ("id", "tenant_id", "wizard_id", "status", "current_step", "completed_steps", "patient_selection", "complementary_data", "anamnesis_type", "anamnesis_data", "evaluation_record", "odontogram_findings", "treatment_plan", "budget_data", "sale_conversion", "contract_generation", "procedure_scheduling", "created_at", "updated_at") VALUES
	('157419c3-93f7-40f7-a5ff-7407532cc4c1', '00000000-0000-0000-0000-000000000001', 'wizard-exemplo-001', 'draft', 1, '{}', '{"patient_id": "", "patient_type": "scheduled"}', '{}', '{}', '{}', '{}', '[]', '{}', '{}', '{}', '{}', '{}', '2025-08-31 22:23:49.035389+00', '2025-08-31 22:23:49.035389+00');


--
-- Data for Name: fichas_avaliacao; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: fiscal_compliance_checks; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."fiscal_compliance_checks" ("id", "tenant_id", "cnpj", "situacao_fiscal", "regime_tributario", "natureza_juridica", "mei", "is_compliant", "compliance_issues", "api_response", "api_success", "checked_at", "valid_until", "created_at") VALUES
	('2a77e0f3-783a-4987-986e-e8f05a38541f', '00000000-0000-0000-0000-000000000001', '11111111000111', 'ATIVA', 'SIMPLES_NACIONAL', 'SOCIEDADE LIMITADA', false, true, '[]', NULL, true, '2025-08-31 22:23:49.183542+00', '2025-09-30 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00');


--
-- Data for Name: fiscal_obligations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."fiscal_obligations" ("id", "tenant_id", "obligation_type", "obligation_name", "obligation_description", "frequency", "due_day", "due_month", "active", "auto_generate", "last_generated_period", "last_generated_at", "next_due_date", "created_at", "updated_at") VALUES
	('3f336c68-ff35-4f2e-9874-54e4b835e595', '00000000-0000-0000-0000-000000000001', 'SPED_ECD', 'SPED - Escrituração Contábil Digital', 'Obrigação acessória para transmissão da escrituração contábil', 'annual', 31, 5, true, true, NULL, NULL, '2026-05-31', '2025-09-03 17:50:26.055016+00', '2025-09-03 17:50:26.055016+00'),
	('c49cb824-a577-4147-8748-83f7cd332c16', '00000000-0000-0000-0000-000000000001', 'ISS_MONTHLY', 'ISS - Imposto Sobre Serviços', 'Recolhimento mensal do ISS sobre prestação de serviços', 'monthly', 15, NULL, true, true, NULL, NULL, '2025-10-15', '2025-09-03 17:50:26.055016+00', '2025-09-03 17:50:26.055016+00'),
	('5657efd4-d154-4ce9-b65b-aa656635050d', '00000000-0000-0000-0000-000000000001', 'DEFIS_ANNUAL', 'DEFIS - Declaração de Informações Socioeconômicas e Fiscais', 'Declaração anual do Simples Nacional', 'annual', 31, NULL, true, true, NULL, NULL, '2025-10-03', '2025-09-03 17:50:26.055016+00', '2025-09-03 17:50:26.055016+00');


--
-- Data for Name: nfe_imports; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: imported_nfe; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: treatment_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."quotes" ("id", "tenant_id", "patient_id", "treatment_plan_id", "professional_id", "quote_number", "title", "description", "subtotal", "discount_percent", "discount_amount", "total_amount", "payment_method", "installments_count", "down_payment", "installment_value", "issue_date", "validity_date", "status", "approved_date", "approved_by", "rejection_reason", "terms_conditions", "internal_notes", "created_at", "updated_at") VALUES
	('d43cd6cd-ba6c-46cf-9420-13a0ee74d762', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', NULL, '44444444-4444-4444-4444-444444444444', 'ORC-001-2025', 'Orçamento - Tratamento Ortodôntico Completo', 'Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses', 6080.00, 10.00, 608.00, 5472.00, 'Cartão de crédito em 24x', 24, 500.00, 207.17, '2025-08-31', '2025-09-30', 'ENVIADO', NULL, NULL, NULL, 'Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.', NULL, '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00');


--
-- Data for Name: installments; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: integration_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: intelligent_cache; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: internal_notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: item_fiscal_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: journal_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: mei_federal_configuration; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."mei_federal_configuration" ("id", "service_name", "coverage_description", "webservice_url", "webservice_homolog_url", "max_annual_revenue", "max_monthly_revenue", "active", "last_updated_at", "created_at") VALUES
	('5ea5ae0f-6096-4761-9268-b6b3766624b9', 'MEI Federal', 'Cobertura nacional completa - 5.568 municípios', 'https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx', 'https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx', 81000.00, 6750.00, true, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00');


--
-- Data for Name: municipios_iss; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: ncm_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: nfe_products; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: nfse_autorizador_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."nfse_autorizador_configurations" ("id", "autorizador_name", "description", "municipios_count", "coverage_percentage", "webservice_url", "webservice_homolog_url", "soap_version", "xml_namespace", "requires_certificate", "active", "last_tested_at", "created_at", "updated_at") VALUES
	('00b02004-0ee9-4144-92bc-2f548224fd21', 'Ginfes', 'Sistema Ginfes - Maior cobertura ABRASF', 800, 14.40, 'http://ginfes.com.br/servico_enviar_lote_rps_envio.asmx', NULL, '1.2', 'http://www.ginfes.com.br/', true, true, NULL, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00'),
	('9668ef64-eacb-44d6-8da6-2439f1916489', 'Betha', 'Sistema Betha - Segunda maior cobertura', 400, 7.20, 'http://e-gov.betha.com.br/e-nota-contribuinte-ws/notaFiscal', NULL, '1.2', 'http://www.betha.com.br/e-nota-contribuinte-ws/', true, true, NULL, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00'),
	('9be30ec1-4f92-4f8f-953e-0c334ce790ab', 'ISS.net', 'Sistema ISS.net - Terceira maior cobertura', 300, 5.40, 'http://iss.net.br/webservices/nfse.asmx', NULL, '1.2', 'http://iss.net.br/', true, true, NULL, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00'),
	('7a2c9b7e-904b-4de7-b46a-c6161fdff286', 'WebISS', 'Sistema WebISS - Quarta maior cobertura', 200, 3.60, 'http://webiss.com.br/ws/nfse.asmx', NULL, '1.2', 'http://webiss.com.br/', true, true, NULL, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00');


--
-- Data for Name: nfse_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."nfse_configurations" ("id", "tenant_id", "cnpj", "inscricao_municipal", "regime_tributario", "optante_simples", "nfse_service_url", "municipio_codigo", "municipio_nome", "uf", "use_mei_federal", "use_abrasf_municipal", "auto_select_engine", "active", "created_at", "updated_at") VALUES
	('60c87edd-207b-4e97-b84e-0887026be1ab', '00000000-0000-0000-0000-000000000001', '11111111000111', '12345678', 'simples_nacional', true, 'http://localhost:8001', '3550308', 'São Paulo', 'SP', true, true, true, true, '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00');


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."services" ("id", "tenant_id", "tuss_code", "cbhpm_code", "sus_code", "name", "description", "category", "subcategory", "specialty_category", "complexity_level", "duration_minutes", "reference_price", "clinic_price", "requires_authorization", "age_restriction", "gender_restriction", "frequency_limit", "is_official", "active", "created_at", "updated_at") VALUES
	('be9b454c-bb7b-4f85-8f45-8ac86656a40b', NULL, '31101012', '81000030', NULL, 'Consulta odontológica inicial', 'Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento', 'Consultas', 'Consulta inicial', 'odontologia', 'low', 60, 85.00, 120.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('b6f6dc08-ae75-4504-ba56-10772b82be76', NULL, '31101020', '81000048', NULL, 'Consulta odontológica de retorno', 'Consulta de acompanhamento e reavaliação do tratamento em andamento', 'Consultas', 'Consulta retorno', 'odontologia', 'low', 30, 55.00, 80.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('28687c21-3a17-4d7a-a296-3e5e5ec5276d', NULL, '31101038', '81000056', NULL, 'Consulta de urgência odontológica', 'Atendimento odontológico de urgência para alívio da dor', 'Consultas', 'Urgência', 'odontologia', 'medium', 45, 95.00, 150.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('3a122c11-3f3d-4b62-8c80-7b7888e193e9', NULL, '31301010', '82000015', NULL, 'Restauração de amálgama - uma face', 'Restauração dentária com amálgama em uma face do dente', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 45, 125.00, 180.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('51b491c2-46a8-4b75-a9d5-63686d169ef2', NULL, '31301028', '82000023', NULL, 'Restauração de resina composta - uma face', 'Restauração dentária com resina composta fotopolimerizável em uma face', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 60, 185.00, 250.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('699e0f57-03ef-4c04-89a5-671ac39ded52', NULL, '31301036', '82000031', NULL, 'Restauração de resina composta - duas faces', 'Restauração dentária com resina composta em duas faces do dente', 'Dentística', 'Restaurações diretas', 'odontologia', 'medium', 75, 245.00, 320.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('722fa4c5-ca67-4ad7-a4ee-c5be7e95fd7a', NULL, '31501016', '83000011', NULL, 'Tratamento endodôntico em dente anterior', 'Tratamento de canal em dente anterior (incisivos e caninos)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 90, 485.00, 650.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('4e281a2f-75ad-439a-81a6-f5deb445d2dd', NULL, '31501024', '83000029', NULL, 'Tratamento endodôntico em pré-molar', 'Tratamento de canal em dente pré-molar (um ou dois canais)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 120, 685.00, 850.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('9e13c98b-ee95-44d4-8e89-b819533fd907', NULL, '31501032', '83000037', NULL, 'Tratamento endodôntico em molar', 'Tratamento de canal em dente molar (três ou mais canais)', 'Endodontia', 'Tratamento de canal', 'odontologia', 'high', 150, 885.00, 1200.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c36a4ef6-caa2-4a68-91c9-451a5668c525', NULL, '31401014', '85000013', NULL, 'Raspagem alisamento e polimento supragengival', 'Limpeza dental - remoção de tártaro supragengival por sextante', 'Periodontia', 'Profilaxia', 'odontologia', 'low', 45, 105.00, 150.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c57bfc37-8ad0-402d-a8d4-3b5c3c466309', NULL, '31401022', '85000021', NULL, 'Raspagem alisamento e polimento subgengival', 'Raspagem subgengival por sextante', 'Periodontia', 'Tratamento periodontal', 'odontologia', 'medium', 60, 145.00, 200.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8d31641c-bab7-4607-9228-37d1bfe7e3eb', NULL, '31701016', '84000017', NULL, 'Exodontia de dente decíduo', 'Extração de dente de leite', 'Cirurgia Oral', 'Exodontia simples', 'odontologia', 'low', 30, 85.00, 120.00, false, '0-12', NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('98dd7091-7065-4d7c-8046-b5cdce4a360c', NULL, '31701024', '84000025', NULL, 'Exodontia de dente permanente', 'Extração de dente permanente erupcionado', 'Cirurgia Oral', 'Exodontia simples', 'odontologia', 'medium', 45, 155.00, 220.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('90a543b1-be7b-4f40-9a6a-8db7c6652cdb', NULL, '31701040', '84000041', NULL, 'Exodontia de dente incluso/impactado', 'Extração cirúrgica de dente incluso ou impactado', 'Cirurgia Oral', 'Exodontia complexa', 'odontologia', 'high', 120, 485.00, 650.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('2046bf54-c541-454b-99f9-baf805c87669', NULL, '31201016', '87000015', NULL, 'Documentação ortodôntica', 'Documentação completa para planejamento ortodôntico', 'Ortodontia', 'Documentação', 'odontologia', 'medium', 90, 325.00, 450.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c4292cdf-f9fe-4da6-8570-be61a1023323', NULL, '31201024', '87000023', NULL, 'Instalação de aparelho ortodôntico fixo', 'Instalação de aparelho ortodôntico fixo metálico', 'Ortodontia', 'Instalação', 'odontologia', 'high', 120, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('add6cde4-1bcb-4e64-bebf-25ffe0ae68e2', NULL, '31201032', '87000031', NULL, 'Manutenção ortodôntica mensal', 'Consulta mensal de manutenção ortodôntica com ajustes', 'Ortodontia', 'Manutenção', 'odontologia', 'medium', 30, 165.00, 220.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('03df8875-d5ed-4ec8-baa9-ec5fb83e7ab8', NULL, '31901014', '86000019', NULL, 'Coroa total metálica', 'Confecção e instalação de coroa total metálica', 'Prótese', 'Coroas unitárias', 'odontologia', 'high', 120, 885.00, 1200.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('8d045b86-8738-48aa-8421-5107881b9f31', NULL, '31901022', '86000027', NULL, 'Coroa total metalocerâmica', 'Confecção e instalação de coroa total metalocerâmica', 'Prótese', 'Coroas unitárias', 'odontologia', 'high', 150, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('d37ec866-9668-4ca3-9d1b-bd64c9a30d71', NULL, '31901064', '86000069', NULL, 'Prótese total', 'Confecção de prótese total (dentadura)', 'Prótese', 'Próteses totais', 'odontologia', 'high', 150, 1485.00, 2000.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('a2e0bb69-7056-4625-bc3a-31717dc84847', NULL, '31801012', '88000011', NULL, 'Implante dentário osteointegrado', 'Instalação de implante dentário osteointegrado', 'Implantodontia', 'Implantes', 'odontologia', 'high', 90, 1885.00, 2500.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('db5745f2-c8af-48c8-a23f-d79ae35c0845', NULL, '31801038', '88000037', NULL, 'Coroa sobre implante', 'Confecção de coroa protética sobre implante', 'Implantodontia', 'Próteses sobre implantes', 'odontologia', 'high', 120, 1485.00, 2000.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('bee91174-fc34-40d3-b762-655464522b0c', NULL, '31601012', '89000013', NULL, 'Aplicação tópica de flúor', 'Aplicação tópica de flúor para prevenção de cáries', 'Odontopediatria', 'Prevenção', 'odontologia', 'low', 20, 45.00, 70.00, false, '0-18', NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f0cb2769-b9ec-4b95-913d-e81b139973aa', NULL, '31601020', '89000021', NULL, 'Selante de fóssulas e fissuras', 'Aplicação de selante em fóssulas e fissuras', 'Odontopediatria', 'Prevenção', 'odontologia', 'low', 30, 65.00, 95.00, false, '0-18', NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('62e25702-52b7-4ca3-9e19-6ce2cd571b24', NULL, '40201015', '40201015', NULL, 'Radiografia periapical', 'Radiografia periapical de dente específico', 'Radiologia', 'Radiografia intraoral', 'radiologia', 'low', 10, 25.00, 40.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('f9c56d3e-605e-4b13-a899-a069acc464bd', NULL, '40201049', '40201049', NULL, 'Radiografia panorâmica', 'Radiografia panorâmica dos maxilares', 'Radiologia', 'Radiografia extraoral', 'radiologia', 'medium', 20, 85.00, 120.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('0b27d410-3cd7-41ea-99d7-2b5e4255ae07', NULL, '40801020', '40801020', NULL, 'Tomografia cone beam', 'Tomografia computadorizada cone beam para implantodontia', 'Radiologia', 'Tomografia', 'radiologia', 'high', 25, 385.00, 520.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('1cecfd51-814e-4d5f-8f59-89db90f4c8f4', NULL, '31301078', '82000081', NULL, 'Clareamento dental em consultório', 'Clareamento dental supervisionado em consultório', 'Estética', 'Clareamento', 'odontologia', 'medium', 90, 485.00, 650.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('c898ffdc-0e87-44e3-83eb-b4b85c50b6b7', NULL, '31301094', '82000107', NULL, 'Faceta de porcelana', 'Confecção e instalação de faceta de porcelana', 'Estética', 'Facetas', 'odontologia', 'high', 120, 1285.00, 1800.00, true, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('16d9797f-d449-46e5-a838-8c088f017771', NULL, '33001012', '92000013', NULL, 'Aplicação de toxina botulínica', 'Aplicação de toxina botulínica para fins terapêuticos', 'Harmonização', 'Toxina botulínica', 'odontologia', 'medium', 45, 485.00, 650.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('99abf398-2254-4b60-b8f1-7ef1e4d869f2', NULL, '33001020', '92000021', NULL, 'Preenchimento com ácido hialurônico', 'Preenchimento facial com ácido hialurônico', 'Harmonização', 'Preenchimentos', 'odontologia', 'medium', 60, 685.00, 900.00, false, NULL, NULL, NULL, true, true, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('fb68f204-a2d0-45e8-8b68-d6fd22629b01', '11111111-1111-1111-1111-111111111111', '31101012', NULL, NULL, 'Consulta odontológica', 'Consulta odontológica inicial', 'CONSULTA', NULL, 'odontologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('394fa22c-c1f6-4c00-8060-03d1e76f8c1c', '11111111-1111-1111-1111-111111111111', '31101020', NULL, NULL, 'Consulta odontológica de retorno', 'Consulta de acompanhamento', 'CONSULTA', NULL, 'odontologia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('bfb228c5-0bf7-400a-8ae4-4bedb09fc43c', '11111111-1111-1111-1111-111111111111', '31102017', NULL, NULL, 'Restauração dente posterior', 'Restauração em resina composta', 'RESTAURACAO', NULL, 'odontologia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('617f46bf-28bc-4450-b79c-b1b62e111a78', '11111111-1111-1111-1111-111111111111', '31102025', NULL, NULL, 'Restauração dente anterior', 'Restauração estética anterior', 'RESTAURACAO', NULL, 'odontologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('0423db4c-00b5-41aa-9034-7022996bd163', '11111111-1111-1111-1111-111111111111', '31103014', NULL, NULL, 'Exodontia dente permanente', 'Extração de dente permanente', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5df311c6-3e75-404d-ae76-748c6e6adefe', '11111111-1111-1111-1111-111111111111', '31103022', NULL, NULL, 'Exodontia dente decíduo', 'Extração de dente de leite', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('48a3fc07-f8d5-4ccb-8dd4-630387cc70a1', '11111111-1111-1111-1111-111111111111', '31104011', NULL, NULL, 'Tratamento endodôntico', 'Canal radicular', 'ENDODONTIA', NULL, 'odontologia', 'medium', 60, 450.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('bac049dc-b028-4b79-87ec-564b1429eb16', '11111111-1111-1111-1111-111111111111', '31105018', NULL, NULL, 'Profilaxia dental', 'Limpeza profissional', 'PREVENTIVA', NULL, 'odontologia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('3d6e0a39-8181-4015-b67e-2d263dec2df0', '11111111-1111-1111-1111-111111111111', '31106015', NULL, NULL, 'Aplicação de flúor', 'Aplicação tópica de flúor', 'PREVENTIVA', NULL, 'odontologia', 'medium', 60, 40.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5b9f864c-5915-4643-8a8a-c45750f32f07', '11111111-1111-1111-1111-111111111111', '31107012', NULL, NULL, 'Clareamento dental', 'Clareamento em consultório', 'ESTETICA', NULL, 'odontologia', 'medium', 60, 600.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5bb64289-24b9-4620-a44b-592e7c5be858', '11111111-1111-1111-1111-111111111111', '31108019', NULL, NULL, 'Prótese total', 'Dentadura completa', 'PROTESE', NULL, 'odontologia', 'medium', 60, 1200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8a14f0c0-1bd2-4c81-8a63-5ed42f1b6982', '11111111-1111-1111-1111-111111111111', '31109016', NULL, NULL, 'Prótese parcial removível', 'PPR com grampos', 'PROTESE', NULL, 'odontologia', 'medium', 60, 800.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('262220fc-f052-4b51-96c5-76af5eeb5f4b', '11111111-1111-1111-1111-111111111111', '31110013', NULL, NULL, 'Coroa metalocerâmica', 'Coroa fixa unitária', 'PROTESE', NULL, 'odontologia', 'medium', 60, 700.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5963981a-8a26-4b4d-8aae-0475d21c8c5f', '11111111-1111-1111-1111-111111111111', '31111010', NULL, NULL, 'Implante dentário', 'Implante osseointegrado', 'IMPLANTE', NULL, 'odontologia', 'medium', 60, 2500.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d369ded5-7955-4e31-9b75-321b8cfd917d', '11111111-1111-1111-1111-111111111111', '31112017', NULL, NULL, 'Enxerto ósseo', 'Enxerto para implante', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 800.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('9b226e9a-828f-4a8e-98d2-c20001d4b560', '11111111-1111-1111-1111-111111111111', '31113014', NULL, NULL, 'Aparelho ortodôntico fixo', 'Instalação de aparelho', 'ORTODONTIA', NULL, 'odontologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7d4ea67b-c2f4-4d3c-bc37-d1c2faf6ee17', '11111111-1111-1111-1111-111111111111', '31114011', NULL, NULL, 'Manutenção ortodôntica', 'Consulta mensal ortodontia', 'ORTODONTIA', NULL, 'odontologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('028bc478-ef60-4a80-b2a0-e86f2de37f8a', '11111111-1111-1111-1111-111111111111', '31115018', NULL, NULL, 'Radiografia periapical', 'RX localizada', 'DIAGNOSTICO', NULL, 'odontologia', 'medium', 60, 25.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('080f555e-4241-4c1a-901c-7b579840eeb0', '11111111-1111-1111-1111-111111111111', '31116015', NULL, NULL, 'Radiografia panorâmica', 'RX panorâmica', 'DIAGNOSTICO', NULL, 'odontologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('453c4a9c-4967-4f89-ae83-74128a96cffa', '11111111-1111-1111-1111-111111111111', '31117012', NULL, NULL, 'Tomografia computadorizada', 'TC cone beam', 'DIAGNOSTICO', NULL, 'odontologia', 'medium', 60, 350.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e8645d76-585f-401e-ab6a-fa84792adca8', '11111111-1111-1111-1111-111111111111', '31118019', NULL, NULL, 'Biopsia oral', 'Biópsia de lesão oral', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('fc9b84a8-589d-462c-8fb7-80d7476cfe01', '11111111-1111-1111-1111-111111111111', '31119016', NULL, NULL, 'Frenectomia', 'Cirurgia de freio lingual', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 350.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('08ffcb9b-be53-4621-8233-20c3df98ca4a', '11111111-1111-1111-1111-111111111111', '31120013', NULL, NULL, 'Gengivectomia', 'Cirurgia gengival', 'PERIODONTIA', NULL, 'odontologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a037a0b1-97a7-4f6e-be88-cb0deb784279', '11111111-1111-1111-1111-111111111111', '31121010', NULL, NULL, 'Raspagem subgengival', 'Tratamento periodontal', 'PERIODONTIA', NULL, 'odontologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e5577ebe-510a-4fb6-a7fc-2622fb1d2b07', '11111111-1111-1111-1111-111111111111', '31122017', NULL, NULL, 'Faceta de resina', 'Faceta estética', 'ESTETICA', NULL, 'odontologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7169c917-7cb5-4a29-8a05-b20d56818b1e', '11111111-1111-1111-1111-111111111111', '31123014', NULL, NULL, 'Faceta de porcelana', 'Lente de contato dental', 'ESTETICA', NULL, 'odontologia', 'medium', 60, 1200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8302a6ae-f3f3-4910-ad51-2497aebee524', '11111111-1111-1111-1111-111111111111', '31124011', NULL, NULL, 'Selante oclusal', 'Selamento de sulcos', 'PREVENTIVA', NULL, 'odontologia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('77e3f991-cc2d-4ed1-a490-ee63f99044b5', '11111111-1111-1111-1111-111111111111', '31125018', NULL, NULL, 'Placa miorrelaxante', 'Placa para bruxismo', 'ATM', NULL, 'odontologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('40c0ad73-1bf5-4af4-875a-dd91686db14e', '11111111-1111-1111-1111-111111111111', '31126015', NULL, NULL, 'Ajuste oclusal', 'Desgaste seletivo', 'ATM', NULL, 'odontologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c74390e7-8690-4e26-a48f-6028904fd599', '11111111-1111-1111-1111-111111111111', '31127012', NULL, NULL, 'Pulpotomia', 'Tratamento pulpar infantil', 'ODONTOPEDIATRIA', NULL, 'odontologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a0ea9129-4a3f-498d-88b9-2f61d3954067', '11111111-1111-1111-1111-111111111111', '31128019', NULL, NULL, 'Coroa de aço', 'Coroa infantil', 'ODONTOPEDIATRIA', NULL, 'odontologia', 'medium', 60, 250.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('52a697ff-0d9c-492e-ba69-3c70ed389688', '11111111-1111-1111-1111-111111111111', '31129016', NULL, NULL, 'Mantenedor de espaço', 'Aparelho infantil', 'ODONTOPEDIATRIA', NULL, 'odontologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('b3c56c9d-2ab3-4b03-bee5-4e94bb26e80c', '11111111-1111-1111-1111-111111111111', '31130013', NULL, NULL, 'Contenção ortodôntica', 'Aparelho de contenção', 'ORTODONTIA', NULL, 'odontologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d533e9a4-06c9-46e8-ab77-74314b470ab4', '11111111-1111-1111-1111-111111111111', '31131010', NULL, NULL, 'Expansor palatino', 'Aparelho expansor', 'ORTODONTIA', NULL, 'odontologia', 'medium', 60, 800.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5cc3a957-01f4-40be-b15b-56c1a4d4ce12', '11111111-1111-1111-1111-111111111111', '31132017', NULL, NULL, 'Aparelho removível', 'Aparelho móvel', 'ORTODONTIA', NULL, 'odontologia', 'medium', 60, 500.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('adfd553e-9659-4772-a1b8-15b63ddeef62', '11111111-1111-1111-1111-111111111111', '31133014', NULL, NULL, 'Retratamento endodôntico', 'Recanal', 'ENDODONTIA', NULL, 'odontologia', 'medium', 60, 650.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('62c6605d-c4e1-4a2b-8af6-05987a511ba6', '11111111-1111-1111-1111-111111111111', '31134011', NULL, NULL, 'Apicectomia', 'Cirurgia apical', 'ENDODONTIA', NULL, 'odontologia', 'medium', 60, 500.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d6ee13fa-2efc-4880-bab4-af23e1f20724', '11111111-1111-1111-1111-111111111111', '31135018', NULL, NULL, 'Ponte fixa', 'Prótese fixa 3 elementos', 'PROTESE', NULL, 'odontologia', 'medium', 60, 1800.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c39292b3-ce01-49d3-aee6-e62c07d69071', '11111111-1111-1111-1111-111111111111', '31136015', NULL, NULL, 'Pino intrarradicular', 'Núcleo metálico fundido', 'PROTESE', NULL, 'odontologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('921d0592-ad43-4935-b533-4f67256ac68c', '11111111-1111-1111-1111-111111111111', '31137012', NULL, NULL, 'Provisório', 'Coroa provisória', 'PROTESE', NULL, 'odontologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ee1092d1-e59b-4e14-8f06-daa6eb24d020', '11111111-1111-1111-1111-111111111111', '31138019', NULL, NULL, 'Moldagem', 'Moldagem com alginato', 'PROTESE', NULL, 'odontologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('775289d2-99c7-4a1e-94e7-2d1b1d8f0d6f', '11111111-1111-1111-1111-111111111111', '31139016', NULL, NULL, 'Prova de metal', 'Prova de estrutura', 'PROTESE', NULL, 'odontologia', 'medium', 60, 50.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('2fc060f7-ab23-419f-a12c-86656ade6e54', '11111111-1111-1111-1111-111111111111', '31140013', NULL, NULL, 'Cimentação', 'Cimentação definitiva', 'PROTESE', NULL, 'odontologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('830ff6df-1caf-4b17-8215-1ee9d943dec7', '11111111-1111-1111-1111-111111111111', '31141010', NULL, NULL, 'Clareamento caseiro', 'Moldeira para clareamento', 'ESTETICA', NULL, 'odontologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c85655e8-10cb-4277-879d-12446e6a4432', '11111111-1111-1111-1111-111111111111', '31142017', NULL, NULL, 'Dessensibilização', 'Tratamento sensibilidade', 'PREVENTIVA', NULL, 'odontologia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a586acee-053a-44c4-af9c-8a7815886683', '11111111-1111-1111-1111-111111111111', '31143014', NULL, NULL, 'Orientação higiene', 'Instrução higiene oral', 'PREVENTIVA', NULL, 'odontologia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5ec903ad-ef24-450e-beb5-2fb76dff04bb', '11111111-1111-1111-1111-111111111111', '31144011', NULL, NULL, 'Urgência odontológica', 'Atendimento de urgência', 'URGENCIA', NULL, 'odontologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e4366f16-89c5-43c6-91ff-c810d660f13b', '11111111-1111-1111-1111-111111111111', '31145018', NULL, NULL, 'Sutura', 'Sutura pós-cirúrgica', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5d04af85-0989-4138-8cfc-d3ac13c854ca', '11111111-1111-1111-1111-111111111111', '31146015', NULL, NULL, 'Remoção de sutura', 'Retirada de pontos', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 40.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d9c31e6b-229d-488f-bdfc-36920dd8d9f8', '11111111-1111-1111-1111-111111111111', '31147012', NULL, NULL, 'Curativo', 'Curativo pós-operatório', 'CIRURGIA', NULL, 'odontologia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('44ab4555-e771-4d9f-aaad-0a680abc7dde', '11111111-1111-1111-1111-111111111111', '31148019', NULL, NULL, 'Medicação intracanal', 'Curativo endodôntico', 'ENDODONTIA', NULL, 'odontologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('95d929ef-b2cf-464d-bab8-fcab3286afcf', '11111111-1111-1111-1111-111111111111', '10101012', NULL, NULL, 'Consulta médica', 'Consulta médica inicial', 'CONSULTA', NULL, 'medicina', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6354dc20-bbd2-4d40-ba27-edab7fa67dfc', '11111111-1111-1111-1111-111111111111', '10101020', NULL, NULL, 'Consulta médica retorno', 'Consulta de seguimento', 'CONSULTA', NULL, 'medicina', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('fb2a0d3f-4dd6-4402-a5a0-90c0a36efb42', '11111111-1111-1111-1111-111111111111', '10102019', NULL, NULL, 'Consulta cardiológica', 'Avaliação cardiovascular', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('06a3739b-45ef-42ab-becf-d3fa8e0123da', '11111111-1111-1111-1111-111111111111', '10103016', NULL, NULL, 'Eletrocardiograma', 'ECG de repouso', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d1542f74-b481-4c95-b704-f995b51c21af', '11111111-1111-1111-1111-111111111111', '10104013', NULL, NULL, 'Teste ergométrico', 'ECG de esforço', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 250.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a3464319-297b-4bda-956b-897c3c19f325', '11111111-1111-1111-1111-111111111111', '10105010', NULL, NULL, 'Ecocardiograma', 'ECO transtorácico', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('fe2de731-4ea9-498c-a8f8-bed08349528e', '11111111-1111-1111-1111-111111111111', '10106017', NULL, NULL, 'Holter 24h', 'Monitorização cardíaca', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('670ccb8b-3a4e-42cc-826a-1cb3e0a95005', '11111111-1111-1111-1111-111111111111', '10107014', NULL, NULL, 'MAPA', 'Monitorização pressórica', 'CARDIOLOGIA', NULL, 'medicina', 'medium', 60, 350.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6c4d1378-031e-4116-93dd-4014911c4899', '11111111-1111-1111-1111-111111111111', '10108011', NULL, NULL, 'Consulta neurológica', 'Avaliação neurológica', 'NEUROLOGIA', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('73f0e873-9551-4d9b-bcfd-116e7b794b01', '11111111-1111-1111-1111-111111111111', '10109018', NULL, NULL, 'Eletroencefalograma', 'EEG', 'NEUROLOGIA', NULL, 'medicina', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('9bad02fe-95e1-46cd-b2bd-87aac2076487', '11111111-1111-1111-1111-111111111111', '10110015', NULL, NULL, 'Eletroneuromiografia', 'ENMG', 'NEUROLOGIA', NULL, 'medicina', 'medium', 60, 450.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ba4f6164-5ce6-4dd2-bb12-7bd1129c2ad9', '11111111-1111-1111-1111-111111111111', '10111012', NULL, NULL, 'Consulta ortopédica', 'Avaliação ortopédica', 'ORTOPEDIA', NULL, 'medicina', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('46b56542-0309-464c-829f-6f81c657b8bd', '11111111-1111-1111-1111-111111111111', '10112019', NULL, NULL, 'Infiltração articular', 'Aplicação intra-articular', 'ORTOPEDIA', NULL, 'medicina', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d23f7f8d-bc96-4146-8001-0d48aed941b6', '11111111-1111-1111-1111-111111111111', '10113016', NULL, NULL, 'Imobilização gessada', 'Gesso ou tala', 'ORTOPEDIA', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('00fcd8eb-7cfa-4132-a229-747a783c05a6', '11111111-1111-1111-1111-111111111111', '10114013', NULL, NULL, 'Consulta dermatológica', 'Avaliação dermatológica', 'DERMATOLOGIA', NULL, 'medicina', 'medium', 60, 140.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('35388b33-6034-4991-8856-355d49ff5395', '11111111-1111-1111-1111-111111111111', '10115010', NULL, NULL, 'Biópsia de pele', 'Biópsia dermatológica', 'DERMATOLOGIA', NULL, 'medicina', 'medium', 60, 250.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a1b778e0-70d1-4c14-a08c-8e58974385c8', '11111111-1111-1111-1111-111111111111', '10116017', NULL, NULL, 'Cauterização', 'Eletrocauterização', 'DERMATOLOGIA', NULL, 'medicina', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a8689f75-71c5-41dc-87ea-ea9e29ccbdcc', '11111111-1111-1111-1111-111111111111', '10117014', NULL, NULL, 'Crioterapia', 'Tratamento com nitrogênio', 'DERMATOLOGIA', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('275770b1-9625-4887-9fda-a6b999e26aae', '11111111-1111-1111-1111-111111111111', '10118011', NULL, NULL, 'Consulta ginecológica', 'Avaliação ginecológica', 'GINECOLOGIA', NULL, 'medicina', 'medium', 60, 160.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ff70ae30-2939-4a1b-8f3c-306672d36fd2', '11111111-1111-1111-1111-111111111111', '10119018', NULL, NULL, 'Colpocitologia', 'Papanicolau', 'GINECOLOGIA', NULL, 'medicina', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8590c865-2935-4cc4-9277-55b230f2a6e1', '11111111-1111-1111-1111-111111111111', '10120015', NULL, NULL, 'Colposcopia', 'Exame colposcópico', 'GINECOLOGIA', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('819d1129-aa0a-4226-9d82-bde118c150f3', '11111111-1111-1111-1111-111111111111', '10121012', NULL, NULL, 'Ultrassom pélvico', 'US transvaginal', 'GINECOLOGIA', NULL, 'medicina', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('3362b604-e9a3-4bf4-a597-a990520743e3', '11111111-1111-1111-1111-111111111111', '10122019', NULL, NULL, 'Consulta pediátrica', 'Consulta infantil', 'PEDIATRIA', NULL, 'medicina', 'medium', 60, 130.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8e4161ff-ea28-4083-a62d-f4c3a5387392', '11111111-1111-1111-1111-111111111111', '10123016', NULL, NULL, 'Puericultura', 'Acompanhamento infantil', 'PEDIATRIA', NULL, 'medicina', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ed029dc0-e41e-455c-b3df-7050cc9975db', '11111111-1111-1111-1111-111111111111', '10124013', NULL, NULL, 'Vacinação', 'Aplicação de vacinas', 'PEDIATRIA', NULL, 'medicina', 'medium', 60, 50.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('eeaf5f56-a650-402d-a649-3cc3536c0a9e', '11111111-1111-1111-1111-111111111111', '10125010', NULL, NULL, 'Consulta psiquiátrica', 'Avaliação psiquiátrica', 'PSIQUIATRIA', NULL, 'medicina', 'medium', 60, 220.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6e123bf0-44b3-430a-8af2-865b3e91128c', '11111111-1111-1111-1111-111111111111', '10126017', NULL, NULL, 'Psicoterapia', 'Sessão terapêutica', 'PSIQUIATRIA', NULL, 'medicina', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5b511805-e3d6-41e2-bcbb-87d2e9c4bb9c', '11111111-1111-1111-1111-111111111111', '10127014', NULL, NULL, 'Consulta oftalmológica', 'Avaliação ocular', 'OFTALMOLOGIA', NULL, 'medicina', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('93222e02-2750-4283-8d0a-ae7c132cdeec', '11111111-1111-1111-1111-111111111111', '10128011', NULL, NULL, 'Tonometria', 'Medida pressão ocular', 'OFTALMOLOGIA', NULL, 'medicina', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('92e8e883-95ee-4379-a360-1e147ba24a8e', '11111111-1111-1111-1111-111111111111', '10129018', NULL, NULL, 'Fundoscopia', 'Exame fundo de olho', 'OFTALMOLOGIA', NULL, 'medicina', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('aaaf1649-8a49-4d1e-97b5-4bf59b057e09', '11111111-1111-1111-1111-111111111111', '10130015', NULL, NULL, 'Consulta otorrinolaringológica', 'Avaliação ORL', 'OTORRINO', NULL, 'medicina', 'medium', 60, 140.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a04affbe-fd8e-490c-a5f2-fcc0d5cb615c', '11111111-1111-1111-1111-111111111111', '10131012', NULL, NULL, 'Audiometria', 'Exame auditivo', 'OTORRINO', NULL, 'medicina', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('81bbd50f-cad4-4035-80ea-e50cc6851a0d', '11111111-1111-1111-1111-111111111111', '10132019', NULL, NULL, 'Nasofibrolaringoscopia', 'Endoscopia nasal', 'OTORRINO', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5aaef330-ab3e-4b2e-a9ea-13e4b1ff6ebc', '11111111-1111-1111-1111-111111111111', '10133016', NULL, NULL, 'Consulta urológica', 'Avaliação urológica', 'UROLOGIA', NULL, 'medicina', 'medium', 60, 160.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f2ace1db-4179-4748-8a0e-901a0c1cb4b2', '11111111-1111-1111-1111-111111111111', '10134013', NULL, NULL, 'Ultrassom próstata', 'US prostático', 'UROLOGIA', NULL, 'medicina', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a5ddb359-e831-48be-82ac-f9a583fc8647', '11111111-1111-1111-1111-111111111111', '10135010', NULL, NULL, 'Cistoscopia', 'Endoscopia vesical', 'UROLOGIA', NULL, 'medicina', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('1f7a1776-255e-42ac-80f7-8277bb189c87', '11111111-1111-1111-1111-111111111111', '10136017', NULL, NULL, 'Pequena cirurgia', 'Procedimento ambulatorial', 'CIRURGIA', NULL, 'medicina', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('089e42c1-2bfc-4ae2-865d-e9bc520ecc3f', '11111111-1111-1111-1111-111111111111', '10137014', NULL, NULL, 'Sutura simples', 'Sutura de ferimento', 'CIRURGIA', NULL, 'medicina', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7ba93075-bb3c-4118-a3dc-735f1b646c4f', '11111111-1111-1111-1111-111111111111', '10138011', NULL, NULL, 'Curativos', 'Curativo simples', 'CIRURGIA', NULL, 'medicina', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5970926f-483d-4261-a1d4-154b3177f675', '11111111-1111-1111-1111-111111111111', '10139018', NULL, NULL, 'Atestado médico', 'Emissão de atestado', 'ADMINISTRATIVO', NULL, 'medicina', 'medium', 60, 40.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('cb3447a8-a0b6-4344-8c87-951adb587562', '11111111-1111-1111-1111-111111111111', '10140015', NULL, NULL, 'Relatório médico', 'Relatório especializado', 'ADMINISTRATIVO', NULL, 'medicina', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('0745322c-b7e9-45de-9366-f38f8a9a88ca', '11111111-1111-1111-1111-111111111111', '40101019', NULL, NULL, 'Sessão de fisioterapia', 'Sessão individual', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('b1dd5a09-c0d6-4fcc-850a-6bc2b68b5dbc', '11111111-1111-1111-1111-111111111111', '40102016', NULL, NULL, 'Avaliação fisioterapêutica', 'Avaliação inicial', 'AVALIACAO', NULL, 'fisioterapia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('03ba3b26-f61f-4a52-acbd-c7bb903f69e9', '11111111-1111-1111-1111-111111111111', '40103013', NULL, NULL, 'RPG', 'Reeducação Postural Global', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e03de06e-77ba-4d4f-9a84-3f06f9aaf50a', '11111111-1111-1111-1111-111111111111', '40104010', NULL, NULL, 'Pilates terapêutico', 'Sessão de Pilates', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('0877723f-742f-4a9f-bfd7-7ba12c8c938b', '11111111-1111-1111-1111-111111111111', '40105017', NULL, NULL, 'Hidroterapia', 'Fisioterapia aquática', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('0cefb8f7-a511-4d83-9f8d-71acf096da32', '11111111-1111-1111-1111-111111111111', '40106014', NULL, NULL, 'Eletroterapia', 'Estimulação elétrica', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d6983829-f36f-4248-94fd-ad828db438fc', '11111111-1111-1111-1111-111111111111', '40107011', NULL, NULL, 'Ultrassom terapêutico', 'Terapia por ultrassom', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 70.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('51e53b95-b74f-4b1f-a575-d598b60a05f1', '11111111-1111-1111-1111-111111111111', '40108018', NULL, NULL, 'Laser terapêutico', 'Laserterapia', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('b7974196-efeb-4723-9f5f-7eef0564c828', '11111111-1111-1111-1111-111111111111', '40109015', NULL, NULL, 'Drenagem linfática', 'Drenagem manual', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e510bfc6-335c-4fe7-9012-3ec8ee89985f', '11111111-1111-1111-1111-111111111111', '40110012', NULL, NULL, 'Massoterapia', 'Massagem terapêutica', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('b469dee4-2d82-4474-8113-c9493108a0d5', '11111111-1111-1111-1111-111111111111', '40111019', NULL, NULL, 'Cinesioterapia', 'Exercícios terapêuticos', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f5697966-ce3e-45ed-8828-4ac80ae9ec4b', '11111111-1111-1111-1111-111111111111', '40112016', NULL, NULL, 'Liberação miofascial', 'Técnica miofascial', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('edc9f057-3d58-4447-938a-e9d875481024', '11111111-1111-1111-1111-111111111111', '40113013', NULL, NULL, 'Terapia manual', 'Manipulação articular', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 105.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('b8b5b0ae-fc16-4b80-bc88-75ebf01f0645', '11111111-1111-1111-1111-111111111111', '40114010', NULL, NULL, 'Bandagem funcional', 'Kinesio Taping', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f0f1ca12-dd77-4ae4-a67c-eceb7a18c4d3', '11111111-1111-1111-1111-111111111111', '40115017', NULL, NULL, 'Fisioterapia respiratória', 'Reabilitação pulmonar', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('31ff8576-ade1-40d5-8275-3a795a4dc547', '11111111-1111-1111-1111-111111111111', '40116014', NULL, NULL, 'Fisioterapia neurológica', 'Reabilitação neurológica', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f09da640-079f-4629-af27-e7cb4fb9a311', '11111111-1111-1111-1111-111111111111', '40117011', NULL, NULL, 'Fisioterapia ortopédica', 'Reabilitação ortopédica', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('53dad2b5-f17d-445d-8052-e40fcab10108', '11111111-1111-1111-1111-111111111111', '40118018', NULL, NULL, 'Fisioterapia pediátrica', 'Reabilitação infantil', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a164fc40-503a-4f49-a3e0-8366cd2a6814', '11111111-1111-1111-1111-111111111111', '40119015', NULL, NULL, 'Fisioterapia geriátrica', 'Reabilitação idosos', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f4777512-878d-40d7-88b5-b29770c37728', '11111111-1111-1111-1111-111111111111', '40120012', NULL, NULL, 'Fisioterapia desportiva', 'Reabilitação esportiva', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('672c7b2e-9730-43df-9aaf-24851c4f0940', '11111111-1111-1111-1111-111111111111', '40121019', NULL, NULL, 'Acupuntura', 'Sessão de acupuntura', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('245c6f2b-fef6-4736-87b3-528b2e8413e4', '11111111-1111-1111-1111-111111111111', '40122016', NULL, NULL, 'Dry needling', 'Agulhamento seco', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6952cfd0-3a41-4d59-89e4-dec2e9899cc9', '11111111-1111-1111-1111-111111111111', '40123013', NULL, NULL, 'Ventosaterapia', 'Terapia com ventosas', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6ec4fe3e-ce03-4f7f-b79d-afab328df8bf', '11111111-1111-1111-1111-111111111111', '40124010', NULL, NULL, 'Crioterapia', 'Terapia pelo frio', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 50.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('00136c97-81f4-4e5b-9307-ebfa5ac0fb4c', '11111111-1111-1111-1111-111111111111', '40125017', NULL, NULL, 'Termoterapia', 'Terapia pelo calor', 'RECURSO', NULL, 'fisioterapia', 'medium', 60, 50.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a1e032f7-1ed6-4462-a91f-182695312d04', '11111111-1111-1111-1111-111111111111', '40126014', NULL, NULL, 'Osteopatia', 'Sessão osteopática', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 130.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5dee3731-9a30-4e94-ba36-cbf66ca55225', '11111111-1111-1111-1111-111111111111', '40127011', NULL, NULL, 'Quiropraxia', 'Manipulação vertebral', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ea193437-f08f-4d0a-a845-1e6df9ddecee', '11111111-1111-1111-1111-111111111111', '40128018', NULL, NULL, 'Reeducação funcional', 'Treinamento funcional', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('83d97a8b-cfa4-46a1-a0fc-c79bdc4c1332', '11111111-1111-1111-1111-111111111111', '40129015', NULL, NULL, 'Fortalecimento muscular', 'Exercícios resistidos', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('5f636521-9ffd-43c1-b50b-e096c9cb3594', '11111111-1111-1111-1111-111111111111', '40130012', NULL, NULL, 'Alongamento terapêutico', 'Exercícios de flexibilidade', 'SESSAO', NULL, 'fisioterapia', 'medium', 60, 70.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('cb6f8502-1e04-43ef-a376-bab2c0be665a', '11111111-1111-1111-1111-111111111111', '40301010', NULL, NULL, 'Terapia fonoaudiológica', 'Sessão individual', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('3d245a67-71aa-407d-9aab-3180ebe9a5b5', '11111111-1111-1111-1111-111111111111', '40302017', NULL, NULL, 'Avaliação fonoaudiológica', 'Avaliação completa', 'AVALIACAO', NULL, 'fonoaudiologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('4a4064a0-caed-4113-96cf-a262567ed83e', '11111111-1111-1111-1111-111111111111', '40303014', NULL, NULL, 'Audiometria tonal', 'Exame audiométrico', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d01180b5-db49-4fc6-b68b-a917ec89c653', '11111111-1111-1111-1111-111111111111', '40304011', NULL, NULL, 'Audiometria vocal', 'Logoaudiometria', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('bde9d74f-cde9-48b5-8288-188d37046167', '11111111-1111-1111-1111-111111111111', '40305018', NULL, NULL, 'Imitanciometria', 'Timpanometria', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 70.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7b806917-6f6e-4617-a87b-67e31122a18b', '11111111-1111-1111-1111-111111111111', '40306015', NULL, NULL, 'Emissões otoacústicas', 'EOA', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('489c7bab-4177-4c86-b4fe-336d390acf91', '11111111-1111-1111-1111-111111111111', '40307012', NULL, NULL, 'BERA', 'Potencial evocado auditivo', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('db30602d-2d44-4afe-a3f7-0fa12ecfbff6', '11111111-1111-1111-1111-111111111111', '40308019', NULL, NULL, 'Processamento auditivo', 'Avaliação PAC', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f476f713-058c-459e-b640-8d3ada5ca76c', '11111111-1111-1111-1111-111111111111', '40309016', NULL, NULL, 'Terapia de linguagem', 'Reabilitação linguagem', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('1c8e0985-9ae7-41b3-b4cf-bf556a86c787', '11111111-1111-1111-1111-111111111111', '40310013', NULL, NULL, 'Terapia de fala', 'Reabilitação fala', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('2e7db7bf-fda4-4488-971b-bdd8fff52a24', '11111111-1111-1111-1111-111111111111', '40311010', NULL, NULL, 'Terapia de voz', 'Reabilitação vocal', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('bb5a0ca2-0a7f-4b1e-9a70-895f55c0c51f', '11111111-1111-1111-1111-111111111111', '40312017', NULL, NULL, 'Terapia de deglutição', 'Reabilitação deglutição', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('3742ba27-f115-42ce-b263-4350d55e926a', '11111111-1111-1111-1111-111111111111', '40313014', NULL, NULL, 'Terapia miofuncional', 'Motricidade orofacial', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('795a42d4-44ad-4d39-ae81-2540785eea9d', '11111111-1111-1111-1111-111111111111', '40314011', NULL, NULL, 'Videofluoroscopia', 'Exame deglutição', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('daaeb2d6-1914-4721-b868-cb2a7c3013bc', '11111111-1111-1111-1111-111111111111', '40315018', NULL, NULL, 'Videoendoscopia', 'Exame endoscópico', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 250.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('e7acdad6-4b61-477f-9259-1dab4802d26d', '11111111-1111-1111-1111-111111111111', '40316015', NULL, NULL, 'Laringoscopia', 'Exame laríngeo', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c55b32bd-cfce-4a98-9143-4ac10e8797f7', '11111111-1111-1111-1111-111111111111', '40317012', NULL, NULL, 'Nasofibroscopia', 'Endoscopia nasal', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('1a544d47-92e4-4dee-8662-f9d78d2787a6', '11111111-1111-1111-1111-111111111111', '40318019', NULL, NULL, 'Eletromiografia', 'EMG orofacial', 'EXAME', NULL, 'fonoaudiologia', 'medium', 60, 220.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7d446c8a-2a34-4662-9e0c-448b56cad1e6', '11111111-1111-1111-1111-111111111111', '40319016', NULL, NULL, 'Terapia auditiva', 'Treinamento auditivo', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('044dcfc9-7acc-4bbd-ad2b-8f018aa305d4', '11111111-1111-1111-1111-111111111111', '40320013', NULL, NULL, 'Adaptação AASI', 'Aparelho auditivo', 'ADAPTACAO', NULL, 'fonoaudiologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('505a0bdf-abae-41ab-9e56-42f67d6f13c5', '11111111-1111-1111-1111-111111111111', '40321010', NULL, NULL, 'Mapeamento IC', 'Implante coclear', 'ADAPTACAO', NULL, 'fonoaudiologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('616a3c70-13a3-4bb7-a8f9-1ecf9dd54392', '11111111-1111-1111-1111-111111111111', '40322017', NULL, NULL, 'Terapia autismo', 'Reabilitação TEA', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('385ab20f-8de9-4ed4-a7e8-cc74a903f6e2', '11111111-1111-1111-1111-111111111111', '40323014', NULL, NULL, 'Terapia gagueira', 'Reabilitação fluência', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('9a13d5fa-70e3-43f9-910a-8d9261e24aa8', '11111111-1111-1111-1111-111111111111', '40324011', NULL, NULL, 'Terapia afasia', 'Reabilitação afasia', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('46fea20f-f9ff-493e-9dd0-0817f574837d', '11111111-1111-1111-1111-111111111111', '40325018', NULL, NULL, 'Terapia disartria', 'Reabilitação disartria', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('89373e8d-6274-45f9-b39c-3e9cf5d8653e', '11111111-1111-1111-1111-111111111111', '40326015', NULL, NULL, 'Terapia disfagia', 'Reabilitação disfagia', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('f005c6d2-0308-4e4d-b54e-96704d64451a', '11111111-1111-1111-1111-111111111111', '40327012', NULL, NULL, 'Orientação familiar', 'Orientação pais/família', 'ORIENTACAO', NULL, 'fonoaudiologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('60ec9ad5-649b-486a-8ed2-ca0640a6248c', '11111111-1111-1111-1111-111111111111', '40328019', NULL, NULL, 'Triagem auditiva', 'Triagem neonatal', 'TRIAGEM', NULL, 'fonoaudiologia', 'medium', 60, 50.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8566046f-2260-4809-a513-9a428c44be0f', '11111111-1111-1111-1111-111111111111', '40329016', NULL, NULL, 'Estimulação precoce', 'Estimulação bebês', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ffd0b4f0-c955-4565-a412-11cb967b974f', '11111111-1111-1111-1111-111111111111', '40330013', NULL, NULL, 'Terapia em grupo', 'Sessão grupo', 'SESSAO', NULL, 'fonoaudiologia', 'medium', 60, 60.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ae8eafeb-d139-4a9c-b102-b6026315b527', '11111111-1111-1111-1111-111111111111', '40901025', NULL, NULL, 'Radiografia simples', 'RX simples', 'RADIOGRAFIA', NULL, 'radiologia', 'medium', 60, 80.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c9ed4f64-64ca-4c17-bd59-81007f0f6f63', '11111111-1111-1111-1111-111111111111', '40902022', NULL, NULL, 'Radiografia tórax', 'RX tórax PA e perfil', 'RADIOGRAFIA', NULL, 'radiologia', 'medium', 60, 90.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('af30ed1c-9f2f-4832-9014-65762b67a9ed', '11111111-1111-1111-1111-111111111111', '40903019', NULL, NULL, 'Radiografia abdome', 'RX abdome simples', 'RADIOGRAFIA', NULL, 'radiologia', 'medium', 60, 85.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c6b26feb-81be-49cc-a6ec-68428aabb84d', '11111111-1111-1111-1111-111111111111', '40904016', NULL, NULL, 'Radiografia coluna', 'RX coluna vertebral', 'RADIOGRAFIA', NULL, 'radiologia', 'medium', 60, 100.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('2bbc6537-e408-4f25-9efa-38007fabddb2', '11111111-1111-1111-1111-111111111111', '40905013', NULL, NULL, 'Radiografia crânio', 'RX crânio AP e perfil', 'RADIOGRAFIA', NULL, 'radiologia', 'medium', 60, 95.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('1b92dd85-dcc3-4857-81b5-ba5224499a5a', '11111111-1111-1111-1111-111111111111', '40906010', NULL, NULL, 'Mamografia', 'Mamografia bilateral', 'MAMOGRAFIA', NULL, 'radiologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('7d82b795-d9a9-4087-a841-9d9c2fb69b12', '11111111-1111-1111-1111-111111111111', '40907017', NULL, NULL, 'Ultrassom abdome', 'US abdome total', 'ULTRASSOM', NULL, 'radiologia', 'medium', 60, 120.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('2dfa11d7-d834-4b4a-8be1-afcc4e0297e4', '11111111-1111-1111-1111-111111111111', '40908014', NULL, NULL, 'Ultrassom pélvico', 'US pélvico transvaginal', 'ULTRASSOM', NULL, 'radiologia', 'medium', 60, 110.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('1628e987-f2d2-4cc3-a5d1-4e5c83757a38', '11111111-1111-1111-1111-111111111111', '40909011', NULL, NULL, 'Ultrassom obstétrico', 'US morfológico', 'ULTRASSOM', NULL, 'radiologia', 'medium', 60, 130.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('c82f49d1-1811-4ab1-9fa2-94ad45736bcd', '11111111-1111-1111-1111-111111111111', '40910018', NULL, NULL, 'Doppler vascular', 'Doppler arterial/venoso', 'DOPPLER', NULL, 'radiologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('07a43875-9332-4756-8747-60567f0753f6', '11111111-1111-1111-1111-111111111111', '40911015', NULL, NULL, 'Ecocardiograma', 'ECO transtorácico', 'ECOCARDIOGRAMA', NULL, 'radiologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('9676c3dd-b919-4896-bef2-b0f3879b2e78', '11111111-1111-1111-1111-111111111111', '40912012', NULL, NULL, 'Tomografia crânio', 'TC crânio sem contraste', 'TOMOGRAFIA', NULL, 'radiologia', 'medium', 60, 300.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a9c98f24-452f-4254-9a22-592d77e26329', '11111111-1111-1111-1111-111111111111', '40913019', NULL, NULL, 'Tomografia tórax', 'TC tórax alta resolução', 'TOMOGRAFIA', NULL, 'radiologia', 'medium', 60, 350.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('8b0ff2ec-a87f-4eb2-9f37-05dcb093ce31', '11111111-1111-1111-1111-111111111111', '40914016', NULL, NULL, 'Tomografia abdome', 'TC abdome com contraste', 'TOMOGRAFIA', NULL, 'radiologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('de8d4b07-68a6-44a8-9009-e07e4ba3b8ea', '11111111-1111-1111-1111-111111111111', '40915013', NULL, NULL, 'Ressonância crânio', 'RM crânio', 'RESSONANCIA', NULL, 'radiologia', 'medium', 60, 600.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('971b4d07-09cd-4a48-b858-2596b15bff6c', '11111111-1111-1111-1111-111111111111', '40916010', NULL, NULL, 'Ressonância coluna', 'RM coluna lombar', 'RESSONANCIA', NULL, 'radiologia', 'medium', 60, 650.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('492263e4-8334-47f4-9580-0df779730438', '11111111-1111-1111-1111-111111111111', '40917017', NULL, NULL, 'Ressonância joelho', 'RM articular', 'RESSONANCIA', NULL, 'radiologia', 'medium', 60, 700.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('4065ea9f-4159-42cb-8546-a60a17b27d35', '11111111-1111-1111-1111-111111111111', '40918014', NULL, NULL, 'Angiografia', 'Angiografia digital', 'ANGIOGRAFIA', NULL, 'radiologia', 'medium', 60, 800.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('92f21ede-59f1-4b8f-b617-46de7b4f4bc5', '11111111-1111-1111-1111-111111111111', '40919011', NULL, NULL, 'Arteriografia', 'Arteriografia cerebral', 'ANGIOGRAFIA', NULL, 'radiologia', 'medium', 60, 1000.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('ae4714ed-4e9a-4bfe-81b1-4462febeba6c', '11111111-1111-1111-1111-111111111111', '40920018', NULL, NULL, 'Densitometria óssea', 'DEXA', 'DENSITOMETRIA', NULL, 'radiologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('332b8b36-f267-4650-896a-b86a1ededd62', '11111111-1111-1111-1111-111111111111', '40921015', NULL, NULL, 'Cintilografia óssea', 'Cintilografia esqueleto', 'CINTILOGRAFIA', NULL, 'radiologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6fd1d79b-fa1a-46cc-bce4-a71e3f270b37', '11111111-1111-1111-1111-111111111111', '40922012', NULL, NULL, 'Cintilografia tireoide', 'Cintilografia tireoidiana', 'CINTILOGRAFIA', NULL, 'radiologia', 'medium', 60, 350.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('16622bd0-b276-4c90-afe5-e5fd68aeac58', '11111111-1111-1111-1111-111111111111', '40923019', NULL, NULL, 'PET-CT', 'PET-CT oncológico', 'PET', NULL, 'radiologia', 'medium', 60, 2500.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('6896010c-c8d4-4b60-8339-d8926ab41b92', '11111111-1111-1111-1111-111111111111', '40924016', NULL, NULL, 'Urografia', 'Urografia excretora', 'CONTRASTE', NULL, 'radiologia', 'medium', 60, 200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('0aec2fbd-3b6e-4e61-962e-767894d88eb3', '11111111-1111-1111-1111-111111111111', '40925013', NULL, NULL, 'Enema opaco', 'Enema baritado', 'CONTRASTE', NULL, 'radiologia', 'medium', 60, 180.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('83970733-7f6a-47c3-90c0-22e5dd274a80', '11111111-1111-1111-1111-111111111111', '40926010', NULL, NULL, 'Trânsito intestinal', 'Seriografia esôfago', 'CONTRASTE', NULL, 'radiologia', 'medium', 60, 150.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('41d45b73-7642-43a8-8b14-cdf3e3ad99b4', '11111111-1111-1111-1111-111111111111', '40927017', NULL, NULL, 'Histerossalpingografia', 'HSG', 'CONTRASTE', NULL, 'radiologia', 'medium', 60, 250.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('d5d79e85-0e77-4104-912e-8633711542b7', '11111111-1111-1111-1111-111111111111', '40928014', NULL, NULL, 'Punção biópsia', 'Biópsia guiada', 'INTERVENCAO', NULL, 'radiologia', 'medium', 60, 400.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('38717739-8e49-4600-aea5-12c0f2f3dbb4', '11111111-1111-1111-1111-111111111111', '40929011', NULL, NULL, 'Drenagem', 'Drenagem guiada', 'INTERVENCAO', NULL, 'radiologia', 'medium', 60, 500.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00'),
	('a7f33a23-9bea-4bc8-98c3-ad82727ff20f', '11111111-1111-1111-1111-111111111111', '40930018', NULL, NULL, 'Embolização', 'Embolização terapêutica', 'INTERVENCAO', NULL, 'radiologia', 'medium', 60, 1200.00, NULL, false, NULL, NULL, NULL, false, true, '2025-08-31 22:23:49.731599+00', '2025-08-31 22:23:49.731599+00');


--
-- Data for Name: tenant_certificates; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."tenant_certificates" ("id", "tenant_id", "certificate_type", "certificate_name", "certificate_serial", "certificate_subject", "certificate_issuer", "valid_from", "valid_until", "certificate_pfx", "password_hash", "token_serial", "token_label", "use_for_nfse", "use_for_nfe", "active", "last_tested_at", "test_result", "created_at", "updated_at") VALUES
	('316a5866-804e-4d06-950a-d02a63b709e0', '00000000-0000-0000-0000-000000000001', 'A1', 'Certificado Demo A1', 'DEMO123456789', 'CN=VittaSystem Clinical Default:11111111000111', 'CN=AC DEMO, O=ICP-Brasil', '2024-01-01', '2025-12-31', '\x504b030414000000080000000000000000000000000000000000000000', '$2a$10$demopasswordhash', NULL, NULL, true, false, true, NULL, '{}', '2025-08-31 22:23:49.183542+00', '2025-08-31 22:23:49.183542+00');


--
-- Data for Name: nfse_emissions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: notification_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."notification_templates" ("id", "tenant_id", "template_name", "template_type", "category", "subject_template", "message_template", "available_variables", "active", "default_template", "brand_colors", "custom_css", "created_at", "updated_at") VALUES
	('ba4d1e7a-ca53-4083-ac02-78411c0e4d8d', '00000000-0000-0000-0000-000000000001', 'Lembrete Consulta', 'whatsapp', 'appointment', 'Lembrete de Consulta', 'Olá {{patient_name}}! Você tem uma consulta marcada para {{appointment_date}} às {{appointment_time}} com {{professional_name}}. 🦷', '["patient_name", "appointment_date", "appointment_time", "professional_name"]', true, true, '{}', NULL, '2025-09-03 17:50:26.406382+00', '2025-09-03 17:50:26.406382+00'),
	('e17ae081-1db7-47db-b035-a53497f493e7', '00000000-0000-0000-0000-000000000001', 'Cobrança Vencimento', 'email', 'payment', 'Cobrança - Vencimento {{due_date}}', 'Prezado(a) {{customer_name}},<br><br>Informamos que sua cobrança no valor de R$ {{amount}} vence em {{due_date}}.<br><br>Para quitação, acesse: {{payment_link}}', '["customer_name", "amount", "due_date", "payment_link"]', true, true, '{}', NULL, '2025-09-03 17:50:26.406382+00', '2025-09-03 17:50:26.406382+00'),
	('913c9d4e-8332-40d2-b21c-bfb11e106f0a', '00000000-0000-0000-0000-000000000001', 'Alerta Compliance', 'push', 'compliance', 'Alerta Fiscal', 'Atenção: {{obligation_name}} vence em {{days_remaining}} dias.', '["obligation_name", "days_remaining", "due_date"]', true, true, '{}', NULL, '2025-09-03 17:50:26.406382+00', '2025-09-03 17:50:26.406382+00');


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: odontogram_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."odontogram_entries" ("id", "tenant_id", "patient_id", "tooth_number", "surface", "condition", "procedure", "date_recorded", "dentist_id", "created_at", "updated_at") VALUES
	('cbf18c40-1ec8-4f6e-8c8e-634eaaca6ed8', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 11, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('22bbf4b9-a626-49e1-87f0-e9be70b9ad4d', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 12, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('1985c737-b8f5-4a74-8dd5-0a8358e6c8ca', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 13, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('5bead449-578f-4dc7-9564-60f87161bf9c', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 21, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('65e24985-04f9-440d-8bfb-fa5b6c5b42ad', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 22, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('6febd7a3-fb64-4977-a619-3e805e81c5ff', '00000000-0000-0000-0000-000000000001', '87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6', 23, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-08-30', '44444444-4444-4444-4444-444444444444', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('f34b8d5a-3008-4867-bbed-142fd98b8ce6', '00000000-0000-0000-0000-000000000001', '0aece068-3385-4e3f-ad31-370779d9614f', 16, NULL, 'Ausente', 'Dente perdido - candidato a implante', '2025-08-29', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('f886060e-6ca5-451d-80b7-4b68d88800d2', '00000000-0000-0000-0000-000000000001', '0aece068-3385-4e3f-ad31-370779d9614f', 15, 'D', 'Cárie', 'Cárie distal - necessita restauração', '2025-08-29', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('6855ab40-6a36-43f3-93e4-17d6e0433343', '00000000-0000-0000-0000-000000000001', '0aece068-3385-4e3f-ad31-370779d9614f', 17, 'O', 'Restauração', 'Restauração oclusal em amálgama', '2025-08-01', '22222222-2222-2222-2222-222222222222', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('801bc812-b1ab-45b8-92a6-d3feab21f76a', '00000000-0000-0000-0000-000000000001', '53121223-bdf3-46c4-8993-db32fa9b017e', 31, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', '2025-08-30', '66666666-6666-6666-6666-666666666666', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('c76913b1-cd9b-4bb2-907b-7d1d49e2054e', '00000000-0000-0000-0000-000000000001', '53121223-bdf3-46c4-8993-db32fa9b017e', 32, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', '2025-08-30', '66666666-6666-6666-6666-666666666666', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('ce888297-38b7-4af0-9220-52202ebca37a', '00000000-0000-0000-0000-000000000001', '53121223-bdf3-46c4-8993-db32fa9b017e', 41, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', '2025-08-30', '66666666-6666-6666-6666-666666666666', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('80a336f6-e4f7-4e3a-b887-fccaef0b7de9', '00000000-0000-0000-0000-000000000001', '53121223-bdf3-46c4-8993-db32fa9b017e', 42, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', '2025-08-30', '66666666-6666-6666-6666-666666666666', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('59ef7890-f73a-483c-b489-4d0bf2ca12c7', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 11, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('2e6d7e23-17ae-4ca1-93d9-5f52bd4016be', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 12, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('becd78e5-6e36-401f-9caa-eacb80208801', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 13, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('a119e2c7-961a-4504-8a31-edb1ba563114', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 21, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('5748bd88-149e-4c81-8bea-7356ff101ffb', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 22, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('68e0ef47-1a0a-4743-a69f-ee86924fc200', '00000000-0000-0000-0000-000000000001', 'be001506-1373-4692-916a-cb59ed471609', 23, NULL, 'Saudável', 'Avaliação ortodôntica', '2025-09-01', '44444444-4444-4444-4444-444444444444', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('0e733863-c940-4b0d-a060-0ae85a79766b', '00000000-0000-0000-0000-000000000001', '916e8cca-b562-4bee-9dc1-3ec87908a584', 16, NULL, 'Ausente', 'Dente perdido - candidato a implante', '2025-08-31', '22222222-2222-2222-2222-222222222222', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('0962e7c3-99fd-4252-98ea-533a4f29fcda', '00000000-0000-0000-0000-000000000001', '916e8cca-b562-4bee-9dc1-3ec87908a584', 15, 'D', 'Cárie', 'Cárie distal - necessita restauração', '2025-08-31', '22222222-2222-2222-2222-222222222222', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('564e2b7b-9fd6-4de8-b6cf-292859dd195e', '00000000-0000-0000-0000-000000000001', '916e8cca-b562-4bee-9dc1-3ec87908a584', 17, 'O', 'Restauração', 'Restauração oclusal em amálgama', '2025-08-03', '22222222-2222-2222-2222-222222222222', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('eac54194-315c-4d62-aef7-1ae96ebf0b7e', '00000000-0000-0000-0000-000000000001', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', 31, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', '2025-09-01', '66666666-6666-6666-6666-666666666666', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('70de877a-48a5-4eb2-b6c7-f191bab38bd6', '00000000-0000-0000-0000-000000000001', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', 32, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', '2025-09-01', '66666666-6666-6666-6666-666666666666', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('9cee2c77-0fbf-4a7b-882e-93ff0f888111', '00000000-0000-0000-0000-000000000001', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', 41, 'V,L', 'Mobilidade', 'Mobilidade grau I - doença periodontal', '2025-09-01', '66666666-6666-6666-6666-666666666666', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00'),
	('79efd4a2-e6b0-43c7-817d-7b99380b2c61', '00000000-0000-0000-0000-000000000001', '31007b16-0d12-40ab-86e2-d0f3d4585ef5', 42, 'V,L', 'Mobilidade', 'Mobilidade grau II - doença periodontal', '2025-09-01', '66666666-6666-6666-6666-666666666666', '2025-09-02 23:02:59.824472+00', '2025-09-02 23:02:59.824472+00');


--
-- Data for Name: payment_gateway_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."payment_gateway_configurations" ("id", "tenant_id", "provider", "api_key_sandbox", "api_key_production", "environment", "webhook_url", "webhook_secret", "default_payment_methods", "auto_emit_nfse", "pix_expires_minutes", "boleto_expires_days", "boleto_discount_days", "boleto_discount_percentage", "max_installments", "min_installment_value", "active", "last_tested_at", "test_results", "created_at", "updated_at") VALUES
	('5f88beb3-f36f-40a6-9bc0-d8ed6bf08f01', '00000000-0000-0000-0000-000000000001', 'asaas', '$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4', NULL, 'sandbox', 'https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas', '50347433-2025-43f0-a0c9-251684c2d459', '{PIX,BOLETO,CREDIT_CARD}', false, 60, 7, 0, 0.00, 12, 30.00, true, NULL, '{}', '2025-08-31 22:23:49.124803+00', '2025-08-31 22:23:49.124803+00');


--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: performance_metrics; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."quote_items" ("id", "tenant_id", "quote_id", "service_id", "description", "quantity", "unit_price", "discount_percent", "discount_amount", "total_price", "sequence_order", "notes", "created_at") VALUES
	('d388489a-285a-4729-9857-05df8c5d3221', '00000000-0000-0000-0000-000000000001', 'd43cd6cd-ba6c-46cf-9420-13a0ee74d762', 'c4292cdf-f9fe-4da6-8570-be61a1023323', 'Instalação de aparelho ortodôntico fixo', 1, 1800.00, 0.00, 0.00, 1800.00, 1, NULL, '2025-08-31 22:23:48.975277+00'),
	('2f9259a2-e104-4faa-82a6-260f7a1afa8c', '00000000-0000-0000-0000-000000000001', 'd43cd6cd-ba6c-46cf-9420-13a0ee74d762', 'add6cde4-1bcb-4e64-bebf-25ffe0ae68e2', 'Manutenção ortodôntica mensal (24 sessões)', 24, 220.00, 0.00, 0.00, 5280.00, 2, NULL, '2025-08-31 22:23:48.975277+00'),
	('afeb56b5-703a-4dec-9e79-183e60606ea7', '00000000-0000-0000-0000-000000000001', '4b8252a9-01a2-495c-8b07-2d516bc376eb', '21a2f294-8bea-4616-b7a3-200a38b8e584', 'Instalação de aparelho ortodôntico fixo', 1, 1800.00, 0.00, 0.00, 1800.00, 1, NULL, '2025-09-02 23:02:59.824472+00'),
	('34ad863c-84ee-472b-bb62-abd8ef764471', '00000000-0000-0000-0000-000000000001', '4b8252a9-01a2-495c-8b07-2d516bc376eb', 'ccc8e40d-2d1f-459f-8f0e-e6a1f82570cc', 'Manutenção ortodôntica mensal (24 sessões)', 24, 220.00, 0.00, 0.00, 5280.00, 2, NULL, '2025-09-02 23:02:59.824472+00');


--
-- Data for Name: result_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."result_centers" ("id", "tenant_id", "name", "code", "tuss_category", "specialty", "description", "revenue_account_id", "cost_account_id", "profit_margin_target", "manager_id", "service_classification_rules", "active", "created_at") VALUES
	('00114b6e-809e-463a-9716-22f31b96ba06', '11111111-1111-1111-1111-111111111111', 'Centro de Odontologia', 'ODONTO-001', '31', 'odontologia', NULL, NULL, NULL, 0.00, NULL, '[]', true, '2025-08-31 22:23:49.541575+00'),
	('fb175ae0-967b-4845-89b4-73ec4154569f', '11111111-1111-1111-1111-111111111111', 'Centro Médico Geral', 'MED-001', '10', 'medicina', NULL, NULL, NULL, 0.00, NULL, '[]', true, '2025-08-31 22:23:49.541575+00');


--
-- Data for Name: sefaz_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: service_classifications; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: service_material_composition; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: sped_ecd_exports; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: tax_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: tax_periods; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: tenant_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."tenant_settings" ("id", "tenant_id", "business_hours", "appointment_duration_default", "appointment_buffer_minutes", "default_payment_terms", "interest_rate_monthly", "penalty_rate", "odontogram_default_view", "require_treatment_plan", "auto_generate_quotes", "email_notifications", "sms_notifications", "session_timeout_minutes", "require_2fa", "password_expiry_days", "created_at", "updated_at") VALUES
	('ea520a5e-24e4-427a-b36e-472edd07d5a2', '00000000-0000-0000-0000-000000000001', '{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}', 60, 15, 'À vista com 5% desconto ou 30 dias', 2.00, 2.00, 'adult_permanent', true, false, '{"reports": true, "payments": true, "marketing": false, "reminders": true, "appointments": true}', '{"payments": true, "marketing": false, "reminders": true, "appointments": true}', 480, false, 90, '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00');


--
-- Data for Name: treatment_plan_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

INSERT INTO "public"."users" ("id", "email", "created_at", "updated_at") VALUES
	('22222222-2222-2222-2222-222222222222', 'joao.silva@clinicasaojoao.com.br', '2025-08-31 22:23:48.919887+00', '2025-08-31 22:23:48.919887+00'),
	('33333333-3333-3333-3333-333333333333', 'carlos.mendes@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('44444444-4444-4444-4444-444444444444', 'ana.rodrigues@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('55555555-5555-5555-5555-555555555555', 'roberto.silva@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('66666666-6666-6666-6666-666666666666', 'fernanda.lima@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('77777777-7777-7777-7777-777777777777', 'mariana.santos@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00'),
	('88888888-8888-8888-8888-888888888888', 'juliana.costa@clinicasaojoao.com.br', '2025-08-31 22:23:48.975277+00', '2025-08-31 22:23:48.975277+00');


--
-- Data for Name: wizard_atendimentos; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: prefixes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--



--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--



--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('"auth"."refresh_tokens_id_seq"', 1, false);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: supabase_functions_admin
--

SELECT pg_catalog.setval('"supabase_functions"."hooks_id_seq"', 1, false);


--
-- PostgreSQL database dump complete
--

RESET ALL;
