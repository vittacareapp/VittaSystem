-- Seed Default Result Centers for Multi-tenant Clinics
-- Created for VittaCare Sprint Estrutura Financeira - Fase 1
-- Date: 2025-01-09

-- This file contains default result centers that will be automatically loaded
-- for new clinics when they register in the system

-- =============================
-- SERVICE CLASSIFICATION RULES TABLE
-- =============================

CREATE TABLE IF NOT EXISTS public.service_classification_rules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  result_center_id UUID NOT NULL,
  tenant_id UUID NOT NULL,
  rule_type TEXT NOT NULL CHECK (rule_type IN ('tuss_code', 'service_name', 'specialty', 'procedure_type', 'custom')),
  criteria_value TEXT NOT NULL,
  criteria_operator TEXT NOT NULL CHECK (criteria_operator IN ('equals', 'contains', 'starts_with', 'regex')),
  auto_assign BOOLEAN NOT NULL DEFAULT true,
  priority INTEGER NOT NULL DEFAULT 50,
  conditions JSONB DEFAULT '{}',
  active BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_service_classification_rules_tenant ON public.service_classification_rules(tenant_id);
CREATE INDEX IF NOT EXISTS idx_service_classification_rules_center ON public.service_classification_rules(result_center_id);
CREATE INDEX IF NOT EXISTS idx_service_classification_rules_priority ON public.service_classification_rules(priority DESC);
CREATE INDEX IF NOT EXISTS idx_service_classification_rules_active ON public.service_classification_rules(active) WHERE active = true;

-- Add RLS policies
ALTER TABLE public.service_classification_rules ENABLE ROW LEVEL SECURITY;

CREATE POLICY IF NOT EXISTS "service_classification_rules_tenant_isolation" ON public.service_classification_rules
  USING (tenant_id::text = current_setting('app.current_tenant_id', true));

-- =============================
-- DEFAULT RESULT CENTERS SEED
-- =============================

-- Function to seed default result centers for a new tenant
CREATE OR REPLACE FUNCTION seed_default_result_centers(target_tenant_id UUID)
RETURNS INTEGER AS $$
DECLARE
  center_id UUID;
  centers_created INTEGER := 0;
BEGIN
  
  -- 1. ORTODONTIA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category, 
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules, 
    active, is_default
  ) VALUES (
    target_tenant_id, 'Ortodontia', 'ODO-001',
    'Centro de resultado para tratamentos ortodônticos',
    'odontologia', 'Ortodontia e Ortopedia Funcional',
    true, true, 45.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Ortodontia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator, 
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'tuss_code', '31401', 'starts_with', true, 100, true
  );
  
  centers_created := centers_created + 1;

  -- 2. IMPLANTODONTIA  
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category, tuss_subcategory,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Implantodontia', 'ODO-002',
    'Centro de resultado para implantes dentários',
    'odontologia', 'Cirurgia e Traumatologia Buco-Maxilo-Faciais', 'Implantodontia',
    true, true, 55.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Implantodontia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'service_name', 'implante', 'contains', true, 90, true
  );
  
  centers_created := centers_created + 1;

  -- 3. ENDODONTIA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Endodontia', 'ODO-003',
    'Centro de resultado para tratamentos endodônticos',
    'odontologia', 'Endodontia',
    true, true, 40.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Endodontia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'tuss_code', '31501', 'starts_with', true, 95, true
  );
  
  centers_created := centers_created + 1;

  -- 4. PERIODONTIA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Periodontia', 'ODO-004',
    'Centro de resultado para tratamentos periodontais',
    'odontologia', 'Periodontia',
    true, true, 38.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Periodontia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'tuss_code', '31601', 'starts_with', true, 85, true
  );
  
  centers_created := centers_created + 1;

  -- 5. CLÍNICA MÉDICA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Clínica Médica', 'MED-001',
    'Centro de resultado para consultas de clínica médica',
    'medicina', 'Consultas Médicas',
    true, true, 35.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Medicina
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'specialty', 'medicina', 'equals', true, 50, true
  );
  
  centers_created := centers_created + 1;

  -- 6. FISIOTERAPIA ORTOPÉDICA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Fisioterapia Ortopédica', 'FIS-001',
    'Centro de resultado para fisioterapia ortopédica e traumatológica',
    'fisioterapia', 'Fisioterapia Ortopédica',
    true, true, 42.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Fisioterapia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'specialty', 'fisioterapia', 'equals', true, 60, true
  );
  
  centers_created := centers_created + 1;

  -- 7. FONOAUDIOLOGIA CLÍNICA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Fonoaudiologia Clínica', 'FON-001',
    'Centro de resultado para terapias fonoaudiológicas',
    'fonoaudiologia', 'Fonoaudiologia',
    true, true, 40.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Fonoaudiologia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'specialty', 'fonoaudiologia', 'equals', true, 55, true
  );
  
  centers_created := centers_created + 1;

  -- 8. RADIOLOGIA DIAGNÓSTICA
  INSERT INTO public.result_centers (
    tenant_id, name, code, description, specialty, tuss_category,
    is_cost_center, is_profit_center, profit_margin_target,
    cost_allocation_method, service_classification_rules,
    active, is_default
  ) VALUES (
    target_tenant_id, 'Radiologia Diagnóstica', 'RAD-001',
    'Centro de resultado para exames radiológicos',
    'radiologia', 'Radiologia Diagnóstica',
    true, true, 50.0, 'direct', '[]'::jsonb, true, true
  ) RETURNING id INTO center_id;
  
  -- Classification rules for Radiologia
  INSERT INTO public.service_classification_rules (
    result_center_id, tenant_id, rule_type, criteria_value, criteria_operator,
    auto_assign, priority, active
  ) VALUES (
    center_id, target_tenant_id, 'specialty', 'radiologia', 'equals', true, 70, true
  );
  
  centers_created := centers_created + 1;

  RETURN centers_created;
END;
$$ LANGUAGE plpgsql;

-- =============================
-- APPLY DEFAULT CENTERS TO CURRENT DEMO TENANT
-- =============================

-- Apply default centers to the demo tenant (VittaCare Demo)
DO $$
DECLARE
  demo_tenant_id UUID := '11111111-1111-1111-1111-111111111111'::UUID;
  created_count INTEGER;
BEGIN
  -- Check if result centers already exist for this tenant
  IF NOT EXISTS (SELECT 1 FROM public.result_centers WHERE tenant_id = demo_tenant_id LIMIT 1) THEN
    -- Seed the default result centers
    SELECT seed_default_result_centers(demo_tenant_id) INTO created_count;
    
    RAISE NOTICE 'Created % default result centers for tenant %', created_count, demo_tenant_id;
  ELSE
    RAISE NOTICE 'Result centers already exist for tenant %, skipping seed', demo_tenant_id;
  END IF;
END $$;

-- =============================
-- TRIGGER TO AUTO-SEED FOR NEW TENANTS
-- =============================

-- Function to automatically seed result centers for new tenants
CREATE OR REPLACE FUNCTION auto_seed_result_centers_for_new_tenant()
RETURNS TRIGGER AS $$
DECLARE
  created_count INTEGER;
BEGIN
  -- Only seed if this is a new tenant insert
  IF TG_OP = 'INSERT' THEN
    -- Seed default result centers for the new tenant
    SELECT seed_default_result_centers(NEW.id) INTO created_count;
    
    -- Log the creation
    RAISE NOTICE 'Auto-seeded % default result centers for new tenant %', created_count, NEW.id;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to auto-seed result centers when a new tenant is created
DROP TRIGGER IF EXISTS trigger_auto_seed_result_centers ON public.tenants;
CREATE TRIGGER trigger_auto_seed_result_centers
  AFTER INSERT ON public.tenants
  FOR EACH ROW
  EXECUTE FUNCTION auto_seed_result_centers_for_new_tenant();

-- =============================
-- COMMENTS & DOCUMENTATION
-- =============================

COMMENT ON FUNCTION seed_default_result_centers(UUID) IS 
'Seeds 8 default result centers with classification rules for a new tenant. Covers main specialties: Odontologia (4), Medicina (1), Fisioterapia (1), Fonoaudiologia (1), Radiologia (1)';

COMMENT ON FUNCTION auto_seed_result_centers_for_new_tenant() IS 
'Trigger function that automatically creates default result centers when a new tenant is inserted';

COMMENT ON TABLE public.service_classification_rules IS 
'Rules for automatically classifying services into result centers based on TUSS codes, service names, specialties, etc.';

-- =============================
-- SUCCESS MESSAGE
-- =============================

DO $$
BEGIN
  RAISE NOTICE '';
  RAISE NOTICE '✅ DEFAULT RESULT CENTERS SEED COMPLETED SUCCESSFULLY';
  RAISE NOTICE '🎯 Features Implemented:';
  RAISE NOTICE '   • 8 Default result centers for all clinic types';
  RAISE NOTICE '   • Auto-classification rules by TUSS/specialty';
  RAISE NOTICE '   • Multi-tenant isolation with tenant_id';
  RAISE NOTICE '   • Auto-seeding trigger for new tenants';
  RAISE NOTICE '   • Profit margin targets by specialty';
  RAISE NOTICE '   • Cost/Profit center configurations';
  RAISE NOTICE '';
  RAISE NOTICE '📋 Result Centers Created:';
  RAISE NOTICE '   1. Ortodontia (ODO-001) - 45% margin target';
  RAISE NOTICE '   2. Implantodontia (ODO-002) - 55% margin target';
  RAISE NOTICE '   3. Endodontia (ODO-003) - 40% margin target';
  RAISE NOTICE '   4. Periodontia (ODO-004) - 38% margin target';
  RAISE NOTICE '   5. Clínica Médica (MED-001) - 35% margin target';
  RAISE NOTICE '   6. Fisioterapia Ortopédica (FIS-001) - 42% margin target';
  RAISE NOTICE '   7. Fonoaudiologia Clínica (FON-001) - 40% margin target';
  RAISE NOTICE '   8. Radiologia Diagnóstica (RAD-001) - 50% margin target';
  RAISE NOTICE '';
  RAISE NOTICE '🚀 System Ready: New clinics will automatically receive these defaults!';
END $$;
