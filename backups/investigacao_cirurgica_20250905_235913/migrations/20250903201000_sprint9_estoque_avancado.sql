-- =============================================
-- MIGRAÇÃO SPRINT 9: SISTEMA ESTOQUE AVANÇADO
-- Data: 03/09/2025 20:10
-- Estratégia: EVOLUTIVA (integração NFe + serviços + custos)
-- =============================================

-- 1. TABELA ITENS ESTOQUE (MATERIAIS CONSUMÍVEIS)
CREATE TABLE IF NOT EXISTS inventory_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Identificação
  code text NOT NULL, -- MAT001, MED001, etc.
  name text NOT NULL,
  description text,
  
  -- Categorização
  category text CHECK (category IN ('MATERIAL_ODONTO', 'MEDICAMENTO', 'CONSUMIVEL', 'LABORATORIO')) NOT NULL,
  subcategory text,
  unit text CHECK (unit IN ('UN', 'ML', 'G', 'CX', 'PCT', 'FR', 'TB')) NOT NULL,
  
  -- Controle estoque
  current_stock decimal(10,3) DEFAULT 0,
  minimum_stock decimal(10,3) DEFAULT 0,
  maximum_stock decimal(10,3) DEFAULT 0,
  
  -- Controle financeiro
  average_cost decimal(10,2) DEFAULT 0,
  last_purchase_price decimal(10,2) DEFAULT 0,
  
  -- Fornecedor e localização
  supplier_id uuid REFERENCES suppliers(id),
  storage_location text NOT NULL DEFAULT 'Estoque Geral',
  
  -- Controle lote/validade
  batch_control boolean DEFAULT false,
  expiry_control boolean DEFAULT false,
  
  -- Status
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, code)
);

-- 2. MOVIMENTAÇÕES DE ESTOQUE
CREATE TABLE IF NOT EXISTS inventory_movements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  inventory_item_id uuid REFERENCES inventory_items(id) NOT NULL,
  
  -- Tipo movimentação
  movement_type text CHECK (movement_type IN ('ENTRADA', 'SAIDA', 'AJUSTE', 'TRANSFERENCIA')) NOT NULL,
  movement_reason text CHECK (movement_reason IN ('COMPRA_NFE', 'PROCEDIMENTO', 'AJUSTE_INVENTARIO', 'VENCIMENTO', 'QUEBRA')) NOT NULL,
  
  -- Quantidades
  quantity_before decimal(10,3) NOT NULL,
  quantity_moved decimal(10,3) NOT NULL,
  quantity_after decimal(10,3) NOT NULL,
  
  -- Valores
  unit_cost decimal(10,2),
  total_cost decimal(10,2),
  
  -- Rastreabilidade
  reference_type text, -- 'NFE', 'APPOINTMENT', 'ADJUSTMENT'
  reference_id uuid, -- ID da NFe, appointment, etc.
  
  -- Lote/validade (se aplicável)
  batch_number text,
  expiry_date date,
  
  -- Responsável
  user_id uuid REFERENCES profiles(id),
  
  -- Observações
  notes text,
  
  created_at timestamptz DEFAULT now()
);

-- 3. COMPOSIÇÃO MATERIAIS POR SERVIÇO (RECEITA TÉCNICA)
CREATE TABLE IF NOT EXISTS service_material_composition (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  service_id uuid REFERENCES services(id) NOT NULL,
  inventory_item_id uuid REFERENCES inventory_items(id) NOT NULL,
  
  -- Composição
  quantity_per_service decimal(10,3) NOT NULL, -- Qtd consumida por execução do serviço
  unit text NOT NULL,
  
  -- Custos
  estimated_cost decimal(10,2),
  
  -- Status
  active boolean DEFAULT true,
  
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  UNIQUE(tenant_id, service_id, inventory_item_id)
);

-- 4. PROVISIONAMENTO ESTOQUE (CONTRATOS VENDIDOS)
CREATE TABLE IF NOT EXISTS inventory_provisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  
  -- Origem provisionamento
  contract_id uuid REFERENCES contracts(id),
  quote_id uuid REFERENCES quotes(id),
  
  -- Item e quantidade
  inventory_item_id uuid REFERENCES inventory_items(id) NOT NULL,
  required_quantity decimal(10,3) NOT NULL,
  
  -- Cronograma
  required_date date NOT NULL, -- Quando será necessário
  status text CHECK (status IN ('PENDENTE', 'PARCIAL', 'ATENDIDO')) DEFAULT 'PENDENTE',
  
  -- Controle
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 5. ALERTAS COMPRA AUTOMÁTICA
CREATE TABLE IF NOT EXISTS purchase_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) NOT NULL,
  inventory_item_id uuid REFERENCES inventory_items(id) NOT NULL,
  
  -- Tipo alerta
  alert_type text CHECK (alert_type IN ('ESTOQUE_MINIMO', 'PROVISIONAMENTO', 'VENCIMENTO')) NOT NULL,
  
  -- Detalhes
  current_stock decimal(10,3),
  required_quantity decimal(10,3),
  suggested_purchase decimal(10,3),
  
  -- Prazo
  required_by date,
  
  -- Status
  status text CHECK (status IN ('ATIVO', 'RESOLVIDO', 'IGNORADO')) DEFAULT 'ATIVO',
  resolved_at timestamptz,
  
  created_at timestamptz DEFAULT now()
);

-- ÍNDICES PARA PERFORMANCE
CREATE INDEX IF NOT EXISTS idx_inventory_items_tenant ON inventory_items(tenant_id, active);
CREATE INDEX IF NOT EXISTS idx_inventory_movements_item ON inventory_movements(inventory_item_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_service_composition_service ON service_material_composition(service_id, active);
CREATE INDEX IF NOT EXISTS idx_inventory_provisions_status ON inventory_provisions(status, required_date);
CREATE INDEX IF NOT EXISTS idx_purchase_alerts_status ON purchase_alerts(status, alert_type);

-- POLÍTICAS RLS PARA ISOLAMENTO MULTI-TENANT
ALTER TABLE inventory_items ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_movements ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_material_composition ENABLE ROW LEVEL SECURITY;
ALTER TABLE inventory_provisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE purchase_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Tenant isolation" ON inventory_items USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON inventory_movements USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON service_material_composition USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON inventory_provisions USING (tenant_id = tenant_id());
CREATE POLICY "Tenant isolation" ON purchase_alerts USING (tenant_id = tenant_id());

-- FUNÇÃO PARA BAIXA AUTOMÁTICA POR PROCEDIMENTO
CREATE OR REPLACE FUNCTION baixa_estoque_por_procedimento(
  p_tenant_id uuid,
  p_service_id uuid,
  p_appointment_id uuid,
  p_user_id uuid
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  material_record RECORD;
  current_stock_val decimal(10,3);
BEGIN
  -- Buscar composição de materiais para o serviço
  FOR material_record IN 
    SELECT 
      smc.inventory_item_id,
      smc.quantity_per_service,
      ii.name as item_name,
      ii.current_stock,
      ii.unit
    FROM service_material_composition smc
    JOIN inventory_items ii ON smc.inventory_item_id = ii.id
    WHERE smc.service_id = p_service_id 
    AND smc.tenant_id = p_tenant_id
    AND smc.active = true
  LOOP
    -- Verificar estoque disponível
    current_stock_val := material_record.current_stock;
    
    IF current_stock_val >= material_record.quantity_per_service THEN
      -- Dar baixa no estoque
      UPDATE inventory_items 
      SET 
        current_stock = current_stock - material_record.quantity_per_service,
        updated_at = NOW()
      WHERE id = material_record.inventory_item_id;
      
      -- Registrar movimentação
      INSERT INTO inventory_movements (
        tenant_id, inventory_item_id, movement_type, movement_reason,
        quantity_before, quantity_moved, quantity_after,
        reference_type, reference_id, user_id
      ) VALUES (
        p_tenant_id, material_record.inventory_item_id, 'SAIDA', 'PROCEDIMENTO',
        current_stock_val, material_record.quantity_per_service, 
        current_stock_val - material_record.quantity_per_service,
        'APPOINTMENT', p_appointment_id, p_user_id
      );
      
      -- Verificar se ficou abaixo do mínimo
      IF (current_stock_val - material_record.quantity_per_service) <= (
        SELECT minimum_stock FROM inventory_items WHERE id = material_record.inventory_item_id
      ) THEN
        -- Criar alerta de compra
        INSERT INTO purchase_alerts (
          tenant_id, inventory_item_id, alert_type, 
          current_stock, suggested_purchase
        ) VALUES (
          p_tenant_id, material_record.inventory_item_id, 'ESTOQUE_MINIMO',
          current_stock_val - material_record.quantity_per_service,
          (SELECT maximum_stock - current_stock FROM inventory_items WHERE id = material_record.inventory_item_id)
        ) ON CONFLICT DO NOTHING;
      END IF;
    ELSE
      -- Log estoque insuficiente
      RAISE NOTICE 'Estoque insuficiente para %: disponível %, necessário %', 
        material_record.item_name, current_stock_val, material_record.quantity_per_service;
    END IF;
  END LOOP;
END;
$$;

-- INSERIR ITENS DEMO PARA DEMONSTRAÇÃO
INSERT INTO inventory_items (tenant_id, code, name, category, unit, current_stock, minimum_stock, maximum_stock, average_cost, last_purchase_price, storage_location) VALUES
('00000000-0000-0000-0000-000000000001', 'MAT001', 'Resina Composta A2', 'MATERIAL_ODONTO', 'UN', 15, 5, 50, 45.50, 48.00, 'Consultório 1'),
('00000000-0000-0000-0000-000000000001', 'MED001', 'Anestésico Lidocaína 2%', 'MEDICAMENTO', 'ML', 25, 10, 100, 12.30, 13.50, 'Farmácia'),
('00000000-0000-0000-0000-000000000001', 'CON001', 'Luvas Procedimento', 'CONSUMIVEL', 'CX', 8, 5, 30, 25.00, 27.50, 'Estoque Geral'),
('00000000-0000-0000-0000-000000000001', 'LAB001', 'Gesso Tipo III', 'LABORATORIO', 'KG', 12, 3, 20, 35.00, 38.00, 'Laboratório')
ON CONFLICT (tenant_id, code) DO NOTHING;

-- COMENTÁRIOS TÉCNICOS
COMMENT ON TABLE inventory_items IS 'Sprint 9: Itens de estoque - materiais consumíveis';
COMMENT ON TABLE inventory_movements IS 'Sprint 9: Movimentações de estoque com rastreabilidade';
COMMENT ON TABLE service_material_composition IS 'Sprint 9: Receita técnica - materiais por serviço';
COMMENT ON TABLE inventory_provisions IS 'Sprint 9: Provisionamento por contratos vendidos';
COMMENT ON TABLE purchase_alerts IS 'Sprint 9: Alertas automáticos de compra';

-- ✅ MIGRAÇÃO SPRINT 9 ESTOQUE AVANÇADO CONCLUÍDA
