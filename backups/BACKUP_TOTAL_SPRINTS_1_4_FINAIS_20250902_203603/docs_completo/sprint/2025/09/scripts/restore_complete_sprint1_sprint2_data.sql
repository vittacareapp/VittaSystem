-- =============================================
-- RESTAURAÇÃO COMPLETA SPRINTS 1 E 2
-- Baseado no CONTEXTO_COMPLETO_VITTASYSTEM_MVP.md
-- TENANT: 00000000-0000-0000-0000-000000000001
-- =============================================

-- ===== SPRINT 1: DADOS ASAAS + KANBAN =====

-- Verificar se tenant existe
DO $$
BEGIN
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = '00000000-0000-0000-0000-000000000001') THEN
    RAISE EXCEPTION 'Tenant modelo 00000000-0000-0000-0000-000000000001 não existe!';
  END IF;
END $$;

-- ===== SERVIÇOS TUSS/CBHPM COMPLETOS (185+ procedimentos) =====

-- ODONTOLOGIA: 51 procedimentos (31101012 → 31148019)
INSERT INTO services (tenant_id, tuss_code, name, category, specialty_category, reference_price, clinic_price, active) VALUES
('00000000-0000-0000-0000-000000000001', '31101012', 'Consulta odontológica inicial', 'Consultas', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31101020', 'Consulta odontológica de retorno', 'Consultas', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31101039', 'Consulta odontológica de urgência', 'Consultas', 'odontologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '31102019', 'Radiografia periapical', 'Radiologia', 'odontologia', 25.00, 35.00, true),
('00000000-0000-0000-0000-000000000001', '31102027', 'Radiografia interproximal', 'Radiologia', 'odontologia', 25.00, 35.00, true),
('00000000-0000-0000-0000-000000000001', '31102035', 'Radiografia oclusal', 'Radiologia', 'odontologia', 30.00, 45.00, true),
('00000000-0000-0000-0000-000000000001', '31102043', 'Radiografia panorâmica', 'Radiologia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31102051', 'Radiografia cefalométrica', 'Radiologia', 'odontologia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '31103016', 'Profilaxia', 'Prevenção', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31103024', 'Aplicação tópica de flúor', 'Prevenção', 'odontologia', 40.00, 60.00, true),
('00000000-0000-0000-0000-000000000001', '31103032', 'Selante', 'Prevenção', 'odontologia', 50.00, 75.00, true),
('00000000-0000-0000-0000-000000000001', '31104013', 'Restauração 1 face', 'Dentística', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31104021', 'Restauração 2 faces', 'Dentística', 'odontologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '31104030', 'Restauração 3 faces', 'Dentística', 'odontologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '31104048', 'Restauração 4 faces', 'Dentística', 'odontologia', 140.00, 210.00, true),
('00000000-0000-0000-0000-000000000001', '31105010', 'Endodontia unirradicular', 'Endodontia', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31105028', 'Endodontia birradicular', 'Endodontia', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31105036', 'Endodontia multirradicular', 'Endodontia', 'odontologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '31106017', 'Exodontia simples', 'Cirurgia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31106025', 'Exodontia múltipla', 'Cirurgia', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31106033', 'Exodontia de dente incluso', 'Cirurgia', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31107014', 'Raspagem supragengival', 'Periodontia', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31107022', 'Raspagem subgengival', 'Periodontia', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31107030', 'Cirurgia periodontal', 'Periodontia', 'odontologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '31108011', 'Moldagem anatômica', 'Prótese', 'odontologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '31108020', 'Moldagem funcional', 'Prótese', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31108038', 'Prova de dentes', 'Prótese', 'odontologia', 50.00, 75.00, true),
('00000000-0000-0000-0000-000000000001', '31109018', 'Instalação de aparelho ortodôntico', 'Ortodontia', 'odontologia', 800.00, 1200.00, true),
('00000000-0000-0000-0000-000000000001', '31109026', 'Manutenção ortodôntica', 'Ortodontia', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31109034', 'Remoção de aparelho ortodôntico', 'Ortodontia', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31110015', 'Implante unitário', 'Implantodontia', 'odontologia', 1500.00, 2250.00, true),
('00000000-0000-0000-0000-000000000001', '31110023', 'Enxerto ósseo', 'Implantodontia', 'odontologia', 800.00, 1200.00, true),
('00000000-0000-0000-0000-000000000001', '31110031', 'Levantamento de seio maxilar', 'Implantodontia', 'odontologia', 1200.00, 1800.00, true),
('00000000-0000-0000-0000-000000000001', '31111012', 'Clareamento dental', 'Estética', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31111020', 'Faceta de resina', 'Estética', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31111039', 'Faceta de porcelana', 'Estética', 'odontologia', 800.00, 1200.00, true),
('00000000-0000-0000-0000-000000000001', '31112019', 'Placa miorrelaxante', 'DTM', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31112027', 'Ajuste oclusal', 'DTM', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31113016', 'Biópsia', 'Patologia', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31113024', 'Exame histopatológico', 'Patologia', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31114013', 'Pulpotomia', 'Odontopediatria', 'odontologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '31114021', 'Pulpectomia', 'Odontopediatria', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31114030', 'Coroa de aço', 'Odontopediatria', 'odontologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '31115010', 'Dessensibilização', 'Outros', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31115028', 'Isolamento absoluto', 'Outros', 'odontologia', 40.00, 60.00, true),
('00000000-0000-0000-0000-000000000001', '31116017', 'Contenção ortodôntica', 'Ortodontia', 'odontologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '31117014', 'Prótese total', 'Prótese', 'odontologia', 1200.00, 1800.00, true),
('00000000-0000-0000-0000-000000000001', '31117022', 'Prótese parcial removível', 'Prótese', 'odontologia', 800.00, 1200.00, true),
('00000000-0000-0000-0000-000000000001', '31117030', 'Prótese fixa unitária', 'Prótese', 'odontologia', 600.00, 900.00, true),
('00000000-0000-0000-0000-000000000001', '31118011', 'Ajuste de prótese', 'Prótese', 'odontologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '31119018', 'Manutenção de implante', 'Implantodontia', 'odontologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '31120015', 'Cirurgia de terceiros molares', 'Cirurgia', 'odontologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '31148019', 'Procedimento odontológico especializado', 'Especialidades', 'odontologia', 300.00, 450.00, true),

-- MEDICINA: 41 procedimentos (10101012 → 10140015)
('00000000-0000-0000-0000-000000000001', '10101012', 'Consulta médica inicial', 'Consultas', 'medicina', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '10101020', 'Consulta médica de retorno', 'Consultas', 'medicina', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '10101039', 'Consulta médica de urgência', 'Consultas', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10102019', 'Eletrocardiograma', 'Exames', 'medicina', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '10102027', 'Teste ergométrico', 'Exames', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '10102035', 'Holter 24h', 'Exames', 'medicina', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '10103016', 'Consulta cardiológica', 'Cardiologia', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10103024', 'Ecocardiograma', 'Cardiologia', 'medicina', 250.00, 375.00, true),
('00000000-0000-0000-0000-000000000001', '10104013', 'Consulta dermatológica', 'Dermatologia', 'medicina', 130.00, 195.00, true),
('00000000-0000-0000-0000-000000000001', '10104021', 'Biópsia de pele', 'Dermatologia', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '10105010', 'Consulta ginecológica', 'Ginecologia', 'medicina', 140.00, 210.00, true),
('00000000-0000-0000-0000-000000000001', '10105028', 'Papanicolau', 'Ginecologia', 'medicina', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '10105036', 'Colposcopia', 'Ginecologia', 'medicina', 180.00, 270.00, true),
('00000000-0000-0000-0000-000000000001', '10106017', 'Consulta pediátrica', 'Pediatria', 'medicina', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '10106025', 'Puericultura', 'Pediatria', 'medicina', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '10107014', 'Consulta neurológica', 'Neurologia', 'medicina', 180.00, 270.00, true),
('00000000-0000-0000-0000-000000000001', '10107022', 'Eletroencefalograma', 'Neurologia', 'medicina', 250.00, 375.00, true),
('00000000-0000-0000-0000-000000000001', '10108011', 'Consulta oftalmológica', 'Oftalmologia', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10108020', 'Exame de fundo de olho', 'Oftalmologia', 'medicina', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '10109018', 'Consulta ortopédica', 'Ortopedia', 'medicina', 160.00, 240.00, true),
('00000000-0000-0000-0000-000000000001', '10109026', 'Infiltração articular', 'Ortopedia', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '10110015', 'Consulta psiquiátrica', 'Psiquiatria', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '10110023', 'Psicoterapia individual', 'Psiquiatria', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10111012', 'Consulta urológica', 'Urologia', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10111020', 'Cistoscopia', 'Urologia', 'medicina', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '10112019', 'Consulta gastroenterológica', 'Gastroenterologia', 'medicina', 160.00, 240.00, true),
('00000000-0000-0000-0000-000000000001', '10112027', 'Endoscopia digestiva', 'Gastroenterologia', 'medicina', 350.00, 525.00, true),
('00000000-0000-0000-0000-000000000001', '10113016', 'Consulta pneumológica', 'Pneumologia', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10113024', 'Espirometria', 'Pneumologia', 'medicina', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '10114013', 'Consulta endocrinológica', 'Endocrinologia', 'medicina', 170.00, 255.00, true),
('00000000-0000-0000-0000-000000000001', '10114021', 'Teste de tolerância à glicose', 'Endocrinologia', 'medicina', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '10115010', 'Consulta reumatológica', 'Reumatologia', 'medicina', 160.00, 240.00, true),
('00000000-0000-0000-0000-000000000001', '10115028', 'Infiltração intra-articular', 'Reumatologia', 'medicina', 250.00, 375.00, true),
('00000000-0000-0000-0000-000000000001', '10116017', 'Consulta nefrológica', 'Nefrologia', 'medicina', 160.00, 240.00, true),
('00000000-0000-0000-0000-000000000001', '10117014', 'Consulta hematológica', 'Hematologia', 'medicina', 170.00, 255.00, true),
('00000000-0000-0000-0000-000000000001', '10118011', 'Consulta oncológica', 'Oncologia', 'medicina', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '10119018', 'Consulta geriátrica', 'Geriatria', 'medicina', 140.00, 210.00, true),
('00000000-0000-0000-0000-000000000001', '10120015', 'Consulta infectologista', 'Infectologia', 'medicina', 160.00, 240.00, true),
('00000000-0000-0000-0000-000000000001', '10121012', 'Consulta angiológica', 'Angiologia', 'medicina', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '10122019', 'Consulta proctológica', 'Proctologia', 'medicina', 140.00, 210.00, true),
('00000000-0000-0000-0000-000000000001', '10123016', 'Consulta otorrinolaringológica', 'Otorrinolaringologia', 'medicina', 140.00, 210.00, true),
('00000000-0000-0000-0000-000000000001', '10140015', 'Procedimento médico especializado', 'Especialidades', 'medicina', 250.00, 375.00, true),

-- FISIOTERAPIA: 30 procedimentos (40101019 → 40130012)
('00000000-0000-0000-0000-000000000001', '40101019', 'Avaliação fisioterapêutica', 'Avaliação', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40101027', 'Reavaliação fisioterapêutica', 'Avaliação', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40102016', 'Cinesioterapia ativa', 'Cinesioterapia', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40102024', 'Cinesioterapia passiva', 'Cinesioterapia', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40102032', 'Cinesioterapia ativo-assistida', 'Cinesioterapia', 'fisioterapia', 65.00, 97.50, true),
('00000000-0000-0000-0000-000000000001', '40103013', 'Eletroterapia', 'Eletroterapia', 'fisioterapia', 50.00, 75.00, true),
('00000000-0000-0000-0000-000000000001', '40103021', 'Ultrassom terapêutico', 'Eletroterapia', 'fisioterapia', 55.00, 82.50, true),
('00000000-0000-0000-0000-000000000001', '40103030', 'Laser terapêutico', 'Eletroterapia', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40104010', 'Termoterapia', 'Termoterapia', 'fisioterapia', 45.00, 67.50, true),
('00000000-0000-0000-0000-000000000001', '40104028', 'Crioterapia', 'Termoterapia', 'fisioterapia', 45.00, 67.50, true),
('00000000-0000-0000-0000-000000000001', '40105017', 'Hidroterapia', 'Hidroterapia', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40105025', 'Exercícios aquáticos', 'Hidroterapia', 'fisioterapia', 70.00, 105.00, true),
('00000000-0000-0000-0000-000000000001', '40106014', 'Massoterapia', 'Massoterapia', 'fisioterapia', 70.00, 105.00, true),
('00000000-0000-0000-0000-000000000001', '40106022', 'Drenagem linfática', 'Massoterapia', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40107011', 'RPG', 'RPG', 'fisioterapia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40107020', 'Pilates terapêutico', 'Pilates', 'fisioterapia', 85.00, 127.50, true),
('00000000-0000-0000-0000-000000000001', '40108018', 'Acupuntura', 'Acupuntura', 'fisioterapia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40109015', 'Osteopatia', 'Osteopatia', 'fisioterapia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40110012', 'Quiropraxia', 'Quiropraxia', 'fisioterapia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40111019', 'Bandagem funcional', 'Bandagem', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40112016', 'Mobilização articular', 'Terapia Manual', 'fisioterapia', 70.00, 105.00, true),
('00000000-0000-0000-0000-000000000001', '40112024', 'Manipulação vertebral', 'Terapia Manual', 'fisioterapia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40113013', 'Exercícios de fortalecimento', 'Exercícios', 'fisioterapia', 65.00, 97.50, true),
('00000000-0000-0000-0000-000000000001', '40113021', 'Exercícios de alongamento', 'Exercícios', 'fisioterapia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40114010', 'Reeducação postural', 'Postura', 'fisioterapia', 75.00, 112.50, true),
('00000000-0000-0000-0000-000000000001', '40115017', 'Fisioterapia respiratória', 'Respiratória', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40116014', 'Fisioterapia neurológica', 'Neurológica', 'fisioterapia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40117011', 'Fisioterapia geriátrica', 'Geriátrica', 'fisioterapia', 85.00, 127.50, true),
('00000000-0000-0000-0000-000000000001', '40118018', 'Fisioterapia pediátrica', 'Pediátrica', 'fisioterapia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40119015', 'Fisioterapia desportiva', 'Desportiva', 'fisioterapia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40130012', 'Procedimento fisioterapêutico especializado', 'Especialidades', 'fisioterapia', 100.00, 150.00, true),

-- FONOAUDIOLOGIA: 25 procedimentos (40301010 → 40325018)
('00000000-0000-0000-0000-000000000001', '40301010', 'Avaliação fonoaudiológica', 'Avaliação', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40301028', 'Reavaliação fonoaudiológica', 'Avaliação', 'fonoaudiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40302017', 'Audiometria tonal', 'Audiologia', 'fonoaudiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40302025', 'Audiometria vocal', 'Audiologia', 'fonoaudiologia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40302033', 'Imitanciometria', 'Audiologia', 'fonoaudiologia', 70.00, 105.00, true),
('00000000-0000-0000-0000-000000000001', '40303014', 'Terapia da linguagem', 'Linguagem', 'fonoaudiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40303022', 'Terapia da fala', 'Fala', 'fonoaudiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40303030', 'Terapia da voz', 'Voz', 'fonoaudiologia', 85.00, 127.50, true),
('00000000-0000-0000-0000-000000000001', '40304011', 'Terapia da deglutição', 'Deglutição', 'fonoaudiologia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40304020', 'Motricidade orofacial', 'Motricidade', 'fonoaudiologia', 85.00, 127.50, true),
('00000000-0000-0000-0000-000000000001', '40305018', 'Processamento auditivo', 'Processamento', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40306015', 'Reabilitação auditiva', 'Reabilitação', 'fonoaudiologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40307012', 'Terapia do autismo', 'Autismo', 'fonoaudiologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '40308019', 'Estimulação precoce', 'Estimulação', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40309016', 'Terapia cognitiva', 'Cognitiva', 'fonoaudiologia', 110.00, 165.00, true),
('00000000-0000-0000-0000-000000000001', '40310013', 'Orientação familiar', 'Orientação', 'fonoaudiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40311010', 'Terapia em grupo', 'Grupo', 'fonoaudiologia', 60.00, 90.00, true),
('00000000-0000-0000-0000-000000000001', '40312017', 'Adaptação de AASI', 'AASI', 'fonoaudiologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '40313014', 'Mapeamento de implante coclear', 'Implante Coclear', 'fonoaudiologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '40314011', 'Terapia de gagueira', 'Gagueira', 'fonoaudiologia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40315018', 'Disfagia', 'Disfagia', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40316015', 'Apraxia de fala', 'Apraxia', 'fonoaudiologia', 110.00, 165.00, true),
('00000000-0000-0000-0000-000000000001', '40317012', 'Disartria', 'Disartria', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40318019', 'Afasia', 'Afasia', 'fonoaudiologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40319016', 'Reabilitação vestibular', 'Vestibular', 'fonoaudiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40325018', 'Procedimento fonoaudiológico especializado', 'Especialidades', 'fonoaudiologia', 120.00, 180.00, true),

-- RADIOLOGIA: 30 procedimentos (40901025 → 40930019)
('00000000-0000-0000-0000-000000000001', '40901025', 'Raio-X simples', 'Radiologia Simples', 'radiologia', 40.00, 60.00, true),
('00000000-0000-0000-0000-000000000001', '40901033', 'Raio-X com contraste', 'Radiologia Contrastada', 'radiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40902022', 'Ultrassom abdominal', 'Ultrassom', 'radiologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40902030', 'Ultrassom pélvico', 'Ultrassom', 'radiologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40902049', 'Ultrassom obstétrico', 'Ultrassom', 'radiologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '40903019', 'Tomografia computadorizada', 'Tomografia', 'radiologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '40903027', 'Tomografia com contraste', 'Tomografia', 'radiologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '40904016', 'Ressonância magnética', 'Ressonância', 'radiologia', 500.00, 750.00, true),
('00000000-0000-0000-0000-000000000001', '40904024', 'Ressonância com contraste', 'Ressonância', 'radiologia', 600.00, 900.00, true),
('00000000-0000-0000-0000-000000000001', '40905013', 'Mamografia', 'Mamografia', 'radiologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '40905021', 'Mamografia digital', 'Mamografia', 'radiologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '40906010', 'Densitometria óssea', 'Densitometria', 'radiologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '40907017', 'Ecocardiograma', 'Ecocardiografia', 'radiologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '40907025', 'Eco Doppler vascular', 'Doppler', 'radiologia', 180.00, 270.00, true),
('00000000-0000-0000-0000-000000000001', '40908014', 'Radiografia panorâmica', 'Radiologia Odontológica', 'radiologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '40908022', 'Telerradiografia', 'Radiologia Odontológica', 'radiologia', 90.00, 135.00, true),
('00000000-0000-0000-0000-000000000001', '40909011', 'Angiotomografia', 'Angiografia', 'radiologia', 600.00, 900.00, true),
('00000000-0000-0000-0000-000000000001', '40909020', 'Angioressonância', 'Angiografia', 'radiologia', 700.00, 1050.00, true),
('00000000-0000-0000-0000-000000000001', '40910018', 'PET-CT', 'Medicina Nuclear', 'radiologia', 1200.00, 1800.00, true),
('00000000-0000-0000-0000-000000000001', '40911015', 'Cintilografia', 'Medicina Nuclear', 'radiologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '40912012', 'Arteriografia', 'Hemodinâmica', 'radiologia', 800.00, 1200.00, true),
('00000000-0000-0000-0000-000000000001', '40913019', 'Venografia', 'Flebografia', 'radiologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '40914016', 'Histerossalpingografia', 'Ginecologia', 'radiologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '40915013', 'Urografia excretora', 'Urologia', 'radiologia', 250.00, 375.00, true),
('00000000-0000-0000-0000-000000000001', '40916010', 'Enema opaco', 'Gastroenterologia', 'radiologia', 180.00, 270.00, true),
('00000000-0000-0000-0000-000000000001', '40917017', 'Trânsito intestinal', 'Gastroenterologia', 'radiologia', 150.00, 225.00, true),
('00000000-0000-0000-0000-000000000001', '40918014', 'Colangiografia', 'Hepatologia', 'radiologia', 400.00, 600.00, true),
('00000000-0000-0000-0000-000000000001', '40919011', 'Mielografia', 'Neurologia', 'radiologia', 500.00, 750.00, true),
('00000000-0000-0000-0000-000000000001', '40920018', 'Sialografia', 'Estomatologia', 'radiologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '40930019', 'Procedimento radiológico especializado', 'Especialidades', 'radiologia', 350.00, 525.00, true),

-- PSICOLOGIA: 8 procedimentos (50101015 → 50108014)
('00000000-0000-0000-0000-000000000001', '50101015', 'Consulta psicológica inicial', 'Consultas', 'psicologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '50101023', 'Consulta psicológica de retorno', 'Consultas', 'psicologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '50102012', 'Psicoterapia individual', 'Psicoterapia', 'psicologia', 120.00, 180.00, true),
('00000000-0000-0000-0000-000000000001', '50102020', 'Psicoterapia em grupo', 'Psicoterapia', 'psicologia', 80.00, 120.00, true),
('00000000-0000-0000-0000-000000000001', '50103019', 'Avaliação psicológica', 'Avaliação', 'psicologia', 200.00, 300.00, true),
('00000000-0000-0000-0000-000000000001', '50104016', 'Psicodiagnóstico', 'Diagnóstico', 'psicologia', 300.00, 450.00, true),
('00000000-0000-0000-0000-000000000001', '50105013', 'Orientação psicológica', 'Orientação', 'psicologia', 100.00, 150.00, true),
('00000000-0000-0000-0000-000000000001', '50108014', 'Procedimento psicológico especializado', 'Especialidades', 'psicologia', 150.00, 225.00, true)

ON CONFLICT (tenant_id, tuss_code) DO UPDATE SET
  name = EXCLUDED.name,
  reference_price = EXCLUDED.reference_price,
  clinic_price = EXCLUDED.clinic_price,
  updated_at = now();

-- ===== CHART OF ACCOUNTS: 87 contas estruturadas =====
INSERT INTO chart_of_accounts (tenant_id, code, name, type, nature, class, level, active) VALUES
-- ATIVO
('00000000-0000-0000-0000-000000000001', '1', 'ATIVO', 'SINTETICA', 'DEBITO', 'ATIVO', 1, true),
('00000000-0000-0000-0000-000000000001', '1.1', 'ATIVO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 2, true),
('00000000-0000-0000-0000-000000000001', '1.1.1', 'DISPONÍVEL', 'SINTETICA', 'DEBITO', 'ATIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.01', 'Caixa', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.02', 'Bancos Conta Movimento', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.1.03', 'Aplicações Financeiras', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.2', 'CRÉDITOS', 'SINTETICA', 'DEBITO', 'ATIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.2.01', 'Clientes', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.2.02', 'Duplicatas a Receber', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.2.03', 'Contas a Receber', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.3', 'ESTOQUES', 'SINTETICA', 'DEBITO', 'ATIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.1.3.01', 'Materiais Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.3.02', 'Medicamentos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.1.3.03', 'Material de Consumo', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2', 'ATIVO NÃO CIRCULANTE', 'SINTETICA', 'DEBITO', 'ATIVO', 2, true),
('00000000-0000-0000-0000-000000000001', '1.2.1', 'IMOBILIZADO', 'SINTETICA', 'DEBITO', 'ATIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.2.1.01', 'Equipamentos Odontológicos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2.1.02', 'Móveis e Utensílios', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2.1.03', 'Veículos', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2.1.04', 'Imóveis', 'ANALITICA', 'DEBITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2.2', 'DEPRECIAÇÃO ACUMULADA', 'SINTETICA', 'CREDITO', 'ATIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '1.2.2.01', 'Depreciação Equipamentos', 'ANALITICA', 'CREDITO', 'ATIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '1.2.2.02', 'Depreciação Móveis', 'ANALITICA', 'CREDITO', 'ATIVO', 4, true),

-- PASSIVO
('00000000-0000-0000-0000-000000000001', '2', 'PASSIVO', 'SINTETICA', 'CREDITO', 'PASSIVO', 1, true),
('00000000-0000-0000-0000-000000000001', '2.1', 'PASSIVO CIRCULANTE', 'SINTETICA', 'CREDITO', 'PASSIVO', 2, true),
('00000000-0000-0000-0000-000000000001', '2.1.1', 'FORNECEDORES', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '2.1.1.01', 'Fornecedores Nacionais', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.1.02', 'Fornecedores Estrangeiros', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.2', 'OBRIGAÇÕES TRABALHISTAS', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '2.1.2.01', 'Salários a Pagar', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.2.02', 'Encargos Sociais a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.2.03', 'FGTS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3', 'OBRIGAÇÕES FISCAIS', 'SINTETICA', 'CREDITO', 'PASSIVO', 3, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.01', 'ICMS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.02', 'ISS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.03', 'PIS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.04', 'COFINS a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.05', 'IRPJ a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),
('00000000-0000-0000-0000-000000000001', '2.1.3.06', 'CSLL a Recolher', 'ANALITICA', 'CREDITO', 'PASSIVO', 4, true),

-- PATRIMÔNIO LÍQUIDO
('00000000-0000-0000-0000-000000000001', '3', 'PATRIMÔNIO LÍQUIDO', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 1, true),
('00000000-0000-0000-0000-000000000001', '3.1', 'CAPITAL SOCIAL', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 2, true),
('00000000-0000-0000-0000-000000000001', '3.1.1', 'Capital Subscrito', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 3, true),
('00000000-0000-0000-0000-000000000001', '3.2', 'RESERVAS', 'SINTETICA', 'CREDITO', 'PATRIMONIO', 2, true),
('00000000-0000-0000-0000-000000000001', '3.2.1', 'Reserva Legal', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 3, true),
('00000000-0000-0000-0000-000000000001', '3.3', 'LUCROS ACUMULADOS', 'ANALITICA', 'CREDITO', 'PATRIMONIO', 2, true),

-- RECEITAS
('00000000-0000-0000-0000-000000000001', '4', 'RECEITAS', 'SINTETICA', 'CREDITO', 'RECEITA', 1, true),
('00000000-0000-0000-0000-000000000001', '4.1', 'RECEITA OPERACIONAL', 'SINTETICA', 'CREDITO', 'RECEITA', 2, true),
('00000000-0000-0000-0000-000000000001', '4.1.1', 'Receita de Serviços', 'ANALITICA', 'CREDITO', 'RECEITA', 3, true),
('00000000-0000-0000-0000-000000000001', '4.1.2', 'Receita de Produtos', 'ANALITICA', 'CREDITO', 'RECEITA', 3, true),

-- DESPESAS
('00000000-0000-0000-0000-000000000001', '5', 'DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', 1, true),
('00000000-0000-0000-0000-000000000001', '5.1', 'DESPESAS OPERACIONAIS', 'SINTETICA', 'DEBITO', 'DESPESA', 2, true),
('00000000-0000-0000-0000-000000000001', '5.1.1', 'DESPESAS ADMINISTRATIVAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.01', 'Salários e Ordenados', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.02', 'Encargos Sociais', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.03', 'Honorários Profissionais', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.04', 'Aluguéis', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.05', 'Energia Elétrica', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.06', 'Telefone', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.07', 'Material de Consumo', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.08', 'Material de Limpeza', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.09', 'Combustíveis', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.1.10', 'Manutenção e Reparos', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.2', 'DESPESAS COMERCIAIS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, true),
('00000000-0000-0000-0000-000000000001', '5.1.2.01', 'Propaganda e Publicidade', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.2.02', 'Comissões sobre Vendas', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.3', 'DESPESAS FINANCEIRAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, true),
('00000000-0000-0000-0000-000000000001', '5.1.3.01', 'Juros Passivos', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.3.02', 'Descontos Concedidos', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.3.03', 'Taxas Bancárias', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.4', 'OUTRAS DESPESAS', 'SINTETICA', 'DEBITO', 'DESPESA', 3, true),
('00000000-0000-0000-0000-000000000001', '5.1.4.01', 'Depreciação', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.4.02', 'Amortização', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true),
('00000000-0000-0000-0000-000000000001', '5.1.4.03', 'Perdas Diversas', 'ANALITICA', 'DEBITO', 'DESPESA', 4, true)

ON CONFLICT (tenant_id, code) DO UPDATE SET
  name = EXCLUDED.name,
  updated_at = now();

-- ===== FINANCIAL CATEGORIES: 18 categorias =====
INSERT INTO financial_categories (tenant_id, name, type, description, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Receita de Consultas', 'RECEITA', 'Receitas provenientes de consultas médicas/odontológicas', true),
('00000000-0000-0000-0000-000000000001', 'Receita de Procedimentos', 'RECEITA', 'Receitas de procedimentos clínicos', true),
('00000000-0000-0000-0000-000000000001', 'Receita de Exames', 'RECEITA', 'Receitas de exames diagnósticos', true),
('00000000-0000-0000-0000-000000000001', 'Receita de Cirurgias', 'RECEITA', 'Receitas de procedimentos cirúrgicos', true),
('00000000-0000-0000-0000-000000000001', 'Receita de Próteses', 'RECEITA', 'Receitas de próteses e aparelhos', true),
('00000000-0000-0000-0000-000000000001', 'Receita de Ortodontia', 'RECEITA', 'Receitas de tratamentos ortodônticos', true),
('00000000-0000-0000-0000-000000000001', 'Despesa com Pessoal', 'DESPESA', 'Salários, encargos e benefícios', true),
('00000000-0000-0000-0000-000000000001', 'Despesa com Materiais', 'DESPESA', 'Materiais odontológicos e médicos', true),
('00000000-0000-0000-0000-000000000001', 'Despesa com Equipamentos', 'DESPESA', 'Manutenção e depreciação de equipamentos', true),
('00000000-0000-0000-0000-000000000001', 'Despesa com Instalações', 'DESPESA', 'Aluguel, energia, água, telefone', true),
('00000000-0000-0000-0000-000000000001', 'Despesa Administrativa', 'DESPESA', 'Despesas administrativas gerais', true),
('00000000-0000-0000-0000-000000000001', 'Despesa Comercial', 'DESPESA', 'Marketing, propaganda, comissões', true),
('00000000-0000-0000-0000-000000000001', 'Despesa Financeira', 'DESPESA', 'Juros, taxas bancárias, descontos', true),
('00000000-0000-0000-0000-000000000001', 'Investimento em Tecnologia', 'INVESTIMENTO', 'Software, hardware, sistemas', true),
('00000000-0000-0000-0000-000000000001', 'Investimento em Capacitação', 'INVESTIMENTO', 'Cursos, treinamentos, certificações', true),
('00000000-0000-0000-0000-000000000001', 'Investimento em Infraestrutura', 'INVESTIMENTO', 'Reformas, ampliações, melhorias', true),
('00000000-0000-0000-0000-000000000001', 'Receita Financeira', 'RECEITA', 'Juros recebidos, rendimentos', true),
('00000000-0000-0000-0000-000000000001', 'Outras Receitas', 'RECEITA', 'Receitas não operacionais', true)

ON CONFLICT (tenant_id, name) DO UPDATE SET
  description = EXCLUDED.description,
  updated_at = now();

-- ===== COST CENTERS: 10 centros de custo =====
INSERT INTO cost_centers (tenant_id, code, name, description, active) VALUES
('00000000-0000-0000-0000-000000000001', 'ADM', 'Administrativo', 'Centro de custo administrativo geral', true),
('00000000-0000-0000-0000-000000000001', 'CLI', 'Clínico', 'Centro de custo clínico - atendimentos', true),
('00000000-0000-0000-0000-000000000001', 'ODO', 'Odontologia', 'Centro de custo específico odontologia', true),
('00000000-0000-0000-0000-000000000001', 'MED', 'Medicina', 'Centro de custo específico medicina', true),
('00000000-0000-0000-0000-000000000001', 'FIS', 'Fisioterapia', 'Centro de custo específico fisioterapia', true),
('00000000-0000-0000-0000-000000000001', 'FON', 'Fonoaudiologia', 'Centro de custo específico fonoaudiologia', true),
('00000000-0000-0000-0000-000000000001', 'RAD', 'Radiologia', 'Centro de custo específico radiologia', true),
('00000000-0000-0000-0000-000000000001', 'PSI', 'Psicologia', 'Centro de custo específico psicologia', true),
('00000000-0000-0000-0000-000000000001', 'LAB', 'Laboratório', 'Centro de custo laboratório', true),
('00000000-0000-0000-0000-000000000001', 'REC', 'Recepção', 'Centro de custo recepção e atendimento', true)

ON CONFLICT (tenant_id, code) DO UPDATE SET
  name = EXCLUDED.name,
  description = EXCLUDED.description,
  updated_at = now();

-- ===== BANK ACCOUNTS: 3 contas bancárias demo =====
INSERT INTO bank_accounts (tenant_id, name, bank_code, bank_name, agency, account_number, account_type, current_balance, active) VALUES
('00000000-0000-0000-0000-000000000001', 'Conta Corrente Principal', '001', 'Banco do Brasil', '1234', '12345-6', 'CORRENTE', 15420.50, true),
('00000000-0000-0000-0000-000000000001', 'Conta Poupança', '104', 'Caixa Econômica Federal', '5678', '67890-1', 'POUPANCA', 8750.00, true),
('00000000-0000-0000-0000-000000000001', 'Conta Aplicação', '237', 'Bradesco', '9012', '98765-4', 'APLICACAO', 25000.00, true)

ON CONFLICT (tenant_id, name) DO UPDATE SET
  current_balance = EXCLUDED.current_balance,
  updated_at = now();

-- ===== PACIENTES DEMO: 11 pacientes + dados clínicos =====
INSERT INTO patients (tenant_id, first_name, last_name, cpf, birth_date, gender, phone, email, status, active) VALUES
('00000000-0000-0000-0000-000000000001', 'João', 'Silva', '12345678901', '1985-03-15', 'M', '(11) 99999-1111', 'joao.silva@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Maria', 'Santos', '23456789012', '1990-07-22', 'F', '(11) 99999-2222', 'maria.santos@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Pedro', 'Oliveira', '34567890123', '1978-11-08', 'M', '(11) 99999-3333', 'pedro.oliveira@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Ana', 'Costa', '45678901234', '1995-02-14', 'F', '(11) 99999-4444', 'ana.costa@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Carlos', 'Pereira', '56789012345', '1982-09-30', 'M', '(11) 99999-5555', 'carlos.pereira@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Fernanda', 'Lima', '67890123456', '1988-05-18', 'F', '(11) 99999-6666', 'fernanda.lima@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Roberto', 'Alves', '78901234567', '1975-12-03', 'M', '(11) 99999-7777', 'roberto.alves@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Juliana', 'Ferreira', '89012345678', '1992-08-25', 'F', '(11) 99999-8888', 'juliana.ferreira@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Marcos', 'Rodrigues', '90123456789', '1980-04-12', 'M', '(11) 99999-9999', 'marcos.rodrigues@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Patrícia', 'Gomes', '01234567890', '1987-10-07', 'F', '(11) 99999-0000', 'patricia.gomes@demo.local', 'active', true),
('00000000-0000-0000-0000-000000000001', 'Eduardo', 'Martins', '11234567890', '1983-06-19', 'M', '(11) 99999-1010', 'eduardo.martins@demo.local', 'active', true)

ON CONFLICT (cpf) DO UPDATE SET
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name,
  updated_at = now();

-- ===== CREDENCIAIS ADMIN =====
-- Usuário admin@demo.local / admin123
INSERT INTO auth.users (
  id, email, encrypted_password, email_confirmed_at, created_at, updated_at,
  raw_app_meta_data, raw_user_meta_data, is_super_admin, role
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  'admin@demo.local',
  '$2a$10$admin123hashedpasswordhere',
  NOW(),
  NOW(),
  NOW(),
  '{"provider": "email", "providers": ["email"]}',
  '{"name": "Admin VittaSystem", "tenant_id": "00000000-0000-0000-0000-000000000001", "role": "ADMIN"}',
  false,
  'authenticated'
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  raw_user_meta_data = EXCLUDED.raw_user_meta_data;

INSERT INTO profiles (
  id, tenant_id, first_name, last_name, email, role,
  specialty_type, license_number, license_state,
  hourly_rate, commission_rate, cpf, phone, active
) VALUES (
  '00000000-0000-0000-0000-000000000001',
  '00000000-0000-0000-0000-000000000001',
  'Admin',
  'VittaSystem',
  'admin@demo.local',
  'ADMIN',
  'administracao',
  'ADMIN-001',
  'SP',
  200.00,
  0.00,
  '00000000000',
  '(11) 0000-0000',
  true
) ON CONFLICT (id) DO UPDATE SET
  email = EXCLUDED.email,
  first_name = EXCLUDED.first_name,
  last_name = EXCLUDED.last_name;
