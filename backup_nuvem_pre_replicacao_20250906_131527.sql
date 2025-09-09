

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




ALTER SCHEMA "public" OWNER TO "postgres";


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
    LANGUAGE "sql" STABLE
    AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,
    (auth.jwt() ->> 'tenant_id')::uuid
  )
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

SET default_tablespace = '';

SET default_table_access_method = "heap";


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
