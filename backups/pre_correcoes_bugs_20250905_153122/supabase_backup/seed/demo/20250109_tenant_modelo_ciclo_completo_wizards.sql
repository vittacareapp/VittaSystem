-- =====================================================
-- TENANT MODELO - CICLO COMPLETO VIA WIZARDS
-- Data: 09/01/2025  
-- Objetivo: Simular execução completa dos Wizards para gerar dados realísticos
-- Conceito: Dados de processo nascem dos wizards, cadastros existem independentemente
-- =====================================================

-- ===== PARTE 1: EXECUÇÃO WIZARD DE AVALIAÇÃO (18 sessões) =====

-- 1.1) WIZARDS DE AVALIAÇÃO EXECUTADOS (simulação de 18 execuções completas)
INSERT INTO wizard_avaliacoes (
  tenant_id, wizard_id, status, current_step, completed_steps,
  patient_selection, complementary_data, anamnesis_type, anamnesis_data,
  evaluation_record, odontogram_findings, treatment_plan, budget_data,
  sale_conversion, contract_generation, procedure_scheduling, created_at
)
SELECT 
  p.tenant_id,
  'WA-' || TO_CHAR(NOW(), 'YYYY-MM-DD') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
  'completed',
  11,
  ARRAY[1,2,3,4,5,6,7,8,9,10,11],
  jsonb_build_object(
    'patient_id', p.id,
    'patient_name', p.first_name || ' ' || p.last_name,
    'patient_type', 'scheduled',
    'selected_at', NOW()
  ),
  jsonb_build_object(
    'emergency_contact', jsonb_build_object(
      'name', 'Contato ' || p.first_name,
      'phone', '(11) 99999-9999',
      'relationship', 'Família'
    ),
    'insurance_info', jsonb_build_object(
      'has_insurance', CASE WHEN RANDOM() > 0.5 THEN true ELSE false END,
      'provider', CASE WHEN RANDOM() > 0.5 THEN 'Unimed' ELSE 'SulAmérica' END
    )
  ),
  jsonb_build_object(
    'anamnesis_type', CASE 
      WHEN p.last_name = 'Odontologia' THEN 'DENTAL_COMPLETE'
      WHEN p.last_name = 'Medicina' THEN 'MEDICAL_GENERAL'
      ELSE 'RADIOLOGY_EXAM'
    END,
    'complexity', 'STANDARD'
  ),
  jsonb_build_object(
    'chief_complaint', CASE 
      WHEN p.last_name = 'Odontologia' THEN 'Dor no dente ' || (RANDOM() * 30 + 1)::INT
      WHEN p.last_name = 'Medicina' THEN 'Consulta preventiva'
      ELSE 'Exame radiológico solicitado'
    END,
    'pain_level', (RANDOM() * 8 + 1)::INT,
    'symptoms', ARRAY[
      CASE WHEN p.last_name = 'Odontologia' THEN 'Dor dental' ELSE 'Assintomático' END,
      CASE WHEN RANDOM() > 0.8 THEN 'Sensibilidade' ELSE NULL END
    ],
    'allergies', CASE WHEN RANDOM() > 0.8 THEN ARRAY['Penicilina'] ELSE ARRAY[]::TEXT[] END,
    'medications', CASE WHEN RANDOM() > 0.7 THEN ARRAY['Paracetamol'] ELSE ARRAY[]::TEXT[] END,
    'medical_conditions', CASE WHEN RANDOM() > 0.6 THEN ARRAY['Hipertensão'] ELSE ARRAY[]::TEXT[] END
  ),
  jsonb_build_object(
    'evaluation_date', CURRENT_DATE,
    'evaluation_type', 'initial',
    'urgency_level', CASE WHEN RANDOM() > 0.8 THEN 'high' WHEN RANDOM() > 0.6 THEN 'medium' ELSE 'low' END,
    'clinical_findings', CASE 
      WHEN p.last_name = 'Odontologia' THEN 'Cárie em dente ' || (RANDOM() * 30 + 1)::INT || ', inflamação gengival leve'
      WHEN p.last_name = 'Medicina' THEN 'Paciente em bom estado geral, sem alterações significativas'
      ELSE 'Necessária avaliação radiológica complementar'
    END,
    'preliminary_diagnosis', CASE 
      WHEN p.last_name = 'Odontologia' THEN 'Cárie dentária, gengivite inicial'
      WHEN p.last_name = 'Medicina' THEN 'Paciente hígido'
      ELSE 'A esclarecer com exames'
    END
  ),
  CASE 
    WHEN p.last_name = 'Odontologia' THEN 
      (SELECT jsonb_agg(
        jsonb_build_object(
          'tooth_number', tooth_num,
          'condition', CASE 
            WHEN RANDOM() > 0.7 THEN 'CARIES'
            WHEN RANDOM() > 0.5 THEN 'RESTORATION'
            WHEN RANDOM() > 0.3 THEN 'HEALTHY'
            ELSE 'MISSING'
          END,
          'surface', CASE WHEN RANDOM() > 0.5 THEN 'OCLUSAL' ELSE 'MESIAL' END,
          'treatment_needed', CASE 
            WHEN RANDOM() > 0.7 THEN 'RESTAURAÇÃO'
            WHEN RANDOM() > 0.4 THEN 'ENDODONTIA'
            ELSE 'PROFILAXIA'
          END,
          'priority', CASE WHEN RANDOM() > 0.7 THEN 'HIGH' ELSE 'MEDIUM' END
        )
      ) FROM (
        SELECT generate_series(11, 18) as tooth_num  
        UNION ALL SELECT generate_series(21, 28) as tooth_num
        UNION ALL SELECT generate_series(31, 38) as tooth_num
        UNION ALL SELECT generate_series(41, 48) as tooth_num
      ) teeth WHERE RANDOM() > 0.6)
    ELSE '[]'::jsonb
  END,
  jsonb_build_object(
    'treatments', jsonb_build_array(
      jsonb_build_object(
        'service_type', CASE 
          WHEN p.last_name = 'Odontologia' THEN 'Restauração'
          WHEN p.last_name = 'Medicina' THEN 'Consulta'
          ELSE 'Radiografia'
        END,
        'estimated_sessions', (RANDOM() * 8 + 2)::INT,
        'estimated_cost', CASE 
          WHEN p.last_name = 'Odontologia' THEN (RANDOM() * 2000 + 500)::DECIMAL(10,2)
          WHEN p.last_name = 'Medicina' THEN (RANDOM() * 800 + 200)::DECIMAL(10,2)
          ELSE (RANDOM() * 1200 + 300)::DECIMAL(10,2)
        END,
        'priority', 'HIGH'
      )
    ),
    'total_estimated_cost', CASE 
      WHEN p.last_name = 'Odontologia' THEN (RANDOM() * 2000 + 500)::DECIMAL(10,2)
      WHEN p.last_name = 'Medicina' THEN (RANDOM() * 800 + 200)::DECIMAL(10,2)
      ELSE (RANDOM() * 1200 + 300)::DECIMAL(10,2)
    END,
    'duration_months', (RANDOM() * 6 + 1)::INT
  ),
  jsonb_build_object(
    'quote_generated', true,
    'quote_number', 'OR-' || TO_CHAR(NOW(), 'YYYY-MM') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
    'total_amount', CASE 
      WHEN p.last_name = 'Odontologia' THEN (RANDOM() * 2000 + 500)::DECIMAL(10,2)
      WHEN p.last_name = 'Medicina' THEN (RANDOM() * 800 + 200)::DECIMAL(10,2)
      ELSE (RANDOM() * 1200 + 300)::DECIMAL(10,2)
    END,
    'payment_method', CASE 
      WHEN RANDOM() > 0.7 THEN 'PARCELADO'
      WHEN RANDOM() > 0.4 THEN 'A_VISTA'
      ELSE 'PIX'
    END,
    'installments', CASE WHEN RANDOM() > 0.7 THEN (RANDOM() * 10 + 2)::INT ELSE 1 END
  ),
  jsonb_build_object(
    'converted_to_sale', CASE WHEN RANDOM() > 0.3 THEN true ELSE false END,
    'conversion_date', CASE WHEN RANDOM() > 0.3 THEN CURRENT_DATE ELSE NULL END,
    'sale_value', CASE 
      WHEN p.last_name = 'Odontologia' THEN (RANDOM() * 2000 + 500)::DECIMAL(10,2)
      WHEN p.last_name = 'Medicina' THEN (RANDOM() * 800 + 200)::DECIMAL(10,2)
      ELSE (RANDOM() * 1200 + 300)::DECIMAL(10,2)
    END
  ),
  jsonb_build_object(
    'contract_generated', CASE WHEN RANDOM() > 0.4 THEN true ELSE false END,
    'contract_number', 'CT-' || TO_CHAR(NOW(), 'YYYY') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
    'contract_type', 'TREATMENT',
    'start_date', CURRENT_DATE - (RANDOM() * 15)::INT
  ),
  jsonb_build_object(
    'scheduled', CASE WHEN RANDOM() > 0.5 THEN true ELSE false END,
    'appointment_date', CURRENT_DATE + (RANDOM() * 30 + 1)::INT,
    'appointment_time', '09:00',
    'procedure_type', CASE 
      WHEN p.last_name = 'Odontologia' THEN 'Restauração'
      WHEN p.last_name = 'Medicina' THEN 'Consulta'
      ELSE 'Exame'
    END
  ),
  NOW() - (RANDOM() * 30)::INT * INTERVAL '1 day'
FROM patients p
CROSS JOIN LATERAL (
  SELECT id, specialty_type 
  FROM profiles pr 
  WHERE pr.tenant_id = p.tenant_id 
    AND pr.role = 'dentist'
    AND CASE 
      WHEN p.last_name = 'Odontologia' THEN pr.specialty_type = 'odontologia'
      WHEN p.last_name = 'Medicina' THEN pr.specialty_type = 'medicina'  
      WHEN p.last_name = 'Radiologia' THEN pr.specialty_type = 'radiologia'
      ELSE FALSE
    END
  ORDER BY RANDOM()
  LIMIT 1
) prof
WHERE p.tenant_id = '11111111-1111-1111-1111-111111111111'
AND p.status = 'active';

-- 1.2) FICHAS DE AVALIAÇÃO (resultado dos wizards de avaliação)
INSERT INTO fichas_avaliacao (
  tenant_id, patient_id, dentist_id, wizard_id, evaluation_date,
  evaluation_type, chief_complaint, medical_history, allergies, medications,
  clinical_findings, diagnosis, treatment_plan, urgency_level,
  follow_up_needed, notes, status, created_at
)
SELECT 
  wa.tenant_id,
  (wa.patient_selection->>'patient_id')::UUID,
  prof.id,
  wa.id,
  (wa.evaluation_record->>'evaluation_date')::DATE,
  (wa.evaluation_record->>'evaluation_type')::TEXT,
  wa.anamnesis_data->>'chief_complaint',
  'Histórico coletado via wizard de avaliação',
  array_to_string(ARRAY(SELECT jsonb_array_elements_text(wa.anamnesis_data->'allergies')), ', '),
  array_to_string(ARRAY(SELECT jsonb_array_elements_text(wa.anamnesis_data->'medications')), ', '),
  wa.evaluation_record->>'clinical_findings',
  wa.evaluation_record->>'preliminary_diagnosis',
  'Plano elaborado via wizard: ' || (wa.treatment_plan->'treatments'->0->>'service_type'),
  (wa.evaluation_record->>'urgency_level')::TEXT,
  CASE WHEN RANDOM() > 0.6 THEN true ELSE false END,
  'Ficha gerada automaticamente pelo wizard de avaliação',
  'active',
  wa.created_at
FROM wizard_avaliacoes wa
CROSS JOIN LATERAL (
  SELECT id, specialty_type 
  FROM profiles pr 
  WHERE pr.tenant_id = wa.tenant_id 
    AND pr.role = 'dentist'
  ORDER BY RANDOM()
  LIMIT 1
) prof
WHERE wa.tenant_id = '11111111-1111-1111-1111-111111111111'
AND wa.status = 'completed';

-- ===== PARTE 2: EXECUÇÃO WIZARD DE ATENDIMENTO (para wizards aprovados) =====

-- 2.1) WIZARDS DE ATENDIMENTO (executados para wizards de avaliação que foram convertidos)
INSERT INTO wizard_atendimentos (
  tenant_id, wizard_id, status, current_step, completed_steps,
  patient_id, dentist_id, patient_history, selected_procedure,
  attendance_record, new_treatment, financial_verification, post_attendance,
  created_at
)
SELECT 
  wa.tenant_id,
  'WAT-' || TO_CHAR(NOW(), 'YYYY-MM-DD') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
  'completed',
  6,
  ARRAY[1,2,3,4,5,6],
  (wa.patient_selection->>'patient_id')::UUID,
  prof.id,
  jsonb_build_object(
    'previous_evaluations', 1,
    'last_visit', wa.created_at,
    'treatment_history', 'Wizard de avaliação executado',
    'allergies', wa.anamnesis_data->'allergies',
    'medications', wa.anamnesis_data->'medications'
  ),
  jsonb_build_object(
    'procedure_name', wa.treatment_plan->'treatments'->0->>'service_type',
    'estimated_duration', (RANDOM() * 90 + 30)::INT,
    'materials_needed', jsonb_build_array('Resina composta', 'Anestesia local'),
    'selected_at', NOW()
  ),
  jsonb_build_object(
    'procedure_executed', true,
    'start_time', '09:00',
    'end_time', '10:30',
    'duration_minutes', (RANDOM() * 90 + 30)::INT,
    'materials_used', jsonb_build_array(
      jsonb_build_object('item', 'Anestesia lidocaína 2%', 'quantity', 1),
      jsonb_build_object('item', 'Resina composta', 'quantity', 1),
      jsonb_build_object('item', 'Condicionador ácido', 'quantity', 1)
    ),
    'procedure_notes', 'Procedimento executado conforme planejamento. Paciente colaborativo.',
    'professional_assessment', 'Resultado satisfatório. Paciente orientado sobre cuidados.',
    'complications', CASE WHEN RANDOM() > 0.9 THEN 'Sangramento leve' ELSE 'Nenhuma' END
  ),
  CASE WHEN RANDOM() > 0.7 THEN
    jsonb_build_object(
      'additional_treatment_needed', true,
      'new_procedures', jsonb_build_array(
        jsonb_build_object(
          'procedure', 'Profilaxia',
          'priority', 'MEDIUM',
          'estimated_cost', 150.00
        )
      )
    )
  ELSE
    jsonb_build_object('additional_treatment_needed', false)
  END,
  jsonb_build_object(
    'payment_verified', true,
    'payment_status', CASE WHEN RANDOM() > 0.8 THEN 'PAID' ELSE 'PENDING' END,
    'payment_method', CASE 
      WHEN RANDOM() > 0.6 THEN 'CARD'
      WHEN RANDOM() > 0.3 THEN 'CASH'
      ELSE 'PIX'
    END,
    'amount_charged', (wa.budget_data->>'total_amount')::DECIMAL(10,2)
  ),
  jsonb_build_object(
    'prescription_given', CASE WHEN RANDOM() > 0.5 THEN true ELSE false END,
    'medications_prescribed', CASE WHEN RANDOM() > 0.5 THEN 
      jsonb_build_array(
        jsonb_build_object(
          'medication', 'Paracetamol 750mg',
          'dosage', '1 comprimido',
          'frequency', '8/8h',
          'duration_days', 3
        )
      )
    ELSE '[]'::jsonb END,
    'next_appointment', CASE WHEN RANDOM() > 0.6 THEN 
      jsonb_build_object(
        'scheduled', true,
        'date', CURRENT_DATE + INTERVAL '7 days',
        'procedure', 'Retorno'
      )
    ELSE 
      jsonb_build_object('scheduled', false)
    END,
    'patient_instructions', 'Orientações pós-procedimento fornecidas. Retornar em caso de dor intensa.'
  ),
  wa.created_at + INTERVAL '3 days'
FROM wizard_avaliacoes wa
CROSS JOIN LATERAL (
  SELECT id 
  FROM profiles pr 
  WHERE pr.tenant_id = wa.tenant_id 
    AND pr.role = 'dentist'
  ORDER BY RANDOM()
  LIMIT 1
) prof
WHERE wa.tenant_id = '11111111-1111-1111-1111-111111111111'
AND wa.status = 'completed'
AND (wa.sale_conversion->>'converted_to_sale')::BOOLEAN = true
AND RANDOM() > 0.3;  -- 70% dos aprovados viram atendimentos

-- ===== PARTE 3: DADOS FINANCEIROS RESULTANTES DOS PROCESSOS =====

-- 3.1) FORNECEDORES (baseados nas necessidades identificadas nos atendimentos)
INSERT INTO suppliers (
  tenant_id, name, cnpj, contact_person, email, phone, address,
  supplier_type, payment_terms, active, created_at
)
VALUES
('11111111-1111-1111-1111-111111111111', 'Fornecedor 1A Odontologia', '11111111000111', 'Fornecedor 1A Materiais', 'vendas@fornecedor1a.tenantdemo.local', '(11) 1111-1111', '{"street": "Rua Materiais, 111", "city": "São Paulo", "state": "SP", "zip": "01111-111"}', 'MATERIALS', '30 dias', true, NOW() - INTERVAL '60 days'),
('11111111-1111-1111-1111-111111111111', 'Fornecedor 2A Odontologia', '22222222000222', 'Fornecedor 2A Equipamentos', 'vendas@fornecedor2a.tenantdemo.local', '(11) 2222-2222', '{"street": "Av Equipamentos, 222", "city": "São Paulo", "state": "SP", "zip": "02222-222"}', 'EQUIPMENT', '45 dias', true, NOW() - INTERVAL '45 days'),
('11111111-1111-1111-1111-111111111111', 'Fornecedor 1A Farmácia', '33333333000333', 'Fornecedor 1A Medicamentos', 'vendas@fornecedor1a.farmacia.tenantdemo.local', '(11) 3333-3333', '{"street": "Rua Farmácia, 333", "city": "São Paulo", "state": "SP", "zip": "03333-333"}', 'MEDICATION', '21 dias', true, NOW() - INTERVAL '30 days'),
('11111111-1111-1111-1111-111111111111', 'Fornecedor 1A Laboratório', '44444444000444', 'Fornecedor 1A Próteses', 'vendas@fornecedor1a.lab.tenantdemo.local', '(11) 4444-4444', '{"street": "Rua Laboratório, 444", "city": "São Paulo", "state": "SP", "zip": "04444-444"}', 'LABORATORY', '15 dias', true, NOW() - INTERVAL '25 days'),
('11111111-1111-1111-1111-111111111111', 'Fornecedor 1A Utilities', '55555555000555', 'Fornecedor 1A Serviços', 'vendas@fornecedor1a.utilities.tenantdemo.local', '(11) 5555-5555', '{"street": "Av Serviços, 555", "city": "São Paulo", "state": "SP", "zip": "05555-555"}', 'SERVICES', '10 dias', true, NOW() - INTERVAL '20 days');

-- 3.2) PEDIDOS DE COMPRA (baseados no consumo de materiais dos atendimentos)
INSERT INTO purchase_orders (
  tenant_id, supplier_id, order_number, description, total_amount,
  order_date, expected_delivery, status, created_by, approved_by, approved_at,
  notes, created_at
)
SELECT 
  '11111111-1111-1111-1111-111111111111',
  s.id as supplier_id,
  'PO-' || TO_CHAR(NOW(), 'YYYY-MM') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 3, '0'),
  'Reposição materiais - ' || s.name,
  (RANDOM() * 2000 + 500)::DECIMAL(10,2),
  CURRENT_DATE - (RANDOM() * 45)::INT,
  CURRENT_DATE - (RANDOM() * 30)::INT,
  CASE WHEN RANDOM() > 0.2 THEN 'DELIVERED' ELSE 'APPROVED' END,
  (SELECT id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'admin' LIMIT 1),
  (SELECT id FROM profiles WHERE tenant_id = '11111111-1111-1111-1111-111111111111' AND role = 'admin' LIMIT 1),
  NOW() - (RANDOM() * 40)::INT * INTERVAL '1 day',
  'Pedido gerado pela necessidade identificada nos atendimentos via wizard',
  NOW() - (RANDOM() * 45)::INT * INTERVAL '1 day'
FROM suppliers s
WHERE s.tenant_id = '11111111-1111-1111-1111-111111111111'
AND RANDOM() > 0.4;  -- 60% dos fornecedores têm pedidos

-- 3.3) CONTAS A PAGAR (geradas dos pedidos de compra)
INSERT INTO accounts_payable (
  tenant_id, supplier_id, purchase_order_id, description, original_amount,
  current_amount, due_date, payment_method, status, cost_center_id,
  notes, created_at
)
SELECT 
  po.tenant_id,
  po.supplier_id,
  po.id as purchase_order_id,
  'Fatura ' || s.name || ' - PO ' || po.order_number,
  po.total_amount,
  CASE WHEN RANDOM() > 0.7 THEN 0.00 ELSE po.total_amount END,
  po.order_date + INTERVAL '30 days',
  'TRANSFER',
  CASE WHEN RANDOM() > 0.7 THEN 'PAID' ELSE 'PENDING' END,
  (SELECT id FROM cost_centers WHERE tenant_id = po.tenant_id ORDER BY RANDOM() LIMIT 1),
  'Conta gerada automaticamente do pedido ' || po.order_number,
  po.created_at + INTERVAL '1 day'
FROM purchase_orders po
JOIN suppliers s ON po.supplier_id = s.id
WHERE po.tenant_id = '11111111-1111-1111-1111-111111111111';

-- 3.4) ORÇAMENTOS (baseados nos wizards de avaliação)
INSERT INTO quotes (
  tenant_id, patient_id, treatment_plan_id, professional_id, quote_number,
  title, description, subtotal, discount_percent, discount_amount, total_amount,
  payment_method, installments_count, installment_value, issue_date, validity_date,
  status, terms_conditions, internal_notes, created_at
)
SELECT 
  wa.tenant_id,
  (wa.patient_selection->>'patient_id')::UUID,
  NULL, -- treatment_plan_id será preenchido se existir
  prof.id,
  wa.budget_data->>'quote_number',
  'Orçamento ' || (wa.patient_selection->>'patient_name'),
  'Orçamento gerado via wizard de avaliação',
  (wa.budget_data->>'total_amount')::DECIMAL(10,2),
  CASE WHEN RANDOM() > 0.7 THEN 5.0 ELSE 0.0 END,
  CASE WHEN RANDOM() > 0.7 THEN (wa.budget_data->>'total_amount')::DECIMAL(10,2) * 0.05 ELSE 0.0 END,
  (wa.budget_data->>'total_amount')::DECIMAL(10,2),
  wa.budget_data->>'payment_method',
  (wa.budget_data->>'installments')::INT,
  (wa.budget_data->>'total_amount')::DECIMAL(10,2) / (wa.budget_data->>'installments')::INT,
  wa.created_at::DATE,
  (wa.created_at + INTERVAL '30 days')::DATE,
  CASE WHEN (wa.sale_conversion->>'converted_to_sale')::BOOLEAN THEN 'APROVADO' ELSE 'ENVIADO' END,
  'Condições conforme definido no wizard de avaliação',
  'Orçamento gerado automaticamente pelo wizard',
  wa.created_at + INTERVAL '1 hour'
FROM wizard_avaliacoes wa
CROSS JOIN LATERAL (
  SELECT id 
  FROM profiles pr 
  WHERE pr.tenant_id = wa.tenant_id 
    AND pr.role = 'dentist'
  ORDER BY RANDOM()
  LIMIT 1
) prof
WHERE wa.tenant_id = '11111111-1111-1111-1111-111111111111'
AND wa.status = 'completed'
AND (wa.budget_data->>'quote_generated')::BOOLEAN = true;

-- 3.5) CONTRATOS (baseados nos wizards que foram convertidos)
INSERT INTO contracts (
  tenant_id, quote_id, patient_id, professional_id, contract_number,
  title, description, total_amount, installments_count, monthly_amount,
  start_date, end_date, status, payment_day, contract_type,
  terms_conditions, created_at, created_by
)
SELECT 
  wa.tenant_id,
  q.id as quote_id,
  (wa.patient_selection->>'patient_id')::UUID,
  prof.id,
  wa.contract_generation->>'contract_number',
  'Contrato ' || (wa.patient_selection->>'patient_name'),
  'Contrato gerado via wizard de avaliação/atendimento',
  (wa.budget_data->>'total_amount')::DECIMAL(10,2),
  (wa.budget_data->>'installments')::INT,
  (wa.budget_data->>'total_amount')::DECIMAL(10,2) / (wa.budget_data->>'installments')::INT,
  (wa.contract_generation->>'start_date')::DATE,
  (wa.contract_generation->>'start_date')::DATE + (wa.budget_data->>'installments')::INT * INTERVAL '1 month',
  'ATIVO',
  (RANDOM() * 28 + 1)::INT,
  (wa.contract_generation->>'contract_type')::TEXT,
  'Contrato gerado via wizard. Termos conforme orçamento aprovado.',
  wa.created_at + INTERVAL '2 days',
  prof.id
FROM wizard_avaliacoes wa
JOIN quotes q ON wa.tenant_id = q.tenant_id 
  AND (wa.patient_selection->>'patient_id')::UUID = q.patient_id
  AND wa.budget_data->>'quote_number' = q.quote_number
CROSS JOIN LATERAL (
  SELECT id 
  FROM profiles pr 
  WHERE pr.tenant_id = wa.tenant_id 
    AND pr.role = 'dentist'
  ORDER BY RANDOM()
  LIMIT 1
) prof
WHERE wa.tenant_id = '11111111-1111-1111-1111-111111111111'
AND wa.status = 'completed'
AND (wa.contract_generation->>'contract_generated')::BOOLEAN = true
AND q.status = 'APROVADO';

-- 3.6) CONTAS A RECEBER (geradas dos contratos)
INSERT INTO accounts_receivable (
  tenant_id, contract_id, patient_id, description, original_amount,
  current_amount, due_date, payment_method, status, installment_number,
  total_installments, notes, created_at
)
SELECT 
  c.tenant_id,
  c.id as contract_id,
  c.patient_id,
  'Parcela ' || installments.num || '/' || c.installments_count || ' - ' || c.title,
  c.monthly_amount,
  c.monthly_amount,
  c.start_date + (installments.num - 1) * INTERVAL '1 month',
  'BOLETO',
  CASE 
    WHEN c.start_date + (installments.num - 1) * INTERVAL '1 month' < CURRENT_DATE - INTERVAL '5 days' 
    THEN CASE WHEN RANDOM() > 0.1 THEN 'PAID' ELSE 'OVERDUE' END
    WHEN c.start_date + (installments.num - 1) * INTERVAL '1 month' <= CURRENT_DATE
    THEN CASE WHEN RANDOM() > 0.2 THEN 'PAID' ELSE 'PENDING' END
    ELSE 'PENDING'
  END,
  installments.num,
  c.installments_count,
  'Conta gerada automaticamente do contrato ' || c.contract_number,
  c.created_at
FROM contracts c
CROSS JOIN generate_series(1, 12) installments(num)  -- Max 12 parcelas
WHERE c.tenant_id = '11111111-1111-1111-1111-111111111111'
AND installments.num <= c.installments_count;

-- ===== PARTE 4: LANÇAMENTOS CONTÁBEIS E SALDOS BANCÁRIOS =====

-- 4.1) LANÇAMENTOS DE RECEITAS (das contas recebidas)
INSERT INTO accounting_entries (
  tenant_id, entry_number, description, entry_date, total_amount,
  entry_type, cost_center_id, created_by, created_at
)
SELECT 
  ar.tenant_id,
  'LC-' || TO_CHAR(NOW(), 'YYYY-MM') || '-' || LPAD(ROW_NUMBER() OVER()::TEXT, 4, '0'),
  'Recebimento - ' || ar.description,
  ar.due_date,
  ar.original_amount,
  'CREDIT',
  (SELECT id FROM cost_centers WHERE tenant_id = ar.tenant_id AND code = '002' LIMIT 1),
  (SELECT id FROM profiles WHERE tenant_id = ar.tenant_id AND role = 'admin' LIMIT 1),
  ar.created_at + INTERVAL '1 day'
FROM accounts_receivable ar
WHERE ar.tenant_id = '11111111-1111-1111-1111-111111111111'
AND ar.status = 'PAID'
ORDER BY ar.due_date
LIMIT 50;

-- 4.2) LANÇAMENTOS DE DESPESAS (das contas pagas)
INSERT INTO accounting_entries (
  tenant_id, entry_number, description, entry_date, total_amount,
  entry_type, cost_center_id, created_by, created_at
)
SELECT 
  ap.tenant_id,
  'LC-' || TO_CHAR(NOW(), 'YYYY-MM') || '-' || LPAD((ROW_NUMBER() OVER() + 100)::TEXT, 4, '0'),
  'Pagamento - ' || ap.description,
  ap.due_date,
  ap.original_amount,
  'DEBIT',
  ap.cost_center_id,
  (SELECT id FROM profiles WHERE tenant_id = ap.tenant_id AND role = 'admin' LIMIT 1),
  ap.created_at + INTERVAL '1 day'
FROM accounts_payable ap
WHERE ap.tenant_id = '11111111-1111-1111-1111-111111111111'
AND ap.status = 'PAID'
ORDER BY ap.due_date
LIMIT 30;

-- 4.3) ATUALIZAÇÃO SALDOS BANCÁRIOS (baseado nas movimentações)
UPDATE bank_accounts 
SET current_balance = initial_balance + 
  -- Somar recebimentos
  COALESCE((
    SELECT SUM(ar.original_amount) 
    FROM accounts_receivable ar 
    WHERE ar.tenant_id = bank_accounts.tenant_id 
    AND ar.status = 'PAID'
  ), 0) -
  -- Subtrair pagamentos
  COALESCE((
    SELECT SUM(ap.original_amount) 
    FROM accounts_payable ap 
    WHERE ap.tenant_id = bank_accounts.tenant_id 
    AND ap.status = 'PAID'
  ), 0),
  updated_at = NOW()
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

-- ===== VALIDAÇÃO DOS RESULTADOS =====

SELECT '🎯 === RESUMO CICLO COMPLETO VIA WIZARDS ===' as resultado;

SELECT '✅ WIZARD DE AVALIAÇÃO - EXECUÇÕES:' as categoria;
SELECT 
  'Wizards Avaliação' as tipo,
  COUNT(*) as quantidade,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) as completos
FROM wizard_avaliacoes 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Fichas de Avaliação' as tipo,
  COUNT(*) as quantidade,
  COUNT(CASE WHEN status = 'active' THEN 1 END) as ativas
FROM fichas_avaliacao 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

SELECT '✅ WIZARD DE ATENDIMENTO - EXECUÇÕES:' as categoria;
SELECT 
  'Wizards Atendimento' as tipo,
  COUNT(*) as quantidade,
  COUNT(CASE WHEN status = 'completed' THEN 1 END) as completos
FROM wizard_atendimentos 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

SELECT '💰 DADOS FINANCEIROS RESULTANTES:' as categoria;
SELECT 
  'Quotes' as tipo,
  COUNT(*) as quantidade,
  ROUND(SUM(total_amount), 2) as valor_total
FROM quotes 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Contracts' as tipo,
  COUNT(*) as quantidade,
  ROUND(SUM(total_amount), 2) as valor_total
FROM contracts 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Accounts Receivable' as tipo,
  COUNT(*) as quantidade,
  ROUND(SUM(original_amount), 2) as valor_total
FROM accounts_receivable 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Accounts Payable' as tipo,
  COUNT(*) as quantidade,
  ROUND(SUM(original_amount), 2) as valor_total
FROM accounts_payable 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111';

SELECT '📊 KPIs DASHBOARD FINAIS:' as categoria;
SELECT 
  'Total a Receber' as kpi,
  ROUND(SUM(CASE WHEN status != 'PAID' THEN current_amount ELSE 0 END), 2) as valor
FROM accounts_receivable 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Total a Pagar' as kpi,
  ROUND(SUM(CASE WHEN status != 'PAID' THEN current_amount ELSE 0 END), 2) as valor
FROM accounts_payable 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
UNION ALL
SELECT 
  'Saldo Bancário Total' as kpi,
  ROUND(SUM(current_balance), 2) as valor
FROM bank_accounts 
WHERE tenant_id = '11111111-1111-1111-1111-111111111111'
AND active = true;

SELECT '🏁 CICLO COMPLETO VIA WIZARDS CONCLUÍDO!' as status;
