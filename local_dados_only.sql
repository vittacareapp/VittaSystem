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
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: supabase_auth_admin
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



--
-- Data for Name: cost_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: account_balances; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounting_rules; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounting_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounting_entry_lines; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: financial_categories; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounts_payable; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: accounts_receivable; Type: TABLE DATA; Schema: public; Owner: postgres
--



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
	('1170b656-7992-4e7a-a7a1-7fadd253f7b5', '00000000-0000-0000-0000-000000000001', 'Paciente 8A', 'Odontologia', '00000000008', NULL, NULL, NULL, '1985-01-09', 'M', NULL, NULL, 'Brasileira', '(11) 90008-1008', 'paciente8a.odontologia@tenantdemo.local', '{"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}', '{"name": "Contato 8A", "phone": "(11) 98008-0000"}', NULL, '{"plan": "Unimed", "number": "888"}', NULL, 'active', '2025-09-05 21:41:06.083535+00', '2025-09-06 05:41:06.083535+00');


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: postgres
--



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
	('6fcf2187-4d91-45e2-bdb9-5a314cd211de', '00000000-0000-0000-0000-000000000001', NULL, 'INSERT', 'patients', '1170b656-7992-4e7a-a7a1-7fadd253f7b5', NULL, '{"id": "1170b656-7992-4e7a-a7a1-7fadd253f7b5", "rg": null, "cpf": "00000000008", "email": "paciente8a.odontologia@tenantdemo.local", "phone": "(11) 90008-1008", "gender": "M", "status": "active", "address": {"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "888"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-09", "created_at": "2025-09-05T21:41:06.083535+00:00", "first_name": "Paciente 8A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 8A", "phone": "(11) 98008-0000"}}', NULL, '2025-09-06 05:41:06.083535+00');


--
-- Data for Name: bancos_brasil; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: bank_accounts; Type: TABLE DATA; Schema: public; Owner: postgres
--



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



--
-- Data for Name: contract_addenda; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: contract_signatures; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: contract_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: wizard_avaliacoes; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: fichas_avaliacao; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: fiscal_compliance_checks; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: fiscal_obligations; Type: TABLE DATA; Schema: public; Owner: postgres
--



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



--
-- Data for Name: nfse_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: tenant_certificates; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: nfse_emissions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: notification_templates; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: odontogram_entries; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: payment_gateway_configurations; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: performance_metrics; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: result_centers; Type: TABLE DATA; Schema: public; Owner: postgres
--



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



--
-- Data for Name: treatment_plan_items; Type: TABLE DATA; Schema: public; Owner: postgres
--



--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: postgres
--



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
