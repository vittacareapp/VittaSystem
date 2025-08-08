/*
  # Função para Copiar Template para Novo Tenant

  1. Função Principal
    - copy_template_to_tenant: Copia todos os dados do template
    - Preserva relacionamentos e hierarquias
    - Atualiza tenant_id para o novo tenant

  2. Tabelas Copiadas
    - cost_centers: Centros de custo
    - financial_categories: Categorias financeiras
    - chart_of_accounts: Plano de contas
    - professional_specialties: Especialidades
    - service_categories: Categorias de serviços
    - contract_templates: Modelos de contrato
    - budget_templates: Templates de orçamento

  3. Mapeamento de IDs
    - Gera novos UUIDs para todos os registros
    - Mantém relacionamentos parent/child
    - Preserva estruturas hierárquicas
*/

-- Função para copiar dados do template para um novo tenant
CREATE OR REPLACE FUNCTION copy_template_to_tenant(
  new_tenant_id UUID,
  template_tenant_id UUID DEFAULT '00000000-0000-0000-0000-000000000000'
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  cost_center_mapping JSONB := '{}';
  old_id UUID;
  new_id UUID;
  rec RECORD;
BEGIN
  -- Verificar se o tenant template existe
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = template_tenant_id AND is_template = true) THEN
    RAISE EXCEPTION 'Template tenant not found';
  END IF;

  -- Verificar se o novo tenant existe
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = new_tenant_id) THEN
    RAISE EXCEPTION 'Target tenant not found';
  END IF;

  -- 1. Copiar centros de custo
  FOR rec IN 
    SELECT * FROM cost_centers 
    WHERE tenant_id = template_tenant_id AND active = 1
    ORDER BY code
  LOOP
    new_id := gen_random_uuid();
    cost_center_mapping := jsonb_set(cost_center_mapping, ARRAY[rec.id::text], to_jsonb(new_id));
    
    INSERT INTO cost_centers (
      id, tenant_id, code, name, description, parent_id, active, created_at, updated_at
    ) VALUES (
      new_id, new_tenant_id, rec.code, rec.name, rec.description, rec.parent_id, rec.active, NOW(), NOW()
    );
  END LOOP;

  -- 2. Copiar categorias financeiras
  INSERT INTO financial_categories (
    tenant_id, name, type, description, active, created_at, updated_at
  )
  SELECT 
    new_tenant_id, name, type, description, active, NOW(), NOW()
  FROM financial_categories 
  WHERE tenant_id = template_tenant_id AND active = 1;

  -- 3. Copiar plano de contas (preservando hierarquia)
  WITH RECURSIVE account_hierarchy AS (
    -- Contas raiz (sem parent)
    SELECT 
      id, tenant_id, code, name, type, nature, class, "group", subgroup, 
      parent_id, level, accepts_entry, active,
      gen_random_uuid() as new_id,
      NULL::UUID as new_parent_id
    FROM chart_of_accounts 
    WHERE tenant_id = template_tenant_id AND parent_id IS NULL AND active = 1
    
    UNION ALL
    
    -- Contas filhas
    SELECT 
      c.id, c.tenant_id, c.code, c.name, c.type, c.nature, c.class, c."group", c.subgroup,
      c.parent_id, c.level, c.accepts_entry, c.active,
      gen_random_uuid() as new_id,
      h.new_id as new_parent_id
    FROM chart_of_accounts c
    INNER JOIN account_hierarchy h ON c.parent_id = h.id
    WHERE c.tenant_id = template_tenant_id AND c.active = 1
  )
  INSERT INTO chart_of_accounts (
    id, tenant_id, code, name, type, nature, class, "group", subgroup, 
    parent_id, level, accepts_entry, active, created_at, updated_at
  )
  SELECT 
    new_id, new_tenant_id, code, name, type, nature, class, "group", subgroup,
    new_parent_id, level, accepts_entry, active, NOW(), NOW()
  FROM account_hierarchy;

  -- 4. Copiar especialidades profissionais
  INSERT INTO professional_specialties (
    tenant_id, professional_type, council_code, specialty_code, specialty_name, 
    description, requires_certification, is_active, created_at, updated_at
  )
  SELECT 
    new_tenant_id, professional_type, council_code, specialty_code, specialty_name,
    description, requires_certification, is_active, NOW(), NOW()
  FROM professional_specialties 
  WHERE tenant_id = template_tenant_id AND is_active = true;

  -- 5. Copiar categorias de serviços (preservando hierarquia)
  WITH RECURSIVE category_hierarchy AS (
    -- Categorias raiz
    SELECT 
      id, tenant_id, category_code, category_name, parent_category_id,
      professional_type, council_regulation, level, is_active,
      gen_random_uuid() as new_id,
      NULL::UUID as new_parent_id
    FROM service_categories 
    WHERE tenant_id = template_tenant_id AND parent_category_id IS NULL AND is_active = true
    
    UNION ALL
    
    -- Categorias filhas
    SELECT 
      c.id, c.tenant_id, c.category_code, c.category_name, c.parent_category_id,
      c.professional_type, c.council_regulation, c.level, c.is_active,
      gen_random_uuid() as new_id,
      h.new_id as new_parent_id
    FROM service_categories c
    INNER JOIN category_hierarchy h ON c.parent_category_id = h.id
    WHERE c.tenant_id = template_tenant_id AND c.is_active = true
  )
  INSERT INTO service_categories (
    id, tenant_id, category_code, category_name, parent_category_id,
    professional_type, council_regulation, level, is_active, created_at, updated_at
  )
  SELECT 
    new_id, new_tenant_id, category_code, category_name, new_parent_id,
    professional_type, council_regulation, level, is_active, NOW(), NOW()
  FROM category_hierarchy;

  -- 6. Copiar modelos de contrato
  INSERT INTO contract_templates (
    tenant_id, name, description, category, template_content, variables, 
    default_values, is_active, created_at, updated_at
  )
  SELECT 
    new_tenant_id, name, description, category, template_content, variables,
    default_values, is_active, NOW(), NOW()
  FROM contract_templates 
  WHERE tenant_id = template_tenant_id AND is_active = true;

  -- 7. Copiar templates de orçamento
  INSERT INTO budget_templates (
    tenant_id, name, description, year_template, category, account_code, account_name,
    monthly_distribution, default_amount, is_active, created_at, updated_at
  )
  SELECT 
    new_tenant_id, name, description, EXTRACT(YEAR FROM NOW())::INTEGER, category, account_code, account_name,
    monthly_distribution, default_amount, is_active, NOW(), NOW()
  FROM budget_templates 
  WHERE tenant_id = template_tenant_id AND is_active = true;

  -- Marcar tenant como configurado
  UPDATE tenants 
  SET 
    settings = COALESCE(settings, '{}')::jsonb || '{"template_applied": true, "template_version": "1.0"}'::jsonb,
    updated_at = NOW()
  WHERE id = new_tenant_id;

  RETURN TRUE;

EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error copying template: %', SQLERRM;
    RETURN FALSE;
END;
$$;

-- Função para criar tenant com template aplicado
CREATE OR REPLACE FUNCTION create_tenant_with_template(
  tenant_name TEXT,
  tenant_cnpj TEXT DEFAULT NULL,
  admin_email TEXT,
  admin_first_name TEXT,
  admin_last_name TEXT,
  admin_professional_type TEXT DEFAULT 'dentist'
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  new_tenant_id UUID;
  new_user_id UUID;
BEGIN
  -- Criar novo tenant
  INSERT INTO tenants (name, cnpj, email, active, created_at, updated_at)
  VALUES (tenant_name, tenant_cnpj, admin_email, 1, NOW(), NOW())
  RETURNING id INTO new_tenant_id;

  -- Obter ID do usuário atual (assumindo que já está autenticado)
  new_user_id := auth.uid();
  
  -- Criar perfil do admin
  INSERT INTO profiles (
    id, tenant_id, first_name, last_name, email, role, professional_type,
    module_permissions, status, created_at, updated_at
  ) VALUES (
    new_user_id, new_tenant_id, admin_first_name, admin_last_name, admin_email, 'admin', admin_professional_type,
    '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings"]}'::jsonb,
    'active', NOW(), NOW()
  ) ON CONFLICT (id) DO UPDATE SET
    tenant_id = EXCLUDED.tenant_id,
    first_name = EXCLUDED.first_name,
    last_name = EXCLUDED.last_name,
    role = EXCLUDED.role,
    professional_type = EXCLUDED.professional_type,
    module_permissions = EXCLUDED.module_permissions,
    updated_at = NOW();

  -- Aplicar template padrão
  PERFORM copy_template_to_tenant(new_tenant_id);

  RETURN new_tenant_id;

EXCEPTION
  WHEN OTHERS THEN
    RAISE EXCEPTION 'Error creating tenant with template: %', SQLERRM;
END;
$$;