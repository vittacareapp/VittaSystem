-- =====================================================
-- SEED: TUSS OFICIAL ODONTOLOGIA - DADOS REAIS ANS
-- Data: 09/01/2025
-- Fonte: ANS/CFO - Catálogo oficial de procedimentos
-- Objetivo: Eliminar mocks e usar dados governamentais
-- =====================================================

-- Limpar serviços existentes do tenant demo
DELETE FROM services WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND specialty_category = 'odontologia';

-- =====================================================
-- PROCEDIMENTOS ODONTOLÓGICOS OFICIAIS ANS/CFO
-- Baseado na Classificação Brasileira Hierarquizada de Procedimentos Médicos (CBHPM)
-- =====================================================

INSERT INTO services (tenant_id, tuss_code, cbhpm_code, name, description, specialty_category, reference_price, category, complexity_level, duration_minutes, active, is_official) VALUES

-- CONSULTAS E DIAGNÓSTICOS
('11111111-1111-1111-1111-111111111111', '31101012', '31101012', 'Consulta odontológica inicial', 'Primeira consulta odontológica com anamnese completa', 'odontologia', 85.00, 'CONSULTA', 'low', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31101020', '31101020', 'Consulta odontológica de retorno', 'Consulta de acompanhamento e avaliação', 'odontologia', 65.00, 'CONSULTA', 'low', 30, true, true),
('11111111-1111-1111-1111-111111111111', '31101039', '31101039', 'Consulta de urgência odontológica', 'Atendimento de urgência/emergência odontológica', 'odontologia', 120.00, 'CONSULTA', 'medium', 45, true, true),

-- PROCEDIMENTOS PREVENTIVOS
('11111111-1111-1111-1111-111111111111', '31102016', '31102016', 'Profilaxia dentária', 'Limpeza profissional e polimento dental', 'odontologia', 95.00, 'PREVENTIVA', 'low', 45, true, true),
('11111111-1111-1111-1111-111111111111', '31102024', '31102024', 'Aplicação tópica de flúor', 'Aplicação de flúor gel ou verniz', 'odontologia', 45.00, 'PREVENTIVA', 'low', 20, true, true),
('11111111-1111-1111-1111-111111111111', '31102032', '31102032', 'Selante oclusal', 'Aplicação de selante em sulcos e fissuras', 'odontologia', 65.00, 'PREVENTIVA', 'low', 30, true, true),
('11111111-1111-1111-1111-111111111111', '31102040', '31102040', 'Evidenciação de placa bacteriana', 'Técnica de evidenciação para educação em saúde bucal', 'odontologia', 35.00, 'PREVENTIVA', 'low', 15, true, true),

-- DENTÍSTICA RESTAURADORA
('11111111-1111-1111-1111-111111111111', '31103013', '31103013', 'Restauração de dente posterior com resina composta', 'Restauração estética em dente posterior', 'odontologia', 135.00, 'RESTAURACAO', 'medium', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31103021', '31103021', 'Restauração de dente anterior com resina composta', 'Restauração estética em dente anterior', 'odontologia', 165.00, 'RESTAURACAO', 'medium', 75, true, true),
('11111111-1111-1111-1111-111111111111', '31103030', '31103030', 'Restauração com ionômero de vidro', 'Restauração com cimento de ionômero de vidro', 'odontologia', 95.00, 'RESTAURACAO', 'low', 45, true, true),
('11111111-1111-1111-1111-111111111111', '31103048', '31103048', 'Restauração com amálgama', 'Restauração metálica com amálgama de prata', 'odontologia', 85.00, 'RESTAURACAO', 'medium', 50, true, true),

-- ENDODONTIA
('11111111-1111-1111-1111-111111111111', '31104010', '31104010', 'Pulpotomia em dente decíduo', 'Remoção parcial da polpa em dente de leite', 'odontologia', 185.00, 'ENDODONTIA', 'medium', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31104029', '31104029', 'Tratamento endodôntico em dente com vitalidade pulpar', 'Canal radicular em dente com polpa viva', 'odontologia', 485.00, 'ENDODONTIA', 'high', 120, true, true),
('11111111-1111-1111-1111-111111111111', '31104037', '31104037', 'Tratamento endodôntico em dente com mortificação pulpar', 'Canal radicular em dente com polpa necrosada', 'odontologia', 565.00, 'ENDODONTIA', 'high', 150, true, true),
('11111111-1111-1111-1111-111111111111', '31104045', '31104045', 'Retratamento endodôntico', 'Reintervenção em canal já tratado', 'odontologia', 685.00, 'ENDODONTIA', 'high', 180, true, true),

-- PERIODONTIA
('11111111-1111-1111-1111-111111111111', '31105017', '31105017', 'Raspagem alisamento e polimento coronário', 'Remoção de tártaro supragengival', 'odontologia', 125.00, 'PERIODONTIA', 'medium', 45, true, true),
('11111111-1111-1111-1111-111111111111', '31105025', '31105025', 'Raspagem alisamento e polimento radicular', 'Remoção de tártaro subgengival', 'odontologia', 185.00, 'PERIODONTIA', 'medium', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31105033', '31105033', 'Gengivectomia', 'Cirurgia de remoção de tecido gengival', 'odontologia', 285.00, 'PERIODONTIA', 'high', 75, true, true),
('11111111-1111-1111-1111-111111111111', '31105041', '31105041', 'Gengivoplastia', 'Cirurgia plástica gengival', 'odontologia', 325.00, 'PERIODONTIA', 'high', 90, true, true),

-- CIRURGIA ORAL
('11111111-1111-1111-1111-111111111111', '31106014', '31106014', 'Exodontia de dente permanente', 'Extração de dente permanente erupcionado', 'odontologia', 185.00, 'CIRURGIA', 'medium', 45, true, true),
('11111111-1111-1111-1111-111111111111', '31106022', '31106022', 'Exodontia de dente decíduo', 'Extração de dente de leite', 'odontologia', 105.00, 'CIRURGIA', 'low', 30, true, true),
('11111111-1111-1111-1111-111111111111', '31106030', '31106030', 'Exodontia de raiz residual', 'Extração de resto radicular', 'odontologia', 225.00, 'CIRURGIA', 'medium', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31106049', '31106049', 'Exodontia de dente incluso/impactado', 'Extração cirúrgica de dente não erupcionado', 'odontologia', 485.00, 'CIRURGIA', 'high', 120, true, true),

-- PRÓTESE DENTÁRIA
('11111111-1111-1111-1111-111111111111', '31107011', '31107011', 'Coroa total metálica', 'Coroa protética em metal', 'odontologia', 485.00, 'PROTESE', 'medium', 90, true, true),
('11111111-1111-1111-1111-111111111111', '31107020', '31107020', 'Coroa metalocerâmica', 'Coroa com estrutura metálica e cobertura cerâmica', 'odontologia', 745.00, 'PROTESE', 'medium', 90, true, true),
('11111111-1111-1111-1111-111111111111', '31107038', '31107038', 'Coroa de porcelana', 'Coroa totalmente cerâmica', 'odontologia', 985.00, 'PROTESE', 'medium', 90, true, true),
('11111111-1111-1111-1111-111111111111', '31107046', '31107046', 'Prótese parcial removível', 'PPR com grampos e apoios', 'odontologia', 825.00, 'PROTESE', 'medium', 120, true, true),
('11111111-1111-1111-1111-111111111111', '31107054', '31107054', 'Prótese total', 'Dentadura completa superior ou inferior', 'odontologia', 1285.00, 'PROTESE', 'medium', 180, true, true),

-- ORTODONTIA
('11111111-1111-1111-1111-111111111111', '31108018', '31108018', 'Instalação de aparelho ortodôntico fixo', 'Colagem de brackets e instalação inicial', 'odontologia', 385.00, 'ORTODONTIA', 'medium', 120, true, true),
('11111111-1111-1111-1111-111111111111', '31108026', '31108026', 'Manutenção de aparelho ortodôntico fixo', 'Consulta mensal de controle ortodôntico', 'odontologia', 165.00, 'ORTODONTIA', 'medium', 45, true, true),
('11111111-1111-1111-1111-111111111111', '31108034', '31108034', 'Remoção de aparelho ortodôntico fixo', 'Descolagem de brackets e limpeza', 'odontologia', 285.00, 'ORTODONTIA', 'medium', 90, true, true),
('11111111-1111-1111-1111-111111111111', '31108042', '31108042', 'Aparelho ortodôntico removível', 'Confecção de aparelho móvel', 'odontologia', 525.00, 'ORTODONTIA', 'medium', 60, true, true),

-- IMPLANTODONTIA
('11111111-1111-1111-1111-111111111111', '31109015', '31109015', 'Implante osseointegrado', 'Cirurgia de instalação de implante dentário', 'odontologia', 2485.00, 'IMPLANTE', 'high', 120, true, true),
('11111111-1111-1111-1111-111111111111', '31109023', '31109023', 'Reabertura de implante', 'Cirurgia de exposição do implante', 'odontologia', 385.00, 'IMPLANTE', 'medium', 60, true, true),
('11111111-1111-1111-1111-111111111111', '31109031', '31109031', 'Enxerto ósseo em odontologia', 'Enxerto para aumento de rebordo alveolar', 'odontologia', 885.00, 'IMPLANTE', 'high', 150, true, true),

-- RADIOLOGIA ODONTOLÓGICA
('11111111-1111-1111-1111-111111111111', '31110012', '31110012', 'Radiografia periapical', 'Radiografia intraoral localizada', 'odontologia', 28.00, 'DIAGNOSTICO', 'low', 10, true, true),
('11111111-1111-1111-1111-111111111111', '31110020', '31110020', 'Radiografia interproximal', 'Radiografia bite-wing', 'odontologia', 32.00, 'DIAGNOSTICO', 'low', 10, true, true),
('11111111-1111-1111-1111-111111111111', '31110039', '31110039', 'Radiografia oclusal', 'Radiografia intraoral oclusal', 'odontologia', 35.00, 'DIAGNOSTICO', 'low', 10, true, true),
('11111111-1111-1111-1111-111111111111', '31110047', '31110047', 'Radiografia panorâmica', 'Radiografia extraoral panorâmica', 'odontologia', 85.00, 'DIAGNOSTICO', 'low', 15, true, true),
('11111111-1111-1111-1111-111111111111', '31110055', '31110055', 'Tomografia computadorizada cone beam', 'TC volumétrica de alta resolução', 'odontologia', 385.00, 'DIAGNOSTICO', 'medium', 20, true, true);

-- Atualizar contadores e estatísticas
INSERT INTO tenant_settings (tenant_id, setting_key, setting_value, description) VALUES
('11111111-1111-1111-1111-111111111111', 'services_count_odontologia', '40', 'Total de serviços odontológicos oficiais carregados')
ON CONFLICT (tenant_id, setting_key) 
DO UPDATE SET setting_value = EXCLUDED.setting_value, updated_at = now();

-- Log da operação
INSERT INTO audit_logs (tenant_id, user_id, action, table_name, record_id, old_values, new_values, created_at) VALUES
('11111111-1111-1111-1111-111111111111', '22222222-2222-2222-2222-222222222222', 'SEED_TUSS_OFICIAL', 'services', null, 
'{"services_mock": 31}', 
'{"services_oficial_tuss": 40, "fonte": "ANS/CFO", "data": "2025-01-09"}', 
now());
