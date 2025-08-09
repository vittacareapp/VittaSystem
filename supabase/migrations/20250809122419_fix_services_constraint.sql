-- =====================================================
-- CORREÇÃO CRÍTICA: Constraint services_specialty_category_check
-- Data: 09/01/2025
-- Objetivo: Permitir todas especialidades do catálogo TUSS
-- Problema: Migration deve rodar APÓS criação da tabela services
-- =====================================================

-- Esta migration será aplicada após as migrations que criam a tabela services
-- Verifica se tabela existe antes de alterar constraint

DO $$
BEGIN
    -- Verificar se tabela services existe
    IF EXISTS (SELECT FROM information_schema.tables WHERE table_name = 'services') THEN
        -- Remover constraint restritiva atual
        ALTER TABLE services DROP CONSTRAINT IF EXISTS services_specialty_category_check;
        
        -- Adicionar constraint expandida com todas especialidades TUSS
        ALTER TABLE services ADD CONSTRAINT services_specialty_category_check 
        CHECK (specialty_category = ANY (ARRAY[
          'odontologia'::text,
          'medicina'::text, 
          'radiologia'::text,
          'fisioterapia'::text,
          'psicologia'::text,
          'nutricao'::text,
          'fonoaudiologia'::text,
          'enfermagem'::text,
          'farmacia'::text,
          'biomedicina'::text,
          'terapia_ocupacional'::text,
          'servico_social'::text
        ]));
        
        RAISE NOTICE 'Constraint services_specialty_category_check atualizada com sucesso';
    ELSE
        RAISE NOTICE 'Tabela services não existe ainda - constraint será aplicada posteriormente';
    END IF;
END $$;
