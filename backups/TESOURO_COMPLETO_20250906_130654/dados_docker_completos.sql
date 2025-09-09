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
-- Data for Name: tenants; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

SET SESSION AUTHORIZATION DEFAULT;

ALTER TABLE _realtime.tenants DISABLE TRIGGER ALL;

COPY _realtime.tenants (id, name, external_id, jwt_secret, max_concurrent_users, inserted_at, updated_at, max_events_per_second, postgres_cdc_default, max_bytes_per_second, max_channels_per_client, max_joins_per_second, suspend, jwt_jwks, notify_private_alpha, private_only, migrations_ran) FROM stdin;
8d33a8dd-cce0-4720-af97-1492c407ade1	realtime-dev	realtime-dev	iNjicxc4+llvc9wovDvqymwfnj9teWMlyOIbJ8Fh6j2WNU8CIJ2ZgjR6MUIKqSmeDmvpsKLsZ9jgXJmQPpwL8w==	200	2025-09-06 14:37:24	2025-09-06 14:37:26	100	postgres_cdc_rls	100000	100	100	f	{"keys": [{"k": "c3VwZXItc2VjcmV0LWp3dC10b2tlbi13aXRoLWF0LWxlYXN0LTMyLWNoYXJhY3RlcnMtbG9uZw", "kty": "oct"}]}	f	f	62
\.


ALTER TABLE _realtime.tenants ENABLE TRIGGER ALL;

--
-- Data for Name: extensions; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE _realtime.extensions DISABLE TRIGGER ALL;

COPY _realtime.extensions (id, type, settings, tenant_external_id, inserted_at, updated_at) FROM stdin;
616dbac0-e3d9-4b50-b17f-f2e3eaf11a87	postgres_cdc_rls	{"region": "us-east-1", "db_host": "YJOOKq3dby8RLhiBN0rNlgRSXJh2dVausG7nZOyd7+I=", "db_name": "sWBpZNdjggEPTQVlI52Zfw==", "db_port": "+enMDFi1J/3IrrquHHwUmA==", "db_user": "uxbEq/zz8DXVD53TOI1zmw==", "slot_name": "supabase_realtime_replication_slot", "db_password": "sWBpZNdjggEPTQVlI52Zfw==", "publication": "supabase_realtime", "ssl_enforced": false, "poll_interval_ms": 100, "poll_max_changes": 100, "poll_max_record_bytes": 1048576}	realtime-dev	2025-09-06 14:37:24	2025-09-06 14:37:24
\.


ALTER TABLE _realtime.extensions ENABLE TRIGGER ALL;

--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: _realtime; Owner: supabase_admin
--

ALTER TABLE _realtime.schema_migrations DISABLE TRIGGER ALL;

COPY _realtime.schema_migrations (version, inserted_at) FROM stdin;
20210706140551	2025-09-06 14:37:16
20220329161857	2025-09-06 14:37:16
20220410212326	2025-09-06 14:37:17
20220506102948	2025-09-06 14:37:17
20220527210857	2025-09-06 14:37:17
20220815211129	2025-09-06 14:37:17
20220815215024	2025-09-06 14:37:17
20220818141501	2025-09-06 14:37:17
20221018173709	2025-09-06 14:37:17
20221102172703	2025-09-06 14:37:17
20221223010058	2025-09-06 14:37:17
20230110180046	2025-09-06 14:37:17
20230810220907	2025-09-06 14:37:17
20230810220924	2025-09-06 14:37:17
20231024094642	2025-09-06 14:37:17
20240306114423	2025-09-06 14:37:17
20240418082835	2025-09-06 14:37:17
20240625211759	2025-09-06 14:37:17
20240704172020	2025-09-06 14:37:17
20240902173232	2025-09-06 14:37:17
20241106103258	2025-09-06 14:37:17
20250424203323	2025-09-06 14:37:17
\.


ALTER TABLE _realtime.schema_migrations ENABLE TRIGGER ALL;

--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.audit_log_entries DISABLE TRIGGER ALL;

COPY auth.audit_log_entries (instance_id, id, payload, created_at, ip_address) FROM stdin;
\.


ALTER TABLE auth.audit_log_entries ENABLE TRIGGER ALL;

--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.flow_state DISABLE TRIGGER ALL;

COPY auth.flow_state (id, user_id, auth_code, code_challenge_method, code_challenge, provider_type, provider_access_token, provider_refresh_token, created_at, updated_at, authentication_method, auth_code_issued_at) FROM stdin;
\.


ALTER TABLE auth.flow_state ENABLE TRIGGER ALL;

--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.users DISABLE TRIGGER ALL;

COPY auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, invited_at, confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at, email_change_token_new, email_change, email_change_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at, phone, phone_confirmed_at, phone_change, phone_change_token, phone_change_sent_at, email_change_token_current, email_change_confirm_status, banned_until, reauthentication_token, reauthentication_sent_at, is_sso_user, deleted_at, is_anonymous) FROM stdin;
\N	22222222-2222-2222-2222-222222222222	\N	\N	joao.silva@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	33333333-3333-3333-3333-333333333333	\N	\N	carlos.mendes@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	44444444-4444-4444-4444-444444444444	\N	\N	ana.rodrigues@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	55555555-5555-5555-5555-555555555555	\N	\N	roberto.silva@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	66666666-6666-6666-6666-666666666666	\N	\N	fernanda.lima@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	77777777-7777-7777-7777-777777777777	\N	\N	mariana.santos@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	88888888-8888-8888-8888-888888888888	\N	\N	juliana.costa@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	00000000-0000-0000-0000-000000000001	\N	authenticated	admin@demo.local	$2a$10$admin123hashedpasswordhere	2025-09-02 23:03:16.17561+00	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"provider": "email", "providers": ["email"]}	{"name": "Admin VittaSystem", "role": "ADMIN", "tenant_id": "00000000-0000-0000-0000-000000000001"}	f	2025-09-02 23:03:16.17561+00	2025-09-02 23:03:16.17561+00	\N	\N			\N		0	\N		\N	f	\N	f
\.


ALTER TABLE auth.users ENABLE TRIGGER ALL;

--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.identities DISABLE TRIGGER ALL;

COPY auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, id) FROM stdin;
\.


ALTER TABLE auth.identities ENABLE TRIGGER ALL;

--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.instances DISABLE TRIGGER ALL;

COPY auth.instances (id, uuid, raw_base_config, created_at, updated_at) FROM stdin;
\.


ALTER TABLE auth.instances ENABLE TRIGGER ALL;

--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sessions DISABLE TRIGGER ALL;

COPY auth.sessions (id, user_id, created_at, updated_at, factor_id, aal, not_after, refreshed_at, user_agent, ip, tag) FROM stdin;
\.


ALTER TABLE auth.sessions ENABLE TRIGGER ALL;

--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_amr_claims DISABLE TRIGGER ALL;

COPY auth.mfa_amr_claims (session_id, created_at, updated_at, authentication_method, id) FROM stdin;
\.


ALTER TABLE auth.mfa_amr_claims ENABLE TRIGGER ALL;

--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_factors DISABLE TRIGGER ALL;

COPY auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret, phone, last_challenged_at, web_authn_credential, web_authn_aaguid) FROM stdin;
\.


ALTER TABLE auth.mfa_factors ENABLE TRIGGER ALL;

--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.mfa_challenges DISABLE TRIGGER ALL;

COPY auth.mfa_challenges (id, factor_id, created_at, verified_at, ip_address, otp_code, web_authn_session_data) FROM stdin;
\.


ALTER TABLE auth.mfa_challenges ENABLE TRIGGER ALL;

--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.one_time_tokens DISABLE TRIGGER ALL;

COPY auth.one_time_tokens (id, user_id, token_type, token_hash, relates_to, created_at, updated_at) FROM stdin;
\.


ALTER TABLE auth.one_time_tokens ENABLE TRIGGER ALL;

--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.refresh_tokens DISABLE TRIGGER ALL;

COPY auth.refresh_tokens (instance_id, id, token, user_id, revoked, created_at, updated_at, parent, session_id) FROM stdin;
\.


ALTER TABLE auth.refresh_tokens ENABLE TRIGGER ALL;

--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_providers DISABLE TRIGGER ALL;

COPY auth.sso_providers (id, resource_id, created_at, updated_at) FROM stdin;
\.


ALTER TABLE auth.sso_providers ENABLE TRIGGER ALL;

--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_providers DISABLE TRIGGER ALL;

COPY auth.saml_providers (id, sso_provider_id, entity_id, metadata_xml, metadata_url, attribute_mapping, created_at, updated_at, name_id_format) FROM stdin;
\.


ALTER TABLE auth.saml_providers ENABLE TRIGGER ALL;

--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.saml_relay_states DISABLE TRIGGER ALL;

COPY auth.saml_relay_states (id, sso_provider_id, request_id, for_email, redirect_to, created_at, updated_at, flow_state_id) FROM stdin;
\.


ALTER TABLE auth.saml_relay_states ENABLE TRIGGER ALL;

--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.schema_migrations DISABLE TRIGGER ALL;

COPY auth.schema_migrations (version) FROM stdin;
20171026211738
20171026211808
20171026211834
20180103212743
20180108183307
20180119214651
20180125194653
00
20210710035447
20210722035447
20210730183235
20210909172000
20210927181326
20211122151130
20211124214934
20211202183645
20220114185221
20220114185340
20220224000811
20220323170000
20220429102000
20220531120530
20220614074223
20220811173540
20221003041349
20221003041400
20221011041400
20221020193600
20221021073300
20221021082433
20221027105023
20221114143122
20221114143410
20221125140132
20221208132122
20221215195500
20221215195800
20221215195900
20230116124310
20230116124412
20230131181311
20230322519590
20230402418590
20230411005111
20230508135423
20230523124323
20230818113222
20230914180801
20231027141322
20231114161723
20231117164230
20240115144230
20240214120130
20240306115329
20240314092811
20240427152123
20240612123726
20240729123726
20240802193726
20240806073726
20241009103726
\.


ALTER TABLE auth.schema_migrations ENABLE TRIGGER ALL;

--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--

ALTER TABLE auth.sso_domains DISABLE TRIGGER ALL;

COPY auth.sso_domains (id, sso_provider_id, domain, created_at, updated_at) FROM stdin;
\.


ALTER TABLE auth.sso_domains ENABLE TRIGGER ALL;

--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.tenants DISABLE TRIGGER ALL;

COPY public.tenants (id, name, cnpj, plan, limits, onboarding_completed, cro_clinic, responsible_dentist_cro, anvisa_license, specialty_focus, operating_hours, address, phone, email, website, ie, im, cnae, tax_regime, active, created_at, updated_at) FROM stdin;
11111111-1111-1111-1111-111111111111	Clínica Demo	00000000000000	starter	{"dentists": 1, "patients": 50}	t				{""}	null	null	(11) 3000-0000	contato@clinica.demo					SIMPLES_NACIONAL	t	2025-08-31 21:52:08.069966+00	2025-08-31 21:52:08.069966+00
00000000-0000-0000-0000-000000000001	VittaSystem Clinical Default	12345678000190	professional	{"dentists": 10, "patients": 500, "appointments_month": 1000}	t	CRO-SP-CLINIC-001	CRO-SP-12345		{"Odontologia Geral",Ortodontia,Implantodontia,Periodontia}	{"friday": {"end": "18:00", "start": "08:00", "active": true}, "monday": {"end": "18:00", "start": "08:00", "active": true}, "sunday": {"end": "00:00", "start": "00:00", "active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true}, "wednesday": {"end": "18:00", "start": "08:00", "active": true}}	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123", "complement": "Sala 101", "neighborhood": "Centro"}	(11) 99999-9999	contato@demo.local	www.demo.local	123456789123		8630501	SIMPLES_NACIONAL	t	2025-08-31 21:52:07.195816+00	2025-08-31 21:52:07.195816+00
\.


ALTER TABLE public.tenants ENABLE TRIGGER ALL;

--
-- Data for Name: chart_of_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.chart_of_accounts DISABLE TRIGGER ALL;

COPY public.chart_of_accounts (id, tenant_id, code, name, type, nature, class, parent_id, level, accepts_entry, active, created_at, updated_at) FROM stdin;
0cbe3f36-2e3b-4fd5-aaca-5a89a5e9fc9f	00000000-0000-0000-0000-000000000001	1	ATIVO	SINTETICA	DEBITO	ATIVO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
56e4a38d-fa77-4eda-a3f1-f2519b3cda36	00000000-0000-0000-0000-000000000001	1.1	ATIVO CIRCULANTE	SINTETICA	DEBITO	ATIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0541072d-e6f7-4b4e-9e63-cf21caaa0197	00000000-0000-0000-0000-000000000001	1.1.01	DISPONIBILIDADES	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f22b4a8c-4aed-4cb8-8b27-578728b8c082	00000000-0000-0000-0000-000000000001	1.1.01.01	Caixa	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
532271c8-cb6e-4ed5-a326-ea30dddb9ffc	00000000-0000-0000-0000-000000000001	1.1.01.02	Bancos Conta Movimento	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
6b1b9869-4cfc-4267-9bbf-11644a836ae9	00000000-0000-0000-0000-000000000001	1.1.01.03	Aplicações Financeiras de Liquidez Imediata	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
74a874d3-ea96-4ee4-a12f-31ebe3f73733	00000000-0000-0000-0000-000000000001	1.1.02	DIREITOS REALIZÁVEIS NO CURSO DO EXERCÍCIO SEGUINTE	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
852a795c-87cd-4b29-8c0c-e8d4d2ef0944	00000000-0000-0000-0000-000000000001	1.1.02.01	Clientes	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
caebb2fd-b191-4816-9b68-fc3c46559ee9	00000000-0000-0000-0000-000000000001	1.1.02.02	Duplicatas a Receber	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
00ebd857-d49a-4257-8b87-794d034212ba	00000000-0000-0000-0000-000000000001	1.1.02.03	Provisão para Créditos de Liquidação Duvidosa	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cfd43e60-f864-47d6-b26a-95bfdd085257	00000000-0000-0000-0000-000000000001	1.1.02.04	Adiantamentos a Fornecedores	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
31663f30-faaa-4930-8fa5-6ba57f2922a8	00000000-0000-0000-0000-000000000001	1.1.02.05	Impostos a Recuperar	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
318c92ab-90b2-4b95-8dcb-e3bdf46afba5	00000000-0000-0000-0000-000000000001	1.1.03	ESTOQUES	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
4177a469-1399-483f-8055-7535fe2bf8ba	00000000-0000-0000-0000-000000000001	1.1.03.01	Materiais Odontológicos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
9963adae-cbce-4fcf-ab2f-76134291ac76	00000000-0000-0000-0000-000000000001	1.1.03.02	Medicamentos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a022d93e-948d-4641-9301-e8cee4626d78	00000000-0000-0000-0000-000000000001	1.1.03.03	Material de Expediente	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
82e6e81d-ff91-4f75-ab8d-83b3a25a8285	00000000-0000-0000-0000-000000000001	1.2	ATIVO NÃO CIRCULANTE	SINTETICA	DEBITO	ATIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c5dbb357-4622-4214-954c-971588a79370	00000000-0000-0000-0000-000000000001	1.2.01	REALIZÁVEL A LONGO PRAZO	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c8602343-6863-4f7e-b30f-31291c26188e	00000000-0000-0000-0000-000000000001	1.2.01.01	Títulos a Receber a Longo Prazo	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bb25c9b0-7bfe-4278-9b0f-f4de4fed164a	00000000-0000-0000-0000-000000000001	1.2.02	INVESTIMENTOS	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3f66b71a-aab4-482c-8668-77adf0cdf272	00000000-0000-0000-0000-000000000001	1.2.02.01	Participações em Outras Empresas	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e04fa782-008d-4ca1-9222-de20e1f509d1	00000000-0000-0000-0000-000000000001	1.2.03	IMOBILIZADO	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ab624793-0129-44ce-98c7-c471ca8a650a	00000000-0000-0000-0000-000000000001	1.2.03.01	Equipamentos Odontológicos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
45ef7182-720f-4f8e-a484-27a9157adccc	00000000-0000-0000-0000-000000000001	1.2.03.02	Móveis e Utensílios	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cd991a67-e960-471e-8501-774ce505f07c	00000000-0000-0000-0000-000000000001	1.2.03.03	Veículos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3b453516-a978-49ce-8990-e0d6ce021f0d	00000000-0000-0000-0000-000000000001	1.2.03.04	Computadores e Periféricos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
02233aca-acb7-4ab3-89d1-674dc76ca17e	00000000-0000-0000-0000-000000000001	1.2.03.05	Depreciação Acumulada - Equipamentos	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
446f12b7-287d-4220-aa1c-918859fa2c15	00000000-0000-0000-0000-000000000001	1.2.03.06	Depreciação Acumulada - Móveis	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b8b7823a-a4df-45cf-9bff-54ec0bd4ad1f	00000000-0000-0000-0000-000000000001	2	PASSIVO	SINTETICA	CREDITO	PASSIVO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f7950c10-1aaa-481d-93e0-7c2d98c3fb97	00000000-0000-0000-0000-000000000001	2.1	PASSIVO CIRCULANTE	SINTETICA	CREDITO	PASSIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1fa5bdce-590d-495f-9e16-0f8e8de2492a	00000000-0000-0000-0000-000000000001	2.1.01	OBRIGAÇÕES TRABALHISTAS	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3a60c108-002d-4f73-b223-c92db554b54b	00000000-0000-0000-0000-000000000001	2.1.01.01	Salários a Pagar	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
de86b4b0-6207-4246-9406-0b2c6fbcedb0	00000000-0000-0000-0000-000000000001	2.1.01.02	INSS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
220fb2f8-56ee-4043-83f8-6e9b9654f433	00000000-0000-0000-0000-000000000001	2.1.01.03	FGTS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
188ccf8b-a71b-4b19-9206-ef2ff4abdd07	00000000-0000-0000-0000-000000000001	2.1.02	OBRIGAÇÕES FISCAIS	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
45cf9e11-1a79-4723-9357-3246ac85c5b1	00000000-0000-0000-0000-000000000001	2.1.02.01	ICMS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bc7fa5c1-e41d-417a-8aa9-87f9eb33cfbe	00000000-0000-0000-0000-000000000001	2.1.02.02	ISS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
5f3cc90f-faa1-42ef-b039-60291045253d	00000000-0000-0000-0000-000000000001	2.1.02.03	Simples Nacional a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
51a98554-59c1-401f-b0c2-a6c3904c8f5d	00000000-0000-0000-0000-000000000001	2.1.03	CONTAS A PAGAR	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cd37de6d-9491-4dac-b16e-4104176d2bc3	00000000-0000-0000-0000-000000000001	2.1.03.01	Fornecedores	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d7fd89f4-40f9-4f3a-8087-2592d0d200c8	00000000-0000-0000-0000-000000000001	2.1.03.02	Duplicatas a Pagar	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
5ad83a9b-c0b3-4687-ab0f-e9d6e56c56f7	00000000-0000-0000-0000-000000000001	2.1.03.03	Empréstimos e Financiamentos	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8779bdf9-adb5-4d38-b2a4-15e9bb515d65	00000000-0000-0000-0000-000000000001	3	PATRIMÔNIO LÍQUIDO	SINTETICA	CREDITO	PATRIMONIO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ca0e6b3d-425f-400a-8666-92f494293467	00000000-0000-0000-0000-000000000001	3.1	CAPITAL SOCIAL	SINTETICA	CREDITO	PATRIMONIO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
78ac0d1d-f79b-49be-af58-1d16ce917694	00000000-0000-0000-0000-000000000001	3.1.01	Capital Social Subscrito	ANALITICA	CREDITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
04d288e1-8630-4418-a946-06efd1e88e03	00000000-0000-0000-0000-000000000001	3.1.02	Capital Social a Integralizar	ANALITICA	DEBITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0cb8b995-52ad-4767-9faa-f8b7520a1be5	00000000-0000-0000-0000-000000000001	3.2	RESERVAS	SINTETICA	CREDITO	PATRIMONIO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e91a1a65-5e1a-40f4-9ade-a72130b0cb0d	00000000-0000-0000-0000-000000000001	3.2.01	Reservas de Lucros	ANALITICA	CREDITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1f351910-aa9b-4f80-9d72-1d1e0306aac7	00000000-0000-0000-0000-000000000001	3.3	LUCROS OU PREJUÍZOS ACUMULADOS	ANALITICA	CREDITO	PATRIMONIO	\N	2	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cde5e190-7bbe-4040-af7c-b73d0068d97e	00000000-0000-0000-0000-000000000001	4	RECEITAS	SINTETICA	CREDITO	RECEITA	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c547ef26-6215-4116-98e7-95a11e1652cc	00000000-0000-0000-0000-000000000001	4.1	RECEITA BRUTA	SINTETICA	CREDITO	RECEITA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e7b090a8-8695-44ee-977d-8ebb9187e118	00000000-0000-0000-0000-000000000001	4.1.01	RECEITA DE SERVIÇOS	SINTETICA	CREDITO	RECEITA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f8fe0c93-090b-403c-aa6f-dacf2b679a29	00000000-0000-0000-0000-000000000001	4.1.01.01	Consultas Odontológicas	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
37b83ca2-a0b7-410f-a3d6-b9a5f4c966f4	00000000-0000-0000-0000-000000000001	4.1.01.02	Procedimentos Odontológicos	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b937f24a-79f3-4910-b5fb-a62f38d694c8	00000000-0000-0000-0000-000000000001	4.1.01.03	Tratamentos Ortodônticos	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
fbbb1bae-e459-4a24-b3e4-308027747a03	00000000-0000-0000-0000-000000000001	4.1.01.04	Implantes Dentários	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
71a6662d-7064-43e4-8d24-e73545c48109	00000000-0000-0000-0000-000000000001	4.1.01.05	Próteses Dentárias	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bf8a05d0-1a5c-46b3-8fdf-b1f6b929626a	00000000-0000-0000-0000-000000000001	4.2	DEDUÇÕES DA RECEITA BRUTA	SINTETICA	DEBITO	RECEITA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
142f3e8e-aece-4c3c-bda5-3a2624f3f647	00000000-0000-0000-0000-000000000001	4.2.01	Impostos sobre Serviços	ANALITICA	DEBITO	RECEITA	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13d3f6a3-dba5-431d-a7c8-1a176057ffe2	00000000-0000-0000-0000-000000000001	4.2.02	Descontos Concedidos	ANALITICA	DEBITO	RECEITA	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13e3f953-b30a-4836-8635-75c095dd2baf	00000000-0000-0000-0000-000000000001	5	DESPESAS	SINTETICA	DEBITO	DESPESA	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ce063680-208a-4ae9-813a-bc5f90b4f28b	00000000-0000-0000-0000-000000000001	5.1	DESPESAS OPERACIONAIS	SINTETICA	DEBITO	DESPESA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8c811830-adb7-49cf-a801-e75eddeb4adc	00000000-0000-0000-0000-000000000001	5.1.01	DESPESAS COM PESSOAL	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83494a49-25ba-42d5-9a99-30649335e968	00000000-0000-0000-0000-000000000001	5.1.01.01	Salários e Ordenados	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d67139e2-c95e-44bc-9818-3532993cb455	00000000-0000-0000-0000-000000000001	5.1.01.02	Encargos Sociais	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
12f312a3-22cd-4906-a0a3-6a2dc60a4250	00000000-0000-0000-0000-000000000001	5.1.01.03	Benefícios	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b9373155-b042-4efd-9056-e56ed07c0039	00000000-0000-0000-0000-000000000001	5.1.02	DESPESAS GERAIS E ADMINISTRATIVAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
2bd191de-e84f-4a0e-a923-ba2688e4563f	00000000-0000-0000-0000-000000000001	5.1.02.01	Aluguel	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
eb660765-0588-45d0-99d8-dec328d8c2c8	00000000-0000-0000-0000-000000000001	5.1.02.02	Energia Elétrica	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a13e77cc-7291-4a61-af02-8d664aca3830	00000000-0000-0000-0000-000000000001	5.1.02.03	Telefone e Internet	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e966a04c-2b61-417b-aec1-0a3d881adfca	00000000-0000-0000-0000-000000000001	5.1.02.04	Material de Expediente	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
75a576d7-2652-4fd4-8fb9-2553892e5cbf	00000000-0000-0000-0000-000000000001	5.1.02.05	Material de Limpeza	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d38fc26d-8c80-484d-8684-a12288c7cfb3	00000000-0000-0000-0000-000000000001	5.1.02.06	Manutenção e Conservação	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83bd1b49-6129-45ab-a769-def8eb1eee20	00000000-0000-0000-0000-000000000001	5.1.02.07	Seguros	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13f8d0c2-0b0a-4a25-a07e-a4354304e4d9	00000000-0000-0000-0000-000000000001	5.1.03	DESPESAS COM MATERIAIS ODONTOLÓGICOS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
645880cb-2163-4dc7-8bd8-307ebe8359c4	00000000-0000-0000-0000-000000000001	5.1.03.01	Materiais de Consumo	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8014fd69-024f-4c64-a519-c4d7e94bf1dc	00000000-0000-0000-0000-000000000001	5.1.03.02	Medicamentos	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bd9eaa2b-6d84-49a1-9ba2-c89d69bfa91e	00000000-0000-0000-0000-000000000001	5.1.03.03	Próteses e Laboratório	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
55296677-8546-40f6-ba5e-4c419b3aa63a	00000000-0000-0000-0000-000000000001	5.1.04	DESPESAS TRIBUTÁRIAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0b043ad8-0ab1-44b6-a90d-5bf871669c93	00000000-0000-0000-0000-000000000001	5.1.04.01	Simples Nacional	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
7e5330dd-5f30-4932-88e9-c1bc5fa4f361	00000000-0000-0000-0000-000000000001	5.1.04.02	ISS	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
54636c1d-64a2-413c-b878-126e8f4103de	00000000-0000-0000-0000-000000000001	5.1.05	DESPESAS FINANCEIRAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8bd8712f-2819-461a-a370-1f4ab26eb4b3	00000000-0000-0000-0000-000000000001	5.1.05.01	Juros Passivos	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3d8b612e-d43d-49ce-a47b-e7d4d57e2bf9	00000000-0000-0000-0000-000000000001	5.1.05.02	Tarifas Bancárias	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f717837d-a257-4042-a077-2c592d912839	00000000-0000-0000-0000-000000000001	5.1.06	OUTRAS DESPESAS OPERACIONAIS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a8596d20-99ac-43a8-956d-ce0e3129cc5d	00000000-0000-0000-0000-000000000001	5.1.06.01	Depreciações	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cb4825ee-74a9-43de-8126-552f83d4f6c7	00000000-0000-0000-0000-000000000001	5.1.06.02	Perdas com Clientes	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


ALTER TABLE public.chart_of_accounts ENABLE TRIGGER ALL;

--
-- Data for Name: cost_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.cost_centers DISABLE TRIGGER ALL;

COPY public.cost_centers (id, tenant_id, code, name, description, parent_id, active, created_at, updated_at) FROM stdin;
48d7c4f9-f106-4e40-9713-71bf475f7e50	00000000-0000-0000-0000-000000000001	001	Administrativo	Despesas administrativas e gerenciais da clínica	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
11d3bc3c-7871-4034-885e-876dac0a82c0	00000000-0000-0000-0000-000000000001	002	Consultório 1	Atendimentos e procedimentos do consultório principal	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f215d5a1-5df7-4548-b010-ec3bbeb7a75a	00000000-0000-0000-0000-000000000001	003	Consultório 2	Atendimentos e procedimentos do consultório secundário	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
dd3e80b3-d0a5-472b-9fda-b19b50e282ed	00000000-0000-0000-0000-000000000001	004	Ortodontia	Centro de custo específico para tratamentos ortodônticos	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
2556c72a-b7ea-42b8-a2dc-f24fd0936527	00000000-0000-0000-0000-000000000001	005	Implantodontia	Centro de custo para implantes e cirurgias	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a5ae6c89-701e-4114-8bfb-b220d1955c3c	00000000-0000-0000-0000-000000000001	006	Laboratório	Despesas com próteses e laboratório externo	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
42a8cfbe-c5a2-4163-a79d-732880f67c1a	00000000-0000-0000-0000-000000000001	007	Radiologia	Exames radiológicos e de imagem	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
805c65fa-c92b-4e8a-b912-308d8c6809e2	00000000-0000-0000-0000-000000000001	008	Marketing	Campanhas publicitárias e marketing digital	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
fb7c33a4-5102-4f95-a633-b07b4b355531	00000000-0000-0000-0000-000000000001	009	Tecnologia	Sistemas, software e equipamentos de TI	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ebe88df7-885d-4a5b-9b46-825c604fb90c	00000000-0000-0000-0000-000000000001	010	Manutenção	Manutenção de equipamentos e infraestrutura	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


ALTER TABLE public.cost_centers ENABLE TRIGGER ALL;

--
-- Data for Name: account_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.account_balances DISABLE TRIGGER ALL;

COPY public.account_balances (id, tenant_id, account_id, cost_center_id, balance_date, beginning_balance, debit_total, credit_total, ending_balance, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.account_balances ENABLE TRIGGER ALL;

--
-- Data for Name: accounting_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.accounting_rules DISABLE TRIGGER ALL;

COPY public.accounting_rules (id, tenant_id, trigger_event, event_conditions, rule_name, rule_description, journal_entries, active, priority, created_at, updated_at) FROM stdin;
85e5b061-8065-49a0-8049-15ae136e42c5	00000000-0000-0000-0000-000000000001	payment_received	{}	Recebimento de Serviços	Lançamento de recebimento de prestação de serviços	[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]	t	1	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
6ecd06b0-a03c-405d-94d4-c94d2c7a01a5	00000000-0000-0000-0000-000000000001	payment_made	{}	Pagamento Fornecedor	Pagamento de compras/fornecedores	[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]	t	2	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
04f25744-c36d-4d86-b858-bae186af3496	00000000-0000-0000-0000-000000000001	nfse_issued	{}	Emissão NFS-e	Reconhecimento de receita pela emissão da NFS-e	[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]	t	3	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
d9695a27-42e6-48c1-b63e-b94de0a2fd42	00000000-0000-0000-0000-000000000001	payment_received	{}	Recebimento de Serviços	Lançamento de recebimento de prestação de serviços	[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]	t	1	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
5e918a26-d22f-41d3-be06-b18e5d0b50e4	00000000-0000-0000-0000-000000000001	payment_made	{}	Pagamento Fornecedor	Pagamento de compras/fornecedores	[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]	t	2	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
267eab71-7812-4b9b-84df-64741ed6a54c	00000000-0000-0000-0000-000000000001	nfse_issued	{}	Emissão NFS-e	Reconhecimento de receita pela emissão da NFS-e	[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]	t	3	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
\.


ALTER TABLE public.accounting_rules ENABLE TRIGGER ALL;

--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.profiles DISABLE TRIGGER ALL;

COPY public.profiles (id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state, specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email, address, active, created_at, updated_at, professional_type, module_permissions, status) FROM stdin;
33333333-3333-3333-3333-333333333333	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 3	admin	dentist	CRO-SP-54321	SP	{"Odontologia Geral","Clínica Geral",Urgências}	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	180.00	15.00	98765432100	(11) 98888-7777	dentista3@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}	active
22222222-2222-2222-2222-222222222222	00000000-0000-0000-0000-000000000001	Admin	Sistema Demo	ADMIN	dentist	CRO-SP-12345	SP	{"Odontologia Geral",Ortodontia,Implantodontia}	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	150.00	12.00	12345678901	(11) 99999-9999	admin@demo.local	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	dentist	{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}	active
44444444-4444-4444-4444-444444444444	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 4	professional	dentist	CRO-SP-11111	SP	{Ortodontia,"Ortopedia Facial",Alinhadores}	{"friday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	220.00	18.00	11122233344	(11) 97777-6666	dentista4@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}	active
55555555-5555-5555-5555-555555555555	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 5	professional	dentist	CRO-SP-22222	SP	{Implantodontia,"Cirurgia Oral","Enxertos Ósseos"}	{"friday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"active": false}, "thursday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	280.00	20.00	22233344455	(11) 96666-5555	dentista5@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}	active
66666666-6666-6666-6666-666666666666	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 6	professional	dentist	CRO-SP-33333	SP	{Periodontia,"Cirurgia Periodontal","Enxertos Gengivais"}	{"friday": {"end": "20:00", "start": "14:00", "active": true}, "monday": {"end": "20:00", "start": "14:00", "active": true}, "sunday": {"active": false}, "tuesday": {"end": "20:00", "start": "14:00", "active": true}, "saturday": {"end": "14:00", "start": "08:00", "active": true}, "thursday": {"end": "20:00", "start": "14:00", "active": true}, "wednesday": {"end": "20:00", "start": "14:00", "active": true}}	200.00	16.00	33344455566	(11) 95555-4444	dentista6@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes"], "management": []}	active
77777777-7777-7777-7777-777777777777	00000000-0000-0000-0000-000000000001	Auxiliar	Demo 7	assistant	assistant	ASB-SP-001	SP	{"Auxiliar de Saúde Bucal",Instrumentação,Esterilização}	{"friday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "13:00", "start": "07:00", "active": true}, "thursday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	35.00	5.00	44455566677	(11) 94444-3333	auxiliar@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	assistant	{"clinical": ["appointments", "patients"], "financial": [], "management": []}	active
88888888-8888-8888-8888-888888888888	00000000-0000-0000-0000-000000000001	Secretária	Demo 8	receptionist	receptionist	\N	SP	{"Atendimento ao Cliente",Agendamento,Financeiro}	{"friday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:30", "start": "07:30", "active": true}, "thursday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	25.00	3.00	55566677788	(11) 93333-2222	secretaria@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	receptionist	{"clinical": ["appointments", "patients"], "financial": ["accounts_receivable", "cash_flow"], "management": []}	active
\.


ALTER TABLE public.profiles ENABLE TRIGGER ALL;

--
-- Data for Name: accounting_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.accounting_entries DISABLE TRIGGER ALL;

COPY public.accounting_entries (id, tenant_id, entry_number, entry_date, description, total_debit, total_credit, entry_type, source_type, source_id, status, observations, created_by, created_at, updated_at, source_reference_type, source_reference_id, generated_by_rule_id, posted_at, posted_by) FROM stdin;
\.


ALTER TABLE public.accounting_entries ENABLE TRIGGER ALL;

--
-- Data for Name: accounting_entry_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.accounting_entry_lines DISABLE TRIGGER ALL;

COPY public.accounting_entry_lines (id, tenant_id, accounting_entry_id, line_number, account_id, cost_center_id, debit_amount, credit_amount, line_description, created_at) FROM stdin;
\.


ALTER TABLE public.accounting_entry_lines ENABLE TRIGGER ALL;

--
-- Data for Name: financial_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.financial_categories DISABLE TRIGGER ALL;

COPY public.financial_categories (id, tenant_id, name, type, description, active, created_at, updated_at) FROM stdin;
d045433d-c225-4f58-b1c6-5cf59b66f356	00000000-0000-0000-0000-000000000001	Consultas Odontológicas	RECEITA	Receitas de consultas e avaliações	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
77a9d3a3-99f5-4277-8def-824e707de372	00000000-0000-0000-0000-000000000001	Manutenção Equipamentos	DESPESA	Manutenção preventiva e corretiva	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e3deb97a-5377-4986-9208-ddbcfca28571	00000000-0000-0000-0000-000000000001	Aluguel e Condomínio	DESPESA	Despesas com instalações	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
72238c38-b33e-4d98-92db-39e312d4ca79	00000000-0000-0000-0000-000000000001	Estética Dental	RECEITA	Clareamentos, facetas e procedimentos estéticos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c231f196-5071-4f20-826e-9457b4dba8f1	00000000-0000-0000-0000-000000000001	Ortodontia	RECEITA	Aparelhos ortodônticos e manutenções	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
82dab087-16cb-4b5c-9447-a3733eff7b6b	00000000-0000-0000-0000-000000000001	Utilities	DESPESA	Energia, água, telefone e internet	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
834e3bac-2337-4c48-a21c-971fb6f75470	00000000-0000-0000-0000-000000000001	Procedimentos Cirúrgicos	RECEITA	Extrações, implantes e cirurgias	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83876fd8-9837-4da9-8084-a6cc250eda6d	00000000-0000-0000-0000-000000000001	Laboratório Externo	DESPESA	Próteses e trabalhos de laboratório	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1d7472ae-4c76-45e7-a9a3-17ffa986415d	00000000-0000-0000-0000-000000000001	Medicamentos	DESPESA	Anestésicos, antibióticos e medicamentos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
9c305ed0-5949-4add-8a42-bfe4f2af4d08	00000000-0000-0000-0000-000000000001	Despesas Bancárias	DESPESA	Tarifas e juros bancários	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
593fb152-5334-45a2-b2af-f0ce5b083c13	00000000-0000-0000-0000-000000000001	Periodontia	RECEITA	Tratamentos gengivais e periodontais	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
893936d7-70d7-4f28-bcaf-8eb379a18735	00000000-0000-0000-0000-000000000001	Materiais Odontológicos	DESPESA	Compra de materiais de consumo	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
15598fb0-d748-4da0-80f8-d163872d7c97	00000000-0000-0000-0000-000000000001	Pessoal e Encargos	DESPESA	Salários, encargos e benefícios	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a4b0c12b-0e43-46d3-bbfa-ff78fff3018d	00000000-0000-0000-0000-000000000001	Marketing e Publicidade	DESPESA	Campanhas e material publicitário	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
65751f00-baf2-43ce-9b9c-e572f33f99ae	00000000-0000-0000-0000-000000000001	Impostos e Taxas	DESPESA	Tributos e taxas regulamentares	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
943da4d6-e519-44c1-ae3e-2e31ff0a9f8b	00000000-0000-0000-0000-000000000001	Procedimentos Restauradores	RECEITA	Restaurações, obturações e afins	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b5e475bb-9548-4fd9-80e1-b8448bdab408	00000000-0000-0000-0000-000000000001	Próteses Dentárias	RECEITA	Coroas, pontes e próteses removíveis	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3042aeb9-92ed-4a0f-b949-3fe4ade5d803	00000000-0000-0000-0000-000000000001	Tratamentos Endodônticos	RECEITA	Tratamentos de canal e retratamentos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


ALTER TABLE public.financial_categories ENABLE TRIGGER ALL;

--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.suppliers DISABLE TRIGGER ALL;

COPY public.suppliers (id, tenant_id, chart_account_id, name, company_name, document, document_type, email, phone, address, payment_terms, credit_limit, active, created_at, updated_at) FROM stdin;
e7236d08-ff4e-49e4-8bdc-2e5d821aa7f9	00000000-0000-0000-0000-000000000001	\N	Fornecedor Demo Dental 1	\N	11111111000111	CNPJ	fornecedor1@demo.local	(11) 99999-2001	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Av Demo Dental, 123"}	30 dias	0.00	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
ed87da38-431b-4b8d-8e3e-24647d03d38d	00000000-0000-0000-0000-000000000001	\N	Fornecedor Demo Materiais 2	\N	22222222000222	CNPJ	fornecedor2@demo.local	(11) 99999-2002	{"zip": "01234-568", "city": "São Paulo", "state": "SP", "street": "Rua Demo Materiais, 456"}	60 dias	0.00	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
\.


ALTER TABLE public.suppliers ENABLE TRIGGER ALL;

--
-- Data for Name: accounts_payable; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.accounts_payable DISABLE TRIGGER ALL;

COPY public.accounts_payable (id, tenant_id, supplier_id, cost_center_id, financial_category_id, document_number, description, total_amount, paid_amount, remaining_amount, installments_count, issue_date, due_date, status, observations, tags, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.accounts_payable ENABLE TRIGGER ALL;

--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.customers DISABLE TRIGGER ALL;

COPY public.customers (id, tenant_id, chart_account_id, name, document, document_type, email, phone, address, credit_limit, active, created_at, updated_at) FROM stdin;
369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99	00000000-0000-0000-0000-000000000001	\N	Lucas Ferreira	12312312312	CPF	lucas.ferreira@email.com	(11) 91111-2222	\N	0.00	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
3ffddcc9-803d-4f72-8fa8-fa43243bfa83	00000000-0000-0000-0000-000000000001	\N	Lucas Ferreira	12312312312	CPF	lucas.ferreira@email.com	(11) 91111-2222	\N	0.00	t	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


ALTER TABLE public.customers ENABLE TRIGGER ALL;

--
-- Data for Name: accounts_receivable; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.accounts_receivable DISABLE TRIGGER ALL;

COPY public.accounts_receivable (id, tenant_id, customer_id, cost_center_id, financial_category_id, document_number, description, total_amount, received_amount, remaining_amount, installments_count, issue_date, due_date, status, observations, tags, created_at, updated_at) FROM stdin;
288ae6c7-303c-424c-a363-012f3b6bc34b	00000000-0000-0000-0000-000000000001	369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99	dd3e80b3-d0a5-472b-9fda-b19b50e282ed	c231f196-5071-4f20-826e-9457b4dba8f1	REC-001-2025	Tratamento ortodôntico - Lucas Ferreira	5472.00	500.00	4972.00	24	2025-08-31	2025-09-30	PARCIAL	\N	\N	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
1088eca6-077e-4ed6-86be-a72a79f5637d	00000000-0000-0000-0000-000000000001	3ffddcc9-803d-4f72-8fa8-fa43243bfa83	bf888a75-66f9-4e53-b649-446a814faaf4	e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc	REC-001-2025	Tratamento ortodôntico - Lucas Ferreira	5472.00	500.00	4972.00	24	2025-09-02	2025-10-02	PARCIAL	\N	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


ALTER TABLE public.accounts_receivable ENABLE TRIGGER ALL;

--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.patients DISABLE TRIGGER ALL;

COPY public.patients (id, tenant_id, first_name, last_name, cpf, rg, rg_issuer, rg_state, birth_date, gender, marital_status, profession, nationality, phone, email, address, emergency_contact, medical_history, insurance, responsible_id, status, created_at, updated_at) FROM stdin;
b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9	00000000-0000-0000-0000-000000000001	Paciente 12A	Odontologia	00000000012	\N	\N	\N	1985-01-13	M	\N	\N	Brasileira	(11) 90012-1012	paciente12a.odontologia@tenantdemo.local	{"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}	{"name": "Contato 12A", "phone": "(11) 98012-0000"}	\N	{"plan": "Unimed", "number": "121212"}	\N	active	2025-09-05 17:41:06.083535+00	2025-09-06 05:41:06.083535+00
a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16	00000000-0000-0000-0000-000000000001	Paciente 9A	Odontologia	00000000009	\N	\N	\N	1985-01-10	F	\N	\N	Brasileira	(11) 90009-1009	paciente9a.odontologia@tenantdemo.local	{"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}	{"name": "Contato 9A", "phone": "(11) 98009-0000"}	\N	{"plan": "Unimed", "number": "999"}	\N	active	2025-09-05 20:41:06.083535+00	2025-09-06 05:41:06.083535+00
dfef517e-d626-4d8a-ad50-44befc953329	00000000-0000-0000-0000-000000000001	Paciente 16A	Odontologia	00000000016	\N	\N	\N	1985-01-17	M	\N	\N	Brasileira	(11) 90016-1016	paciente16a.odontologia@tenantdemo.local	{"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}	{"name": "Contato 16A", "phone": "(11) 98016-0000"}	\N	{"plan": "Unimed", "number": "161616"}	\N	active	2025-09-05 13:41:06.083535+00	2025-09-06 05:41:06.083535+00
156bf629-b988-4ece-b3a2-3823a0746505	00000000-0000-0000-0000-000000000001	Paciente 17A	Odontologia	00000000017	\N	\N	\N	1985-01-18	F	\N	\N	Brasileira	(11) 90017-1017	paciente17a.odontologia@tenantdemo.local	{"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}	{"name": "Contato 17A", "phone": "(11) 98017-0000"}	\N	{"plan": "Unimed", "number": "171717"}	\N	active	2025-09-05 12:41:06.083535+00	2025-09-06 05:41:06.083535+00
63d3af3d-1053-405e-9635-7b52b37c4f70	00000000-0000-0000-0000-000000000001	Paciente 7A	Odontologia	00000000007	\N	\N	\N	1985-01-08	F	\N	\N	Brasileira	(11) 90007-1007	paciente7a.odontologia@tenantdemo.local	{"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}	{"name": "Contato 7A", "phone": "(11) 98007-0000"}	\N	{"plan": "Unimed", "number": "777"}	\N	active	2025-09-05 22:41:06.083535+00	2025-09-06 05:41:06.083535+00
5a23c8b3-350f-429b-bfe5-b9f123d5a439	00000000-0000-0000-0000-000000000001	Paciente 4A	Odontologia	00000000004	\N	\N	\N	1985-01-05	M	\N	\N	Brasileira	(11) 90004-1004	paciente4a.odontologia@tenantdemo.local	{"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}	{"name": "Contato 4A", "phone": "(11) 98004-0000"}	\N	{"plan": "Unimed", "number": "444"}	\N	active	2025-09-06 01:41:06.083535+00	2025-09-06 05:41:06.083535+00
4ada7976-2da9-442e-ba86-205ea8a23fc8	00000000-0000-0000-0000-000000000001	Paciente 13A	Odontologia	00000000013	\N	\N	\N	1985-01-14	F	\N	\N	Brasileira	(11) 90013-1013	paciente13a.odontologia@tenantdemo.local	{"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}	{"name": "Contato 13A", "phone": "(11) 98013-0000"}	\N	{"plan": "Unimed", "number": "131313"}	\N	active	2025-09-05 16:41:06.083535+00	2025-09-06 05:41:06.083535+00
91f44d56-a824-4761-b49b-2dfe40320c20	00000000-0000-0000-0000-000000000001	Paciente 11A	Odontologia	00000000011	\N	\N	\N	1985-01-12	F	\N	\N	Brasileira	(11) 90011-1011	paciente11a.odontologia@tenantdemo.local	{"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}	{"name": "Contato 11A", "phone": "(11) 98011-0000"}	\N	{"plan": "Unimed", "number": "111111"}	\N	active	2025-09-05 18:41:06.083535+00	2025-09-06 05:41:06.083535+00
5d737e34-0ce0-473f-bdb6-3bd1c263a4df	00000000-0000-0000-0000-000000000001	Paciente 21A	Odontologia	00000000021	\N	\N	\N	1985-01-22	F	\N	\N	Brasileira	(11) 90021-1021	paciente21a.odontologia@tenantdemo.local	{"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}	{"name": "Contato 21A", "phone": "(11) 98021-0000"}	\N	{"plan": "Unimed", "number": "212121"}	\N	active	2025-09-05 08:41:06.083535+00	2025-09-06 05:41:06.083535+00
83c6b4f1-5f8a-4126-8bc7-2f4e26970143	00000000-0000-0000-0000-000000000001	Paciente 18A	Odontologia	00000000018	\N	\N	\N	1985-01-19	M	\N	\N	Brasileira	(11) 90018-1018	paciente18a.odontologia@tenantdemo.local	{"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}	{"name": "Contato 18A", "phone": "(11) 98018-0000"}	\N	{"plan": "Unimed", "number": "181818"}	\N	active	2025-09-05 11:41:06.083535+00	2025-09-06 05:41:06.083535+00
ddc06e12-6fae-4384-880d-cf8e7088b86b	00000000-0000-0000-0000-000000000001	Paciente 14A	Odontologia	00000000014	\N	\N	\N	1985-01-15	M	\N	\N	Brasileira	(11) 90014-1014	paciente14a.odontologia@tenantdemo.local	{"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}	{"name": "Contato 14A", "phone": "(11) 98014-0000"}	\N	{"plan": "Unimed", "number": "141414"}	\N	active	2025-09-05 15:41:06.083535+00	2025-09-06 05:41:06.083535+00
06a674f7-6e8f-4859-8d81-bc95fc0a28e9	00000000-0000-0000-0000-000000000001	Paciente 19A	Odontologia	00000000019	\N	\N	\N	1985-01-20	F	\N	\N	Brasileira	(11) 90019-1019	paciente19a.odontologia@tenantdemo.local	{"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}	{"name": "Contato 19A", "phone": "(11) 98019-0000"}	\N	{"plan": "Unimed", "number": "191919"}	\N	active	2025-09-05 10:41:06.083535+00	2025-09-06 05:41:06.083535+00
4a2c1116-196b-4d36-87dd-b4beb8e50809	00000000-0000-0000-0000-000000000001	Paciente 20A	Odontologia	00000000020	\N	\N	\N	1985-01-21	M	\N	\N	Brasileira	(11) 90020-1020	paciente20a.odontologia@tenantdemo.local	{"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}	{"name": "Contato 20A", "phone": "(11) 98020-0000"}	\N	{"plan": "Unimed", "number": "202020"}	\N	active	2025-09-05 09:41:06.083535+00	2025-09-06 05:41:06.083535+00
c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8	00000000-0000-0000-0000-000000000001	Paciente 5A	Odontologia	00000000005	\N	\N	\N	1985-01-06	F	\N	\N	Brasileira	(11) 90005-1005	paciente5a.odontologia@tenantdemo.local	{"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}	{"name": "Contato 5A", "phone": "(11) 98005-0000"}	\N	{"plan": "Unimed", "number": "555"}	\N	active	2025-09-06 00:41:06.083535+00	2025-09-06 05:41:06.083535+00
f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d	00000000-0000-0000-0000-000000000001	Paciente 6A	Odontologia	00000000006	\N	\N	\N	1985-01-07	M	\N	\N	Brasileira	(11) 90006-1006	paciente6a.odontologia@tenantdemo.local	{"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}	{"name": "Contato 6A", "phone": "(11) 98006-0000"}	\N	{"plan": "Unimed", "number": "666"}	\N	active	2025-09-05 23:41:06.083535+00	2025-09-06 05:41:06.083535+00
25aeb25d-a3de-4945-ad4d-26b4257c880e	00000000-0000-0000-0000-000000000001	Paciente 10A	Odontologia	00000000010	\N	\N	\N	1985-01-11	M	\N	\N	Brasileira	(11) 90010-1010	paciente10a.odontologia@tenantdemo.local	{"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}	{"name": "Contato 10A", "phone": "(11) 98010-0000"}	\N	{"plan": "Unimed", "number": "101010"}	\N	active	2025-09-05 19:41:06.083535+00	2025-09-06 05:41:06.083535+00
6eee2891-e921-44f4-a319-4e831d33fbee	00000000-0000-0000-0000-000000000001	Paciente 15A	Odontologia	00000000015	\N	\N	\N	1985-01-16	F	\N	\N	Brasileira	(11) 90015-1015	paciente15a.odontologia@tenantdemo.local	{"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}	{"name": "Contato 15A", "phone": "(11) 98015-0000"}	\N	{"plan": "Unimed", "number": "151515"}	\N	active	2025-09-05 14:41:06.083535+00	2025-09-06 05:41:06.083535+00
1170b656-7992-4e7a-a7a1-7fadd253f7b5	00000000-0000-0000-0000-000000000001	Paciente 8A	Odontologia	00000000008	\N	\N	\N	1985-01-09	M	\N	\N	Brasileira	(11) 90008-1008	paciente8a.odontologia@tenantdemo.local	{"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}	{"name": "Contato 8A", "phone": "(11) 98008-0000"}	\N	{"plan": "Unimed", "number": "888"}	\N	active	2025-09-05 21:41:06.083535+00	2025-09-06 05:41:06.083535+00
3612445a-1522-4a07-83bb-735071bd9763	00000000-0000-0000-0000-000000000001	Maria	Santos	00000000001	12.345.678-9	\N	\N	1985-03-15	F	\N	\N	Brasileira	(11) 91234-5678	maria.santos@email.com	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}	{"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}	{"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5	00000000-0000-0000-0000-000000000001	Pedro	Oliveira	00000000002	23.456.789-0	\N	\N	1990-07-22	M	\N	\N	Brasileira	(11) 92345-6789	pedro.oliveira@email.com	{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}	{"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}	{"allergies": [], "conditions": [], "medications": []}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
966031fe-b023-4384-9f12-20907b953794	00000000-0000-0000-0000-000000000001	Ana	Costa	00000000003	34.567.890-1	\N	\N	1978-11-08	F	\N	\N	Brasileira	(11) 93456-7890	ana.costa@email.com	{"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}	{"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}	{"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	00000000-0000-0000-0000-000000000001	Lucas	Ferreira	12312312312	12.345.678-1	\N	\N	2005-08-15	M	\N	\N	Brasileira	(11) 91111-2222	lucas.ferreira@email.com	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}	{"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}	{"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
0aece068-3385-4e3f-ad31-370779d9614f	00000000-0000-0000-0000-000000000001	Sandra	Almeida	23423423423	23.456.789-2	\N	\N	1978-03-22	F	\N	\N	Brasileira	(11) 93333-4444	sandra.almeida@email.com	{"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}	{"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}	{"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
86379d01-c884-4ec9-aeff-46df2229aa09	00000000-0000-0000-0000-000000000001	Sofia	Ribeiro	34534534534	34.567.890-3	\N	\N	2015-12-10	F	\N	\N	Brasileira	(11) 95555-6666	sofia.ribeiro@email.com	{"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}	{"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}	{"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
9164de27-0f3a-45d3-9486-7cd205acb0a4	00000000-0000-0000-0000-000000000001	José	Oliveira	45645645645	45.678.901-4	\N	\N	1945-05-18	M	\N	\N	Brasileira	(11) 97777-8888	jose.oliveira@email.com	{"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}	{"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}	{"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	00000000-0000-0000-0000-000000000001	Camila	Martins	56756756756	56.789.012-5	\N	\N	1992-09-30	F	\N	\N	Brasileira	(11) 99999-0000	camila.martins@email.com	{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}	{"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}	{"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
53121223-bdf3-46c4-8993-db32fa9b017e	00000000-0000-0000-0000-000000000001	Ricardo	Lima	67867867867	67.890.123-6	\N	\N	1985-11-12	M	\N	\N	Brasileira	(11) 91111-0000	ricardo.lima@email.com	{"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}	{"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}	{"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	00000000-0000-0000-0000-000000000001	Fernando	Santos	78978978978	78.901.234-7	\N	\N	1988-07-25	M	\N	\N	Brasileira	(11) 93333-0000	fernando.santos@email.com	{"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}	{"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}	{"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f718e9e4-ac41-4631-a53a-ebe68f13775c	00000000-0000-0000-0000-000000000001	Patricia	Mendes	89089089089	89.012.345-8	\N	\N	1975-01-08	F	\N	\N	Brasileira	(11) 95555-0000	patricia.mendes@email.com	{"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}	{"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}	{"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
73a9b728-89d2-4e47-92cd-5df455713f8d	00000000-0000-0000-0000-000000000001	Maria	Santos	00000000000	\N	\N	\N	\N	\N	\N	\N	Brasileira	(11) 90000-0000	\N	\N	\N	\N	\N	\N	active	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
\.


ALTER TABLE public.patients ENABLE TRIGGER ALL;

--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.appointments DISABLE TRIGGER ALL;

COPY public.appointments (id, tenant_id, patient_id, dentist_id, title, description, start_time, end_time, status, type, room, price, created_at, updated_at) FROM stdin;
9e1b8884-1aaa-4a12-b026-31fdd943b3d3	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	44444444-4444-4444-4444-444444444444	Consulta Ortodôntica Inicial	Primeira consulta para avaliação ortodôntica	2025-08-31 09:00:00+00	2025-08-31 10:00:00+00	scheduled	consultation	\N	450.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f95162b3-18e4-4997-865e-b52984476c58	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	55555555-5555-5555-5555-555555555555	Avaliação para Implante	Consulta para planejamento de implante dentário	2025-08-31 10:30:00+00	2025-08-31 11:30:00+00	scheduled	consultation	\N	280.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
cf0d3a8c-e0fa-40bd-a138-54c8ae339da5	00000000-0000-0000-0000-000000000001	86379d01-c884-4ec9-aeff-46df2229aa09	33333333-3333-3333-3333-333333333333	Consulta Odontopediátrica	Primeira consulta odontológica da criança	2025-08-31 14:00:00+00	2025-08-31 14:45:00+00	scheduled	pediatric	\N	120.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
61b6028c-189f-49be-9bb9-63f9db742a46	00000000-0000-0000-0000-000000000001	65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	22222222-2222-2222-2222-222222222222	Urgência - Dor de Dente	Atendimento de urgência por dor intensa	2025-08-31 16:00:00+00	2025-08-31 16:45:00+00	scheduled	emergency	\N	150.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
045fe668-0f17-462b-9b87-c27e92af6489	00000000-0000-0000-0000-000000000001	9164de27-0f3a-45d3-9486-7cd205acb0a4	33333333-3333-3333-3333-333333333333	Consulta para Prótese	Avaliação para confecção de prótese total	2025-09-01 08:00:00+00	2025-09-01 09:00:00+00	scheduled	consultation	\N	120.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546	00000000-0000-0000-0000-000000000001	b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	22222222-2222-2222-2222-222222222222	Clareamento Dental	Sessão de clareamento em consultório	2025-09-01 10:00:00+00	2025-09-01 11:30:00+00	scheduled	aesthetic	\N	650.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
c21d5ceb-460c-44d5-9217-4aa6019f5597	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	66666666-6666-6666-6666-666666666666	Raspagem Periodontal	Tratamento periodontal - primeira sessão	2025-09-01 15:00:00+00	2025-09-01 16:00:00+00	scheduled	treatment	\N	200.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
946ea68b-61f7-4149-a0c4-66714d364a18	00000000-0000-0000-0000-000000000001	f718e9e4-ac41-4631-a53a-ebe68f13775c	44444444-4444-4444-4444-444444444444	Manutenção Ortodôntica	Consulta mensal de manutenção	2025-09-01 16:30:00+00	2025-09-01 17:00:00+00	scheduled	maintenance	\N	220.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
2b918448-80da-46eb-b3e9-23fcfb1bba81	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	44444444-4444-4444-4444-444444444444	Instalação de Aparelho	Instalação do aparelho ortodôntico fixo	2025-09-07 09:00:00+00	2025-09-07 11:00:00+00	scheduled	treatment	\N	1800.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
405d524d-d18a-4af2-8d01-1a52f9c6cc26	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	55555555-5555-5555-5555-555555555555	Cirurgia de Implante	Cirurgia para instalação de implante	2025-09-07 14:00:00+00	2025-09-07 15:30:00+00	scheduled	surgery	\N	2500.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6133e19d-4881-4bb2-ae00-6216e7165120	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	44444444-4444-4444-4444-444444444444	Consulta Ortodôntica Inicial	Primeira consulta para avaliação ortodôntica	2025-09-02 09:00:00+00	2025-09-02 10:00:00+00	scheduled	consultation	\N	450.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
f264d78c-373e-4cf2-8219-dfc82ac9a106	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	55555555-5555-5555-5555-555555555555	Avaliação para Implante	Consulta para planejamento de implante dentário	2025-09-02 10:30:00+00	2025-09-02 11:30:00+00	scheduled	consultation	\N	280.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
3b318695-a239-4b4d-8db7-eac5e1e839a0	00000000-0000-0000-0000-000000000001	b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302	33333333-3333-3333-3333-333333333333	Consulta Odontopediátrica	Primeira consulta odontológica da criança	2025-09-02 14:00:00+00	2025-09-02 14:45:00+00	scheduled	pediatric	\N	120.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
129c53ba-e4a9-4cf2-bd90-ba939e794a0c	00000000-0000-0000-0000-000000000001	bf14ab46-bebb-4bf4-a667-313c01fd2481	22222222-2222-2222-2222-222222222222	Urgência - Dor de Dente	Atendimento de urgência por dor intensa	2025-09-02 16:00:00+00	2025-09-02 16:45:00+00	scheduled	emergency	\N	150.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
598d7f83-4d9f-4f07-8bc3-1e1f494b9575	00000000-0000-0000-0000-000000000001	af519203-ccdb-471e-9f1c-3ca437e7ddf4	33333333-3333-3333-3333-333333333333	Consulta para Prótese	Avaliação para confecção de prótese total	2025-09-03 08:00:00+00	2025-09-03 09:00:00+00	scheduled	consultation	\N	120.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
40cb2438-15bd-41a9-af07-b4798efe598a	00000000-0000-0000-0000-000000000001	d84382dc-3c1c-45e7-8507-c38cd0ac6563	22222222-2222-2222-2222-222222222222	Clareamento Dental	Sessão de clareamento em consultório	2025-09-03 10:00:00+00	2025-09-03 11:30:00+00	scheduled	aesthetic	\N	650.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
5b76f6ca-8465-49f0-bfd5-75963d75fbde	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	66666666-6666-6666-6666-666666666666	Raspagem Periodontal	Tratamento periodontal - primeira sessão	2025-09-03 15:00:00+00	2025-09-03 16:00:00+00	scheduled	treatment	\N	200.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
72d85c64-65bc-4d46-886d-67d05cb57482	00000000-0000-0000-0000-000000000001	28463302-c252-4683-8089-2d13cf0882d1	44444444-4444-4444-4444-444444444444	Manutenção Ortodôntica	Consulta mensal de manutenção	2025-09-03 16:30:00+00	2025-09-03 17:00:00+00	scheduled	maintenance	\N	220.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
dd8a3664-9b77-4273-b9ff-1ed78eab70f4	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	44444444-4444-4444-4444-444444444444	Instalação de Aparelho	Instalação do aparelho ortodôntico fixo	2025-09-09 09:00:00+00	2025-09-09 11:00:00+00	scheduled	treatment	\N	1800.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0ad8da16-ce51-4b83-9373-b492efe75b7f	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	55555555-5555-5555-5555-555555555555	Cirurgia de Implante	Cirurgia para instalação de implante	2025-09-09 14:00:00+00	2025-09-09 15:30:00+00	scheduled	surgery	\N	2500.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


ALTER TABLE public.appointments ENABLE TRIGGER ALL;

--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.audit_logs DISABLE TRIGGER ALL;

COPY public.audit_logs (id, tenant_id, user_id, action, table_name, record_id, old_values, new_values, ip_address, created_at) FROM stdin;
c29fdd60-5bfb-453a-a6ae-4adda3ba45e2	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9	\N	{"id": "b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9", "rg": null, "cpf": "00000000012", "email": "paciente12a.odontologia@tenantdemo.local", "phone": "(11) 90012-1012", "gender": "M", "status": "active", "address": {"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "121212"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-13", "created_at": "2025-09-05T17:41:06.083535+00:00", "first_name": "Paciente 12A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 12A", "phone": "(11) 98012-0000"}}	\N	2025-09-06 05:41:06.083535+00
8de7979b-a0d6-4c10-88db-812ed23cda3a	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16	\N	{"id": "a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16", "rg": null, "cpf": "00000000009", "email": "paciente9a.odontologia@tenantdemo.local", "phone": "(11) 90009-1009", "gender": "F", "status": "active", "address": {"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "999"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-10", "created_at": "2025-09-05T20:41:06.083535+00:00", "first_name": "Paciente 9A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 9A", "phone": "(11) 98009-0000"}}	\N	2025-09-06 05:41:06.083535+00
50aa8ed2-a9af-46fd-9ed2-beefd53b4bf5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	dfef517e-d626-4d8a-ad50-44befc953329	\N	{"id": "dfef517e-d626-4d8a-ad50-44befc953329", "rg": null, "cpf": "00000000016", "email": "paciente16a.odontologia@tenantdemo.local", "phone": "(11) 90016-1016", "gender": "M", "status": "active", "address": {"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "161616"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-17", "created_at": "2025-09-05T13:41:06.083535+00:00", "first_name": "Paciente 16A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 16A", "phone": "(11) 98016-0000"}}	\N	2025-09-06 05:41:06.083535+00
6113c7fc-debe-41a0-a1f0-0f30561c0dd3	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	156bf629-b988-4ece-b3a2-3823a0746505	\N	{"id": "156bf629-b988-4ece-b3a2-3823a0746505", "rg": null, "cpf": "00000000017", "email": "paciente17a.odontologia@tenantdemo.local", "phone": "(11) 90017-1017", "gender": "F", "status": "active", "address": {"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "171717"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-18", "created_at": "2025-09-05T12:41:06.083535+00:00", "first_name": "Paciente 17A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 17A", "phone": "(11) 98017-0000"}}	\N	2025-09-06 05:41:06.083535+00
9e266d26-cda5-49fc-89a8-98c3ffe533b3	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	63d3af3d-1053-405e-9635-7b52b37c4f70	\N	{"id": "63d3af3d-1053-405e-9635-7b52b37c4f70", "rg": null, "cpf": "00000000007", "email": "paciente7a.odontologia@tenantdemo.local", "phone": "(11) 90007-1007", "gender": "F", "status": "active", "address": {"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "777"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-08", "created_at": "2025-09-05T22:41:06.083535+00:00", "first_name": "Paciente 7A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 7A", "phone": "(11) 98007-0000"}}	\N	2025-09-06 05:41:06.083535+00
0e268776-8f14-4bfd-bfcf-767980fe6248	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	5a23c8b3-350f-429b-bfe5-b9f123d5a439	\N	{"id": "5a23c8b3-350f-429b-bfe5-b9f123d5a439", "rg": null, "cpf": "00000000004", "email": "paciente4a.odontologia@tenantdemo.local", "phone": "(11) 90004-1004", "gender": "M", "status": "active", "address": {"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "444"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-05", "created_at": "2025-09-06T01:41:06.083535+00:00", "first_name": "Paciente 4A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 4A", "phone": "(11) 98004-0000"}}	\N	2025-09-06 05:41:06.083535+00
4524066e-89a8-483f-b67e-09d729c4080e	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	4ada7976-2da9-442e-ba86-205ea8a23fc8	\N	{"id": "4ada7976-2da9-442e-ba86-205ea8a23fc8", "rg": null, "cpf": "00000000013", "email": "paciente13a.odontologia@tenantdemo.local", "phone": "(11) 90013-1013", "gender": "F", "status": "active", "address": {"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "131313"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-14", "created_at": "2025-09-05T16:41:06.083535+00:00", "first_name": "Paciente 13A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 13A", "phone": "(11) 98013-0000"}}	\N	2025-09-06 05:41:06.083535+00
98c2daf8-fe6c-41c5-bd6e-494b69cdf9c9	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	91f44d56-a824-4761-b49b-2dfe40320c20	\N	{"id": "91f44d56-a824-4761-b49b-2dfe40320c20", "rg": null, "cpf": "00000000011", "email": "paciente11a.odontologia@tenantdemo.local", "phone": "(11) 90011-1011", "gender": "F", "status": "active", "address": {"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "111111"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-12", "created_at": "2025-09-05T18:41:06.083535+00:00", "first_name": "Paciente 11A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 11A", "phone": "(11) 98011-0000"}}	\N	2025-09-06 05:41:06.083535+00
33edac77-ea0f-4d2a-98c3-3ee8dc096589	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	5d737e34-0ce0-473f-bdb6-3bd1c263a4df	\N	{"id": "5d737e34-0ce0-473f-bdb6-3bd1c263a4df", "rg": null, "cpf": "00000000021", "email": "paciente21a.odontologia@tenantdemo.local", "phone": "(11) 90021-1021", "gender": "F", "status": "active", "address": {"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "212121"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-22", "created_at": "2025-09-05T08:41:06.083535+00:00", "first_name": "Paciente 21A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 21A", "phone": "(11) 98021-0000"}}	\N	2025-09-06 05:41:06.083535+00
f7516661-7a0d-42b6-9e9e-d4dbbdcbd484	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	83c6b4f1-5f8a-4126-8bc7-2f4e26970143	\N	{"id": "83c6b4f1-5f8a-4126-8bc7-2f4e26970143", "rg": null, "cpf": "00000000018", "email": "paciente18a.odontologia@tenantdemo.local", "phone": "(11) 90018-1018", "gender": "M", "status": "active", "address": {"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "181818"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-19", "created_at": "2025-09-05T11:41:06.083535+00:00", "first_name": "Paciente 18A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 18A", "phone": "(11) 98018-0000"}}	\N	2025-09-06 05:41:06.083535+00
9a824f19-a1c4-46b9-bd58-422626ec6221	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	ddc06e12-6fae-4384-880d-cf8e7088b86b	\N	{"id": "ddc06e12-6fae-4384-880d-cf8e7088b86b", "rg": null, "cpf": "00000000014", "email": "paciente14a.odontologia@tenantdemo.local", "phone": "(11) 90014-1014", "gender": "M", "status": "active", "address": {"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "141414"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-15", "created_at": "2025-09-05T15:41:06.083535+00:00", "first_name": "Paciente 14A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 14A", "phone": "(11) 98014-0000"}}	\N	2025-09-06 05:41:06.083535+00
8408c86b-3005-494d-bf84-09118eccc746	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	06a674f7-6e8f-4859-8d81-bc95fc0a28e9	\N	{"id": "06a674f7-6e8f-4859-8d81-bc95fc0a28e9", "rg": null, "cpf": "00000000019", "email": "paciente19a.odontologia@tenantdemo.local", "phone": "(11) 90019-1019", "gender": "F", "status": "active", "address": {"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "191919"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-20", "created_at": "2025-09-05T10:41:06.083535+00:00", "first_name": "Paciente 19A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 19A", "phone": "(11) 98019-0000"}}	\N	2025-09-06 05:41:06.083535+00
2d2f9462-31cc-4eed-b27f-730f0fa3081b	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	4a2c1116-196b-4d36-87dd-b4beb8e50809	\N	{"id": "4a2c1116-196b-4d36-87dd-b4beb8e50809", "rg": null, "cpf": "00000000020", "email": "paciente20a.odontologia@tenantdemo.local", "phone": "(11) 90020-1020", "gender": "M", "status": "active", "address": {"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "202020"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-21", "created_at": "2025-09-05T09:41:06.083535+00:00", "first_name": "Paciente 20A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 20A", "phone": "(11) 98020-0000"}}	\N	2025-09-06 05:41:06.083535+00
f79ec495-e7a1-4fe0-9fd2-33e98696ca29	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8	\N	{"id": "c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8", "rg": null, "cpf": "00000000005", "email": "paciente5a.odontologia@tenantdemo.local", "phone": "(11) 90005-1005", "gender": "F", "status": "active", "address": {"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "555"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-06", "created_at": "2025-09-06T00:41:06.083535+00:00", "first_name": "Paciente 5A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 5A", "phone": "(11) 98005-0000"}}	\N	2025-09-06 05:41:06.083535+00
6cd06d99-b325-40b2-833f-be5ed210bbff	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d	\N	{"id": "f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d", "rg": null, "cpf": "00000000006", "email": "paciente6a.odontologia@tenantdemo.local", "phone": "(11) 90006-1006", "gender": "M", "status": "active", "address": {"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "666"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-07", "created_at": "2025-09-05T23:41:06.083535+00:00", "first_name": "Paciente 6A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 6A", "phone": "(11) 98006-0000"}}	\N	2025-09-06 05:41:06.083535+00
0db77ad5-65cc-4a5c-a95c-d218b2049d22	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	25aeb25d-a3de-4945-ad4d-26b4257c880e	\N	{"id": "25aeb25d-a3de-4945-ad4d-26b4257c880e", "rg": null, "cpf": "00000000010", "email": "paciente10a.odontologia@tenantdemo.local", "phone": "(11) 90010-1010", "gender": "M", "status": "active", "address": {"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "101010"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-11", "created_at": "2025-09-05T19:41:06.083535+00:00", "first_name": "Paciente 10A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 10A", "phone": "(11) 98010-0000"}}	\N	2025-09-06 05:41:06.083535+00
8a56029f-1b10-402f-aa0f-7519495a9df1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	6eee2891-e921-44f4-a319-4e831d33fbee	\N	{"id": "6eee2891-e921-44f4-a319-4e831d33fbee", "rg": null, "cpf": "00000000015", "email": "paciente15a.odontologia@tenantdemo.local", "phone": "(11) 90015-1015", "gender": "F", "status": "active", "address": {"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "151515"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-16", "created_at": "2025-09-05T14:41:06.083535+00:00", "first_name": "Paciente 15A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 15A", "phone": "(11) 98015-0000"}}	\N	2025-09-06 05:41:06.083535+00
6fcf2187-4d91-45e2-bdb9-5a314cd211de	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	1170b656-7992-4e7a-a7a1-7fadd253f7b5	\N	{"id": "1170b656-7992-4e7a-a7a1-7fadd253f7b5", "rg": null, "cpf": "00000000008", "email": "paciente8a.odontologia@tenantdemo.local", "phone": "(11) 90008-1008", "gender": "M", "status": "active", "address": {"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "888"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-09", "created_at": "2025-09-05T21:41:06.083535+00:00", "first_name": "Paciente 8A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 8A", "phone": "(11) 98008-0000"}}	\N	2025-09-06 05:41:06.083535+00
ca477d4c-9c34-4504-bf76-9242e193b658	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	3612445a-1522-4a07-83bb-735071bd9763	\N	{"id": "3612445a-1522-4a07-83bb-735071bd9763", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}	\N	2025-08-31 22:23:48.919887+00
216fc2d3-6a8d-4d08-a3ee-7efac9f598e1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5	\N	{"id": "bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.919887+00
5ee2cd24-f067-4f8e-b2d0-3e2442f4b9f5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	966031fe-b023-4384-9f12-20907b953794	\N	{"id": "966031fe-b023-4384-9f12-20907b953794", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.919887+00
5a895b2e-b328-4d58-84bc-d0ae391ce935	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	\N	{"id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.975277+00
5307e493-8ec4-4e6e-a5f7-117e2cfb0bfa	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	0aece068-3385-4e3f-ad31-370779d9614f	\N	{"id": "0aece068-3385-4e3f-ad31-370779d9614f", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.975277+00
c2e98eb9-656e-48db-b57d-84326f6d63c5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	86379d01-c884-4ec9-aeff-46df2229aa09	\N	{"id": "86379d01-c884-4ec9-aeff-46df2229aa09", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.975277+00
a98ae4e6-3246-4725-882f-fa985299b429	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	9164de27-0f3a-45d3-9486-7cd205acb0a4	\N	{"id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "José", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
70d1037f-9df2-4a5f-8ba5-f8479522ef71	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546	\N	{"id": "bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-01T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "start_time": "2025-09-01T10:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Sessão de clareamento em consultório"}	\N	2025-08-31 22:23:48.975277+00
e25ff237-0d98-47f1-a6ee-358dac79d2b2	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	\N	{"id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}	\N	2025-08-31 22:23:48.975277+00
b4283854-5ec9-4967-8391-135242d903a5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	53121223-bdf3-46c4-8993-db32fa9b017e	\N	{"id": "53121223-bdf3-46c4-8993-db32fa9b017e", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
43f77e00-9dfb-400e-8319-be072a71f779	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	\N	{"id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
891ef1dd-eef7-40ca-9b72-0e0f97182b9d	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	f718e9e4-ac41-4631-a53a-ebe68f13775c	\N	{"id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.975277+00
1053096d-bc89-4d35-8bac-bcfcb3320b18	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	9e1b8884-1aaa-4a12-b026-31fdd943b3d3	\N	{"id": "9e1b8884-1aaa-4a12-b026-31fdd943b3d3", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-08-31T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-08-31T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta para avaliação ortodôntica"}	\N	2025-08-31 22:23:48.975277+00
9c72cde8-3010-4f8e-9c30-0c25fd5c1366	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	f95162b3-18e4-4997-865e-b52984476c58	\N	{"id": "f95162b3-18e4-4997-865e-b52984476c58", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-08-31T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-08-31T10:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta para planejamento de implante dentário"}	\N	2025-08-31 22:23:48.975277+00
b7922636-3358-4708-b880-de7eb94ff2b6	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	cf0d3a8c-e0fa-40bd-a138-54c8ae339da5	\N	{"id": "cf0d3a8c-e0fa-40bd-a138-54c8ae339da5", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-08-31T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "86379d01-c884-4ec9-aeff-46df2229aa09", "start_time": "2025-08-31T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta odontológica da criança"}	\N	2025-08-31 22:23:48.975277+00
89525424-550e-4099-9038-599e54bc7def	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	61b6028c-189f-49be-9bb9-63f9db742a46	\N	{"id": "61b6028c-189f-49be-9bb9-63f9db742a46", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-08-31T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "start_time": "2025-08-31T16:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Atendimento de urgência por dor intensa"}	\N	2025-08-31 22:23:48.975277+00
d0ab3c1c-51b3-459f-89ea-4542e83ddf0b	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	045fe668-0f17-462b-9b87-c27e92af6489	\N	{"id": "045fe668-0f17-462b-9b87-c27e92af6489", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-01T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "start_time": "2025-09-01T08:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Avaliação para confecção de prótese total"}	\N	2025-08-31 22:23:48.975277+00
e69fe627-6e19-414f-8b57-98ebea9ad487	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	c21d5ceb-460c-44d5-9217-4aa6019f5597	\N	{"id": "c21d5ceb-460c-44d5-9217-4aa6019f5597", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-01T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "53121223-bdf3-46c4-8993-db32fa9b017e", "start_time": "2025-09-01T15:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Tratamento periodontal - primeira sessão"}	\N	2025-08-31 22:23:48.975277+00
1584cadc-b3d7-4a7f-85a1-879c8e582bc0	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	946ea68b-61f7-4149-a0c4-66714d364a18	\N	{"id": "946ea68b-61f7-4149-a0c4-66714d364a18", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-01T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "start_time": "2025-09-01T16:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta mensal de manutenção"}	\N	2025-08-31 22:23:48.975277+00
fd08e8cb-d821-4e29-b8a4-8fb1e96c6269	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	2b918448-80da-46eb-b3e9-23fcfb1bba81	\N	{"id": "2b918448-80da-46eb-b3e9-23fcfb1bba81", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-07T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-09-07T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Instalação do aparelho ortodôntico fixo"}	\N	2025-08-31 22:23:48.975277+00
e9ec47ed-a4d1-4111-8cc5-1b7f38965eb4	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	405d524d-d18a-4af2-8d01-1a52f9c6cc26	\N	{"id": "405d524d-d18a-4af2-8d01-1a52f9c6cc26", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-07T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-09-07T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Cirurgia para instalação de implante"}	\N	2025-08-31 22:23:48.975277+00
bf7dbcc9-81a6-4a7c-9c77-55f7ac6400bb	00000000-0000-0000-0000-000000000001	\N	INSERT	quotes	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	\N	{"id": "d43cd6cd-ba6c-46cf-9420-13a0ee74d762", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "updated_at": "2025-08-31T22:23:48.975277+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-09-30", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}	\N	2025-08-31 22:23:48.975277+00
e5baae54-633d-48d9-becd-e131c917c261	00000000-0000-0000-0000-000000000001	\N	INSERT	accounts_receivable	288ae6c7-303c-424c-a363-012f3b6bc34b	\N	{"id": "288ae6c7-303c-424c-a363-012f3b6bc34b", "tags": null, "status": "PARCIAL", "due_date": "2025-09-30", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "updated_at": "2025-08-31T22:23:48.975277+00:00", "customer_id": "369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "dd3e80b3-d0a5-472b-9fda-b19b50e282ed", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "c231f196-5071-4f20-826e-9457b4dba8f1"}	\N	2025-08-31 22:23:48.975277+00
89608e7c-0141-4f7d-8cae-ebc498addfa0	00000000-0000-0000-0000-000000000001	\N	SYSTEM_SETUP	complete_test_data	4a3ce408-4d33-40db-b555-9beaecff3559	\N	{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-08-31T22:23:48.975277+00:00"}	\N	2025-08-31 22:23:48.975277+00
c19280d2-9fb9-43ba-9c2f-15e13d9550bd	00000000-0000-0000-0000-000000000001	\N	MIGRATION_APPLIED	database	32180121-7b92-4342-8ece-6eecc405b92a	\N	{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}	127.0.0.1	2025-08-31 22:23:49.124803+00
6194d674-0b23-471e-81f0-978795a1161e	11111111-1111-1111-1111-111111111111	\N	INSERT	patients	73a9b728-89d2-4e47-92cd-5df455713f8d	\N	{"id": "73a9b728-89d2-4e47-92cd-5df455713f8d", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-08-31T22:23:49.541575+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:49.541575+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-08-31 22:23:49.541575+00
98389df9-251e-49cd-bb1d-72e0588ac92c	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	99d07d1e-04b4-4e3e-945b-07e3bd60ef7e	\N	{"id": "99d07d1e-04b4-4e3e-945b-07e3bd60ef7e", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}	\N	2025-09-02 23:02:59.768139+00
7f007556-6b42-4201-be7e-1275094a9f23	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	20644fe6-6796-4e7c-8806-9cd5052a1c99	\N	{"id": "20644fe6-6796-4e7c-8806-9cd5052a1c99", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.768139+00
0050a3b3-f831-4e47-a6e8-79174fe72611	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	6482be88-552d-444e-a348-d6809e442fc3	\N	{"id": "6482be88-552d-444e-a348-d6809e442fc3", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.768139+00
40bcfb15-d4fb-4c94-98b3-4e1b4430202c	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	be001506-1373-4692-916a-cb59ed471609	\N	{"id": "be001506-1373-4692-916a-cb59ed471609", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.824472+00
479c8d5d-36de-4d0c-b607-26f042d4e3d1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	916e8cca-b562-4bee-9dc1-3ec87908a584	\N	{"id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.824472+00
d61ff2da-f613-4f8e-ab1f-4cabfd4050dc	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302	\N	{"id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.824472+00
047dac01-23dc-4d0a-ae54-7d3f13ecdc6b	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	129c53ba-e4a9-4cf2-bd90-ba939e794a0c	\N	{"id": "129c53ba-e4a9-4cf2-bd90-ba939e794a0c", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-09-02T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "start_time": "2025-09-02T16:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Atendimento de urgência por dor intensa"}	\N	2025-09-02 23:02:59.824472+00
a2f269f4-abe4-48c4-9056-46dfa3ea385f	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	af519203-ccdb-471e-9f1c-3ca437e7ddf4	\N	{"id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "José", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
52faaaad-097e-4b3f-8217-55af2eb60798	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	40cb2438-15bd-41a9-af07-b4798efe598a	\N	{"id": "40cb2438-15bd-41a9-af07-b4798efe598a", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-03T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "start_time": "2025-09-03T10:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Sessão de clareamento em consultório"}	\N	2025-09-02 23:02:59.824472+00
7120a7b1-efa5-4ae4-8770-d991011e1952	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	d84382dc-3c1c-45e7-8507-c38cd0ac6563	\N	{"id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}	\N	2025-09-02 23:02:59.824472+00
33ffa999-1564-4c1f-ba05-73325613fb65	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	31007b16-0d12-40ab-86e2-d0f3d4585ef5	\N	{"id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
0103e83c-7023-4c20-9ca2-76e773030e1e	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	bf14ab46-bebb-4bf4-a667-313c01fd2481	\N	{"id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
664bdbd3-4e81-4f96-a6ba-23f92844465b	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	28463302-c252-4683-8089-2d13cf0882d1	\N	{"id": "28463302-c252-4683-8089-2d13cf0882d1", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.824472+00
cfde3200-aa10-4045-aa8a-049dc58b883f	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	6133e19d-4881-4bb2-ae00-6216e7165120	\N	{"id": "6133e19d-4881-4bb2-ae00-6216e7165120", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-09-02T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-02T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta para avaliação ortodôntica"}	\N	2025-09-02 23:02:59.824472+00
7bbe50f9-f041-439c-8590-2e38561df4ce	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	f264d78c-373e-4cf2-8219-dfc82ac9a106	\N	{"id": "f264d78c-373e-4cf2-8219-dfc82ac9a106", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-09-02T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-02T10:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta para planejamento de implante dentário"}	\N	2025-09-02 23:02:59.824472+00
f3652e6e-f016-4d67-ba3b-002673d8afe3	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	3b318695-a239-4b4d-8db7-eac5e1e839a0	\N	{"id": "3b318695-a239-4b4d-8db7-eac5e1e839a0", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-09-02T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "start_time": "2025-09-02T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta odontológica da criança"}	\N	2025-09-02 23:02:59.824472+00
4f8ee1d1-8ca0-4e8f-8f54-c6c735afd6a7	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	598d7f83-4d9f-4f07-8bc3-1e1f494b9575	\N	{"id": "598d7f83-4d9f-4f07-8bc3-1e1f494b9575", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-03T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "start_time": "2025-09-03T08:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Avaliação para confecção de prótese total"}	\N	2025-09-02 23:02:59.824472+00
3a29961e-464a-42a2-9593-a004271dedf9	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	5b76f6ca-8465-49f0-bfd5-75963d75fbde	\N	{"id": "5b76f6ca-8465-49f0-bfd5-75963d75fbde", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-03T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "start_time": "2025-09-03T15:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Tratamento periodontal - primeira sessão"}	\N	2025-09-02 23:02:59.824472+00
61aa987d-dd57-40be-8f67-9866cce5ebee	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	72d85c64-65bc-4d46-886d-67d05cb57482	\N	{"id": "72d85c64-65bc-4d46-886d-67d05cb57482", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-03T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "28463302-c252-4683-8089-2d13cf0882d1", "start_time": "2025-09-03T16:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta mensal de manutenção"}	\N	2025-09-02 23:02:59.824472+00
fb1b5ab1-59e0-47cc-875a-dee4c4dc8b7d	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	dd8a3664-9b77-4273-b9ff-1ed78eab70f4	\N	{"id": "dd8a3664-9b77-4273-b9ff-1ed78eab70f4", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-09T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-09T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Instalação do aparelho ortodôntico fixo"}	\N	2025-09-02 23:02:59.824472+00
08af512b-d120-472c-8792-89e5ff2e9a65	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	0ad8da16-ce51-4b83-9373-b492efe75b7f	\N	{"id": "0ad8da16-ce51-4b83-9373-b492efe75b7f", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-09T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-09T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Cirurgia para instalação de implante"}	\N	2025-09-02 23:02:59.824472+00
798efc85-703a-4bfa-9b6f-5c107c08017d	00000000-0000-0000-0000-000000000001	\N	INSERT	quotes	4b8252a9-01a2-495c-8b07-2d516bc376eb	\N	{"id": "4b8252a9-01a2-495c-8b07-2d516bc376eb", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "updated_at": "2025-09-02T23:02:59.824472+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-10-02", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}	\N	2025-09-02 23:02:59.824472+00
7be28b55-e43e-4f7b-a856-2fe22c96c5b8	00000000-0000-0000-0000-000000000001	\N	INSERT	accounts_receivable	1088eca6-077e-4ed6-86be-a72a79f5637d	\N	{"id": "1088eca6-077e-4ed6-86be-a72a79f5637d", "tags": null, "status": "PARCIAL", "due_date": "2025-10-02", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "updated_at": "2025-09-02T23:02:59.824472+00:00", "customer_id": "3ffddcc9-803d-4f72-8fa8-fa43243bfa83", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "bf888a75-66f9-4e53-b649-446a814faaf4", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc"}	\N	2025-09-02 23:02:59.824472+00
fde7efcd-8544-497b-9830-e2cda35ffd64	00000000-0000-0000-0000-000000000001	\N	SYSTEM_SETUP	complete_test_data	41ab0c83-a76c-4e39-87cc-4397794e8cc4	\N	{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-09-02T23:02:59.824472+00:00"}	\N	2025-09-02 23:02:59.824472+00
1e894abc-7dc6-4403-a6bf-d04f20143e19	00000000-0000-0000-0000-000000000001	\N	MIGRATION_APPLIED	database	d82fcb2c-0ca4-4e58-840f-2cd23ac8d67b	\N	{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}	127.0.0.1	2025-09-02 23:03:00.241275+00
09172c69-22c9-46ff-ae1d-603b526f0fde	11111111-1111-1111-1111-111111111111	\N	INSERT	patients	ca173e25-c9c4-448d-bf04-57c509822754	\N	{"id": "ca173e25-c9c4-448d-bf04-57c509822754", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-09-02T23:03:00.598086+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:03:00.598086+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-09-02 23:03:00.598086+00
8689c58f-6bb3-474b-ac64-9fed53356d1a	00000000-0000-0000-0000-000000000001	\N	UPDATE	patients	73a9b728-89d2-4e47-92cd-5df455713f8d	\N	{"id": "73a9b728-89d2-4e47-92cd-5df455713f8d", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": null, "created_at": "2025-08-31T22:23:49.541575+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:49.541575+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-09-06 15:36:21.701632+00
\.


ALTER TABLE public.audit_logs ENABLE TRIGGER ALL;

--
-- Data for Name: bancos_brasil; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.bancos_brasil DISABLE TRIGGER ALL;

COPY public.bancos_brasil (id, codigo_bacen, nome_banco, nome_completo, ispb, tipo_instituicao, ativo, popular, digital, created_at) FROM stdin;
\.


ALTER TABLE public.bancos_brasil ENABLE TRIGGER ALL;

--
-- Data for Name: bank_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.bank_accounts DISABLE TRIGGER ALL;

COPY public.bank_accounts (id, tenant_id, chart_account_id, name, bank_code, bank_name, agency, account_number, account_type, initial_balance, current_balance, active, created_at, updated_at, auto_import, ofx_import_enabled, last_statement_date, last_reconciled_date) FROM stdin;
833a4e21-98e2-4313-9c3d-f6597f233e7e	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Banco do Brasil - Conta Corrente	001	Banco do Brasil S.A.	1234-5	12345-6	CORRENTE	50000.00	60000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
a8546f01-6107-4c97-804f-2e4f38ef6e7b	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Bradesco - Conta Corrente	237	Banco Bradesco S.A.	0987-6	98765-4	CORRENTE	25000.00	35000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
0974fa56-cac6-4139-9fe8-77d507cf9189	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Itaú - Poupança	341	Itaú Unibanco S.A.	5678-9	56789-0	POUPANCA	10000.00	20000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
f8a510d1-0de3-49b2-bafb-38ac2f1d4f24	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Banco do Brasil - Conta Corrente	001	Banco do Brasil S.A.	1234-5	12345-6	CORRENTE	50000.00	60000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
bb44e63f-f1c2-4300-9c50-306cfb532895	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Bradesco - Conta Corrente	237	Banco Bradesco S.A.	0987-6	98765-4	CORRENTE	25000.00	35000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
bf536da2-4215-494f-a7b7-ccc7a025b7fb	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Itaú - Poupança	341	Itaú Unibanco S.A.	5678-9	56789-0	POUPANCA	10000.00	20000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
\.


ALTER TABLE public.bank_accounts ENABLE TRIGGER ALL;

--
-- Data for Name: bank_statement_imports; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.bank_statement_imports DISABLE TRIGGER ALL;

COPY public.bank_statement_imports (id, tenant_id, bank_account_id, filename, file_hash, file_size, statement_start_date, statement_end_date, opening_balance, closing_balance, status, total_transactions, processed_transactions, matched_transactions, error_message, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.bank_statement_imports ENABLE TRIGGER ALL;

--
-- Data for Name: bank_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.bank_transactions DISABLE TRIGGER ALL;

COPY public.bank_transactions (id, tenant_id, bank_account_id, import_id, transaction_date, value_date, amount, transaction_type, description, memo, reference_number, reconciled, reconciled_at, reconciled_by, matched_entity_type, matched_entity_id, created_at) FROM stdin;
\.


ALTER TABLE public.bank_transactions ENABLE TRIGGER ALL;

--
-- Data for Name: bank_reconciliation_suggestions; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.bank_reconciliation_suggestions DISABLE TRIGGER ALL;

COPY public.bank_reconciliation_suggestions (id, tenant_id, bank_transaction_id, suggested_entity_type, suggested_entity_id, confidence_score, match_criteria, status, processed_at, processed_by, created_at) FROM stdin;
\.


ALTER TABLE public.bank_reconciliation_suggestions ENABLE TRIGGER ALL;

--
-- Data for Name: brazilian_banks; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.brazilian_banks DISABLE TRIGGER ALL;

COPY public.brazilian_banks (id, bank_code, bank_name, bank_full_name, is_popular, is_digital, created_at) FROM stdin;
\.


ALTER TABLE public.brazilian_banks ENABLE TRIGGER ALL;

--
-- Data for Name: brazilian_cities_iss; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.brazilian_cities_iss DISABLE TRIGGER ALL;

COPY public.brazilian_cities_iss (id, ibge_code, city_name, state_code, iss_rate, nfse_required, created_at) FROM stdin;
\.


ALTER TABLE public.brazilian_cities_iss ENABLE TRIGGER ALL;

--
-- Data for Name: cfop_codes; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.cfop_codes DISABLE TRIGGER ALL;

COPY public.cfop_codes (id, cfop_code, description, operation_type, applies_to_services, generates_iss, active, created_at) FROM stdin;
\.


ALTER TABLE public.cfop_codes ENABLE TRIGGER ALL;

--
-- Data for Name: clinic_fiscal_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.clinic_fiscal_settings DISABLE TRIGGER ALL;

COPY public.clinic_fiscal_settings (id, tenant_id, cnpj, inscricao_municipal, cnae_principal, cnae_descricao, municipio_ibge_code, municipio_nome, uf, regime_tributario, optante_simples, simples_anexo, iss_aliquota, iss_retencao_obrigatoria, nfse_ambiente, nfse_certificado_path, nfse_senha_certificado, configuracao_completa, active, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.clinic_fiscal_settings ENABLE TRIGGER ALL;

--
-- Data for Name: cnae_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.cnae_clinicas DISABLE TRIGGER ALL;

COPY public.cnae_clinicas (id, cnae_code, cnae_description, specialty_type, simples_anexo, iss_applies, created_at) FROM stdin;
\.


ALTER TABLE public.cnae_clinicas ENABLE TRIGGER ALL;

--
-- Data for Name: cnae_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.cnae_codes_clinicas DISABLE TRIGGER ALL;

COPY public.cnae_codes_clinicas (id, cnae_code, description, category, llc_code, llc_description, allows_mei, iss_rate_min, iss_rate_max, active, created_at) FROM stdin;
\.


ALTER TABLE public.cnae_codes_clinicas ENABLE TRIGGER ALL;

--
-- Data for Name: compliance_validations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.compliance_validations DISABLE TRIGGER ALL;

COPY public.compliance_validations (id, tenant_id, validation_type, validation_name, validation_period, status, validation_result, error_details, recommendations, confidence_score, critical_issues, warning_issues, validated_at, validated_by, created_at) FROM stdin;
\.


ALTER TABLE public.compliance_validations ENABLE TRIGGER ALL;

--
-- Data for Name: contracts; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.contracts DISABLE TRIGGER ALL;

COPY public.contracts (id, tenant_id, customer_id, template_id, contract_number, title, content, total_value, start_date, end_date, status, variables_data, created_by, created_at, updated_at, contract_type, parent_contract_id, patient_id, total_procedures, completed_procedures) FROM stdin;
62d081dc-cc15-4b58-8cb8-96526295e4e3	00000000-0000-0000-0000-000000000001	\N	d9e4a876-0229-4481-b07c-d9847b638ac9	TEMPLATE_ORTODONTIA	Contrato de Tratamento Ortodôntico	CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS - ORTODONTIA\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Tratamento ortodôntico completo conforme plano de tratamento apresentado.\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nPRAZO: {{treatment_duration}} meses\n\nRESPONSABILIDADES DO PACIENTE:\n- Comparecer às consultas mensais\n- Seguir as orientações do ortodontista\n- Manter higiene adequada do aparelho\n\nRESPONSABILIDADES DA CLÍNICA:\n- Fornecer tratamento ortodôntico de qualidade\n- Realizar ajustes mensais\n- Orientar sobre cuidados\n\nGARANTIA: 12 meses após término do tratamento ativo.\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2027-08-31	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "ortodontia"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
82038edd-7698-4903-ae9b-8e3a2bdb5d65	00000000-0000-0000-0000-000000000001	\N	dd28f0c2-e989-4094-96cb-932ecbdd8614	TEMPLATE_IMPLANTE	Contrato de Implante Dentário	CONTRATO DE PRESTAÇÃO DE SERVIÇOS - IMPLANTODONTIA\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Implante dentário osteointegrado com prótese conforme planejamento.\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nETAPAS DO TRATAMENTO:\n1. Cirurgia de implante\n2. Período de osseointegração (3-6 meses)\n3. Confecção e instalação da prótese\n\nGARANTIAS:\n- Implante: 5 anos\n- Prótese: 2 anos\n\nCONTRAINDICAÇÕES:\n- Gravidez\n- Doenças sistêmicas descompensadas\n- Tabagismo excessivo\n\nO paciente declara estar ciente dos riscos e benefícios do tratamento.\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2026-08-31	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "contract_date", "doctor_name", "doctor_cro"], "template_type": "implantodontia"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
0e58cd5f-e096-4c6d-bd1c-ccde51672adf	00000000-0000-0000-0000-000000000001	\N	c096f2f4-35d5-4976-81e5-04bb58d76425	TEMPLATE_GERAL	Contrato de Tratamento Odontológico Geral	CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Prestação de serviços odontológicos conforme plano de tratamento.\n\nPROCEDIMENTOS INCLUSOS:\n{{procedures_list}}\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nPRAZO DE EXECUÇÃO: {{treatment_duration}}\n\nTERMOS GERAIS:\n- Todos os materiais utilizados são de primeira qualidade\n- Garantia conforme tabela específica por procedimento\n- Reagendamento com 24h de antecedência\n- Tolerância de 15 minutos de atraso\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2026-02-28	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "procedures_list", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "geral"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
\.


ALTER TABLE public.contracts ENABLE TRIGGER ALL;

--
-- Data for Name: contract_addenda; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.contract_addenda DISABLE TRIGGER ALL;

COPY public.contract_addenda (id, tenant_id, contract_id, addendum_number, type, description, content, additional_services, financial_changes, status, approval_workflow, auto_generate_financial, auto_generate_nf, cost_center_id, created_at, effective_date, signed_at) FROM stdin;
\.


ALTER TABLE public.contract_addenda ENABLE TRIGGER ALL;

--
-- Data for Name: contract_signatures; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.contract_signatures DISABLE TRIGGER ALL;

COPY public.contract_signatures (id, tenant_id, contract_id, signer_type, signer_id, signature_method, signed_at, ip_address, geolocation, created_at) FROM stdin;
\.


ALTER TABLE public.contract_signatures ENABLE TRIGGER ALL;

--
-- Data for Name: contract_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.contract_templates DISABLE TRIGGER ALL;

COPY public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active, created_at, updated_at) FROM stdin;
9335d89a-96d8-4442-8bf0-321ee57a07dc	11111111-1111-1111-1111-111111111111	Contrato Odontológico Padrão	odontologia	1	CONTRATO ODONTO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
9de14757-2e11-4155-a015-b42ca6ea2a01	11111111-1111-1111-1111-111111111111	Contrato Médico Padrão	medicina	1	CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
fa4709cc-e6f1-49bc-b96e-c7c660ea37e0	11111111-1111-1111-1111-111111111111	Contrato Fisioterapia Padrão	fisioterapia	1	CONTRATO FISIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
36adf2dc-5bff-48b4-81f6-f034b411aec9	11111111-1111-1111-1111-111111111111	Contrato Fonoaudiologia Padrão	fonoaudiologia	1	CONTRATO FONO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
de39e9de-a4a0-46f7-bcda-d845cd1f3393	11111111-1111-1111-1111-111111111111	Contrato Radiologia Padrão	radiologia	1	CONTRATO RADIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
858dd417-87c5-4c4e-9968-00302da9e4e4	11111111-1111-1111-1111-111111111111	Contrato Odontológico Padrão	odontologia	1	CONTRATO ODONTO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
b5c89b3a-7de0-4924-af6d-8cef3ab6a2e8	11111111-1111-1111-1111-111111111111	Contrato Médico Padrão	medicina	1	CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
ec767f2b-c9ea-49c2-ba20-6de6a494becd	11111111-1111-1111-1111-111111111111	Contrato Fisioterapia Padrão	fisioterapia	1	CONTRATO FISIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
26c6863c-6950-4ccf-8613-ee7ecc6daa1b	11111111-1111-1111-1111-111111111111	Contrato Fonoaudiologia Padrão	fonoaudiologia	1	CONTRATO FONO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
63927dde-0c51-4448-84b3-88aee48e3d00	11111111-1111-1111-1111-111111111111	Contrato Radiologia Padrão	radiologia	1	CONTRATO RADIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
6fe075ef-c4d8-4b2b-9ba8-4c7c5f3da3e2	00000000-0000-0000-0000-000000000001	Contrato Odontologia Demo	odontologia	1	Contrato padrão odontologia demo	[]	[]	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
c4b30ffd-6792-460b-975b-411ed4a4e5c3	00000000-0000-0000-0000-000000000001	Contrato Medicina Demo	medicina	1	Contrato padrão medicina demo	[]	[]	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
\.


ALTER TABLE public.contract_templates ENABLE TRIGGER ALL;

--
-- Data for Name: wizard_avaliacoes; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.wizard_avaliacoes DISABLE TRIGGER ALL;

COPY public.wizard_avaliacoes (id, tenant_id, wizard_id, status, current_step, completed_steps, patient_selection, complementary_data, anamnesis_type, anamnesis_data, evaluation_record, odontogram_findings, treatment_plan, budget_data, sale_conversion, contract_generation, procedure_scheduling, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.wizard_avaliacoes ENABLE TRIGGER ALL;

--
-- Data for Name: fichas_avaliacao; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.fichas_avaliacao DISABLE TRIGGER ALL;

COPY public.fichas_avaliacao (id, tenant_id, patient_id, dentist_id, wizard_id, evaluation_date, evaluation_type, chief_complaint, medical_history, allergies, medications, previous_treatments, family_history, social_history, clinical_findings, diagnosis, treatment_plan, urgency_level, follow_up_needed, follow_up_date, notes, status, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.fichas_avaliacao ENABLE TRIGGER ALL;

--
-- Data for Name: fiscal_compliance_checks; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.fiscal_compliance_checks DISABLE TRIGGER ALL;

COPY public.fiscal_compliance_checks (id, tenant_id, cnpj, situacao_fiscal, regime_tributario, natureza_juridica, mei, is_compliant, compliance_issues, api_response, api_success, checked_at, valid_until, created_at) FROM stdin;
2a77e0f3-783a-4987-986e-e8f05a38541f	00000000-0000-0000-0000-000000000001	11111111000111	ATIVA	SIMPLES_NACIONAL	SOCIEDADE LIMITADA	f	t	[]	\N	t	2025-08-31 22:23:49.183542+00	2025-09-30 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


ALTER TABLE public.fiscal_compliance_checks ENABLE TRIGGER ALL;

--
-- Data for Name: fiscal_obligations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.fiscal_obligations DISABLE TRIGGER ALL;

COPY public.fiscal_obligations (id, tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, due_month, active, auto_generate, last_generated_period, last_generated_at, next_due_date, created_at, updated_at) FROM stdin;
3f336c68-ff35-4f2e-9874-54e4b835e595	00000000-0000-0000-0000-000000000001	SPED_ECD	SPED - Escrituração Contábil Digital	Obrigação acessória para transmissão da escrituração contábil	annual	31	5	t	t	\N	\N	2026-05-31	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
c49cb824-a577-4147-8748-83f7cd332c16	00000000-0000-0000-0000-000000000001	ISS_MONTHLY	ISS - Imposto Sobre Serviços	Recolhimento mensal do ISS sobre prestação de serviços	monthly	15	\N	t	t	\N	\N	2025-10-15	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
5657efd4-d154-4ce9-b65b-aa656635050d	00000000-0000-0000-0000-000000000001	DEFIS_ANNUAL	DEFIS - Declaração de Informações Socioeconômicas e Fiscais	Declaração anual do Simples Nacional	annual	31	\N	t	t	\N	\N	2025-10-03	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
\.


ALTER TABLE public.fiscal_obligations ENABLE TRIGGER ALL;

--
-- Data for Name: nfe_imports; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.nfe_imports DISABLE TRIGGER ALL;

COPY public.nfe_imports (id, tenant_id, consultation_date, initial_nsu, final_nsu, status, total_documents, processed_documents, new_suppliers, new_products, new_purchases, error_message, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.nfe_imports ENABLE TRIGGER ALL;

--
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.purchase_orders DISABLE TRIGGER ALL;

COPY public.purchase_orders (id, tenant_id, supplier_id, cost_center_id, order_number, description, total_amount, order_date, expected_delivery_date, status, approved_by, approved_at, observations, created_by, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.purchase_orders ENABLE TRIGGER ALL;

--
-- Data for Name: imported_nfe; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.imported_nfe DISABLE TRIGGER ALL;

COPY public.imported_nfe (id, tenant_id, import_id, nfe_key, nfe_number, nfe_series, emission_date, supplier_cnpj, supplier_name, supplier_id, total_value, icms_value, ipi_value, processed, purchase_created, purchase_id, xml_content, created_at) FROM stdin;
\.


ALTER TABLE public.imported_nfe ENABLE TRIGGER ALL;

--
-- Data for Name: treatment_plans; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.treatment_plans DISABLE TRIGGER ALL;

COPY public.treatment_plans (id, tenant_id, patient_id, dentist_id, plan_number, title, description, status, created_date, approved_date, start_date, completion_date, total_estimated_cost, total_sessions, estimated_duration_months, approved_by, approval_notes, clinical_notes, patient_concerns, created_at, updated_at, quote_status, assigned_secretary_id, quote_sent_at, quote_responded_at, total_value, payment_terms, kanban_position, quote_notes, quote_valid_until) FROM stdin;
\.


ALTER TABLE public.treatment_plans ENABLE TRIGGER ALL;

--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.quotes DISABLE TRIGGER ALL;

COPY public.quotes (id, tenant_id, patient_id, treatment_plan_id, professional_id, quote_number, title, description, subtotal, discount_percent, discount_amount, total_amount, payment_method, installments_count, down_payment, installment_value, issue_date, validity_date, status, approved_date, approved_by, rejection_reason, terms_conditions, internal_notes, created_at, updated_at) FROM stdin;
d43cd6cd-ba6c-46cf-9420-13a0ee74d762	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	\N	44444444-4444-4444-4444-444444444444	ORC-001-2025	Orçamento - Tratamento Ortodôntico Completo	Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses	6080.00	10.00	608.00	5472.00	Cartão de crédito em 24x	24	500.00	207.17	2025-08-31	2025-09-30	ENVIADO	\N	\N	\N	Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.	\N	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
\.


ALTER TABLE public.quotes ENABLE TRIGGER ALL;

--
-- Data for Name: installments; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.installments DISABLE TRIGGER ALL;

COPY public.installments (id, tenant_id, account_receivable_id, account_payable_id, quote_id, contract_id, installment_number, total_installments, original_amount, interest_amount, penalty_amount, discount_amount, paid_amount, remaining_amount, due_date, payment_date, status, payment_method, bank_account_id, notes, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.installments ENABLE TRIGGER ALL;

--
-- Data for Name: integration_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.integration_configurations DISABLE TRIGGER ALL;

COPY public.integration_configurations (id, tenant_id, integration_type, integration_name, api_credentials, api_settings, active, last_test_at, last_test_result, monthly_limit, current_usage, reset_date, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.integration_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: intelligent_cache; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.intelligent_cache DISABLE TRIGGER ALL;

COPY public.intelligent_cache (id, tenant_id, cache_key, cache_category, cached_data, data_size, expires_at, dependencies, hit_count, last_accessed_at, created_at) FROM stdin;
\.


ALTER TABLE public.intelligent_cache ENABLE TRIGGER ALL;

--
-- Data for Name: internal_notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.internal_notifications DISABLE TRIGGER ALL;

COPY public.internal_notifications (id, tenant_id, user_id, type, title, message, related_entity_type, related_entity_id, action_url, action_label, priority, read_at, dismissed_at, created_at) FROM stdin;
\.


ALTER TABLE public.internal_notifications ENABLE TRIGGER ALL;

--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.inventory_items DISABLE TRIGGER ALL;

COPY public.inventory_items (id, tenant_id, code, name, category, unit, current_stock, minimum_stock, maximum_stock, average_cost, storage_location, active, created_at) FROM stdin;
\.


ALTER TABLE public.inventory_items ENABLE TRIGGER ALL;

--
-- Data for Name: item_fiscal_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.item_fiscal_categories DISABLE TRIGGER ALL;

COPY public.item_fiscal_categories (id, tenant_id, category_code, category_name, category_description, cfop_venda, cfop_compra, revenue_account_code, expense_account_code, inventory_account_code, generates_iss, generates_icms, iss_rate, default_cost_center, active, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.item_fiscal_categories ENABLE TRIGGER ALL;

--
-- Data for Name: journal_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.journal_entries DISABLE TRIGGER ALL;

COPY public.journal_entries (id, tenant_id, accounting_entry_id, chart_account_id, cost_center_id, debit_amount, credit_amount, description, line_number, created_at) FROM stdin;
\.


ALTER TABLE public.journal_entries ENABLE TRIGGER ALL;

--
-- Data for Name: mei_federal_configuration; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.mei_federal_configuration DISABLE TRIGGER ALL;

COPY public.mei_federal_configuration (id, service_name, coverage_description, webservice_url, webservice_homolog_url, max_annual_revenue, max_monthly_revenue, active, last_updated_at, created_at) FROM stdin;
5ea5ae0f-6096-4761-9268-b6b3766624b9	MEI Federal	Cobertura nacional completa - 5.568 municípios	https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx	https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx	81000.00	6750.00	t	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


ALTER TABLE public.mei_federal_configuration ENABLE TRIGGER ALL;

--
-- Data for Name: municipios_iss; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.municipios_iss DISABLE TRIGGER ALL;

COPY public.municipios_iss (id, codigo_ibge, nome, uf, regiao, iss_aliquota_minima, iss_aliquota_maxima, iss_aliquota_servicos_saude, nfse_obrigatorio, nfse_valor_minimo, active, created_at) FROM stdin;
\.


ALTER TABLE public.municipios_iss ENABLE TRIGGER ALL;

--
-- Data for Name: ncm_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.ncm_codes_clinicas DISABLE TRIGGER ALL;

COPY public.ncm_codes_clinicas (id, ncm_code, description, category, clinic_usage, active, created_at) FROM stdin;
\.


ALTER TABLE public.ncm_codes_clinicas ENABLE TRIGGER ALL;

--
-- Data for Name: nfe_products; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.nfe_products DISABLE TRIGGER ALL;

COPY public.nfe_products (id, tenant_id, nfe_id, item_number, product_code, product_name, ncm_code, cest_code, quantity, unit, unit_value, total_value, icms_percentage, ipi_percentage, matched_product_id, auto_created_product, created_at) FROM stdin;
\.


ALTER TABLE public.nfe_products ENABLE TRIGGER ALL;

--
-- Data for Name: nfse_autorizador_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.nfse_autorizador_configurations DISABLE TRIGGER ALL;

COPY public.nfse_autorizador_configurations (id, autorizador_name, description, municipios_count, coverage_percentage, webservice_url, webservice_homolog_url, soap_version, xml_namespace, requires_certificate, active, last_tested_at, created_at, updated_at) FROM stdin;
00b02004-0ee9-4144-92bc-2f548224fd21	Ginfes	Sistema Ginfes - Maior cobertura ABRASF	800	14.40	http://ginfes.com.br/servico_enviar_lote_rps_envio.asmx	\N	1.2	http://www.ginfes.com.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
9668ef64-eacb-44d6-8da6-2439f1916489	Betha	Sistema Betha - Segunda maior cobertura	400	7.20	http://e-gov.betha.com.br/e-nota-contribuinte-ws/notaFiscal	\N	1.2	http://www.betha.com.br/e-nota-contribuinte-ws/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
9be30ec1-4f92-4f8f-953e-0c334ce790ab	ISS.net	Sistema ISS.net - Terceira maior cobertura	300	5.40	http://iss.net.br/webservices/nfse.asmx	\N	1.2	http://iss.net.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
7a2c9b7e-904b-4de7-b46a-c6161fdff286	WebISS	Sistema WebISS - Quarta maior cobertura	200	3.60	http://webiss.com.br/ws/nfse.asmx	\N	1.2	http://webiss.com.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


ALTER TABLE public.nfse_autorizador_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: nfse_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.nfse_configurations DISABLE TRIGGER ALL;

COPY public.nfse_configurations (id, tenant_id, cnpj, inscricao_municipal, regime_tributario, optante_simples, nfse_service_url, municipio_codigo, municipio_nome, uf, use_mei_federal, use_abrasf_municipal, auto_select_engine, active, created_at, updated_at) FROM stdin;
60c87edd-207b-4e97-b84e-0887026be1ab	00000000-0000-0000-0000-000000000001	11111111000111	12345678	simples_nacional	t	http://localhost:8001	3550308	São Paulo	SP	t	t	t	t	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


ALTER TABLE public.nfse_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.services DISABLE TRIGGER ALL;

COPY public.services (id, tenant_id, tuss_code, cbhpm_code, sus_code, name, description, category, subcategory, specialty_category, complexity_level, duration_minutes, reference_price, clinic_price, requires_authorization, age_restriction, gender_restriction, frequency_limit, is_official, active, created_at, updated_at) FROM stdin;
be9b454c-bb7b-4f85-8f45-8ac86656a40b	00000000-0000-0000-0000-000000000001	31101012	81000030	\N	Consulta odontológica inicial	Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento	Consultas	Consulta inicial	odontologia	low	60	85.00	120.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
b6f6dc08-ae75-4504-ba56-10772b82be76	00000000-0000-0000-0000-000000000001	31101020	81000048	\N	Consulta odontológica de retorno	Consulta de acompanhamento e reavaliação do tratamento em andamento	Consultas	Consulta retorno	odontologia	low	30	55.00	80.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
28687c21-3a17-4d7a-a296-3e5e5ec5276d	00000000-0000-0000-0000-000000000001	31101038	81000056	\N	Consulta de urgência odontológica	Atendimento odontológico de urgência para alívio da dor	Consultas	Urgência	odontologia	medium	45	95.00	150.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
3a122c11-3f3d-4b62-8c80-7b7888e193e9	00000000-0000-0000-0000-000000000001	31301010	82000015	\N	Restauração de amálgama - uma face	Restauração dentária com amálgama em uma face do dente	Dentística	Restaurações diretas	odontologia	medium	45	125.00	180.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
51b491c2-46a8-4b75-a9d5-63686d169ef2	00000000-0000-0000-0000-000000000001	31301028	82000023	\N	Restauração de resina composta - uma face	Restauração dentária com resina composta fotopolimerizável em uma face	Dentística	Restaurações diretas	odontologia	medium	60	185.00	250.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
699e0f57-03ef-4c04-89a5-671ac39ded52	00000000-0000-0000-0000-000000000001	31301036	82000031	\N	Restauração de resina composta - duas faces	Restauração dentária com resina composta em duas faces do dente	Dentística	Restaurações diretas	odontologia	medium	75	245.00	320.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
722fa4c5-ca67-4ad7-a4ee-c5be7e95fd7a	00000000-0000-0000-0000-000000000001	31501016	83000011	\N	Tratamento endodôntico em dente anterior	Tratamento de canal em dente anterior (incisivos e caninos)	Endodontia	Tratamento de canal	odontologia	high	90	485.00	650.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
4e281a2f-75ad-439a-81a6-f5deb445d2dd	00000000-0000-0000-0000-000000000001	31501024	83000029	\N	Tratamento endodôntico em pré-molar	Tratamento de canal em dente pré-molar (um ou dois canais)	Endodontia	Tratamento de canal	odontologia	high	120	685.00	850.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
9e13c98b-ee95-44d4-8e89-b819533fd907	00000000-0000-0000-0000-000000000001	31501032	83000037	\N	Tratamento endodôntico em molar	Tratamento de canal em dente molar (três ou mais canais)	Endodontia	Tratamento de canal	odontologia	high	150	885.00	1200.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c36a4ef6-caa2-4a68-91c9-451a5668c525	00000000-0000-0000-0000-000000000001	31401014	85000013	\N	Raspagem alisamento e polimento supragengival	Limpeza dental - remoção de tártaro supragengival por sextante	Periodontia	Profilaxia	odontologia	low	45	105.00	150.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c57bfc37-8ad0-402d-a8d4-3b5c3c466309	00000000-0000-0000-0000-000000000001	31401022	85000021	\N	Raspagem alisamento e polimento subgengival	Raspagem subgengival por sextante	Periodontia	Tratamento periodontal	odontologia	medium	60	145.00	200.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
8d31641c-bab7-4607-9228-37d1bfe7e3eb	00000000-0000-0000-0000-000000000001	31701016	84000017	\N	Exodontia de dente decíduo	Extração de dente de leite	Cirurgia Oral	Exodontia simples	odontologia	low	30	85.00	120.00	f	0-12	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
98dd7091-7065-4d7c-8046-b5cdce4a360c	00000000-0000-0000-0000-000000000001	31701024	84000025	\N	Exodontia de dente permanente	Extração de dente permanente erupcionado	Cirurgia Oral	Exodontia simples	odontologia	medium	45	155.00	220.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
90a543b1-be7b-4f40-9a6a-8db7c6652cdb	00000000-0000-0000-0000-000000000001	31701040	84000041	\N	Exodontia de dente incluso/impactado	Extração cirúrgica de dente incluso ou impactado	Cirurgia Oral	Exodontia complexa	odontologia	high	120	485.00	650.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
2046bf54-c541-454b-99f9-baf805c87669	00000000-0000-0000-0000-000000000001	31201016	87000015	\N	Documentação ortodôntica	Documentação completa para planejamento ortodôntico	Ortodontia	Documentação	odontologia	medium	90	325.00	450.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c4292cdf-f9fe-4da6-8570-be61a1023323	00000000-0000-0000-0000-000000000001	31201024	87000023	\N	Instalação de aparelho ortodôntico fixo	Instalação de aparelho ortodôntico fixo metálico	Ortodontia	Instalação	odontologia	high	120	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
add6cde4-1bcb-4e64-bebf-25ffe0ae68e2	00000000-0000-0000-0000-000000000001	31201032	87000031	\N	Manutenção ortodôntica mensal	Consulta mensal de manutenção ortodôntica com ajustes	Ortodontia	Manutenção	odontologia	medium	30	165.00	220.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
03df8875-d5ed-4ec8-baa9-ec5fb83e7ab8	00000000-0000-0000-0000-000000000001	31901014	86000019	\N	Coroa total metálica	Confecção e instalação de coroa total metálica	Prótese	Coroas unitárias	odontologia	high	120	885.00	1200.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
8d045b86-8738-48aa-8421-5107881b9f31	00000000-0000-0000-0000-000000000001	31901022	86000027	\N	Coroa total metalocerâmica	Confecção e instalação de coroa total metalocerâmica	Prótese	Coroas unitárias	odontologia	high	150	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
d37ec866-9668-4ca3-9d1b-bd64c9a30d71	00000000-0000-0000-0000-000000000001	31901064	86000069	\N	Prótese total	Confecção de prótese total (dentadura)	Prótese	Próteses totais	odontologia	high	150	1485.00	2000.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
a2e0bb69-7056-4625-bc3a-31717dc84847	00000000-0000-0000-0000-000000000001	31801012	88000011	\N	Implante dentário osteointegrado	Instalação de implante dentário osteointegrado	Implantodontia	Implantes	odontologia	high	90	1885.00	2500.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
db5745f2-c8af-48c8-a23f-d79ae35c0845	00000000-0000-0000-0000-000000000001	31801038	88000037	\N	Coroa sobre implante	Confecção de coroa protética sobre implante	Implantodontia	Próteses sobre implantes	odontologia	high	120	1485.00	2000.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
bee91174-fc34-40d3-b762-655464522b0c	00000000-0000-0000-0000-000000000001	31601012	89000013	\N	Aplicação tópica de flúor	Aplicação tópica de flúor para prevenção de cáries	Odontopediatria	Prevenção	odontologia	low	20	45.00	70.00	f	0-18	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
f0cb2769-b9ec-4b95-913d-e81b139973aa	00000000-0000-0000-0000-000000000001	31601020	89000021	\N	Selante de fóssulas e fissuras	Aplicação de selante em fóssulas e fissuras	Odontopediatria	Prevenção	odontologia	low	30	65.00	95.00	f	0-18	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
62e25702-52b7-4ca3-9e19-6ce2cd571b24	00000000-0000-0000-0000-000000000001	40201015	40201015	\N	Radiografia periapical	Radiografia periapical de dente específico	Radiologia	Radiografia intraoral	radiologia	low	10	25.00	40.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
f9c56d3e-605e-4b13-a899-a069acc464bd	00000000-0000-0000-0000-000000000001	40201049	40201049	\N	Radiografia panorâmica	Radiografia panorâmica dos maxilares	Radiologia	Radiografia extraoral	radiologia	medium	20	85.00	120.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
0b27d410-3cd7-41ea-99d7-2b5e4255ae07	00000000-0000-0000-0000-000000000001	40801020	40801020	\N	Tomografia cone beam	Tomografia computadorizada cone beam para implantodontia	Radiologia	Tomografia	radiologia	high	25	385.00	520.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
1cecfd51-814e-4d5f-8f59-89db90f4c8f4	00000000-0000-0000-0000-000000000001	31301078	82000081	\N	Clareamento dental em consultório	Clareamento dental supervisionado em consultório	Estética	Clareamento	odontologia	medium	90	485.00	650.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c898ffdc-0e87-44e3-83eb-b4b85c50b6b7	00000000-0000-0000-0000-000000000001	31301094	82000107	\N	Faceta de porcelana	Confecção e instalação de faceta de porcelana	Estética	Facetas	odontologia	high	120	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
16d9797f-d449-46e5-a838-8c088f017771	00000000-0000-0000-0000-000000000001	33001012	92000013	\N	Aplicação de toxina botulínica	Aplicação de toxina botulínica para fins terapêuticos	Harmonização	Toxina botulínica	odontologia	medium	45	485.00	650.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
99abf398-2254-4b60-b8f1-7ef1e4d869f2	00000000-0000-0000-0000-000000000001	33001020	92000021	\N	Preenchimento com ácido hialurônico	Preenchimento facial com ácido hialurônico	Harmonização	Preenchimentos	odontologia	medium	60	685.00	900.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
\.


ALTER TABLE public.services ENABLE TRIGGER ALL;

--
-- Data for Name: tenant_certificates; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.tenant_certificates DISABLE TRIGGER ALL;

COPY public.tenant_certificates (id, tenant_id, certificate_type, certificate_name, certificate_serial, certificate_subject, certificate_issuer, valid_from, valid_until, certificate_pfx, password_hash, token_serial, token_label, use_for_nfse, use_for_nfe, active, last_tested_at, test_result, created_at, updated_at) FROM stdin;
316a5866-804e-4d06-950a-d02a63b709e0	00000000-0000-0000-0000-000000000001	A1	Certificado Demo A1	DEMO123456789	CN=VittaSystem Clinical Default:11111111000111	CN=AC DEMO, O=ICP-Brasil	2024-01-01	2025-12-31	\\x504b030414000000080000000000000000000000000000000000000000	$2a$10$demopasswordhash	\N	\N	t	f	t	\N	{}	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


ALTER TABLE public.tenant_certificates ENABLE TRIGGER ALL;

--
-- Data for Name: nfse_emissions; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.nfse_emissions DISABLE TRIGGER ALL;

COPY public.nfse_emissions (id, tenant_id, patient_id, service_id, account_receivable_id, numero_nfse, serie, data_emissao, descricao_servico, valor_servico, codigo_servico, emission_engine, municipio_codigo, autorizador_used, certificate_id, status, error_message, xml_request, xml_response, link_visualizacao, response_time_ms, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.nfse_emissions ENABLE TRIGGER ALL;

--
-- Data for Name: notification_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.notification_templates DISABLE TRIGGER ALL;

COPY public.notification_templates (id, tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, active, default_template, brand_colors, custom_css, created_at, updated_at) FROM stdin;
ba4d1e7a-ca53-4083-ac02-78411c0e4d8d	00000000-0000-0000-0000-000000000001	Lembrete Consulta	whatsapp	appointment	Lembrete de Consulta	Olá {{patient_name}}! Você tem uma consulta marcada para {{appointment_date}} às {{appointment_time}} com {{professional_name}}. 🦷	["patient_name", "appointment_date", "appointment_time", "professional_name"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
e17ae081-1db7-47db-b035-a53497f493e7	00000000-0000-0000-0000-000000000001	Cobrança Vencimento	email	payment	Cobrança - Vencimento {{due_date}}	Prezado(a) {{customer_name}},<br><br>Informamos que sua cobrança no valor de R$ {{amount}} vence em {{due_date}}.<br><br>Para quitação, acesse: {{payment_link}}	["customer_name", "amount", "due_date", "payment_link"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
913c9d4e-8332-40d2-b21c-bfb11e106f0a	00000000-0000-0000-0000-000000000001	Alerta Compliance	push	compliance	Alerta Fiscal	Atenção: {{obligation_name}} vence em {{days_remaining}} dias.	["obligation_name", "days_remaining", "due_date"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
\.


ALTER TABLE public.notification_templates ENABLE TRIGGER ALL;

--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.notifications DISABLE TRIGGER ALL;

COPY public.notifications (id, tenant_id, recipient_type, recipient_id, recipient_email, recipient_phone, recipient_name, notification_type, subject, message, template_used, channel_config, status, sent_at, delivered_at, read_at, failed_at, failure_reason, source_type, source_reference_id, priority, scheduled_for, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.notifications ENABLE TRIGGER ALL;

--
-- Data for Name: odontogram_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.odontogram_entries DISABLE TRIGGER ALL;

COPY public.odontogram_entries (id, tenant_id, patient_id, tooth_number, surface, condition, procedure, date_recorded, dentist_id, created_at, updated_at) FROM stdin;
cbf18c40-1ec8-4f6e-8c8e-634eaaca6ed8	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	11	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
22bbf4b9-a626-49e1-87f0-e9be70b9ad4d	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	12	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
1985c737-b8f5-4a74-8dd5-0a8358e6c8ca	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	13	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
5bead449-578f-4dc7-9564-60f87161bf9c	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	21	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
65e24985-04f9-440d-8bfb-fa5b6c5b42ad	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	22	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6febd7a3-fb64-4977-a619-3e805e81c5ff	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	23	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f34b8d5a-3008-4867-bbed-142fd98b8ce6	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	16	\N	Ausente	Dente perdido - candidato a implante	2025-08-29	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f886060e-6ca5-451d-80b7-4b68d88800d2	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	15	D	Cárie	Cárie distal - necessita restauração	2025-08-29	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6855ab40-6a36-43f3-93e4-17d6e0433343	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	17	O	Restauração	Restauração oclusal em amálgama	2025-08-01	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
801bc812-b1ab-45b8-92a6-d3feab21f76a	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	31	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
c76913b1-cd9b-4bb2-907b-7d1d49e2054e	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	32	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
ce888297-38b7-4af0-9220-52202ebca37a	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	41	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
80a336f6-e4f7-4e3a-b887-fccaef0b7de9	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	42	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
59ef7890-f73a-483c-b489-4d0bf2ca12c7	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	11	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
2e6d7e23-17ae-4ca1-93d9-5f52bd4016be	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	12	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
becd78e5-6e36-401f-9caa-eacb80208801	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	13	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
a119e2c7-961a-4504-8a31-edb1ba563114	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	21	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
5748bd88-149e-4c81-8bea-7356ff101ffb	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	22	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
68e0ef47-1a0a-4743-a69f-ee86924fc200	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	23	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0e733863-c940-4b0d-a060-0ae85a79766b	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	16	\N	Ausente	Dente perdido - candidato a implante	2025-08-31	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0962e7c3-99fd-4252-98ea-533a4f29fcda	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	15	D	Cárie	Cárie distal - necessita restauração	2025-08-31	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
564e2b7b-9fd6-4de8-b6cf-292859dd195e	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	17	O	Restauração	Restauração oclusal em amálgama	2025-08-03	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
eac54194-315c-4d62-aef7-1ae96ebf0b7e	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	31	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
70de877a-48a5-4eb2-b6c7-f191bab38bd6	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	32	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
9cee2c77-0fbf-4a7b-882e-93ff0f888111	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	41	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
79efd4a2-e6b0-43c7-817d-7b99380b2c61	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	42	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


ALTER TABLE public.odontogram_entries ENABLE TRIGGER ALL;

--
-- Data for Name: payment_gateway_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.payment_gateway_configurations DISABLE TRIGGER ALL;

COPY public.payment_gateway_configurations (id, tenant_id, provider, api_key_sandbox, api_key_production, environment, webhook_url, webhook_secret, default_payment_methods, auto_emit_nfse, pix_expires_minutes, boleto_expires_days, boleto_discount_days, boleto_discount_percentage, max_installments, min_installment_value, active, last_tested_at, test_results, created_at, updated_at) FROM stdin;
5f88beb3-f36f-40a6-9bc0-d8ed6bf08f01	00000000-0000-0000-0000-000000000001	asaas	$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4	\N	sandbox	https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas	50347433-2025-43f0-a0c9-251684c2d459	{PIX,BOLETO,CREDIT_CARD}	f	60	7	0	0.00	12	30.00	t	\N	{}	2025-08-31 22:23:49.124803+00	2025-08-31 22:23:49.124803+00
\.


ALTER TABLE public.payment_gateway_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.payment_transactions DISABLE TRIGGER ALL;

COPY public.payment_transactions (id, tenant_id, account_receivable_id, asaas_payment_id, asaas_customer_id, amount, payment_method, installments, status, status_updated_at, pix_qr_code, pix_qr_code_image, pix_expires_at, boleto_url, boleto_barcode, boleto_expires_at, boleto_discount_value, credit_card_link, credit_card_expires_at, credit_card_fee, webhook_received_at, webhook_data, confirmation_code, customer_data, description, external_reference, retry_count, last_retry_at, next_retry_at, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.payment_transactions ENABLE TRIGGER ALL;

--
-- Data for Name: performance_metrics; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.performance_metrics DISABLE TRIGGER ALL;

COPY public.performance_metrics (id, tenant_id, metric_type, metric_name, measured_value, metric_unit, context_data, user_agent, session_id, measured_at) FROM stdin;
\.


ALTER TABLE public.performance_metrics ENABLE TRIGGER ALL;

--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.quote_items DISABLE TRIGGER ALL;

COPY public.quote_items (id, tenant_id, quote_id, service_id, description, quantity, unit_price, discount_percent, discount_amount, total_price, sequence_order, notes, created_at) FROM stdin;
d388489a-285a-4729-9857-05df8c5d3221	00000000-0000-0000-0000-000000000001	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	c4292cdf-f9fe-4da6-8570-be61a1023323	Instalação de aparelho ortodôntico fixo	1	1800.00	0.00	0.00	1800.00	1	\N	2025-08-31 22:23:48.975277+00
2f9259a2-e104-4faa-82a6-260f7a1afa8c	00000000-0000-0000-0000-000000000001	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	add6cde4-1bcb-4e64-bebf-25ffe0ae68e2	Manutenção ortodôntica mensal (24 sessões)	24	220.00	0.00	0.00	5280.00	2	\N	2025-08-31 22:23:48.975277+00
afeb56b5-703a-4dec-9e79-183e60606ea7	00000000-0000-0000-0000-000000000001	4b8252a9-01a2-495c-8b07-2d516bc376eb	21a2f294-8bea-4616-b7a3-200a38b8e584	Instalação de aparelho ortodôntico fixo	1	1800.00	0.00	0.00	1800.00	1	\N	2025-09-02 23:02:59.824472+00
34ad863c-84ee-472b-bb62-abd8ef764471	00000000-0000-0000-0000-000000000001	4b8252a9-01a2-495c-8b07-2d516bc376eb	ccc8e40d-2d1f-459f-8f0e-e6a1f82570cc	Manutenção ortodôntica mensal (24 sessões)	24	220.00	0.00	0.00	5280.00	2	\N	2025-09-02 23:02:59.824472+00
\.


ALTER TABLE public.quote_items ENABLE TRIGGER ALL;

--
-- Data for Name: result_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.result_centers DISABLE TRIGGER ALL;

COPY public.result_centers (id, tenant_id, name, code, tuss_category, specialty, description, revenue_account_id, cost_account_id, profit_margin_target, manager_id, service_classification_rules, active, created_at) FROM stdin;
00114b6e-809e-463a-9716-22f31b96ba06	11111111-1111-1111-1111-111111111111	Centro de Odontologia	ODONTO-001	31	odontologia	\N	\N	\N	0.00	\N	[]	t	2025-08-31 22:23:49.541575+00
fb175ae0-967b-4845-89b4-73ec4154569f	11111111-1111-1111-1111-111111111111	Centro Médico Geral	MED-001	10	medicina	\N	\N	\N	0.00	\N	[]	t	2025-08-31 22:23:49.541575+00
\.


ALTER TABLE public.result_centers ENABLE TRIGGER ALL;

--
-- Data for Name: sefaz_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.sefaz_configurations DISABLE TRIGGER ALL;

COPY public.sefaz_configurations (id, tenant_id, cnpj, certificate_pfx, certificate_password_encrypted, certificate_expires_at, auto_import_enabled, import_frequency_hours, last_import_at, last_nsu, active, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.sefaz_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: service_classifications; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.service_classifications DISABLE TRIGGER ALL;

COPY public.service_classifications (id, tenant_id, service_id, result_center_id, specialty, rule, created_at) FROM stdin;
\.


ALTER TABLE public.service_classifications ENABLE TRIGGER ALL;

--
-- Data for Name: service_material_composition; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.service_material_composition DISABLE TRIGGER ALL;

COPY public.service_material_composition (id, tenant_id, service_id, inventory_item_id, quantity_per_service, unit, estimated_cost, active, created_at) FROM stdin;
\.


ALTER TABLE public.service_material_composition ENABLE TRIGGER ALL;

--
-- Data for Name: sped_ecd_exports; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.sped_ecd_exports DISABLE TRIGGER ALL;

COPY public.sped_ecd_exports (id, tenant_id, reference_year, reference_month, company_cnpj, company_name, status, file_name, file_content, file_size, total_entries, total_accounts, certificate_id, digital_signature, generated_at, generated_by, error_message, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.sped_ecd_exports ENABLE TRIGGER ALL;

--
-- Data for Name: tax_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.tax_configurations DISABLE TRIGGER ALL;

COPY public.tax_configurations (id, tenant_id, cfop_code, tax_type, tax_rate, withholding_required, tax_account_code, active, created_at) FROM stdin;
\.


ALTER TABLE public.tax_configurations ENABLE TRIGGER ALL;

--
-- Data for Name: tax_periods; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.tax_periods DISABLE TRIGGER ALL;

COPY public.tax_periods (id, tenant_id, period_year, period_month, status, closing_date, closed_by, total_entries, total_revenue, total_expenses, net_result, sped_ecd_generated, sped_ecd_export_id, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.tax_periods ENABLE TRIGGER ALL;

--
-- Data for Name: tenant_settings; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.tenant_settings DISABLE TRIGGER ALL;

COPY public.tenant_settings (id, tenant_id, business_hours, appointment_duration_default, appointment_buffer_minutes, default_payment_terms, interest_rate_monthly, penalty_rate, odontogram_default_view, require_treatment_plan, auto_generate_quotes, email_notifications, sms_notifications, session_timeout_minutes, require_2fa, password_expiry_days, created_at, updated_at) FROM stdin;
ea520a5e-24e4-427a-b36e-472edd07d5a2	00000000-0000-0000-0000-000000000001	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	60	15	À vista com 5% desconto ou 30 dias	2.00	2.00	adult_permanent	t	f	{"reports": true, "payments": true, "marketing": false, "reminders": true, "appointments": true}	{"payments": true, "marketing": false, "reminders": true, "appointments": true}	480	f	90	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


ALTER TABLE public.tenant_settings ENABLE TRIGGER ALL;

--
-- Data for Name: treatment_plan_items; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.treatment_plan_items DISABLE TRIGGER ALL;

COPY public.treatment_plan_items (id, tenant_id, treatment_plan_id, service_id, tooth_number, surface, quantity, unit_price, total_price, sequence_order, priority, status, notes, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.treatment_plan_items ENABLE TRIGGER ALL;

--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.users DISABLE TRIGGER ALL;

COPY public.users (id, email, created_at, updated_at) FROM stdin;
22222222-2222-2222-2222-222222222222	joao.silva@clinicasaojoao.com.br	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
33333333-3333-3333-3333-333333333333	carlos.mendes@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
44444444-4444-4444-4444-444444444444	ana.rodrigues@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
55555555-5555-5555-5555-555555555555	roberto.silva@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
66666666-6666-6666-6666-666666666666	fernanda.lima@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
77777777-7777-7777-7777-777777777777	mariana.santos@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
88888888-8888-8888-8888-888888888888	juliana.costa@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
\.


ALTER TABLE public.users ENABLE TRIGGER ALL;

--
-- Data for Name: wizard_atendimentos; Type: TABLE DATA; Schema: public; Owner: postgres
--

ALTER TABLE public.wizard_atendimentos DISABLE TRIGGER ALL;

COPY public.wizard_atendimentos (id, tenant_id, wizard_id, status, current_step, completed_steps, patient_id, dentist_id, appointment_id, patient_history, selected_procedure, attendance_record, new_treatment, financial_verification, post_attendance, created_at, updated_at) FROM stdin;
\.


ALTER TABLE public.wizard_atendimentos ENABLE TRIGGER ALL;

--
-- Data for Name: messages_2025_09_05; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.messages_2025_09_05 DISABLE TRIGGER ALL;

COPY realtime.messages_2025_09_05 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


ALTER TABLE realtime.messages_2025_09_05 ENABLE TRIGGER ALL;

--
-- Data for Name: messages_2025_09_06; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.messages_2025_09_06 DISABLE TRIGGER ALL;

COPY realtime.messages_2025_09_06 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


ALTER TABLE realtime.messages_2025_09_06 ENABLE TRIGGER ALL;

--
-- Data for Name: messages_2025_09_07; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.messages_2025_09_07 DISABLE TRIGGER ALL;

COPY realtime.messages_2025_09_07 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


ALTER TABLE realtime.messages_2025_09_07 ENABLE TRIGGER ALL;

--
-- Data for Name: messages_2025_09_08; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.messages_2025_09_08 DISABLE TRIGGER ALL;

COPY realtime.messages_2025_09_08 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


ALTER TABLE realtime.messages_2025_09_08 ENABLE TRIGGER ALL;

--
-- Data for Name: messages_2025_09_09; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.messages_2025_09_09 DISABLE TRIGGER ALL;

COPY realtime.messages_2025_09_09 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


ALTER TABLE realtime.messages_2025_09_09 ENABLE TRIGGER ALL;

--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.schema_migrations DISABLE TRIGGER ALL;

COPY realtime.schema_migrations (version, inserted_at) FROM stdin;
20211116024918	2025-09-06 14:37:24
20211116045059	2025-09-06 14:37:24
20211116050929	2025-09-06 14:37:24
20211116051442	2025-09-06 14:37:24
20211116212300	2025-09-06 14:37:24
20211116213355	2025-09-06 14:37:24
20211116213934	2025-09-06 14:37:24
20211116214523	2025-09-06 14:37:24
20211122062447	2025-09-06 14:37:24
20211124070109	2025-09-06 14:37:24
20211202204204	2025-09-06 14:37:24
20211202204605	2025-09-06 14:37:24
20211210212804	2025-09-06 14:37:25
20211228014915	2025-09-06 14:37:25
20220107221237	2025-09-06 14:37:25
20220228202821	2025-09-06 14:37:25
20220312004840	2025-09-06 14:37:25
20220603231003	2025-09-06 14:37:25
20220603232444	2025-09-06 14:37:25
20220615214548	2025-09-06 14:37:25
20220712093339	2025-09-06 14:37:25
20220908172859	2025-09-06 14:37:25
20220916233421	2025-09-06 14:37:25
20230119133233	2025-09-06 14:37:25
20230128025114	2025-09-06 14:37:25
20230128025212	2025-09-06 14:37:25
20230227211149	2025-09-06 14:37:25
20230228184745	2025-09-06 14:37:25
20230308225145	2025-09-06 14:37:25
20230328144023	2025-09-06 14:37:25
20231018144023	2025-09-06 14:37:25
20231204144023	2025-09-06 14:37:25
20231204144024	2025-09-06 14:37:25
20231204144025	2025-09-06 14:37:25
20240108234812	2025-09-06 14:37:25
20240109165339	2025-09-06 14:37:25
20240227174441	2025-09-06 14:37:25
20240311171622	2025-09-06 14:37:25
20240321100241	2025-09-06 14:37:25
20240401105812	2025-09-06 14:37:25
20240418121054	2025-09-06 14:37:25
20240523004032	2025-09-06 14:37:25
20240618124746	2025-09-06 14:37:25
20240801235015	2025-09-06 14:37:25
20240805133720	2025-09-06 14:37:25
20240827160934	2025-09-06 14:37:25
20240919163303	2025-09-06 14:37:25
20240919163305	2025-09-06 14:37:25
20241019105805	2025-09-06 14:37:25
20241030150047	2025-09-06 14:37:25
20241108114728	2025-09-06 14:37:25
20241121104152	2025-09-06 14:37:25
20241130184212	2025-09-06 14:37:25
20241220035512	2025-09-06 14:37:25
20241220123912	2025-09-06 14:37:25
20241224161212	2025-09-06 14:37:25
20250107150512	2025-09-06 14:37:26
20250110162412	2025-09-06 14:37:26
20250123174212	2025-09-06 14:37:26
20250128220012	2025-09-06 14:37:26
20250506224012	2025-09-06 14:37:26
20250523164012	2025-09-06 14:37:26
\.


ALTER TABLE realtime.schema_migrations ENABLE TRIGGER ALL;

--
-- Data for Name: subscription; Type: TABLE DATA; Schema: realtime; Owner: supabase_admin
--

ALTER TABLE realtime.subscription DISABLE TRIGGER ALL;

COPY realtime.subscription (id, subscription_id, entity, filters, claims, created_at) FROM stdin;
\.


ALTER TABLE realtime.subscription ENABLE TRIGGER ALL;

--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.buckets DISABLE TRIGGER ALL;

COPY storage.buckets (id, name, owner, created_at, updated_at, public, avif_autodetection, file_size_limit, allowed_mime_types, owner_id) FROM stdin;
\.


ALTER TABLE storage.buckets ENABLE TRIGGER ALL;

--
-- Data for Name: migrations; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.migrations DISABLE TRIGGER ALL;

COPY storage.migrations (id, name, hash, executed_at) FROM stdin;
0	create-migrations-table	e18db593bcde2aca2a408c4d1100f6abba2195df	2025-09-06 14:37:21.658945
1	initialmigration	6ab16121fbaa08bbd11b712d05f358f9b555d777	2025-09-06 14:37:21.668298
2	storage-schema	5c7968fd083fcea04050c1b7f6253c9771b99011	2025-09-06 14:37:21.675298
3	pathtoken-column	2cb1b0004b817b29d5b0a971af16bafeede4b70d	2025-09-06 14:37:21.703689
4	add-migrations-rls	427c5b63fe1c5937495d9c635c263ee7a5905058	2025-09-06 14:37:21.731479
5	add-size-functions	79e081a1455b63666c1294a440f8ad4b1e6a7f84	2025-09-06 14:37:21.743632
6	change-column-name-in-get-size	f93f62afdf6613ee5e7e815b30d02dc990201044	2025-09-06 14:37:21.752592
7	add-rls-to-buckets	e7e7f86adbc51049f341dfe8d30256c1abca17aa	2025-09-06 14:37:21.761454
8	add-public-to-buckets	fd670db39ed65f9d08b01db09d6202503ca2bab3	2025-09-06 14:37:21.769167
9	fix-search-function	3a0af29f42e35a4d101c259ed955b67e1bee6825	2025-09-06 14:37:21.778598
10	search-files-search-function	68dc14822daad0ffac3746a502234f486182ef6e	2025-09-06 14:37:21.789989
11	add-trigger-to-auto-update-updated_at-column	7425bdb14366d1739fa8a18c83100636d74dcaa2	2025-09-06 14:37:21.79859
12	add-automatic-avif-detection-flag	8e92e1266eb29518b6a4c5313ab8f29dd0d08df9	2025-09-06 14:37:21.81091
13	add-bucket-custom-limits	cce962054138135cd9a8c4bcd531598684b25e7d	2025-09-06 14:37:21.816035
14	use-bytes-for-max-size	941c41b346f9802b411f06f30e972ad4744dad27	2025-09-06 14:37:21.824672
15	add-can-insert-object-function	934146bc38ead475f4ef4b555c524ee5d66799e5	2025-09-06 14:37:21.861559
16	add-version	76debf38d3fd07dcfc747ca49096457d95b1221b	2025-09-06 14:37:21.870018
17	drop-owner-foreign-key	f1cbb288f1b7a4c1eb8c38504b80ae2a0153d101	2025-09-06 14:37:21.878072
18	add_owner_id_column_deprecate_owner	e7a511b379110b08e2f214be852c35414749fe66	2025-09-06 14:37:21.886885
19	alter-default-value-objects-id	02e5e22a78626187e00d173dc45f58fa66a4f043	2025-09-06 14:37:21.899859
20	list-objects-with-delimiter	cd694ae708e51ba82bf012bba00caf4f3b6393b7	2025-09-06 14:37:21.911562
21	s3-multipart-uploads	8c804d4a566c40cd1e4cc5b3725a664a9303657f	2025-09-06 14:37:21.922772
22	s3-multipart-uploads-big-ints	9737dc258d2397953c9953d9b86920b8be0cdb73	2025-09-06 14:37:21.949717
23	optimize-search-function	9d7e604cddc4b56a5422dc68c9313f4a1b6f132c	2025-09-06 14:37:21.970471
24	operation-function	8312e37c2bf9e76bbe841aa5fda889206d2bf8aa	2025-09-06 14:37:21.979498
25	custom-metadata	d974c6057c3db1c1f847afa0e291e6165693b990	2025-09-06 14:37:21.991509
26	objects-prefixes	ef3f7871121cdc47a65308e6702519e853422ae2	2025-09-06 14:37:21.999009
27	search-v2	33b8f2a7ae53105f028e13e9fcda9dc4f356b4a2	2025-09-06 14:37:22.032863
28	object-bucket-name-sorting	ba85ec41b62c6a30a3f136788227ee47f311c436	2025-09-06 14:37:22.159042
29	create-prefixes	a7b1a22c0dc3ab630e3055bfec7ce7d2045c5b7b	2025-09-06 14:37:22.171147
30	update-object-levels	6c6f6cc9430d570f26284a24cf7b210599032db7	2025-09-06 14:37:22.176829
31	objects-level-index	33f1fef7ec7fea08bb892222f4f0f5d79bab5eb8	2025-09-06 14:37:22.185674
32	backward-compatible-index-on-objects	2d51eeb437a96868b36fcdfb1ddefdf13bef1647	2025-09-06 14:37:22.192773
33	backward-compatible-index-on-prefixes	fe473390e1b8c407434c0e470655945b110507bf	2025-09-06 14:37:22.199761
34	optimize-search-function-v1	82b0e469a00e8ebce495e29bfa70a0797f7ebd2c	2025-09-06 14:37:22.203181
35	add-insert-trigger-prefixes	63bb9fd05deb3dc5e9fa66c83e82b152f0caf589	2025-09-06 14:37:22.21271
36	optimise-existing-functions	81cf92eb0c36612865a18016a38496c530443899	2025-09-06 14:37:22.220089
37	add-bucket-name-length-trigger	3944135b4e3e8b22d6d4cbb568fe3b0b51df15c1	2025-09-06 14:37:22.234445
\.


ALTER TABLE storage.migrations ENABLE TRIGGER ALL;

--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.objects DISABLE TRIGGER ALL;

COPY storage.objects (id, bucket_id, name, owner, created_at, updated_at, last_accessed_at, metadata, version, owner_id, user_metadata, level) FROM stdin;
\.


ALTER TABLE storage.objects ENABLE TRIGGER ALL;

--
-- Data for Name: prefixes; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.prefixes DISABLE TRIGGER ALL;

COPY storage.prefixes (bucket_id, name, created_at, updated_at) FROM stdin;
\.


ALTER TABLE storage.prefixes ENABLE TRIGGER ALL;

--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads DISABLE TRIGGER ALL;

COPY storage.s3_multipart_uploads (id, in_progress_size, upload_signature, bucket_id, key, version, owner_id, created_at, user_metadata) FROM stdin;
\.


ALTER TABLE storage.s3_multipart_uploads ENABLE TRIGGER ALL;

--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: supabase_storage_admin
--

ALTER TABLE storage.s3_multipart_uploads_parts DISABLE TRIGGER ALL;

COPY storage.s3_multipart_uploads_parts (id, upload_id, size, part_number, bucket_id, key, etag, owner_id, version, created_at) FROM stdin;
\.


ALTER TABLE storage.s3_multipart_uploads_parts ENABLE TRIGGER ALL;

--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER TABLE supabase_functions.hooks DISABLE TRIGGER ALL;

COPY supabase_functions.hooks (id, hook_table_id, hook_name, created_at, request_id) FROM stdin;
\.


ALTER TABLE supabase_functions.hooks ENABLE TRIGGER ALL;

--
-- Data for Name: migrations; Type: TABLE DATA; Schema: supabase_functions; Owner: supabase_functions_admin
--

ALTER TABLE supabase_functions.migrations DISABLE TRIGGER ALL;

COPY supabase_functions.migrations (version, inserted_at) FROM stdin;
initial	2025-09-06 05:26:07.386483+00
20210809183423_update_grants	2025-09-06 05:26:07.386483+00
\.


ALTER TABLE supabase_functions.migrations ENABLE TRIGGER ALL;

--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: supabase_migrations; Owner: postgres
--

ALTER TABLE supabase_migrations.schema_migrations DISABLE TRIGGER ALL;

COPY supabase_migrations.schema_migrations (version, statements, name) FROM stdin;
20250101000000	{"-- Bootstrap: utility function for updated_at triggers (idempotente)\n-- Created at: 2025-01-01 00:00:00\n\ncreate or replace function public.update_updated_at_column()\nreturns trigger as $$\nbegin\n  new.updated_at = now();\n  return new;\nend;\n$$ language plpgsql"}	bootstrap_updated_at_function
\.


ALTER TABLE supabase_migrations.schema_migrations ENABLE TRIGGER ALL;

--
-- Data for Name: secrets; Type: TABLE DATA; Schema: vault; Owner: supabase_admin
--

ALTER TABLE vault.secrets DISABLE TRIGGER ALL;

COPY vault.secrets (id, name, description, secret, key_id, nonce, created_at, updated_at) FROM stdin;
\.


ALTER TABLE vault.secrets ENABLE TRIGGER ALL;

--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: supabase_auth_admin
--

SELECT pg_catalog.setval('auth.refresh_tokens_id_seq', 1, false);


--
-- Name: subscription_id_seq; Type: SEQUENCE SET; Schema: realtime; Owner: supabase_admin
--

SELECT pg_catalog.setval('realtime.subscription_id_seq', 1, false);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: supabase_functions_admin
--

SELECT pg_catalog.setval('supabase_functions.hooks_id_seq', 1, false);


--
-- PostgreSQL database dump complete
--

