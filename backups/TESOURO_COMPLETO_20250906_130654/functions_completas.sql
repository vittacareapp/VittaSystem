          proname           |                                                             prosrc                                                              
----------------------------+---------------------------------------------------------------------------------------------------------------------------------
 calculate_age              |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   RETURN EXTRACT(year FROM age(birth_date));                                                                                   +
                            | END;                                                                                                                           +
                            | 
 calculate_next_due_dates   |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   -- Atualizar próximos vencimentos das obrigações fiscais                                                                     +
                            |   UPDATE fiscal_obligations                                                                                                    +
                            |   SET next_due_date = CASE                                                                                                     +
                            |     WHEN frequency = 'monthly' THEN                                                                                            +
                            |       DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'                                +
                            |     WHEN frequency = 'annual' AND due_month IS NOT NULL THEN                                                                   +
                            |       DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' +                                                                   +
                            |       (due_month - 1) * INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'                                                  +
                            |     ELSE CURRENT_DATE + INTERVAL '30 days'                                                                                     +
                            |   END                                                                                                                          +
                            |   WHERE active = true;                                                                                                         +
                            | END;                                                                                                                           +
                            | 
 cleanup_expired_cache      |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   DELETE FROM intelligent_cache                                                                                                +
                            |   WHERE expires_at < NOW();                                                                                                    +
                            |                                                                                                                                +
                            |   -- Log da limpeza                                                                                                            +
                            |   INSERT INTO performance_metrics (tenant_id, metric_type, metric_name, measured_value, metric_unit, context_data)             +
                            |   SELECT                                                                                                                       +
                            |     tenant_id,                                                                                                                 +
                            |     'cache_cleanup',                                                                                                           +
                            |     'expired_entries_removed',                                                                                                 +
                            |     OLD.count,                                                                                                                 +
                            |     'count',                                                                                                                   +
                            |     json_build_object('cleanup_timestamp', NOW())                                                                              +
                            |   FROM (SELECT COUNT(*) as count, tenant_id FROM intelligent_cache GROUP BY tenant_id) OLD;                                    +
                            | END;                                                                                                                           +
                            | 
 generate_sequence_number   |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   next_number integer;                                                                                                         +
                            |   formatted_number text;                                                                                                       +
                            | BEGIN                                                                                                                          +
                            |   -- Buscar próximo número na sequência                                                                                        +
                            |   EXECUTE format(                                                                                                              +
                            |     'SELECT COALESCE(MAX(CAST(REGEXP_REPLACE(%I, ''^[^0-9]*'', '''', ''g'') AS INTEGER)), 0) + 1 FROM %I WHERE tenant_id = $1',+
                            |     CASE table_name                                                                                                            +
                            |       WHEN 'quotes' THEN 'quote_number'                                                                                        +
                            |       WHEN 'treatment_plans' THEN 'plan_number'                                                                                +
                            |       WHEN 'contracts' THEN 'contract_number'                                                                                  +
                            |       WHEN 'purchase_orders' THEN 'order_number'                                                                               +
                            |       ELSE 'document_number'                                                                                                   +
                            |     END,                                                                                                                       +
                            |     table_name                                                                                                                 +
                            |   ) INTO next_number USING tenant_id;                                                                                          +
                            |                                                                                                                                +
                            |   -- Formatar número com padding                                                                                               +
                            |   formatted_number := prefix || LPAD(next_number::text, 6, '0');                                                               +
                            |                                                                                                                                +
                            |   RETURN formatted_number;                                                                                                     +
                            | END;                                                                                                                           +
                            | 
 get_asaas_config           |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   config payment_gateway_configurations;                                                                                       +
                            | BEGIN                                                                                                                          +
                            |   SELECT * INTO config                                                                                                         +
                            |   FROM payment_gateway_configurations                                                                                          +
                            |   WHERE tenant_id = p_tenant_id                                                                                                +
                            |     AND provider = 'asaas'                                                                                                     +
                            |     AND active = true;                                                                                                         +
                            |                                                                                                                                +
                            |   IF NOT FOUND THEN                                                                                                            +
                            |     RAISE EXCEPTION 'ASAAS configuration not found for tenant %', p_tenant_id;                                                 +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   RETURN config;                                                                                                               +
                            | END;                                                                                                                           +
                            | 
 get_user_profile           |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |     result json;                                                                                                               +
                            | BEGIN                                                                                                                          +
                            |     SELECT json_build_object(                                                                                                  +
                            |         'id', p.id,                                                                                                            +
                            |         'tenant_id', p.tenant_id,                                                                                              +
                            |         'first_name', p.first_name,                                                                                            +
                            |         'last_name', p.last_name,                                                                                              +
                            |         'email', p.email,                                                                                                      +
                            |         'role', p.role,                                                                                                        +
                            |         'professional_type', p.professional_type,                                                                              +
                            |         'module_permissions', p.module_permissions,                                                                            +
                            |         'status', p.status,                                                                                                    +
                            |         'tenant', json_build_object(                                                                                           +
                            |             'id', t.id,                                                                                                        +
                            |             'name', t.name,                                                                                                    +
                            |             'cnpj', t.cnpj,                                                                                                    +
                            |             'plan', t.plan,                                                                                                    +
                            |             'onboarding_completed', t.onboarding_completed                                                                     +
                            |         )                                                                                                                      +
                            |     ) INTO result                                                                                                              +
                            |     FROM profiles p                                                                                                            +
                            |     LEFT JOIN tenants t ON p.tenant_id = t.id                                                                                  +
                            |     WHERE p.id = user_id_param;                                                                                                +
                            |                                                                                                                                +
                            |     RETURN result;                                                                                                             +
                            | END;                                                                                                                           +
                            | 
 invalidate_cache_by_table  |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   UPDATE intelligent_cache                                                                                                     +
                            |   SET expires_at = NOW() - INTERVAL '1 second'                                                                                 +
                            |   WHERE table_name = ANY(dependencies);                                                                                        +
                            | END;                                                                                                                           +
                            | 
 log_audit_trigger          |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   INSERT INTO audit_logs (                                                                                                     +
                            |     tenant_id,                                                                                                                 +
                            |     action,                                                                                                                    +
                            |     table_name,                                                                                                                +
                            |     record_id,                                                                                                                 +
                            |     old_values,                                                                                                                +
                            |     new_values,                                                                                                                +
                            |     created_at                                                                                                                 +
                            |   ) VALUES (                                                                                                                   +
                            |     COALESCE(NEW.tenant_id, OLD.tenant_id),                                                                                    +
                            |     TG_OP,                                                                                                                     +
                            |     TG_TABLE_NAME,                                                                                                             +
                            |     COALESCE(NEW.id, OLD.id),                                                                                                  +
                            |     CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,                                                               +
                            |     CASE WHEN TG_OP = 'INSERT' THEN to_jsonb(NEW)                                                                              +
                            |          WHEN TG_OP = 'UPDATE' THEN to_jsonb(NEW)                                                                              +
                            |          ELSE NULL END,                                                                                                        +
                            |     now()                                                                                                                      +
                            |   );                                                                                                                           +
                            |                                                                                                                                +
                            |   RETURN COALESCE(NEW, OLD);                                                                                                   +
                            | END;                                                                                                                           +
                            | 
 notify_quote_status_change |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   -- Notificar quando orçamento muda de status                                                                                 +
                            |   IF OLD.quote_status IS DISTINCT FROM NEW.quote_status THEN                                                                   +
                            |                                                                                                                                +
                            |     -- Notificar secretária responsável                                                                                        +
                            |     IF NEW.assigned_secretary_id IS NOT NULL THEN                                                                              +
                            |       INSERT INTO internal_notifications (                                                                                     +
                            |         tenant_id, user_id, type, title, message,                                                                              +
                            |         related_entity_type, related_entity_id, action_url, priority                                                           +
                            |       ) VALUES (                                                                                                               +
                            |         NEW.tenant_id,                                                                                                         +
                            |         NEW.assigned_secretary_id,                                                                                             +
                            |         'quote_updated',                                                                                                       +
                            |         'Orçamento atualizado',                                                                                                +
                            |         'Orçamento #' || NEW.plan_number || ' mudou para: ' ||                                                                 +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'APROVADO ✅'                                                                                    +
                            |           WHEN 'rejected' THEN 'REJEITADO ❌'                                                                                   +
                            |           WHEN 'negotiating' THEN 'EM NEGOCIAÇÃO 💬'                                                                            +
                            |           WHEN 'sent' THEN 'APRESENTADO 📤'                                                                                     +
                            |           ELSE NEW.quote_status                                                                                                +
                            |         END,                                                                                                                   +
                            |         'treatment_plan',                                                                                                      +
                            |         NEW.id,                                                                                                                +
                            |         '/sales/kanban?quote=' || NEW.id,                                                                                      +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'high'                                                                                          +
                            |           WHEN 'rejected' THEN 'normal'                                                                                        +
                            |           ELSE 'normal'                                                                                                        +
                            |         END                                                                                                                    +
                            |       );                                                                                                                       +
                            |     END IF;                                                                                                                    +
                            |                                                                                                                                +
                            |     -- Notificar dentista se orçamento foi aprovado/rejeitado                                                                  +
                            |     IF NEW.quote_status IN ('approved', 'rejected') THEN                                                                       +
                            |       INSERT INTO internal_notifications (                                                                                     +
                            |         tenant_id, user_id, type, title, message,                                                                              +
                            |         related_entity_type, related_entity_id, action_url, priority                                                           +
                            |       ) VALUES (                                                                                                               +
                            |         NEW.tenant_id,                                                                                                         +
                            |         NEW.dentist_id,                                                                                                        +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'quote_approved'                                                                                +
                            |           ELSE 'quote_updated'                                                                                                 +
                            |         END,                                                                                                                   +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'Orçamento Aprovado! 🎉'                                                                         +
                            |           ELSE 'Orçamento Rejeitado'                                                                                           +
                            |         END,                                                                                                                   +
                            |         'Orçamento #' || NEW.plan_number || ' do paciente foi ' ||                                                             +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'aprovado pelo cliente'                                                                         +
                            |           ELSE 'rejeitado pelo cliente'                                                                                        +
                            |         END,                                                                                                                   +
                            |         'treatment_plan',                                                                                                      +
                            |         NEW.id,                                                                                                                +
                            |         '/clinical/patients/' || NEW.patient_id,                                                                               +
                            |         CASE NEW.quote_status                                                                                                  +
                            |           WHEN 'approved' THEN 'high'                                                                                          +
                            |           ELSE 'normal'                                                                                                        +
                            |         END                                                                                                                    +
                            |       );                                                                                                                       +
                            |     END IF;                                                                                                                    +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   RETURN NEW;                                                                                                                  +
                            | END;                                                                                                                           +
                            | 
 select_emission_engine     |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   config_record nfse_configurations%ROWTYPE;                                                                                   +
                            |   mei_config_record mei_federal_configuration%ROWTYPE;                                                                         +
                            |   monthly_total decimal;                                                                                                       +
                            | BEGIN                                                                                                                          +
                            |   -- Buscar configuração do tenant                                                                                             +
                            |   SELECT * INTO config_record                                                                                                  +
                            |   FROM nfse_configurations                                                                                                     +
                            |   WHERE tenant_id = p_tenant_id AND active = true;                                                                             +
                            |                                                                                                                                +
                            |   IF NOT FOUND THEN                                                                                                            +
                            |     RETURN 'ABRASF_MUNICIPAL'; -- Default                                                                                      +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Se não tem auto-seleção, usar configuração manual                                                                         +
                            |   IF NOT config_record.auto_select_engine THEN                                                                                 +
                            |     IF config_record.use_mei_federal THEN                                                                                      +
                            |       RETURN 'MEI_FEDERAL';                                                                                                    +
                            |     ELSE                                                                                                                       +
                            |       RETURN 'ABRASF_MUNICIPAL';                                                                                               +
                            |     END IF;                                                                                                                    +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Buscar configuração MEI                                                                                                   +
                            |   SELECT * INTO mei_config_record                                                                                              +
                            |   FROM mei_federal_configuration                                                                                               +
                            |   WHERE active = true                                                                                                          +
                            |   LIMIT 1;                                                                                                                     +
                            |                                                                                                                                +
                            |   -- Verificar se pode usar MEI Federal                                                                                        +
                            |   IF mei_config_record.id IS NOT NULL AND config_record.use_mei_federal THEN                                                   +
                            |     -- Calcular total mensal do tenant                                                                                         +
                            |     SELECT COALESCE(SUM(valor_servico), 0) INTO monthly_total                                                                  +
                            |     FROM nfse_emissions                                                                                                        +
                            |     WHERE tenant_id = p_tenant_id                                                                                              +
                            |       AND data_emissao >= date_trunc('month', CURRENT_DATE)                                                                    +
                            |       AND status = 'emitted';                                                                                                  +
                            |                                                                                                                                +
                            |     -- Se não ultrapassar limite MEI, usar MEI Federal                                                                         +
                            |     IF (monthly_total + p_valor_servico) <= mei_config_record.max_monthly_revenue THEN                                         +
                            |       RETURN 'MEI_FEDERAL';                                                                                                    +
                            |     END IF;                                                                                                                    +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Usar ABRASF Municipal como fallback                                                                                       +
                            |   RETURN 'ABRASF_MUNICIPAL';                                                                                                   +
                            | END;                                                                                                                           +
                            | 
 set_updated_at             |                                                                                                                                +
                            | begin                                                                                                                          +
                            |   new.updated_at = now();                                                                                                      +
                            |   return new;                                                                                                                  +
                            | end;                                                                                                                           +
                            | 
 tenant_id                  |                                                                                                                                +
                            |   SELECT COALESCE(                                                                                                             +
                            |     (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,                                                                      +
                            |     (auth.jwt() ->> 'tenant_id')::uuid,                                                                                        +
                            |     '00000000-0000-0000-0000-000000000001'::uuid                                                                               +
                            |   )                                                                                                                            +
                            | 
 update_account_balance     |                                                                                                                                +
                            | BEGIN                                                                                                                          +
                            |   INSERT INTO account_balances (                                                                                               +
                            |     tenant_id, account_id, cost_center_id, balance_date,                                                                       +
                            |     debit_total, credit_total, ending_balance                                                                                  +
                            |   ) VALUES (                                                                                                                   +
                            |     p_tenant_id, p_account_id, p_cost_center_id, p_balance_date,                                                               +
                            |     p_debit_amount, p_credit_amount, p_balance_change                                                                          +
                            |   )                                                                                                                            +
                            |   ON CONFLICT (tenant_id, account_id, cost_center_id, balance_date)                                                            +
                            |   DO UPDATE SET                                                                                                                +
                            |     debit_total = account_balances.debit_total + p_debit_amount,                                                               +
                            |     credit_total = account_balances.credit_total + p_credit_amount,                                                            +
                            |     ending_balance = account_balances.ending_balance + p_balance_change,                                                       +
                            |     updated_at = now();                                                                                                        +
                            | END;                                                                                                                           +
                            | 
 update_kanban_position     |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   v_tenant_id uuid;                                                                                                            +
                            |   v_max_position integer;                                                                                                      +
                            | BEGIN                                                                                                                          +
                            |   -- Buscar tenant_id do treatment_plan                                                                                        +
                            |   SELECT tenant_id INTO v_tenant_id                                                                                            +
                            |   FROM treatment_plans                                                                                                         +
                            |   WHERE id = p_treatment_plan_id;                                                                                              +
                            |                                                                                                                                +
                            |   IF NOT FOUND THEN                                                                                                            +
                            |     RAISE EXCEPTION 'Treatment plan not found: %', p_treatment_plan_id;                                                        +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Buscar maior posição na nova coluna                                                                                       +
                            |   SELECT COALESCE(MAX(kanban_position), 0) + 1 INTO v_max_position                                                             +
                            |   FROM treatment_plans                                                                                                         +
                            |   WHERE tenant_id = v_tenant_id                                                                                                +
                            |     AND quote_status = p_new_status;                                                                                           +
                            |                                                                                                                                +
                            |   -- Atualizar status e posição                                                                                                +
                            |   UPDATE treatment_plans SET                                                                                                   +
                            |     quote_status = p_new_status,                                                                                               +
                            |     kanban_position = v_max_position,                                                                                          +
                            |     quote_responded_at = CASE                                                                                                  +
                            |       WHEN p_new_status IN ('approved', 'rejected') THEN now()                                                                 +
                            |       ELSE quote_responded_at                                                                                                  +
                            |     END,                                                                                                                       +
                            |     quote_sent_at = CASE                                                                                                       +
                            |       WHEN p_new_status = 'sent' THEN now()                                                                                    +
                            |       ELSE quote_sent_at                                                                                                       +
                            |     END,                                                                                                                       +
                            |     updated_at = now()                                                                                                         +
                            |   WHERE id = p_treatment_plan_id;                                                                                              +
                            |                                                                                                                                +
                            |   -- Log da mudança                                                                                                            +
                            |   INSERT INTO internal_notifications (                                                                                         +
                            |     tenant_id, user_id, type, title, message,                                                                                  +
                            |     related_entity_type, related_entity_id                                                                                     +
                            |   ) VALUES (                                                                                                                   +
                            |     v_tenant_id,                                                                                                               +
                            |     p_user_id,                                                                                                                 +
                            |     'quote_updated',                                                                                                           +
                            |     'Status atualizado via Kanban',                                                                                            +
                            |     'Orçamento movido para: ' || p_new_status,                                                                                 +
                            |     'treatment_plan',                                                                                                          +
                            |     p_treatment_plan_id                                                                                                        +
                            |   );                                                                                                                           +
                            | END;                                                                                                                           +
                            | 
 update_updated_at_column   |                                                                                                                                +
                            | begin                                                                                                                          +
                            |   new.updated_at = now();                                                                                                      +
                            |   return new;                                                                                                                  +
                            | end;                                                                                                                           +
                            | 
 validate_cpf               |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   cpf text := regexp_replace(cpf_number, '[^0-9]', '', 'g');                                                                   +
                            |   sum1 integer := 0;                                                                                                           +
                            |   sum2 integer := 0;                                                                                                           +
                            |   i integer;                                                                                                                   +
                            | BEGIN                                                                                                                          +
                            |   -- CPF deve ter 11 dígitos                                                                                                   +
                            |   IF length(cpf) != 11 THEN                                                                                                    +
                            |     RETURN false;                                                                                                              +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Verificar se todos os dígitos são iguais                                                                                  +
                            |   IF cpf ~ '^(\d)\1{10}$' THEN                                                                                                 +
                            |     RETURN false;                                                                                                              +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Calcular primeiro dígito verificador                                                                                      +
                            |   FOR i IN 1..9 LOOP                                                                                                           +
                            |     sum1 := sum1 + (substring(cpf, i, 1)::integer * (11 - i));                                                                 +
                            |   END LOOP;                                                                                                                    +
                            |                                                                                                                                +
                            |   sum1 := 11 - (sum1 % 11);                                                                                                    +
                            |   IF sum1 >= 10 THEN                                                                                                           +
                            |     sum1 := 0;                                                                                                                 +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Calcular segundo dígito verificador                                                                                       +
                            |   FOR i IN 1..10 LOOP                                                                                                          +
                            |     sum2 := sum2 + (substring(cpf, i, 1)::integer * (12 - i));                                                                 +
                            |   END LOOP;                                                                                                                    +
                            |                                                                                                                                +
                            |   sum2 := 11 - (sum2 % 11);                                                                                                    +
                            |   IF sum2 >= 10 THEN                                                                                                           +
                            |     sum2 := 0;                                                                                                                 +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   -- Verificar se os dígitos calculados conferem                                                                               +
                            |   RETURN substring(cpf, 10, 1)::integer = sum1 AND substring(cpf, 11, 1)::integer = sum2;                                      +
                            | END;                                                                                                                           +
                            | 
 verify_fiscal_compliance   |                                                                                                                                +
                            | DECLARE                                                                                                                        +
                            |   compliance_record fiscal_compliance_checks%ROWTYPE;                                                                          +
                            |   is_valid boolean;                                                                                                            +
                            | BEGIN                                                                                                                          +
                            |   -- Buscar verificação existente                                                                                              +
                            |   SELECT * INTO compliance_record                                                                                              +
                            |   FROM fiscal_compliance_checks                                                                                                +
                            |   WHERE tenant_id = p_tenant_id AND cnpj = p_cnpj;                                                                             +
                            |                                                                                                                                +
                            |   -- Se não existe ou expirou, simular verificação                                                                             +
                            |   IF NOT FOUND OR compliance_record.valid_until < now() THEN                                                                   +
                            |     -- Simular consulta à Receita Federal                                                                                      +
                            |     -- Em produção, fazer consulta real via API                                                                                +
                            |                                                                                                                                +
                            |     INSERT INTO fiscal_compliance_checks (                                                                                     +
                            |       tenant_id, cnpj, situacao_fiscal, regime_tributario,                                                                     +
                            |       natureza_juridica, mei, is_compliant, api_success,                                                                       +
                            |       checked_at, valid_until                                                                                                  +
                            |     ) VALUES (                                                                                                                 +
                            |       p_tenant_id, p_cnpj, 'ATIVA', 'SIMPLES_NACIONAL',                                                                        +
                            |       'SOCIEDADE LIMITADA', false, true, true,                                                                                 +
                            |       now(), now() + interval '30 days'                                                                                        +
                            |     ) ON CONFLICT (tenant_id, cnpj) DO UPDATE SET                                                                              +
                            |       situacao_fiscal = 'ATIVA',                                                                                               +
                            |       is_compliant = true,                                                                                                     +
                            |       api_success = true,                                                                                                      +
                            |       checked_at = now(),                                                                                                      +
                            |       valid_until = now() + interval '30 days';                                                                                +
                            |                                                                                                                                +
                            |     RETURN true;                                                                                                               +
                            |   END IF;                                                                                                                      +
                            |                                                                                                                                +
                            |   RETURN compliance_record.is_compliant;                                                                                       +
                            | END;                                                                                                                           +
                            | 
(17 rows)

