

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


CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "extensions";






COMMENT ON SCHEMA "public" IS 'standard public schema';



CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";






CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";






CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";






CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";






CREATE OR REPLACE FUNCTION "public"."calculate_age"("birth_date" "date") RETURNS integer
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  RETURN EXTRACT(year FROM age(birth_date));
END;
$$;


ALTER FUNCTION "public"."calculate_age"("birth_date" "date") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."calculate_next_due_dates"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  -- Atualizar próximos vencimentos das obrigações fiscais
  UPDATE fiscal_obligations
  SET next_due_date = CASE
    WHEN frequency = 'monthly' THEN 
      DATE_TRUNC('month', CURRENT_DATE) + INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    WHEN frequency = 'annual' AND due_month IS NOT NULL THEN
      DATE_TRUNC('year', CURRENT_DATE) + INTERVAL '1 year' + 
      (due_month - 1) * INTERVAL '1 month' + (due_day - 1) * INTERVAL '1 day'
    ELSE CURRENT_DATE + INTERVAL '30 days'
  END
  WHERE active = true;
END;
$$;


ALTER FUNCTION "public"."calculate_next_due_dates"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."cleanup_expired_cache"() RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  DELETE FROM intelligent_cache 
  WHERE expires_at < NOW();
  
  -- Log da limpeza
  INSERT INTO performance_metrics (tenant_id, metric_type, metric_name, measured_value, metric_unit, context_data)
  SELECT 
    tenant_id,
    'cache_cleanup',
    'expired_entries_removed',
    OLD.count,
    'count',
    json_build_object('cleanup_timestamp', NOW())
  FROM (SELECT COUNT(*) as count, tenant_id FROM intelligent_cache GROUP BY tenant_id) OLD;
END;
$$;


ALTER FUNCTION "public"."cleanup_expired_cache"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."generate_sequence_number"("table_name" "text", "tenant_id" "uuid", "prefix" "text" DEFAULT ''::"text") RETURNS "text"
    LANGUAGE "plpgsql"
    AS $_$
DECLARE
  next_number integer;
  formatted_number text;
BEGIN
  -- Buscar próximo número na sequência
  EXECUTE format(
    'SELECT COALESCE(MAX(CAST(REGEXP_REPLACE(%I, ''^[^0-9]*'', '''', ''g'') AS INTEGER)), 0) + 1 FROM %I WHERE tenant_id = $1',
    CASE table_name
      WHEN 'quotes' THEN 'quote_number'
      WHEN 'treatment_plans' THEN 'plan_number'
      WHEN 'contracts' THEN 'contract_number'
      WHEN 'purchase_orders' THEN 'order_number'
      ELSE 'document_number'
    END,
    table_name
  ) INTO next_number USING tenant_id;
  
  -- Formatar número com padding
  formatted_number := prefix || LPAD(next_number::text, 6, '0');
  
  RETURN formatted_number;
END;
$_$;


ALTER FUNCTION "public"."generate_sequence_number"("table_name" "text", "tenant_id" "uuid", "prefix" "text") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";


CREATE TABLE IF NOT EXISTS "public"."payment_gateway_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "provider" "text" DEFAULT 'asaas'::"text",
    "api_key_sandbox" "text",
    "api_key_production" "text",
    "environment" "text" DEFAULT 'sandbox'::"text",
    "webhook_url" "text",
    "webhook_secret" "text" DEFAULT ("gen_random_uuid"())::"text",
    "default_payment_methods" "text"[] DEFAULT ARRAY['PIX'::"text", 'BOLETO'::"text", 'CREDIT_CARD'::"text"],
    "auto_emit_nfse" boolean DEFAULT false,
    "pix_expires_minutes" integer DEFAULT 60,
    "boleto_expires_days" integer DEFAULT 7,
    "boleto_discount_days" integer DEFAULT 0,
    "boleto_discount_percentage" numeric(5,2) DEFAULT 0,
    "max_installments" integer DEFAULT 12,
    "min_installment_value" numeric(10,2) DEFAULT 30.00,
    "active" boolean DEFAULT true,
    "last_tested_at" timestamp with time zone,
    "test_results" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "payment_gateway_configurations_environment_check" CHECK (("environment" = ANY (ARRAY['sandbox'::"text", 'production'::"text"]))),
    CONSTRAINT "payment_gateway_configurations_provider_check" CHECK (("provider" = ANY (ARRAY['asaas'::"text", 'stripe'::"text", 'pagarme'::"text", 'mercadopago'::"text"])))
);


ALTER TABLE "public"."payment_gateway_configurations" OWNER TO "postgres";


COMMENT ON TABLE "public"."payment_gateway_configurations" IS 'Configurações de gateways de pagamento por tenant. Suporta múltiplos providers (ASAAS, Stripe, etc.)';



CREATE OR REPLACE FUNCTION "public"."get_asaas_config"("p_tenant_id" "uuid") RETURNS "public"."payment_gateway_configurations"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  config payment_gateway_configurations;
BEGIN
  SELECT * INTO config
  FROM payment_gateway_configurations 
  WHERE tenant_id = p_tenant_id 
    AND provider = 'asaas' 
    AND active = true;
    
  IF NOT FOUND THEN
    RAISE EXCEPTION 'ASAAS configuration not found for tenant %', p_tenant_id;
  END IF;
  
  RETURN config;
END;
$$;


ALTER FUNCTION "public"."get_asaas_config"("p_tenant_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."get_user_profile"("user_id_param" "uuid") RETURNS json
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE
    result json;
BEGIN
    SELECT json_build_object(
        'id', p.id,
        'tenant_id', p.tenant_id,
        'first_name', p.first_name,
        'last_name', p.last_name,
        'email', p.email,
        'role', p.role,
        'professional_type', p.professional_type,
        'module_permissions', p.module_permissions,
        'status', p.status,
        'tenant', json_build_object(
            'id', t.id,
            'name', t.name,
            'cnpj', t.cnpj,
            'plan', t.plan,
            'onboarding_completed', t.onboarding_completed
        )
    ) INTO result
    FROM profiles p
    LEFT JOIN tenants t ON p.tenant_id = t.id
    WHERE p.id = user_id_param;
    
    RETURN result;
END;
$$;


ALTER FUNCTION "public"."get_user_profile"("user_id_param" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."invalidate_cache_by_table"("table_name" "text") RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  UPDATE intelligent_cache
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE table_name = ANY(dependencies);
END;
$$;


ALTER FUNCTION "public"."invalidate_cache_by_table"("table_name" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."log_audit_trigger"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  INSERT INTO audit_logs (
    tenant_id,
    action,
    table_name,
    record_id,
    old_values,
    new_values,
    created_at
  ) VALUES (
    COALESCE(NEW.tenant_id, OLD.tenant_id),
    TG_OP,
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    CASE WHEN TG_OP = 'DELETE' THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP = 'INSERT' THEN to_jsonb(NEW) 
         WHEN TG_OP = 'UPDATE' THEN to_jsonb(NEW) 
         ELSE NULL END,
    now()
  );
  
  RETURN COALESCE(NEW, OLD);
END;
$$;


ALTER FUNCTION "public"."log_audit_trigger"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."notify_quote_status_change"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  -- Notificar quando orçamento muda de status
  IF OLD.quote_status IS DISTINCT FROM NEW.quote_status THEN
    
    -- Notificar secretária responsável
    IF NEW.assigned_secretary_id IS NOT NULL THEN
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message, 
        related_entity_type, related_entity_id, action_url, priority
      ) VALUES (
        NEW.tenant_id,
        NEW.assigned_secretary_id,
        'quote_updated',
        'Orçamento atualizado',
        'Orçamento #' || NEW.plan_number || ' mudou para: ' || 
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'APROVADO ✅'
          WHEN 'rejected' THEN 'REJEITADO ❌'
          WHEN 'negotiating' THEN 'EM NEGOCIAÇÃO 💬'
          WHEN 'sent' THEN 'APRESENTADO 📤'
          ELSE NEW.quote_status
        END,
        'treatment_plan',
        NEW.id,
        '/sales/kanban?quote=' || NEW.id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'high'
          WHEN 'rejected' THEN 'normal'
          ELSE 'normal'
        END
      );
    END IF;
    
    -- Notificar dentista se orçamento foi aprovado/rejeitado
    IF NEW.quote_status IN ('approved', 'rejected') THEN
      INSERT INTO internal_notifications (
        tenant_id, user_id, type, title, message, 
        related_entity_type, related_entity_id, action_url, priority
      ) VALUES (
        NEW.tenant_id,
        NEW.dentist_id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'quote_approved'
          ELSE 'quote_updated'
        END,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'Orçamento Aprovado! 🎉'
          ELSE 'Orçamento Rejeitado'
        END,
        'Orçamento #' || NEW.plan_number || ' do paciente foi ' || 
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'aprovado pelo cliente'
          ELSE 'rejeitado pelo cliente'
        END,
        'treatment_plan',
        NEW.id,
        '/clinical/patients/' || NEW.patient_id,
        CASE NEW.quote_status 
          WHEN 'approved' THEN 'high'
          ELSE 'normal'
        END
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."notify_quote_status_change"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text" DEFAULT NULL::"text") RETURNS "text"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  config_record nfse_configurations%ROWTYPE;
  mei_config_record mei_federal_configuration%ROWTYPE;
  monthly_total decimal;
BEGIN
  -- Buscar configuração do tenant
  SELECT * INTO config_record
  FROM nfse_configurations 
  WHERE tenant_id = p_tenant_id AND active = true;
  
  IF NOT FOUND THEN
    RETURN 'ABRASF_MUNICIPAL'; -- Default
  END IF;
  
  -- Se não tem auto-seleção, usar configuração manual
  IF NOT config_record.auto_select_engine THEN
    IF config_record.use_mei_federal THEN
      RETURN 'MEI_FEDERAL';
    ELSE
      RETURN 'ABRASF_MUNICIPAL';
    END IF;
  END IF;
  
  -- Buscar configuração MEI
  SELECT * INTO mei_config_record
  FROM mei_federal_configuration 
  WHERE active = true
  LIMIT 1;
  
  -- Verificar se pode usar MEI Federal
  IF mei_config_record.id IS NOT NULL AND config_record.use_mei_federal THEN
    -- Calcular total mensal do tenant
    SELECT COALESCE(SUM(valor_servico), 0) INTO monthly_total
    FROM nfse_emissions 
    WHERE tenant_id = p_tenant_id 
      AND data_emissao >= date_trunc('month', CURRENT_DATE)
      AND status = 'emitted';
    
    -- Se não ultrapassar limite MEI, usar MEI Federal
    IF (monthly_total + p_valor_servico) <= mei_config_record.max_monthly_revenue THEN
      RETURN 'MEI_FEDERAL';
    END IF;
  END IF;
  
  -- Usar ABRASF Municipal como fallback
  RETURN 'ABRASF_MUNICIPAL';
END;
$$;


ALTER FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text") IS 'Seleção automática MEI vs ABRASF baseada em limites e configurações';



CREATE OR REPLACE FUNCTION "public"."set_updated_at"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


ALTER FUNCTION "public"."set_updated_at"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."tenant_id"() RETURNS "uuid"
    LANGUAGE "plpgsql" STABLE SECURITY DEFINER
    AS $$
BEGIN
  -- Para desenvolvimento local, retornar tenant modelo
  -- Em produção, extrair do JWT
  RETURN '00000000-0000-0000-0000-000000000001'::uuid;
END;
$$;


ALTER FUNCTION "public"."tenant_id"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_account_balance"("p_tenant_id" "uuid", "p_account_id" "uuid", "p_cost_center_id" "uuid", "p_balance_date" "date", "p_debit_amount" numeric, "p_credit_amount" numeric, "p_balance_change" numeric) RETURNS "void"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
BEGIN
  INSERT INTO account_balances (
    tenant_id, account_id, cost_center_id, balance_date,
    debit_total, credit_total, ending_balance
  ) VALUES (
    p_tenant_id, p_account_id, p_cost_center_id, p_balance_date,
    p_debit_amount, p_credit_amount, p_balance_change
  )
  ON CONFLICT (tenant_id, account_id, cost_center_id, balance_date)
  DO UPDATE SET
    debit_total = account_balances.debit_total + p_debit_amount,
    credit_total = account_balances.credit_total + p_credit_amount,
    ending_balance = account_balances.ending_balance + p_balance_change,
    updated_at = now();
END;
$$;


ALTER FUNCTION "public"."update_account_balance"("p_tenant_id" "uuid", "p_account_id" "uuid", "p_cost_center_id" "uuid", "p_balance_date" "date", "p_debit_amount" numeric, "p_credit_amount" numeric, "p_balance_change" numeric) OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_kanban_position"("p_treatment_plan_id" "uuid", "p_new_status" "text", "p_user_id" "uuid" DEFAULT NULL::"uuid") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  v_tenant_id uuid;
  v_max_position integer;
BEGIN
  -- Buscar tenant_id do treatment_plan
  SELECT tenant_id INTO v_tenant_id
  FROM treatment_plans 
  WHERE id = p_treatment_plan_id;
  
  IF NOT FOUND THEN
    RAISE EXCEPTION 'Treatment plan not found: %', p_treatment_plan_id;
  END IF;
  
  -- Buscar maior posição na nova coluna
  SELECT COALESCE(MAX(kanban_position), 0) + 1 INTO v_max_position
  FROM treatment_plans 
  WHERE tenant_id = v_tenant_id 
    AND quote_status = p_new_status;
  
  -- Atualizar status e posição
  UPDATE treatment_plans SET
    quote_status = p_new_status,
    kanban_position = v_max_position,
    quote_responded_at = CASE 
      WHEN p_new_status IN ('approved', 'rejected') THEN now()
      ELSE quote_responded_at
    END,
    quote_sent_at = CASE 
      WHEN p_new_status = 'sent' THEN now()
      ELSE quote_sent_at  
    END,
    updated_at = now()
  WHERE id = p_treatment_plan_id;
  
  -- Log da mudança
  INSERT INTO internal_notifications (
    tenant_id, user_id, type, title, message, 
    related_entity_type, related_entity_id
  ) VALUES (
    v_tenant_id,
    p_user_id,
    'quote_updated',
    'Status atualizado via Kanban',
    'Orçamento movido para: ' || p_new_status,
    'treatment_plan',
    p_treatment_plan_id
  );
END;
$$;


ALTER FUNCTION "public"."update_kanban_position"("p_treatment_plan_id" "uuid", "p_new_status" "text", "p_user_id" "uuid") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."update_updated_at_column"() RETURNS "trigger"
    LANGUAGE "plpgsql"
    AS $$
BEGIN
  NEW.updated_at = timezone('utc'::text, now());
  RETURN NEW;
END;
$$;


ALTER FUNCTION "public"."update_updated_at_column"() OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."validate_cpf"("cpf_number" "text") RETURNS boolean
    LANGUAGE "plpgsql"
    AS $_$
DECLARE
  cpf text := regexp_replace(cpf_number, '[^0-9]', '', 'g');
  sum1 integer := 0;
  sum2 integer := 0;
  i integer;
BEGIN
  -- CPF deve ter 11 dígitos
  IF length(cpf) != 11 THEN
    RETURN false;
  END IF;
  
  -- Verificar se todos os dígitos são iguais
  IF cpf ~ '^(\d)\1{10}$' THEN
    RETURN false;
  END IF;
  
  -- Calcular primeiro dígito verificador
  FOR i IN 1..9 LOOP
    sum1 := sum1 + (substring(cpf, i, 1)::integer * (11 - i));
  END LOOP;
  
  sum1 := 11 - (sum1 % 11);
  IF sum1 >= 10 THEN
    sum1 := 0;
  END IF;
  
  -- Calcular segundo dígito verificador
  FOR i IN 1..10 LOOP
    sum2 := sum2 + (substring(cpf, i, 1)::integer * (12 - i));
  END LOOP;
  
  sum2 := 11 - (sum2 % 11);
  IF sum2 >= 10 THEN
    sum2 := 0;
  END IF;
  
  -- Verificar se os dígitos calculados conferem
  RETURN substring(cpf, 10, 1)::integer = sum1 AND substring(cpf, 11, 1)::integer = sum2;
END;
$_$;


ALTER FUNCTION "public"."validate_cpf"("cpf_number" "text") OWNER TO "postgres";


CREATE OR REPLACE FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") RETURNS boolean
    LANGUAGE "plpgsql"
    AS $$
DECLARE
  compliance_record fiscal_compliance_checks%ROWTYPE;
  is_valid boolean;
BEGIN
  -- Buscar verificação existente
  SELECT * INTO compliance_record
  FROM fiscal_compliance_checks
  WHERE tenant_id = p_tenant_id AND cnpj = p_cnpj;
  
  -- Se não existe ou expirou, simular verificação
  IF NOT FOUND OR compliance_record.valid_until < now() THEN
    -- Simular consulta à Receita Federal
    -- Em produção, fazer consulta real via API
    
    INSERT INTO fiscal_compliance_checks (
      tenant_id, cnpj, situacao_fiscal, regime_tributario,
      natureza_juridica, mei, is_compliant, api_success,
      checked_at, valid_until
    ) VALUES (
      p_tenant_id, p_cnpj, 'ATIVA', 'SIMPLES_NACIONAL',
      'SOCIEDADE LIMITADA', false, true, true,
      now(), now() + interval '30 days'
    ) ON CONFLICT (tenant_id, cnpj) DO UPDATE SET
      situacao_fiscal = 'ATIVA',
      is_compliant = true,
      api_success = true,
      checked_at = now(),
      valid_until = now() + interval '30 days';
    
    RETURN true;
  END IF;
  
  RETURN compliance_record.is_compliant;
END;
$$;


ALTER FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") OWNER TO "postgres";


COMMENT ON FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") IS 'Verificação automática Receita Federal com cache 30 dias';



CREATE TABLE IF NOT EXISTS "public"."account_balances" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "account_id" "uuid" NOT NULL,
    "cost_center_id" "uuid",
    "balance_date" "date" NOT NULL,
    "beginning_balance" numeric(12,2) DEFAULT 0,
    "debit_total" numeric(12,2) DEFAULT 0,
    "credit_total" numeric(12,2) DEFAULT 0,
    "ending_balance" numeric(12,2) DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."account_balances" OWNER TO "postgres";


COMMENT ON TABLE "public"."account_balances" IS 'Sprint 4: Saldos materializados para performance';



CREATE TABLE IF NOT EXISTS "public"."accounting_entries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "entry_number" character varying(50) NOT NULL,
    "entry_date" "date" NOT NULL,
    "description" "text" NOT NULL,
    "total_debit" numeric(12,2) NOT NULL,
    "total_credit" numeric(12,2) NOT NULL,
    "entry_type" "text" DEFAULT 'MANUAL'::"text",
    "source_type" "text",
    "source_id" "uuid",
    "status" "text" DEFAULT 'RASCUNHO'::"text",
    "observations" "text",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "source_reference_type" "text",
    "source_reference_id" "uuid",
    "generated_by_rule_id" "uuid",
    "posted_at" timestamp with time zone,
    "posted_by" "uuid",
    CONSTRAINT "accounting_entries_entry_type_check" CHECK (("entry_type" = ANY (ARRAY['MANUAL'::"text", 'AUTOMATICO'::"text", 'AJUSTE'::"text", 'ENCERRAMENTO'::"text"]))),
    CONSTRAINT "accounting_entries_status_check" CHECK (("status" = ANY (ARRAY['RASCUNHO'::"text", 'CONFIRMADO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."accounting_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."accounting_entry_lines" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "accounting_entry_id" "uuid" NOT NULL,
    "line_number" integer NOT NULL,
    "account_id" "uuid" NOT NULL,
    "cost_center_id" "uuid",
    "debit_amount" numeric(12,2) DEFAULT 0,
    "credit_amount" numeric(12,2) DEFAULT 0,
    "line_description" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."accounting_entry_lines" OWNER TO "postgres";


COMMENT ON TABLE "public"."accounting_entry_lines" IS 'Sprint 4: Partidas dos lançamentos contábeis';



CREATE TABLE IF NOT EXISTS "public"."accounting_rules" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "trigger_event" "text" NOT NULL,
    "event_conditions" "jsonb" DEFAULT '{}'::"jsonb",
    "rule_name" "text" NOT NULL,
    "rule_description" "text",
    "journal_entries" "jsonb" NOT NULL,
    "active" boolean DEFAULT true,
    "priority" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."accounting_rules" OWNER TO "postgres";


COMMENT ON TABLE "public"."accounting_rules" IS 'Sprint 4: Regras de lançamento automático (De-Para)';



CREATE TABLE IF NOT EXISTS "public"."accounts_payable" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "supplier_id" "uuid",
    "cost_center_id" "uuid",
    "financial_category_id" "uuid",
    "document_number" character varying(50) NOT NULL,
    "description" "text" NOT NULL,
    "total_amount" numeric(12,2) NOT NULL,
    "paid_amount" numeric(12,2) DEFAULT 0,
    "remaining_amount" numeric(12,2) NOT NULL,
    "installments_count" integer DEFAULT 1,
    "issue_date" "date" NOT NULL,
    "due_date" "date" NOT NULL,
    "status" "text" DEFAULT 'PENDENTE'::"text",
    "observations" "text",
    "tags" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "accounts_payable_status_check" CHECK (("status" = ANY (ARRAY['PENDENTE'::"text", 'PARCIAL'::"text", 'PAGO'::"text", 'VENCIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."accounts_payable" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."accounts_receivable" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "customer_id" "uuid",
    "cost_center_id" "uuid",
    "financial_category_id" "uuid",
    "document_number" character varying(50) NOT NULL,
    "description" "text" NOT NULL,
    "total_amount" numeric(12,2) NOT NULL,
    "received_amount" numeric(12,2) DEFAULT 0,
    "remaining_amount" numeric(12,2) NOT NULL,
    "installments_count" integer DEFAULT 1,
    "issue_date" "date" NOT NULL,
    "due_date" "date" NOT NULL,
    "status" "text" DEFAULT 'PENDENTE'::"text",
    "observations" "text",
    "tags" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "accounts_receivable_status_check" CHECK (("status" = ANY (ARRAY['PENDENTE'::"text", 'PARCIAL'::"text", 'RECEBIDO'::"text", 'VENCIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."accounts_receivable" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."appointments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid" NOT NULL,
    "dentist_id" "uuid" NOT NULL,
    "title" character varying(255) NOT NULL,
    "description" "text",
    "start_time" timestamp with time zone NOT NULL,
    "end_time" timestamp with time zone NOT NULL,
    "status" "text" DEFAULT 'scheduled'::"text",
    "type" "text" DEFAULT 'consultation'::"text",
    "room" character varying(50),
    "price" numeric(10,2),
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."appointments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."audit_logs" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "user_id" "uuid",
    "action" "text" NOT NULL,
    "table_name" "text" NOT NULL,
    "record_id" "uuid",
    "old_values" "jsonb",
    "new_values" "jsonb",
    "ip_address" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."audit_logs" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."bancos_brasil" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "codigo_bacen" "text" NOT NULL,
    "nome_banco" "text" NOT NULL,
    "nome_completo" "text",
    "ispb" "text",
    "tipo_instituicao" "text" DEFAULT 'BANCO_COMERCIAL'::"text",
    "ativo" boolean DEFAULT true,
    "popular" boolean DEFAULT false,
    "digital" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."bancos_brasil" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."bank_accounts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "chart_account_id" "uuid",
    "name" character varying(255) NOT NULL,
    "bank_code" character varying(3),
    "bank_name" character varying(255),
    "agency" character varying(10),
    "account_number" character varying(20),
    "account_type" "text",
    "initial_balance" numeric(12,2) DEFAULT 0,
    "current_balance" numeric(12,2) DEFAULT 0,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "auto_import" boolean DEFAULT false,
    "ofx_import_enabled" boolean DEFAULT true,
    "last_statement_date" "date",
    "last_reconciled_date" "date",
    CONSTRAINT "bank_accounts_account_type_check" CHECK (("account_type" = ANY (ARRAY['CORRENTE'::"text", 'POUPANCA'::"text", 'APLICACAO'::"text"])))
);


ALTER TABLE "public"."bank_accounts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."bank_reconciliation_suggestions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "bank_transaction_id" "uuid" NOT NULL,
    "suggested_entity_type" "text" NOT NULL,
    "suggested_entity_id" "uuid" NOT NULL,
    "confidence_score" integer,
    "match_criteria" "jsonb" DEFAULT '{}'::"jsonb",
    "status" "text" DEFAULT 'pending'::"text",
    "processed_at" timestamp with time zone,
    "processed_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "bank_reconciliation_suggestions_confidence_score_check" CHECK ((("confidence_score" >= 0) AND ("confidence_score" <= 100))),
    CONSTRAINT "bank_reconciliation_suggestions_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'accepted'::"text", 'rejected'::"text"])))
);


ALTER TABLE "public"."bank_reconciliation_suggestions" OWNER TO "postgres";


COMMENT ON TABLE "public"."bank_reconciliation_suggestions" IS 'Sprint 3: Sugestões automáticas de conciliação';



CREATE TABLE IF NOT EXISTS "public"."bank_statement_imports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "bank_account_id" "uuid" NOT NULL,
    "filename" "text" NOT NULL,
    "file_hash" "text" NOT NULL,
    "file_size" integer NOT NULL,
    "statement_start_date" "date" NOT NULL,
    "statement_end_date" "date" NOT NULL,
    "opening_balance" numeric(12,2) NOT NULL,
    "closing_balance" numeric(12,2) NOT NULL,
    "status" "text" DEFAULT 'pending'::"text",
    "total_transactions" integer DEFAULT 0,
    "processed_transactions" integer DEFAULT 0,
    "matched_transactions" integer DEFAULT 0,
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "bank_statement_imports_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'processing'::"text", 'completed'::"text", 'error'::"text"])))
);


ALTER TABLE "public"."bank_statement_imports" OWNER TO "postgres";


COMMENT ON TABLE "public"."bank_statement_imports" IS 'Sprint 3: Importações de extratos bancários OFX/CSV';



CREATE TABLE IF NOT EXISTS "public"."bank_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "bank_account_id" "uuid" NOT NULL,
    "import_id" "uuid" NOT NULL,
    "transaction_date" "date" NOT NULL,
    "value_date" "date" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "transaction_type" "text" NOT NULL,
    "description" "text" NOT NULL,
    "memo" "text",
    "reference_number" "text",
    "reconciled" boolean DEFAULT false,
    "reconciled_at" timestamp with time zone,
    "reconciled_by" "uuid",
    "matched_entity_type" "text",
    "matched_entity_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "bank_transactions_matched_entity_type_check" CHECK (("matched_entity_type" = ANY (ARRAY['account_receivable'::"text", 'account_payable'::"text", 'manual_entry'::"text"]))),
    CONSTRAINT "bank_transactions_transaction_type_check" CHECK (("transaction_type" = ANY (ARRAY['debit'::"text", 'credit'::"text"])))
);


ALTER TABLE "public"."bank_transactions" OWNER TO "postgres";


COMMENT ON TABLE "public"."bank_transactions" IS 'Sprint 3: Transações dos extratos bancários importados';



CREATE TABLE IF NOT EXISTS "public"."brazilian_banks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "bank_code" "text" NOT NULL,
    "bank_name" "text" NOT NULL,
    "bank_full_name" "text",
    "is_popular" boolean DEFAULT false,
    "is_digital" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."brazilian_banks" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."brazilian_cities_iss" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "ibge_code" "text" NOT NULL,
    "city_name" "text" NOT NULL,
    "state_code" "text" NOT NULL,
    "iss_rate" numeric(5,4) DEFAULT 0.05,
    "nfse_required" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."brazilian_cities_iss" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cfop_codes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "cfop_code" "text" NOT NULL,
    "description" "text" NOT NULL,
    "operation_type" "text" NOT NULL,
    "applies_to_services" boolean DEFAULT true,
    "generates_iss" boolean DEFAULT false,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."cfop_codes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."chart_of_accounts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "code" character varying(20) NOT NULL,
    "name" character varying(255) NOT NULL,
    "type" "text" DEFAULT 'ANALITICA'::"text",
    "nature" "text" NOT NULL,
    "class" "text" NOT NULL,
    "parent_id" "uuid",
    "level" integer DEFAULT 1,
    "accepts_entry" boolean DEFAULT true,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "chart_of_accounts_class_check" CHECK (("class" = ANY (ARRAY['ATIVO'::"text", 'PASSIVO'::"text", 'PATRIMONIO'::"text", 'RECEITA'::"text", 'DESPESA'::"text"]))),
    CONSTRAINT "chart_of_accounts_nature_check" CHECK (("nature" = ANY (ARRAY['DEBITO'::"text", 'CREDITO'::"text"]))),
    CONSTRAINT "chart_of_accounts_type_check" CHECK (("type" = ANY (ARRAY['SINTETICA'::"text", 'ANALITICA'::"text"])))
);


ALTER TABLE "public"."chart_of_accounts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."clinic_fiscal_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cnpj" "text",
    "inscricao_municipal" "text",
    "cnae_principal" "text" DEFAULT '8640-2/01'::"text",
    "cnae_descricao" "text" DEFAULT 'Atividade odontológica com procedimentos cirúrgicos'::"text",
    "municipio_ibge_code" "text",
    "municipio_nome" "text" DEFAULT 'São Paulo'::"text",
    "uf" "text" DEFAULT 'SP'::"text",
    "regime_tributario" "text" DEFAULT 'SIMPLES_NACIONAL'::"text",
    "optante_simples" boolean DEFAULT true,
    "simples_anexo" "text" DEFAULT 'III'::"text",
    "iss_aliquota" numeric(5,4) DEFAULT 0.05,
    "iss_retencao_obrigatoria" boolean DEFAULT false,
    "nfse_ambiente" "text" DEFAULT 'HOMOLOGACAO'::"text",
    "nfse_certificado_path" "text",
    "nfse_senha_certificado" "text",
    "configuracao_completa" boolean DEFAULT false,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "clinic_fiscal_settings_nfse_ambiente_check" CHECK (("nfse_ambiente" = ANY (ARRAY['HOMOLOGACAO'::"text", 'PRODUCAO'::"text"]))),
    CONSTRAINT "clinic_fiscal_settings_regime_tributario_check" CHECK (("regime_tributario" = ANY (ARRAY['MEI'::"text", 'SIMPLES_NACIONAL'::"text", 'LUCRO_PRESUMIDO'::"text", 'LUCRO_REAL'::"text"]))),
    CONSTRAINT "clinic_fiscal_settings_simples_anexo_check" CHECK (("simples_anexo" = ANY (ARRAY['I'::"text", 'II'::"text", 'III'::"text", 'IV'::"text", 'V'::"text"])))
);


ALTER TABLE "public"."clinic_fiscal_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cnae_clinicas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "cnae_code" "text" NOT NULL,
    "cnae_description" "text" NOT NULL,
    "specialty_type" "text" NOT NULL,
    "simples_anexo" "text" DEFAULT 'III'::"text",
    "iss_applies" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."cnae_clinicas" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cnae_codes_clinicas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "cnae_code" "text" NOT NULL,
    "description" "text" NOT NULL,
    "category" "text" NOT NULL,
    "llc_code" "text",
    "llc_description" "text",
    "allows_mei" boolean DEFAULT false,
    "iss_rate_min" numeric(5,4) DEFAULT 0.02,
    "iss_rate_max" numeric(5,4) DEFAULT 0.05,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."cnae_codes_clinicas" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."compliance_validations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "validation_type" "text" NOT NULL,
    "validation_name" "text" NOT NULL,
    "validation_period" "text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text",
    "validation_result" "jsonb" DEFAULT '{}'::"jsonb",
    "error_details" "text",
    "recommendations" "text",
    "confidence_score" integer,
    "critical_issues" integer DEFAULT 0,
    "warning_issues" integer DEFAULT 0,
    "validated_at" timestamp with time zone DEFAULT "now"(),
    "validated_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "compliance_validations_confidence_score_check" CHECK ((("confidence_score" >= 0) AND ("confidence_score" <= 100))),
    CONSTRAINT "compliance_validations_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'passed'::"text", 'failed'::"text", 'warning'::"text"])))
);


ALTER TABLE "public"."compliance_validations" OWNER TO "postgres";


COMMENT ON TABLE "public"."compliance_validations" IS 'Sprint 5: Validações de compliance fiscal';



CREATE TABLE IF NOT EXISTS "public"."contract_addenda" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "addendum_number" integer NOT NULL,
    "type" "text" NOT NULL,
    "description" "text",
    "content" "text",
    "additional_services" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "financial_changes" "jsonb" DEFAULT '{}'::"jsonb" NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "approval_workflow" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "auto_generate_financial" boolean DEFAULT true NOT NULL,
    "auto_generate_nf" boolean DEFAULT false NOT NULL,
    "cost_center_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "effective_date" "date" DEFAULT "now"() NOT NULL,
    "signed_at" timestamp with time zone,
    CONSTRAINT "contract_addenda_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'pending_approval'::"text", 'approved'::"text", 'signed'::"text", 'active'::"text"]))),
    CONSTRAINT "contract_addenda_type_check" CHECK (("type" = ANY (ARRAY['service_addition'::"text", 'payment_change'::"text", 'schedule_change'::"text", 'scope_change'::"text"])))
);


ALTER TABLE "public"."contract_addenda" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."contract_signatures" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "contract_id" "uuid" NOT NULL,
    "signer_type" "text" NOT NULL,
    "signer_id" "uuid" NOT NULL,
    "signature_method" "text" NOT NULL,
    "signed_at" timestamp with time zone,
    "ip_address" "text",
    "geolocation" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "contract_signatures_signature_method_check" CHECK (("signature_method" = ANY (ARRAY['d4sign'::"text", 'govbr'::"text", 'digital_certificate'::"text"]))),
    CONSTRAINT "contract_signatures_signer_type_check" CHECK (("signer_type" = ANY (ARRAY['clinic'::"text", 'patient'::"text", 'professional'::"text", 'witness'::"text"])))
);


ALTER TABLE "public"."contract_signatures" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."contract_templates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "specialty" "text" NOT NULL,
    "version" "text" DEFAULT '1'::"text" NOT NULL,
    "content" "text" NOT NULL,
    "variables" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "legal_basis" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    CONSTRAINT "contract_templates_specialty_check" CHECK (("specialty" = ANY (ARRAY['odontologia'::"text", 'medicina'::"text", 'fisioterapia'::"text", 'fonoaudiologia'::"text", 'radiologia'::"text"])))
);


ALTER TABLE "public"."contract_templates" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."contracts" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "customer_id" "uuid",
    "template_id" "uuid",
    "contract_number" character varying(50) NOT NULL,
    "title" character varying(255) NOT NULL,
    "content" "text" NOT NULL,
    "total_value" numeric(12,2),
    "start_date" "date",
    "end_date" "date",
    "status" "text" DEFAULT 'RASCUNHO'::"text",
    "variables_data" "jsonb",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "contract_type" "text" DEFAULT 'MACRO'::"text",
    "parent_contract_id" "uuid",
    "patient_id" "uuid",
    "total_procedures" integer DEFAULT 0,
    "completed_procedures" integer DEFAULT 0,
    CONSTRAINT "contracts_status_check" CHECK (("status" = ANY (ARRAY['RASCUNHO'::"text", 'ENVIADO'::"text", 'ASSINADO'::"text", 'CANCELADO'::"text", 'ENCERRADO'::"text"])))
);


ALTER TABLE "public"."contracts" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."cost_centers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "code" character varying(20) NOT NULL,
    "name" character varying(255) NOT NULL,
    "description" "text",
    "parent_id" "uuid",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."cost_centers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."customers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "chart_account_id" "uuid",
    "name" character varying(255) NOT NULL,
    "document" character varying(14) NOT NULL,
    "document_type" "text" NOT NULL,
    "email" character varying(255),
    "phone" character varying(20),
    "address" "jsonb",
    "credit_limit" numeric(12,2) DEFAULT 0,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "customers_document_type_check" CHECK (("document_type" = ANY (ARRAY['CPF'::"text", 'CNPJ'::"text"])))
);


ALTER TABLE "public"."customers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."fichas_avaliacao" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid" NOT NULL,
    "dentist_id" "uuid" NOT NULL,
    "wizard_id" "uuid",
    "evaluation_date" "date" DEFAULT CURRENT_DATE NOT NULL,
    "evaluation_type" "text" DEFAULT 'initial'::"text" NOT NULL,
    "chief_complaint" "text",
    "medical_history" "text",
    "allergies" "text",
    "medications" "text",
    "previous_treatments" "text",
    "family_history" "text",
    "social_history" "text",
    "clinical_findings" "text",
    "diagnosis" "text",
    "treatment_plan" "text",
    "urgency_level" "text" DEFAULT 'medium'::"text" NOT NULL,
    "follow_up_needed" boolean DEFAULT false,
    "follow_up_date" "date",
    "notes" "text",
    "status" "text" DEFAULT 'active'::"text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    CONSTRAINT "fichas_avaliacao_evaluation_type_check" CHECK (("evaluation_type" = ANY (ARRAY['initial'::"text", 'follow_up'::"text", 'emergency'::"text", 'routine'::"text"]))),
    CONSTRAINT "fichas_avaliacao_status_check" CHECK (("status" = ANY (ARRAY['active'::"text", 'completed'::"text", 'cancelled'::"text"]))),
    CONSTRAINT "fichas_avaliacao_urgency_level_check" CHECK (("urgency_level" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text", 'emergency'::"text"])))
);


ALTER TABLE "public"."fichas_avaliacao" OWNER TO "postgres";


COMMENT ON TABLE "public"."fichas_avaliacao" IS 'Armazena fichas de avaliação clínica estruturadas';



COMMENT ON COLUMN "public"."fichas_avaliacao"."evaluation_type" IS 'Tipo de avaliação: initial, follow_up, emergency, routine';



COMMENT ON COLUMN "public"."fichas_avaliacao"."urgency_level" IS 'Nível de urgência: low, medium, high, emergency';



COMMENT ON COLUMN "public"."fichas_avaliacao"."follow_up_needed" IS 'Indica se é necessário retorno';



CREATE TABLE IF NOT EXISTS "public"."financial_categories" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "name" character varying(255) NOT NULL,
    "type" "text" NOT NULL,
    "description" "text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "financial_categories_type_check" CHECK (("type" = ANY (ARRAY['RECEITA'::"text", 'DESPESA'::"text"])))
);


ALTER TABLE "public"."financial_categories" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."fiscal_compliance_checks" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cnpj" "text" NOT NULL,
    "situacao_fiscal" "text",
    "regime_tributario" "text",
    "natureza_juridica" "text",
    "mei" boolean DEFAULT false,
    "is_compliant" boolean DEFAULT false,
    "compliance_issues" "jsonb" DEFAULT '[]'::"jsonb",
    "api_response" "jsonb",
    "api_success" boolean DEFAULT false,
    "checked_at" timestamp with time zone DEFAULT "now"(),
    "valid_until" timestamp with time zone DEFAULT ("now"() + '30 days'::interval),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."fiscal_compliance_checks" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."fiscal_obligations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "obligation_type" "text" NOT NULL,
    "obligation_name" "text" NOT NULL,
    "obligation_description" "text",
    "frequency" "text" NOT NULL,
    "due_day" integer NOT NULL,
    "due_month" integer,
    "active" boolean DEFAULT true,
    "auto_generate" boolean DEFAULT false,
    "last_generated_period" "text",
    "last_generated_at" timestamp with time zone,
    "next_due_date" "date",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "fiscal_obligations_frequency_check" CHECK (("frequency" = ANY (ARRAY['monthly'::"text", 'quarterly'::"text", 'annual'::"text"])))
);


ALTER TABLE "public"."fiscal_obligations" OWNER TO "postgres";


COMMENT ON TABLE "public"."fiscal_obligations" IS 'Sprint 5: Calendário de obrigações fiscais brasileiras';



CREATE TABLE IF NOT EXISTS "public"."imported_nfe" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "import_id" "uuid" NOT NULL,
    "nfe_key" "text" NOT NULL,
    "nfe_number" "text" NOT NULL,
    "nfe_series" "text" NOT NULL,
    "emission_date" "date" NOT NULL,
    "supplier_cnpj" "text" NOT NULL,
    "supplier_name" "text" NOT NULL,
    "supplier_id" "uuid",
    "total_value" numeric(12,2) NOT NULL,
    "icms_value" numeric(12,2) DEFAULT 0,
    "ipi_value" numeric(12,2) DEFAULT 0,
    "processed" boolean DEFAULT false,
    "purchase_created" boolean DEFAULT false,
    "purchase_id" "uuid",
    "xml_content" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."imported_nfe" OWNER TO "postgres";


COMMENT ON TABLE "public"."imported_nfe" IS 'Sprint 3: NFe importadas automaticamente';



CREATE TABLE IF NOT EXISTS "public"."installments" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "account_receivable_id" "uuid",
    "account_payable_id" "uuid",
    "quote_id" "uuid",
    "contract_id" "uuid",
    "installment_number" integer NOT NULL,
    "total_installments" integer NOT NULL,
    "original_amount" numeric(12,2) NOT NULL,
    "interest_amount" numeric(12,2) DEFAULT 0,
    "penalty_amount" numeric(12,2) DEFAULT 0,
    "discount_amount" numeric(12,2) DEFAULT 0,
    "paid_amount" numeric(12,2) DEFAULT 0,
    "remaining_amount" numeric(12,2) NOT NULL,
    "due_date" "date" NOT NULL,
    "payment_date" "date",
    "status" "text" DEFAULT 'PENDENTE'::"text",
    "payment_method" "text",
    "bank_account_id" "uuid",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "installments_status_check" CHECK (("status" = ANY (ARRAY['PENDENTE'::"text", 'PAGO'::"text", 'VENCIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."installments" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."integration_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "integration_type" "text" NOT NULL,
    "integration_name" "text" NOT NULL,
    "api_credentials" "jsonb" NOT NULL,
    "api_settings" "jsonb" DEFAULT '{}'::"jsonb",
    "active" boolean DEFAULT true,
    "last_test_at" timestamp with time zone,
    "last_test_result" "text",
    "monthly_limit" integer DEFAULT 1000,
    "current_usage" integer DEFAULT 0,
    "reset_date" "date",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "integration_configurations_integration_type_check" CHECK (("integration_type" = ANY (ARRAY['whatsapp_business'::"text", 'twilio_sms'::"text", 'sendgrid_email'::"text", 'firebase_push'::"text"])))
);


ALTER TABLE "public"."integration_configurations" OWNER TO "postgres";


COMMENT ON TABLE "public"."integration_configurations" IS 'Sprint 6: Configurações de APIs externas';



CREATE TABLE IF NOT EXISTS "public"."intelligent_cache" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cache_key" "text" NOT NULL,
    "cache_category" "text" NOT NULL,
    "cached_data" "jsonb" NOT NULL,
    "data_size" integer,
    "expires_at" timestamp with time zone NOT NULL,
    "dependencies" "text"[],
    "hit_count" integer DEFAULT 0,
    "last_accessed_at" timestamp with time zone DEFAULT "now"(),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."intelligent_cache" OWNER TO "postgres";


COMMENT ON TABLE "public"."intelligent_cache" IS 'Sprint 6: Cache inteligente com invalidação automática';



CREATE TABLE IF NOT EXISTS "public"."internal_notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "user_id" "uuid",
    "type" "text" NOT NULL,
    "title" "text" NOT NULL,
    "message" "text" NOT NULL,
    "related_entity_type" "text",
    "related_entity_id" "uuid",
    "action_url" "text",
    "action_label" "text",
    "priority" "text" DEFAULT 'normal'::"text",
    "read_at" timestamp with time zone,
    "dismissed_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "internal_notifications_priority_check" CHECK (("priority" = ANY (ARRAY['low'::"text", 'normal'::"text", 'high'::"text", 'urgent'::"text"]))),
    CONSTRAINT "internal_notifications_related_entity_type_check" CHECK (("related_entity_type" = ANY (ARRAY['treatment_plan'::"text", 'payment_transaction'::"text", 'contract'::"text", 'account_receivable'::"text", 'nfse_emission'::"text"]))),
    CONSTRAINT "internal_notifications_type_check" CHECK (("type" = ANY (ARRAY['quote_created'::"text", 'quote_updated'::"text", 'quote_approved'::"text", 'payment_received'::"text", 'payment_failed'::"text", 'contract_signed'::"text", 'nfse_emitted'::"text", 'system_alert'::"text"])))
);


ALTER TABLE "public"."internal_notifications" OWNER TO "postgres";


COMMENT ON TABLE "public"."internal_notifications" IS 'Sistema de notificações internas do sistema. Usado para comunicação entre usuários e alertas automáticos.';



CREATE TABLE IF NOT EXISTS "public"."inventory_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "code" "text" NOT NULL,
    "name" "text" NOT NULL,
    "category" "text" NOT NULL,
    "unit" "text" NOT NULL,
    "current_stock" numeric(10,3) DEFAULT 0,
    "minimum_stock" numeric(10,3) DEFAULT 0,
    "maximum_stock" numeric(10,3) DEFAULT 0,
    "average_cost" numeric(10,2) DEFAULT 0,
    "storage_location" "text" DEFAULT 'Estoque Geral'::"text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."inventory_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."item_fiscal_categories" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "category_code" "text" NOT NULL,
    "category_name" "text" NOT NULL,
    "category_description" "text",
    "cfop_venda" "text",
    "cfop_compra" "text",
    "revenue_account_code" "text",
    "expense_account_code" "text",
    "inventory_account_code" "text",
    "generates_iss" boolean DEFAULT false,
    "generates_icms" boolean DEFAULT false,
    "iss_rate" numeric(5,4) DEFAULT 0,
    "default_cost_center" "text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."item_fiscal_categories" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."journal_entries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "accounting_entry_id" "uuid" NOT NULL,
    "chart_account_id" "uuid" NOT NULL,
    "cost_center_id" "uuid",
    "debit_amount" numeric(12,2) DEFAULT 0,
    "credit_amount" numeric(12,2) DEFAULT 0,
    "description" "text" NOT NULL,
    "line_number" integer NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."journal_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."patients" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "first_name" character varying(100) NOT NULL,
    "last_name" character varying(100) NOT NULL,
    "cpf" character varying(11),
    "rg" character varying(20),
    "rg_issuer" character varying(20),
    "rg_state" character varying(2),
    "birth_date" "date",
    "gender" "text",
    "marital_status" "text",
    "profession" character varying(100),
    "nationality" character varying(50) DEFAULT 'Brasileira'::character varying,
    "phone" character varying(20),
    "email" character varying(255),
    "address" "jsonb",
    "emergency_contact" "jsonb",
    "medical_history" "jsonb",
    "insurance" "jsonb",
    "responsible_id" "uuid",
    "status" "text" DEFAULT 'active'::"text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "patients_gender_check" CHECK (("gender" = ANY (ARRAY['M'::"text", 'F'::"text", 'Outro'::"text"])))
);


ALTER TABLE "public"."patients" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "first_name" character varying(100) NOT NULL,
    "last_name" character varying(100) NOT NULL,
    "role" "text" DEFAULT 'dentist'::"text",
    "specialty_type" "text",
    "license_number" character varying(50),
    "license_state" character varying(2),
    "specializations" "text"[],
    "work_schedule" "jsonb",
    "hourly_rate" numeric(10,2),
    "commission_rate" numeric(5,2),
    "cpf" character varying(11),
    "phone" character varying(20),
    "email" character varying(255),
    "address" "jsonb",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "professional_type" character varying(50) DEFAULT 'dentist'::character varying,
    "module_permissions" "jsonb" DEFAULT '{"clinical": ["patients", "appointments"], "financial": [], "management": []}'::"jsonb",
    "status" character varying(20) DEFAULT 'active'::character varying
);


ALTER TABLE "public"."profiles" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."treatment_plans" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid" NOT NULL,
    "dentist_id" "uuid" NOT NULL,
    "plan_number" character varying(50) NOT NULL,
    "title" character varying(255) NOT NULL,
    "description" "text",
    "status" "text" DEFAULT 'RASCUNHO'::"text",
    "created_date" "date" DEFAULT CURRENT_DATE,
    "approved_date" "date",
    "start_date" "date",
    "completion_date" "date",
    "total_estimated_cost" numeric(12,2) DEFAULT 0,
    "total_sessions" integer DEFAULT 1,
    "estimated_duration_months" integer DEFAULT 1,
    "approved_by" "uuid",
    "approval_notes" "text",
    "clinical_notes" "text",
    "patient_concerns" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    "quote_status" "text" DEFAULT 'draft'::"text",
    "assigned_secretary_id" "uuid",
    "quote_sent_at" timestamp with time zone,
    "quote_responded_at" timestamp with time zone,
    "total_value" numeric(12,2) DEFAULT 0,
    "payment_terms" "jsonb" DEFAULT '{"installments": 1, "payment_methods": ["PIX", "BOLETO", "CREDIT_CARD"], "discount_percentage": 0, "down_payment_percentage": 0}'::"jsonb",
    "kanban_position" integer DEFAULT 0,
    "quote_notes" "text",
    "quote_valid_until" "date",
    CONSTRAINT "treatment_plans_quote_status_check" CHECK (("quote_status" = ANY (ARRAY['draft'::"text", 'sent'::"text", 'negotiating'::"text", 'approved'::"text", 'rejected'::"text"]))),
    CONSTRAINT "treatment_plans_status_check" CHECK (("status" = ANY (ARRAY['RASCUNHO'::"text", 'PENDENTE'::"text", 'APROVADO'::"text", 'EM_ANDAMENTO'::"text", 'CONCLUIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."treatment_plans" OWNER TO "postgres";


COMMENT ON COLUMN "public"."treatment_plans"."quote_status" IS 'Status do orçamento no funil de vendas: draft → sent → negotiating → approved/rejected';



COMMENT ON COLUMN "public"."treatment_plans"."payment_terms" IS 'Termos de pagamento em JSON: parcelas, entrada, desconto, métodos aceitos';



CREATE OR REPLACE VIEW "public"."kanban_quotes_view" AS
 SELECT "tp"."id",
    "tp"."tenant_id",
    "tp"."patient_id",
    "tp"."dentist_id",
    "tp"."assigned_secretary_id",
    "tp"."plan_number",
    "tp"."title",
    "tp"."total_estimated_cost" AS "total_value",
    "tp"."quote_status",
    "tp"."payment_terms",
    "tp"."created_at",
    "tp"."quote_sent_at",
    "tp"."quote_responded_at",
    "tp"."kanban_position",
    "tp"."quote_notes",
    "tp"."quote_valid_until",
    ((("p"."first_name")::"text" || ' '::"text") || ("p"."last_name")::"text") AS "patient_name",
    "p"."email" AS "patient_email",
    "p"."phone" AS "patient_phone",
    "p"."cpf" AS "patient_cpf",
    ((("d"."first_name")::"text" || ' '::"text") || ("d"."last_name")::"text") AS "dentist_name",
    "d"."specializations"[1] AS "dentist_specialty",
    ((("s"."first_name")::"text" || ' '::"text") || ("s"."last_name")::"text") AS "secretary_name",
        CASE
            WHEN ("tp"."quote_responded_at" IS NOT NULL) THEN EXTRACT(days FROM ("tp"."quote_responded_at" - "tp"."created_at"))
            ELSE EXTRACT(days FROM ("now"() - "tp"."created_at"))
        END AS "days_in_pipeline",
        CASE
            WHEN (("tp"."quote_valid_until" IS NOT NULL) AND ("tp"."quote_valid_until" < CURRENT_DATE)) THEN true
            ELSE false
        END AS "is_expired"
   FROM ((("public"."treatment_plans" "tp"
     LEFT JOIN "public"."patients" "p" ON (("tp"."patient_id" = "p"."id")))
     LEFT JOIN "public"."profiles" "d" ON (("tp"."dentist_id" = "d"."id")))
     LEFT JOIN "public"."profiles" "s" ON (("tp"."assigned_secretary_id" = "s"."id")))
  WHERE ("tp"."quote_status" IS NOT NULL);


ALTER VIEW "public"."kanban_quotes_view" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."mei_federal_configuration" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "service_name" "text" DEFAULT 'MEI Federal'::"text" NOT NULL,
    "coverage_description" "text" DEFAULT 'Cobertura nacional - 5.568 municípios'::"text",
    "webservice_url" "text" DEFAULT 'https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx'::"text",
    "webservice_homolog_url" "text" DEFAULT 'https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx'::"text",
    "max_annual_revenue" numeric(12,2) DEFAULT 81000.00,
    "max_monthly_revenue" numeric(12,2) DEFAULT 6750.00,
    "active" boolean DEFAULT true,
    "last_updated_at" timestamp with time zone DEFAULT "now"(),
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."mei_federal_configuration" OWNER TO "postgres";


COMMENT ON TABLE "public"."mei_federal_configuration" IS 'Configuração MEI Federal: cobertura nacional 5.568 municípios';



CREATE TABLE IF NOT EXISTS "public"."municipios_iss" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "codigo_ibge" "text" NOT NULL,
    "nome" "text" NOT NULL,
    "uf" "text" NOT NULL,
    "regiao" "text",
    "iss_aliquota_minima" numeric(5,4) DEFAULT 0.02,
    "iss_aliquota_maxima" numeric(5,4) DEFAULT 0.05,
    "iss_aliquota_servicos_saude" numeric(5,4) DEFAULT 0.05,
    "nfse_obrigatorio" boolean DEFAULT true,
    "nfse_valor_minimo" numeric(10,2) DEFAULT 0,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."municipios_iss" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."ncm_codes_clinicas" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "ncm_code" "text" NOT NULL,
    "description" "text" NOT NULL,
    "category" "text" NOT NULL,
    "clinic_usage" "text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."ncm_codes_clinicas" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."nfe_imports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "consultation_date" timestamp with time zone DEFAULT "now"(),
    "initial_nsu" integer NOT NULL,
    "final_nsu" integer NOT NULL,
    "status" "text" DEFAULT 'processing'::"text",
    "total_documents" integer DEFAULT 0,
    "processed_documents" integer DEFAULT 0,
    "new_suppliers" integer DEFAULT 0,
    "new_products" integer DEFAULT 0,
    "new_purchases" integer DEFAULT 0,
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "nfe_imports_status_check" CHECK (("status" = ANY (ARRAY['processing'::"text", 'completed'::"text", 'error'::"text"])))
);


ALTER TABLE "public"."nfe_imports" OWNER TO "postgres";


COMMENT ON TABLE "public"."nfe_imports" IS 'Sprint 3: Histórico de importações NFe do SEFAZ';



CREATE TABLE IF NOT EXISTS "public"."nfe_products" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "nfe_id" "uuid" NOT NULL,
    "item_number" integer NOT NULL,
    "product_code" "text",
    "product_name" "text" NOT NULL,
    "ncm_code" "text",
    "cest_code" "text",
    "quantity" numeric(10,3) NOT NULL,
    "unit" "text" NOT NULL,
    "unit_value" numeric(10,4) NOT NULL,
    "total_value" numeric(12,2) NOT NULL,
    "icms_percentage" numeric(5,2) DEFAULT 0,
    "ipi_percentage" numeric(5,2) DEFAULT 0,
    "matched_product_id" "uuid",
    "auto_created_product" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."nfe_products" OWNER TO "postgres";


COMMENT ON TABLE "public"."nfe_products" IS 'Sprint 3: Produtos das NFe importadas';



CREATE TABLE IF NOT EXISTS "public"."nfse_autorizador_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "autorizador_name" "text" NOT NULL,
    "description" "text",
    "municipios_count" integer DEFAULT 0,
    "coverage_percentage" numeric(5,2) DEFAULT 0,
    "webservice_url" "text" NOT NULL,
    "webservice_homolog_url" "text",
    "soap_version" "text" DEFAULT '1.2'::"text",
    "xml_namespace" "text" NOT NULL,
    "requires_certificate" boolean DEFAULT true,
    "active" boolean DEFAULT true,
    "last_tested_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."nfse_autorizador_configurations" OWNER TO "postgres";


COMMENT ON TABLE "public"."nfse_autorizador_configurations" IS 'Autorizadores ABRASF: Ginfes, Betha, ISS.net, WebISS - cobertura 1.500+ municípios';



CREATE TABLE IF NOT EXISTS "public"."nfse_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cnpj" "text" NOT NULL,
    "inscricao_municipal" "text",
    "regime_tributario" "text" DEFAULT 'simples_nacional'::"text",
    "optante_simples" boolean DEFAULT true,
    "nfse_service_url" "text" DEFAULT 'http://localhost:8001'::"text",
    "municipio_codigo" "text" DEFAULT '3550308'::"text",
    "municipio_nome" "text" DEFAULT 'São Paulo'::"text",
    "uf" character(2) DEFAULT 'SP'::"bpchar",
    "use_mei_federal" boolean DEFAULT true,
    "use_abrasf_municipal" boolean DEFAULT true,
    "auto_select_engine" boolean DEFAULT true,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."nfse_configurations" OWNER TO "postgres";


COMMENT ON TABLE "public"."nfse_configurations" IS 'Configurações NFS-e híbrida: MEI Federal + ABRASF Municipal com seleção automática';



CREATE OR REPLACE VIEW "public"."nfse_coverage_view" AS
 SELECT 'MEI Federal'::"text" AS "engine_name",
    'Nacional'::"text" AS "coverage_type",
    5568 AS "municipios_covered",
    100.0 AS "coverage_percentage",
    true AS "active"
UNION ALL
 SELECT ('ABRASF - '::"text" || "nfse_autorizador_configurations"."autorizador_name") AS "engine_name",
    'Regional'::"text" AS "coverage_type",
    "nfse_autorizador_configurations"."municipios_count" AS "municipios_covered",
    "nfse_autorizador_configurations"."coverage_percentage",
    "nfse_autorizador_configurations"."active"
   FROM "public"."nfse_autorizador_configurations"
  WHERE ("nfse_autorizador_configurations"."active" = true);


ALTER VIEW "public"."nfse_coverage_view" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."nfse_emissions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid",
    "service_id" "uuid",
    "account_receivable_id" "uuid",
    "numero_nfse" "text",
    "serie" "text" DEFAULT '1'::"text",
    "data_emissao" "date" DEFAULT CURRENT_DATE,
    "descricao_servico" "text" NOT NULL,
    "valor_servico" numeric(12,2) NOT NULL,
    "codigo_servico" "text",
    "emission_engine" "text" NOT NULL,
    "municipio_codigo" "text",
    "autorizador_used" "text",
    "certificate_id" "uuid",
    "status" "text" DEFAULT 'pending'::"text",
    "error_message" "text",
    "xml_request" "text",
    "xml_response" "text",
    "link_visualizacao" "text",
    "response_time_ms" integer DEFAULT 0,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "nfse_emissions_emission_engine_check" CHECK (("emission_engine" = ANY (ARRAY['MEI_FEDERAL'::"text", 'ABRASF_MUNICIPAL'::"text"]))),
    CONSTRAINT "nfse_emissions_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'emitted'::"text", 'cancelled'::"text", 'error'::"text"])))
);


ALTER TABLE "public"."nfse_emissions" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tenant_certificates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "certificate_type" "text" NOT NULL,
    "certificate_name" "text" NOT NULL,
    "certificate_serial" "text" NOT NULL,
    "certificate_subject" "text" NOT NULL,
    "certificate_issuer" "text" NOT NULL,
    "valid_from" "date" NOT NULL,
    "valid_until" "date" NOT NULL,
    "certificate_pfx" "bytea",
    "password_hash" "text",
    "token_serial" "text",
    "token_label" "text",
    "use_for_nfse" boolean DEFAULT true,
    "use_for_nfe" boolean DEFAULT false,
    "active" boolean DEFAULT true,
    "last_tested_at" timestamp with time zone,
    "test_result" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "tenant_certificates_certificate_type_check" CHECK (("certificate_type" = ANY (ARRAY['A1'::"text", 'A3'::"text"])))
);


ALTER TABLE "public"."tenant_certificates" OWNER TO "postgres";


COMMENT ON TABLE "public"."tenant_certificates" IS 'Certificados A1/A3 enterprise com AES-256 encryption';



CREATE OR REPLACE VIEW "public"."nfse_dashboard_view" AS
 SELECT "nc"."tenant_id",
    "nc"."municipio_nome",
    "nc"."uf",
    "nc"."use_mei_federal",
    "nc"."use_abrasf_municipal",
    "count"("ne"."id") AS "total_emissions",
    "count"(
        CASE
            WHEN ("ne"."status" = 'emitted'::"text") THEN 1
            ELSE NULL::integer
        END) AS "successful_emissions",
    "count"(
        CASE
            WHEN ("ne"."status" = 'error'::"text") THEN 1
            ELSE NULL::integer
        END) AS "failed_emissions",
    "count"(
        CASE
            WHEN ("ne"."emission_engine" = 'MEI_FEDERAL'::"text") THEN 1
            ELSE NULL::integer
        END) AS "mei_emissions",
    "count"(
        CASE
            WHEN ("ne"."emission_engine" = 'ABRASF_MUNICIPAL'::"text") THEN 1
            ELSE NULL::integer
        END) AS "abrasf_emissions",
    COALESCE("sum"("ne"."valor_servico"), (0)::numeric) AS "total_value",
    COALESCE("sum"(
        CASE
            WHEN ("ne"."emission_engine" = 'MEI_FEDERAL'::"text") THEN "ne"."valor_servico"
            ELSE (0)::numeric
        END), (0)::numeric) AS "mei_value",
    COALESCE("sum"(
        CASE
            WHEN ("ne"."emission_engine" = 'ABRASF_MUNICIPAL'::"text") THEN "ne"."valor_servico"
            ELSE (0)::numeric
        END), (0)::numeric) AS "abrasf_value",
    COALESCE("avg"("ne"."response_time_ms"), (0)::numeric) AS "avg_response_time",
    "count"("tc"."id") AS "certificates_count",
    "count"(
        CASE
            WHEN ("tc"."valid_until" > CURRENT_DATE) THEN 1
            ELSE NULL::integer
        END) AS "valid_certificates"
   FROM (("public"."nfse_configurations" "nc"
     LEFT JOIN "public"."nfse_emissions" "ne" ON (("nc"."tenant_id" = "ne"."tenant_id")))
     LEFT JOIN "public"."tenant_certificates" "tc" ON ((("nc"."tenant_id" = "tc"."tenant_id") AND ("tc"."active" = true))))
  WHERE ("nc"."active" = true)
  GROUP BY "nc"."tenant_id", "nc"."municipio_nome", "nc"."uf", "nc"."use_mei_federal", "nc"."use_abrasf_municipal";


ALTER VIEW "public"."nfse_dashboard_view" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."notification_templates" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "template_name" "text" NOT NULL,
    "template_type" "text" NOT NULL,
    "category" "text" NOT NULL,
    "subject_template" "text",
    "message_template" "text" NOT NULL,
    "available_variables" "jsonb" DEFAULT '[]'::"jsonb",
    "active" boolean DEFAULT true,
    "default_template" boolean DEFAULT false,
    "brand_colors" "jsonb" DEFAULT '{}'::"jsonb",
    "custom_css" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "notification_templates_template_type_check" CHECK (("template_type" = ANY (ARRAY['email'::"text", 'sms'::"text", 'whatsapp'::"text", 'push'::"text"])))
);


ALTER TABLE "public"."notification_templates" OWNER TO "postgres";


COMMENT ON TABLE "public"."notification_templates" IS 'Sprint 6: Templates personalizáveis de notificação';



CREATE TABLE IF NOT EXISTS "public"."notifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "recipient_type" "text" NOT NULL,
    "recipient_id" "uuid",
    "recipient_email" "text",
    "recipient_phone" "text",
    "recipient_name" "text" NOT NULL,
    "notification_type" "text" NOT NULL,
    "subject" "text" NOT NULL,
    "message" "text" NOT NULL,
    "template_used" "text",
    "channel_config" "jsonb" DEFAULT '{}'::"jsonb",
    "status" "text" DEFAULT 'pending'::"text",
    "sent_at" timestamp with time zone,
    "delivered_at" timestamp with time zone,
    "read_at" timestamp with time zone,
    "failed_at" timestamp with time zone,
    "failure_reason" "text",
    "source_type" "text",
    "source_reference_id" "uuid",
    "priority" integer DEFAULT 1,
    "scheduled_for" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "notifications_notification_type_check" CHECK (("notification_type" = ANY (ARRAY['email'::"text", 'sms'::"text", 'whatsapp'::"text", 'push'::"text", 'internal'::"text"]))),
    CONSTRAINT "notifications_priority_check" CHECK ((("priority" >= 1) AND ("priority" <= 5))),
    CONSTRAINT "notifications_recipient_type_check" CHECK (("recipient_type" = ANY (ARRAY['user'::"text", 'patient'::"text", 'supplier'::"text", 'external'::"text"]))),
    CONSTRAINT "notifications_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'sent'::"text", 'delivered'::"text", 'failed'::"text", 'read'::"text"])))
);


ALTER TABLE "public"."notifications" OWNER TO "postgres";


COMMENT ON TABLE "public"."notifications" IS 'Sprint 6: Sistema de notificações multi-canal';



CREATE TABLE IF NOT EXISTS "public"."odontogram_entries" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid" NOT NULL,
    "tooth_number" integer,
    "surface" character varying(20),
    "condition" "text" NOT NULL,
    "procedure" "text",
    "date_recorded" "date" DEFAULT CURRENT_DATE,
    "dentist_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "odontogram_entries_tooth_number_check" CHECK ((("tooth_number" >= 11) AND ("tooth_number" <= 48)))
);


ALTER TABLE "public"."odontogram_entries" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."payment_transactions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "account_receivable_id" "uuid" NOT NULL,
    "asaas_payment_id" "text",
    "asaas_customer_id" "text" NOT NULL,
    "amount" numeric(12,2) NOT NULL,
    "payment_method" "text" NOT NULL,
    "installments" integer DEFAULT 1,
    "status" "text" DEFAULT 'PENDING'::"text",
    "status_updated_at" timestamp with time zone DEFAULT "now"(),
    "pix_qr_code" "text",
    "pix_qr_code_image" "text",
    "pix_expires_at" timestamp with time zone,
    "boleto_url" "text",
    "boleto_barcode" "text",
    "boleto_expires_at" timestamp with time zone,
    "boleto_discount_value" numeric(10,2) DEFAULT 0,
    "credit_card_link" "text",
    "credit_card_expires_at" timestamp with time zone,
    "credit_card_fee" numeric(10,2) DEFAULT 0,
    "webhook_received_at" timestamp with time zone,
    "webhook_data" "jsonb" DEFAULT '{}'::"jsonb",
    "confirmation_code" "text",
    "customer_data" "jsonb" DEFAULT '{}'::"jsonb",
    "description" "text" NOT NULL,
    "external_reference" "text",
    "retry_count" integer DEFAULT 0,
    "last_retry_at" timestamp with time zone,
    "next_retry_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "payment_transactions_installments_check" CHECK ((("installments" >= 1) AND ("installments" <= 24))),
    CONSTRAINT "payment_transactions_payment_method_check" CHECK (("payment_method" = ANY (ARRAY['PIX'::"text", 'BOLETO'::"text", 'CREDIT_CARD'::"text"]))),
    CONSTRAINT "payment_transactions_status_check" CHECK (("status" = ANY (ARRAY['PENDING'::"text", 'RECEIVED'::"text", 'CONFIRMED'::"text", 'FAILED'::"text", 'CANCELLED'::"text", 'REFUNDED'::"text", 'CHARGEBACK'::"text"])))
);


ALTER TABLE "public"."payment_transactions" OWNER TO "postgres";


COMMENT ON TABLE "public"."payment_transactions" IS 'Transações de pagamento com integração completa aos gateways. Suporta PIX, Boleto e Cartão de Crédito.';



COMMENT ON COLUMN "public"."payment_transactions"."webhook_data" IS 'Dados brutos do webhook recebido do gateway de pagamento (ASAAS, etc.)';



CREATE TABLE IF NOT EXISTS "public"."performance_metrics" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "metric_type" "text" NOT NULL,
    "metric_name" "text" NOT NULL,
    "measured_value" numeric(10,3) NOT NULL,
    "metric_unit" "text" NOT NULL,
    "context_data" "jsonb" DEFAULT '{}'::"jsonb",
    "user_agent" "text",
    "session_id" "text",
    "measured_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "performance_metrics_metric_type_check" CHECK (("metric_type" = ANY (ARRAY['query_performance'::"text", 'component_render'::"text", 'api_response'::"text", 'user_interaction'::"text"])))
);


ALTER TABLE "public"."performance_metrics" OWNER TO "postgres";


COMMENT ON TABLE "public"."performance_metrics" IS 'Sprint 6: Métricas de performance para otimização';



CREATE TABLE IF NOT EXISTS "public"."purchase_orders" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "supplier_id" "uuid" NOT NULL,
    "cost_center_id" "uuid",
    "order_number" character varying(50) NOT NULL,
    "description" "text",
    "total_amount" numeric(12,2) NOT NULL,
    "order_date" "date" NOT NULL,
    "expected_delivery_date" "date",
    "status" "text" DEFAULT 'RASCUNHO'::"text",
    "approved_by" "uuid",
    "approved_at" timestamp with time zone,
    "observations" "text",
    "created_by" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "purchase_orders_status_check" CHECK (("status" = ANY (ARRAY['RASCUNHO'::"text", 'ENVIADO'::"text", 'APROVADO'::"text", 'RECEBIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."purchase_orders" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."quote_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "quote_id" "uuid" NOT NULL,
    "service_id" "uuid" NOT NULL,
    "description" character varying(255) NOT NULL,
    "quantity" integer DEFAULT 1,
    "unit_price" numeric(10,2) NOT NULL,
    "discount_percent" numeric(5,2) DEFAULT 0,
    "discount_amount" numeric(12,2) DEFAULT 0,
    "total_price" numeric(10,2) NOT NULL,
    "sequence_order" integer NOT NULL,
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."quote_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."quotes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "patient_id" "uuid" NOT NULL,
    "treatment_plan_id" "uuid",
    "professional_id" "uuid" NOT NULL,
    "quote_number" character varying(50) NOT NULL,
    "title" character varying(255) NOT NULL,
    "description" "text",
    "subtotal" numeric(12,2) NOT NULL,
    "discount_percent" numeric(5,2) DEFAULT 0,
    "discount_amount" numeric(12,2) DEFAULT 0,
    "total_amount" numeric(12,2) NOT NULL,
    "payment_method" "text",
    "installments_count" integer DEFAULT 1,
    "down_payment" numeric(12,2) DEFAULT 0,
    "installment_value" numeric(12,2) DEFAULT 0,
    "issue_date" "date" DEFAULT CURRENT_DATE,
    "validity_date" "date" NOT NULL,
    "status" "text" DEFAULT 'RASCUNHO'::"text",
    "approved_date" "date",
    "approved_by" character varying(255),
    "rejection_reason" "text",
    "terms_conditions" "text",
    "internal_notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "quotes_status_check" CHECK (("status" = ANY (ARRAY['RASCUNHO'::"text", 'ENVIADO'::"text", 'APROVADO'::"text", 'REJEITADO'::"text", 'EXPIRADO'::"text", 'CONVERTIDO'::"text"])))
);


ALTER TABLE "public"."quotes" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."result_centers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "name" "text" NOT NULL,
    "code" "text" NOT NULL,
    "tuss_category" "text",
    "specialty" "text" NOT NULL,
    "description" "text",
    "revenue_account_id" "uuid",
    "cost_account_id" "uuid",
    "profit_margin_target" numeric(5,2) DEFAULT 0,
    "manager_id" "uuid",
    "service_classification_rules" "jsonb" DEFAULT '[]'::"jsonb" NOT NULL,
    "active" boolean DEFAULT true NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."result_centers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sefaz_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cnpj" "text" NOT NULL,
    "certificate_pfx" "bytea",
    "certificate_password_encrypted" "text",
    "certificate_expires_at" "date",
    "auto_import_enabled" boolean DEFAULT true,
    "import_frequency_hours" integer DEFAULT 6,
    "last_import_at" timestamp with time zone,
    "last_nsu" integer DEFAULT 0,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."sefaz_configurations" OWNER TO "postgres";


COMMENT ON TABLE "public"."sefaz_configurations" IS 'Sprint 3: Configurações para integração SEFAZ NFe';



CREATE TABLE IF NOT EXISTS "public"."service_classifications" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "service_id" "uuid" NOT NULL,
    "result_center_id" "uuid" NOT NULL,
    "specialty" "text" NOT NULL,
    "rule" "jsonb",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);


ALTER TABLE "public"."service_classifications" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."service_material_composition" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "service_id" "uuid" NOT NULL,
    "inventory_item_id" "uuid" NOT NULL,
    "quantity_per_service" numeric(10,3) NOT NULL,
    "unit" "text" NOT NULL,
    "estimated_cost" numeric(10,2),
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."service_material_composition" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."services" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid",
    "tuss_code" character varying(20),
    "cbhpm_code" character varying(20),
    "sus_code" character varying(20),
    "name" character varying(255) NOT NULL,
    "description" "text",
    "category" character varying(100) NOT NULL,
    "subcategory" character varying(100),
    "specialty_category" "text" DEFAULT 'odontologia'::"text",
    "complexity_level" "text" DEFAULT 'medium'::"text",
    "duration_minutes" integer DEFAULT 60,
    "reference_price" numeric(10,2) NOT NULL,
    "clinic_price" numeric(10,2),
    "requires_authorization" boolean DEFAULT false,
    "age_restriction" character varying(20),
    "gender_restriction" character(1),
    "frequency_limit" integer,
    "is_official" boolean DEFAULT false,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "services_complexity_level_check" CHECK (("complexity_level" = ANY (ARRAY['low'::"text", 'medium'::"text", 'high'::"text"]))),
    CONSTRAINT "services_gender_restriction_check" CHECK (("gender_restriction" = ANY (ARRAY['M'::"bpchar", 'F'::"bpchar"]))),
    CONSTRAINT "services_specialty_category_check" CHECK (("specialty_category" = ANY (ARRAY['odontologia'::"text", 'medicina'::"text", 'radiologia'::"text", 'fisioterapia'::"text", 'psicologia'::"text", 'nutricao'::"text", 'fonoaudiologia'::"text", 'enfermagem'::"text", 'farmacia'::"text", 'biomedicina'::"text", 'terapia_ocupacional'::"text", 'servico_social'::"text"])))
);


ALTER TABLE "public"."services" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."sped_ecd_exports" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "reference_year" integer NOT NULL,
    "reference_month" integer NOT NULL,
    "company_cnpj" "text" NOT NULL,
    "company_name" "text" NOT NULL,
    "status" "text" DEFAULT 'pending'::"text",
    "file_name" "text",
    "file_content" "text",
    "file_size" integer,
    "total_entries" integer DEFAULT 0,
    "total_accounts" integer DEFAULT 0,
    "certificate_id" "uuid",
    "digital_signature" "text",
    "generated_at" timestamp with time zone,
    "generated_by" "uuid",
    "error_message" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "sped_ecd_exports_status_check" CHECK (("status" = ANY (ARRAY['pending'::"text", 'generating'::"text", 'completed'::"text", 'error'::"text"])))
);


ALTER TABLE "public"."sped_ecd_exports" OWNER TO "postgres";


COMMENT ON TABLE "public"."sped_ecd_exports" IS 'Sprint 5: Exportações SPED ECD automáticas';



CREATE TABLE IF NOT EXISTS "public"."suppliers" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "chart_account_id" "uuid",
    "name" character varying(255) NOT NULL,
    "company_name" character varying(255),
    "document" character varying(14) NOT NULL,
    "document_type" "text" NOT NULL,
    "email" character varying(255),
    "phone" character varying(20),
    "address" "jsonb",
    "payment_terms" "text",
    "credit_limit" numeric(12,2) DEFAULT 0,
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "suppliers_document_type_check" CHECK (("document_type" = ANY (ARRAY['CPF'::"text", 'CNPJ'::"text"])))
);


ALTER TABLE "public"."suppliers" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tax_configurations" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "cfop_code" "text",
    "tax_type" "text" NOT NULL,
    "tax_rate" numeric(8,4) NOT NULL,
    "withholding_required" boolean DEFAULT false,
    "tax_account_code" "text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."tax_configurations" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tax_periods" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "period_year" integer NOT NULL,
    "period_month" integer NOT NULL,
    "status" "text" DEFAULT 'open'::"text",
    "closing_date" "date",
    "closed_by" "uuid",
    "total_entries" integer DEFAULT 0,
    "total_revenue" numeric(12,2) DEFAULT 0,
    "total_expenses" numeric(12,2) DEFAULT 0,
    "net_result" numeric(12,2) DEFAULT 0,
    "sped_ecd_generated" boolean DEFAULT false,
    "sped_ecd_export_id" "uuid",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "tax_periods_status_check" CHECK (("status" = ANY (ARRAY['open'::"text", 'closed'::"text", 'locked'::"text"])))
);


ALTER TABLE "public"."tax_periods" OWNER TO "postgres";


COMMENT ON TABLE "public"."tax_periods" IS 'Sprint 5: Controle de períodos fiscais e fechamentos';



CREATE TABLE IF NOT EXISTS "public"."tenant_settings" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "business_hours" "jsonb" DEFAULT '{"monday": {"end": "18:00", "start": "08:00", "active": true}}'::"jsonb",
    "appointment_duration_default" integer DEFAULT 60,
    "appointment_buffer_minutes" integer DEFAULT 15,
    "default_payment_terms" "text" DEFAULT '30 dias'::"text",
    "interest_rate_monthly" numeric(5,2) DEFAULT 2.0,
    "penalty_rate" numeric(5,2) DEFAULT 2.0,
    "odontogram_default_view" "text" DEFAULT 'adult_permanent'::"text",
    "require_treatment_plan" boolean DEFAULT true,
    "auto_generate_quotes" boolean DEFAULT false,
    "email_notifications" "jsonb" DEFAULT '{"reports": false, "payments": true, "appointments": true}'::"jsonb",
    "sms_notifications" "jsonb" DEFAULT '{"payments": false, "appointments": true}'::"jsonb",
    "session_timeout_minutes" integer DEFAULT 480,
    "require_2fa" boolean DEFAULT false,
    "password_expiry_days" integer DEFAULT 90,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."tenant_settings" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."tenants" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "name" character varying(255) NOT NULL,
    "cnpj" character varying(14),
    "plan" "text" DEFAULT 'starter'::"text",
    "limits" "jsonb" DEFAULT '{"dentists": 1, "patients": 50}'::"jsonb",
    "onboarding_completed" boolean DEFAULT false,
    "cro_clinic" character varying(20),
    "responsible_dentist_cro" character varying(20),
    "anvisa_license" character varying(50),
    "specialty_focus" "text"[],
    "operating_hours" "jsonb",
    "address" "jsonb",
    "phone" character varying(20),
    "email" character varying(255),
    "website" character varying(255),
    "ie" character varying(20),
    "im" character varying(20),
    "cnae" character varying(10),
    "tax_regime" "text" DEFAULT 'SIMPLES_NACIONAL'::"text",
    "active" boolean DEFAULT true,
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."tenants" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."treatment_plan_items" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "treatment_plan_id" "uuid" NOT NULL,
    "service_id" "uuid" NOT NULL,
    "tooth_number" integer,
    "surface" character varying(20),
    "quantity" integer DEFAULT 1,
    "unit_price" numeric(10,2) NOT NULL,
    "total_price" numeric(10,2) NOT NULL,
    "sequence_order" integer NOT NULL,
    "priority" "text" DEFAULT 'MEDIA'::"text",
    "status" "text" DEFAULT 'PENDENTE'::"text",
    "notes" "text",
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"(),
    CONSTRAINT "treatment_plan_items_priority_check" CHECK (("priority" = ANY (ARRAY['BAIXA'::"text", 'MEDIA'::"text", 'ALTA'::"text", 'URGENTE'::"text"]))),
    CONSTRAINT "treatment_plan_items_status_check" CHECK (("status" = ANY (ARRAY['PENDENTE'::"text", 'AGENDADO'::"text", 'EM_ANDAMENTO'::"text", 'CONCLUIDO'::"text", 'CANCELADO'::"text"])))
);


ALTER TABLE "public"."treatment_plan_items" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."users" (
    "id" "uuid" NOT NULL,
    "email" character varying(255),
    "created_at" timestamp with time zone DEFAULT "now"(),
    "updated_at" timestamp with time zone DEFAULT "now"()
);


ALTER TABLE "public"."users" OWNER TO "postgres";


CREATE TABLE IF NOT EXISTS "public"."wizard_atendimentos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "wizard_id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "current_step" integer DEFAULT 1 NOT NULL,
    "completed_steps" integer[] DEFAULT ARRAY[]::integer[],
    "patient_id" "uuid" NOT NULL,
    "dentist_id" "uuid" NOT NULL,
    "appointment_id" "uuid",
    "patient_history" "jsonb" DEFAULT '{}'::"jsonb",
    "selected_procedure" "jsonb" DEFAULT '{}'::"jsonb",
    "attendance_record" "jsonb" DEFAULT '{}'::"jsonb",
    "new_treatment" "jsonb" DEFAULT '{}'::"jsonb",
    "financial_verification" "jsonb" DEFAULT '{}'::"jsonb",
    "post_attendance" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    CONSTRAINT "wizard_atendimentos_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'completed'::"text", 'cancelled'::"text"])))
);


ALTER TABLE "public"."wizard_atendimentos" OWNER TO "postgres";


COMMENT ON TABLE "public"."wizard_atendimentos" IS 'Armazena dados dos wizards de atendimento';



CREATE TABLE IF NOT EXISTS "public"."wizard_avaliacoes" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "tenant_id" "uuid" NOT NULL,
    "wizard_id" "text" DEFAULT ("gen_random_uuid"())::"text" NOT NULL,
    "status" "text" DEFAULT 'draft'::"text" NOT NULL,
    "current_step" integer DEFAULT 1 NOT NULL,
    "completed_steps" integer[] DEFAULT ARRAY[]::integer[],
    "patient_selection" "jsonb" DEFAULT '{}'::"jsonb",
    "complementary_data" "jsonb" DEFAULT '{}'::"jsonb",
    "anamnesis_type" "jsonb" DEFAULT '{}'::"jsonb",
    "anamnesis_data" "jsonb" DEFAULT '{}'::"jsonb",
    "evaluation_record" "jsonb" DEFAULT '{}'::"jsonb",
    "odontogram_findings" "jsonb" DEFAULT '[]'::"jsonb",
    "treatment_plan" "jsonb" DEFAULT '{}'::"jsonb",
    "budget_data" "jsonb" DEFAULT '{}'::"jsonb",
    "sale_conversion" "jsonb" DEFAULT '{}'::"jsonb",
    "contract_generation" "jsonb" DEFAULT '{}'::"jsonb",
    "procedure_scheduling" "jsonb" DEFAULT '{}'::"jsonb",
    "created_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "timezone"('utc'::"text", "now"()) NOT NULL,
    CONSTRAINT "wizard_avaliacoes_status_check" CHECK (("status" = ANY (ARRAY['draft'::"text", 'completed'::"text", 'cancelled'::"text"])))
);


ALTER TABLE "public"."wizard_avaliacoes" OWNER TO "postgres";


COMMENT ON TABLE "public"."wizard_avaliacoes" IS 'Armazena dados dos wizards de avaliação clínica';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."wizard_id" IS 'Identificador único do wizard para referência externa';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."current_step" IS 'Etapa atual do wizard (1-11)';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."completed_steps" IS 'Array das etapas já completadas';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."patient_selection" IS 'Dados da etapa 1: seleção do paciente';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."complementary_data" IS 'Dados da etapa 2: complementação do cadastro';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."anamnesis_type" IS 'Dados da etapa 3: tipo de anamnese selecionado';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."anamnesis_data" IS 'Dados da etapa 4: anamnese preenchida';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."evaluation_record" IS 'Dados da etapa 5: ficha de avaliação';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."odontogram_findings" IS 'Dados da etapa 6: achados do odontograma';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."treatment_plan" IS 'Dados da etapa 7: plano de tratamento';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."budget_data" IS 'Dados da etapa 8: orçamento gerado';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."sale_conversion" IS 'Dados da etapa 9: conversão em venda';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."contract_generation" IS 'Dados da etapa 10: geração de contrato';



COMMENT ON COLUMN "public"."wizard_avaliacoes"."procedure_scheduling" IS 'Dados da etapa 11: agendamento do procedimento';



ALTER TABLE ONLY "public"."account_balances"
    ADD CONSTRAINT "account_balances_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."account_balances"
    ADD CONSTRAINT "account_balances_tenant_id_account_id_cost_center_id_balanc_key" UNIQUE ("tenant_id", "account_id", "cost_center_id", "balance_date");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_tenant_id_entry_number_key" UNIQUE ("tenant_id", "entry_number");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_accounting_entry_id_line_number_key" UNIQUE ("accounting_entry_id", "line_number");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."accounting_rules"
    ADD CONSTRAINT "accounting_rules_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."accounts_payable"
    ADD CONSTRAINT "accounts_payable_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."accounts_receivable"
    ADD CONSTRAINT "accounts_receivable_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."appointments"
    ADD CONSTRAINT "appointments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."audit_logs"
    ADD CONSTRAINT "audit_logs_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bancos_brasil"
    ADD CONSTRAINT "bancos_brasil_codigo_bacen_key" UNIQUE ("codigo_bacen");



ALTER TABLE ONLY "public"."bancos_brasil"
    ADD CONSTRAINT "bancos_brasil_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bank_accounts"
    ADD CONSTRAINT "bank_accounts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bank_reconciliation_suggestions"
    ADD CONSTRAINT "bank_reconciliation_suggestions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bank_statement_imports"
    ADD CONSTRAINT "bank_statement_imports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."bank_statement_imports"
    ADD CONSTRAINT "bank_statement_imports_tenant_id_file_hash_key" UNIQUE ("tenant_id", "file_hash");



ALTER TABLE ONLY "public"."bank_transactions"
    ADD CONSTRAINT "bank_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."brazilian_banks"
    ADD CONSTRAINT "brazilian_banks_bank_code_key" UNIQUE ("bank_code");



ALTER TABLE ONLY "public"."brazilian_banks"
    ADD CONSTRAINT "brazilian_banks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."brazilian_cities_iss"
    ADD CONSTRAINT "brazilian_cities_iss_ibge_code_key" UNIQUE ("ibge_code");



ALTER TABLE ONLY "public"."brazilian_cities_iss"
    ADD CONSTRAINT "brazilian_cities_iss_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cfop_codes"
    ADD CONSTRAINT "cfop_codes_cfop_code_key" UNIQUE ("cfop_code");



ALTER TABLE ONLY "public"."cfop_codes"
    ADD CONSTRAINT "cfop_codes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chart_of_accounts"
    ADD CONSTRAINT "chart_of_accounts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."chart_of_accounts"
    ADD CONSTRAINT "chart_of_accounts_tenant_id_code_key" UNIQUE ("tenant_id", "code");



ALTER TABLE ONLY "public"."clinic_fiscal_settings"
    ADD CONSTRAINT "clinic_fiscal_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."clinic_fiscal_settings"
    ADD CONSTRAINT "clinic_fiscal_settings_tenant_id_key" UNIQUE ("tenant_id");



ALTER TABLE ONLY "public"."cnae_clinicas"
    ADD CONSTRAINT "cnae_clinicas_cnae_code_key" UNIQUE ("cnae_code");



ALTER TABLE ONLY "public"."cnae_clinicas"
    ADD CONSTRAINT "cnae_clinicas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cnae_codes_clinicas"
    ADD CONSTRAINT "cnae_codes_clinicas_cnae_code_key" UNIQUE ("cnae_code");



ALTER TABLE ONLY "public"."cnae_codes_clinicas"
    ADD CONSTRAINT "cnae_codes_clinicas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."compliance_validations"
    ADD CONSTRAINT "compliance_validations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contract_addenda"
    ADD CONSTRAINT "contract_addenda_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contract_templates"
    ADD CONSTRAINT "contract_templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_tenant_id_contract_number_key" UNIQUE ("tenant_id", "contract_number");



ALTER TABLE ONLY "public"."cost_centers"
    ADD CONSTRAINT "cost_centers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."cost_centers"
    ADD CONSTRAINT "cost_centers_tenant_id_code_key" UNIQUE ("tenant_id", "code");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fichas_avaliacao"
    ADD CONSTRAINT "fichas_avaliacao_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."financial_categories"
    ADD CONSTRAINT "financial_categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fiscal_compliance_checks"
    ADD CONSTRAINT "fiscal_compliance_checks_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fiscal_compliance_checks"
    ADD CONSTRAINT "fiscal_compliance_checks_tenant_id_cnpj_key" UNIQUE ("tenant_id", "cnpj");



ALTER TABLE ONLY "public"."fiscal_obligations"
    ADD CONSTRAINT "fiscal_obligations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."fiscal_obligations"
    ADD CONSTRAINT "fiscal_obligations_tenant_id_obligation_type_frequency_key" UNIQUE ("tenant_id", "obligation_type", "frequency");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_nfe_key_key" UNIQUE ("nfe_key");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."integration_configurations"
    ADD CONSTRAINT "integration_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."integration_configurations"
    ADD CONSTRAINT "integration_configurations_tenant_id_integration_type_key" UNIQUE ("tenant_id", "integration_type");



ALTER TABLE ONLY "public"."intelligent_cache"
    ADD CONSTRAINT "intelligent_cache_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."intelligent_cache"
    ADD CONSTRAINT "intelligent_cache_tenant_id_cache_key_key" UNIQUE ("tenant_id", "cache_key");



ALTER TABLE ONLY "public"."internal_notifications"
    ADD CONSTRAINT "internal_notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."inventory_items"
    ADD CONSTRAINT "inventory_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."inventory_items"
    ADD CONSTRAINT "inventory_items_tenant_id_code_key" UNIQUE ("tenant_id", "code");



ALTER TABLE ONLY "public"."item_fiscal_categories"
    ADD CONSTRAINT "item_fiscal_categories_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."item_fiscal_categories"
    ADD CONSTRAINT "item_fiscal_categories_tenant_id_category_code_key" UNIQUE ("tenant_id", "category_code");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mei_federal_configuration"
    ADD CONSTRAINT "mei_federal_configuration_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."mei_federal_configuration"
    ADD CONSTRAINT "mei_federal_configuration_service_name_key" UNIQUE ("service_name");



ALTER TABLE ONLY "public"."municipios_iss"
    ADD CONSTRAINT "municipios_iss_codigo_ibge_key" UNIQUE ("codigo_ibge");



ALTER TABLE ONLY "public"."municipios_iss"
    ADD CONSTRAINT "municipios_iss_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."ncm_codes_clinicas"
    ADD CONSTRAINT "ncm_codes_clinicas_ncm_code_key" UNIQUE ("ncm_code");



ALTER TABLE ONLY "public"."ncm_codes_clinicas"
    ADD CONSTRAINT "ncm_codes_clinicas_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."nfe_imports"
    ADD CONSTRAINT "nfe_imports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."nfe_products"
    ADD CONSTRAINT "nfe_products_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."nfse_autorizador_configurations"
    ADD CONSTRAINT "nfse_autorizador_configurations_autorizador_name_key" UNIQUE ("autorizador_name");



ALTER TABLE ONLY "public"."nfse_autorizador_configurations"
    ADD CONSTRAINT "nfse_autorizador_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."nfse_configurations"
    ADD CONSTRAINT "nfse_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."nfse_configurations"
    ADD CONSTRAINT "nfse_configurations_tenant_id_key" UNIQUE ("tenant_id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_templates"
    ADD CONSTRAINT "notification_templates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."notification_templates"
    ADD CONSTRAINT "notification_templates_tenant_id_template_name_template_typ_key" UNIQUE ("tenant_id", "template_name", "template_type");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."odontogram_entries"
    ADD CONSTRAINT "odontogram_entries_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."patients"
    ADD CONSTRAINT "patients_cpf_key" UNIQUE ("cpf");



ALTER TABLE ONLY "public"."patients"
    ADD CONSTRAINT "patients_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payment_gateway_configurations"
    ADD CONSTRAINT "payment_gateway_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."payment_transactions"
    ADD CONSTRAINT "payment_transactions_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."performance_metrics"
    ADD CONSTRAINT "performance_metrics_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_tenant_id_order_number_key" UNIQUE ("tenant_id", "order_number");



ALTER TABLE ONLY "public"."quote_items"
    ADD CONSTRAINT "quote_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_tenant_id_quote_number_key" UNIQUE ("tenant_id", "quote_number");



ALTER TABLE ONLY "public"."result_centers"
    ADD CONSTRAINT "result_centers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sefaz_configurations"
    ADD CONSTRAINT "sefaz_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sefaz_configurations"
    ADD CONSTRAINT "sefaz_configurations_tenant_id_key" UNIQUE ("tenant_id");



ALTER TABLE ONLY "public"."service_classifications"
    ADD CONSTRAINT "service_classifications_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."service_material_composition"
    ADD CONSTRAINT "service_material_composition_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."service_material_composition"
    ADD CONSTRAINT "service_material_composition_tenant_id_service_id_inventory_key" UNIQUE ("tenant_id", "service_id", "inventory_item_id");



ALTER TABLE ONLY "public"."services"
    ADD CONSTRAINT "services_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sped_ecd_exports"
    ADD CONSTRAINT "sped_ecd_exports_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."sped_ecd_exports"
    ADD CONSTRAINT "sped_ecd_exports_tenant_id_reference_year_reference_month_key" UNIQUE ("tenant_id", "reference_year", "reference_month");



ALTER TABLE ONLY "public"."suppliers"
    ADD CONSTRAINT "suppliers_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tax_configurations"
    ADD CONSTRAINT "tax_configurations_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tax_configurations"
    ADD CONSTRAINT "tax_configurations_tenant_id_cfop_code_tax_type_key" UNIQUE ("tenant_id", "cfop_code", "tax_type");



ALTER TABLE ONLY "public"."tax_periods"
    ADD CONSTRAINT "tax_periods_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tax_periods"
    ADD CONSTRAINT "tax_periods_tenant_id_period_year_period_month_key" UNIQUE ("tenant_id", "period_year", "period_month");



ALTER TABLE ONLY "public"."tenant_certificates"
    ADD CONSTRAINT "tenant_certificates_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tenant_certificates"
    ADD CONSTRAINT "tenant_certificates_tenant_id_certificate_serial_key" UNIQUE ("tenant_id", "certificate_serial");



ALTER TABLE ONLY "public"."tenant_settings"
    ADD CONSTRAINT "tenant_settings_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."tenant_settings"
    ADD CONSTRAINT "tenant_settings_tenant_id_key" UNIQUE ("tenant_id");



ALTER TABLE ONLY "public"."tenants"
    ADD CONSTRAINT "tenants_cnpj_key" UNIQUE ("cnpj");



ALTER TABLE ONLY "public"."tenants"
    ADD CONSTRAINT "tenants_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."treatment_plan_items"
    ADD CONSTRAINT "treatment_plan_items_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_tenant_id_plan_number_key" UNIQUE ("tenant_id", "plan_number");



ALTER TABLE ONLY "public"."payment_gateway_configurations"
    ADD CONSTRAINT "uq_payment_gateway_tenant_provider" UNIQUE ("tenant_id", "provider");



ALTER TABLE ONLY "public"."payment_transactions"
    ADD CONSTRAINT "uq_payment_transactions_asaas_payment" UNIQUE ("asaas_payment_id");



ALTER TABLE ONLY "public"."services"
    ADD CONSTRAINT "uq_services_tenant_tuss" UNIQUE ("tenant_id", "tuss_code");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."wizard_atendimentos"
    ADD CONSTRAINT "wizard_atendimentos_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."wizard_atendimentos"
    ADD CONSTRAINT "wizard_atendimentos_wizard_id_key" UNIQUE ("wizard_id");



ALTER TABLE ONLY "public"."wizard_avaliacoes"
    ADD CONSTRAINT "wizard_avaliacoes_pkey" PRIMARY KEY ("id");



ALTER TABLE ONLY "public"."wizard_avaliacoes"
    ADD CONSTRAINT "wizard_avaliacoes_wizard_id_key" UNIQUE ("wizard_id");



CREATE INDEX "idx_account_balances_date" ON "public"."account_balances" USING "btree" ("balance_date" DESC);



CREATE INDEX "idx_accounting_entries_source" ON "public"."accounting_entries" USING "btree" ("source_reference_type", "source_reference_id");



CREATE INDEX "idx_accounting_entries_tenant_id" ON "public"."accounting_entries" USING "btree" ("tenant_id");



CREATE INDEX "idx_accounting_rules_active" ON "public"."accounting_rules" USING "btree" ("tenant_id", "active");



CREATE INDEX "idx_accounting_rules_event" ON "public"."accounting_rules" USING "btree" ("trigger_event");



CREATE INDEX "idx_accounts_payable_tenant_id" ON "public"."accounts_payable" USING "btree" ("tenant_id");



CREATE INDEX "idx_accounts_receivable_tenant_id" ON "public"."accounts_receivable" USING "btree" ("tenant_id");



CREATE INDEX "idx_appointments_dentist_id" ON "public"."appointments" USING "btree" ("dentist_id");



CREATE INDEX "idx_appointments_patient_id" ON "public"."appointments" USING "btree" ("patient_id");



CREATE INDEX "idx_appointments_start_time" ON "public"."appointments" USING "btree" ("start_time");



CREATE INDEX "idx_appointments_tenant_id" ON "public"."appointments" USING "btree" ("tenant_id");



CREATE INDEX "idx_audit_logs_created_at" ON "public"."audit_logs" USING "btree" ("created_at");



CREATE INDEX "idx_audit_logs_table" ON "public"."audit_logs" USING "btree" ("table_name");



CREATE INDEX "idx_audit_logs_table_name" ON "public"."audit_logs" USING "btree" ("table_name");



CREATE INDEX "idx_audit_logs_tenant" ON "public"."audit_logs" USING "btree" ("tenant_id");



CREATE INDEX "idx_audit_logs_tenant_id" ON "public"."audit_logs" USING "btree" ("tenant_id");



CREATE INDEX "idx_bank_transactions_account_date" ON "public"."bank_transactions" USING "btree" ("bank_account_id", "transaction_date" DESC);



CREATE INDEX "idx_bank_transactions_amount" ON "public"."bank_transactions" USING "btree" ("amount");



CREATE INDEX "idx_bank_transactions_reconciled" ON "public"."bank_transactions" USING "btree" ("tenant_id", "reconciled");



CREATE INDEX "idx_compliance_validations_period" ON "public"."compliance_validations" USING "btree" ("tenant_id", "validation_period" DESC);



CREATE INDEX "idx_contract_addenda_tenant" ON "public"."contract_addenda" USING "btree" ("tenant_id");



CREATE INDEX "idx_contract_signatures_contract" ON "public"."contract_signatures" USING "btree" ("contract_id");



CREATE INDEX "idx_contract_signatures_tenant" ON "public"."contract_signatures" USING "btree" ("tenant_id");



CREATE INDEX "idx_contract_templates_tenant" ON "public"."contract_templates" USING "btree" ("tenant_id");



CREATE INDEX "idx_contracts_tenant" ON "public"."contracts" USING "btree" ("tenant_id");



CREATE INDEX "idx_entry_lines_account" ON "public"."accounting_entry_lines" USING "btree" ("account_id");



CREATE INDEX "idx_entry_lines_cost_center" ON "public"."accounting_entry_lines" USING "btree" ("cost_center_id");



CREATE INDEX "idx_fichas_avaliacao_dentist_id" ON "public"."fichas_avaliacao" USING "btree" ("dentist_id");



CREATE INDEX "idx_fichas_avaliacao_evaluation_date" ON "public"."fichas_avaliacao" USING "btree" ("evaluation_date");



CREATE INDEX "idx_fichas_avaliacao_patient_id" ON "public"."fichas_avaliacao" USING "btree" ("patient_id");



CREATE INDEX "idx_fichas_avaliacao_tenant_id" ON "public"."fichas_avaliacao" USING "btree" ("tenant_id");



CREATE INDEX "idx_fiscal_compliance_cnpj" ON "public"."fiscal_compliance_checks" USING "btree" ("cnpj");



CREATE INDEX "idx_fiscal_compliance_validity" ON "public"."fiscal_compliance_checks" USING "btree" ("valid_until");



CREATE INDEX "idx_fiscal_obligations_due" ON "public"."fiscal_obligations" USING "btree" ("tenant_id", "next_due_date");



CREATE INDEX "idx_imported_nfe_date" ON "public"."imported_nfe" USING "btree" ("emission_date" DESC);



CREATE INDEX "idx_imported_nfe_key" ON "public"."imported_nfe" USING "btree" ("nfe_key");



CREATE INDEX "idx_imported_nfe_supplier" ON "public"."imported_nfe" USING "btree" ("supplier_cnpj");



CREATE INDEX "idx_installments_due_date" ON "public"."installments" USING "btree" ("due_date");



CREATE INDEX "idx_installments_status" ON "public"."installments" USING "btree" ("status");



CREATE INDEX "idx_installments_tenant_id" ON "public"."installments" USING "btree" ("tenant_id");



CREATE INDEX "idx_integrations_type" ON "public"."integration_configurations" USING "btree" ("tenant_id", "integration_type", "active");



CREATE INDEX "idx_journal_entries_tenant_id" ON "public"."journal_entries" USING "btree" ("tenant_id");



CREATE INDEX "idx_nfe_imports_tenant_date" ON "public"."nfe_imports" USING "btree" ("tenant_id", "consultation_date" DESC);



CREATE INDEX "idx_nfe_products_ncm" ON "public"."nfe_products" USING "btree" ("ncm_code");



CREATE INDEX "idx_nfe_products_nfe" ON "public"."nfe_products" USING "btree" ("nfe_id");



CREATE INDEX "idx_nfse_emissions_date" ON "public"."nfse_emissions" USING "btree" ("data_emissao" DESC);



CREATE INDEX "idx_nfse_emissions_engine" ON "public"."nfse_emissions" USING "btree" ("emission_engine");



CREATE INDEX "idx_nfse_emissions_tenant_status" ON "public"."nfse_emissions" USING "btree" ("tenant_id", "status");



CREATE INDEX "idx_notifications_recipient" ON "public"."notifications" USING "btree" ("tenant_id", "recipient_type", "recipient_id");



CREATE INDEX "idx_notifications_status" ON "public"."notifications" USING "btree" ("status", "scheduled_for");



CREATE INDEX "idx_notifications_type" ON "public"."notifications" USING "btree" ("notification_type", "created_at" DESC);



CREATE INDEX "idx_notifications_user_priority_unread" ON "public"."internal_notifications" USING "btree" ("user_id", "priority", "created_at" DESC) WHERE ("read_at" IS NULL);



CREATE INDEX "idx_odontogram_patient_id" ON "public"."odontogram_entries" USING "btree" ("patient_id");



CREATE INDEX "idx_odontogram_tenant_id" ON "public"."odontogram_entries" USING "btree" ("tenant_id");



CREATE INDEX "idx_patients_cpf" ON "public"."patients" USING "btree" ("cpf");



CREATE INDEX "idx_patients_tenant_id" ON "public"."patients" USING "btree" ("tenant_id");



CREATE INDEX "idx_payment_transactions_created_desc" ON "public"."payment_transactions" USING "btree" ("created_at" DESC);



CREATE INDEX "idx_payment_transactions_method_status" ON "public"."payment_transactions" USING "btree" ("payment_method", "status");



CREATE INDEX "idx_payment_transactions_tenant_status" ON "public"."payment_transactions" USING "btree" ("tenant_id", "status") WHERE ("status" = ANY (ARRAY['PENDING'::"text", 'CONFIRMED'::"text"]));



CREATE INDEX "idx_quotes_patient_id" ON "public"."quotes" USING "btree" ("patient_id");



CREATE INDEX "idx_quotes_status" ON "public"."quotes" USING "btree" ("status");



CREATE INDEX "idx_quotes_tenant_id" ON "public"."quotes" USING "btree" ("tenant_id");



CREATE INDEX "idx_quotes_validity_date" ON "public"."quotes" USING "btree" ("validity_date");



CREATE INDEX "idx_reconciliation_suggestions_score" ON "public"."bank_reconciliation_suggestions" USING "btree" ("confidence_score" DESC);



CREATE INDEX "idx_reconciliation_suggestions_transaction" ON "public"."bank_reconciliation_suggestions" USING "btree" ("bank_transaction_id");



CREATE INDEX "idx_result_centers_tenant" ON "public"."result_centers" USING "btree" ("tenant_id");



CREATE INDEX "idx_service_classifications_tenant" ON "public"."service_classifications" USING "btree" ("tenant_id");



CREATE INDEX "idx_services_category" ON "public"."services" USING "btree" ("category");



CREATE INDEX "idx_services_specialty" ON "public"."services" USING "btree" ("specialty_category");



CREATE INDEX "idx_services_tenant_id" ON "public"."services" USING "btree" ("tenant_id");



CREATE INDEX "idx_services_tuss_code" ON "public"."services" USING "btree" ("tuss_code");



CREATE INDEX "idx_sped_exports_period" ON "public"."sped_ecd_exports" USING "btree" ("tenant_id", "reference_year", "reference_month");



CREATE INDEX "idx_sped_exports_status" ON "public"."sped_ecd_exports" USING "btree" ("status", "generated_at" DESC);



CREATE INDEX "idx_tax_periods_status" ON "public"."tax_periods" USING "btree" ("tenant_id", "status", "period_year" DESC);



CREATE INDEX "idx_templates_category" ON "public"."notification_templates" USING "btree" ("tenant_id", "category", "template_type");



CREATE INDEX "idx_tenant_certificates_tenant" ON "public"."tenant_certificates" USING "btree" ("tenant_id", "active");



CREATE INDEX "idx_tenant_certificates_validity" ON "public"."tenant_certificates" USING "btree" ("valid_until");



CREATE INDEX "idx_treatment_plans_assigned_secretary" ON "public"."treatment_plans" USING "btree" ("assigned_secretary_id", "quote_status") WHERE ("assigned_secretary_id" IS NOT NULL);



CREATE INDEX "idx_treatment_plans_patient_id" ON "public"."treatment_plans" USING "btree" ("patient_id");



CREATE INDEX "idx_treatment_plans_quote_dates" ON "public"."treatment_plans" USING "btree" ("quote_sent_at", "quote_responded_at") WHERE ("quote_sent_at" IS NOT NULL);



CREATE INDEX "idx_treatment_plans_quote_status_position" ON "public"."treatment_plans" USING "btree" ("tenant_id", "quote_status", "kanban_position") WHERE ("quote_status" IS NOT NULL);



CREATE INDEX "idx_treatment_plans_status" ON "public"."treatment_plans" USING "btree" ("status");



CREATE INDEX "idx_treatment_plans_tenant_id" ON "public"."treatment_plans" USING "btree" ("tenant_id");



CREATE INDEX "idx_wizard_atendimentos_dentist_id" ON "public"."wizard_atendimentos" USING "btree" ("dentist_id");



CREATE INDEX "idx_wizard_atendimentos_patient_id" ON "public"."wizard_atendimentos" USING "btree" ("patient_id");



CREATE INDEX "idx_wizard_atendimentos_status" ON "public"."wizard_atendimentos" USING "btree" ("status");



CREATE INDEX "idx_wizard_atendimentos_tenant_id" ON "public"."wizard_atendimentos" USING "btree" ("tenant_id");



CREATE INDEX "idx_wizard_avaliacoes_status" ON "public"."wizard_avaliacoes" USING "btree" ("status");



CREATE INDEX "idx_wizard_avaliacoes_tenant_id" ON "public"."wizard_avaliacoes" USING "btree" ("tenant_id");



CREATE INDEX "idx_wizard_avaliacoes_wizard_id" ON "public"."wizard_avaliacoes" USING "btree" ("wizard_id");



CREATE UNIQUE INDEX "uq_contract_addenda_seq" ON "public"."contract_addenda" USING "btree" ("tenant_id", "contract_id", "addendum_number");



CREATE UNIQUE INDEX "uq_contracts_number_tenant" ON "public"."contracts" USING "btree" ("tenant_id", "contract_number");



CREATE UNIQUE INDEX "uq_financial_categories_tenant_name" ON "public"."financial_categories" USING "btree" ("tenant_id", "name");



CREATE UNIQUE INDEX "uq_result_centers_code_tenant" ON "public"."result_centers" USING "btree" ("tenant_id", "code");



CREATE UNIQUE INDEX "uq_service_classification" ON "public"."service_classifications" USING "btree" ("tenant_id", "service_id");



CREATE OR REPLACE TRIGGER "audit_accounts_payable_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."accounts_payable" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "audit_accounts_receivable_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."accounts_receivable" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "audit_appointments_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."appointments" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "audit_patients_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."patients" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "audit_quotes_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."quotes" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "audit_treatment_plans_trigger" AFTER INSERT OR DELETE OR UPDATE ON "public"."treatment_plans" FOR EACH ROW EXECUTE FUNCTION "public"."log_audit_trigger"();



CREATE OR REPLACE TRIGGER "set_updated_at_contract_templates" BEFORE UPDATE ON "public"."contract_templates" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "set_updated_at_contracts" BEFORE UPDATE ON "public"."contracts" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "set_updated_at_result_centers" BEFORE UPDATE ON "public"."result_centers" FOR EACH ROW EXECUTE FUNCTION "public"."set_updated_at"();



CREATE OR REPLACE TRIGGER "trigger_notify_quote_status_change" AFTER UPDATE ON "public"."treatment_plans" FOR EACH ROW EXECUTE FUNCTION "public"."notify_quote_status_change"();



CREATE OR REPLACE TRIGGER "update_fichas_avaliacao_updated_at" BEFORE UPDATE ON "public"."fichas_avaliacao" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_installments_updated_at" BEFORE UPDATE ON "public"."installments" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_quotes_updated_at" BEFORE UPDATE ON "public"."quotes" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_services_updated_at" BEFORE UPDATE ON "public"."services" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_tenant_settings_updated_at" BEFORE UPDATE ON "public"."tenant_settings" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_treatment_plans_updated_at" BEFORE UPDATE ON "public"."treatment_plans" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_users_updated_at" BEFORE UPDATE ON "public"."users" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_wizard_atendimentos_updated_at" BEFORE UPDATE ON "public"."wizard_atendimentos" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



CREATE OR REPLACE TRIGGER "update_wizard_avaliacoes_updated_at" BEFORE UPDATE ON "public"."wizard_avaliacoes" FOR EACH ROW EXECUTE FUNCTION "public"."update_updated_at_column"();



ALTER TABLE ONLY "public"."account_balances"
    ADD CONSTRAINT "account_balances_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."account_balances"
    ADD CONSTRAINT "account_balances_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."account_balances"
    ADD CONSTRAINT "account_balances_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_generated_by_rule_id_fkey" FOREIGN KEY ("generated_by_rule_id") REFERENCES "public"."accounting_rules"("id");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_posted_by_fkey" FOREIGN KEY ("posted_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."accounting_entries"
    ADD CONSTRAINT "accounting_entries_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_account_id_fkey" FOREIGN KEY ("account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_accounting_entry_id_fkey" FOREIGN KEY ("accounting_entry_id") REFERENCES "public"."accounting_entries"("id");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."accounting_entry_lines"
    ADD CONSTRAINT "accounting_entry_lines_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."accounting_rules"
    ADD CONSTRAINT "accounting_rules_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."accounts_payable"
    ADD CONSTRAINT "accounts_payable_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."accounts_payable"
    ADD CONSTRAINT "accounts_payable_financial_category_id_fkey" FOREIGN KEY ("financial_category_id") REFERENCES "public"."financial_categories"("id");



ALTER TABLE ONLY "public"."accounts_payable"
    ADD CONSTRAINT "accounts_payable_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id");



ALTER TABLE ONLY "public"."accounts_payable"
    ADD CONSTRAINT "accounts_payable_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."accounts_receivable"
    ADD CONSTRAINT "accounts_receivable_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."accounts_receivable"
    ADD CONSTRAINT "accounts_receivable_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id");



ALTER TABLE ONLY "public"."accounts_receivable"
    ADD CONSTRAINT "accounts_receivable_financial_category_id_fkey" FOREIGN KEY ("financial_category_id") REFERENCES "public"."financial_categories"("id");



ALTER TABLE ONLY "public"."accounts_receivable"
    ADD CONSTRAINT "accounts_receivable_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."appointments"
    ADD CONSTRAINT "appointments_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."appointments"
    ADD CONSTRAINT "appointments_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."appointments"
    ADD CONSTRAINT "appointments_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."bank_accounts"
    ADD CONSTRAINT "bank_accounts_chart_account_id_fkey" FOREIGN KEY ("chart_account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."bank_accounts"
    ADD CONSTRAINT "bank_accounts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."bank_reconciliation_suggestions"
    ADD CONSTRAINT "bank_reconciliation_suggestions_bank_transaction_id_fkey" FOREIGN KEY ("bank_transaction_id") REFERENCES "public"."bank_transactions"("id");



ALTER TABLE ONLY "public"."bank_reconciliation_suggestions"
    ADD CONSTRAINT "bank_reconciliation_suggestions_processed_by_fkey" FOREIGN KEY ("processed_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."bank_reconciliation_suggestions"
    ADD CONSTRAINT "bank_reconciliation_suggestions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."bank_statement_imports"
    ADD CONSTRAINT "bank_statement_imports_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "public"."bank_accounts"("id");



ALTER TABLE ONLY "public"."bank_statement_imports"
    ADD CONSTRAINT "bank_statement_imports_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."bank_transactions"
    ADD CONSTRAINT "bank_transactions_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "public"."bank_accounts"("id");



ALTER TABLE ONLY "public"."bank_transactions"
    ADD CONSTRAINT "bank_transactions_import_id_fkey" FOREIGN KEY ("import_id") REFERENCES "public"."bank_statement_imports"("id");



ALTER TABLE ONLY "public"."bank_transactions"
    ADD CONSTRAINT "bank_transactions_reconciled_by_fkey" FOREIGN KEY ("reconciled_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."bank_transactions"
    ADD CONSTRAINT "bank_transactions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."chart_of_accounts"
    ADD CONSTRAINT "chart_of_accounts_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."chart_of_accounts"
    ADD CONSTRAINT "chart_of_accounts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."clinic_fiscal_settings"
    ADD CONSTRAINT "clinic_fiscal_settings_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."compliance_validations"
    ADD CONSTRAINT "compliance_validations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."compliance_validations"
    ADD CONSTRAINT "compliance_validations_validated_by_fkey" FOREIGN KEY ("validated_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."contract_addenda"
    ADD CONSTRAINT "contract_addenda_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."contract_signatures"
    ADD CONSTRAINT "contract_signatures_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_customer_id_fkey" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id");



ALTER TABLE ONLY "public"."contracts"
    ADD CONSTRAINT "contracts_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."cost_centers"
    ADD CONSTRAINT "cost_centers_parent_id_fkey" FOREIGN KEY ("parent_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."cost_centers"
    ADD CONSTRAINT "cost_centers_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_chart_account_id_fkey" FOREIGN KEY ("chart_account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."customers"
    ADD CONSTRAINT "customers_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."fichas_avaliacao"
    ADD CONSTRAINT "fichas_avaliacao_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."fichas_avaliacao"
    ADD CONSTRAINT "fichas_avaliacao_wizard_id_fkey" FOREIGN KEY ("wizard_id") REFERENCES "public"."wizard_avaliacoes"("id") ON DELETE SET NULL;



ALTER TABLE ONLY "public"."financial_categories"
    ADD CONSTRAINT "financial_categories_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."fiscal_compliance_checks"
    ADD CONSTRAINT "fiscal_compliance_checks_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."fiscal_obligations"
    ADD CONSTRAINT "fiscal_obligations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_import_id_fkey" FOREIGN KEY ("import_id") REFERENCES "public"."nfe_imports"("id");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_purchase_id_fkey" FOREIGN KEY ("purchase_id") REFERENCES "public"."purchase_orders"("id");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id");



ALTER TABLE ONLY "public"."imported_nfe"
    ADD CONSTRAINT "imported_nfe_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_account_payable_id_fkey" FOREIGN KEY ("account_payable_id") REFERENCES "public"."accounts_payable"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_account_receivable_id_fkey" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."accounts_receivable"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_bank_account_id_fkey" FOREIGN KEY ("bank_account_id") REFERENCES "public"."bank_accounts"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_contract_id_fkey" FOREIGN KEY ("contract_id") REFERENCES "public"."contracts"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id");



ALTER TABLE ONLY "public"."installments"
    ADD CONSTRAINT "installments_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."integration_configurations"
    ADD CONSTRAINT "integration_configurations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."intelligent_cache"
    ADD CONSTRAINT "intelligent_cache_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."internal_notifications"
    ADD CONSTRAINT "internal_notifications_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."internal_notifications"
    ADD CONSTRAINT "internal_notifications_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."inventory_items"
    ADD CONSTRAINT "inventory_items_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."item_fiscal_categories"
    ADD CONSTRAINT "item_fiscal_categories_cfop_compra_fkey" FOREIGN KEY ("cfop_compra") REFERENCES "public"."cfop_codes"("cfop_code");



ALTER TABLE ONLY "public"."item_fiscal_categories"
    ADD CONSTRAINT "item_fiscal_categories_cfop_venda_fkey" FOREIGN KEY ("cfop_venda") REFERENCES "public"."cfop_codes"("cfop_code");



ALTER TABLE ONLY "public"."item_fiscal_categories"
    ADD CONSTRAINT "item_fiscal_categories_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_accounting_entry_id_fkey" FOREIGN KEY ("accounting_entry_id") REFERENCES "public"."accounting_entries"("id");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_chart_account_id_fkey" FOREIGN KEY ("chart_account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."journal_entries"
    ADD CONSTRAINT "journal_entries_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."nfe_imports"
    ADD CONSTRAINT "nfe_imports_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."nfe_products"
    ADD CONSTRAINT "nfe_products_nfe_id_fkey" FOREIGN KEY ("nfe_id") REFERENCES "public"."imported_nfe"("id");



ALTER TABLE ONLY "public"."nfe_products"
    ADD CONSTRAINT "nfe_products_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."nfse_configurations"
    ADD CONSTRAINT "nfse_configurations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_account_receivable_id_fkey" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."accounts_receivable"("id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_certificate_id_fkey" FOREIGN KEY ("certificate_id") REFERENCES "public"."tenant_certificates"("id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id");



ALTER TABLE ONLY "public"."nfse_emissions"
    ADD CONSTRAINT "nfse_emissions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."notification_templates"
    ADD CONSTRAINT "notification_templates_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."notifications"
    ADD CONSTRAINT "notifications_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."odontogram_entries"
    ADD CONSTRAINT "odontogram_entries_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."odontogram_entries"
    ADD CONSTRAINT "odontogram_entries_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."odontogram_entries"
    ADD CONSTRAINT "odontogram_entries_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."patients"
    ADD CONSTRAINT "patients_responsible_id_fkey" FOREIGN KEY ("responsible_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."patients"
    ADD CONSTRAINT "patients_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."payment_gateway_configurations"
    ADD CONSTRAINT "payment_gateway_configurations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."payment_transactions"
    ADD CONSTRAINT "payment_transactions_account_receivable_id_fkey" FOREIGN KEY ("account_receivable_id") REFERENCES "public"."accounts_receivable"("id");



ALTER TABLE ONLY "public"."payment_transactions"
    ADD CONSTRAINT "payment_transactions_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."performance_metrics"
    ADD CONSTRAINT "performance_metrics_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id");



ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_cost_center_id_fkey" FOREIGN KEY ("cost_center_id") REFERENCES "public"."cost_centers"("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_created_by_fkey" FOREIGN KEY ("created_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_supplier_id_fkey" FOREIGN KEY ("supplier_id") REFERENCES "public"."suppliers"("id");



ALTER TABLE ONLY "public"."purchase_orders"
    ADD CONSTRAINT "purchase_orders_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."quote_items"
    ADD CONSTRAINT "quote_items_quote_id_fkey" FOREIGN KEY ("quote_id") REFERENCES "public"."quotes"("id");



ALTER TABLE ONLY "public"."quote_items"
    ADD CONSTRAINT "quote_items_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id");



ALTER TABLE ONLY "public"."quote_items"
    ADD CONSTRAINT "quote_items_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_professional_id_fkey" FOREIGN KEY ("professional_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."quotes"
    ADD CONSTRAINT "quotes_treatment_plan_id_fkey" FOREIGN KEY ("treatment_plan_id") REFERENCES "public"."treatment_plans"("id");



ALTER TABLE ONLY "public"."sefaz_configurations"
    ADD CONSTRAINT "sefaz_configurations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."service_classifications"
    ADD CONSTRAINT "service_classifications_result_center_id_fkey" FOREIGN KEY ("result_center_id") REFERENCES "public"."result_centers"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."service_material_composition"
    ADD CONSTRAINT "service_material_composition_inventory_item_id_fkey" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id");



ALTER TABLE ONLY "public"."service_material_composition"
    ADD CONSTRAINT "service_material_composition_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id");



ALTER TABLE ONLY "public"."service_material_composition"
    ADD CONSTRAINT "service_material_composition_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."services"
    ADD CONSTRAINT "services_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."sped_ecd_exports"
    ADD CONSTRAINT "sped_ecd_exports_certificate_id_fkey" FOREIGN KEY ("certificate_id") REFERENCES "public"."tenant_certificates"("id");



ALTER TABLE ONLY "public"."sped_ecd_exports"
    ADD CONSTRAINT "sped_ecd_exports_generated_by_fkey" FOREIGN KEY ("generated_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."sped_ecd_exports"
    ADD CONSTRAINT "sped_ecd_exports_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."suppliers"
    ADD CONSTRAINT "suppliers_chart_account_id_fkey" FOREIGN KEY ("chart_account_id") REFERENCES "public"."chart_of_accounts"("id");



ALTER TABLE ONLY "public"."suppliers"
    ADD CONSTRAINT "suppliers_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."tax_configurations"
    ADD CONSTRAINT "tax_configurations_cfop_code_fkey" FOREIGN KEY ("cfop_code") REFERENCES "public"."cfop_codes"("cfop_code");



ALTER TABLE ONLY "public"."tax_configurations"
    ADD CONSTRAINT "tax_configurations_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."tax_periods"
    ADD CONSTRAINT "tax_periods_closed_by_fkey" FOREIGN KEY ("closed_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."tax_periods"
    ADD CONSTRAINT "tax_periods_sped_ecd_export_id_fkey" FOREIGN KEY ("sped_ecd_export_id") REFERENCES "public"."sped_ecd_exports"("id");



ALTER TABLE ONLY "public"."tax_periods"
    ADD CONSTRAINT "tax_periods_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."tenant_certificates"
    ADD CONSTRAINT "tenant_certificates_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."tenant_settings"
    ADD CONSTRAINT "tenant_settings_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."treatment_plan_items"
    ADD CONSTRAINT "treatment_plan_items_service_id_fkey" FOREIGN KEY ("service_id") REFERENCES "public"."services"("id");



ALTER TABLE ONLY "public"."treatment_plan_items"
    ADD CONSTRAINT "treatment_plan_items_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."treatment_plan_items"
    ADD CONSTRAINT "treatment_plan_items_treatment_plan_id_fkey" FOREIGN KEY ("treatment_plan_id") REFERENCES "public"."treatment_plans"("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_approved_by_fkey" FOREIGN KEY ("approved_by") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_assigned_secretary_id_fkey" FOREIGN KEY ("assigned_secretary_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_dentist_id_fkey" FOREIGN KEY ("dentist_id") REFERENCES "public"."profiles"("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_patient_id_fkey" FOREIGN KEY ("patient_id") REFERENCES "public"."patients"("id");



ALTER TABLE ONLY "public"."treatment_plans"
    ADD CONSTRAINT "treatment_plans_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id");



ALTER TABLE ONLY "public"."users"
    ADD CONSTRAINT "users_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."wizard_atendimentos"
    ADD CONSTRAINT "wizard_atendimentos_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE CASCADE;



ALTER TABLE ONLY "public"."wizard_avaliacoes"
    ADD CONSTRAINT "wizard_avaliacoes_tenant_id_fkey" FOREIGN KEY ("tenant_id") REFERENCES "public"."tenants"("id") ON DELETE CASCADE;



CREATE POLICY "Tenant isolation" ON "public"."account_balances" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."accounting_entries" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."accounting_entry_lines" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."accounting_rules" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."accounts_payable" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."accounts_receivable" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."appointments" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."audit_logs" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."bank_accounts" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."bank_reconciliation_suggestions" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."bank_statement_imports" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."bank_transactions" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."chart_of_accounts" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."compliance_validations" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."contracts" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."cost_centers" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."customers" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."financial_categories" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."fiscal_obligations" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."imported_nfe" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."installments" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."integration_configurations" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."intelligent_cache" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."journal_entries" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."nfe_imports" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."nfe_products" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."notification_templates" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."notifications" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."odontogram_entries" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."patients" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."performance_metrics" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."profiles" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."purchase_orders" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."quote_items" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."quotes" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."sefaz_configurations" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."services" USING ((("tenant_id" = "public"."tenant_id"()) OR ("tenant_id" IS NULL)));



CREATE POLICY "Tenant isolation" ON "public"."sped_ecd_exports" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."suppliers" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."tax_periods" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."tenant_settings" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."tenants" USING (("id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."treatment_plan_items" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Tenant isolation" ON "public"."treatment_plans" USING (("tenant_id" = "public"."tenant_id"()));



CREATE POLICY "Users can delete their tenant fichas_avaliacao" ON "public"."fichas_avaliacao" FOR DELETE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can delete their tenant wizard_atendimentos" ON "public"."wizard_atendimentos" FOR DELETE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can delete their tenant wizard_avaliacoes" ON "public"."wizard_avaliacoes" FOR DELETE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can insert their tenant fichas_avaliacao" ON "public"."fichas_avaliacao" FOR INSERT TO "authenticated" WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can insert their tenant wizard_atendimentos" ON "public"."wizard_atendimentos" FOR INSERT TO "authenticated" WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can insert their tenant wizard_avaliacoes" ON "public"."wizard_avaliacoes" FOR INSERT TO "authenticated" WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can read own data" ON "public"."users" TO "authenticated" USING (("auth"."uid"() = "id"));



CREATE POLICY "Users can update their tenant fichas_avaliacao" ON "public"."fichas_avaliacao" FOR UPDATE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can update their tenant wizard_atendimentos" ON "public"."wizard_atendimentos" FOR UPDATE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can update their tenant wizard_avaliacoes" ON "public"."wizard_avaliacoes" FOR UPDATE TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can view their tenant fichas_avaliacao" ON "public"."fichas_avaliacao" FOR SELECT TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can view their tenant wizard_atendimentos" ON "public"."wizard_atendimentos" FOR SELECT TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "Users can view their tenant wizard_avaliacoes" ON "public"."wizard_avaliacoes" FOR SELECT TO "authenticated" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."account_balances" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."accounting_entries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."accounting_entry_lines" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."accounting_rules" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."accounts_payable" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."accounts_receivable" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."appointments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."audit_logs" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "audit_logs_tenant_isolation_insert" ON "public"."audit_logs" FOR INSERT WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "audit_logs_tenant_isolation_select" ON "public"."audit_logs" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."bank_accounts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."bank_reconciliation_suggestions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."bank_statement_imports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."bank_transactions" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."chart_of_accounts" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."compliance_validations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."contract_addenda" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contract_addenda_tenant_isolation_dml" ON "public"."contract_addenda" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "contract_addenda_tenant_isolation_select" ON "public"."contract_addenda" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."contract_signatures" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contract_signatures_tenant_isolation_dml" ON "public"."contract_signatures" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "contract_signatures_tenant_isolation_select" ON "public"."contract_signatures" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."contract_templates" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contract_templates_tenant_isolation_dml" ON "public"."contract_templates" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "contract_templates_tenant_isolation_select" ON "public"."contract_templates" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."contracts" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "contracts_tenant_isolation_dml" ON "public"."contracts" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "contracts_tenant_isolation_select" ON "public"."contracts" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."cost_centers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."customers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."fichas_avaliacao" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."financial_categories" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."fiscal_compliance_checks" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "fiscal_compliance_checks_tenant_isolation" ON "public"."fiscal_compliance_checks" USING (("tenant_id" = ("current_setting"('app.current_tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."fiscal_obligations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."imported_nfe" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."installments" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."integration_configurations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."intelligent_cache" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."journal_entries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."nfe_imports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."nfe_products" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."nfse_configurations" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "nfse_configurations_tenant_isolation" ON "public"."nfse_configurations" USING (("tenant_id" = ("current_setting"('app.current_tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."nfse_emissions" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "nfse_emissions_tenant_isolation" ON "public"."nfse_emissions" USING (("tenant_id" = ("current_setting"('app.current_tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."notification_templates" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."notifications" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."odontogram_entries" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."patients" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."performance_metrics" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."purchase_orders" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."quote_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."quotes" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."result_centers" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "result_centers_tenant_isolation_dml" ON "public"."result_centers" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "result_centers_tenant_isolation_select" ON "public"."result_centers" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."sefaz_configurations" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."service_classifications" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "service_classifications_tenant_isolation_dml" ON "public"."service_classifications" USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid")) WITH CHECK (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



CREATE POLICY "service_classifications_tenant_isolation_select" ON "public"."service_classifications" FOR SELECT USING (("tenant_id" = (("auth"."jwt"() ->> 'tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."services" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."sped_ecd_exports" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."suppliers" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tax_periods" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tenant_certificates" ENABLE ROW LEVEL SECURITY;


CREATE POLICY "tenant_certificates_tenant_isolation" ON "public"."tenant_certificates" USING (("tenant_id" = ("current_setting"('app.current_tenant_id'::"text"))::"uuid"));



ALTER TABLE "public"."tenant_settings" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."tenants" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."treatment_plan_items" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."treatment_plans" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."users" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."wizard_atendimentos" ENABLE ROW LEVEL SECURITY;


ALTER TABLE "public"."wizard_avaliacoes" ENABLE ROW LEVEL SECURITY;




ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";





GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";































































































































































GRANT ALL ON FUNCTION "public"."calculate_age"("birth_date" "date") TO "anon";
GRANT ALL ON FUNCTION "public"."calculate_age"("birth_date" "date") TO "authenticated";
GRANT ALL ON FUNCTION "public"."calculate_age"("birth_date" "date") TO "service_role";



GRANT ALL ON FUNCTION "public"."calculate_next_due_dates"() TO "anon";
GRANT ALL ON FUNCTION "public"."calculate_next_due_dates"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."calculate_next_due_dates"() TO "service_role";



GRANT ALL ON FUNCTION "public"."cleanup_expired_cache"() TO "anon";
GRANT ALL ON FUNCTION "public"."cleanup_expired_cache"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."cleanup_expired_cache"() TO "service_role";



GRANT ALL ON FUNCTION "public"."generate_sequence_number"("table_name" "text", "tenant_id" "uuid", "prefix" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."generate_sequence_number"("table_name" "text", "tenant_id" "uuid", "prefix" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."generate_sequence_number"("table_name" "text", "tenant_id" "uuid", "prefix" "text") TO "service_role";



GRANT ALL ON TABLE "public"."payment_gateway_configurations" TO "anon";
GRANT ALL ON TABLE "public"."payment_gateway_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."payment_gateway_configurations" TO "service_role";



GRANT ALL ON FUNCTION "public"."get_asaas_config"("p_tenant_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."get_asaas_config"("p_tenant_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_asaas_config"("p_tenant_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."get_user_profile"("user_id_param" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."get_user_profile"("user_id_param" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_user_profile"("user_id_param" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."invalidate_cache_by_table"("table_name" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."invalidate_cache_by_table"("table_name" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."invalidate_cache_by_table"("table_name" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."log_audit_trigger"() TO "anon";
GRANT ALL ON FUNCTION "public"."log_audit_trigger"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."log_audit_trigger"() TO "service_role";



GRANT ALL ON FUNCTION "public"."notify_quote_status_change"() TO "anon";
GRANT ALL ON FUNCTION "public"."notify_quote_status_change"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."notify_quote_status_change"() TO "service_role";



GRANT ALL ON FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."select_emission_engine"("p_tenant_id" "uuid", "p_valor_servico" numeric, "p_municipio_codigo" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "anon";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."set_updated_at"() TO "service_role";



GRANT ALL ON FUNCTION "public"."tenant_id"() TO "anon";
GRANT ALL ON FUNCTION "public"."tenant_id"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."tenant_id"() TO "service_role";



GRANT ALL ON FUNCTION "public"."update_account_balance"("p_tenant_id" "uuid", "p_account_id" "uuid", "p_cost_center_id" "uuid", "p_balance_date" "date", "p_debit_amount" numeric, "p_credit_amount" numeric, "p_balance_change" numeric) TO "anon";
GRANT ALL ON FUNCTION "public"."update_account_balance"("p_tenant_id" "uuid", "p_account_id" "uuid", "p_cost_center_id" "uuid", "p_balance_date" "date", "p_debit_amount" numeric, "p_credit_amount" numeric, "p_balance_change" numeric) TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_account_balance"("p_tenant_id" "uuid", "p_account_id" "uuid", "p_cost_center_id" "uuid", "p_balance_date" "date", "p_debit_amount" numeric, "p_credit_amount" numeric, "p_balance_change" numeric) TO "service_role";



GRANT ALL ON FUNCTION "public"."update_kanban_position"("p_treatment_plan_id" "uuid", "p_new_status" "text", "p_user_id" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."update_kanban_position"("p_treatment_plan_id" "uuid", "p_new_status" "text", "p_user_id" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_kanban_position"("p_treatment_plan_id" "uuid", "p_new_status" "text", "p_user_id" "uuid") TO "service_role";



GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "anon";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."update_updated_at_column"() TO "service_role";



GRANT ALL ON FUNCTION "public"."validate_cpf"("cpf_number" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."validate_cpf"("cpf_number" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."validate_cpf"("cpf_number" "text") TO "service_role";



GRANT ALL ON FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."verify_fiscal_compliance"("p_tenant_id" "uuid", "p_cnpj" "text") TO "service_role";


















GRANT ALL ON TABLE "public"."account_balances" TO "anon";
GRANT ALL ON TABLE "public"."account_balances" TO "authenticated";
GRANT ALL ON TABLE "public"."account_balances" TO "service_role";



GRANT ALL ON TABLE "public"."accounting_entries" TO "anon";
GRANT ALL ON TABLE "public"."accounting_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."accounting_entries" TO "service_role";



GRANT ALL ON TABLE "public"."accounting_entry_lines" TO "anon";
GRANT ALL ON TABLE "public"."accounting_entry_lines" TO "authenticated";
GRANT ALL ON TABLE "public"."accounting_entry_lines" TO "service_role";



GRANT ALL ON TABLE "public"."accounting_rules" TO "anon";
GRANT ALL ON TABLE "public"."accounting_rules" TO "authenticated";
GRANT ALL ON TABLE "public"."accounting_rules" TO "service_role";



GRANT ALL ON TABLE "public"."accounts_payable" TO "anon";
GRANT ALL ON TABLE "public"."accounts_payable" TO "authenticated";
GRANT ALL ON TABLE "public"."accounts_payable" TO "service_role";



GRANT ALL ON TABLE "public"."accounts_receivable" TO "anon";
GRANT ALL ON TABLE "public"."accounts_receivable" TO "authenticated";
GRANT ALL ON TABLE "public"."accounts_receivable" TO "service_role";



GRANT ALL ON TABLE "public"."appointments" TO "anon";
GRANT ALL ON TABLE "public"."appointments" TO "authenticated";
GRANT ALL ON TABLE "public"."appointments" TO "service_role";



GRANT ALL ON TABLE "public"."audit_logs" TO "anon";
GRANT ALL ON TABLE "public"."audit_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."audit_logs" TO "service_role";



GRANT ALL ON TABLE "public"."bancos_brasil" TO "anon";
GRANT ALL ON TABLE "public"."bancos_brasil" TO "authenticated";
GRANT ALL ON TABLE "public"."bancos_brasil" TO "service_role";



GRANT ALL ON TABLE "public"."bank_accounts" TO "anon";
GRANT ALL ON TABLE "public"."bank_accounts" TO "authenticated";
GRANT ALL ON TABLE "public"."bank_accounts" TO "service_role";



GRANT ALL ON TABLE "public"."bank_reconciliation_suggestions" TO "anon";
GRANT ALL ON TABLE "public"."bank_reconciliation_suggestions" TO "authenticated";
GRANT ALL ON TABLE "public"."bank_reconciliation_suggestions" TO "service_role";



GRANT ALL ON TABLE "public"."bank_statement_imports" TO "anon";
GRANT ALL ON TABLE "public"."bank_statement_imports" TO "authenticated";
GRANT ALL ON TABLE "public"."bank_statement_imports" TO "service_role";



GRANT ALL ON TABLE "public"."bank_transactions" TO "anon";
GRANT ALL ON TABLE "public"."bank_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."bank_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."brazilian_banks" TO "anon";
GRANT ALL ON TABLE "public"."brazilian_banks" TO "authenticated";
GRANT ALL ON TABLE "public"."brazilian_banks" TO "service_role";



GRANT ALL ON TABLE "public"."brazilian_cities_iss" TO "anon";
GRANT ALL ON TABLE "public"."brazilian_cities_iss" TO "authenticated";
GRANT ALL ON TABLE "public"."brazilian_cities_iss" TO "service_role";



GRANT ALL ON TABLE "public"."cfop_codes" TO "anon";
GRANT ALL ON TABLE "public"."cfop_codes" TO "authenticated";
GRANT ALL ON TABLE "public"."cfop_codes" TO "service_role";



GRANT ALL ON TABLE "public"."chart_of_accounts" TO "anon";
GRANT ALL ON TABLE "public"."chart_of_accounts" TO "authenticated";
GRANT ALL ON TABLE "public"."chart_of_accounts" TO "service_role";



GRANT ALL ON TABLE "public"."clinic_fiscal_settings" TO "anon";
GRANT ALL ON TABLE "public"."clinic_fiscal_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."clinic_fiscal_settings" TO "service_role";



GRANT ALL ON TABLE "public"."cnae_clinicas" TO "anon";
GRANT ALL ON TABLE "public"."cnae_clinicas" TO "authenticated";
GRANT ALL ON TABLE "public"."cnae_clinicas" TO "service_role";



GRANT ALL ON TABLE "public"."cnae_codes_clinicas" TO "anon";
GRANT ALL ON TABLE "public"."cnae_codes_clinicas" TO "authenticated";
GRANT ALL ON TABLE "public"."cnae_codes_clinicas" TO "service_role";



GRANT ALL ON TABLE "public"."compliance_validations" TO "anon";
GRANT ALL ON TABLE "public"."compliance_validations" TO "authenticated";
GRANT ALL ON TABLE "public"."compliance_validations" TO "service_role";



GRANT ALL ON TABLE "public"."contract_addenda" TO "anon";
GRANT ALL ON TABLE "public"."contract_addenda" TO "authenticated";
GRANT ALL ON TABLE "public"."contract_addenda" TO "service_role";



GRANT ALL ON TABLE "public"."contract_signatures" TO "anon";
GRANT ALL ON TABLE "public"."contract_signatures" TO "authenticated";
GRANT ALL ON TABLE "public"."contract_signatures" TO "service_role";



GRANT ALL ON TABLE "public"."contract_templates" TO "anon";
GRANT ALL ON TABLE "public"."contract_templates" TO "authenticated";
GRANT ALL ON TABLE "public"."contract_templates" TO "service_role";



GRANT ALL ON TABLE "public"."contracts" TO "anon";
GRANT ALL ON TABLE "public"."contracts" TO "authenticated";
GRANT ALL ON TABLE "public"."contracts" TO "service_role";



GRANT ALL ON TABLE "public"."cost_centers" TO "anon";
GRANT ALL ON TABLE "public"."cost_centers" TO "authenticated";
GRANT ALL ON TABLE "public"."cost_centers" TO "service_role";



GRANT ALL ON TABLE "public"."customers" TO "anon";
GRANT ALL ON TABLE "public"."customers" TO "authenticated";
GRANT ALL ON TABLE "public"."customers" TO "service_role";



GRANT ALL ON TABLE "public"."fichas_avaliacao" TO "anon";
GRANT ALL ON TABLE "public"."fichas_avaliacao" TO "authenticated";
GRANT ALL ON TABLE "public"."fichas_avaliacao" TO "service_role";



GRANT ALL ON TABLE "public"."financial_categories" TO "anon";
GRANT ALL ON TABLE "public"."financial_categories" TO "authenticated";
GRANT ALL ON TABLE "public"."financial_categories" TO "service_role";



GRANT ALL ON TABLE "public"."fiscal_compliance_checks" TO "anon";
GRANT ALL ON TABLE "public"."fiscal_compliance_checks" TO "authenticated";
GRANT ALL ON TABLE "public"."fiscal_compliance_checks" TO "service_role";



GRANT ALL ON TABLE "public"."fiscal_obligations" TO "anon";
GRANT ALL ON TABLE "public"."fiscal_obligations" TO "authenticated";
GRANT ALL ON TABLE "public"."fiscal_obligations" TO "service_role";



GRANT ALL ON TABLE "public"."imported_nfe" TO "anon";
GRANT ALL ON TABLE "public"."imported_nfe" TO "authenticated";
GRANT ALL ON TABLE "public"."imported_nfe" TO "service_role";



GRANT ALL ON TABLE "public"."installments" TO "anon";
GRANT ALL ON TABLE "public"."installments" TO "authenticated";
GRANT ALL ON TABLE "public"."installments" TO "service_role";



GRANT ALL ON TABLE "public"."integration_configurations" TO "anon";
GRANT ALL ON TABLE "public"."integration_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."integration_configurations" TO "service_role";



GRANT ALL ON TABLE "public"."intelligent_cache" TO "anon";
GRANT ALL ON TABLE "public"."intelligent_cache" TO "authenticated";
GRANT ALL ON TABLE "public"."intelligent_cache" TO "service_role";



GRANT ALL ON TABLE "public"."internal_notifications" TO "anon";
GRANT ALL ON TABLE "public"."internal_notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."internal_notifications" TO "service_role";



GRANT ALL ON TABLE "public"."inventory_items" TO "anon";
GRANT ALL ON TABLE "public"."inventory_items" TO "authenticated";
GRANT ALL ON TABLE "public"."inventory_items" TO "service_role";



GRANT ALL ON TABLE "public"."item_fiscal_categories" TO "anon";
GRANT ALL ON TABLE "public"."item_fiscal_categories" TO "authenticated";
GRANT ALL ON TABLE "public"."item_fiscal_categories" TO "service_role";



GRANT ALL ON TABLE "public"."journal_entries" TO "anon";
GRANT ALL ON TABLE "public"."journal_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."journal_entries" TO "service_role";



GRANT ALL ON TABLE "public"."patients" TO "anon";
GRANT ALL ON TABLE "public"."patients" TO "authenticated";
GRANT ALL ON TABLE "public"."patients" TO "service_role";



GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";



GRANT ALL ON TABLE "public"."treatment_plans" TO "anon";
GRANT ALL ON TABLE "public"."treatment_plans" TO "authenticated";
GRANT ALL ON TABLE "public"."treatment_plans" TO "service_role";



GRANT ALL ON TABLE "public"."kanban_quotes_view" TO "anon";
GRANT ALL ON TABLE "public"."kanban_quotes_view" TO "authenticated";
GRANT ALL ON TABLE "public"."kanban_quotes_view" TO "service_role";



GRANT ALL ON TABLE "public"."mei_federal_configuration" TO "anon";
GRANT ALL ON TABLE "public"."mei_federal_configuration" TO "authenticated";
GRANT ALL ON TABLE "public"."mei_federal_configuration" TO "service_role";



GRANT ALL ON TABLE "public"."municipios_iss" TO "anon";
GRANT ALL ON TABLE "public"."municipios_iss" TO "authenticated";
GRANT ALL ON TABLE "public"."municipios_iss" TO "service_role";



GRANT ALL ON TABLE "public"."ncm_codes_clinicas" TO "anon";
GRANT ALL ON TABLE "public"."ncm_codes_clinicas" TO "authenticated";
GRANT ALL ON TABLE "public"."ncm_codes_clinicas" TO "service_role";



GRANT ALL ON TABLE "public"."nfe_imports" TO "anon";
GRANT ALL ON TABLE "public"."nfe_imports" TO "authenticated";
GRANT ALL ON TABLE "public"."nfe_imports" TO "service_role";



GRANT ALL ON TABLE "public"."nfe_products" TO "anon";
GRANT ALL ON TABLE "public"."nfe_products" TO "authenticated";
GRANT ALL ON TABLE "public"."nfe_products" TO "service_role";



GRANT ALL ON TABLE "public"."nfse_autorizador_configurations" TO "anon";
GRANT ALL ON TABLE "public"."nfse_autorizador_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."nfse_autorizador_configurations" TO "service_role";



GRANT ALL ON TABLE "public"."nfse_configurations" TO "anon";
GRANT ALL ON TABLE "public"."nfse_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."nfse_configurations" TO "service_role";



GRANT ALL ON TABLE "public"."nfse_coverage_view" TO "anon";
GRANT ALL ON TABLE "public"."nfse_coverage_view" TO "authenticated";
GRANT ALL ON TABLE "public"."nfse_coverage_view" TO "service_role";



GRANT ALL ON TABLE "public"."nfse_emissions" TO "anon";
GRANT ALL ON TABLE "public"."nfse_emissions" TO "authenticated";
GRANT ALL ON TABLE "public"."nfse_emissions" TO "service_role";



GRANT ALL ON TABLE "public"."tenant_certificates" TO "anon";
GRANT ALL ON TABLE "public"."tenant_certificates" TO "authenticated";
GRANT ALL ON TABLE "public"."tenant_certificates" TO "service_role";



GRANT ALL ON TABLE "public"."nfse_dashboard_view" TO "anon";
GRANT ALL ON TABLE "public"."nfse_dashboard_view" TO "authenticated";
GRANT ALL ON TABLE "public"."nfse_dashboard_view" TO "service_role";



GRANT ALL ON TABLE "public"."notification_templates" TO "anon";
GRANT ALL ON TABLE "public"."notification_templates" TO "authenticated";
GRANT ALL ON TABLE "public"."notification_templates" TO "service_role";



GRANT ALL ON TABLE "public"."notifications" TO "anon";
GRANT ALL ON TABLE "public"."notifications" TO "authenticated";
GRANT ALL ON TABLE "public"."notifications" TO "service_role";



GRANT ALL ON TABLE "public"."odontogram_entries" TO "anon";
GRANT ALL ON TABLE "public"."odontogram_entries" TO "authenticated";
GRANT ALL ON TABLE "public"."odontogram_entries" TO "service_role";



GRANT ALL ON TABLE "public"."payment_transactions" TO "anon";
GRANT ALL ON TABLE "public"."payment_transactions" TO "authenticated";
GRANT ALL ON TABLE "public"."payment_transactions" TO "service_role";



GRANT ALL ON TABLE "public"."performance_metrics" TO "anon";
GRANT ALL ON TABLE "public"."performance_metrics" TO "authenticated";
GRANT ALL ON TABLE "public"."performance_metrics" TO "service_role";



GRANT ALL ON TABLE "public"."purchase_orders" TO "anon";
GRANT ALL ON TABLE "public"."purchase_orders" TO "authenticated";
GRANT ALL ON TABLE "public"."purchase_orders" TO "service_role";



GRANT ALL ON TABLE "public"."quote_items" TO "anon";
GRANT ALL ON TABLE "public"."quote_items" TO "authenticated";
GRANT ALL ON TABLE "public"."quote_items" TO "service_role";



GRANT ALL ON TABLE "public"."quotes" TO "anon";
GRANT ALL ON TABLE "public"."quotes" TO "authenticated";
GRANT ALL ON TABLE "public"."quotes" TO "service_role";



GRANT ALL ON TABLE "public"."result_centers" TO "anon";
GRANT ALL ON TABLE "public"."result_centers" TO "authenticated";
GRANT ALL ON TABLE "public"."result_centers" TO "service_role";



GRANT ALL ON TABLE "public"."sefaz_configurations" TO "anon";
GRANT ALL ON TABLE "public"."sefaz_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."sefaz_configurations" TO "service_role";



GRANT ALL ON TABLE "public"."service_classifications" TO "anon";
GRANT ALL ON TABLE "public"."service_classifications" TO "authenticated";
GRANT ALL ON TABLE "public"."service_classifications" TO "service_role";



GRANT ALL ON TABLE "public"."service_material_composition" TO "anon";
GRANT ALL ON TABLE "public"."service_material_composition" TO "authenticated";
GRANT ALL ON TABLE "public"."service_material_composition" TO "service_role";



GRANT ALL ON TABLE "public"."services" TO "anon";
GRANT ALL ON TABLE "public"."services" TO "authenticated";
GRANT ALL ON TABLE "public"."services" TO "service_role";



GRANT ALL ON TABLE "public"."sped_ecd_exports" TO "anon";
GRANT ALL ON TABLE "public"."sped_ecd_exports" TO "authenticated";
GRANT ALL ON TABLE "public"."sped_ecd_exports" TO "service_role";



GRANT ALL ON TABLE "public"."suppliers" TO "anon";
GRANT ALL ON TABLE "public"."suppliers" TO "authenticated";
GRANT ALL ON TABLE "public"."suppliers" TO "service_role";



GRANT ALL ON TABLE "public"."tax_configurations" TO "anon";
GRANT ALL ON TABLE "public"."tax_configurations" TO "authenticated";
GRANT ALL ON TABLE "public"."tax_configurations" TO "service_role";



GRANT ALL ON TABLE "public"."tax_periods" TO "anon";
GRANT ALL ON TABLE "public"."tax_periods" TO "authenticated";
GRANT ALL ON TABLE "public"."tax_periods" TO "service_role";



GRANT ALL ON TABLE "public"."tenant_settings" TO "anon";
GRANT ALL ON TABLE "public"."tenant_settings" TO "authenticated";
GRANT ALL ON TABLE "public"."tenant_settings" TO "service_role";



GRANT ALL ON TABLE "public"."tenants" TO "anon";
GRANT ALL ON TABLE "public"."tenants" TO "authenticated";
GRANT ALL ON TABLE "public"."tenants" TO "service_role";



GRANT ALL ON TABLE "public"."treatment_plan_items" TO "anon";
GRANT ALL ON TABLE "public"."treatment_plan_items" TO "authenticated";
GRANT ALL ON TABLE "public"."treatment_plan_items" TO "service_role";



GRANT ALL ON TABLE "public"."users" TO "anon";
GRANT ALL ON TABLE "public"."users" TO "authenticated";
GRANT ALL ON TABLE "public"."users" TO "service_role";



GRANT ALL ON TABLE "public"."wizard_atendimentos" TO "anon";
GRANT ALL ON TABLE "public"."wizard_atendimentos" TO "authenticated";
GRANT ALL ON TABLE "public"."wizard_atendimentos" TO "service_role";



GRANT ALL ON TABLE "public"."wizard_avaliacoes" TO "anon";
GRANT ALL ON TABLE "public"."wizard_avaliacoes" TO "authenticated";
GRANT ALL ON TABLE "public"."wizard_avaliacoes" TO "service_role";









ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS TO "service_role";






ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES TO "service_role";






























RESET ALL;
