--
-- PostgreSQL database dump
--

-- Dumped from database version 17.4
-- Dumped by pg_dump version 17.4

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

--
-- Name: _realtime; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA _realtime;


--
-- Name: auth; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA auth;


--
-- Name: extensions; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA extensions;


--
-- Name: graphql; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA graphql;


--
-- Name: graphql_public; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA graphql_public;


--
-- Name: pg_net; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_net WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_net; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pg_net IS 'Async HTTP';


--
-- Name: pgbouncer; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA pgbouncer;


--
-- Name: public; Type: SCHEMA; Schema: -; Owner: -
--

-- *not* creating schema, since initdb creates it


--
-- Name: realtime; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA realtime;


--
-- Name: storage; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA storage;


--
-- Name: supabase_functions; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA supabase_functions;


--
-- Name: supabase_migrations; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA supabase_migrations;


--
-- Name: vault; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA vault;


--
-- Name: pg_graphql; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_graphql WITH SCHEMA graphql;


--
-- Name: EXTENSION pg_graphql; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pg_graphql IS 'pg_graphql: GraphQL support';


--
-- Name: pg_stat_statements; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pg_stat_statements WITH SCHEMA extensions;


--
-- Name: EXTENSION pg_stat_statements; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pg_stat_statements IS 'track planning and execution statistics of all SQL statements executed';


--
-- Name: pgcrypto; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS pgcrypto WITH SCHEMA extensions;


--
-- Name: EXTENSION pgcrypto; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION pgcrypto IS 'cryptographic functions';


--
-- Name: supabase_vault; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS supabase_vault WITH SCHEMA vault;


--
-- Name: EXTENSION supabase_vault; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION supabase_vault IS 'Supabase Vault Extension';


--
-- Name: uuid-ossp; Type: EXTENSION; Schema: -; Owner: -
--

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA extensions;


--
-- Name: EXTENSION "uuid-ossp"; Type: COMMENT; Schema: -; Owner: -
--

COMMENT ON EXTENSION "uuid-ossp" IS 'generate universally unique identifiers (UUIDs)';


--
-- Name: aal_level; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.aal_level AS ENUM (
    'aal1',
    'aal2',
    'aal3'
);


--
-- Name: code_challenge_method; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.code_challenge_method AS ENUM (
    's256',
    'plain'
);


--
-- Name: factor_status; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.factor_status AS ENUM (
    'unverified',
    'verified'
);


--
-- Name: factor_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.factor_type AS ENUM (
    'totp',
    'webauthn',
    'phone'
);


--
-- Name: one_time_token_type; Type: TYPE; Schema: auth; Owner: -
--

CREATE TYPE auth.one_time_token_type AS ENUM (
    'confirmation_token',
    'reauthentication_token',
    'recovery_token',
    'email_change_token_new',
    'email_change_token_current',
    'phone_change_token'
);


--
-- Name: action; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.action AS ENUM (
    'INSERT',
    'UPDATE',
    'DELETE',
    'TRUNCATE',
    'ERROR'
);


--
-- Name: equality_op; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.equality_op AS ENUM (
    'eq',
    'neq',
    'lt',
    'lte',
    'gt',
    'gte',
    'in'
);


--
-- Name: user_defined_filter; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.user_defined_filter AS (
	column_name text,
	op realtime.equality_op,
	value text
);


--
-- Name: wal_column; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.wal_column AS (
	name text,
	type_name text,
	type_oid oid,
	value jsonb,
	is_pkey boolean,
	is_selectable boolean
);


--
-- Name: wal_rls; Type: TYPE; Schema: realtime; Owner: -
--

CREATE TYPE realtime.wal_rls AS (
	wal jsonb,
	is_rls_enabled boolean,
	subscription_ids uuid[],
	errors text[]
);


--
-- Name: email(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.email() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.email', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'email')
  )::text
$$;


--
-- Name: FUNCTION email(); Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON FUNCTION auth.email() IS 'Deprecated. Use auth.jwt() -> ''email'' instead.';


--
-- Name: jwt(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.jwt() RETURNS jsonb
    LANGUAGE sql STABLE
    AS $$
  select 
    coalesce(
        nullif(current_setting('request.jwt.claim', true), ''),
        nullif(current_setting('request.jwt.claims', true), '')
    )::jsonb
$$;


--
-- Name: role(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.role() RETURNS text
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.role', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'role')
  )::text
$$;


--
-- Name: FUNCTION role(); Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON FUNCTION auth.role() IS 'Deprecated. Use auth.jwt() -> ''role'' instead.';


--
-- Name: uid(); Type: FUNCTION; Schema: auth; Owner: -
--

CREATE FUNCTION auth.uid() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  select 
  coalesce(
    nullif(current_setting('request.jwt.claim.sub', true), ''),
    (nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'sub')
  )::uuid
$$;


--
-- Name: FUNCTION uid(); Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON FUNCTION auth.uid() IS 'Deprecated. Use auth.jwt() -> ''sub'' instead.';


--
-- Name: grant_pg_cron_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_cron_access() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF EXISTS (
    SELECT
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_cron'
  )
  THEN
    grant usage on schema cron to postgres with grant option;

    alter default privileges in schema cron grant all on tables to postgres with grant option;
    alter default privileges in schema cron grant all on functions to postgres with grant option;
    alter default privileges in schema cron grant all on sequences to postgres with grant option;

    alter default privileges for user supabase_admin in schema cron grant all
        on sequences to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on tables to postgres with grant option;
    alter default privileges for user supabase_admin in schema cron grant all
        on functions to postgres with grant option;

    grant all privileges on all tables in schema cron to postgres with grant option;
    revoke all on table cron.job from postgres;
    grant select on table cron.job to postgres with grant option;
  END IF;
END;
$$;


--
-- Name: FUNCTION grant_pg_cron_access(); Type: COMMENT; Schema: extensions; Owner: -
--

COMMENT ON FUNCTION extensions.grant_pg_cron_access() IS 'Grants access to pg_cron';


--
-- Name: grant_pg_graphql_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_graphql_access() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $_$
DECLARE
    func_is_graphql_resolve bool;
BEGIN
    func_is_graphql_resolve = (
        SELECT n.proname = 'resolve'
        FROM pg_event_trigger_ddl_commands() AS ev
        LEFT JOIN pg_catalog.pg_proc AS n
        ON ev.objid = n.oid
    );

    IF func_is_graphql_resolve
    THEN
        -- Update public wrapper to pass all arguments through to the pg_graphql resolve func
        DROP FUNCTION IF EXISTS graphql_public.graphql;
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language sql
        as $$
            select graphql.resolve(
                query := query,
                variables := coalesce(variables, '{}'),
                "operationName" := "operationName",
                extensions := extensions
            );
        $$;

        -- This hook executes when `graphql.resolve` is created. That is not necessarily the last
        -- function in the extension so we need to grant permissions on existing entities AND
        -- update default permissions to any others that are created after `graphql.resolve`
        grant usage on schema graphql to postgres, anon, authenticated, service_role;
        grant select on all tables in schema graphql to postgres, anon, authenticated, service_role;
        grant execute on all functions in schema graphql to postgres, anon, authenticated, service_role;
        grant all on all sequences in schema graphql to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on tables to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on functions to postgres, anon, authenticated, service_role;
        alter default privileges in schema graphql grant all on sequences to postgres, anon, authenticated, service_role;

        -- Allow postgres role to allow granting usage on graphql and graphql_public schemas to custom roles
        grant usage on schema graphql_public to postgres with grant option;
        grant usage on schema graphql to postgres with grant option;
    END IF;

END;
$_$;


--
-- Name: FUNCTION grant_pg_graphql_access(); Type: COMMENT; Schema: extensions; Owner: -
--

COMMENT ON FUNCTION extensions.grant_pg_graphql_access() IS 'Grants access to pg_graphql';


--
-- Name: grant_pg_net_access(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.grant_pg_net_access() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_event_trigger_ddl_commands() AS ev
    JOIN pg_extension AS ext
    ON ev.objid = ext.oid
    WHERE ext.extname = 'pg_net'
  )
  THEN
    GRANT USAGE ON SCHEMA net TO supabase_functions_admin, postgres, anon, authenticated, service_role;

    ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;
    ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SECURITY DEFINER;

    ALTER function net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;
    ALTER function net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) SET search_path = net;

    REVOKE ALL ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;
    REVOKE ALL ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) FROM PUBLIC;

    GRANT EXECUTE ON FUNCTION net.http_get(url text, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
    GRANT EXECUTE ON FUNCTION net.http_post(url text, body jsonb, params jsonb, headers jsonb, timeout_milliseconds integer) TO supabase_functions_admin, postgres, anon, authenticated, service_role;
  END IF;
END;
$$;


--
-- Name: FUNCTION grant_pg_net_access(); Type: COMMENT; Schema: extensions; Owner: -
--

COMMENT ON FUNCTION extensions.grant_pg_net_access() IS 'Grants access to pg_net';


--
-- Name: pgrst_ddl_watch(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.pgrst_ddl_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  cmd record;
BEGIN
  FOR cmd IN SELECT * FROM pg_event_trigger_ddl_commands()
  LOOP
    IF cmd.command_tag IN (
      'CREATE SCHEMA', 'ALTER SCHEMA'
    , 'CREATE TABLE', 'CREATE TABLE AS', 'SELECT INTO', 'ALTER TABLE'
    , 'CREATE FOREIGN TABLE', 'ALTER FOREIGN TABLE'
    , 'CREATE VIEW', 'ALTER VIEW'
    , 'CREATE MATERIALIZED VIEW', 'ALTER MATERIALIZED VIEW'
    , 'CREATE FUNCTION', 'ALTER FUNCTION'
    , 'CREATE TRIGGER'
    , 'CREATE TYPE', 'ALTER TYPE'
    , 'CREATE RULE'
    , 'COMMENT'
    )
    -- don't notify in case of CREATE TEMP table or other objects created on pg_temp
    AND cmd.schema_name is distinct from 'pg_temp'
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


--
-- Name: pgrst_drop_watch(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.pgrst_drop_watch() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
  obj record;
BEGIN
  FOR obj IN SELECT * FROM pg_event_trigger_dropped_objects()
  LOOP
    IF obj.object_type IN (
      'schema'
    , 'table'
    , 'foreign table'
    , 'view'
    , 'materialized view'
    , 'function'
    , 'trigger'
    , 'type'
    , 'rule'
    )
    AND obj.is_temporary IS false -- no pg_temp objects
    THEN
      NOTIFY pgrst, 'reload schema';
    END IF;
  END LOOP;
END; $$;


--
-- Name: set_graphql_placeholder(); Type: FUNCTION; Schema: extensions; Owner: -
--

CREATE FUNCTION extensions.set_graphql_placeholder() RETURNS event_trigger
    LANGUAGE plpgsql
    AS $_$
    DECLARE
    graphql_is_dropped bool;
    BEGIN
    graphql_is_dropped = (
        SELECT ev.schema_name = 'graphql_public'
        FROM pg_event_trigger_dropped_objects() AS ev
        WHERE ev.schema_name = 'graphql_public'
    );

    IF graphql_is_dropped
    THEN
        create or replace function graphql_public.graphql(
            "operationName" text default null,
            query text default null,
            variables jsonb default null,
            extensions jsonb default null
        )
            returns jsonb
            language plpgsql
        as $$
            DECLARE
                server_version float;
            BEGIN
                server_version = (SELECT (SPLIT_PART((select version()), ' ', 2))::float);

                IF server_version >= 14 THEN
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql extension is not enabled.'
                            )
                        )
                    );
                ELSE
                    RETURN jsonb_build_object(
                        'errors', jsonb_build_array(
                            jsonb_build_object(
                                'message', 'pg_graphql is only available on projects running Postgres 14 onwards.'
                            )
                        )
                    );
                END IF;
            END;
        $$;
    END IF;

    END;
$_$;


--
-- Name: FUNCTION set_graphql_placeholder(); Type: COMMENT; Schema: extensions; Owner: -
--

COMMENT ON FUNCTION extensions.set_graphql_placeholder() IS 'Reintroduces placeholder function for graphql_public.graphql';


--
-- Name: get_auth(text); Type: FUNCTION; Schema: pgbouncer; Owner: -
--

CREATE FUNCTION pgbouncer.get_auth(p_usename text) RETURNS TABLE(username text, password text)
    LANGUAGE plpgsql SECURITY DEFINER
    AS $_$
begin
    raise debug 'PgBouncer auth request: %', p_usename;

    return query
    select 
        rolname::text, 
        case when rolvaliduntil < now() 
            then null 
            else rolpassword::text 
        end 
    from pg_authid 
    where rolname=$1 and rolcanlogin;
end;
$_$;


--
-- Name: calculate_age(date); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.calculate_age(birth_date date) RETURNS integer
    LANGUAGE plpgsql
    AS $$
BEGIN
  RETURN EXTRACT(year FROM age(birth_date));
END;
$$;


--
-- Name: calculate_next_due_dates(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.calculate_next_due_dates() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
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


--
-- Name: cleanup_expired_cache(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.cleanup_expired_cache() RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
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


--
-- Name: generate_sequence_number(text, uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.generate_sequence_number(table_name text, tenant_id uuid, prefix text DEFAULT ''::text) RETURNS text
    LANGUAGE plpgsql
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


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: payment_gateway_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_gateway_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    provider text DEFAULT 'asaas'::text,
    api_key_sandbox text,
    api_key_production text,
    environment text DEFAULT 'sandbox'::text,
    webhook_url text,
    webhook_secret text DEFAULT (gen_random_uuid())::text,
    default_payment_methods text[] DEFAULT ARRAY['PIX'::text, 'BOLETO'::text, 'CREDIT_CARD'::text],
    auto_emit_nfse boolean DEFAULT false,
    pix_expires_minutes integer DEFAULT 60,
    boleto_expires_days integer DEFAULT 7,
    boleto_discount_days integer DEFAULT 0,
    boleto_discount_percentage numeric(5,2) DEFAULT 0,
    max_installments integer DEFAULT 12,
    min_installment_value numeric(10,2) DEFAULT 30.00,
    active boolean DEFAULT true,
    last_tested_at timestamp with time zone,
    test_results jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT payment_gateway_configurations_environment_check CHECK ((environment = ANY (ARRAY['sandbox'::text, 'production'::text]))),
    CONSTRAINT payment_gateway_configurations_provider_check CHECK ((provider = ANY (ARRAY['asaas'::text, 'stripe'::text, 'pagarme'::text, 'mercadopago'::text])))
);


--
-- Name: TABLE payment_gateway_configurations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.payment_gateway_configurations IS 'Configurações de gateways de pagamento por tenant. Suporta múltiplos providers (ASAAS, Stripe, etc.)';


--
-- Name: get_asaas_config(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_asaas_config(p_tenant_id uuid) RETURNS public.payment_gateway_configurations
    LANGUAGE plpgsql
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


--
-- Name: get_user_profile(uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.get_user_profile(user_id_param uuid) RETURNS json
    LANGUAGE plpgsql SECURITY DEFINER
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


--
-- Name: invalidate_cache_by_table(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.invalidate_cache_by_table(table_name text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
BEGIN
  UPDATE intelligent_cache
  SET expires_at = NOW() - INTERVAL '1 second'
  WHERE table_name = ANY(dependencies);
END;
$$;


--
-- Name: log_audit_trigger(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.log_audit_trigger() RETURNS trigger
    LANGUAGE plpgsql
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


--
-- Name: notify_quote_status_change(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.notify_quote_status_change() RETURNS trigger
    LANGUAGE plpgsql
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


--
-- Name: select_emission_engine(uuid, numeric, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.select_emission_engine(p_tenant_id uuid, p_valor_servico numeric, p_municipio_codigo text DEFAULT NULL::text) RETURNS text
    LANGUAGE plpgsql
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


--
-- Name: FUNCTION select_emission_engine(p_tenant_id uuid, p_valor_servico numeric, p_municipio_codigo text); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.select_emission_engine(p_tenant_id uuid, p_valor_servico numeric, p_municipio_codigo text) IS 'Seleção automática MEI vs ABRASF baseada em limites e configurações';


--
-- Name: set_updated_at(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.set_updated_at() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


--
-- Name: tenant_id(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.tenant_id() RETURNS uuid
    LANGUAGE sql STABLE
    AS $$
  SELECT COALESCE(
    (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,
    (auth.jwt() ->> 'tenant_id')::uuid,
    '00000000-0000-0000-0000-000000000001'::uuid
  )
$$;


--
-- Name: update_account_balance(uuid, uuid, uuid, date, numeric, numeric, numeric); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_account_balance(p_tenant_id uuid, p_account_id uuid, p_cost_center_id uuid, p_balance_date date, p_debit_amount numeric, p_credit_amount numeric, p_balance_change numeric) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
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


--
-- Name: update_kanban_position(uuid, text, uuid); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_kanban_position(p_treatment_plan_id uuid, p_new_status text, p_user_id uuid DEFAULT NULL::uuid) RETURNS void
    LANGUAGE plpgsql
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


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
  new.updated_at = now();
  return new;
end;
$$;


--
-- Name: validate_cpf(text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.validate_cpf(cpf_number text) RETURNS boolean
    LANGUAGE plpgsql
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


--
-- Name: verify_fiscal_compliance(uuid, text); Type: FUNCTION; Schema: public; Owner: -
--

CREATE FUNCTION public.verify_fiscal_compliance(p_tenant_id uuid, p_cnpj text) RETURNS boolean
    LANGUAGE plpgsql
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


--
-- Name: FUNCTION verify_fiscal_compliance(p_tenant_id uuid, p_cnpj text); Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON FUNCTION public.verify_fiscal_compliance(p_tenant_id uuid, p_cnpj text) IS 'Verificação automática Receita Federal com cache 30 dias';


--
-- Name: apply_rls(jsonb, integer); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.apply_rls(wal jsonb, max_record_bytes integer DEFAULT (1024 * 1024)) RETURNS SETOF realtime.wal_rls
    LANGUAGE plpgsql
    AS $$
declare
-- Regclass of the table e.g. public.notes
entity_ regclass = (quote_ident(wal ->> 'schema') || '.' || quote_ident(wal ->> 'table'))::regclass;

-- I, U, D, T: insert, update ...
action realtime.action = (
    case wal ->> 'action'
        when 'I' then 'INSERT'
        when 'U' then 'UPDATE'
        when 'D' then 'DELETE'
        else 'ERROR'
    end
);

-- Is row level security enabled for the table
is_rls_enabled bool = relrowsecurity from pg_class where oid = entity_;

subscriptions realtime.subscription[] = array_agg(subs)
    from
        realtime.subscription subs
    where
        subs.entity = entity_;

-- Subscription vars
roles regrole[] = array_agg(distinct us.claims_role::text)
    from
        unnest(subscriptions) us;

working_role regrole;
claimed_role regrole;
claims jsonb;

subscription_id uuid;
subscription_has_access bool;
visible_to_subscription_ids uuid[] = '{}';

-- structured info for wal's columns
columns realtime.wal_column[];
-- previous identity values for update/delete
old_columns realtime.wal_column[];

error_record_exceeds_max_size boolean = octet_length(wal::text) > max_record_bytes;

-- Primary jsonb output for record
output jsonb;

begin
perform set_config('role', null, true);

columns =
    array_agg(
        (
            x->>'name',
            x->>'type',
            x->>'typeoid',
            realtime.cast(
                (x->'value') #>> '{}',
                coalesce(
                    (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                    (x->>'type')::regtype
                )
            ),
            (pks ->> 'name') is not null,
            true
        )::realtime.wal_column
    )
    from
        jsonb_array_elements(wal -> 'columns') x
        left join jsonb_array_elements(wal -> 'pk') pks
            on (x ->> 'name') = (pks ->> 'name');

old_columns =
    array_agg(
        (
            x->>'name',
            x->>'type',
            x->>'typeoid',
            realtime.cast(
                (x->'value') #>> '{}',
                coalesce(
                    (x->>'typeoid')::regtype, -- null when wal2json version <= 2.4
                    (x->>'type')::regtype
                )
            ),
            (pks ->> 'name') is not null,
            true
        )::realtime.wal_column
    )
    from
        jsonb_array_elements(wal -> 'identity') x
        left join jsonb_array_elements(wal -> 'pk') pks
            on (x ->> 'name') = (pks ->> 'name');

for working_role in select * from unnest(roles) loop

    -- Update `is_selectable` for columns and old_columns
    columns =
        array_agg(
            (
                c.name,
                c.type_name,
                c.type_oid,
                c.value,
                c.is_pkey,
                pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
            )::realtime.wal_column
        )
        from
            unnest(columns) c;

    old_columns =
            array_agg(
                (
                    c.name,
                    c.type_name,
                    c.type_oid,
                    c.value,
                    c.is_pkey,
                    pg_catalog.has_column_privilege(working_role, entity_, c.name, 'SELECT')
                )::realtime.wal_column
            )
            from
                unnest(old_columns) c;

    if action <> 'DELETE' and count(1) = 0 from unnest(columns) c where c.is_pkey then
        return next (
            jsonb_build_object(
                'schema', wal ->> 'schema',
                'table', wal ->> 'table',
                'type', action
            ),
            is_rls_enabled,
            -- subscriptions is already filtered by entity
            (select array_agg(s.subscription_id) from unnest(subscriptions) as s where claims_role = working_role),
            array['Error 400: Bad Request, no primary key']
        )::realtime.wal_rls;

    -- The claims role does not have SELECT permission to the primary key of entity
    elsif action <> 'DELETE' and sum(c.is_selectable::int) <> count(1) from unnest(columns) c where c.is_pkey then
        return next (
            jsonb_build_object(
                'schema', wal ->> 'schema',
                'table', wal ->> 'table',
                'type', action
            ),
            is_rls_enabled,
            (select array_agg(s.subscription_id) from unnest(subscriptions) as s where claims_role = working_role),
            array['Error 401: Unauthorized']
        )::realtime.wal_rls;

    else
        output = jsonb_build_object(
            'schema', wal ->> 'schema',
            'table', wal ->> 'table',
            'type', action,
            'commit_timestamp', to_char(
                ((wal ->> 'timestamp')::timestamptz at time zone 'utc'),
                'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"'
            ),
            'columns', (
                select
                    jsonb_agg(
                        jsonb_build_object(
                            'name', pa.attname,
                            'type', pt.typname
                        )
                        order by pa.attnum asc
                    )
                from
                    pg_attribute pa
                    join pg_type pt
                        on pa.atttypid = pt.oid
                where
                    attrelid = entity_
                    and attnum > 0
                    and pg_catalog.has_column_privilege(working_role, entity_, pa.attname, 'SELECT')
            )
        )
        -- Add "record" key for insert and update
        || case
            when action in ('INSERT', 'UPDATE') then
                jsonb_build_object(
                    'record',
                    (
                        select
                            jsonb_object_agg(
                                -- if unchanged toast, get column name and value from old record
                                coalesce((c).name, (oc).name),
                                case
                                    when (c).name is null then (oc).value
                                    else (c).value
                                end
                            )
                        from
                            unnest(columns) c
                            full outer join unnest(old_columns) oc
                                on (c).name = (oc).name
                        where
                            coalesce((c).is_selectable, (oc).is_selectable)
                            and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                    )
                )
            else '{}'::jsonb
        end
        -- Add "old_record" key for update and delete
        || case
            when action = 'UPDATE' then
                jsonb_build_object(
                        'old_record',
                        (
                            select jsonb_object_agg((c).name, (c).value)
                            from unnest(old_columns) c
                            where
                                (c).is_selectable
                                and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                        )
                    )
            when action = 'DELETE' then
                jsonb_build_object(
                    'old_record',
                    (
                        select jsonb_object_agg((c).name, (c).value)
                        from unnest(old_columns) c
                        where
                            (c).is_selectable
                            and ( not error_record_exceeds_max_size or (octet_length((c).value::text) <= 64))
                            and ( not is_rls_enabled or (c).is_pkey ) -- if RLS enabled, we can't secure deletes so filter to pkey
                    )
                )
            else '{}'::jsonb
        end;

        -- Create the prepared statement
        if is_rls_enabled and action <> 'DELETE' then
            if (select 1 from pg_prepared_statements where name = 'walrus_rls_stmt' limit 1) > 0 then
                deallocate walrus_rls_stmt;
            end if;
            execute realtime.build_prepared_statement_sql('walrus_rls_stmt', entity_, columns);
        end if;

        visible_to_subscription_ids = '{}';

        for subscription_id, claims in (
                select
                    subs.subscription_id,
                    subs.claims
                from
                    unnest(subscriptions) subs
                where
                    subs.entity = entity_
                    and subs.claims_role = working_role
                    and (
                        realtime.is_visible_through_filters(columns, subs.filters)
                        or (
                          action = 'DELETE'
                          and realtime.is_visible_through_filters(old_columns, subs.filters)
                        )
                    )
        ) loop

            if not is_rls_enabled or action = 'DELETE' then
                visible_to_subscription_ids = visible_to_subscription_ids || subscription_id;
            else
                -- Check if RLS allows the role to see the record
                perform
                    -- Trim leading and trailing quotes from working_role because set_config
                    -- doesn't recognize the role as valid if they are included
                    set_config('role', trim(both '"' from working_role::text), true),
                    set_config('request.jwt.claims', claims::text, true);

                execute 'execute walrus_rls_stmt' into subscription_has_access;

                if subscription_has_access then
                    visible_to_subscription_ids = visible_to_subscription_ids || subscription_id;
                end if;
            end if;
        end loop;

        perform set_config('role', null, true);

        return next (
            output,
            is_rls_enabled,
            visible_to_subscription_ids,
            case
                when error_record_exceeds_max_size then array['Error 413: Payload Too Large']
                else '{}'
            end
        )::realtime.wal_rls;

    end if;
end loop;

perform set_config('role', null, true);
end;
$$;


--
-- Name: broadcast_changes(text, text, text, text, text, record, record, text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.broadcast_changes(topic_name text, event_name text, operation text, table_name text, table_schema text, new record, old record, level text DEFAULT 'ROW'::text) RETURNS void
    LANGUAGE plpgsql
    AS $$
DECLARE
    -- Declare a variable to hold the JSONB representation of the row
    row_data jsonb := '{}'::jsonb;
BEGIN
    IF level = 'STATEMENT' THEN
        RAISE EXCEPTION 'function can only be triggered for each row, not for each statement';
    END IF;
    -- Check the operation type and handle accordingly
    IF operation = 'INSERT' OR operation = 'UPDATE' OR operation = 'DELETE' THEN
        row_data := jsonb_build_object('old_record', OLD, 'record', NEW, 'operation', operation, 'table', table_name, 'schema', table_schema);
        PERFORM realtime.send (row_data, event_name, topic_name);
    ELSE
        RAISE EXCEPTION 'Unexpected operation type: %', operation;
    END IF;
EXCEPTION
    WHEN OTHERS THEN
        RAISE EXCEPTION 'Failed to process the row: %', SQLERRM;
END;

$$;


--
-- Name: build_prepared_statement_sql(text, regclass, realtime.wal_column[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.build_prepared_statement_sql(prepared_statement_name text, entity regclass, columns realtime.wal_column[]) RETURNS text
    LANGUAGE sql
    AS $$
      /*
      Builds a sql string that, if executed, creates a prepared statement to
      tests retrive a row from *entity* by its primary key columns.
      Example
          select realtime.build_prepared_statement_sql('public.notes', '{"id"}'::text[], '{"bigint"}'::text[])
      */
          select
      'prepare ' || prepared_statement_name || ' as
          select
              exists(
                  select
                      1
                  from
                      ' || entity || '
                  where
                      ' || string_agg(quote_ident(pkc.name) || '=' || quote_nullable(pkc.value #>> '{}') , ' and ') || '
              )'
          from
              unnest(columns) pkc
          where
              pkc.is_pkey
          group by
              entity
      $$;


--
-- Name: cast(text, regtype); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime."cast"(val text, type_ regtype) RETURNS jsonb
    LANGUAGE plpgsql IMMUTABLE
    AS $$
    declare
      res jsonb;
    begin
      execute format('select to_jsonb(%L::'|| type_::text || ')', val)  into res;
      return res;
    end
    $$;


--
-- Name: check_equality_op(realtime.equality_op, regtype, text, text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.check_equality_op(op realtime.equality_op, type_ regtype, val_1 text, val_2 text) RETURNS boolean
    LANGUAGE plpgsql IMMUTABLE
    AS $$
      /*
      Casts *val_1* and *val_2* as type *type_* and check the *op* condition for truthiness
      */
      declare
          op_symbol text = (
              case
                  when op = 'eq' then '='
                  when op = 'neq' then '!='
                  when op = 'lt' then '<'
                  when op = 'lte' then '<='
                  when op = 'gt' then '>'
                  when op = 'gte' then '>='
                  when op = 'in' then '= any'
                  else 'UNKNOWN OP'
              end
          );
          res boolean;
      begin
          execute format(
              'select %L::'|| type_::text || ' ' || op_symbol
              || ' ( %L::'
              || (
                  case
                      when op = 'in' then type_::text || '[]'
                      else type_::text end
              )
              || ')', val_1, val_2) into res;
          return res;
      end;
      $$;


--
-- Name: is_visible_through_filters(realtime.wal_column[], realtime.user_defined_filter[]); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.is_visible_through_filters(columns realtime.wal_column[], filters realtime.user_defined_filter[]) RETURNS boolean
    LANGUAGE sql IMMUTABLE
    AS $_$
    /*
    Should the record be visible (true) or filtered out (false) after *filters* are applied
    */
        select
            -- Default to allowed when no filters present
            $2 is null -- no filters. this should not happen because subscriptions has a default
            or array_length($2, 1) is null -- array length of an empty array is null
            or bool_and(
                coalesce(
                    realtime.check_equality_op(
                        op:=f.op,
                        type_:=coalesce(
                            col.type_oid::regtype, -- null when wal2json version <= 2.4
                            col.type_name::regtype
                        ),
                        -- cast jsonb to text
                        val_1:=col.value #>> '{}',
                        val_2:=f.value
                    ),
                    false -- if null, filter does not match
                )
            )
        from
            unnest(filters) f
            join unnest(columns) col
                on f.column_name = col.name;
    $_$;


--
-- Name: list_changes(name, name, integer, integer); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.list_changes(publication name, slot_name name, max_changes integer, max_record_bytes integer) RETURNS SETOF realtime.wal_rls
    LANGUAGE sql
    SET log_min_messages TO 'fatal'
    AS $$
      with pub as (
        select
          concat_ws(
            ',',
            case when bool_or(pubinsert) then 'insert' else null end,
            case when bool_or(pubupdate) then 'update' else null end,
            case when bool_or(pubdelete) then 'delete' else null end
          ) as w2j_actions,
          coalesce(
            string_agg(
              realtime.quote_wal2json(format('%I.%I', schemaname, tablename)::regclass),
              ','
            ) filter (where ppt.tablename is not null and ppt.tablename not like '% %'),
            ''
          ) w2j_add_tables
        from
          pg_publication pp
          left join pg_publication_tables ppt
            on pp.pubname = ppt.pubname
        where
          pp.pubname = publication
        group by
          pp.pubname
        limit 1
      ),
      w2j as (
        select
          x.*, pub.w2j_add_tables
        from
          pub,
          pg_logical_slot_get_changes(
            slot_name, null, max_changes,
            'include-pk', 'true',
            'include-transaction', 'false',
            'include-timestamp', 'true',
            'include-type-oids', 'true',
            'format-version', '2',
            'actions', pub.w2j_actions,
            'add-tables', pub.w2j_add_tables
          ) x
      )
      select
        xyz.wal,
        xyz.is_rls_enabled,
        xyz.subscription_ids,
        xyz.errors
      from
        w2j,
        realtime.apply_rls(
          wal := w2j.data::jsonb,
          max_record_bytes := max_record_bytes
        ) xyz(wal, is_rls_enabled, subscription_ids, errors)
      where
        w2j.w2j_add_tables <> ''
        and xyz.subscription_ids[1] is not null
    $$;


--
-- Name: quote_wal2json(regclass); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.quote_wal2json(entity regclass) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
      select
        (
          select string_agg('' || ch,'')
          from unnest(string_to_array(nsp.nspname::text, null)) with ordinality x(ch, idx)
          where
            not (x.idx = 1 and x.ch = '"')
            and not (
              x.idx = array_length(string_to_array(nsp.nspname::text, null), 1)
              and x.ch = '"'
            )
        )
        || '.'
        || (
          select string_agg('' || ch,'')
          from unnest(string_to_array(pc.relname::text, null)) with ordinality x(ch, idx)
          where
            not (x.idx = 1 and x.ch = '"')
            and not (
              x.idx = array_length(string_to_array(nsp.nspname::text, null), 1)
              and x.ch = '"'
            )
          )
      from
        pg_class pc
        join pg_namespace nsp
          on pc.relnamespace = nsp.oid
      where
        pc.oid = entity
    $$;


--
-- Name: send(jsonb, text, text, boolean); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.send(payload jsonb, event text, topic text, private boolean DEFAULT true) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  BEGIN
    -- Set the topic configuration
    EXECUTE format('SET LOCAL realtime.topic TO %L', topic);

    -- Attempt to insert the message
    INSERT INTO realtime.messages (payload, event, topic, private, extension)
    VALUES (payload, event, topic, private, 'broadcast');
  EXCEPTION
    WHEN OTHERS THEN
      -- Capture and notify the error
      PERFORM pg_notify(
          'realtime:system',
          jsonb_build_object(
              'error', SQLERRM,
              'function', 'realtime.send',
              'event', event,
              'topic', topic,
              'private', private
          )::text
      );
  END;
END;
$$;


--
-- Name: subscription_check_filters(); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.subscription_check_filters() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
    /*
    Validates that the user defined filters for a subscription:
    - refer to valid columns that the claimed role may access
    - values are coercable to the correct column type
    */
    declare
        col_names text[] = coalesce(
                array_agg(c.column_name order by c.ordinal_position),
                '{}'::text[]
            )
            from
                information_schema.columns c
            where
                format('%I.%I', c.table_schema, c.table_name)::regclass = new.entity
                and pg_catalog.has_column_privilege(
                    (new.claims ->> 'role'),
                    format('%I.%I', c.table_schema, c.table_name)::regclass,
                    c.column_name,
                    'SELECT'
                );
        filter realtime.user_defined_filter;
        col_type regtype;

        in_val jsonb;
    begin
        for filter in select * from unnest(new.filters) loop
            -- Filtered column is valid
            if not filter.column_name = any(col_names) then
                raise exception 'invalid column for filter %', filter.column_name;
            end if;

            -- Type is sanitized and safe for string interpolation
            col_type = (
                select atttypid::regtype
                from pg_catalog.pg_attribute
                where attrelid = new.entity
                      and attname = filter.column_name
            );
            if col_type is null then
                raise exception 'failed to lookup type for column %', filter.column_name;
            end if;

            -- Set maximum number of entries for in filter
            if filter.op = 'in'::realtime.equality_op then
                in_val = realtime.cast(filter.value, (col_type::text || '[]')::regtype);
                if coalesce(jsonb_array_length(in_val), 0) > 100 then
                    raise exception 'too many values for `in` filter. Maximum 100';
                end if;
            else
                -- raises an exception if value is not coercable to type
                perform realtime.cast(filter.value, col_type);
            end if;

        end loop;

        -- Apply consistent order to filters so the unique constraint on
        -- (subscription_id, entity, filters) can't be tricked by a different filter order
        new.filters = coalesce(
            array_agg(f order by f.column_name, f.op, f.value),
            '{}'
        ) from unnest(new.filters) f;

        return new;
    end;
    $$;


--
-- Name: to_regrole(text); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.to_regrole(role_name text) RETURNS regrole
    LANGUAGE sql IMMUTABLE
    AS $$ select role_name::regrole $$;


--
-- Name: topic(); Type: FUNCTION; Schema: realtime; Owner: -
--

CREATE FUNCTION realtime.topic() RETURNS text
    LANGUAGE sql STABLE
    AS $$
select nullif(current_setting('realtime.topic', true), '')::text;
$$;


--
-- Name: add_prefixes(text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.add_prefixes(_bucket_id text, _name text) RETURNS void
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
DECLARE
    prefixes text[];
BEGIN
    prefixes := "storage"."get_prefixes"("_name");

    IF array_length(prefixes, 1) > 0 THEN
        INSERT INTO storage.prefixes (name, bucket_id)
        SELECT UNNEST(prefixes) as name, "_bucket_id" ON CONFLICT DO NOTHING;
    END IF;
END;
$$;


--
-- Name: can_insert_object(text, text, uuid, jsonb); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.can_insert_object(bucketid text, name text, owner uuid, metadata jsonb) RETURNS void
    LANGUAGE plpgsql
    AS $$
BEGIN
  INSERT INTO "storage"."objects" ("bucket_id", "name", "owner", "metadata") VALUES (bucketid, name, owner, metadata);
  -- hack to rollback the successful insert
  RAISE sqlstate 'PT200' using
  message = 'ROLLBACK',
  detail = 'rollback successful insert';
END
$$;


--
-- Name: delete_prefix(text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.delete_prefix(_bucket_id text, _name text) RETURNS boolean
    LANGUAGE plpgsql SECURITY DEFINER
    AS $$
BEGIN
    -- Check if we can delete the prefix
    IF EXISTS(
        SELECT FROM "storage"."prefixes"
        WHERE "prefixes"."bucket_id" = "_bucket_id"
          AND level = "storage"."get_level"("_name") + 1
          AND "prefixes"."name" COLLATE "C" LIKE "_name" || '/%'
        LIMIT 1
    )
    OR EXISTS(
        SELECT FROM "storage"."objects"
        WHERE "objects"."bucket_id" = "_bucket_id"
          AND "storage"."get_level"("objects"."name") = "storage"."get_level"("_name") + 1
          AND "objects"."name" COLLATE "C" LIKE "_name" || '/%'
        LIMIT 1
    ) THEN
    -- There are sub-objects, skip deletion
    RETURN false;
    ELSE
        DELETE FROM "storage"."prefixes"
        WHERE "prefixes"."bucket_id" = "_bucket_id"
          AND level = "storage"."get_level"("_name")
          AND "prefixes"."name" = "_name";
        RETURN true;
    END IF;
END;
$$;


--
-- Name: delete_prefix_hierarchy_trigger(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.delete_prefix_hierarchy_trigger() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    prefix text;
BEGIN
    prefix := "storage"."get_prefix"(OLD."name");

    IF coalesce(prefix, '') != '' THEN
        PERFORM "storage"."delete_prefix"(OLD."bucket_id", prefix);
    END IF;

    RETURN OLD;
END;
$$;


--
-- Name: enforce_bucket_name_length(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.enforce_bucket_name_length() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
begin
    if length(new.name) > 100 then
        raise exception 'bucket name "%" is too long (% characters). Max is 100.', new.name, length(new.name);
    end if;
    return new;
end;
$$;


--
-- Name: extension(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.extension(name text) RETURNS text
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
    _filename text;
BEGIN
    SELECT string_to_array(name, '/') INTO _parts;
    SELECT _parts[array_length(_parts,1)] INTO _filename;
    RETURN reverse(split_part(reverse(_filename), '.', 1));
END
$$;


--
-- Name: filename(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.filename(name text) RETURNS text
    LANGUAGE plpgsql
    AS $$
DECLARE
_parts text[];
BEGIN
	select string_to_array(name, '/') into _parts;
	return _parts[array_length(_parts,1)];
END
$$;


--
-- Name: foldername(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.foldername(name text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE
    AS $$
DECLARE
    _parts text[];
BEGIN
    -- Split on "/" to get path segments
    SELECT string_to_array(name, '/') INTO _parts;
    -- Return everything except the last segment
    RETURN _parts[1 : array_length(_parts,1) - 1];
END
$$;


--
-- Name: get_level(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_level(name text) RETURNS integer
    LANGUAGE sql IMMUTABLE STRICT
    AS $$
SELECT array_length(string_to_array("name", '/'), 1);
$$;


--
-- Name: get_prefix(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_prefix(name text) RETURNS text
    LANGUAGE sql IMMUTABLE STRICT
    AS $_$
SELECT
    CASE WHEN strpos("name", '/') > 0 THEN
             regexp_replace("name", '[\/]{1}[^\/]+\/?$', '')
         ELSE
             ''
        END;
$_$;


--
-- Name: get_prefixes(text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_prefixes(name text) RETURNS text[]
    LANGUAGE plpgsql IMMUTABLE STRICT
    AS $$
DECLARE
    parts text[];
    prefixes text[];
    prefix text;
BEGIN
    -- Split the name into parts by '/'
    parts := string_to_array("name", '/');
    prefixes := '{}';

    -- Construct the prefixes, stopping one level below the last part
    FOR i IN 1..array_length(parts, 1) - 1 LOOP
            prefix := array_to_string(parts[1:i], '/');
            prefixes := array_append(prefixes, prefix);
    END LOOP;

    RETURN prefixes;
END;
$$;


--
-- Name: get_size_by_bucket(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.get_size_by_bucket() RETURNS TABLE(size bigint, bucket_id text)
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    return query
        select sum((metadata->>'size')::bigint) as size, obj.bucket_id
        from "storage".objects as obj
        group by obj.bucket_id;
END
$$;


--
-- Name: list_multipart_uploads_with_delimiter(text, text, text, integer, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.list_multipart_uploads_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, next_key_token text DEFAULT ''::text, next_upload_token text DEFAULT ''::text) RETURNS TABLE(key text, id text, created_at timestamp with time zone)
    LANGUAGE plpgsql
    AS $_$
BEGIN
    RETURN QUERY EXECUTE
        'SELECT DISTINCT ON(key COLLATE "C") * from (
            SELECT
                CASE
                    WHEN position($2 IN substring(key from length($1) + 1)) > 0 THEN
                        substring(key from 1 for length($1) + position($2 IN substring(key from length($1) + 1)))
                    ELSE
                        key
                END AS key, id, created_at
            FROM
                storage.s3_multipart_uploads
            WHERE
                bucket_id = $5 AND
                key ILIKE $1 || ''%'' AND
                CASE
                    WHEN $4 != '''' AND $6 = '''' THEN
                        CASE
                            WHEN position($2 IN substring(key from length($1) + 1)) > 0 THEN
                                substring(key from 1 for length($1) + position($2 IN substring(key from length($1) + 1))) COLLATE "C" > $4
                            ELSE
                                key COLLATE "C" > $4
                            END
                    ELSE
                        true
                END AND
                CASE
                    WHEN $6 != '''' THEN
                        id COLLATE "C" > $6
                    ELSE
                        true
                    END
            ORDER BY
                key COLLATE "C" ASC, created_at ASC) as e order by key COLLATE "C" LIMIT $3'
        USING prefix_param, delimiter_param, max_keys, next_key_token, bucket_id, next_upload_token;
END;
$_$;


--
-- Name: list_objects_with_delimiter(text, text, text, integer, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.list_objects_with_delimiter(bucket_id text, prefix_param text, delimiter_param text, max_keys integer DEFAULT 100, start_after text DEFAULT ''::text, next_token text DEFAULT ''::text) RETURNS TABLE(name text, id uuid, metadata jsonb, updated_at timestamp with time zone)
    LANGUAGE plpgsql
    AS $_$
BEGIN
    RETURN QUERY EXECUTE
        'SELECT DISTINCT ON(name COLLATE "C") * from (
            SELECT
                CASE
                    WHEN position($2 IN substring(name from length($1) + 1)) > 0 THEN
                        substring(name from 1 for length($1) + position($2 IN substring(name from length($1) + 1)))
                    ELSE
                        name
                END AS name, id, metadata, updated_at
            FROM
                storage.objects
            WHERE
                bucket_id = $5 AND
                name ILIKE $1 || ''%'' AND
                CASE
                    WHEN $6 != '''' THEN
                    name COLLATE "C" > $6
                ELSE true END
                AND CASE
                    WHEN $4 != '''' THEN
                        CASE
                            WHEN position($2 IN substring(name from length($1) + 1)) > 0 THEN
                                substring(name from 1 for length($1) + position($2 IN substring(name from length($1) + 1))) COLLATE "C" > $4
                            ELSE
                                name COLLATE "C" > $4
                            END
                    ELSE
                        true
                END
            ORDER BY
                name COLLATE "C" ASC) as e order by name COLLATE "C" LIMIT $3'
        USING prefix_param, delimiter_param, max_keys, next_token, bucket_id, start_after;
END;
$_$;


--
-- Name: objects_insert_prefix_trigger(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.objects_insert_prefix_trigger() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    PERFORM "storage"."add_prefixes"(NEW."bucket_id", NEW."name");
    NEW.level := "storage"."get_level"(NEW."name");

    RETURN NEW;
END;
$$;


--
-- Name: objects_update_prefix_trigger(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.objects_update_prefix_trigger() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
DECLARE
    old_prefixes TEXT[];
BEGIN
    -- Ensure this is an update operation and the name has changed
    IF TG_OP = 'UPDATE' AND (NEW."name" <> OLD."name" OR NEW."bucket_id" <> OLD."bucket_id") THEN
        -- Retrieve old prefixes
        old_prefixes := "storage"."get_prefixes"(OLD."name");

        -- Remove old prefixes that are only used by this object
        WITH all_prefixes as (
            SELECT unnest(old_prefixes) as prefix
        ),
        can_delete_prefixes as (
             SELECT prefix
             FROM all_prefixes
             WHERE NOT EXISTS (
                 SELECT 1 FROM "storage"."objects"
                 WHERE "bucket_id" = OLD."bucket_id"
                   AND "name" <> OLD."name"
                   AND "name" LIKE (prefix || '%')
             )
         )
        DELETE FROM "storage"."prefixes" WHERE name IN (SELECT prefix FROM can_delete_prefixes);

        -- Add new prefixes
        PERFORM "storage"."add_prefixes"(NEW."bucket_id", NEW."name");
    END IF;
    -- Set the new level
    NEW."level" := "storage"."get_level"(NEW."name");

    RETURN NEW;
END;
$$;


--
-- Name: operation(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.operation() RETURNS text
    LANGUAGE plpgsql STABLE
    AS $$
BEGIN
    RETURN current_setting('storage.operation', true);
END;
$$;


--
-- Name: prefixes_insert_trigger(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.prefixes_insert_trigger() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    PERFORM "storage"."add_prefixes"(NEW."bucket_id", NEW."name");
    RETURN NEW;
END;
$$;


--
-- Name: search(text, text, integer, integer, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb)
    LANGUAGE plpgsql
    AS $$
declare
    can_bypass_rls BOOLEAN;
begin
    SELECT rolbypassrls
    INTO can_bypass_rls
    FROM pg_roles
    WHERE rolname = coalesce(nullif(current_setting('role', true), 'none'), current_user);

    IF can_bypass_rls THEN
        RETURN QUERY SELECT * FROM storage.search_v1_optimised(prefix, bucketname, limits, levels, offsets, search, sortcolumn, sortorder);
    ELSE
        RETURN QUERY SELECT * FROM storage.search_legacy_v1(prefix, bucketname, limits, levels, offsets, search, sortcolumn, sortorder);
    END IF;
end;
$$;


--
-- Name: search_legacy_v1(text, text, integer, integer, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search_legacy_v1(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb)
    LANGUAGE plpgsql STABLE
    AS $_$
declare
    v_order_by text;
    v_sort_order text;
begin
    case
        when sortcolumn = 'name' then
            v_order_by = 'name';
        when sortcolumn = 'updated_at' then
            v_order_by = 'updated_at';
        when sortcolumn = 'created_at' then
            v_order_by = 'created_at';
        when sortcolumn = 'last_accessed_at' then
            v_order_by = 'last_accessed_at';
        else
            v_order_by = 'name';
        end case;

    case
        when sortorder = 'asc' then
            v_sort_order = 'asc';
        when sortorder = 'desc' then
            v_sort_order = 'desc';
        else
            v_sort_order = 'asc';
        end case;

    v_order_by = v_order_by || ' ' || v_sort_order;

    return query execute
        'with folders as (
           select path_tokens[$1] as folder
           from storage.objects
             where objects.name ilike $2 || $3 || ''%''
               and bucket_id = $4
               and array_length(objects.path_tokens, 1) <> $1
           group by folder
           order by folder ' || v_sort_order || '
     )
     (select folder as "name",
            null as id,
            null as updated_at,
            null as created_at,
            null as last_accessed_at,
            null as metadata from folders)
     union all
     (select path_tokens[$1] as "name",
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata
     from storage.objects
     where objects.name ilike $2 || $3 || ''%''
       and bucket_id = $4
       and array_length(objects.path_tokens, 1) = $1
     order by ' || v_order_by || ')
     limit $5
     offset $6' using levels, prefix, search, bucketname, limits, offsets;
end;
$_$;


--
-- Name: search_v1_optimised(text, text, integer, integer, integer, text, text, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search_v1_optimised(prefix text, bucketname text, limits integer DEFAULT 100, levels integer DEFAULT 1, offsets integer DEFAULT 0, search text DEFAULT ''::text, sortcolumn text DEFAULT 'name'::text, sortorder text DEFAULT 'asc'::text) RETURNS TABLE(name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, last_accessed_at timestamp with time zone, metadata jsonb)
    LANGUAGE plpgsql STABLE
    AS $_$
declare
    v_order_by text;
    v_sort_order text;
begin
    case
        when sortcolumn = 'name' then
            v_order_by = 'name';
        when sortcolumn = 'updated_at' then
            v_order_by = 'updated_at';
        when sortcolumn = 'created_at' then
            v_order_by = 'created_at';
        when sortcolumn = 'last_accessed_at' then
            v_order_by = 'last_accessed_at';
        else
            v_order_by = 'name';
        end case;

    case
        when sortorder = 'asc' then
            v_sort_order = 'asc';
        when sortorder = 'desc' then
            v_sort_order = 'desc';
        else
            v_sort_order = 'asc';
        end case;

    v_order_by = v_order_by || ' ' || v_sort_order;

    return query execute
        'with folders as (
           select (string_to_array(name, ''/''))[level] as name
           from storage.prefixes
             where lower(prefixes.name) like lower($2 || $3) || ''%''
               and bucket_id = $4
               and level = $1
           order by name ' || v_sort_order || '
     )
     (select name,
            null as id,
            null as updated_at,
            null as created_at,
            null as last_accessed_at,
            null as metadata from folders)
     union all
     (select path_tokens[level] as "name",
            id,
            updated_at,
            created_at,
            last_accessed_at,
            metadata
     from storage.objects
     where lower(objects.name) like lower($2 || $3) || ''%''
       and bucket_id = $4
       and level = $1
     order by ' || v_order_by || ')
     limit $5
     offset $6' using levels, prefix, search, bucketname, limits, offsets;
end;
$_$;


--
-- Name: search_v2(text, text, integer, integer, text); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.search_v2(prefix text, bucket_name text, limits integer DEFAULT 100, levels integer DEFAULT 1, start_after text DEFAULT ''::text) RETURNS TABLE(key text, name text, id uuid, updated_at timestamp with time zone, created_at timestamp with time zone, metadata jsonb)
    LANGUAGE plpgsql STABLE
    AS $_$
BEGIN
    RETURN query EXECUTE
        $sql$
        SELECT * FROM (
            (
                SELECT
                    split_part(name, '/', $4) AS key,
                    name || '/' AS name,
                    NULL::uuid AS id,
                    NULL::timestamptz AS updated_at,
                    NULL::timestamptz AS created_at,
                    NULL::jsonb AS metadata
                FROM storage.prefixes
                WHERE name COLLATE "C" LIKE $1 || '%'
                AND bucket_id = $2
                AND level = $4
                AND name COLLATE "C" > $5
                ORDER BY prefixes.name COLLATE "C" LIMIT $3
            )
            UNION ALL
            (SELECT split_part(name, '/', $4) AS key,
                name,
                id,
                updated_at,
                created_at,
                metadata
            FROM storage.objects
            WHERE name COLLATE "C" LIKE $1 || '%'
                AND bucket_id = $2
                AND level = $4
                AND name COLLATE "C" > $5
            ORDER BY name COLLATE "C" LIMIT $3)
        ) obj
        ORDER BY name COLLATE "C" LIMIT $3;
        $sql$
        USING prefix, bucket_name, limits, levels, start_after;
END;
$_$;


--
-- Name: update_updated_at_column(); Type: FUNCTION; Schema: storage; Owner: -
--

CREATE FUNCTION storage.update_updated_at_column() RETURNS trigger
    LANGUAGE plpgsql
    AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW; 
END;
$$;


--
-- Name: http_request(); Type: FUNCTION; Schema: supabase_functions; Owner: -
--

CREATE FUNCTION supabase_functions.http_request() RETURNS trigger
    LANGUAGE plpgsql SECURITY DEFINER
    SET search_path TO 'supabase_functions'
    AS $$
  DECLARE
    request_id bigint;
    payload jsonb;
    url text := TG_ARGV[0]::text;
    method text := TG_ARGV[1]::text;
    headers jsonb DEFAULT '{}'::jsonb;
    params jsonb DEFAULT '{}'::jsonb;
    timeout_ms integer DEFAULT 1000;
  BEGIN
    IF url IS NULL OR url = 'null' THEN
      RAISE EXCEPTION 'url argument is missing';
    END IF;

    IF method IS NULL OR method = 'null' THEN
      RAISE EXCEPTION 'method argument is missing';
    END IF;

    IF TG_ARGV[2] IS NULL OR TG_ARGV[2] = 'null' THEN
      headers = '{"Content-Type": "application/json"}'::jsonb;
    ELSE
      headers = TG_ARGV[2]::jsonb;
    END IF;

    IF TG_ARGV[3] IS NULL OR TG_ARGV[3] = 'null' THEN
      params = '{}'::jsonb;
    ELSE
      params = TG_ARGV[3]::jsonb;
    END IF;

    IF TG_ARGV[4] IS NULL OR TG_ARGV[4] = 'null' THEN
      timeout_ms = 1000;
    ELSE
      timeout_ms = TG_ARGV[4]::integer;
    END IF;

    CASE
      WHEN method = 'GET' THEN
        SELECT http_get INTO request_id FROM net.http_get(
          url,
          params,
          headers,
          timeout_ms
        );
      WHEN method = 'POST' THEN
        payload = jsonb_build_object(
          'old_record', OLD,
          'record', NEW,
          'type', TG_OP,
          'table', TG_TABLE_NAME,
          'schema', TG_TABLE_SCHEMA
        );

        SELECT http_post INTO request_id FROM net.http_post(
          url,
          payload,
          params,
          headers,
          timeout_ms
        );
      ELSE
        RAISE EXCEPTION 'method argument % is invalid', method;
    END CASE;

    INSERT INTO supabase_functions.hooks
      (hook_table_id, hook_name, request_id)
    VALUES
      (TG_RELID, TG_NAME, request_id);

    RETURN NEW;
  END
$$;


--
-- Name: extensions; Type: TABLE; Schema: _realtime; Owner: -
--

CREATE TABLE _realtime.extensions (
    id uuid NOT NULL,
    type text,
    settings jsonb,
    tenant_external_id text,
    inserted_at timestamp(0) without time zone NOT NULL,
    updated_at timestamp(0) without time zone NOT NULL
);


--
-- Name: schema_migrations; Type: TABLE; Schema: _realtime; Owner: -
--

CREATE TABLE _realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone
);


--
-- Name: tenants; Type: TABLE; Schema: _realtime; Owner: -
--

CREATE TABLE _realtime.tenants (
    id uuid NOT NULL,
    name text,
    external_id text,
    jwt_secret text,
    max_concurrent_users integer DEFAULT 200 NOT NULL,
    inserted_at timestamp(0) without time zone NOT NULL,
    updated_at timestamp(0) without time zone NOT NULL,
    max_events_per_second integer DEFAULT 100 NOT NULL,
    postgres_cdc_default text DEFAULT 'postgres_cdc_rls'::text,
    max_bytes_per_second integer DEFAULT 100000 NOT NULL,
    max_channels_per_client integer DEFAULT 100 NOT NULL,
    max_joins_per_second integer DEFAULT 500 NOT NULL,
    suspend boolean DEFAULT false,
    jwt_jwks jsonb,
    notify_private_alpha boolean DEFAULT false,
    private_only boolean DEFAULT false NOT NULL,
    migrations_ran integer DEFAULT 0
);


--
-- Name: audit_log_entries; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.audit_log_entries (
    instance_id uuid,
    id uuid NOT NULL,
    payload json,
    created_at timestamp with time zone,
    ip_address character varying(64) DEFAULT ''::character varying NOT NULL
);


--
-- Name: TABLE audit_log_entries; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.audit_log_entries IS 'Auth: Audit trail for user actions.';


--
-- Name: flow_state; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.flow_state (
    id uuid NOT NULL,
    user_id uuid,
    auth_code text NOT NULL,
    code_challenge_method auth.code_challenge_method NOT NULL,
    code_challenge text NOT NULL,
    provider_type text NOT NULL,
    provider_access_token text,
    provider_refresh_token text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    authentication_method text NOT NULL,
    auth_code_issued_at timestamp with time zone
);


--
-- Name: TABLE flow_state; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.flow_state IS 'stores metadata for pkce logins';


--
-- Name: identities; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.identities (
    provider_id text NOT NULL,
    user_id uuid NOT NULL,
    identity_data jsonb NOT NULL,
    provider text NOT NULL,
    last_sign_in_at timestamp with time zone,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    email text GENERATED ALWAYS AS (lower((identity_data ->> 'email'::text))) STORED,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: TABLE identities; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.identities IS 'Auth: Stores identities associated to a user.';


--
-- Name: COLUMN identities.email; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON COLUMN auth.identities.email IS 'Auth: Email is a generated column that references the optional email property in the identity_data';


--
-- Name: instances; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.instances (
    id uuid NOT NULL,
    uuid uuid,
    raw_base_config text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone
);


--
-- Name: TABLE instances; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.instances IS 'Auth: Manages users across multiple sites.';


--
-- Name: mfa_amr_claims; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_amr_claims (
    session_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    authentication_method text NOT NULL,
    id uuid NOT NULL
);


--
-- Name: TABLE mfa_amr_claims; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.mfa_amr_claims IS 'auth: stores authenticator method reference claims for multi factor authentication';


--
-- Name: mfa_challenges; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_challenges (
    id uuid NOT NULL,
    factor_id uuid NOT NULL,
    created_at timestamp with time zone NOT NULL,
    verified_at timestamp with time zone,
    ip_address inet NOT NULL,
    otp_code text,
    web_authn_session_data jsonb
);


--
-- Name: TABLE mfa_challenges; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.mfa_challenges IS 'auth: stores metadata about challenge requests made';


--
-- Name: mfa_factors; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.mfa_factors (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    friendly_name text,
    factor_type auth.factor_type NOT NULL,
    status auth.factor_status NOT NULL,
    created_at timestamp with time zone NOT NULL,
    updated_at timestamp with time zone NOT NULL,
    secret text,
    phone text,
    last_challenged_at timestamp with time zone,
    web_authn_credential jsonb,
    web_authn_aaguid uuid
);


--
-- Name: TABLE mfa_factors; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.mfa_factors IS 'auth: stores metadata about factors';


--
-- Name: one_time_tokens; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.one_time_tokens (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    token_type auth.one_time_token_type NOT NULL,
    token_hash text NOT NULL,
    relates_to text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    CONSTRAINT one_time_tokens_token_hash_check CHECK ((char_length(token_hash) > 0))
);


--
-- Name: refresh_tokens; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.refresh_tokens (
    instance_id uuid,
    id bigint NOT NULL,
    token character varying(255),
    user_id character varying(255),
    revoked boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    parent character varying(255),
    session_id uuid
);


--
-- Name: TABLE refresh_tokens; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.refresh_tokens IS 'Auth: Store of tokens used to refresh JWT tokens once they expire.';


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE; Schema: auth; Owner: -
--

CREATE SEQUENCE auth.refresh_tokens_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE OWNED BY; Schema: auth; Owner: -
--

ALTER SEQUENCE auth.refresh_tokens_id_seq OWNED BY auth.refresh_tokens.id;


--
-- Name: saml_providers; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.saml_providers (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    entity_id text NOT NULL,
    metadata_xml text NOT NULL,
    metadata_url text,
    attribute_mapping jsonb,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    name_id_format text,
    CONSTRAINT "entity_id not empty" CHECK ((char_length(entity_id) > 0)),
    CONSTRAINT "metadata_url not empty" CHECK (((metadata_url = NULL::text) OR (char_length(metadata_url) > 0))),
    CONSTRAINT "metadata_xml not empty" CHECK ((char_length(metadata_xml) > 0))
);


--
-- Name: TABLE saml_providers; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.saml_providers IS 'Auth: Manages SAML Identity Provider connections.';


--
-- Name: saml_relay_states; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.saml_relay_states (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    request_id text NOT NULL,
    for_email text,
    redirect_to text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    flow_state_id uuid,
    CONSTRAINT "request_id not empty" CHECK ((char_length(request_id) > 0))
);


--
-- Name: TABLE saml_relay_states; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.saml_relay_states IS 'Auth: Contains SAML Relay State information for each Service Provider initiated login.';


--
-- Name: schema_migrations; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.schema_migrations (
    version character varying(255) NOT NULL
);


--
-- Name: TABLE schema_migrations; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.schema_migrations IS 'Auth: Manages updates to the auth system.';


--
-- Name: sessions; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sessions (
    id uuid NOT NULL,
    user_id uuid NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    factor_id uuid,
    aal auth.aal_level,
    not_after timestamp with time zone,
    refreshed_at timestamp without time zone,
    user_agent text,
    ip inet,
    tag text
);


--
-- Name: TABLE sessions; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.sessions IS 'Auth: Stores session data associated to a user.';


--
-- Name: COLUMN sessions.not_after; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON COLUMN auth.sessions.not_after IS 'Auth: Not after is a nullable column that contains a timestamp after which the session should be regarded as expired.';


--
-- Name: sso_domains; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sso_domains (
    id uuid NOT NULL,
    sso_provider_id uuid NOT NULL,
    domain text NOT NULL,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT "domain not empty" CHECK ((char_length(domain) > 0))
);


--
-- Name: TABLE sso_domains; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.sso_domains IS 'Auth: Manages SSO email address domain mapping to an SSO Identity Provider.';


--
-- Name: sso_providers; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.sso_providers (
    id uuid NOT NULL,
    resource_id text,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    CONSTRAINT "resource_id not empty" CHECK (((resource_id = NULL::text) OR (char_length(resource_id) > 0)))
);


--
-- Name: TABLE sso_providers; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.sso_providers IS 'Auth: Manages SSO identity provider information; see saml_providers for SAML.';


--
-- Name: COLUMN sso_providers.resource_id; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON COLUMN auth.sso_providers.resource_id IS 'Auth: Uniquely identifies a SSO provider according to a user-chosen resource ID (case insensitive), useful in infrastructure as code.';


--
-- Name: users; Type: TABLE; Schema: auth; Owner: -
--

CREATE TABLE auth.users (
    instance_id uuid,
    id uuid NOT NULL,
    aud character varying(255),
    role character varying(255),
    email character varying(255),
    encrypted_password character varying(255),
    email_confirmed_at timestamp with time zone,
    invited_at timestamp with time zone,
    confirmation_token character varying(255),
    confirmation_sent_at timestamp with time zone,
    recovery_token character varying(255),
    recovery_sent_at timestamp with time zone,
    email_change_token_new character varying(255),
    email_change character varying(255),
    email_change_sent_at timestamp with time zone,
    last_sign_in_at timestamp with time zone,
    raw_app_meta_data jsonb,
    raw_user_meta_data jsonb,
    is_super_admin boolean,
    created_at timestamp with time zone,
    updated_at timestamp with time zone,
    phone text DEFAULT NULL::character varying,
    phone_confirmed_at timestamp with time zone,
    phone_change text DEFAULT ''::character varying,
    phone_change_token character varying(255) DEFAULT ''::character varying,
    phone_change_sent_at timestamp with time zone,
    confirmed_at timestamp with time zone GENERATED ALWAYS AS (LEAST(email_confirmed_at, phone_confirmed_at)) STORED,
    email_change_token_current character varying(255) DEFAULT ''::character varying,
    email_change_confirm_status smallint DEFAULT 0,
    banned_until timestamp with time zone,
    reauthentication_token character varying(255) DEFAULT ''::character varying,
    reauthentication_sent_at timestamp with time zone,
    is_sso_user boolean DEFAULT false NOT NULL,
    deleted_at timestamp with time zone,
    is_anonymous boolean DEFAULT false NOT NULL,
    CONSTRAINT users_email_change_confirm_status_check CHECK (((email_change_confirm_status >= 0) AND (email_change_confirm_status <= 2)))
);


--
-- Name: TABLE users; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON TABLE auth.users IS 'Auth: Stores user login data within a secure schema.';


--
-- Name: COLUMN users.is_sso_user; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON COLUMN auth.users.is_sso_user IS 'Auth: Set this column to true when the account comes from SSO. These accounts can have duplicate emails.';


--
-- Name: account_balances; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.account_balances (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    account_id uuid NOT NULL,
    cost_center_id uuid,
    balance_date date NOT NULL,
    beginning_balance numeric(12,2) DEFAULT 0,
    debit_total numeric(12,2) DEFAULT 0,
    credit_total numeric(12,2) DEFAULT 0,
    ending_balance numeric(12,2) DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE account_balances; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.account_balances IS 'Sprint 4: Saldos materializados para performance';


--
-- Name: accounting_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounting_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    entry_number character varying(50) NOT NULL,
    entry_date date NOT NULL,
    description text NOT NULL,
    total_debit numeric(12,2) NOT NULL,
    total_credit numeric(12,2) NOT NULL,
    entry_type text DEFAULT 'MANUAL'::text,
    source_type text,
    source_id uuid,
    status text DEFAULT 'RASCUNHO'::text,
    observations text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    source_reference_type text,
    source_reference_id uuid,
    generated_by_rule_id uuid,
    posted_at timestamp with time zone,
    posted_by uuid,
    CONSTRAINT accounting_entries_entry_type_check CHECK ((entry_type = ANY (ARRAY['MANUAL'::text, 'AUTOMATICO'::text, 'AJUSTE'::text, 'ENCERRAMENTO'::text]))),
    CONSTRAINT accounting_entries_status_check CHECK ((status = ANY (ARRAY['RASCUNHO'::text, 'CONFIRMADO'::text, 'CANCELADO'::text])))
);


--
-- Name: accounting_entry_lines; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounting_entry_lines (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    accounting_entry_id uuid NOT NULL,
    line_number integer NOT NULL,
    account_id uuid NOT NULL,
    cost_center_id uuid,
    debit_amount numeric(12,2) DEFAULT 0,
    credit_amount numeric(12,2) DEFAULT 0,
    line_description text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE accounting_entry_lines; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.accounting_entry_lines IS 'Sprint 4: Partidas dos lançamentos contábeis';


--
-- Name: accounting_rules; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounting_rules (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    trigger_event text NOT NULL,
    event_conditions jsonb DEFAULT '{}'::jsonb,
    rule_name text NOT NULL,
    rule_description text,
    journal_entries jsonb NOT NULL,
    active boolean DEFAULT true,
    priority integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE accounting_rules; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.accounting_rules IS 'Sprint 4: Regras de lançamento automático (De-Para)';


--
-- Name: accounts_payable; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounts_payable (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    supplier_id uuid,
    cost_center_id uuid,
    financial_category_id uuid,
    document_number character varying(50) NOT NULL,
    description text NOT NULL,
    total_amount numeric(12,2) NOT NULL,
    paid_amount numeric(12,2) DEFAULT 0,
    remaining_amount numeric(12,2) NOT NULL,
    installments_count integer DEFAULT 1,
    issue_date date NOT NULL,
    due_date date NOT NULL,
    status text DEFAULT 'PENDENTE'::text,
    observations text,
    tags jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT accounts_payable_status_check CHECK ((status = ANY (ARRAY['PENDENTE'::text, 'PARCIAL'::text, 'PAGO'::text, 'VENCIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: accounts_receivable; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.accounts_receivable (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    customer_id uuid,
    cost_center_id uuid,
    financial_category_id uuid,
    document_number character varying(50) NOT NULL,
    description text NOT NULL,
    total_amount numeric(12,2) NOT NULL,
    received_amount numeric(12,2) DEFAULT 0,
    remaining_amount numeric(12,2) NOT NULL,
    installments_count integer DEFAULT 1,
    issue_date date NOT NULL,
    due_date date NOT NULL,
    status text DEFAULT 'PENDENTE'::text,
    observations text,
    tags jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT accounts_receivable_status_check CHECK ((status = ANY (ARRAY['PENDENTE'::text, 'PARCIAL'::text, 'RECEBIDO'::text, 'VENCIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: appointments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.appointments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    dentist_id uuid NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    start_time timestamp with time zone NOT NULL,
    end_time timestamp with time zone NOT NULL,
    status text DEFAULT 'scheduled'::text,
    type text DEFAULT 'consultation'::text,
    room character varying(50),
    price numeric(10,2),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: audit_logs; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.audit_logs (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid,
    action text NOT NULL,
    table_name text NOT NULL,
    record_id uuid,
    old_values jsonb,
    new_values jsonb,
    ip_address text,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: bancos_brasil; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bancos_brasil (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo_bacen text NOT NULL,
    nome_banco text NOT NULL,
    nome_completo text,
    ispb text,
    tipo_instituicao text DEFAULT 'BANCO_COMERCIAL'::text,
    ativo boolean DEFAULT true,
    popular boolean DEFAULT false,
    digital boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: bank_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bank_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    chart_account_id uuid,
    name character varying(255) NOT NULL,
    bank_code character varying(3),
    bank_name character varying(255),
    agency character varying(10),
    account_number character varying(20),
    account_type text,
    initial_balance numeric(12,2) DEFAULT 0,
    current_balance numeric(12,2) DEFAULT 0,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    auto_import boolean DEFAULT false,
    ofx_import_enabled boolean DEFAULT true,
    last_statement_date date,
    last_reconciled_date date,
    CONSTRAINT bank_accounts_account_type_check CHECK ((account_type = ANY (ARRAY['CORRENTE'::text, 'POUPANCA'::text, 'APLICACAO'::text])))
);


--
-- Name: bank_reconciliation_suggestions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bank_reconciliation_suggestions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    bank_transaction_id uuid NOT NULL,
    suggested_entity_type text NOT NULL,
    suggested_entity_id uuid NOT NULL,
    confidence_score integer,
    match_criteria jsonb DEFAULT '{}'::jsonb,
    status text DEFAULT 'pending'::text,
    processed_at timestamp with time zone,
    processed_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT bank_reconciliation_suggestions_confidence_score_check CHECK (((confidence_score >= 0) AND (confidence_score <= 100))),
    CONSTRAINT bank_reconciliation_suggestions_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'accepted'::text, 'rejected'::text])))
);


--
-- Name: TABLE bank_reconciliation_suggestions; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.bank_reconciliation_suggestions IS 'Sprint 3: Sugestões automáticas de conciliação';


--
-- Name: bank_statement_imports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bank_statement_imports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    bank_account_id uuid NOT NULL,
    filename text NOT NULL,
    file_hash text NOT NULL,
    file_size integer NOT NULL,
    statement_start_date date NOT NULL,
    statement_end_date date NOT NULL,
    opening_balance numeric(12,2) NOT NULL,
    closing_balance numeric(12,2) NOT NULL,
    status text DEFAULT 'pending'::text,
    total_transactions integer DEFAULT 0,
    processed_transactions integer DEFAULT 0,
    matched_transactions integer DEFAULT 0,
    error_message text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT bank_statement_imports_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'processing'::text, 'completed'::text, 'error'::text])))
);


--
-- Name: TABLE bank_statement_imports; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.bank_statement_imports IS 'Sprint 3: Importações de extratos bancários OFX/CSV';


--
-- Name: bank_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.bank_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    bank_account_id uuid NOT NULL,
    import_id uuid NOT NULL,
    transaction_date date NOT NULL,
    value_date date NOT NULL,
    amount numeric(12,2) NOT NULL,
    transaction_type text NOT NULL,
    description text NOT NULL,
    memo text,
    reference_number text,
    reconciled boolean DEFAULT false,
    reconciled_at timestamp with time zone,
    reconciled_by uuid,
    matched_entity_type text,
    matched_entity_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT bank_transactions_matched_entity_type_check CHECK ((matched_entity_type = ANY (ARRAY['account_receivable'::text, 'account_payable'::text, 'manual_entry'::text]))),
    CONSTRAINT bank_transactions_transaction_type_check CHECK ((transaction_type = ANY (ARRAY['debit'::text, 'credit'::text])))
);


--
-- Name: TABLE bank_transactions; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.bank_transactions IS 'Sprint 3: Transações dos extratos bancários importados';


--
-- Name: brazilian_banks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.brazilian_banks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bank_code text NOT NULL,
    bank_name text NOT NULL,
    bank_full_name text,
    is_popular boolean DEFAULT false,
    is_digital boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: brazilian_cities_iss; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.brazilian_cities_iss (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ibge_code text NOT NULL,
    city_name text NOT NULL,
    state_code text NOT NULL,
    iss_rate numeric(5,4) DEFAULT 0.05,
    nfse_required boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: cfop_codes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cfop_codes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cfop_code text NOT NULL,
    description text NOT NULL,
    operation_type text NOT NULL,
    applies_to_services boolean DEFAULT true,
    generates_iss boolean DEFAULT false,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: chart_of_accounts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.chart_of_accounts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    code character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    type text DEFAULT 'ANALITICA'::text,
    nature text NOT NULL,
    class text NOT NULL,
    parent_id uuid,
    level integer DEFAULT 1,
    accepts_entry boolean DEFAULT true,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT chart_of_accounts_class_check CHECK ((class = ANY (ARRAY['ATIVO'::text, 'PASSIVO'::text, 'PATRIMONIO'::text, 'RECEITA'::text, 'DESPESA'::text]))),
    CONSTRAINT chart_of_accounts_nature_check CHECK ((nature = ANY (ARRAY['DEBITO'::text, 'CREDITO'::text]))),
    CONSTRAINT chart_of_accounts_type_check CHECK ((type = ANY (ARRAY['SINTETICA'::text, 'ANALITICA'::text])))
);


--
-- Name: clinic_fiscal_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clinic_fiscal_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cnpj text,
    inscricao_municipal text,
    cnae_principal text DEFAULT '8640-2/01'::text,
    cnae_descricao text DEFAULT 'Atividade odontológica com procedimentos cirúrgicos'::text,
    municipio_ibge_code text,
    municipio_nome text DEFAULT 'São Paulo'::text,
    uf text DEFAULT 'SP'::text,
    regime_tributario text DEFAULT 'SIMPLES_NACIONAL'::text,
    optante_simples boolean DEFAULT true,
    simples_anexo text DEFAULT 'III'::text,
    iss_aliquota numeric(5,4) DEFAULT 0.05,
    iss_retencao_obrigatoria boolean DEFAULT false,
    nfse_ambiente text DEFAULT 'HOMOLOGACAO'::text,
    nfse_certificado_path text,
    nfse_senha_certificado text,
    configuracao_completa boolean DEFAULT false,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT clinic_fiscal_settings_nfse_ambiente_check CHECK ((nfse_ambiente = ANY (ARRAY['HOMOLOGACAO'::text, 'PRODUCAO'::text]))),
    CONSTRAINT clinic_fiscal_settings_regime_tributario_check CHECK ((regime_tributario = ANY (ARRAY['MEI'::text, 'SIMPLES_NACIONAL'::text, 'LUCRO_PRESUMIDO'::text, 'LUCRO_REAL'::text]))),
    CONSTRAINT clinic_fiscal_settings_simples_anexo_check CHECK ((simples_anexo = ANY (ARRAY['I'::text, 'II'::text, 'III'::text, 'IV'::text, 'V'::text])))
);


--
-- Name: cnae_clinicas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cnae_clinicas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cnae_code text NOT NULL,
    cnae_description text NOT NULL,
    specialty_type text NOT NULL,
    simples_anexo text DEFAULT 'III'::text,
    iss_applies boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: cnae_codes_clinicas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cnae_codes_clinicas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    cnae_code text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    llc_code text,
    llc_description text,
    allows_mei boolean DEFAULT false,
    iss_rate_min numeric(5,4) DEFAULT 0.02,
    iss_rate_max numeric(5,4) DEFAULT 0.05,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: compliance_validations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.compliance_validations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    validation_type text NOT NULL,
    validation_name text NOT NULL,
    validation_period text NOT NULL,
    status text DEFAULT 'pending'::text,
    validation_result jsonb DEFAULT '{}'::jsonb,
    error_details text,
    recommendations text,
    confidence_score integer,
    critical_issues integer DEFAULT 0,
    warning_issues integer DEFAULT 0,
    validated_at timestamp with time zone DEFAULT now(),
    validated_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT compliance_validations_confidence_score_check CHECK (((confidence_score >= 0) AND (confidence_score <= 100))),
    CONSTRAINT compliance_validations_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'passed'::text, 'failed'::text, 'warning'::text])))
);


--
-- Name: TABLE compliance_validations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.compliance_validations IS 'Sprint 5: Validações de compliance fiscal';


--
-- Name: contract_addenda; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_addenda (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    contract_id uuid NOT NULL,
    addendum_number integer NOT NULL,
    type text NOT NULL,
    description text,
    content text,
    additional_services jsonb DEFAULT '[]'::jsonb NOT NULL,
    financial_changes jsonb DEFAULT '{}'::jsonb NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    approval_workflow jsonb DEFAULT '[]'::jsonb NOT NULL,
    auto_generate_financial boolean DEFAULT true NOT NULL,
    auto_generate_nf boolean DEFAULT false NOT NULL,
    cost_center_id uuid,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    effective_date date DEFAULT now() NOT NULL,
    signed_at timestamp with time zone,
    CONSTRAINT contract_addenda_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'pending_approval'::text, 'approved'::text, 'signed'::text, 'active'::text]))),
    CONSTRAINT contract_addenda_type_check CHECK ((type = ANY (ARRAY['service_addition'::text, 'payment_change'::text, 'schedule_change'::text, 'scope_change'::text])))
);


--
-- Name: contract_signatures; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_signatures (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    contract_id uuid NOT NULL,
    signer_type text NOT NULL,
    signer_id uuid NOT NULL,
    signature_method text NOT NULL,
    signed_at timestamp with time zone,
    ip_address text,
    geolocation text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT contract_signatures_signature_method_check CHECK ((signature_method = ANY (ARRAY['d4sign'::text, 'govbr'::text, 'digital_certificate'::text]))),
    CONSTRAINT contract_signatures_signer_type_check CHECK ((signer_type = ANY (ARRAY['clinic'::text, 'patient'::text, 'professional'::text, 'witness'::text])))
);


--
-- Name: contract_templates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contract_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name text NOT NULL,
    specialty text NOT NULL,
    version text DEFAULT '1'::text NOT NULL,
    content text NOT NULL,
    variables jsonb DEFAULT '[]'::jsonb NOT NULL,
    legal_basis jsonb DEFAULT '[]'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    updated_at timestamp with time zone DEFAULT now() NOT NULL,
    CONSTRAINT contract_templates_specialty_check CHECK ((specialty = ANY (ARRAY['odontologia'::text, 'medicina'::text, 'fisioterapia'::text, 'fonoaudiologia'::text, 'radiologia'::text])))
);


--
-- Name: contracts; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contracts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    customer_id uuid,
    template_id uuid,
    contract_number character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    content text NOT NULL,
    total_value numeric(12,2),
    start_date date,
    end_date date,
    status text DEFAULT 'RASCUNHO'::text,
    variables_data jsonb,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    contract_type text DEFAULT 'MACRO'::text,
    parent_contract_id uuid,
    patient_id uuid,
    total_procedures integer DEFAULT 0,
    completed_procedures integer DEFAULT 0,
    CONSTRAINT contracts_status_check CHECK ((status = ANY (ARRAY['RASCUNHO'::text, 'ENVIADO'::text, 'ASSINADO'::text, 'CANCELADO'::text, 'ENCERRADO'::text])))
);


--
-- Name: cost_centers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.cost_centers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    code character varying(20) NOT NULL,
    name character varying(255) NOT NULL,
    description text,
    parent_id uuid,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: customers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.customers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    chart_account_id uuid,
    name character varying(255) NOT NULL,
    document character varying(14) NOT NULL,
    document_type text NOT NULL,
    email character varying(255),
    phone character varying(20),
    address jsonb,
    credit_limit numeric(12,2) DEFAULT 0,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT customers_document_type_check CHECK ((document_type = ANY (ARRAY['CPF'::text, 'CNPJ'::text])))
);


--
-- Name: fichas_avaliacao; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fichas_avaliacao (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    dentist_id uuid NOT NULL,
    wizard_id uuid,
    evaluation_date date DEFAULT CURRENT_DATE NOT NULL,
    evaluation_type text DEFAULT 'initial'::text NOT NULL,
    chief_complaint text,
    medical_history text,
    allergies text,
    medications text,
    previous_treatments text,
    family_history text,
    social_history text,
    clinical_findings text,
    diagnosis text,
    treatment_plan text,
    urgency_level text DEFAULT 'medium'::text NOT NULL,
    follow_up_needed boolean DEFAULT false,
    follow_up_date date,
    notes text,
    status text DEFAULT 'active'::text NOT NULL,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT fichas_avaliacao_evaluation_type_check CHECK ((evaluation_type = ANY (ARRAY['initial'::text, 'follow_up'::text, 'emergency'::text, 'routine'::text]))),
    CONSTRAINT fichas_avaliacao_status_check CHECK ((status = ANY (ARRAY['active'::text, 'completed'::text, 'cancelled'::text]))),
    CONSTRAINT fichas_avaliacao_urgency_level_check CHECK ((urgency_level = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text, 'emergency'::text])))
);


--
-- Name: TABLE fichas_avaliacao; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.fichas_avaliacao IS 'Armazena fichas de avaliação clínica estruturadas';


--
-- Name: COLUMN fichas_avaliacao.evaluation_type; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.fichas_avaliacao.evaluation_type IS 'Tipo de avaliação: initial, follow_up, emergency, routine';


--
-- Name: COLUMN fichas_avaliacao.urgency_level; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.fichas_avaliacao.urgency_level IS 'Nível de urgência: low, medium, high, emergency';


--
-- Name: COLUMN fichas_avaliacao.follow_up_needed; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.fichas_avaliacao.follow_up_needed IS 'Indica se é necessário retorno';


--
-- Name: financial_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.financial_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name character varying(255) NOT NULL,
    type text NOT NULL,
    description text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT financial_categories_type_check CHECK ((type = ANY (ARRAY['RECEITA'::text, 'DESPESA'::text])))
);


--
-- Name: fiscal_compliance_checks; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fiscal_compliance_checks (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cnpj text NOT NULL,
    situacao_fiscal text,
    regime_tributario text,
    natureza_juridica text,
    mei boolean DEFAULT false,
    is_compliant boolean DEFAULT false,
    compliance_issues jsonb DEFAULT '[]'::jsonb,
    api_response jsonb,
    api_success boolean DEFAULT false,
    checked_at timestamp with time zone DEFAULT now(),
    valid_until timestamp with time zone DEFAULT (now() + '30 days'::interval),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: fiscal_obligations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.fiscal_obligations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    obligation_type text NOT NULL,
    obligation_name text NOT NULL,
    obligation_description text,
    frequency text NOT NULL,
    due_day integer NOT NULL,
    due_month integer,
    active boolean DEFAULT true,
    auto_generate boolean DEFAULT false,
    last_generated_period text,
    last_generated_at timestamp with time zone,
    next_due_date date,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT fiscal_obligations_frequency_check CHECK ((frequency = ANY (ARRAY['monthly'::text, 'quarterly'::text, 'annual'::text])))
);


--
-- Name: TABLE fiscal_obligations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.fiscal_obligations IS 'Sprint 5: Calendário de obrigações fiscais brasileiras';


--
-- Name: imported_nfe; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.imported_nfe (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    import_id uuid NOT NULL,
    nfe_key text NOT NULL,
    nfe_number text NOT NULL,
    nfe_series text NOT NULL,
    emission_date date NOT NULL,
    supplier_cnpj text NOT NULL,
    supplier_name text NOT NULL,
    supplier_id uuid,
    total_value numeric(12,2) NOT NULL,
    icms_value numeric(12,2) DEFAULT 0,
    ipi_value numeric(12,2) DEFAULT 0,
    processed boolean DEFAULT false,
    purchase_created boolean DEFAULT false,
    purchase_id uuid,
    xml_content text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE imported_nfe; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.imported_nfe IS 'Sprint 3: NFe importadas automaticamente';


--
-- Name: installments; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.installments (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    account_receivable_id uuid,
    account_payable_id uuid,
    quote_id uuid,
    contract_id uuid,
    installment_number integer NOT NULL,
    total_installments integer NOT NULL,
    original_amount numeric(12,2) NOT NULL,
    interest_amount numeric(12,2) DEFAULT 0,
    penalty_amount numeric(12,2) DEFAULT 0,
    discount_amount numeric(12,2) DEFAULT 0,
    paid_amount numeric(12,2) DEFAULT 0,
    remaining_amount numeric(12,2) NOT NULL,
    due_date date NOT NULL,
    payment_date date,
    status text DEFAULT 'PENDENTE'::text,
    payment_method text,
    bank_account_id uuid,
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT installments_status_check CHECK ((status = ANY (ARRAY['PENDENTE'::text, 'PAGO'::text, 'VENCIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: integration_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.integration_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    integration_type text NOT NULL,
    integration_name text NOT NULL,
    api_credentials jsonb NOT NULL,
    api_settings jsonb DEFAULT '{}'::jsonb,
    active boolean DEFAULT true,
    last_test_at timestamp with time zone,
    last_test_result text,
    monthly_limit integer DEFAULT 1000,
    current_usage integer DEFAULT 0,
    reset_date date,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT integration_configurations_integration_type_check CHECK ((integration_type = ANY (ARRAY['whatsapp_business'::text, 'twilio_sms'::text, 'sendgrid_email'::text, 'firebase_push'::text])))
);


--
-- Name: TABLE integration_configurations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.integration_configurations IS 'Sprint 6: Configurações de APIs externas';


--
-- Name: intelligent_cache; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.intelligent_cache (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cache_key text NOT NULL,
    cache_category text NOT NULL,
    cached_data jsonb NOT NULL,
    data_size integer,
    expires_at timestamp with time zone NOT NULL,
    dependencies text[],
    hit_count integer DEFAULT 0,
    last_accessed_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE intelligent_cache; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.intelligent_cache IS 'Sprint 6: Cache inteligente com invalidação automática';


--
-- Name: internal_notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.internal_notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    user_id uuid,
    type text NOT NULL,
    title text NOT NULL,
    message text NOT NULL,
    related_entity_type text,
    related_entity_id uuid,
    action_url text,
    action_label text,
    priority text DEFAULT 'normal'::text,
    read_at timestamp with time zone,
    dismissed_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    CONSTRAINT internal_notifications_priority_check CHECK ((priority = ANY (ARRAY['low'::text, 'normal'::text, 'high'::text, 'urgent'::text]))),
    CONSTRAINT internal_notifications_related_entity_type_check CHECK ((related_entity_type = ANY (ARRAY['treatment_plan'::text, 'payment_transaction'::text, 'contract'::text, 'account_receivable'::text, 'nfse_emission'::text]))),
    CONSTRAINT internal_notifications_type_check CHECK ((type = ANY (ARRAY['quote_created'::text, 'quote_updated'::text, 'quote_approved'::text, 'payment_received'::text, 'payment_failed'::text, 'contract_signed'::text, 'nfse_emitted'::text, 'system_alert'::text])))
);


--
-- Name: TABLE internal_notifications; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.internal_notifications IS 'Sistema de notificações internas do sistema. Usado para comunicação entre usuários e alertas automáticos.';


--
-- Name: inventory_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.inventory_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    code text NOT NULL,
    name text NOT NULL,
    category text NOT NULL,
    unit text NOT NULL,
    current_stock numeric(10,3) DEFAULT 0,
    minimum_stock numeric(10,3) DEFAULT 0,
    maximum_stock numeric(10,3) DEFAULT 0,
    average_cost numeric(10,2) DEFAULT 0,
    storage_location text DEFAULT 'Estoque Geral'::text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: item_fiscal_categories; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.item_fiscal_categories (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    category_code text NOT NULL,
    category_name text NOT NULL,
    category_description text,
    cfop_venda text,
    cfop_compra text,
    revenue_account_code text,
    expense_account_code text,
    inventory_account_code text,
    generates_iss boolean DEFAULT false,
    generates_icms boolean DEFAULT false,
    iss_rate numeric(5,4) DEFAULT 0,
    default_cost_center text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: journal_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.journal_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    accounting_entry_id uuid NOT NULL,
    chart_account_id uuid NOT NULL,
    cost_center_id uuid,
    debit_amount numeric(12,2) DEFAULT 0,
    credit_amount numeric(12,2) DEFAULT 0,
    description text NOT NULL,
    line_number integer NOT NULL,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: patients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.patients (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    cpf character varying(11),
    rg character varying(20),
    rg_issuer character varying(20),
    rg_state character varying(2),
    birth_date date,
    gender text,
    marital_status text,
    profession character varying(100),
    nationality character varying(50) DEFAULT 'Brasileira'::character varying,
    phone character varying(20),
    email character varying(255),
    address jsonb,
    emergency_contact jsonb,
    medical_history jsonb,
    insurance jsonb,
    responsible_id uuid,
    status text DEFAULT 'active'::text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT patients_gender_check CHECK ((gender = ANY (ARRAY['M'::text, 'F'::text, 'Outro'::text])))
);


--
-- Name: profiles; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.profiles (
    id uuid NOT NULL,
    tenant_id uuid NOT NULL,
    first_name character varying(100) NOT NULL,
    last_name character varying(100) NOT NULL,
    role text DEFAULT 'dentist'::text,
    specialty_type text,
    license_number character varying(50),
    license_state character varying(2),
    specializations text[],
    work_schedule jsonb,
    hourly_rate numeric(10,2),
    commission_rate numeric(5,2),
    cpf character varying(11),
    phone character varying(20),
    email character varying(255),
    address jsonb,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    professional_type character varying(50) DEFAULT 'dentist'::character varying,
    module_permissions jsonb DEFAULT '{"clinical": ["patients", "appointments"], "financial": [], "management": []}'::jsonb,
    status character varying(20) DEFAULT 'active'::character varying
);


--
-- Name: treatment_plans; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.treatment_plans (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    dentist_id uuid NOT NULL,
    plan_number character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    status text DEFAULT 'RASCUNHO'::text,
    created_date date DEFAULT CURRENT_DATE,
    approved_date date,
    start_date date,
    completion_date date,
    total_estimated_cost numeric(12,2) DEFAULT 0,
    total_sessions integer DEFAULT 1,
    estimated_duration_months integer DEFAULT 1,
    approved_by uuid,
    approval_notes text,
    clinical_notes text,
    patient_concerns text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    quote_status text DEFAULT 'draft'::text,
    assigned_secretary_id uuid,
    quote_sent_at timestamp with time zone,
    quote_responded_at timestamp with time zone,
    total_value numeric(12,2) DEFAULT 0,
    payment_terms jsonb DEFAULT '{"installments": 1, "payment_methods": ["PIX", "BOLETO", "CREDIT_CARD"], "discount_percentage": 0, "down_payment_percentage": 0}'::jsonb,
    kanban_position integer DEFAULT 0,
    quote_notes text,
    quote_valid_until date,
    CONSTRAINT treatment_plans_quote_status_check CHECK ((quote_status = ANY (ARRAY['draft'::text, 'sent'::text, 'negotiating'::text, 'approved'::text, 'rejected'::text]))),
    CONSTRAINT treatment_plans_status_check CHECK ((status = ANY (ARRAY['RASCUNHO'::text, 'PENDENTE'::text, 'APROVADO'::text, 'EM_ANDAMENTO'::text, 'CONCLUIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: COLUMN treatment_plans.quote_status; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.treatment_plans.quote_status IS 'Status do orçamento no funil de vendas: draft → sent → negotiating → approved/rejected';


--
-- Name: COLUMN treatment_plans.payment_terms; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.treatment_plans.payment_terms IS 'Termos de pagamento em JSON: parcelas, entrada, desconto, métodos aceitos';


--
-- Name: kanban_quotes_view; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.kanban_quotes_view AS
 SELECT tp.id,
    tp.tenant_id,
    tp.patient_id,
    tp.dentist_id,
    tp.assigned_secretary_id,
    tp.plan_number,
    tp.title,
    tp.total_estimated_cost AS total_value,
    tp.quote_status,
    tp.payment_terms,
    tp.created_at,
    tp.quote_sent_at,
    tp.quote_responded_at,
    tp.kanban_position,
    tp.quote_notes,
    tp.quote_valid_until,
    (((p.first_name)::text || ' '::text) || (p.last_name)::text) AS patient_name,
    p.email AS patient_email,
    p.phone AS patient_phone,
    p.cpf AS patient_cpf,
    (((d.first_name)::text || ' '::text) || (d.last_name)::text) AS dentist_name,
    d.specializations[1] AS dentist_specialty,
    (((s.first_name)::text || ' '::text) || (s.last_name)::text) AS secretary_name,
        CASE
            WHEN (tp.quote_responded_at IS NOT NULL) THEN EXTRACT(days FROM (tp.quote_responded_at - tp.created_at))
            ELSE EXTRACT(days FROM (now() - tp.created_at))
        END AS days_in_pipeline,
        CASE
            WHEN ((tp.quote_valid_until IS NOT NULL) AND (tp.quote_valid_until < CURRENT_DATE)) THEN true
            ELSE false
        END AS is_expired
   FROM (((public.treatment_plans tp
     LEFT JOIN public.patients p ON ((tp.patient_id = p.id)))
     LEFT JOIN public.profiles d ON ((tp.dentist_id = d.id)))
     LEFT JOIN public.profiles s ON ((tp.assigned_secretary_id = s.id)))
  WHERE (tp.quote_status IS NOT NULL);


--
-- Name: mei_federal_configuration; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.mei_federal_configuration (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    service_name text DEFAULT 'MEI Federal'::text NOT NULL,
    coverage_description text DEFAULT 'Cobertura nacional - 5.568 municípios'::text,
    webservice_url text DEFAULT 'https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx'::text,
    webservice_homolog_url text DEFAULT 'https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx'::text,
    max_annual_revenue numeric(12,2) DEFAULT 81000.00,
    max_monthly_revenue numeric(12,2) DEFAULT 6750.00,
    active boolean DEFAULT true,
    last_updated_at timestamp with time zone DEFAULT now(),
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE mei_federal_configuration; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.mei_federal_configuration IS 'Configuração MEI Federal: cobertura nacional 5.568 municípios';


--
-- Name: municipios_iss; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.municipios_iss (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    codigo_ibge text NOT NULL,
    nome text NOT NULL,
    uf text NOT NULL,
    regiao text,
    iss_aliquota_minima numeric(5,4) DEFAULT 0.02,
    iss_aliquota_maxima numeric(5,4) DEFAULT 0.05,
    iss_aliquota_servicos_saude numeric(5,4) DEFAULT 0.05,
    nfse_obrigatorio boolean DEFAULT true,
    nfse_valor_minimo numeric(10,2) DEFAULT 0,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: ncm_codes_clinicas; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.ncm_codes_clinicas (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    ncm_code text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    clinic_usage text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: nfe_imports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfe_imports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    consultation_date timestamp with time zone DEFAULT now(),
    initial_nsu integer NOT NULL,
    final_nsu integer NOT NULL,
    status text DEFAULT 'processing'::text,
    total_documents integer DEFAULT 0,
    processed_documents integer DEFAULT 0,
    new_suppliers integer DEFAULT 0,
    new_products integer DEFAULT 0,
    new_purchases integer DEFAULT 0,
    error_message text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT nfe_imports_status_check CHECK ((status = ANY (ARRAY['processing'::text, 'completed'::text, 'error'::text])))
);


--
-- Name: TABLE nfe_imports; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.nfe_imports IS 'Sprint 3: Histórico de importações NFe do SEFAZ';


--
-- Name: nfe_products; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfe_products (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    nfe_id uuid NOT NULL,
    item_number integer NOT NULL,
    product_code text,
    product_name text NOT NULL,
    ncm_code text,
    cest_code text,
    quantity numeric(10,3) NOT NULL,
    unit text NOT NULL,
    unit_value numeric(10,4) NOT NULL,
    total_value numeric(12,2) NOT NULL,
    icms_percentage numeric(5,2) DEFAULT 0,
    ipi_percentage numeric(5,2) DEFAULT 0,
    matched_product_id uuid,
    auto_created_product boolean DEFAULT false,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE nfe_products; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.nfe_products IS 'Sprint 3: Produtos das NFe importadas';


--
-- Name: nfse_autorizador_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfse_autorizador_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    autorizador_name text NOT NULL,
    description text,
    municipios_count integer DEFAULT 0,
    coverage_percentage numeric(5,2) DEFAULT 0,
    webservice_url text NOT NULL,
    webservice_homolog_url text,
    soap_version text DEFAULT '1.2'::text,
    xml_namespace text NOT NULL,
    requires_certificate boolean DEFAULT true,
    active boolean DEFAULT true,
    last_tested_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE nfse_autorizador_configurations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.nfse_autorizador_configurations IS 'Autorizadores ABRASF: Ginfes, Betha, ISS.net, WebISS - cobertura 1.500+ municípios';


--
-- Name: nfse_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfse_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cnpj text NOT NULL,
    inscricao_municipal text,
    regime_tributario text DEFAULT 'simples_nacional'::text,
    optante_simples boolean DEFAULT true,
    nfse_service_url text DEFAULT 'http://localhost:8001'::text,
    municipio_codigo text DEFAULT '3550308'::text,
    municipio_nome text DEFAULT 'São Paulo'::text,
    uf character(2) DEFAULT 'SP'::bpchar,
    use_mei_federal boolean DEFAULT true,
    use_abrasf_municipal boolean DEFAULT true,
    auto_select_engine boolean DEFAULT true,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE nfse_configurations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.nfse_configurations IS 'Configurações NFS-e híbrida: MEI Federal + ABRASF Municipal com seleção automática';


--
-- Name: nfse_coverage_view; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.nfse_coverage_view AS
 SELECT 'MEI Federal'::text AS engine_name,
    'Nacional'::text AS coverage_type,
    5568 AS municipios_covered,
    100.0 AS coverage_percentage,
    true AS active
UNION ALL
 SELECT ('ABRASF - '::text || nfse_autorizador_configurations.autorizador_name) AS engine_name,
    'Regional'::text AS coverage_type,
    nfse_autorizador_configurations.municipios_count AS municipios_covered,
    nfse_autorizador_configurations.coverage_percentage,
    nfse_autorizador_configurations.active
   FROM public.nfse_autorizador_configurations
  WHERE (nfse_autorizador_configurations.active = true);


--
-- Name: nfse_emissions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.nfse_emissions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid,
    service_id uuid,
    account_receivable_id uuid,
    numero_nfse text,
    serie text DEFAULT '1'::text,
    data_emissao date DEFAULT CURRENT_DATE,
    descricao_servico text NOT NULL,
    valor_servico numeric(12,2) NOT NULL,
    codigo_servico text,
    emission_engine text NOT NULL,
    municipio_codigo text,
    autorizador_used text,
    certificate_id uuid,
    status text DEFAULT 'pending'::text,
    error_message text,
    xml_request text,
    xml_response text,
    link_visualizacao text,
    response_time_ms integer DEFAULT 0,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT nfse_emissions_emission_engine_check CHECK ((emission_engine = ANY (ARRAY['MEI_FEDERAL'::text, 'ABRASF_MUNICIPAL'::text]))),
    CONSTRAINT nfse_emissions_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'emitted'::text, 'cancelled'::text, 'error'::text])))
);


--
-- Name: tenant_certificates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenant_certificates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    certificate_type text NOT NULL,
    certificate_name text NOT NULL,
    certificate_serial text NOT NULL,
    certificate_subject text NOT NULL,
    certificate_issuer text NOT NULL,
    valid_from date NOT NULL,
    valid_until date NOT NULL,
    certificate_pfx bytea,
    password_hash text,
    token_serial text,
    token_label text,
    use_for_nfse boolean DEFAULT true,
    use_for_nfe boolean DEFAULT false,
    active boolean DEFAULT true,
    last_tested_at timestamp with time zone,
    test_result jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT tenant_certificates_certificate_type_check CHECK ((certificate_type = ANY (ARRAY['A1'::text, 'A3'::text])))
);


--
-- Name: TABLE tenant_certificates; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.tenant_certificates IS 'Certificados A1/A3 enterprise com AES-256 encryption';


--
-- Name: nfse_dashboard_view; Type: VIEW; Schema: public; Owner: -
--

CREATE VIEW public.nfse_dashboard_view AS
 SELECT nc.tenant_id,
    nc.municipio_nome,
    nc.uf,
    nc.use_mei_federal,
    nc.use_abrasf_municipal,
    count(ne.id) AS total_emissions,
    count(
        CASE
            WHEN (ne.status = 'emitted'::text) THEN 1
            ELSE NULL::integer
        END) AS successful_emissions,
    count(
        CASE
            WHEN (ne.status = 'error'::text) THEN 1
            ELSE NULL::integer
        END) AS failed_emissions,
    count(
        CASE
            WHEN (ne.emission_engine = 'MEI_FEDERAL'::text) THEN 1
            ELSE NULL::integer
        END) AS mei_emissions,
    count(
        CASE
            WHEN (ne.emission_engine = 'ABRASF_MUNICIPAL'::text) THEN 1
            ELSE NULL::integer
        END) AS abrasf_emissions,
    COALESCE(sum(ne.valor_servico), (0)::numeric) AS total_value,
    COALESCE(sum(
        CASE
            WHEN (ne.emission_engine = 'MEI_FEDERAL'::text) THEN ne.valor_servico
            ELSE (0)::numeric
        END), (0)::numeric) AS mei_value,
    COALESCE(sum(
        CASE
            WHEN (ne.emission_engine = 'ABRASF_MUNICIPAL'::text) THEN ne.valor_servico
            ELSE (0)::numeric
        END), (0)::numeric) AS abrasf_value,
    COALESCE(avg(ne.response_time_ms), (0)::numeric) AS avg_response_time,
    count(tc.id) AS certificates_count,
    count(
        CASE
            WHEN (tc.valid_until > CURRENT_DATE) THEN 1
            ELSE NULL::integer
        END) AS valid_certificates
   FROM ((public.nfse_configurations nc
     LEFT JOIN public.nfse_emissions ne ON ((nc.tenant_id = ne.tenant_id)))
     LEFT JOIN public.tenant_certificates tc ON (((nc.tenant_id = tc.tenant_id) AND (tc.active = true))))
  WHERE (nc.active = true)
  GROUP BY nc.tenant_id, nc.municipio_nome, nc.uf, nc.use_mei_federal, nc.use_abrasf_municipal;


--
-- Name: notification_templates; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notification_templates (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    template_name text NOT NULL,
    template_type text NOT NULL,
    category text NOT NULL,
    subject_template text,
    message_template text NOT NULL,
    available_variables jsonb DEFAULT '[]'::jsonb,
    active boolean DEFAULT true,
    default_template boolean DEFAULT false,
    brand_colors jsonb DEFAULT '{}'::jsonb,
    custom_css text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT notification_templates_template_type_check CHECK ((template_type = ANY (ARRAY['email'::text, 'sms'::text, 'whatsapp'::text, 'push'::text])))
);


--
-- Name: TABLE notification_templates; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.notification_templates IS 'Sprint 6: Templates personalizáveis de notificação';


--
-- Name: notifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.notifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    recipient_type text NOT NULL,
    recipient_id uuid,
    recipient_email text,
    recipient_phone text,
    recipient_name text NOT NULL,
    notification_type text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    template_used text,
    channel_config jsonb DEFAULT '{}'::jsonb,
    status text DEFAULT 'pending'::text,
    sent_at timestamp with time zone,
    delivered_at timestamp with time zone,
    read_at timestamp with time zone,
    failed_at timestamp with time zone,
    failure_reason text,
    source_type text,
    source_reference_id uuid,
    priority integer DEFAULT 1,
    scheduled_for timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT notifications_notification_type_check CHECK ((notification_type = ANY (ARRAY['email'::text, 'sms'::text, 'whatsapp'::text, 'push'::text, 'internal'::text]))),
    CONSTRAINT notifications_priority_check CHECK (((priority >= 1) AND (priority <= 5))),
    CONSTRAINT notifications_recipient_type_check CHECK ((recipient_type = ANY (ARRAY['user'::text, 'patient'::text, 'supplier'::text, 'external'::text]))),
    CONSTRAINT notifications_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'sent'::text, 'delivered'::text, 'failed'::text, 'read'::text])))
);


--
-- Name: TABLE notifications; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.notifications IS 'Sprint 6: Sistema de notificações multi-canal';


--
-- Name: odontogram_entries; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.odontogram_entries (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    tooth_number integer,
    surface character varying(20),
    condition text NOT NULL,
    procedure text,
    date_recorded date DEFAULT CURRENT_DATE,
    dentist_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT odontogram_entries_tooth_number_check CHECK (((tooth_number >= 11) AND (tooth_number <= 48)))
);


--
-- Name: payment_transactions; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.payment_transactions (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    account_receivable_id uuid NOT NULL,
    asaas_payment_id text,
    asaas_customer_id text NOT NULL,
    amount numeric(12,2) NOT NULL,
    payment_method text NOT NULL,
    installments integer DEFAULT 1,
    status text DEFAULT 'PENDING'::text,
    status_updated_at timestamp with time zone DEFAULT now(),
    pix_qr_code text,
    pix_qr_code_image text,
    pix_expires_at timestamp with time zone,
    boleto_url text,
    boleto_barcode text,
    boleto_expires_at timestamp with time zone,
    boleto_discount_value numeric(10,2) DEFAULT 0,
    credit_card_link text,
    credit_card_expires_at timestamp with time zone,
    credit_card_fee numeric(10,2) DEFAULT 0,
    webhook_received_at timestamp with time zone,
    webhook_data jsonb DEFAULT '{}'::jsonb,
    confirmation_code text,
    customer_data jsonb DEFAULT '{}'::jsonb,
    description text NOT NULL,
    external_reference text,
    retry_count integer DEFAULT 0,
    last_retry_at timestamp with time zone,
    next_retry_at timestamp with time zone,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT payment_transactions_installments_check CHECK (((installments >= 1) AND (installments <= 24))),
    CONSTRAINT payment_transactions_payment_method_check CHECK ((payment_method = ANY (ARRAY['PIX'::text, 'BOLETO'::text, 'CREDIT_CARD'::text]))),
    CONSTRAINT payment_transactions_status_check CHECK ((status = ANY (ARRAY['PENDING'::text, 'RECEIVED'::text, 'CONFIRMED'::text, 'FAILED'::text, 'CANCELLED'::text, 'REFUNDED'::text, 'CHARGEBACK'::text])))
);


--
-- Name: TABLE payment_transactions; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.payment_transactions IS 'Transações de pagamento com integração completa aos gateways. Suporta PIX, Boleto e Cartão de Crédito.';


--
-- Name: COLUMN payment_transactions.webhook_data; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.payment_transactions.webhook_data IS 'Dados brutos do webhook recebido do gateway de pagamento (ASAAS, etc.)';


--
-- Name: performance_metrics; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.performance_metrics (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    metric_type text NOT NULL,
    metric_name text NOT NULL,
    measured_value numeric(10,3) NOT NULL,
    metric_unit text NOT NULL,
    context_data jsonb DEFAULT '{}'::jsonb,
    user_agent text,
    session_id text,
    measured_at timestamp with time zone DEFAULT now(),
    CONSTRAINT performance_metrics_metric_type_check CHECK ((metric_type = ANY (ARRAY['query_performance'::text, 'component_render'::text, 'api_response'::text, 'user_interaction'::text])))
);


--
-- Name: TABLE performance_metrics; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.performance_metrics IS 'Sprint 6: Métricas de performance para otimização';


--
-- Name: purchase_orders; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.purchase_orders (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    supplier_id uuid NOT NULL,
    cost_center_id uuid,
    order_number character varying(50) NOT NULL,
    description text,
    total_amount numeric(12,2) NOT NULL,
    order_date date NOT NULL,
    expected_delivery_date date,
    status text DEFAULT 'RASCUNHO'::text,
    approved_by uuid,
    approved_at timestamp with time zone,
    observations text,
    created_by uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT purchase_orders_status_check CHECK ((status = ANY (ARRAY['RASCUNHO'::text, 'ENVIADO'::text, 'APROVADO'::text, 'RECEBIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: quote_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quote_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    quote_id uuid NOT NULL,
    service_id uuid NOT NULL,
    description character varying(255) NOT NULL,
    quantity integer DEFAULT 1,
    unit_price numeric(10,2) NOT NULL,
    discount_percent numeric(5,2) DEFAULT 0,
    discount_amount numeric(12,2) DEFAULT 0,
    total_price numeric(10,2) NOT NULL,
    sequence_order integer NOT NULL,
    notes text,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: quotes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quotes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    patient_id uuid NOT NULL,
    treatment_plan_id uuid,
    professional_id uuid NOT NULL,
    quote_number character varying(50) NOT NULL,
    title character varying(255) NOT NULL,
    description text,
    subtotal numeric(12,2) NOT NULL,
    discount_percent numeric(5,2) DEFAULT 0,
    discount_amount numeric(12,2) DEFAULT 0,
    total_amount numeric(12,2) NOT NULL,
    payment_method text,
    installments_count integer DEFAULT 1,
    down_payment numeric(12,2) DEFAULT 0,
    installment_value numeric(12,2) DEFAULT 0,
    issue_date date DEFAULT CURRENT_DATE,
    validity_date date NOT NULL,
    status text DEFAULT 'RASCUNHO'::text,
    approved_date date,
    approved_by character varying(255),
    rejection_reason text,
    terms_conditions text,
    internal_notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT quotes_status_check CHECK ((status = ANY (ARRAY['RASCUNHO'::text, 'ENVIADO'::text, 'APROVADO'::text, 'REJEITADO'::text, 'EXPIRADO'::text, 'CONVERTIDO'::text])))
);


--
-- Name: result_centers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.result_centers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    name text NOT NULL,
    code text NOT NULL,
    tuss_category text,
    specialty text NOT NULL,
    description text,
    revenue_account_id uuid,
    cost_account_id uuid,
    profit_margin_target numeric(5,2) DEFAULT 0,
    manager_id uuid,
    service_classification_rules jsonb DEFAULT '[]'::jsonb NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: sefaz_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sefaz_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cnpj text NOT NULL,
    certificate_pfx bytea,
    certificate_password_encrypted text,
    certificate_expires_at date,
    auto_import_enabled boolean DEFAULT true,
    import_frequency_hours integer DEFAULT 6,
    last_import_at timestamp with time zone,
    last_nsu integer DEFAULT 0,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: TABLE sefaz_configurations; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.sefaz_configurations IS 'Sprint 3: Configurações para integração SEFAZ NFe';


--
-- Name: service_classifications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service_classifications (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    service_id uuid NOT NULL,
    result_center_id uuid NOT NULL,
    specialty text NOT NULL,
    rule jsonb,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: service_material_composition; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.service_material_composition (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    service_id uuid NOT NULL,
    inventory_item_id uuid NOT NULL,
    quantity_per_service numeric(10,3) NOT NULL,
    unit text NOT NULL,
    estimated_cost numeric(10,2),
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.services (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid,
    tuss_code character varying(20),
    cbhpm_code character varying(20),
    sus_code character varying(20),
    name character varying(255) NOT NULL,
    description text,
    category character varying(100) NOT NULL,
    subcategory character varying(100),
    specialty_category text DEFAULT 'odontologia'::text,
    complexity_level text DEFAULT 'medium'::text,
    duration_minutes integer DEFAULT 60,
    reference_price numeric(10,2) NOT NULL,
    clinic_price numeric(10,2),
    requires_authorization boolean DEFAULT false,
    age_restriction character varying(20),
    gender_restriction character(1),
    frequency_limit integer,
    is_official boolean DEFAULT false,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT services_complexity_level_check CHECK ((complexity_level = ANY (ARRAY['low'::text, 'medium'::text, 'high'::text]))),
    CONSTRAINT services_gender_restriction_check CHECK ((gender_restriction = ANY (ARRAY['M'::bpchar, 'F'::bpchar]))),
    CONSTRAINT services_specialty_category_check CHECK ((specialty_category = ANY (ARRAY['odontologia'::text, 'medicina'::text, 'radiologia'::text, 'fisioterapia'::text, 'psicologia'::text, 'nutricao'::text, 'fonoaudiologia'::text, 'enfermagem'::text, 'farmacia'::text, 'biomedicina'::text, 'terapia_ocupacional'::text, 'servico_social'::text])))
);


--
-- Name: sped_ecd_exports; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.sped_ecd_exports (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    reference_year integer NOT NULL,
    reference_month integer NOT NULL,
    company_cnpj text NOT NULL,
    company_name text NOT NULL,
    status text DEFAULT 'pending'::text,
    file_name text,
    file_content text,
    file_size integer,
    total_entries integer DEFAULT 0,
    total_accounts integer DEFAULT 0,
    certificate_id uuid,
    digital_signature text,
    generated_at timestamp with time zone,
    generated_by uuid,
    error_message text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT sped_ecd_exports_status_check CHECK ((status = ANY (ARRAY['pending'::text, 'generating'::text, 'completed'::text, 'error'::text])))
);


--
-- Name: TABLE sped_ecd_exports; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.sped_ecd_exports IS 'Sprint 5: Exportações SPED ECD automáticas';


--
-- Name: suppliers; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.suppliers (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    chart_account_id uuid,
    name character varying(255) NOT NULL,
    company_name character varying(255),
    document character varying(14) NOT NULL,
    document_type text NOT NULL,
    email character varying(255),
    phone character varying(20),
    address jsonb,
    payment_terms text,
    credit_limit numeric(12,2) DEFAULT 0,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT suppliers_document_type_check CHECK ((document_type = ANY (ARRAY['CPF'::text, 'CNPJ'::text])))
);


--
-- Name: tax_configurations; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tax_configurations (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    cfop_code text,
    tax_type text NOT NULL,
    tax_rate numeric(8,4) NOT NULL,
    withholding_required boolean DEFAULT false,
    tax_account_code text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now()
);


--
-- Name: tax_periods; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tax_periods (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    period_year integer NOT NULL,
    period_month integer NOT NULL,
    status text DEFAULT 'open'::text,
    closing_date date,
    closed_by uuid,
    total_entries integer DEFAULT 0,
    total_revenue numeric(12,2) DEFAULT 0,
    total_expenses numeric(12,2) DEFAULT 0,
    net_result numeric(12,2) DEFAULT 0,
    sped_ecd_generated boolean DEFAULT false,
    sped_ecd_export_id uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT tax_periods_status_check CHECK ((status = ANY (ARRAY['open'::text, 'closed'::text, 'locked'::text])))
);


--
-- Name: TABLE tax_periods; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.tax_periods IS 'Sprint 5: Controle de períodos fiscais e fechamentos';


--
-- Name: tenant_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenant_settings (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    business_hours jsonb DEFAULT '{"monday": {"end": "18:00", "start": "08:00", "active": true}}'::jsonb,
    appointment_duration_default integer DEFAULT 60,
    appointment_buffer_minutes integer DEFAULT 15,
    default_payment_terms text DEFAULT '30 dias'::text,
    interest_rate_monthly numeric(5,2) DEFAULT 2.0,
    penalty_rate numeric(5,2) DEFAULT 2.0,
    odontogram_default_view text DEFAULT 'adult_permanent'::text,
    require_treatment_plan boolean DEFAULT true,
    auto_generate_quotes boolean DEFAULT false,
    email_notifications jsonb DEFAULT '{"reports": false, "payments": true, "appointments": true}'::jsonb,
    sms_notifications jsonb DEFAULT '{"payments": false, "appointments": true}'::jsonb,
    session_timeout_minutes integer DEFAULT 480,
    require_2fa boolean DEFAULT false,
    password_expiry_days integer DEFAULT 90,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: tenants; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.tenants (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    name character varying(255) NOT NULL,
    cnpj character varying(14),
    plan text DEFAULT 'starter'::text,
    limits jsonb DEFAULT '{"dentists": 1, "patients": 50}'::jsonb,
    onboarding_completed boolean DEFAULT false,
    cro_clinic character varying(20),
    responsible_dentist_cro character varying(20),
    anvisa_license character varying(50),
    specialty_focus text[],
    operating_hours jsonb,
    address jsonb,
    phone character varying(20),
    email character varying(255),
    website character varying(255),
    ie character varying(20),
    im character varying(20),
    cnae character varying(10),
    tax_regime text DEFAULT 'SIMPLES_NACIONAL'::text,
    active boolean DEFAULT true,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: treatment_plan_items; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.treatment_plan_items (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    treatment_plan_id uuid NOT NULL,
    service_id uuid NOT NULL,
    tooth_number integer,
    surface character varying(20),
    quantity integer DEFAULT 1,
    unit_price numeric(10,2) NOT NULL,
    total_price numeric(10,2) NOT NULL,
    sequence_order integer NOT NULL,
    priority text DEFAULT 'MEDIA'::text,
    status text DEFAULT 'PENDENTE'::text,
    notes text,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    CONSTRAINT treatment_plan_items_priority_check CHECK ((priority = ANY (ARRAY['BAIXA'::text, 'MEDIA'::text, 'ALTA'::text, 'URGENTE'::text]))),
    CONSTRAINT treatment_plan_items_status_check CHECK ((status = ANY (ARRAY['PENDENTE'::text, 'AGENDADO'::text, 'EM_ANDAMENTO'::text, 'CONCLUIDO'::text, 'CANCELADO'::text])))
);


--
-- Name: users; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.users (
    id uuid NOT NULL,
    email character varying(255),
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: wizard_atendimentos; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wizard_atendimentos (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    wizard_id text DEFAULT (gen_random_uuid())::text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    current_step integer DEFAULT 1 NOT NULL,
    completed_steps integer[] DEFAULT ARRAY[]::integer[],
    patient_id uuid NOT NULL,
    dentist_id uuid NOT NULL,
    appointment_id uuid,
    patient_history jsonb DEFAULT '{}'::jsonb,
    selected_procedure jsonb DEFAULT '{}'::jsonb,
    attendance_record jsonb DEFAULT '{}'::jsonb,
    new_treatment jsonb DEFAULT '{}'::jsonb,
    financial_verification jsonb DEFAULT '{}'::jsonb,
    post_attendance jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT wizard_atendimentos_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'completed'::text, 'cancelled'::text])))
);


--
-- Name: TABLE wizard_atendimentos; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.wizard_atendimentos IS 'Armazena dados dos wizards de atendimento';


--
-- Name: wizard_avaliacoes; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.wizard_avaliacoes (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    tenant_id uuid NOT NULL,
    wizard_id text DEFAULT (gen_random_uuid())::text NOT NULL,
    status text DEFAULT 'draft'::text NOT NULL,
    current_step integer DEFAULT 1 NOT NULL,
    completed_steps integer[] DEFAULT ARRAY[]::integer[],
    patient_selection jsonb DEFAULT '{}'::jsonb,
    complementary_data jsonb DEFAULT '{}'::jsonb,
    anamnesis_type jsonb DEFAULT '{}'::jsonb,
    anamnesis_data jsonb DEFAULT '{}'::jsonb,
    evaluation_record jsonb DEFAULT '{}'::jsonb,
    odontogram_findings jsonb DEFAULT '[]'::jsonb,
    treatment_plan jsonb DEFAULT '{}'::jsonb,
    budget_data jsonb DEFAULT '{}'::jsonb,
    sale_conversion jsonb DEFAULT '{}'::jsonb,
    contract_generation jsonb DEFAULT '{}'::jsonb,
    procedure_scheduling jsonb DEFAULT '{}'::jsonb,
    created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL,
    CONSTRAINT wizard_avaliacoes_status_check CHECK ((status = ANY (ARRAY['draft'::text, 'completed'::text, 'cancelled'::text])))
);


--
-- Name: TABLE wizard_avaliacoes; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON TABLE public.wizard_avaliacoes IS 'Armazena dados dos wizards de avaliação clínica';


--
-- Name: COLUMN wizard_avaliacoes.wizard_id; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.wizard_id IS 'Identificador único do wizard para referência externa';


--
-- Name: COLUMN wizard_avaliacoes.current_step; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.current_step IS 'Etapa atual do wizard (1-11)';


--
-- Name: COLUMN wizard_avaliacoes.completed_steps; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.completed_steps IS 'Array das etapas já completadas';


--
-- Name: COLUMN wizard_avaliacoes.patient_selection; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.patient_selection IS 'Dados da etapa 1: seleção do paciente';


--
-- Name: COLUMN wizard_avaliacoes.complementary_data; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.complementary_data IS 'Dados da etapa 2: complementação do cadastro';


--
-- Name: COLUMN wizard_avaliacoes.anamnesis_type; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.anamnesis_type IS 'Dados da etapa 3: tipo de anamnese selecionado';


--
-- Name: COLUMN wizard_avaliacoes.anamnesis_data; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.anamnesis_data IS 'Dados da etapa 4: anamnese preenchida';


--
-- Name: COLUMN wizard_avaliacoes.evaluation_record; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.evaluation_record IS 'Dados da etapa 5: ficha de avaliação';


--
-- Name: COLUMN wizard_avaliacoes.odontogram_findings; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.odontogram_findings IS 'Dados da etapa 6: achados do odontograma';


--
-- Name: COLUMN wizard_avaliacoes.treatment_plan; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.treatment_plan IS 'Dados da etapa 7: plano de tratamento';


--
-- Name: COLUMN wizard_avaliacoes.budget_data; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.budget_data IS 'Dados da etapa 8: orçamento gerado';


--
-- Name: COLUMN wizard_avaliacoes.sale_conversion; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.sale_conversion IS 'Dados da etapa 9: conversão em venda';


--
-- Name: COLUMN wizard_avaliacoes.contract_generation; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.contract_generation IS 'Dados da etapa 10: geração de contrato';


--
-- Name: COLUMN wizard_avaliacoes.procedure_scheduling; Type: COMMENT; Schema: public; Owner: -
--

COMMENT ON COLUMN public.wizard_avaliacoes.procedure_scheduling IS 'Dados da etapa 11: agendamento do procedimento';


--
-- Name: messages; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
)
PARTITION BY RANGE (inserted_at);


--
-- Name: messages_2025_09_05; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_05 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: messages_2025_09_06; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_06 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: messages_2025_09_07; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_07 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: messages_2025_09_08; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_08 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: messages_2025_09_09; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_09 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: messages_2025_09_10; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.messages_2025_09_10 (
    topic text NOT NULL,
    extension text NOT NULL,
    payload jsonb,
    event text,
    private boolean DEFAULT false,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    inserted_at timestamp without time zone DEFAULT now() NOT NULL,
    id uuid DEFAULT gen_random_uuid() NOT NULL
);


--
-- Name: schema_migrations; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.schema_migrations (
    version bigint NOT NULL,
    inserted_at timestamp(0) without time zone
);


--
-- Name: subscription; Type: TABLE; Schema: realtime; Owner: -
--

CREATE TABLE realtime.subscription (
    id bigint NOT NULL,
    subscription_id uuid NOT NULL,
    entity regclass NOT NULL,
    filters realtime.user_defined_filter[] DEFAULT '{}'::realtime.user_defined_filter[] NOT NULL,
    claims jsonb NOT NULL,
    claims_role regrole GENERATED ALWAYS AS (realtime.to_regrole((claims ->> 'role'::text))) STORED NOT NULL,
    created_at timestamp without time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);


--
-- Name: subscription_id_seq; Type: SEQUENCE; Schema: realtime; Owner: -
--

ALTER TABLE realtime.subscription ALTER COLUMN id ADD GENERATED ALWAYS AS IDENTITY (
    SEQUENCE NAME realtime.subscription_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1
);


--
-- Name: buckets; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.buckets (
    id text NOT NULL,
    name text NOT NULL,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    public boolean DEFAULT false,
    avif_autodetection boolean DEFAULT false,
    file_size_limit bigint,
    allowed_mime_types text[],
    owner_id text
);


--
-- Name: COLUMN buckets.owner; Type: COMMENT; Schema: storage; Owner: -
--

COMMENT ON COLUMN storage.buckets.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: migrations; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.migrations (
    id integer NOT NULL,
    name character varying(100) NOT NULL,
    hash character varying(40) NOT NULL,
    executed_at timestamp without time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: objects; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.objects (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    bucket_id text,
    name text,
    owner uuid,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now(),
    last_accessed_at timestamp with time zone DEFAULT now(),
    metadata jsonb,
    path_tokens text[] GENERATED ALWAYS AS (string_to_array(name, '/'::text)) STORED,
    version text,
    owner_id text,
    user_metadata jsonb,
    level integer
);


--
-- Name: COLUMN objects.owner; Type: COMMENT; Schema: storage; Owner: -
--

COMMENT ON COLUMN storage.objects.owner IS 'Field is deprecated, use owner_id instead';


--
-- Name: prefixes; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.prefixes (
    bucket_id text NOT NULL,
    name text NOT NULL COLLATE pg_catalog."C",
    level integer GENERATED ALWAYS AS (storage.get_level(name)) STORED NOT NULL,
    created_at timestamp with time zone DEFAULT now(),
    updated_at timestamp with time zone DEFAULT now()
);


--
-- Name: s3_multipart_uploads; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.s3_multipart_uploads (
    id text NOT NULL,
    in_progress_size bigint DEFAULT 0 NOT NULL,
    upload_signature text NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    version text NOT NULL,
    owner_id text,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    user_metadata jsonb
);


--
-- Name: s3_multipart_uploads_parts; Type: TABLE; Schema: storage; Owner: -
--

CREATE TABLE storage.s3_multipart_uploads_parts (
    id uuid DEFAULT gen_random_uuid() NOT NULL,
    upload_id text NOT NULL,
    size bigint DEFAULT 0 NOT NULL,
    part_number integer NOT NULL,
    bucket_id text NOT NULL,
    key text NOT NULL COLLATE pg_catalog."C",
    etag text NOT NULL,
    owner_id text,
    version text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: hooks; Type: TABLE; Schema: supabase_functions; Owner: -
--

CREATE TABLE supabase_functions.hooks (
    id bigint NOT NULL,
    hook_table_id integer NOT NULL,
    hook_name text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL,
    request_id bigint
);


--
-- Name: TABLE hooks; Type: COMMENT; Schema: supabase_functions; Owner: -
--

COMMENT ON TABLE supabase_functions.hooks IS 'Supabase Functions Hooks: Audit trail for triggered hooks.';


--
-- Name: hooks_id_seq; Type: SEQUENCE; Schema: supabase_functions; Owner: -
--

CREATE SEQUENCE supabase_functions.hooks_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: hooks_id_seq; Type: SEQUENCE OWNED BY; Schema: supabase_functions; Owner: -
--

ALTER SEQUENCE supabase_functions.hooks_id_seq OWNED BY supabase_functions.hooks.id;


--
-- Name: migrations; Type: TABLE; Schema: supabase_functions; Owner: -
--

CREATE TABLE supabase_functions.migrations (
    version text NOT NULL,
    inserted_at timestamp with time zone DEFAULT now() NOT NULL
);


--
-- Name: schema_migrations; Type: TABLE; Schema: supabase_migrations; Owner: -
--

CREATE TABLE supabase_migrations.schema_migrations (
    version text NOT NULL,
    statements text[],
    name text
);


--
-- Name: messages_2025_09_05; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_05 FOR VALUES FROM ('2025-09-05 00:00:00') TO ('2025-09-06 00:00:00');


--
-- Name: messages_2025_09_06; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_06 FOR VALUES FROM ('2025-09-06 00:00:00') TO ('2025-09-07 00:00:00');


--
-- Name: messages_2025_09_07; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_07 FOR VALUES FROM ('2025-09-07 00:00:00') TO ('2025-09-08 00:00:00');


--
-- Name: messages_2025_09_08; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_08 FOR VALUES FROM ('2025-09-08 00:00:00') TO ('2025-09-09 00:00:00');


--
-- Name: messages_2025_09_09; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_09 FOR VALUES FROM ('2025-09-09 00:00:00') TO ('2025-09-10 00:00:00');


--
-- Name: messages_2025_09_10; Type: TABLE ATTACH; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages ATTACH PARTITION realtime.messages_2025_09_10 FOR VALUES FROM ('2025-09-10 00:00:00') TO ('2025-09-11 00:00:00');


--
-- Name: refresh_tokens id; Type: DEFAULT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens ALTER COLUMN id SET DEFAULT nextval('auth.refresh_tokens_id_seq'::regclass);


--
-- Name: hooks id; Type: DEFAULT; Schema: supabase_functions; Owner: -
--

ALTER TABLE ONLY supabase_functions.hooks ALTER COLUMN id SET DEFAULT nextval('supabase_functions.hooks_id_seq'::regclass);


--
-- Data for Name: extensions; Type: TABLE DATA; Schema: _realtime; Owner: -
--

COPY _realtime.extensions (id, type, settings, tenant_external_id, inserted_at, updated_at) FROM stdin;
79ef03c1-89ef-409b-a1ba-88d407f4e9be	postgres_cdc_rls	{"region": "us-east-1", "db_host": "YJOOKq3dby8RLhiBN0rNlgRSXJh2dVausG7nZOyd7+I=", "db_name": "sWBpZNdjggEPTQVlI52Zfw==", "db_port": "+enMDFi1J/3IrrquHHwUmA==", "db_user": "uxbEq/zz8DXVD53TOI1zmw==", "slot_name": "supabase_realtime_replication_slot", "db_password": "sWBpZNdjggEPTQVlI52Zfw==", "publication": "supabase_realtime", "ssl_enforced": false, "poll_interval_ms": 100, "poll_max_changes": 100, "poll_max_record_bytes": 1048576}	realtime-dev	2025-09-07 03:28:23	2025-09-07 03:28:23
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: _realtime; Owner: -
--

COPY _realtime.schema_migrations (version, inserted_at) FROM stdin;
20210706140551	2025-09-06 14:37:16
20220329161857	2025-09-06 14:37:16
20220410212326	2025-09-06 14:37:17
20220506102948	2025-09-06 14:37:17
20220527210857	2025-09-06 14:37:17
20220815211129	2025-09-06 14:37:17
20220815215024	2025-09-06 14:37:17
20220818141501	2025-09-06 14:37:17
20221018173709	2025-09-06 14:37:17
20221102172703	2025-09-06 14:37:17
20221223010058	2025-09-06 14:37:17
20230110180046	2025-09-06 14:37:17
20230810220907	2025-09-06 14:37:17
20230810220924	2025-09-06 14:37:17
20231024094642	2025-09-06 14:37:17
20240306114423	2025-09-06 14:37:17
20240418082835	2025-09-06 14:37:17
20240625211759	2025-09-06 14:37:17
20240704172020	2025-09-06 14:37:17
20240902173232	2025-09-06 14:37:17
20241106103258	2025-09-06 14:37:17
20250424203323	2025-09-06 14:37:17
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: _realtime; Owner: -
--

COPY _realtime.tenants (id, name, external_id, jwt_secret, max_concurrent_users, inserted_at, updated_at, max_events_per_second, postgres_cdc_default, max_bytes_per_second, max_channels_per_client, max_joins_per_second, suspend, jwt_jwks, notify_private_alpha, private_only, migrations_ran) FROM stdin;
69e8191b-0755-41d3-b192-b44df2c998d0	realtime-dev	realtime-dev	iNjicxc4+llvc9wovDvqymwfnj9teWMlyOIbJ8Fh6j2WNU8CIJ2ZgjR6MUIKqSmeDmvpsKLsZ9jgXJmQPpwL8w==	200	2025-09-07 03:28:23	2025-09-07 03:28:23	100	postgres_cdc_rls	100000	100	100	f	{"keys": [{"k": "c3VwZXItc2VjcmV0LWp3dC10b2tlbi13aXRoLWF0LWxlYXN0LTMyLWNoYXJhY3RlcnMtbG9uZw", "kty": "oct"}]}	f	f	62
\.


--
-- Data for Name: audit_log_entries; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.audit_log_entries (instance_id, id, payload, created_at, ip_address) FROM stdin;
\.


--
-- Data for Name: flow_state; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.flow_state (id, user_id, auth_code, code_challenge_method, code_challenge, provider_type, provider_access_token, provider_refresh_token, created_at, updated_at, authentication_method, auth_code_issued_at) FROM stdin;
\.


--
-- Data for Name: identities; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.identities (provider_id, user_id, identity_data, provider, last_sign_in_at, created_at, updated_at, id) FROM stdin;
\.


--
-- Data for Name: instances; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.instances (id, uuid, raw_base_config, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: mfa_amr_claims; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.mfa_amr_claims (session_id, created_at, updated_at, authentication_method, id) FROM stdin;
\.


--
-- Data for Name: mfa_challenges; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.mfa_challenges (id, factor_id, created_at, verified_at, ip_address, otp_code, web_authn_session_data) FROM stdin;
\.


--
-- Data for Name: mfa_factors; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.mfa_factors (id, user_id, friendly_name, factor_type, status, created_at, updated_at, secret, phone, last_challenged_at, web_authn_credential, web_authn_aaguid) FROM stdin;
\.


--
-- Data for Name: one_time_tokens; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.one_time_tokens (id, user_id, token_type, token_hash, relates_to, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: refresh_tokens; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.refresh_tokens (instance_id, id, token, user_id, revoked, created_at, updated_at, parent, session_id) FROM stdin;
\.


--
-- Data for Name: saml_providers; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.saml_providers (id, sso_provider_id, entity_id, metadata_xml, metadata_url, attribute_mapping, created_at, updated_at, name_id_format) FROM stdin;
\.


--
-- Data for Name: saml_relay_states; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.saml_relay_states (id, sso_provider_id, request_id, for_email, redirect_to, created_at, updated_at, flow_state_id) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.schema_migrations (version) FROM stdin;
20171026211738
20171026211808
20171026211834
20180103212743
20180108183307
20180119214651
20180125194653
00
20210710035447
20210722035447
20210730183235
20210909172000
20210927181326
20211122151130
20211124214934
20211202183645
20220114185221
20220114185340
20220224000811
20220323170000
20220429102000
20220531120530
20220614074223
20220811173540
20221003041349
20221003041400
20221011041400
20221020193600
20221021073300
20221021082433
20221027105023
20221114143122
20221114143410
20221125140132
20221208132122
20221215195500
20221215195800
20221215195900
20230116124310
20230116124412
20230131181311
20230322519590
20230402418590
20230411005111
20230508135423
20230523124323
20230818113222
20230914180801
20231027141322
20231114161723
20231117164230
20240115144230
20240214120130
20240306115329
20240314092811
20240427152123
20240612123726
20240729123726
20240802193726
20240806073726
20241009103726
\.


--
-- Data for Name: sessions; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.sessions (id, user_id, created_at, updated_at, factor_id, aal, not_after, refreshed_at, user_agent, ip, tag) FROM stdin;
\.


--
-- Data for Name: sso_domains; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.sso_domains (id, sso_provider_id, domain, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: sso_providers; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.sso_providers (id, resource_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: auth; Owner: -
--

COPY auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, invited_at, confirmation_token, confirmation_sent_at, recovery_token, recovery_sent_at, email_change_token_new, email_change, email_change_sent_at, last_sign_in_at, raw_app_meta_data, raw_user_meta_data, is_super_admin, created_at, updated_at, phone, phone_confirmed_at, phone_change, phone_change_token, phone_change_sent_at, email_change_token_current, email_change_confirm_status, banned_until, reauthentication_token, reauthentication_sent_at, is_sso_user, deleted_at, is_anonymous) FROM stdin;
\N	22222222-2222-2222-2222-222222222222	\N	\N	joao.silva@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	33333333-3333-3333-3333-333333333333	\N	\N	carlos.mendes@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	44444444-4444-4444-4444-444444444444	\N	\N	ana.rodrigues@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	55555555-5555-5555-5555-555555555555	\N	\N	roberto.silva@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	66666666-6666-6666-6666-666666666666	\N	\N	fernanda.lima@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	77777777-7777-7777-7777-777777777777	\N	\N	mariana.santos@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	88888888-8888-8888-8888-888888888888	\N	\N	juliana.costa@clinicasaojoao.com.br	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"tenant_id": "11111111-1111-1111-1111-111111111111"}	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00	\N	\N			\N		0	\N		\N	f	\N	f
\N	00000000-0000-0000-0000-000000000001	\N	authenticated	admin@demo.local	$2a$10$admin123hashedpasswordhere	2025-09-02 23:03:16.17561+00	\N	\N	\N	\N	\N	\N	\N	\N	\N	{"provider": "email", "providers": ["email"]}	{"name": "Admin VittaSystem", "role": "ADMIN", "tenant_id": "00000000-0000-0000-0000-000000000001"}	f	2025-09-02 23:03:16.17561+00	2025-09-02 23:03:16.17561+00	\N	\N			\N		0	\N		\N	f	\N	f
\.


--
-- Data for Name: account_balances; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.account_balances (id, tenant_id, account_id, cost_center_id, balance_date, beginning_balance, debit_total, credit_total, ending_balance, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: accounting_entries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounting_entries (id, tenant_id, entry_number, entry_date, description, total_debit, total_credit, entry_type, source_type, source_id, status, observations, created_by, created_at, updated_at, source_reference_type, source_reference_id, generated_by_rule_id, posted_at, posted_by) FROM stdin;
\.


--
-- Data for Name: accounting_entry_lines; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounting_entry_lines (id, tenant_id, accounting_entry_id, line_number, account_id, cost_center_id, debit_amount, credit_amount, line_description, created_at) FROM stdin;
\.


--
-- Data for Name: accounting_rules; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounting_rules (id, tenant_id, trigger_event, event_conditions, rule_name, rule_description, journal_entries, active, priority, created_at, updated_at) FROM stdin;
85e5b061-8065-49a0-8049-15ae136e42c5	00000000-0000-0000-0000-000000000001	payment_received	{}	Recebimento de Serviços	Lançamento de recebimento de prestação de serviços	[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]	t	1	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
6ecd06b0-a03c-405d-94d4-c94d2c7a01a5	00000000-0000-0000-0000-000000000001	payment_made	{}	Pagamento Fornecedor	Pagamento de compras/fornecedores	[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]	t	2	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
04f25744-c36d-4d86-b858-bae186af3496	00000000-0000-0000-0000-000000000001	nfse_issued	{}	Emissão NFS-e	Reconhecimento de receita pela emissão da NFS-e	[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]	t	3	2025-09-02 23:21:33.135681+00	2025-09-02 23:21:33.135681+00
d9695a27-42e6-48c1-b63e-b94de0a2fd42	00000000-0000-0000-0000-000000000001	payment_received	{}	Recebimento de Serviços	Lançamento de recebimento de prestação de serviços	[{"type": "debit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1", "cost_center_code": "CLI"}]	t	1	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
5e918a26-d22f-41d3-be06-b18e5d0b50e4	00000000-0000-0000-0000-000000000001	payment_made	{}	Pagamento Fornecedor	Pagamento de compras/fornecedores	[{"type": "debit", "formula": "amount", "description": "Material de Consumo", "account_code": "5.1.1.07"}, {"type": "credit", "formula": "amount", "description": "Caixa", "account_code": "1.1.1.01"}]	t	2	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
267eab71-7812-4b9b-84df-64741ed6a54c	00000000-0000-0000-0000-000000000001	nfse_issued	{}	Emissão NFS-e	Reconhecimento de receita pela emissão da NFS-e	[{"type": "debit", "formula": "amount", "description": "Contas a Receber", "account_code": "1.1.2.03"}, {"type": "credit", "formula": "amount", "description": "Receita de Serviços", "account_code": "4.1.1"}, {"type": "debit", "formula": "amount * 0.05", "description": "ISS (5%)", "account_code": "5.1.4.01"}, {"type": "credit", "formula": "amount * 0.05", "description": "ISS a Recolher", "account_code": "2.1.3.02"}]	t	3	2025-09-02 23:03:00.178662+00	2025-09-02 23:03:00.178662+00
\.


--
-- Data for Name: accounts_payable; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts_payable (id, tenant_id, supplier_id, cost_center_id, financial_category_id, document_number, description, total_amount, paid_amount, remaining_amount, installments_count, issue_date, due_date, status, observations, tags, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: accounts_receivable; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.accounts_receivable (id, tenant_id, customer_id, cost_center_id, financial_category_id, document_number, description, total_amount, received_amount, remaining_amount, installments_count, issue_date, due_date, status, observations, tags, created_at, updated_at) FROM stdin;
288ae6c7-303c-424c-a363-012f3b6bc34b	00000000-0000-0000-0000-000000000001	369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99	dd3e80b3-d0a5-472b-9fda-b19b50e282ed	c231f196-5071-4f20-826e-9457b4dba8f1	REC-001-2025	Tratamento ortodôntico - Lucas Ferreira	5472.00	500.00	4972.00	24	2025-08-31	2025-09-30	PARCIAL	\N	\N	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
1088eca6-077e-4ed6-86be-a72a79f5637d	00000000-0000-0000-0000-000000000001	3ffddcc9-803d-4f72-8fa8-fa43243bfa83	bf888a75-66f9-4e53-b649-446a814faaf4	e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc	REC-001-2025	Tratamento ortodôntico - Lucas Ferreira	5472.00	500.00	4972.00	24	2025-09-02	2025-10-02	PARCIAL	\N	\N	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


--
-- Data for Name: appointments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.appointments (id, tenant_id, patient_id, dentist_id, title, description, start_time, end_time, status, type, room, price, created_at, updated_at) FROM stdin;
9e1b8884-1aaa-4a12-b026-31fdd943b3d3	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	44444444-4444-4444-4444-444444444444	Consulta Ortodôntica Inicial	Primeira consulta para avaliação ortodôntica	2025-08-31 09:00:00+00	2025-08-31 10:00:00+00	scheduled	consultation	\N	450.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f95162b3-18e4-4997-865e-b52984476c58	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	55555555-5555-5555-5555-555555555555	Avaliação para Implante	Consulta para planejamento de implante dentário	2025-08-31 10:30:00+00	2025-08-31 11:30:00+00	scheduled	consultation	\N	280.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
cf0d3a8c-e0fa-40bd-a138-54c8ae339da5	00000000-0000-0000-0000-000000000001	86379d01-c884-4ec9-aeff-46df2229aa09	33333333-3333-3333-3333-333333333333	Consulta Odontopediátrica	Primeira consulta odontológica da criança	2025-08-31 14:00:00+00	2025-08-31 14:45:00+00	scheduled	pediatric	\N	120.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
61b6028c-189f-49be-9bb9-63f9db742a46	00000000-0000-0000-0000-000000000001	65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	22222222-2222-2222-2222-222222222222	Urgência - Dor de Dente	Atendimento de urgência por dor intensa	2025-08-31 16:00:00+00	2025-08-31 16:45:00+00	scheduled	emergency	\N	150.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
045fe668-0f17-462b-9b87-c27e92af6489	00000000-0000-0000-0000-000000000001	9164de27-0f3a-45d3-9486-7cd205acb0a4	33333333-3333-3333-3333-333333333333	Consulta para Prótese	Avaliação para confecção de prótese total	2025-09-01 08:00:00+00	2025-09-01 09:00:00+00	scheduled	consultation	\N	120.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546	00000000-0000-0000-0000-000000000001	b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	22222222-2222-2222-2222-222222222222	Clareamento Dental	Sessão de clareamento em consultório	2025-09-01 10:00:00+00	2025-09-01 11:30:00+00	scheduled	aesthetic	\N	650.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
c21d5ceb-460c-44d5-9217-4aa6019f5597	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	66666666-6666-6666-6666-666666666666	Raspagem Periodontal	Tratamento periodontal - primeira sessão	2025-09-01 15:00:00+00	2025-09-01 16:00:00+00	scheduled	treatment	\N	200.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
946ea68b-61f7-4149-a0c4-66714d364a18	00000000-0000-0000-0000-000000000001	f718e9e4-ac41-4631-a53a-ebe68f13775c	44444444-4444-4444-4444-444444444444	Manutenção Ortodôntica	Consulta mensal de manutenção	2025-09-01 16:30:00+00	2025-09-01 17:00:00+00	scheduled	maintenance	\N	220.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
2b918448-80da-46eb-b3e9-23fcfb1bba81	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	44444444-4444-4444-4444-444444444444	Instalação de Aparelho	Instalação do aparelho ortodôntico fixo	2025-09-07 09:00:00+00	2025-09-07 11:00:00+00	scheduled	treatment	\N	1800.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
405d524d-d18a-4af2-8d01-1a52f9c6cc26	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	55555555-5555-5555-5555-555555555555	Cirurgia de Implante	Cirurgia para instalação de implante	2025-09-07 14:00:00+00	2025-09-07 15:30:00+00	scheduled	surgery	\N	2500.00	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6133e19d-4881-4bb2-ae00-6216e7165120	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	44444444-4444-4444-4444-444444444444	Consulta Ortodôntica Inicial	Primeira consulta para avaliação ortodôntica	2025-09-02 09:00:00+00	2025-09-02 10:00:00+00	scheduled	consultation	\N	450.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
f264d78c-373e-4cf2-8219-dfc82ac9a106	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	55555555-5555-5555-5555-555555555555	Avaliação para Implante	Consulta para planejamento de implante dentário	2025-09-02 10:30:00+00	2025-09-02 11:30:00+00	scheduled	consultation	\N	280.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
3b318695-a239-4b4d-8db7-eac5e1e839a0	00000000-0000-0000-0000-000000000001	b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302	33333333-3333-3333-3333-333333333333	Consulta Odontopediátrica	Primeira consulta odontológica da criança	2025-09-02 14:00:00+00	2025-09-02 14:45:00+00	scheduled	pediatric	\N	120.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
129c53ba-e4a9-4cf2-bd90-ba939e794a0c	00000000-0000-0000-0000-000000000001	bf14ab46-bebb-4bf4-a667-313c01fd2481	22222222-2222-2222-2222-222222222222	Urgência - Dor de Dente	Atendimento de urgência por dor intensa	2025-09-02 16:00:00+00	2025-09-02 16:45:00+00	scheduled	emergency	\N	150.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
598d7f83-4d9f-4f07-8bc3-1e1f494b9575	00000000-0000-0000-0000-000000000001	af519203-ccdb-471e-9f1c-3ca437e7ddf4	33333333-3333-3333-3333-333333333333	Consulta para Prótese	Avaliação para confecção de prótese total	2025-09-03 08:00:00+00	2025-09-03 09:00:00+00	scheduled	consultation	\N	120.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
40cb2438-15bd-41a9-af07-b4798efe598a	00000000-0000-0000-0000-000000000001	d84382dc-3c1c-45e7-8507-c38cd0ac6563	22222222-2222-2222-2222-222222222222	Clareamento Dental	Sessão de clareamento em consultório	2025-09-03 10:00:00+00	2025-09-03 11:30:00+00	scheduled	aesthetic	\N	650.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
5b76f6ca-8465-49f0-bfd5-75963d75fbde	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	66666666-6666-6666-6666-666666666666	Raspagem Periodontal	Tratamento periodontal - primeira sessão	2025-09-03 15:00:00+00	2025-09-03 16:00:00+00	scheduled	treatment	\N	200.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
72d85c64-65bc-4d46-886d-67d05cb57482	00000000-0000-0000-0000-000000000001	28463302-c252-4683-8089-2d13cf0882d1	44444444-4444-4444-4444-444444444444	Manutenção Ortodôntica	Consulta mensal de manutenção	2025-09-03 16:30:00+00	2025-09-03 17:00:00+00	scheduled	maintenance	\N	220.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
dd8a3664-9b77-4273-b9ff-1ed78eab70f4	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	44444444-4444-4444-4444-444444444444	Instalação de Aparelho	Instalação do aparelho ortodôntico fixo	2025-09-09 09:00:00+00	2025-09-09 11:00:00+00	scheduled	treatment	\N	1800.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0ad8da16-ce51-4b83-9373-b492efe75b7f	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	55555555-5555-5555-5555-555555555555	Cirurgia de Implante	Cirurgia para instalação de implante	2025-09-09 14:00:00+00	2025-09-09 15:30:00+00	scheduled	surgery	\N	2500.00	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


--
-- Data for Name: audit_logs; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.audit_logs (id, tenant_id, user_id, action, table_name, record_id, old_values, new_values, ip_address, created_at) FROM stdin;
c29fdd60-5bfb-453a-a6ae-4adda3ba45e2	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9	\N	{"id": "b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9", "rg": null, "cpf": "00000000012", "email": "paciente12a.odontologia@tenantdemo.local", "phone": "(11) 90012-1012", "gender": "M", "status": "active", "address": {"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "121212"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-13", "created_at": "2025-09-05T17:41:06.083535+00:00", "first_name": "Paciente 12A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 12A", "phone": "(11) 98012-0000"}}	\N	2025-09-06 05:41:06.083535+00
8de7979b-a0d6-4c10-88db-812ed23cda3a	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16	\N	{"id": "a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16", "rg": null, "cpf": "00000000009", "email": "paciente9a.odontologia@tenantdemo.local", "phone": "(11) 90009-1009", "gender": "F", "status": "active", "address": {"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "999"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-10", "created_at": "2025-09-05T20:41:06.083535+00:00", "first_name": "Paciente 9A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 9A", "phone": "(11) 98009-0000"}}	\N	2025-09-06 05:41:06.083535+00
50aa8ed2-a9af-46fd-9ed2-beefd53b4bf5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	dfef517e-d626-4d8a-ad50-44befc953329	\N	{"id": "dfef517e-d626-4d8a-ad50-44befc953329", "rg": null, "cpf": "00000000016", "email": "paciente16a.odontologia@tenantdemo.local", "phone": "(11) 90016-1016", "gender": "M", "status": "active", "address": {"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "161616"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-17", "created_at": "2025-09-05T13:41:06.083535+00:00", "first_name": "Paciente 16A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 16A", "phone": "(11) 98016-0000"}}	\N	2025-09-06 05:41:06.083535+00
6113c7fc-debe-41a0-a1f0-0f30561c0dd3	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	156bf629-b988-4ece-b3a2-3823a0746505	\N	{"id": "156bf629-b988-4ece-b3a2-3823a0746505", "rg": null, "cpf": "00000000017", "email": "paciente17a.odontologia@tenantdemo.local", "phone": "(11) 90017-1017", "gender": "F", "status": "active", "address": {"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "171717"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-18", "created_at": "2025-09-05T12:41:06.083535+00:00", "first_name": "Paciente 17A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 17A", "phone": "(11) 98017-0000"}}	\N	2025-09-06 05:41:06.083535+00
9e266d26-cda5-49fc-89a8-98c3ffe533b3	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	63d3af3d-1053-405e-9635-7b52b37c4f70	\N	{"id": "63d3af3d-1053-405e-9635-7b52b37c4f70", "rg": null, "cpf": "00000000007", "email": "paciente7a.odontologia@tenantdemo.local", "phone": "(11) 90007-1007", "gender": "F", "status": "active", "address": {"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "777"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-08", "created_at": "2025-09-05T22:41:06.083535+00:00", "first_name": "Paciente 7A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 7A", "phone": "(11) 98007-0000"}}	\N	2025-09-06 05:41:06.083535+00
0e268776-8f14-4bfd-bfcf-767980fe6248	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	5a23c8b3-350f-429b-bfe5-b9f123d5a439	\N	{"id": "5a23c8b3-350f-429b-bfe5-b9f123d5a439", "rg": null, "cpf": "00000000004", "email": "paciente4a.odontologia@tenantdemo.local", "phone": "(11) 90004-1004", "gender": "M", "status": "active", "address": {"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "444"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-05", "created_at": "2025-09-06T01:41:06.083535+00:00", "first_name": "Paciente 4A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 4A", "phone": "(11) 98004-0000"}}	\N	2025-09-06 05:41:06.083535+00
4524066e-89a8-483f-b67e-09d729c4080e	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	4ada7976-2da9-442e-ba86-205ea8a23fc8	\N	{"id": "4ada7976-2da9-442e-ba86-205ea8a23fc8", "rg": null, "cpf": "00000000013", "email": "paciente13a.odontologia@tenantdemo.local", "phone": "(11) 90013-1013", "gender": "F", "status": "active", "address": {"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "131313"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-14", "created_at": "2025-09-05T16:41:06.083535+00:00", "first_name": "Paciente 13A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 13A", "phone": "(11) 98013-0000"}}	\N	2025-09-06 05:41:06.083535+00
98c2daf8-fe6c-41c5-bd6e-494b69cdf9c9	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	91f44d56-a824-4761-b49b-2dfe40320c20	\N	{"id": "91f44d56-a824-4761-b49b-2dfe40320c20", "rg": null, "cpf": "00000000011", "email": "paciente11a.odontologia@tenantdemo.local", "phone": "(11) 90011-1011", "gender": "F", "status": "active", "address": {"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "111111"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-12", "created_at": "2025-09-05T18:41:06.083535+00:00", "first_name": "Paciente 11A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 11A", "phone": "(11) 98011-0000"}}	\N	2025-09-06 05:41:06.083535+00
33edac77-ea0f-4d2a-98c3-3ee8dc096589	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	5d737e34-0ce0-473f-bdb6-3bd1c263a4df	\N	{"id": "5d737e34-0ce0-473f-bdb6-3bd1c263a4df", "rg": null, "cpf": "00000000021", "email": "paciente21a.odontologia@tenantdemo.local", "phone": "(11) 90021-1021", "gender": "F", "status": "active", "address": {"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "212121"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-22", "created_at": "2025-09-05T08:41:06.083535+00:00", "first_name": "Paciente 21A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 21A", "phone": "(11) 98021-0000"}}	\N	2025-09-06 05:41:06.083535+00
f7516661-7a0d-42b6-9e9e-d4dbbdcbd484	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	83c6b4f1-5f8a-4126-8bc7-2f4e26970143	\N	{"id": "83c6b4f1-5f8a-4126-8bc7-2f4e26970143", "rg": null, "cpf": "00000000018", "email": "paciente18a.odontologia@tenantdemo.local", "phone": "(11) 90018-1018", "gender": "M", "status": "active", "address": {"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "181818"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-19", "created_at": "2025-09-05T11:41:06.083535+00:00", "first_name": "Paciente 18A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 18A", "phone": "(11) 98018-0000"}}	\N	2025-09-06 05:41:06.083535+00
9a824f19-a1c4-46b9-bd58-422626ec6221	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	ddc06e12-6fae-4384-880d-cf8e7088b86b	\N	{"id": "ddc06e12-6fae-4384-880d-cf8e7088b86b", "rg": null, "cpf": "00000000014", "email": "paciente14a.odontologia@tenantdemo.local", "phone": "(11) 90014-1014", "gender": "M", "status": "active", "address": {"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "141414"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-15", "created_at": "2025-09-05T15:41:06.083535+00:00", "first_name": "Paciente 14A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 14A", "phone": "(11) 98014-0000"}}	\N	2025-09-06 05:41:06.083535+00
8408c86b-3005-494d-bf84-09118eccc746	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	06a674f7-6e8f-4859-8d81-bc95fc0a28e9	\N	{"id": "06a674f7-6e8f-4859-8d81-bc95fc0a28e9", "rg": null, "cpf": "00000000019", "email": "paciente19a.odontologia@tenantdemo.local", "phone": "(11) 90019-1019", "gender": "F", "status": "active", "address": {"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "191919"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-20", "created_at": "2025-09-05T10:41:06.083535+00:00", "first_name": "Paciente 19A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 19A", "phone": "(11) 98019-0000"}}	\N	2025-09-06 05:41:06.083535+00
2d2f9462-31cc-4eed-b27f-730f0fa3081b	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	4a2c1116-196b-4d36-87dd-b4beb8e50809	\N	{"id": "4a2c1116-196b-4d36-87dd-b4beb8e50809", "rg": null, "cpf": "00000000020", "email": "paciente20a.odontologia@tenantdemo.local", "phone": "(11) 90020-1020", "gender": "M", "status": "active", "address": {"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "202020"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-21", "created_at": "2025-09-05T09:41:06.083535+00:00", "first_name": "Paciente 20A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 20A", "phone": "(11) 98020-0000"}}	\N	2025-09-06 05:41:06.083535+00
f79ec495-e7a1-4fe0-9fd2-33e98696ca29	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8	\N	{"id": "c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8", "rg": null, "cpf": "00000000005", "email": "paciente5a.odontologia@tenantdemo.local", "phone": "(11) 90005-1005", "gender": "F", "status": "active", "address": {"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "555"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-06", "created_at": "2025-09-06T00:41:06.083535+00:00", "first_name": "Paciente 5A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 5A", "phone": "(11) 98005-0000"}}	\N	2025-09-06 05:41:06.083535+00
6cd06d99-b325-40b2-833f-be5ed210bbff	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d	\N	{"id": "f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d", "rg": null, "cpf": "00000000006", "email": "paciente6a.odontologia@tenantdemo.local", "phone": "(11) 90006-1006", "gender": "M", "status": "active", "address": {"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "666"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-07", "created_at": "2025-09-05T23:41:06.083535+00:00", "first_name": "Paciente 6A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 6A", "phone": "(11) 98006-0000"}}	\N	2025-09-06 05:41:06.083535+00
0db77ad5-65cc-4a5c-a95c-d218b2049d22	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	25aeb25d-a3de-4945-ad4d-26b4257c880e	\N	{"id": "25aeb25d-a3de-4945-ad4d-26b4257c880e", "rg": null, "cpf": "00000000010", "email": "paciente10a.odontologia@tenantdemo.local", "phone": "(11) 90010-1010", "gender": "M", "status": "active", "address": {"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "101010"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-11", "created_at": "2025-09-05T19:41:06.083535+00:00", "first_name": "Paciente 10A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 10A", "phone": "(11) 98010-0000"}}	\N	2025-09-06 05:41:06.083535+00
8a56029f-1b10-402f-aa0f-7519495a9df1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	6eee2891-e921-44f4-a319-4e831d33fbee	\N	{"id": "6eee2891-e921-44f4-a319-4e831d33fbee", "rg": null, "cpf": "00000000015", "email": "paciente15a.odontologia@tenantdemo.local", "phone": "(11) 90015-1015", "gender": "F", "status": "active", "address": {"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "151515"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-16", "created_at": "2025-09-05T14:41:06.083535+00:00", "first_name": "Paciente 15A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 15A", "phone": "(11) 98015-0000"}}	\N	2025-09-06 05:41:06.083535+00
6fcf2187-4d91-45e2-bdb9-5a314cd211de	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	1170b656-7992-4e7a-a7a1-7fadd253f7b5	\N	{"id": "1170b656-7992-4e7a-a7a1-7fadd253f7b5", "rg": null, "cpf": "00000000008", "email": "paciente8a.odontologia@tenantdemo.local", "phone": "(11) 90008-1008", "gender": "M", "status": "active", "address": {"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}, "rg_state": null, "insurance": {"plan": "Unimed", "number": "888"}, "last_name": "Odontologia", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-01-09", "created_at": "2025-09-05T21:41:06.083535+00:00", "first_name": "Paciente 8A", "profession": null, "updated_at": "2025-09-06T05:41:06.083535+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": {"name": "Contato 8A", "phone": "(11) 98008-0000"}}	\N	2025-09-06 05:41:06.083535+00
ca477d4c-9c34-4504-bf76-9242e193b658	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	3612445a-1522-4a07-83bb-735071bd9763	\N	{"id": "3612445a-1522-4a07-83bb-735071bd9763", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}	\N	2025-08-31 22:23:48.919887+00
216fc2d3-6a8d-4d08-a3ee-7efac9f598e1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5	\N	{"id": "bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.919887+00
5ee2cd24-f067-4f8e-b2d0-3e2442f4b9f5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	966031fe-b023-4384-9f12-20907b953794	\N	{"id": "966031fe-b023-4384-9f12-20907b953794", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-08-31T22:23:48.919887+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-08-31T22:23:48.919887+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.919887+00
5a895b2e-b328-4d58-84bc-d0ae391ce935	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	\N	{"id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.975277+00
5307e493-8ec4-4e6e-a5f7-117e2cfb0bfa	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	0aece068-3385-4e3f-ad31-370779d9614f	\N	{"id": "0aece068-3385-4e3f-ad31-370779d9614f", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.975277+00
c2e98eb9-656e-48db-b57d-84326f6d63c5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	86379d01-c884-4ec9-aeff-46df2229aa09	\N	{"id": "86379d01-c884-4ec9-aeff-46df2229aa09", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}	\N	2025-08-31 22:23:48.975277+00
a98ae4e6-3246-4725-882f-fa985299b429	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	9164de27-0f3a-45d3-9486-7cd205acb0a4	\N	{"id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "José", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
70d1037f-9df2-4a5f-8ba5-f8479522ef71	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546	\N	{"id": "bc7be0f4-0e6f-4ffe-a3f8-2b3530dd8546", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-01T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "start_time": "2025-09-01T10:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Sessão de clareamento em consultório"}	\N	2025-08-31 22:23:48.975277+00
e25ff237-0d98-47f1-a6ee-358dac79d2b2	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	\N	{"id": "b965cda3-4a9f-4b3d-bdc4-84e40e6b244b", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}	\N	2025-08-31 22:23:48.975277+00
b4283854-5ec9-4967-8391-135242d903a5	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	53121223-bdf3-46c4-8993-db32fa9b017e	\N	{"id": "53121223-bdf3-46c4-8993-db32fa9b017e", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
43f77e00-9dfb-400e-8319-be072a71f779	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	\N	{"id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}	\N	2025-08-31 22:23:48.975277+00
891ef1dd-eef7-40ca-9b72-0e0f97182b9d	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	f718e9e4-ac41-4631-a53a-ebe68f13775c	\N	{"id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-08-31T22:23:48.975277+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-08-31T22:23:48.975277+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}	\N	2025-08-31 22:23:48.975277+00
1053096d-bc89-4d35-8bac-bcfcb3320b18	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	9e1b8884-1aaa-4a12-b026-31fdd943b3d3	\N	{"id": "9e1b8884-1aaa-4a12-b026-31fdd943b3d3", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-08-31T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-08-31T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta para avaliação ortodôntica"}	\N	2025-08-31 22:23:48.975277+00
9c72cde8-3010-4f8e-9c30-0c25fd5c1366	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	f95162b3-18e4-4997-865e-b52984476c58	\N	{"id": "f95162b3-18e4-4997-865e-b52984476c58", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-08-31T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-08-31T10:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta para planejamento de implante dentário"}	\N	2025-08-31 22:23:48.975277+00
b7922636-3358-4708-b880-de7eb94ff2b6	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	cf0d3a8c-e0fa-40bd-a138-54c8ae339da5	\N	{"id": "cf0d3a8c-e0fa-40bd-a138-54c8ae339da5", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-08-31T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "86379d01-c884-4ec9-aeff-46df2229aa09", "start_time": "2025-08-31T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Primeira consulta odontológica da criança"}	\N	2025-08-31 22:23:48.975277+00
89525424-550e-4099-9038-599e54bc7def	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	61b6028c-189f-49be-9bb9-63f9db742a46	\N	{"id": "61b6028c-189f-49be-9bb9-63f9db742a46", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-08-31T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "65cce4b0-29d6-4e4e-a4f8-343c6d264f6a", "start_time": "2025-08-31T16:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Atendimento de urgência por dor intensa"}	\N	2025-08-31 22:23:48.975277+00
d0ab3c1c-51b3-459f-89ea-4542e83ddf0b	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	045fe668-0f17-462b-9b87-c27e92af6489	\N	{"id": "045fe668-0f17-462b-9b87-c27e92af6489", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-01T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "9164de27-0f3a-45d3-9486-7cd205acb0a4", "start_time": "2025-09-01T08:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Avaliação para confecção de prótese total"}	\N	2025-08-31 22:23:48.975277+00
e69fe627-6e19-414f-8b57-98ebea9ad487	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	c21d5ceb-460c-44d5-9217-4aa6019f5597	\N	{"id": "c21d5ceb-460c-44d5-9217-4aa6019f5597", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-01T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "53121223-bdf3-46c4-8993-db32fa9b017e", "start_time": "2025-09-01T15:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Tratamento periodontal - primeira sessão"}	\N	2025-08-31 22:23:48.975277+00
1584cadc-b3d7-4a7f-85a1-879c8e582bc0	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	946ea68b-61f7-4149-a0c4-66714d364a18	\N	{"id": "946ea68b-61f7-4149-a0c4-66714d364a18", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-01T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "f718e9e4-ac41-4631-a53a-ebe68f13775c", "start_time": "2025-09-01T16:30:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Consulta mensal de manutenção"}	\N	2025-08-31 22:23:48.975277+00
fd08e8cb-d821-4e29-b8a4-8fb1e96c6269	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	2b918448-80da-46eb-b3e9-23fcfb1bba81	\N	{"id": "2b918448-80da-46eb-b3e9-23fcfb1bba81", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-07T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "start_time": "2025-09-07T09:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Instalação do aparelho ortodôntico fixo"}	\N	2025-08-31 22:23:48.975277+00
e9ec47ed-a4d1-4111-8cc5-1b7f38965eb4	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	405d524d-d18a-4af2-8d01-1a52f9c6cc26	\N	{"id": "405d524d-d18a-4af2-8d01-1a52f9c6cc26", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-07T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "0aece068-3385-4e3f-ad31-370779d9614f", "start_time": "2025-09-07T14:00:00+00:00", "updated_at": "2025-08-31T22:23:48.975277+00:00", "description": "Cirurgia para instalação de implante"}	\N	2025-08-31 22:23:48.975277+00
bf7dbcc9-81a6-4a7c-9c77-55f7ac6400bb	00000000-0000-0000-0000-000000000001	\N	INSERT	quotes	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	\N	{"id": "d43cd6cd-ba6c-46cf-9420-13a0ee74d762", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "patient_id": "87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6", "updated_at": "2025-08-31T22:23:48.975277+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-09-30", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}	\N	2025-08-31 22:23:48.975277+00
e5baae54-633d-48d9-becd-e131c917c261	00000000-0000-0000-0000-000000000001	\N	INSERT	accounts_receivable	288ae6c7-303c-424c-a363-012f3b6bc34b	\N	{"id": "288ae6c7-303c-424c-a363-012f3b6bc34b", "tags": null, "status": "PARCIAL", "due_date": "2025-09-30", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-08-31T22:23:48.975277+00:00", "issue_date": "2025-08-31", "updated_at": "2025-08-31T22:23:48.975277+00:00", "customer_id": "369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "dd3e80b3-d0a5-472b-9fda-b19b50e282ed", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "c231f196-5071-4f20-826e-9457b4dba8f1"}	\N	2025-08-31 22:23:48.975277+00
89608e7c-0141-4f7d-8cae-ebc498addfa0	00000000-0000-0000-0000-000000000001	\N	SYSTEM_SETUP	complete_test_data	4a3ce408-4d33-40db-b555-9beaecff3559	\N	{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-08-31T22:23:48.975277+00:00"}	\N	2025-08-31 22:23:48.975277+00
c19280d2-9fb9-43ba-9c2f-15e13d9550bd	00000000-0000-0000-0000-000000000001	\N	MIGRATION_APPLIED	database	32180121-7b92-4342-8ece-6eecc405b92a	\N	{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}	127.0.0.1	2025-08-31 22:23:49.124803+00
6194d674-0b23-471e-81f0-978795a1161e	11111111-1111-1111-1111-111111111111	\N	INSERT	patients	73a9b728-89d2-4e47-92cd-5df455713f8d	\N	{"id": "73a9b728-89d2-4e47-92cd-5df455713f8d", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-08-31T22:23:49.541575+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:49.541575+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-08-31 22:23:49.541575+00
98389df9-251e-49cd-bb1d-72e0588ac92c	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	99d07d1e-04b4-4e3e-945b-07e3bd60ef7e	\N	{"id": "99d07d1e-04b4-4e3e-945b-07e3bd60ef7e", "rg": "12.345.678-9", "cpf": "00000000001", "email": "maria.santos@email.com", "phone": "(11) 91234-5678", "gender": "F", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-03-15", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}, "emergency_contact": {"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}}	\N	2025-09-02 23:02:59.768139+00
7f007556-6b42-4201-be7e-1275094a9f23	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	20644fe6-6796-4e7c-8806-9cd5052a1c99	\N	{"id": "20644fe6-6796-4e7c-8806-9cd5052a1c99", "rg": "23.456.789-0", "cpf": "00000000002", "email": "pedro.oliveira@email.com", "phone": "(11) 92345-6789", "gender": "M", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1990-07-22", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Pedro", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": []}, "emergency_contact": {"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.768139+00
0050a3b3-f831-4e47-a6e8-79174fe72611	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	6482be88-552d-444e-a348-d6809e442fc3	\N	{"id": "6482be88-552d-444e-a348-d6809e442fc3", "rg": "34.567.890-1", "cpf": "00000000003", "email": "ana.costa@email.com", "phone": "(11) 93456-7890", "gender": "F", "status": "active", "address": {"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}, "rg_state": null, "insurance": null, "last_name": "Costa", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-11-08", "created_at": "2025-09-02T23:02:59.768139+00:00", "first_name": "Ana", "profession": null, "updated_at": "2025-09-02T23:02:59.768139+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}, "emergency_contact": {"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.768139+00
40bcfb15-d4fb-4c94-98b3-4e1b4430202c	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	be001506-1373-4692-916a-cb59ed471609	\N	{"id": "be001506-1373-4692-916a-cb59ed471609", "rg": "12.345.678-1", "cpf": "12312312312", "email": "lucas.ferreira@email.com", "phone": "(11) 91111-2222", "gender": "M", "status": "active", "address": {"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}, "rg_state": null, "insurance": null, "last_name": "Ferreira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2005-08-15", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Lucas", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}, "emergency_contact": {"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.824472+00
479c8d5d-36de-4d0c-b607-26f042d4e3d1	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	916e8cca-b562-4bee-9dc1-3ec87908a584	\N	{"id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "rg": "23.456.789-2", "cpf": "23423423423", "email": "sandra.almeida@email.com", "phone": "(11) 93333-4444", "gender": "F", "status": "active", "address": {"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}, "rg_state": null, "insurance": null, "last_name": "Almeida", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1978-03-22", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sandra", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}, "emergency_contact": {"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.824472+00
d61ff2da-f613-4f8e-ab1f-4cabfd4050dc	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302	\N	{"id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "rg": "34.567.890-3", "cpf": "34534534534", "email": "sofia.ribeiro@email.com", "phone": "(11) 95555-6666", "gender": "F", "status": "active", "address": {"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}, "rg_state": null, "insurance": null, "last_name": "Ribeiro", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "2015-12-10", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Sofia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}, "emergency_contact": {"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}}	\N	2025-09-02 23:02:59.824472+00
047dac01-23dc-4d0a-ae54-7d3f13ecdc6b	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	129c53ba-e4a9-4cf2-bd90-ba939e794a0c	\N	{"id": "129c53ba-e4a9-4cf2-bd90-ba939e794a0c", "room": null, "type": "emergency", "price": 150.00, "title": "Urgência - Dor de Dente", "status": "scheduled", "end_time": "2025-09-02T16:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "start_time": "2025-09-02T16:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Atendimento de urgência por dor intensa"}	\N	2025-09-02 23:02:59.824472+00
a2f269f4-abe4-48c4-9056-46dfa3ea385f	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	af519203-ccdb-471e-9f1c-3ca437e7ddf4	\N	{"id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "rg": "45.678.901-4", "cpf": "45645645645", "email": "jose.oliveira@email.com", "phone": "(11) 97777-8888", "gender": "M", "status": "active", "address": {"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}, "rg_state": null, "insurance": null, "last_name": "Oliveira", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1945-05-18", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "José", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}, "emergency_contact": {"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
52faaaad-097e-4b3f-8217-55af2eb60798	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	40cb2438-15bd-41a9-af07-b4798efe598a	\N	{"id": "40cb2438-15bd-41a9-af07-b4798efe598a", "room": null, "type": "aesthetic", "price": 650.00, "title": "Clareamento Dental", "status": "scheduled", "end_time": "2025-09-03T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "22222222-2222-2222-2222-222222222222", "patient_id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "start_time": "2025-09-03T10:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Sessão de clareamento em consultório"}	\N	2025-09-02 23:02:59.824472+00
7120a7b1-efa5-4ae4-8770-d991011e1952	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	d84382dc-3c1c-45e7-8507-c38cd0ac6563	\N	{"id": "d84382dc-3c1c-45e7-8507-c38cd0ac6563", "rg": "56.789.012-5", "cpf": "56756756756", "email": "camila.martins@email.com", "phone": "(11) 99999-0000", "gender": "F", "status": "active", "address": {"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}, "rg_state": null, "insurance": null, "last_name": "Martins", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1992-09-30", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Camila", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}, "emergency_contact": {"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}}	\N	2025-09-02 23:02:59.824472+00
33ffa999-1564-4c1f-ba05-73325613fb65	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	31007b16-0d12-40ab-86e2-d0f3d4585ef5	\N	{"id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "rg": "67.890.123-6", "cpf": "67867867867", "email": "ricardo.lima@email.com", "phone": "(11) 91111-0000", "gender": "M", "status": "active", "address": {"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}, "rg_state": null, "insurance": null, "last_name": "Lima", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1985-11-12", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Ricardo", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}, "emergency_contact": {"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
0103e83c-7023-4c20-9ca2-76e773030e1e	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	bf14ab46-bebb-4bf4-a667-313c01fd2481	\N	{"id": "bf14ab46-bebb-4bf4-a667-313c01fd2481", "rg": "78.901.234-7", "cpf": "78978978978", "email": "fernando.santos@email.com", "phone": "(11) 93333-0000", "gender": "M", "status": "active", "address": {"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1988-07-25", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Fernando", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}, "emergency_contact": {"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}}	\N	2025-09-02 23:02:59.824472+00
664bdbd3-4e81-4f96-a6ba-23f92844465b	00000000-0000-0000-0000-000000000001	\N	INSERT	patients	28463302-c252-4683-8089-2d13cf0882d1	\N	{"id": "28463302-c252-4683-8089-2d13cf0882d1", "rg": "89.012.345-8", "cpf": "89089089089", "email": "patricia.mendes@email.com", "phone": "(11) 95555-0000", "gender": "F", "status": "active", "address": {"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}, "rg_state": null, "insurance": null, "last_name": "Mendes", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": "1975-01-08", "created_at": "2025-09-02T23:02:59.824472+00:00", "first_name": "Patricia", "profession": null, "updated_at": "2025-09-02T23:02:59.824472+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": {"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}, "emergency_contact": {"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}}	\N	2025-09-02 23:02:59.824472+00
cfde3200-aa10-4045-aa8a-049dc58b883f	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	6133e19d-4881-4bb2-ae00-6216e7165120	\N	{"id": "6133e19d-4881-4bb2-ae00-6216e7165120", "room": null, "type": "consultation", "price": 450.00, "title": "Consulta Ortodôntica Inicial", "status": "scheduled", "end_time": "2025-09-02T10:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-02T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta para avaliação ortodôntica"}	\N	2025-09-02 23:02:59.824472+00
7bbe50f9-f041-439c-8590-2e38561df4ce	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	f264d78c-373e-4cf2-8219-dfc82ac9a106	\N	{"id": "f264d78c-373e-4cf2-8219-dfc82ac9a106", "room": null, "type": "consultation", "price": 280.00, "title": "Avaliação para Implante", "status": "scheduled", "end_time": "2025-09-02T11:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-02T10:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta para planejamento de implante dentário"}	\N	2025-09-02 23:02:59.824472+00
f3652e6e-f016-4d67-ba3b-002673d8afe3	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	3b318695-a239-4b4d-8db7-eac5e1e839a0	\N	{"id": "3b318695-a239-4b4d-8db7-eac5e1e839a0", "room": null, "type": "pediatric", "price": 120.00, "title": "Consulta Odontopediátrica", "status": "scheduled", "end_time": "2025-09-02T14:45:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "b1b2bad2-dcbb-4a8a-b1c9-e6c5755a2302", "start_time": "2025-09-02T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Primeira consulta odontológica da criança"}	\N	2025-09-02 23:02:59.824472+00
4f8ee1d1-8ca0-4e8f-8f54-c6c735afd6a7	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	598d7f83-4d9f-4f07-8bc3-1e1f494b9575	\N	{"id": "598d7f83-4d9f-4f07-8bc3-1e1f494b9575", "room": null, "type": "consultation", "price": 120.00, "title": "Consulta para Prótese", "status": "scheduled", "end_time": "2025-09-03T09:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "33333333-3333-3333-3333-333333333333", "patient_id": "af519203-ccdb-471e-9f1c-3ca437e7ddf4", "start_time": "2025-09-03T08:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Avaliação para confecção de prótese total"}	\N	2025-09-02 23:02:59.824472+00
3a29961e-464a-42a2-9593-a004271dedf9	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	5b76f6ca-8465-49f0-bfd5-75963d75fbde	\N	{"id": "5b76f6ca-8465-49f0-bfd5-75963d75fbde", "room": null, "type": "treatment", "price": 200.00, "title": "Raspagem Periodontal", "status": "scheduled", "end_time": "2025-09-03T16:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "66666666-6666-6666-6666-666666666666", "patient_id": "31007b16-0d12-40ab-86e2-d0f3d4585ef5", "start_time": "2025-09-03T15:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Tratamento periodontal - primeira sessão"}	\N	2025-09-02 23:02:59.824472+00
61aa987d-dd57-40be-8f67-9866cce5ebee	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	72d85c64-65bc-4d46-886d-67d05cb57482	\N	{"id": "72d85c64-65bc-4d46-886d-67d05cb57482", "room": null, "type": "maintenance", "price": 220.00, "title": "Manutenção Ortodôntica", "status": "scheduled", "end_time": "2025-09-03T17:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "28463302-c252-4683-8089-2d13cf0882d1", "start_time": "2025-09-03T16:30:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Consulta mensal de manutenção"}	\N	2025-09-02 23:02:59.824472+00
fb1b5ab1-59e0-47cc-875a-dee4c4dc8b7d	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	dd8a3664-9b77-4273-b9ff-1ed78eab70f4	\N	{"id": "dd8a3664-9b77-4273-b9ff-1ed78eab70f4", "room": null, "type": "treatment", "price": 1800.00, "title": "Instalação de Aparelho", "status": "scheduled", "end_time": "2025-09-09T11:00:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "44444444-4444-4444-4444-444444444444", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "start_time": "2025-09-09T09:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Instalação do aparelho ortodôntico fixo"}	\N	2025-09-02 23:02:59.824472+00
08af512b-d120-472c-8792-89e5ff2e9a65	00000000-0000-0000-0000-000000000001	\N	INSERT	appointments	0ad8da16-ce51-4b83-9373-b492efe75b7f	\N	{"id": "0ad8da16-ce51-4b83-9373-b492efe75b7f", "room": null, "type": "surgery", "price": 2500.00, "title": "Cirurgia de Implante", "status": "scheduled", "end_time": "2025-09-09T15:30:00+00:00", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "dentist_id": "55555555-5555-5555-5555-555555555555", "patient_id": "916e8cca-b562-4bee-9dc1-3ec87908a584", "start_time": "2025-09-09T14:00:00+00:00", "updated_at": "2025-09-02T23:02:59.824472+00:00", "description": "Cirurgia para instalação de implante"}	\N	2025-09-02 23:02:59.824472+00
798efc85-703a-4bfa-9b6f-5c107c08017d	00000000-0000-0000-0000-000000000001	\N	INSERT	quotes	4b8252a9-01a2-495c-8b07-2d516bc376eb	\N	{"id": "4b8252a9-01a2-495c-8b07-2d516bc376eb", "title": "Orçamento - Tratamento Ortodôntico Completo", "status": "ENVIADO", "subtotal": 6080.00, "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "patient_id": "be001506-1373-4692-916a-cb59ed471609", "updated_at": "2025-09-02T23:02:59.824472+00:00", "approved_by": null, "description": "Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses", "down_payment": 500.00, "quote_number": "ORC-001-2025", "total_amount": 5472.00, "approved_date": null, "validity_date": "2025-10-02", "internal_notes": null, "payment_method": "Cartão de crédito em 24x", "discount_amount": 608.00, "professional_id": "44444444-4444-4444-4444-444444444444", "discount_percent": 10.00, "rejection_reason": null, "terms_conditions": "Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.", "installment_value": 207.17, "treatment_plan_id": null, "installments_count": 24}	\N	2025-09-02 23:02:59.824472+00
7be28b55-e43e-4f7b-a856-2fe22c96c5b8	00000000-0000-0000-0000-000000000001	\N	INSERT	accounts_receivable	1088eca6-077e-4ed6-86be-a72a79f5637d	\N	{"id": "1088eca6-077e-4ed6-86be-a72a79f5637d", "tags": null, "status": "PARCIAL", "due_date": "2025-10-02", "tenant_id": "00000000-0000-0000-0000-000000000001", "created_at": "2025-09-02T23:02:59.824472+00:00", "issue_date": "2025-09-02", "updated_at": "2025-09-02T23:02:59.824472+00:00", "customer_id": "3ffddcc9-803d-4f72-8fa8-fa43243bfa83", "description": "Tratamento ortodôntico - Lucas Ferreira", "observations": null, "total_amount": 5472.00, "cost_center_id": "bf888a75-66f9-4e53-b649-446a814faaf4", "document_number": "REC-001-2025", "received_amount": 500.00, "remaining_amount": 4972.00, "installments_count": 24, "financial_category_id": "e1d7f096-1b43-4d4d-8bc4-8c25d6a34bdc"}	\N	2025-09-02 23:02:59.824472+00
fde7efcd-8544-497b-9830-e2cda35ffd64	00000000-0000-0000-0000-000000000001	\N	SYSTEM_SETUP	complete_test_data	41ab0c83-a76c-4e39-87cc-4397794e8cc4	\N	{"message": "Dados completos para testes inseridos com sucesso", "timestamp": "2025-09-02T23:02:59.824472+00:00"}	\N	2025-09-02 23:02:59.824472+00
1e894abc-7dc6-4403-a6bf-d04f20143e19	00000000-0000-0000-0000-000000000001	\N	MIGRATION_APPLIED	database	d82fcb2c-0ca4-4e58-840f-2cd23ac8d67b	\N	{"sprint": "1", "features": ["asaas_gateway", "kanban_board", "notifications"], "tables_created": ["payment_gateway_configurations", "payment_transactions"], "tables_modified": ["treatment_plans"], "functions_created": ["notify_quote_status_change", "update_kanban_position", "get_asaas_config"]}	127.0.0.1	2025-09-02 23:03:00.241275+00
09172c69-22c9-46ff-ae1d-603b526f0fde	11111111-1111-1111-1111-111111111111	\N	INSERT	patients	ca173e25-c9c4-448d-bf04-57c509822754	\N	{"id": "ca173e25-c9c4-448d-bf04-57c509822754", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "11111111-1111-1111-1111-111111111111", "birth_date": null, "created_at": "2025-09-02T23:03:00.598086+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-09-02T23:03:00.598086+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-09-02 23:03:00.598086+00
8689c58f-6bb3-474b-ac64-9fed53356d1a	00000000-0000-0000-0000-000000000001	\N	UPDATE	patients	73a9b728-89d2-4e47-92cd-5df455713f8d	\N	{"id": "73a9b728-89d2-4e47-92cd-5df455713f8d", "rg": null, "cpf": "00000000000", "email": null, "phone": "(11) 90000-0000", "gender": null, "status": "active", "address": null, "rg_state": null, "insurance": null, "last_name": "Santos", "rg_issuer": null, "tenant_id": "00000000-0000-0000-0000-000000000001", "birth_date": null, "created_at": "2025-08-31T22:23:49.541575+00:00", "first_name": "Maria", "profession": null, "updated_at": "2025-08-31T22:23:49.541575+00:00", "nationality": "Brasileira", "marital_status": null, "responsible_id": null, "medical_history": null, "emergency_contact": null}	\N	2025-09-06 15:36:21.701632+00
\.


--
-- Data for Name: bancos_brasil; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bancos_brasil (id, codigo_bacen, nome_banco, nome_completo, ispb, tipo_instituicao, ativo, popular, digital, created_at) FROM stdin;
\.


--
-- Data for Name: bank_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bank_accounts (id, tenant_id, chart_account_id, name, bank_code, bank_name, agency, account_number, account_type, initial_balance, current_balance, active, created_at, updated_at, auto_import, ofx_import_enabled, last_statement_date, last_reconciled_date) FROM stdin;
833a4e21-98e2-4313-9c3d-f6597f233e7e	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Banco do Brasil - Conta Corrente	001	Banco do Brasil S.A.	1234-5	12345-6	CORRENTE	50000.00	60000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
a8546f01-6107-4c97-804f-2e4f38ef6e7b	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Bradesco - Conta Corrente	237	Banco Bradesco S.A.	0987-6	98765-4	CORRENTE	25000.00	35000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
0974fa56-cac6-4139-9fe8-77d507cf9189	00000000-0000-0000-0000-000000000001	532271c8-cb6e-4ed5-a326-ea30dddb9ffc	Itaú - Poupança	341	Itaú Unibanco S.A.	5678-9	56789-0	POUPANCA	10000.00	20000.00	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	f	t	\N	\N
f8a510d1-0de3-49b2-bafb-38ac2f1d4f24	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Banco do Brasil - Conta Corrente	001	Banco do Brasil S.A.	1234-5	12345-6	CORRENTE	50000.00	60000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
bb44e63f-f1c2-4300-9c50-306cfb532895	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Bradesco - Conta Corrente	237	Banco Bradesco S.A.	0987-6	98765-4	CORRENTE	25000.00	35000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
bf536da2-4215-494f-a7b7-ccc7a025b7fb	00000000-0000-0000-0000-000000000001	f631c94d-62aa-4483-9a92-33d3a4c1fc9f	Itaú - Poupança	341	Itaú Unibanco S.A.	5678-9	56789-0	POUPANCA	10000.00	20000.00	t	2025-09-02 23:02:59.768139+00	2025-09-02 23:02:59.768139+00	f	t	\N	\N
\.


--
-- Data for Name: bank_reconciliation_suggestions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bank_reconciliation_suggestions (id, tenant_id, bank_transaction_id, suggested_entity_type, suggested_entity_id, confidence_score, match_criteria, status, processed_at, processed_by, created_at) FROM stdin;
\.


--
-- Data for Name: bank_statement_imports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bank_statement_imports (id, tenant_id, bank_account_id, filename, file_hash, file_size, statement_start_date, statement_end_date, opening_balance, closing_balance, status, total_transactions, processed_transactions, matched_transactions, error_message, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: bank_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.bank_transactions (id, tenant_id, bank_account_id, import_id, transaction_date, value_date, amount, transaction_type, description, memo, reference_number, reconciled, reconciled_at, reconciled_by, matched_entity_type, matched_entity_id, created_at) FROM stdin;
\.


--
-- Data for Name: brazilian_banks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.brazilian_banks (id, bank_code, bank_name, bank_full_name, is_popular, is_digital, created_at) FROM stdin;
\.


--
-- Data for Name: brazilian_cities_iss; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.brazilian_cities_iss (id, ibge_code, city_name, state_code, iss_rate, nfse_required, created_at) FROM stdin;
\.


--
-- Data for Name: cfop_codes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cfop_codes (id, cfop_code, description, operation_type, applies_to_services, generates_iss, active, created_at) FROM stdin;
\.


--
-- Data for Name: chart_of_accounts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.chart_of_accounts (id, tenant_id, code, name, type, nature, class, parent_id, level, accepts_entry, active, created_at, updated_at) FROM stdin;
0cbe3f36-2e3b-4fd5-aaca-5a89a5e9fc9f	00000000-0000-0000-0000-000000000001	1	ATIVO	SINTETICA	DEBITO	ATIVO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
56e4a38d-fa77-4eda-a3f1-f2519b3cda36	00000000-0000-0000-0000-000000000001	1.1	ATIVO CIRCULANTE	SINTETICA	DEBITO	ATIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0541072d-e6f7-4b4e-9e63-cf21caaa0197	00000000-0000-0000-0000-000000000001	1.1.01	DISPONIBILIDADES	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f22b4a8c-4aed-4cb8-8b27-578728b8c082	00000000-0000-0000-0000-000000000001	1.1.01.01	Caixa	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
532271c8-cb6e-4ed5-a326-ea30dddb9ffc	00000000-0000-0000-0000-000000000001	1.1.01.02	Bancos Conta Movimento	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
6b1b9869-4cfc-4267-9bbf-11644a836ae9	00000000-0000-0000-0000-000000000001	1.1.01.03	Aplicações Financeiras de Liquidez Imediata	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
74a874d3-ea96-4ee4-a12f-31ebe3f73733	00000000-0000-0000-0000-000000000001	1.1.02	DIREITOS REALIZÁVEIS NO CURSO DO EXERCÍCIO SEGUINTE	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
852a795c-87cd-4b29-8c0c-e8d4d2ef0944	00000000-0000-0000-0000-000000000001	1.1.02.01	Clientes	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
caebb2fd-b191-4816-9b68-fc3c46559ee9	00000000-0000-0000-0000-000000000001	1.1.02.02	Duplicatas a Receber	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
00ebd857-d49a-4257-8b87-794d034212ba	00000000-0000-0000-0000-000000000001	1.1.02.03	Provisão para Créditos de Liquidação Duvidosa	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cfd43e60-f864-47d6-b26a-95bfdd085257	00000000-0000-0000-0000-000000000001	1.1.02.04	Adiantamentos a Fornecedores	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
31663f30-faaa-4930-8fa5-6ba57f2922a8	00000000-0000-0000-0000-000000000001	1.1.02.05	Impostos a Recuperar	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
318c92ab-90b2-4b95-8dcb-e3bdf46afba5	00000000-0000-0000-0000-000000000001	1.1.03	ESTOQUES	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
4177a469-1399-483f-8055-7535fe2bf8ba	00000000-0000-0000-0000-000000000001	1.1.03.01	Materiais Odontológicos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
9963adae-cbce-4fcf-ab2f-76134291ac76	00000000-0000-0000-0000-000000000001	1.1.03.02	Medicamentos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a022d93e-948d-4641-9301-e8cee4626d78	00000000-0000-0000-0000-000000000001	1.1.03.03	Material de Expediente	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
82e6e81d-ff91-4f75-ab8d-83b3a25a8285	00000000-0000-0000-0000-000000000001	1.2	ATIVO NÃO CIRCULANTE	SINTETICA	DEBITO	ATIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c5dbb357-4622-4214-954c-971588a79370	00000000-0000-0000-0000-000000000001	1.2.01	REALIZÁVEL A LONGO PRAZO	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c8602343-6863-4f7e-b30f-31291c26188e	00000000-0000-0000-0000-000000000001	1.2.01.01	Títulos a Receber a Longo Prazo	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bb25c9b0-7bfe-4278-9b0f-f4de4fed164a	00000000-0000-0000-0000-000000000001	1.2.02	INVESTIMENTOS	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3f66b71a-aab4-482c-8668-77adf0cdf272	00000000-0000-0000-0000-000000000001	1.2.02.01	Participações em Outras Empresas	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e04fa782-008d-4ca1-9222-de20e1f509d1	00000000-0000-0000-0000-000000000001	1.2.03	IMOBILIZADO	SINTETICA	DEBITO	ATIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ab624793-0129-44ce-98c7-c471ca8a650a	00000000-0000-0000-0000-000000000001	1.2.03.01	Equipamentos Odontológicos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
45ef7182-720f-4f8e-a484-27a9157adccc	00000000-0000-0000-0000-000000000001	1.2.03.02	Móveis e Utensílios	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cd991a67-e960-471e-8501-774ce505f07c	00000000-0000-0000-0000-000000000001	1.2.03.03	Veículos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3b453516-a978-49ce-8990-e0d6ce021f0d	00000000-0000-0000-0000-000000000001	1.2.03.04	Computadores e Periféricos	ANALITICA	DEBITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
02233aca-acb7-4ab3-89d1-674dc76ca17e	00000000-0000-0000-0000-000000000001	1.2.03.05	Depreciação Acumulada - Equipamentos	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
446f12b7-287d-4220-aa1c-918859fa2c15	00000000-0000-0000-0000-000000000001	1.2.03.06	Depreciação Acumulada - Móveis	ANALITICA	CREDITO	ATIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b8b7823a-a4df-45cf-9bff-54ec0bd4ad1f	00000000-0000-0000-0000-000000000001	2	PASSIVO	SINTETICA	CREDITO	PASSIVO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f7950c10-1aaa-481d-93e0-7c2d98c3fb97	00000000-0000-0000-0000-000000000001	2.1	PASSIVO CIRCULANTE	SINTETICA	CREDITO	PASSIVO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1fa5bdce-590d-495f-9e16-0f8e8de2492a	00000000-0000-0000-0000-000000000001	2.1.01	OBRIGAÇÕES TRABALHISTAS	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3a60c108-002d-4f73-b223-c92db554b54b	00000000-0000-0000-0000-000000000001	2.1.01.01	Salários a Pagar	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
de86b4b0-6207-4246-9406-0b2c6fbcedb0	00000000-0000-0000-0000-000000000001	2.1.01.02	INSS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
220fb2f8-56ee-4043-83f8-6e9b9654f433	00000000-0000-0000-0000-000000000001	2.1.01.03	FGTS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
188ccf8b-a71b-4b19-9206-ef2ff4abdd07	00000000-0000-0000-0000-000000000001	2.1.02	OBRIGAÇÕES FISCAIS	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
45cf9e11-1a79-4723-9357-3246ac85c5b1	00000000-0000-0000-0000-000000000001	2.1.02.01	ICMS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bc7fa5c1-e41d-417a-8aa9-87f9eb33cfbe	00000000-0000-0000-0000-000000000001	2.1.02.02	ISS a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
5f3cc90f-faa1-42ef-b039-60291045253d	00000000-0000-0000-0000-000000000001	2.1.02.03	Simples Nacional a Recolher	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
51a98554-59c1-401f-b0c2-a6c3904c8f5d	00000000-0000-0000-0000-000000000001	2.1.03	CONTAS A PAGAR	SINTETICA	CREDITO	PASSIVO	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cd37de6d-9491-4dac-b16e-4104176d2bc3	00000000-0000-0000-0000-000000000001	2.1.03.01	Fornecedores	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d7fd89f4-40f9-4f3a-8087-2592d0d200c8	00000000-0000-0000-0000-000000000001	2.1.03.02	Duplicatas a Pagar	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
5ad83a9b-c0b3-4687-ab0f-e9d6e56c56f7	00000000-0000-0000-0000-000000000001	2.1.03.03	Empréstimos e Financiamentos	ANALITICA	CREDITO	PASSIVO	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8779bdf9-adb5-4d38-b2a4-15e9bb515d65	00000000-0000-0000-0000-000000000001	3	PATRIMÔNIO LÍQUIDO	SINTETICA	CREDITO	PATRIMONIO	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ca0e6b3d-425f-400a-8666-92f494293467	00000000-0000-0000-0000-000000000001	3.1	CAPITAL SOCIAL	SINTETICA	CREDITO	PATRIMONIO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
78ac0d1d-f79b-49be-af58-1d16ce917694	00000000-0000-0000-0000-000000000001	3.1.01	Capital Social Subscrito	ANALITICA	CREDITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
04d288e1-8630-4418-a946-06efd1e88e03	00000000-0000-0000-0000-000000000001	3.1.02	Capital Social a Integralizar	ANALITICA	DEBITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0cb8b995-52ad-4767-9faa-f8b7520a1be5	00000000-0000-0000-0000-000000000001	3.2	RESERVAS	SINTETICA	CREDITO	PATRIMONIO	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e91a1a65-5e1a-40f4-9ade-a72130b0cb0d	00000000-0000-0000-0000-000000000001	3.2.01	Reservas de Lucros	ANALITICA	CREDITO	PATRIMONIO	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1f351910-aa9b-4f80-9d72-1d1e0306aac7	00000000-0000-0000-0000-000000000001	3.3	LUCROS OU PREJUÍZOS ACUMULADOS	ANALITICA	CREDITO	PATRIMONIO	\N	2	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cde5e190-7bbe-4040-af7c-b73d0068d97e	00000000-0000-0000-0000-000000000001	4	RECEITAS	SINTETICA	CREDITO	RECEITA	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c547ef26-6215-4116-98e7-95a11e1652cc	00000000-0000-0000-0000-000000000001	4.1	RECEITA BRUTA	SINTETICA	CREDITO	RECEITA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e7b090a8-8695-44ee-977d-8ebb9187e118	00000000-0000-0000-0000-000000000001	4.1.01	RECEITA DE SERVIÇOS	SINTETICA	CREDITO	RECEITA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f8fe0c93-090b-403c-aa6f-dacf2b679a29	00000000-0000-0000-0000-000000000001	4.1.01.01	Consultas Odontológicas	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
37b83ca2-a0b7-410f-a3d6-b9a5f4c966f4	00000000-0000-0000-0000-000000000001	4.1.01.02	Procedimentos Odontológicos	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b937f24a-79f3-4910-b5fb-a62f38d694c8	00000000-0000-0000-0000-000000000001	4.1.01.03	Tratamentos Ortodônticos	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
fbbb1bae-e459-4a24-b3e4-308027747a03	00000000-0000-0000-0000-000000000001	4.1.01.04	Implantes Dentários	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
71a6662d-7064-43e4-8d24-e73545c48109	00000000-0000-0000-0000-000000000001	4.1.01.05	Próteses Dentárias	ANALITICA	CREDITO	RECEITA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bf8a05d0-1a5c-46b3-8fdf-b1f6b929626a	00000000-0000-0000-0000-000000000001	4.2	DEDUÇÕES DA RECEITA BRUTA	SINTETICA	DEBITO	RECEITA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
142f3e8e-aece-4c3c-bda5-3a2624f3f647	00000000-0000-0000-0000-000000000001	4.2.01	Impostos sobre Serviços	ANALITICA	DEBITO	RECEITA	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13d3f6a3-dba5-431d-a7c8-1a176057ffe2	00000000-0000-0000-0000-000000000001	4.2.02	Descontos Concedidos	ANALITICA	DEBITO	RECEITA	\N	3	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13e3f953-b30a-4836-8635-75c095dd2baf	00000000-0000-0000-0000-000000000001	5	DESPESAS	SINTETICA	DEBITO	DESPESA	\N	1	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ce063680-208a-4ae9-813a-bc5f90b4f28b	00000000-0000-0000-0000-000000000001	5.1	DESPESAS OPERACIONAIS	SINTETICA	DEBITO	DESPESA	\N	2	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8c811830-adb7-49cf-a801-e75eddeb4adc	00000000-0000-0000-0000-000000000001	5.1.01	DESPESAS COM PESSOAL	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83494a49-25ba-42d5-9a99-30649335e968	00000000-0000-0000-0000-000000000001	5.1.01.01	Salários e Ordenados	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d67139e2-c95e-44bc-9818-3532993cb455	00000000-0000-0000-0000-000000000001	5.1.01.02	Encargos Sociais	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
12f312a3-22cd-4906-a0a3-6a2dc60a4250	00000000-0000-0000-0000-000000000001	5.1.01.03	Benefícios	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b9373155-b042-4efd-9056-e56ed07c0039	00000000-0000-0000-0000-000000000001	5.1.02	DESPESAS GERAIS E ADMINISTRATIVAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
2bd191de-e84f-4a0e-a923-ba2688e4563f	00000000-0000-0000-0000-000000000001	5.1.02.01	Aluguel	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
eb660765-0588-45d0-99d8-dec328d8c2c8	00000000-0000-0000-0000-000000000001	5.1.02.02	Energia Elétrica	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a13e77cc-7291-4a61-af02-8d664aca3830	00000000-0000-0000-0000-000000000001	5.1.02.03	Telefone e Internet	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e966a04c-2b61-417b-aec1-0a3d881adfca	00000000-0000-0000-0000-000000000001	5.1.02.04	Material de Expediente	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
75a576d7-2652-4fd4-8fb9-2553892e5cbf	00000000-0000-0000-0000-000000000001	5.1.02.05	Material de Limpeza	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
d38fc26d-8c80-484d-8684-a12288c7cfb3	00000000-0000-0000-0000-000000000001	5.1.02.06	Manutenção e Conservação	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83bd1b49-6129-45ab-a769-def8eb1eee20	00000000-0000-0000-0000-000000000001	5.1.02.07	Seguros	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
13f8d0c2-0b0a-4a25-a07e-a4354304e4d9	00000000-0000-0000-0000-000000000001	5.1.03	DESPESAS COM MATERIAIS ODONTOLÓGICOS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
645880cb-2163-4dc7-8bd8-307ebe8359c4	00000000-0000-0000-0000-000000000001	5.1.03.01	Materiais de Consumo	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8014fd69-024f-4c64-a519-c4d7e94bf1dc	00000000-0000-0000-0000-000000000001	5.1.03.02	Medicamentos	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bd9eaa2b-6d84-49a1-9ba2-c89d69bfa91e	00000000-0000-0000-0000-000000000001	5.1.03.03	Próteses e Laboratório	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
55296677-8546-40f6-ba5e-4c419b3aa63a	00000000-0000-0000-0000-000000000001	5.1.04	DESPESAS TRIBUTÁRIAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
0b043ad8-0ab1-44b6-a90d-5bf871669c93	00000000-0000-0000-0000-000000000001	5.1.04.01	Simples Nacional	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
7e5330dd-5f30-4932-88e9-c1bc5fa4f361	00000000-0000-0000-0000-000000000001	5.1.04.02	ISS	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
54636c1d-64a2-413c-b878-126e8f4103de	00000000-0000-0000-0000-000000000001	5.1.05	DESPESAS FINANCEIRAS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
8bd8712f-2819-461a-a370-1f4ab26eb4b3	00000000-0000-0000-0000-000000000001	5.1.05.01	Juros Passivos	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3d8b612e-d43d-49ce-a47b-e7d4d57e2bf9	00000000-0000-0000-0000-000000000001	5.1.05.02	Tarifas Bancárias	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f717837d-a257-4042-a077-2c592d912839	00000000-0000-0000-0000-000000000001	5.1.06	OUTRAS DESPESAS OPERACIONAIS	SINTETICA	DEBITO	DESPESA	\N	3	f	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a8596d20-99ac-43a8-956d-ce0e3129cc5d	00000000-0000-0000-0000-000000000001	5.1.06.01	Depreciações	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
cb4825ee-74a9-43de-8126-552f83d4f6c7	00000000-0000-0000-0000-000000000001	5.1.06.02	Perdas com Clientes	ANALITICA	DEBITO	DESPESA	\N	4	t	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


--
-- Data for Name: clinic_fiscal_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.clinic_fiscal_settings (id, tenant_id, cnpj, inscricao_municipal, cnae_principal, cnae_descricao, municipio_ibge_code, municipio_nome, uf, regime_tributario, optante_simples, simples_anexo, iss_aliquota, iss_retencao_obrigatoria, nfse_ambiente, nfse_certificado_path, nfse_senha_certificado, configuracao_completa, active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: cnae_clinicas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cnae_clinicas (id, cnae_code, cnae_description, specialty_type, simples_anexo, iss_applies, created_at) FROM stdin;
\.


--
-- Data for Name: cnae_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cnae_codes_clinicas (id, cnae_code, description, category, llc_code, llc_description, allows_mei, iss_rate_min, iss_rate_max, active, created_at) FROM stdin;
\.


--
-- Data for Name: compliance_validations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.compliance_validations (id, tenant_id, validation_type, validation_name, validation_period, status, validation_result, error_details, recommendations, confidence_score, critical_issues, warning_issues, validated_at, validated_by, created_at) FROM stdin;
\.


--
-- Data for Name: contract_addenda; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contract_addenda (id, tenant_id, contract_id, addendum_number, type, description, content, additional_services, financial_changes, status, approval_workflow, auto_generate_financial, auto_generate_nf, cost_center_id, created_at, effective_date, signed_at) FROM stdin;
\.


--
-- Data for Name: contract_signatures; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contract_signatures (id, tenant_id, contract_id, signer_type, signer_id, signature_method, signed_at, ip_address, geolocation, created_at) FROM stdin;
\.


--
-- Data for Name: contract_templates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contract_templates (id, tenant_id, name, specialty, version, content, variables, legal_basis, active, created_at, updated_at) FROM stdin;
9335d89a-96d8-4442-8bf0-321ee57a07dc	11111111-1111-1111-1111-111111111111	Contrato Odontológico Padrão	odontologia	1	CONTRATO ODONTO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
9de14757-2e11-4155-a015-b42ca6ea2a01	11111111-1111-1111-1111-111111111111	Contrato Médico Padrão	medicina	1	CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
fa4709cc-e6f1-49bc-b96e-c7c660ea37e0	11111111-1111-1111-1111-111111111111	Contrato Fisioterapia Padrão	fisioterapia	1	CONTRATO FISIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
36adf2dc-5bff-48b4-81f6-f034b411aec9	11111111-1111-1111-1111-111111111111	Contrato Fonoaudiologia Padrão	fonoaudiologia	1	CONTRATO FONO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
de39e9de-a4a0-46f7-bcda-d845cd1f3393	11111111-1111-1111-1111-111111111111	Contrato Radiologia Padrão	radiologia	1	CONTRATO RADIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
858dd417-87c5-4c4e-9968-00302da9e4e4	11111111-1111-1111-1111-111111111111	Contrato Odontológico Padrão	odontologia	1	CONTRATO ODONTO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
b5c89b3a-7de0-4924-af6d-8cef3ab6a2e8	11111111-1111-1111-1111-111111111111	Contrato Médico Padrão	medicina	1	CONTRATO MÉDICO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
ec767f2b-c9ea-49c2-ba20-6de6a494becd	11111111-1111-1111-1111-111111111111	Contrato Fisioterapia Padrão	fisioterapia	1	CONTRATO FISIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
26c6863c-6950-4ccf-8613-ee7ecc6daa1b	11111111-1111-1111-1111-111111111111	Contrato Fonoaudiologia Padrão	fonoaudiologia	1	CONTRATO FONO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
63927dde-0c51-4448-84b3-88aee48e3d00	11111111-1111-1111-1111-111111111111	Contrato Radiologia Padrão	radiologia	1	CONTRATO RADIO {{clinic_name}}/{{patient_name}}	[]	[]	t	2025-09-02 23:03:00.598086+00	2025-09-02 23:03:00.598086+00
6fe075ef-c4d8-4b2b-9ba8-4c7c5f3da3e2	00000000-0000-0000-0000-000000000001	Contrato Odontologia Demo	odontologia	1	Contrato padrão odontologia demo	[]	[]	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
c4b30ffd-6792-460b-975b-411ed4a4e5c3	00000000-0000-0000-0000-000000000001	Contrato Medicina Demo	medicina	1	Contrato padrão medicina demo	[]	[]	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
\.


--
-- Data for Name: contracts; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contracts (id, tenant_id, customer_id, template_id, contract_number, title, content, total_value, start_date, end_date, status, variables_data, created_by, created_at, updated_at, contract_type, parent_contract_id, patient_id, total_procedures, completed_procedures) FROM stdin;
62d081dc-cc15-4b58-8cb8-96526295e4e3	00000000-0000-0000-0000-000000000001	\N	d9e4a876-0229-4481-b07c-d9847b638ac9	TEMPLATE_ORTODONTIA	Contrato de Tratamento Ortodôntico	CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS - ORTODONTIA\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Tratamento ortodôntico completo conforme plano de tratamento apresentado.\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nPRAZO: {{treatment_duration}} meses\n\nRESPONSABILIDADES DO PACIENTE:\n- Comparecer às consultas mensais\n- Seguir as orientações do ortodontista\n- Manter higiene adequada do aparelho\n\nRESPONSABILIDADES DA CLÍNICA:\n- Fornecer tratamento ortodôntico de qualidade\n- Realizar ajustes mensais\n- Orientar sobre cuidados\n\nGARANTIA: 12 meses após término do tratamento ativo.\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2027-08-31	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "ortodontia"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
82038edd-7698-4903-ae9b-8e3a2bdb5d65	00000000-0000-0000-0000-000000000001	\N	dd28f0c2-e989-4094-96cb-932ecbdd8614	TEMPLATE_IMPLANTE	Contrato de Implante Dentário	CONTRATO DE PRESTAÇÃO DE SERVIÇOS - IMPLANTODONTIA\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Implante dentário osteointegrado com prótese conforme planejamento.\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nETAPAS DO TRATAMENTO:\n1. Cirurgia de implante\n2. Período de osseointegração (3-6 meses)\n3. Confecção e instalação da prótese\n\nGARANTIAS:\n- Implante: 5 anos\n- Prótese: 2 anos\n\nCONTRAINDICAÇÕES:\n- Gravidez\n- Doenças sistêmicas descompensadas\n- Tabagismo excessivo\n\nO paciente declara estar ciente dos riscos e benefícios do tratamento.\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2026-08-31	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "total_value", "payment_terms", "contract_date", "doctor_name", "doctor_cro"], "template_type": "implantodontia"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
0e58cd5f-e096-4c6d-bd1c-ccde51672adf	00000000-0000-0000-0000-000000000001	\N	c096f2f4-35d5-4976-81e5-04bb58d76425	TEMPLATE_GERAL	Contrato de Tratamento Odontológico Geral	CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS\n\nCONTRATANTE: {{patient_name}}\nCPF: {{patient_cpf}}\nENDEREÇO: {{patient_address}}\n\nCONTRATADA: {{clinic_name}}\nCNPJ: {{clinic_cnpj}}\nCRO: {{clinic_cro}}\n\nOBJETO: Prestação de serviços odontológicos conforme plano de tratamento.\n\nPROCEDIMENTOS INCLUSOS:\n{{procedures_list}}\n\nVALOR TOTAL: R$ {{total_value}}\nFORMA DE PAGAMENTO: {{payment_terms}}\n\nPRAZO DE EXECUÇÃO: {{treatment_duration}}\n\nTERMOS GERAIS:\n- Todos os materiais utilizados são de primeira qualidade\n- Garantia conforme tabela específica por procedimento\n- Reagendamento com 24h de antecedência\n- Tolerância de 15 minutos de atraso\n\nSão Paulo, {{contract_date}}\n\n_________________________    _________________________\n{{patient_name}}              {{doctor_name}}\nPaciente                      CRO {{doctor_cro}}	0.00	2025-08-31	2026-02-28	RASCUNHO	{"variables": ["patient_name", "patient_cpf", "patient_address", "clinic_name", "clinic_cnpj", "clinic_cro", "procedures_list", "total_value", "payment_terms", "treatment_duration", "contract_date", "doctor_name", "doctor_cro"], "template_type": "geral"}	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	MACRO	\N	\N	0	0
\.


--
-- Data for Name: cost_centers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.cost_centers (id, tenant_id, code, name, description, parent_id, active, created_at, updated_at) FROM stdin;
48d7c4f9-f106-4e40-9713-71bf475f7e50	00000000-0000-0000-0000-000000000001	001	Administrativo	Despesas administrativas e gerenciais da clínica	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
11d3bc3c-7871-4034-885e-876dac0a82c0	00000000-0000-0000-0000-000000000001	002	Consultório 1	Atendimentos e procedimentos do consultório principal	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
f215d5a1-5df7-4548-b010-ec3bbeb7a75a	00000000-0000-0000-0000-000000000001	003	Consultório 2	Atendimentos e procedimentos do consultório secundário	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
dd3e80b3-d0a5-472b-9fda-b19b50e282ed	00000000-0000-0000-0000-000000000001	004	Ortodontia	Centro de custo específico para tratamentos ortodônticos	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
2556c72a-b7ea-42b8-a2dc-f24fd0936527	00000000-0000-0000-0000-000000000001	005	Implantodontia	Centro de custo para implantes e cirurgias	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a5ae6c89-701e-4114-8bfb-b220d1955c3c	00000000-0000-0000-0000-000000000001	006	Laboratório	Despesas com próteses e laboratório externo	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
42a8cfbe-c5a2-4163-a79d-732880f67c1a	00000000-0000-0000-0000-000000000001	007	Radiologia	Exames radiológicos e de imagem	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
805c65fa-c92b-4e8a-b912-308d8c6809e2	00000000-0000-0000-0000-000000000001	008	Marketing	Campanhas publicitárias e marketing digital	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
fb7c33a4-5102-4f95-a633-b07b4b355531	00000000-0000-0000-0000-000000000001	009	Tecnologia	Sistemas, software e equipamentos de TI	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
ebe88df7-885d-4a5b-9b46-825c604fb90c	00000000-0000-0000-0000-000000000001	010	Manutenção	Manutenção de equipamentos e infraestrutura	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


--
-- Data for Name: customers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.customers (id, tenant_id, chart_account_id, name, document, document_type, email, phone, address, credit_limit, active, created_at, updated_at) FROM stdin;
369ef5c9-85bc-4f0c-8aa6-8ecf5b345a99	00000000-0000-0000-0000-000000000001	\N	Lucas Ferreira	12312312312	CPF	lucas.ferreira@email.com	(11) 91111-2222	\N	0.00	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
3ffddcc9-803d-4f72-8fa8-fa43243bfa83	00000000-0000-0000-0000-000000000001	\N	Lucas Ferreira	12312312312	CPF	lucas.ferreira@email.com	(11) 91111-2222	\N	0.00	t	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


--
-- Data for Name: fichas_avaliacao; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.fichas_avaliacao (id, tenant_id, patient_id, dentist_id, wizard_id, evaluation_date, evaluation_type, chief_complaint, medical_history, allergies, medications, previous_treatments, family_history, social_history, clinical_findings, diagnosis, treatment_plan, urgency_level, follow_up_needed, follow_up_date, notes, status, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: financial_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.financial_categories (id, tenant_id, name, type, description, active, created_at, updated_at) FROM stdin;
d045433d-c225-4f58-b1c6-5cf59b66f356	00000000-0000-0000-0000-000000000001	Consultas Odontológicas	RECEITA	Receitas de consultas e avaliações	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
77a9d3a3-99f5-4277-8def-824e707de372	00000000-0000-0000-0000-000000000001	Manutenção Equipamentos	DESPESA	Manutenção preventiva e corretiva	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
e3deb97a-5377-4986-9208-ddbcfca28571	00000000-0000-0000-0000-000000000001	Aluguel e Condomínio	DESPESA	Despesas com instalações	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
72238c38-b33e-4d98-92db-39e312d4ca79	00000000-0000-0000-0000-000000000001	Estética Dental	RECEITA	Clareamentos, facetas e procedimentos estéticos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
c231f196-5071-4f20-826e-9457b4dba8f1	00000000-0000-0000-0000-000000000001	Ortodontia	RECEITA	Aparelhos ortodônticos e manutenções	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
82dab087-16cb-4b5c-9447-a3733eff7b6b	00000000-0000-0000-0000-000000000001	Utilities	DESPESA	Energia, água, telefone e internet	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
834e3bac-2337-4c48-a21c-971fb6f75470	00000000-0000-0000-0000-000000000001	Procedimentos Cirúrgicos	RECEITA	Extrações, implantes e cirurgias	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
83876fd8-9837-4da9-8084-a6cc250eda6d	00000000-0000-0000-0000-000000000001	Laboratório Externo	DESPESA	Próteses e trabalhos de laboratório	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
1d7472ae-4c76-45e7-a9a3-17ffa986415d	00000000-0000-0000-0000-000000000001	Medicamentos	DESPESA	Anestésicos, antibióticos e medicamentos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
9c305ed0-5949-4add-8a42-bfe4f2af4d08	00000000-0000-0000-0000-000000000001	Despesas Bancárias	DESPESA	Tarifas e juros bancários	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
593fb152-5334-45a2-b2af-f0ce5b083c13	00000000-0000-0000-0000-000000000001	Periodontia	RECEITA	Tratamentos gengivais e periodontais	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
893936d7-70d7-4f28-bcaf-8eb379a18735	00000000-0000-0000-0000-000000000001	Materiais Odontológicos	DESPESA	Compra de materiais de consumo	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
15598fb0-d748-4da0-80f8-d163872d7c97	00000000-0000-0000-0000-000000000001	Pessoal e Encargos	DESPESA	Salários, encargos e benefícios	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
a4b0c12b-0e43-46d3-bbfa-ff78fff3018d	00000000-0000-0000-0000-000000000001	Marketing e Publicidade	DESPESA	Campanhas e material publicitário	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
65751f00-baf2-43ce-9b9c-e572f33f99ae	00000000-0000-0000-0000-000000000001	Impostos e Taxas	DESPESA	Tributos e taxas regulamentares	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
943da4d6-e519-44c1-ae3e-2e31ff0a9f8b	00000000-0000-0000-0000-000000000001	Procedimentos Restauradores	RECEITA	Restaurações, obturações e afins	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
b5e475bb-9548-4fd9-80e1-b8448bdab408	00000000-0000-0000-0000-000000000001	Próteses Dentárias	RECEITA	Coroas, pontes e próteses removíveis	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
3042aeb9-92ed-4a0f-b949-3fe4ade5d803	00000000-0000-0000-0000-000000000001	Tratamentos Endodônticos	RECEITA	Tratamentos de canal e retratamentos	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


--
-- Data for Name: fiscal_compliance_checks; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.fiscal_compliance_checks (id, tenant_id, cnpj, situacao_fiscal, regime_tributario, natureza_juridica, mei, is_compliant, compliance_issues, api_response, api_success, checked_at, valid_until, created_at) FROM stdin;
2a77e0f3-783a-4987-986e-e8f05a38541f	00000000-0000-0000-0000-000000000001	11111111000111	ATIVA	SIMPLES_NACIONAL	SOCIEDADE LIMITADA	f	t	[]	\N	t	2025-08-31 22:23:49.183542+00	2025-09-30 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


--
-- Data for Name: fiscal_obligations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.fiscal_obligations (id, tenant_id, obligation_type, obligation_name, obligation_description, frequency, due_day, due_month, active, auto_generate, last_generated_period, last_generated_at, next_due_date, created_at, updated_at) FROM stdin;
3f336c68-ff35-4f2e-9874-54e4b835e595	00000000-0000-0000-0000-000000000001	SPED_ECD	SPED - Escrituração Contábil Digital	Obrigação acessória para transmissão da escrituração contábil	annual	31	5	t	t	\N	\N	2026-05-31	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
c49cb824-a577-4147-8748-83f7cd332c16	00000000-0000-0000-0000-000000000001	ISS_MONTHLY	ISS - Imposto Sobre Serviços	Recolhimento mensal do ISS sobre prestação de serviços	monthly	15	\N	t	t	\N	\N	2025-10-15	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
5657efd4-d154-4ce9-b65b-aa656635050d	00000000-0000-0000-0000-000000000001	DEFIS_ANNUAL	DEFIS - Declaração de Informações Socioeconômicas e Fiscais	Declaração anual do Simples Nacional	annual	31	\N	t	t	\N	\N	2025-10-03	2025-09-03 17:50:26.055016+00	2025-09-03 17:50:26.055016+00
\.


--
-- Data for Name: imported_nfe; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.imported_nfe (id, tenant_id, import_id, nfe_key, nfe_number, nfe_series, emission_date, supplier_cnpj, supplier_name, supplier_id, total_value, icms_value, ipi_value, processed, purchase_created, purchase_id, xml_content, created_at) FROM stdin;
\.


--
-- Data for Name: installments; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.installments (id, tenant_id, account_receivable_id, account_payable_id, quote_id, contract_id, installment_number, total_installments, original_amount, interest_amount, penalty_amount, discount_amount, paid_amount, remaining_amount, due_date, payment_date, status, payment_method, bank_account_id, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: integration_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.integration_configurations (id, tenant_id, integration_type, integration_name, api_credentials, api_settings, active, last_test_at, last_test_result, monthly_limit, current_usage, reset_date, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: intelligent_cache; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.intelligent_cache (id, tenant_id, cache_key, cache_category, cached_data, data_size, expires_at, dependencies, hit_count, last_accessed_at, created_at) FROM stdin;
\.


--
-- Data for Name: internal_notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.internal_notifications (id, tenant_id, user_id, type, title, message, related_entity_type, related_entity_id, action_url, action_label, priority, read_at, dismissed_at, created_at) FROM stdin;
\.


--
-- Data for Name: inventory_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.inventory_items (id, tenant_id, code, name, category, unit, current_stock, minimum_stock, maximum_stock, average_cost, storage_location, active, created_at) FROM stdin;
\.


--
-- Data for Name: item_fiscal_categories; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.item_fiscal_categories (id, tenant_id, category_code, category_name, category_description, cfop_venda, cfop_compra, revenue_account_code, expense_account_code, inventory_account_code, generates_iss, generates_icms, iss_rate, default_cost_center, active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: journal_entries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.journal_entries (id, tenant_id, accounting_entry_id, chart_account_id, cost_center_id, debit_amount, credit_amount, description, line_number, created_at) FROM stdin;
\.


--
-- Data for Name: mei_federal_configuration; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.mei_federal_configuration (id, service_name, coverage_description, webservice_url, webservice_homolog_url, max_annual_revenue, max_monthly_revenue, active, last_updated_at, created_at) FROM stdin;
5ea5ae0f-6096-4761-9268-b6b3766624b9	MEI Federal	Cobertura nacional completa - 5.568 municípios	https://www8.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx	https://www8h.receita.fazenda.gov.br/SimplesNacional/Servicos/Gerar.aspx	81000.00	6750.00	t	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


--
-- Data for Name: municipios_iss; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.municipios_iss (id, codigo_ibge, nome, uf, regiao, iss_aliquota_minima, iss_aliquota_maxima, iss_aliquota_servicos_saude, nfse_obrigatorio, nfse_valor_minimo, active, created_at) FROM stdin;
\.


--
-- Data for Name: ncm_codes_clinicas; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.ncm_codes_clinicas (id, ncm_code, description, category, clinic_usage, active, created_at) FROM stdin;
\.


--
-- Data for Name: nfe_imports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nfe_imports (id, tenant_id, consultation_date, initial_nsu, final_nsu, status, total_documents, processed_documents, new_suppliers, new_products, new_purchases, error_message, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: nfe_products; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nfe_products (id, tenant_id, nfe_id, item_number, product_code, product_name, ncm_code, cest_code, quantity, unit, unit_value, total_value, icms_percentage, ipi_percentage, matched_product_id, auto_created_product, created_at) FROM stdin;
\.


--
-- Data for Name: nfse_autorizador_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nfse_autorizador_configurations (id, autorizador_name, description, municipios_count, coverage_percentage, webservice_url, webservice_homolog_url, soap_version, xml_namespace, requires_certificate, active, last_tested_at, created_at, updated_at) FROM stdin;
00b02004-0ee9-4144-92bc-2f548224fd21	Ginfes	Sistema Ginfes - Maior cobertura ABRASF	800	14.40	http://ginfes.com.br/servico_enviar_lote_rps_envio.asmx	\N	1.2	http://www.ginfes.com.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
9668ef64-eacb-44d6-8da6-2439f1916489	Betha	Sistema Betha - Segunda maior cobertura	400	7.20	http://e-gov.betha.com.br/e-nota-contribuinte-ws/notaFiscal	\N	1.2	http://www.betha.com.br/e-nota-contribuinte-ws/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
9be30ec1-4f92-4f8f-953e-0c334ce790ab	ISS.net	Sistema ISS.net - Terceira maior cobertura	300	5.40	http://iss.net.br/webservices/nfse.asmx	\N	1.2	http://iss.net.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
7a2c9b7e-904b-4de7-b46a-c6161fdff286	WebISS	Sistema WebISS - Quarta maior cobertura	200	3.60	http://webiss.com.br/ws/nfse.asmx	\N	1.2	http://webiss.com.br/	t	t	\N	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


--
-- Data for Name: nfse_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nfse_configurations (id, tenant_id, cnpj, inscricao_municipal, regime_tributario, optante_simples, nfse_service_url, municipio_codigo, municipio_nome, uf, use_mei_federal, use_abrasf_municipal, auto_select_engine, active, created_at, updated_at) FROM stdin;
60c87edd-207b-4e97-b84e-0887026be1ab	00000000-0000-0000-0000-000000000001	11111111000111	12345678	simples_nacional	t	http://localhost:8001	3550308	São Paulo	SP	t	t	t	t	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


--
-- Data for Name: nfse_emissions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.nfse_emissions (id, tenant_id, patient_id, service_id, account_receivable_id, numero_nfse, serie, data_emissao, descricao_servico, valor_servico, codigo_servico, emission_engine, municipio_codigo, autorizador_used, certificate_id, status, error_message, xml_request, xml_response, link_visualizacao, response_time_ms, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: notification_templates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notification_templates (id, tenant_id, template_name, template_type, category, subject_template, message_template, available_variables, active, default_template, brand_colors, custom_css, created_at, updated_at) FROM stdin;
ba4d1e7a-ca53-4083-ac02-78411c0e4d8d	00000000-0000-0000-0000-000000000001	Lembrete Consulta	whatsapp	appointment	Lembrete de Consulta	Olá {{patient_name}}! Você tem uma consulta marcada para {{appointment_date}} às {{appointment_time}} com {{professional_name}}. 🦷	["patient_name", "appointment_date", "appointment_time", "professional_name"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
e17ae081-1db7-47db-b035-a53497f493e7	00000000-0000-0000-0000-000000000001	Cobrança Vencimento	email	payment	Cobrança - Vencimento {{due_date}}	Prezado(a) {{customer_name}},<br><br>Informamos que sua cobrança no valor de R$ {{amount}} vence em {{due_date}}.<br><br>Para quitação, acesse: {{payment_link}}	["customer_name", "amount", "due_date", "payment_link"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
913c9d4e-8332-40d2-b21c-bfb11e106f0a	00000000-0000-0000-0000-000000000001	Alerta Compliance	push	compliance	Alerta Fiscal	Atenção: {{obligation_name}} vence em {{days_remaining}} dias.	["obligation_name", "days_remaining", "due_date"]	t	t	{}	\N	2025-09-03 17:50:26.406382+00	2025-09-03 17:50:26.406382+00
\.


--
-- Data for Name: notifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.notifications (id, tenant_id, recipient_type, recipient_id, recipient_email, recipient_phone, recipient_name, notification_type, subject, message, template_used, channel_config, status, sent_at, delivered_at, read_at, failed_at, failure_reason, source_type, source_reference_id, priority, scheduled_for, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: odontogram_entries; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.odontogram_entries (id, tenant_id, patient_id, tooth_number, surface, condition, procedure, date_recorded, dentist_id, created_at, updated_at) FROM stdin;
cbf18c40-1ec8-4f6e-8c8e-634eaaca6ed8	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	11	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
22bbf4b9-a626-49e1-87f0-e9be70b9ad4d	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	12	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
1985c737-b8f5-4a74-8dd5-0a8358e6c8ca	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	13	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
5bead449-578f-4dc7-9564-60f87161bf9c	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	21	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
65e24985-04f9-440d-8bfb-fa5b6c5b42ad	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	22	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6febd7a3-fb64-4977-a619-3e805e81c5ff	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	23	\N	Saudável	Avaliação ortodôntica	2025-08-30	44444444-4444-4444-4444-444444444444	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f34b8d5a-3008-4867-bbed-142fd98b8ce6	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	16	\N	Ausente	Dente perdido - candidato a implante	2025-08-29	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f886060e-6ca5-451d-80b7-4b68d88800d2	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	15	D	Cárie	Cárie distal - necessita restauração	2025-08-29	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
6855ab40-6a36-43f3-93e4-17d6e0433343	00000000-0000-0000-0000-000000000001	0aece068-3385-4e3f-ad31-370779d9614f	17	O	Restauração	Restauração oclusal em amálgama	2025-08-01	22222222-2222-2222-2222-222222222222	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
801bc812-b1ab-45b8-92a6-d3feab21f76a	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	31	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
c76913b1-cd9b-4bb2-907b-7d1d49e2054e	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	32	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
ce888297-38b7-4af0-9220-52202ebca37a	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	41	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
80a336f6-e4f7-4e3a-b887-fccaef0b7de9	00000000-0000-0000-0000-000000000001	53121223-bdf3-46c4-8993-db32fa9b017e	42	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-08-30	66666666-6666-6666-6666-666666666666	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
59ef7890-f73a-483c-b489-4d0bf2ca12c7	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	11	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
2e6d7e23-17ae-4ca1-93d9-5f52bd4016be	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	12	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
becd78e5-6e36-401f-9caa-eacb80208801	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	13	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
a119e2c7-961a-4504-8a31-edb1ba563114	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	21	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
5748bd88-149e-4c81-8bea-7356ff101ffb	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	22	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
68e0ef47-1a0a-4743-a69f-ee86924fc200	00000000-0000-0000-0000-000000000001	be001506-1373-4692-916a-cb59ed471609	23	\N	Saudável	Avaliação ortodôntica	2025-09-01	44444444-4444-4444-4444-444444444444	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0e733863-c940-4b0d-a060-0ae85a79766b	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	16	\N	Ausente	Dente perdido - candidato a implante	2025-08-31	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
0962e7c3-99fd-4252-98ea-533a4f29fcda	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	15	D	Cárie	Cárie distal - necessita restauração	2025-08-31	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
564e2b7b-9fd6-4de8-b6cf-292859dd195e	00000000-0000-0000-0000-000000000001	916e8cca-b562-4bee-9dc1-3ec87908a584	17	O	Restauração	Restauração oclusal em amálgama	2025-08-03	22222222-2222-2222-2222-222222222222	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
eac54194-315c-4d62-aef7-1ae96ebf0b7e	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	31	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
70de877a-48a5-4eb2-b6c7-f191bab38bd6	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	32	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
9cee2c77-0fbf-4a7b-882e-93ff0f888111	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	41	V,L	Mobilidade	Mobilidade grau I - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
79efd4a2-e6b0-43c7-817d-7b99380b2c61	00000000-0000-0000-0000-000000000001	31007b16-0d12-40ab-86e2-d0f3d4585ef5	42	V,L	Mobilidade	Mobilidade grau II - doença periodontal	2025-09-01	66666666-6666-6666-6666-666666666666	2025-09-02 23:02:59.824472+00	2025-09-02 23:02:59.824472+00
\.


--
-- Data for Name: patients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.patients (id, tenant_id, first_name, last_name, cpf, rg, rg_issuer, rg_state, birth_date, gender, marital_status, profession, nationality, phone, email, address, emergency_contact, medical_history, insurance, responsible_id, status, created_at, updated_at) FROM stdin;
b9cf83a3-6ffa-460a-bcbb-4811cfad4bf9	00000000-0000-0000-0000-000000000001	Paciente 12A	Odontologia	00000000012	\N	\N	\N	1985-01-13	M	\N	\N	Brasileira	(11) 90012-1012	paciente12a.odontologia@tenantdemo.local	{"zip": "012000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 12"}	{"name": "Contato 12A", "phone": "(11) 98012-0000"}	\N	{"plan": "Unimed", "number": "121212"}	\N	active	2025-09-05 17:41:06.083535+00	2025-09-06 05:41:06.083535+00
a0eb6a99-caf6-46ed-a81e-bbe5ecfb4b16	00000000-0000-0000-0000-000000000001	Paciente 9A	Odontologia	00000000009	\N	\N	\N	1985-01-10	F	\N	\N	Brasileira	(11) 90009-1009	paciente9a.odontologia@tenantdemo.local	{"zip": "09000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 9"}	{"name": "Contato 9A", "phone": "(11) 98009-0000"}	\N	{"plan": "Unimed", "number": "999"}	\N	active	2025-09-05 20:41:06.083535+00	2025-09-06 05:41:06.083535+00
dfef517e-d626-4d8a-ad50-44befc953329	00000000-0000-0000-0000-000000000001	Paciente 16A	Odontologia	00000000016	\N	\N	\N	1985-01-17	M	\N	\N	Brasileira	(11) 90016-1016	paciente16a.odontologia@tenantdemo.local	{"zip": "016000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 16"}	{"name": "Contato 16A", "phone": "(11) 98016-0000"}	\N	{"plan": "Unimed", "number": "161616"}	\N	active	2025-09-05 13:41:06.083535+00	2025-09-06 05:41:06.083535+00
156bf629-b988-4ece-b3a2-3823a0746505	00000000-0000-0000-0000-000000000001	Paciente 17A	Odontologia	00000000017	\N	\N	\N	1985-01-18	F	\N	\N	Brasileira	(11) 90017-1017	paciente17a.odontologia@tenantdemo.local	{"zip": "017000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 17"}	{"name": "Contato 17A", "phone": "(11) 98017-0000"}	\N	{"plan": "Unimed", "number": "171717"}	\N	active	2025-09-05 12:41:06.083535+00	2025-09-06 05:41:06.083535+00
63d3af3d-1053-405e-9635-7b52b37c4f70	00000000-0000-0000-0000-000000000001	Paciente 7A	Odontologia	00000000007	\N	\N	\N	1985-01-08	F	\N	\N	Brasileira	(11) 90007-1007	paciente7a.odontologia@tenantdemo.local	{"zip": "07000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 7"}	{"name": "Contato 7A", "phone": "(11) 98007-0000"}	\N	{"plan": "Unimed", "number": "777"}	\N	active	2025-09-05 22:41:06.083535+00	2025-09-06 05:41:06.083535+00
5a23c8b3-350f-429b-bfe5-b9f123d5a439	00000000-0000-0000-0000-000000000001	Paciente 4A	Odontologia	00000000004	\N	\N	\N	1985-01-05	M	\N	\N	Brasileira	(11) 90004-1004	paciente4a.odontologia@tenantdemo.local	{"zip": "04000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 4"}	{"name": "Contato 4A", "phone": "(11) 98004-0000"}	\N	{"plan": "Unimed", "number": "444"}	\N	active	2025-09-06 01:41:06.083535+00	2025-09-06 05:41:06.083535+00
4ada7976-2da9-442e-ba86-205ea8a23fc8	00000000-0000-0000-0000-000000000001	Paciente 13A	Odontologia	00000000013	\N	\N	\N	1985-01-14	F	\N	\N	Brasileira	(11) 90013-1013	paciente13a.odontologia@tenantdemo.local	{"zip": "013000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 13"}	{"name": "Contato 13A", "phone": "(11) 98013-0000"}	\N	{"plan": "Unimed", "number": "131313"}	\N	active	2025-09-05 16:41:06.083535+00	2025-09-06 05:41:06.083535+00
91f44d56-a824-4761-b49b-2dfe40320c20	00000000-0000-0000-0000-000000000001	Paciente 11A	Odontologia	00000000011	\N	\N	\N	1985-01-12	F	\N	\N	Brasileira	(11) 90011-1011	paciente11a.odontologia@tenantdemo.local	{"zip": "011000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 11"}	{"name": "Contato 11A", "phone": "(11) 98011-0000"}	\N	{"plan": "Unimed", "number": "111111"}	\N	active	2025-09-05 18:41:06.083535+00	2025-09-06 05:41:06.083535+00
5d737e34-0ce0-473f-bdb6-3bd1c263a4df	00000000-0000-0000-0000-000000000001	Paciente 21A	Odontologia	00000000021	\N	\N	\N	1985-01-22	F	\N	\N	Brasileira	(11) 90021-1021	paciente21a.odontologia@tenantdemo.local	{"zip": "021000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 21"}	{"name": "Contato 21A", "phone": "(11) 98021-0000"}	\N	{"plan": "Unimed", "number": "212121"}	\N	active	2025-09-05 08:41:06.083535+00	2025-09-06 05:41:06.083535+00
83c6b4f1-5f8a-4126-8bc7-2f4e26970143	00000000-0000-0000-0000-000000000001	Paciente 18A	Odontologia	00000000018	\N	\N	\N	1985-01-19	M	\N	\N	Brasileira	(11) 90018-1018	paciente18a.odontologia@tenantdemo.local	{"zip": "018000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 18"}	{"name": "Contato 18A", "phone": "(11) 98018-0000"}	\N	{"plan": "Unimed", "number": "181818"}	\N	active	2025-09-05 11:41:06.083535+00	2025-09-06 05:41:06.083535+00
ddc06e12-6fae-4384-880d-cf8e7088b86b	00000000-0000-0000-0000-000000000001	Paciente 14A	Odontologia	00000000014	\N	\N	\N	1985-01-15	M	\N	\N	Brasileira	(11) 90014-1014	paciente14a.odontologia@tenantdemo.local	{"zip": "014000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 14"}	{"name": "Contato 14A", "phone": "(11) 98014-0000"}	\N	{"plan": "Unimed", "number": "141414"}	\N	active	2025-09-05 15:41:06.083535+00	2025-09-06 05:41:06.083535+00
06a674f7-6e8f-4859-8d81-bc95fc0a28e9	00000000-0000-0000-0000-000000000001	Paciente 19A	Odontologia	00000000019	\N	\N	\N	1985-01-20	F	\N	\N	Brasileira	(11) 90019-1019	paciente19a.odontologia@tenantdemo.local	{"zip": "019000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 19"}	{"name": "Contato 19A", "phone": "(11) 98019-0000"}	\N	{"plan": "Unimed", "number": "191919"}	\N	active	2025-09-05 10:41:06.083535+00	2025-09-06 05:41:06.083535+00
4a2c1116-196b-4d36-87dd-b4beb8e50809	00000000-0000-0000-0000-000000000001	Paciente 20A	Odontologia	00000000020	\N	\N	\N	1985-01-21	M	\N	\N	Brasileira	(11) 90020-1020	paciente20a.odontologia@tenantdemo.local	{"zip": "020000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 20"}	{"name": "Contato 20A", "phone": "(11) 98020-0000"}	\N	{"plan": "Unimed", "number": "202020"}	\N	active	2025-09-05 09:41:06.083535+00	2025-09-06 05:41:06.083535+00
c48b2ff8-7ad6-4567-84fa-89fe31bbfbc8	00000000-0000-0000-0000-000000000001	Paciente 5A	Odontologia	00000000005	\N	\N	\N	1985-01-06	F	\N	\N	Brasileira	(11) 90005-1005	paciente5a.odontologia@tenantdemo.local	{"zip": "05000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 5"}	{"name": "Contato 5A", "phone": "(11) 98005-0000"}	\N	{"plan": "Unimed", "number": "555"}	\N	active	2025-09-06 00:41:06.083535+00	2025-09-06 05:41:06.083535+00
f27b98b2-3c17-46ad-9e88-e9a0b5c26a6d	00000000-0000-0000-0000-000000000001	Paciente 6A	Odontologia	00000000006	\N	\N	\N	1985-01-07	M	\N	\N	Brasileira	(11) 90006-1006	paciente6a.odontologia@tenantdemo.local	{"zip": "06000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 6"}	{"name": "Contato 6A", "phone": "(11) 98006-0000"}	\N	{"plan": "Unimed", "number": "666"}	\N	active	2025-09-05 23:41:06.083535+00	2025-09-06 05:41:06.083535+00
25aeb25d-a3de-4945-ad4d-26b4257c880e	00000000-0000-0000-0000-000000000001	Paciente 10A	Odontologia	00000000010	\N	\N	\N	1985-01-11	M	\N	\N	Brasileira	(11) 90010-1010	paciente10a.odontologia@tenantdemo.local	{"zip": "010000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 10"}	{"name": "Contato 10A", "phone": "(11) 98010-0000"}	\N	{"plan": "Unimed", "number": "101010"}	\N	active	2025-09-05 19:41:06.083535+00	2025-09-06 05:41:06.083535+00
6eee2891-e921-44f4-a319-4e831d33fbee	00000000-0000-0000-0000-000000000001	Paciente 15A	Odontologia	00000000015	\N	\N	\N	1985-01-16	F	\N	\N	Brasileira	(11) 90015-1015	paciente15a.odontologia@tenantdemo.local	{"zip": "015000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 15"}	{"name": "Contato 15A", "phone": "(11) 98015-0000"}	\N	{"plan": "Unimed", "number": "151515"}	\N	active	2025-09-05 14:41:06.083535+00	2025-09-06 05:41:06.083535+00
1170b656-7992-4e7a-a7a1-7fadd253f7b5	00000000-0000-0000-0000-000000000001	Paciente 8A	Odontologia	00000000008	\N	\N	\N	1985-01-09	M	\N	\N	Brasileira	(11) 90008-1008	paciente8a.odontologia@tenantdemo.local	{"zip": "08000-000", "city": "São Paulo", "state": "SP", "street": "Rua Modelo 8"}	{"name": "Contato 8A", "phone": "(11) 98008-0000"}	\N	{"plan": "Unimed", "number": "888"}	\N	active	2025-09-05 21:41:06.083535+00	2025-09-06 05:41:06.083535+00
3612445a-1522-4a07-83bb-735071bd9763	00000000-0000-0000-0000-000000000001	Maria	Santos	00000000001	12.345.678-9	\N	\N	1985-03-15	F	\N	\N	Brasileira	(11) 91234-5678	maria.santos@email.com	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123"}	{"name": "João Santos", "phone": "(11) 98765-4321", "relationship": "Esposo"}	{"allergies": ["Penicilina"], "conditions": ["Hipertensão"], "medications": ["Losartana 50mg"]}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
bac0652b-cb67-4b5b-85a2-d2f5bbd3c5b5	00000000-0000-0000-0000-000000000001	Pedro	Oliveira	00000000002	23.456.789-0	\N	\N	1990-07-22	M	\N	\N	Brasileira	(11) 92345-6789	pedro.oliveira@email.com	{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1000"}	{"name": "Ana Oliveira", "phone": "(11) 97654-3210", "relationship": "Mãe"}	{"allergies": [], "conditions": [], "medications": []}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
966031fe-b023-4384-9f12-20907b953794	00000000-0000-0000-0000-000000000001	Ana	Costa	00000000003	34.567.890-1	\N	\N	1978-11-08	F	\N	\N	Brasileira	(11) 93456-7890	ana.costa@email.com	{"zip": "01305-000", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 456"}	{"name": "Carlos Costa", "phone": "(11) 96543-2109", "relationship": "Marido"}	{"allergies": ["Látex"], "conditions": ["Diabetes tipo 2"], "medications": []}	\N	\N	active	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	00000000-0000-0000-0000-000000000001	Lucas	Ferreira	12312312312	12.345.678-1	\N	\N	2005-08-15	M	\N	\N	Brasileira	(11) 91111-2222	lucas.ferreira@email.com	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Palmeiras, 456", "neighborhood": "Vila Madalena"}	{"name": "Maria Ferreira", "phone": "(11) 92222-3333", "relationship": "Mãe"}	{"allergies": [], "conditions": [], "medications": [], "orthodontic_need": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
0aece068-3385-4e3f-ad31-370779d9614f	00000000-0000-0000-0000-000000000001	Sandra	Almeida	23423423423	23.456.789-2	\N	\N	1978-03-22	F	\N	\N	Brasileira	(11) 93333-4444	sandra.almeida@email.com	{"zip": "04567-890", "city": "São Paulo", "state": "SP", "street": "Av. Faria Lima, 789", "neighborhood": "Itaim Bibi"}	{"name": "Carlos Almeida", "phone": "(11) 94444-5555", "relationship": "Marido"}	{"allergies": ["Penicilina"], "conditions": ["Hipertensão", "Diabetes tipo 2"], "medications": ["Losartana 50mg"], "implant_candidate": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
86379d01-c884-4ec9-aeff-46df2229aa09	00000000-0000-0000-0000-000000000001	Sofia	Ribeiro	34534534534	34.567.890-3	\N	\N	2015-12-10	F	\N	\N	Brasileira	(11) 95555-6666	sofia.ribeiro@email.com	{"zip": "05678-901", "city": "São Paulo", "state": "SP", "street": "Rua dos Girassóis, 321", "neighborhood": "Morumbi"}	{"name": "Patricia Ribeiro", "phone": "(11) 96666-7777", "relationship": "Mãe"}	{"allergies": ["Látex"], "conditions": [], "medications": [], "pediatric_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
9164de27-0f3a-45d3-9486-7cd205acb0a4	00000000-0000-0000-0000-000000000001	José	Oliveira	45645645645	45.678.901-4	\N	\N	1945-05-18	M	\N	\N	Brasileira	(11) 97777-8888	jose.oliveira@email.com	{"zip": "06789-012", "city": "São Paulo", "state": "SP", "street": "Rua das Acácias, 654", "neighborhood": "Tatuapé"}	{"name": "Maria Oliveira", "phone": "(11) 98888-9999", "relationship": "Esposa"}	{"allergies": [], "conditions": ["Hipertensão", "Cardiopatia"], "medications": ["Atenolol 25mg", "AAS 100mg"], "prosthesis_need": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
b965cda3-4a9f-4b3d-bdc4-84e40e6b244b	00000000-0000-0000-0000-000000000001	Camila	Martins	56756756756	56.789.012-5	\N	\N	1992-09-30	F	\N	\N	Brasileira	(11) 99999-0000	camila.martins@email.com	{"zip": "01310-100", "city": "São Paulo", "state": "SP", "street": "Av. Paulista, 1500", "neighborhood": "Bela Vista"}	{"name": "Roberto Martins", "phone": "(11) 90000-1111", "relationship": "Pai"}	{"allergies": [], "conditions": [], "medications": [], "aesthetic_interest": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
53121223-bdf3-46c4-8993-db32fa9b017e	00000000-0000-0000-0000-000000000001	Ricardo	Lima	67867867867	67.890.123-6	\N	\N	1985-11-12	M	\N	\N	Brasileira	(11) 91111-0000	ricardo.lima@email.com	{"zip": "01305-100", "city": "São Paulo", "state": "SP", "street": "Rua Augusta, 2000", "neighborhood": "Consolação"}	{"name": "Ana Lima", "phone": "(11) 92222-1111", "relationship": "Esposa"}	{"allergies": [], "conditions": [], "medications": [], "periodontal_disease": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
65cce4b0-29d6-4e4e-a4f8-343c6d264f6a	00000000-0000-0000-0000-000000000001	Fernando	Santos	78978978978	78.901.234-7	\N	\N	1988-07-25	M	\N	\N	Brasileira	(11) 93333-0000	fernando.santos@email.com	{"zip": "04567-123", "city": "São Paulo", "state": "SP", "street": "Rua do Bosque, 888", "neighborhood": "Vila Olímpia"}	{"name": "Carla Santos", "phone": "(11) 94444-0000", "relationship": "Esposa"}	{"allergies": ["Ibuprofeno"], "conditions": [], "medications": [], "emergency_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
f718e9e4-ac41-4631-a53a-ebe68f13775c	00000000-0000-0000-0000-000000000001	Patricia	Mendes	89089089089	89.012.345-8	\N	\N	1975-01-08	F	\N	\N	Brasileira	(11) 95555-0000	patricia.mendes@email.com	{"zip": "01426-001", "city": "São Paulo", "state": "SP", "street": "Rua Oscar Freire, 1200", "neighborhood": "Jardins"}	{"name": "Eduardo Mendes", "phone": "(11) 96666-0000", "relationship": "Marido"}	{"allergies": [], "conditions": [], "medications": ["Vitamina D"], "vip_patient": true}	\N	\N	active	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
73a9b728-89d2-4e47-92cd-5df455713f8d	00000000-0000-0000-0000-000000000001	Maria	Santos	00000000000	\N	\N	\N	\N	\N	\N	\N	Brasileira	(11) 90000-0000	\N	\N	\N	\N	\N	\N	active	2025-08-31 22:23:49.541575+00	2025-08-31 22:23:49.541575+00
\.


--
-- Data for Name: payment_gateway_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_gateway_configurations (id, tenant_id, provider, api_key_sandbox, api_key_production, environment, webhook_url, webhook_secret, default_payment_methods, auto_emit_nfse, pix_expires_minutes, boleto_expires_days, boleto_discount_days, boleto_discount_percentage, max_installments, min_installment_value, active, last_tested_at, test_results, created_at, updated_at) FROM stdin;
5f88beb3-f36f-40a6-9bc0-d8ed6bf08f01	00000000-0000-0000-0000-000000000001	asaas	$aact_hmlg_000MzkwODA2MWY2OGM3MWRlMDU2NWM3MzJlNzZmNGZhZGY6OjA2MjU2MjVkLTZmNTgtNDQ1NS04ZmFjLWVmYmUyYTBhNWM3Yjo6JGFhY2hfNTdiNDQ0N2ItM2FjYi00NmM1LTlkMmQtNjc4ZTVmNzVhZWY4	\N	sandbox	https://your-ngrok-tunnel.ngrok.io/api/webhooks/asaas	50347433-2025-43f0-a0c9-251684c2d459	{PIX,BOLETO,CREDIT_CARD}	f	60	7	0	0.00	12	30.00	t	\N	{}	2025-08-31 22:23:49.124803+00	2025-08-31 22:23:49.124803+00
\.


--
-- Data for Name: payment_transactions; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.payment_transactions (id, tenant_id, account_receivable_id, asaas_payment_id, asaas_customer_id, amount, payment_method, installments, status, status_updated_at, pix_qr_code, pix_qr_code_image, pix_expires_at, boleto_url, boleto_barcode, boleto_expires_at, boleto_discount_value, credit_card_link, credit_card_expires_at, credit_card_fee, webhook_received_at, webhook_data, confirmation_code, customer_data, description, external_reference, retry_count, last_retry_at, next_retry_at, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: performance_metrics; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.performance_metrics (id, tenant_id, metric_type, metric_name, measured_value, metric_unit, context_data, user_agent, session_id, measured_at) FROM stdin;
\.


--
-- Data for Name: profiles; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.profiles (id, tenant_id, first_name, last_name, role, specialty_type, license_number, license_state, specializations, work_schedule, hourly_rate, commission_rate, cpf, phone, email, address, active, created_at, updated_at, professional_type, module_permissions, status) FROM stdin;
33333333-3333-3333-3333-333333333333	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 3	admin	dentist	CRO-SP-54321	SP	{"Odontologia Geral","Clínica Geral",Urgências}	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	180.00	15.00	98765432100	(11) 98888-7777	dentista3@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}	active
22222222-2222-2222-2222-222222222222	00000000-0000-0000-0000-000000000001	Admin	Sistema Demo	ADMIN	dentist	CRO-SP-12345	SP	{"Odontologia Geral",Ortodontia,Implantodontia}	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	150.00	12.00	12345678901	(11) 99999-9999	admin@demo.local	\N	t	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00	dentist	{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow", "quotes"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings", "users", "audit_logs"]}	active
44444444-4444-4444-4444-444444444444	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 4	professional	dentist	CRO-SP-11111	SP	{Ortodontia,"Ortopedia Facial",Alinhadores}	{"friday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "09:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	220.00	18.00	11122233344	(11) 97777-6666	dentista4@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "orthodontic", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}	active
55555555-5555-5555-5555-555555555555	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 5	professional	dentist	CRO-SP-22222	SP	{Implantodontia,"Cirurgia Oral","Enxertos Ósseos"}	{"friday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"active": false}, "thursday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "16:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	280.00	20.00	22233344455	(11) 96666-5555	dentista5@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes", "contracts"], "management": []}	active
66666666-6666-6666-6666-666666666666	00000000-0000-0000-0000-000000000001	Dr. Dentista	Demo 6	professional	dentist	CRO-SP-33333	SP	{Periodontia,"Cirurgia Periodontal","Enxertos Gengivais"}	{"friday": {"end": "20:00", "start": "14:00", "active": true}, "monday": {"end": "20:00", "start": "14:00", "active": true}, "sunday": {"active": false}, "tuesday": {"end": "20:00", "start": "14:00", "active": true}, "saturday": {"end": "14:00", "start": "08:00", "active": true}, "thursday": {"end": "20:00", "start": "14:00", "active": true}, "wednesday": {"end": "20:00", "start": "14:00", "active": true}}	200.00	16.00	33344455566	(11) 95555-4444	dentista6@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	dentist	{"clinical": ["patients", "appointments", "services_catalog", "odontogram", "treatment_plans"], "financial": ["quotes"], "management": []}	active
77777777-7777-7777-7777-777777777777	00000000-0000-0000-0000-000000000001	Auxiliar	Demo 7	assistant	assistant	ASB-SP-001	SP	{"Auxiliar de Saúde Bucal",Instrumentação,Esterilização}	{"friday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "13:00", "start": "07:00", "active": true}, "thursday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:00", "start": "07:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	35.00	5.00	44455566677	(11) 94444-3333	auxiliar@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	assistant	{"clinical": ["appointments", "patients"], "financial": [], "management": []}	active
88888888-8888-8888-8888-888888888888	00000000-0000-0000-0000-000000000001	Secretária	Demo 8	receptionist	receptionist	\N	SP	{"Atendimento ao Cliente",Agendamento,Financeiro}	{"friday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:30", "start": "07:30", "active": true}, "thursday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "17:30", "start": "07:30", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	25.00	3.00	55566677788	(11) 93333-2222	secretaria@demo.local	\N	t	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00	receptionist	{"clinical": ["appointments", "patients"], "financial": ["accounts_receivable", "cash_flow"], "management": []}	active
\.


--
-- Data for Name: purchase_orders; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.purchase_orders (id, tenant_id, supplier_id, cost_center_id, order_number, description, total_amount, order_date, expected_delivery_date, status, approved_by, approved_at, observations, created_by, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: quote_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quote_items (id, tenant_id, quote_id, service_id, description, quantity, unit_price, discount_percent, discount_amount, total_price, sequence_order, notes, created_at) FROM stdin;
d388489a-285a-4729-9857-05df8c5d3221	00000000-0000-0000-0000-000000000001	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	c4292cdf-f9fe-4da6-8570-be61a1023323	Instalação de aparelho ortodôntico fixo	1	1800.00	0.00	0.00	1800.00	1	\N	2025-08-31 22:23:48.975277+00
2f9259a2-e104-4faa-82a6-260f7a1afa8c	00000000-0000-0000-0000-000000000001	d43cd6cd-ba6c-46cf-9420-13a0ee74d762	add6cde4-1bcb-4e64-bebf-25ffe0ae68e2	Manutenção ortodôntica mensal (24 sessões)	24	220.00	0.00	0.00	5280.00	2	\N	2025-08-31 22:23:48.975277+00
afeb56b5-703a-4dec-9e79-183e60606ea7	00000000-0000-0000-0000-000000000001	4b8252a9-01a2-495c-8b07-2d516bc376eb	21a2f294-8bea-4616-b7a3-200a38b8e584	Instalação de aparelho ortodôntico fixo	1	1800.00	0.00	0.00	1800.00	1	\N	2025-09-02 23:02:59.824472+00
34ad863c-84ee-472b-bb62-abd8ef764471	00000000-0000-0000-0000-000000000001	4b8252a9-01a2-495c-8b07-2d516bc376eb	ccc8e40d-2d1f-459f-8f0e-e6a1f82570cc	Manutenção ortodôntica mensal (24 sessões)	24	220.00	0.00	0.00	5280.00	2	\N	2025-09-02 23:02:59.824472+00
\.


--
-- Data for Name: quotes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quotes (id, tenant_id, patient_id, treatment_plan_id, professional_id, quote_number, title, description, subtotal, discount_percent, discount_amount, total_amount, payment_method, installments_count, down_payment, installment_value, issue_date, validity_date, status, approved_date, approved_by, rejection_reason, terms_conditions, internal_notes, created_at, updated_at) FROM stdin;
d43cd6cd-ba6c-46cf-9420-13a0ee74d762	00000000-0000-0000-0000-000000000001	87a6ce64-b128-4a6c-a6d2-c895d4ffe5a6	\N	44444444-4444-4444-4444-444444444444	ORC-001-2025	Orçamento - Tratamento Ortodôntico Completo	Tratamento ortodôntico com aparelho fixo metálico incluindo manutenções mensais por 24 meses	6080.00	10.00	608.00	5472.00	Cartão de crédito em 24x	24	500.00	207.17	2025-08-31	2025-09-30	ENVIADO	\N	\N	\N	Válido por 30 dias. Inclui documentação ortodôntica, instalação do aparelho e 24 manutenções mensais.	\N	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
\.


--
-- Data for Name: result_centers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.result_centers (id, tenant_id, name, code, tuss_category, specialty, description, revenue_account_id, cost_account_id, profit_margin_target, manager_id, service_classification_rules, active, created_at) FROM stdin;
00114b6e-809e-463a-9716-22f31b96ba06	11111111-1111-1111-1111-111111111111	Centro de Odontologia	ODONTO-001	31	odontologia	\N	\N	\N	0.00	\N	[]	t	2025-08-31 22:23:49.541575+00
fb175ae0-967b-4845-89b4-73ec4154569f	11111111-1111-1111-1111-111111111111	Centro Médico Geral	MED-001	10	medicina	\N	\N	\N	0.00	\N	[]	t	2025-08-31 22:23:49.541575+00
\.


--
-- Data for Name: sefaz_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sefaz_configurations (id, tenant_id, cnpj, certificate_pfx, certificate_password_encrypted, certificate_expires_at, auto_import_enabled, import_frequency_hours, last_import_at, last_nsu, active, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: service_classifications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.service_classifications (id, tenant_id, service_id, result_center_id, specialty, rule, created_at) FROM stdin;
\.


--
-- Data for Name: service_material_composition; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.service_material_composition (id, tenant_id, service_id, inventory_item_id, quantity_per_service, unit, estimated_cost, active, created_at) FROM stdin;
\.


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.services (id, tenant_id, tuss_code, cbhpm_code, sus_code, name, description, category, subcategory, specialty_category, complexity_level, duration_minutes, reference_price, clinic_price, requires_authorization, age_restriction, gender_restriction, frequency_limit, is_official, active, created_at, updated_at) FROM stdin;
be9b454c-bb7b-4f85-8f45-8ac86656a40b	00000000-0000-0000-0000-000000000001	31101012	81000030	\N	Consulta odontológica inicial	Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento	Consultas	Consulta inicial	odontologia	low	60	85.00	120.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
b6f6dc08-ae75-4504-ba56-10772b82be76	00000000-0000-0000-0000-000000000001	31101020	81000048	\N	Consulta odontológica de retorno	Consulta de acompanhamento e reavaliação do tratamento em andamento	Consultas	Consulta retorno	odontologia	low	30	55.00	80.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
28687c21-3a17-4d7a-a296-3e5e5ec5276d	00000000-0000-0000-0000-000000000001	31101038	81000056	\N	Consulta de urgência odontológica	Atendimento odontológico de urgência para alívio da dor	Consultas	Urgência	odontologia	medium	45	95.00	150.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
3a122c11-3f3d-4b62-8c80-7b7888e193e9	00000000-0000-0000-0000-000000000001	31301010	82000015	\N	Restauração de amálgama - uma face	Restauração dentária com amálgama em uma face do dente	Dentística	Restaurações diretas	odontologia	medium	45	125.00	180.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
51b491c2-46a8-4b75-a9d5-63686d169ef2	00000000-0000-0000-0000-000000000001	31301028	82000023	\N	Restauração de resina composta - uma face	Restauração dentária com resina composta fotopolimerizável em uma face	Dentística	Restaurações diretas	odontologia	medium	60	185.00	250.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
699e0f57-03ef-4c04-89a5-671ac39ded52	00000000-0000-0000-0000-000000000001	31301036	82000031	\N	Restauração de resina composta - duas faces	Restauração dentária com resina composta em duas faces do dente	Dentística	Restaurações diretas	odontologia	medium	75	245.00	320.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
722fa4c5-ca67-4ad7-a4ee-c5be7e95fd7a	00000000-0000-0000-0000-000000000001	31501016	83000011	\N	Tratamento endodôntico em dente anterior	Tratamento de canal em dente anterior (incisivos e caninos)	Endodontia	Tratamento de canal	odontologia	high	90	485.00	650.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
4e281a2f-75ad-439a-81a6-f5deb445d2dd	00000000-0000-0000-0000-000000000001	31501024	83000029	\N	Tratamento endodôntico em pré-molar	Tratamento de canal em dente pré-molar (um ou dois canais)	Endodontia	Tratamento de canal	odontologia	high	120	685.00	850.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
9e13c98b-ee95-44d4-8e89-b819533fd907	00000000-0000-0000-0000-000000000001	31501032	83000037	\N	Tratamento endodôntico em molar	Tratamento de canal em dente molar (três ou mais canais)	Endodontia	Tratamento de canal	odontologia	high	150	885.00	1200.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c36a4ef6-caa2-4a68-91c9-451a5668c525	00000000-0000-0000-0000-000000000001	31401014	85000013	\N	Raspagem alisamento e polimento supragengival	Limpeza dental - remoção de tártaro supragengival por sextante	Periodontia	Profilaxia	odontologia	low	45	105.00	150.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c57bfc37-8ad0-402d-a8d4-3b5c3c466309	00000000-0000-0000-0000-000000000001	31401022	85000021	\N	Raspagem alisamento e polimento subgengival	Raspagem subgengival por sextante	Periodontia	Tratamento periodontal	odontologia	medium	60	145.00	200.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
8d31641c-bab7-4607-9228-37d1bfe7e3eb	00000000-0000-0000-0000-000000000001	31701016	84000017	\N	Exodontia de dente decíduo	Extração de dente de leite	Cirurgia Oral	Exodontia simples	odontologia	low	30	85.00	120.00	f	0-12	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
98dd7091-7065-4d7c-8046-b5cdce4a360c	00000000-0000-0000-0000-000000000001	31701024	84000025	\N	Exodontia de dente permanente	Extração de dente permanente erupcionado	Cirurgia Oral	Exodontia simples	odontologia	medium	45	155.00	220.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
90a543b1-be7b-4f40-9a6a-8db7c6652cdb	00000000-0000-0000-0000-000000000001	31701040	84000041	\N	Exodontia de dente incluso/impactado	Extração cirúrgica de dente incluso ou impactado	Cirurgia Oral	Exodontia complexa	odontologia	high	120	485.00	650.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
2046bf54-c541-454b-99f9-baf805c87669	00000000-0000-0000-0000-000000000001	31201016	87000015	\N	Documentação ortodôntica	Documentação completa para planejamento ortodôntico	Ortodontia	Documentação	odontologia	medium	90	325.00	450.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c4292cdf-f9fe-4da6-8570-be61a1023323	00000000-0000-0000-0000-000000000001	31201024	87000023	\N	Instalação de aparelho ortodôntico fixo	Instalação de aparelho ortodôntico fixo metálico	Ortodontia	Instalação	odontologia	high	120	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
add6cde4-1bcb-4e64-bebf-25ffe0ae68e2	00000000-0000-0000-0000-000000000001	31201032	87000031	\N	Manutenção ortodôntica mensal	Consulta mensal de manutenção ortodôntica com ajustes	Ortodontia	Manutenção	odontologia	medium	30	165.00	220.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
03df8875-d5ed-4ec8-baa9-ec5fb83e7ab8	00000000-0000-0000-0000-000000000001	31901014	86000019	\N	Coroa total metálica	Confecção e instalação de coroa total metálica	Prótese	Coroas unitárias	odontologia	high	120	885.00	1200.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
8d045b86-8738-48aa-8421-5107881b9f31	00000000-0000-0000-0000-000000000001	31901022	86000027	\N	Coroa total metalocerâmica	Confecção e instalação de coroa total metalocerâmica	Prótese	Coroas unitárias	odontologia	high	150	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
d37ec866-9668-4ca3-9d1b-bd64c9a30d71	00000000-0000-0000-0000-000000000001	31901064	86000069	\N	Prótese total	Confecção de prótese total (dentadura)	Prótese	Próteses totais	odontologia	high	150	1485.00	2000.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
a2e0bb69-7056-4625-bc3a-31717dc84847	00000000-0000-0000-0000-000000000001	31801012	88000011	\N	Implante dentário osteointegrado	Instalação de implante dentário osteointegrado	Implantodontia	Implantes	odontologia	high	90	1885.00	2500.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
db5745f2-c8af-48c8-a23f-d79ae35c0845	00000000-0000-0000-0000-000000000001	31801038	88000037	\N	Coroa sobre implante	Confecção de coroa protética sobre implante	Implantodontia	Próteses sobre implantes	odontologia	high	120	1485.00	2000.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
bee91174-fc34-40d3-b762-655464522b0c	00000000-0000-0000-0000-000000000001	31601012	89000013	\N	Aplicação tópica de flúor	Aplicação tópica de flúor para prevenção de cáries	Odontopediatria	Prevenção	odontologia	low	20	45.00	70.00	f	0-18	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
f0cb2769-b9ec-4b95-913d-e81b139973aa	00000000-0000-0000-0000-000000000001	31601020	89000021	\N	Selante de fóssulas e fissuras	Aplicação de selante em fóssulas e fissuras	Odontopediatria	Prevenção	odontologia	low	30	65.00	95.00	f	0-18	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
62e25702-52b7-4ca3-9e19-6ce2cd571b24	00000000-0000-0000-0000-000000000001	40201015	40201015	\N	Radiografia periapical	Radiografia periapical de dente específico	Radiologia	Radiografia intraoral	radiologia	low	10	25.00	40.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
f9c56d3e-605e-4b13-a899-a069acc464bd	00000000-0000-0000-0000-000000000001	40201049	40201049	\N	Radiografia panorâmica	Radiografia panorâmica dos maxilares	Radiologia	Radiografia extraoral	radiologia	medium	20	85.00	120.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
0b27d410-3cd7-41ea-99d7-2b5e4255ae07	00000000-0000-0000-0000-000000000001	40801020	40801020	\N	Tomografia cone beam	Tomografia computadorizada cone beam para implantodontia	Radiologia	Tomografia	radiologia	high	25	385.00	520.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
1cecfd51-814e-4d5f-8f59-89db90f4c8f4	00000000-0000-0000-0000-000000000001	31301078	82000081	\N	Clareamento dental em consultório	Clareamento dental supervisionado em consultório	Estética	Clareamento	odontologia	medium	90	485.00	650.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
c898ffdc-0e87-44e3-83eb-b4b85c50b6b7	00000000-0000-0000-0000-000000000001	31301094	82000107	\N	Faceta de porcelana	Confecção e instalação de faceta de porcelana	Estética	Facetas	odontologia	high	120	1285.00	1800.00	t	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
16d9797f-d449-46e5-a838-8c088f017771	00000000-0000-0000-0000-000000000001	33001012	92000013	\N	Aplicação de toxina botulínica	Aplicação de toxina botulínica para fins terapêuticos	Harmonização	Toxina botulínica	odontologia	medium	45	485.00	650.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
99abf398-2254-4b60-b8f1-7ef1e4d869f2	00000000-0000-0000-0000-000000000001	33001020	92000021	\N	Preenchimento com ácido hialurônico	Preenchimento facial com ácido hialurônico	Harmonização	Preenchimentos	odontologia	medium	60	685.00	900.00	f	\N	\N	\N	t	t	2025-08-31 22:23:48.919887+00	2025-09-06 15:36:21.701632+00
\.


--
-- Data for Name: sped_ecd_exports; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.sped_ecd_exports (id, tenant_id, reference_year, reference_month, company_cnpj, company_name, status, file_name, file_content, file_size, total_entries, total_accounts, certificate_id, digital_signature, generated_at, generated_by, error_message, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: suppliers; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.suppliers (id, tenant_id, chart_account_id, name, company_name, document, document_type, email, phone, address, payment_terms, credit_limit, active, created_at, updated_at) FROM stdin;
e7236d08-ff4e-49e4-8bdc-2e5d821aa7f9	00000000-0000-0000-0000-000000000001	\N	Fornecedor Demo Dental 1	\N	11111111000111	CNPJ	fornecedor1@demo.local	(11) 99999-2001	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Av Demo Dental, 123"}	30 dias	0.00	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
ed87da38-431b-4b8d-8e3e-24647d03d38d	00000000-0000-0000-0000-000000000001	\N	Fornecedor Demo Materiais 2	\N	22222222000222	CNPJ	fornecedor2@demo.local	(11) 99999-2002	{"zip": "01234-568", "city": "São Paulo", "state": "SP", "street": "Rua Demo Materiais, 456"}	60 dias	0.00	t	2025-09-06 15:56:51.045004+00	2025-09-06 15:56:51.045004+00
\.


--
-- Data for Name: tax_configurations; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tax_configurations (id, tenant_id, cfop_code, tax_type, tax_rate, withholding_required, tax_account_code, active, created_at) FROM stdin;
\.


--
-- Data for Name: tax_periods; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tax_periods (id, tenant_id, period_year, period_month, status, closing_date, closed_by, total_entries, total_revenue, total_expenses, net_result, sped_ecd_generated, sped_ecd_export_id, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: tenant_certificates; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tenant_certificates (id, tenant_id, certificate_type, certificate_name, certificate_serial, certificate_subject, certificate_issuer, valid_from, valid_until, certificate_pfx, password_hash, token_serial, token_label, use_for_nfse, use_for_nfe, active, last_tested_at, test_result, created_at, updated_at) FROM stdin;
316a5866-804e-4d06-950a-d02a63b709e0	00000000-0000-0000-0000-000000000001	A1	Certificado Demo A1	DEMO123456789	CN=VittaSystem Clinical Default:11111111000111	CN=AC DEMO, O=ICP-Brasil	2024-01-01	2025-12-31	\\x504b030414000000080000000000000000000000000000000000000000	$2a$10$demopasswordhash	\N	\N	t	f	t	\N	{}	2025-08-31 22:23:49.183542+00	2025-08-31 22:23:49.183542+00
\.


--
-- Data for Name: tenant_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tenant_settings (id, tenant_id, business_hours, appointment_duration_default, appointment_buffer_minutes, default_payment_terms, interest_rate_monthly, penalty_rate, odontogram_default_view, require_treatment_plan, auto_generate_quotes, email_notifications, sms_notifications, session_timeout_minutes, require_2fa, password_expiry_days, created_at, updated_at) FROM stdin;
ea520a5e-24e4-427a-b36e-472edd07d5a2	00000000-0000-0000-0000-000000000001	{"friday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "monday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "sunday": {"active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}, "wednesday": {"end": "18:00", "start": "08:00", "active": true, "lunch_end": "13:00", "lunch_start": "12:00"}}	60	15	À vista com 5% desconto ou 30 dias	2.00	2.00	adult_permanent	t	f	{"reports": true, "payments": true, "marketing": false, "reminders": true, "appointments": true}	{"payments": true, "marketing": false, "reminders": true, "appointments": true}	480	f	90	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
\.


--
-- Data for Name: tenants; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.tenants (id, name, cnpj, plan, limits, onboarding_completed, cro_clinic, responsible_dentist_cro, anvisa_license, specialty_focus, operating_hours, address, phone, email, website, ie, im, cnae, tax_regime, active, created_at, updated_at) FROM stdin;
00000000-0000-0000-0000-000000000001	VittaSystem Clinical Default	12345678000190	professional	{"dentists": 10, "patients": 500, "appointments_month": 1000}	t	CRO-SP-CLINIC-001	CRO-SP-12345		{"Odontologia Geral",Ortodontia,Implantodontia,Periodontia}	{"friday": {"end": "18:00", "start": "08:00", "active": true}, "monday": {"end": "18:00", "start": "08:00", "active": true}, "sunday": {"end": "00:00", "start": "00:00", "active": false}, "tuesday": {"end": "18:00", "start": "08:00", "active": true}, "saturday": {"end": "12:00", "start": "08:00", "active": true}, "thursday": {"end": "18:00", "start": "08:00", "active": true}, "wednesday": {"end": "18:00", "start": "08:00", "active": true}}	{"zip": "01234-567", "city": "São Paulo", "state": "SP", "street": "Rua das Flores, 123", "complement": "Sala 101", "neighborhood": "Centro"}	(11) 99999-9999	contato@demo.local	www.demo.local	123456789123		8630501	SIMPLES_NACIONAL	t	2025-08-31 21:52:07.195816+00	2025-08-31 21:52:07.195816+00
\.


--
-- Data for Name: treatment_plan_items; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.treatment_plan_items (id, tenant_id, treatment_plan_id, service_id, tooth_number, surface, quantity, unit_price, total_price, sequence_order, priority, status, notes, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: treatment_plans; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.treatment_plans (id, tenant_id, patient_id, dentist_id, plan_number, title, description, status, created_date, approved_date, start_date, completion_date, total_estimated_cost, total_sessions, estimated_duration_months, approved_by, approval_notes, clinical_notes, patient_concerns, created_at, updated_at, quote_status, assigned_secretary_id, quote_sent_at, quote_responded_at, total_value, payment_terms, kanban_position, quote_notes, quote_valid_until) FROM stdin;
\.


--
-- Data for Name: users; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.users (id, email, created_at, updated_at) FROM stdin;
22222222-2222-2222-2222-222222222222	joao.silva@clinicasaojoao.com.br	2025-08-31 22:23:48.919887+00	2025-08-31 22:23:48.919887+00
33333333-3333-3333-3333-333333333333	carlos.mendes@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
44444444-4444-4444-4444-444444444444	ana.rodrigues@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
55555555-5555-5555-5555-555555555555	roberto.silva@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
66666666-6666-6666-6666-666666666666	fernanda.lima@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
77777777-7777-7777-7777-777777777777	mariana.santos@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
88888888-8888-8888-8888-888888888888	juliana.costa@clinicasaojoao.com.br	2025-08-31 22:23:48.975277+00	2025-08-31 22:23:48.975277+00
\.


--
-- Data for Name: wizard_atendimentos; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wizard_atendimentos (id, tenant_id, wizard_id, status, current_step, completed_steps, patient_id, dentist_id, appointment_id, patient_history, selected_procedure, attendance_record, new_treatment, financial_verification, post_attendance, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: wizard_avaliacoes; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.wizard_avaliacoes (id, tenant_id, wizard_id, status, current_step, completed_steps, patient_selection, complementary_data, anamnesis_type, anamnesis_data, evaluation_record, odontogram_findings, treatment_plan, budget_data, sale_conversion, contract_generation, procedure_scheduling, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_05; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_05 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_06; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_06 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_07; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_07 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_08; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_08 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_09; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_09 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: messages_2025_09_10; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.messages_2025_09_10 (topic, extension, payload, event, private, updated_at, inserted_at, id) FROM stdin;
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.schema_migrations (version, inserted_at) FROM stdin;
20211116024918	2025-09-06 14:37:24
20211116045059	2025-09-06 14:37:24
20211116050929	2025-09-06 14:37:24
20211116051442	2025-09-06 14:37:24
20211116212300	2025-09-06 14:37:24
20211116213355	2025-09-06 14:37:24
20211116213934	2025-09-06 14:37:24
20211116214523	2025-09-06 14:37:24
20211122062447	2025-09-06 14:37:24
20211124070109	2025-09-06 14:37:24
20211202204204	2025-09-06 14:37:24
20211202204605	2025-09-06 14:37:24
20211210212804	2025-09-06 14:37:25
20211228014915	2025-09-06 14:37:25
20220107221237	2025-09-06 14:37:25
20220228202821	2025-09-06 14:37:25
20220312004840	2025-09-06 14:37:25
20220603231003	2025-09-06 14:37:25
20220603232444	2025-09-06 14:37:25
20220615214548	2025-09-06 14:37:25
20220712093339	2025-09-06 14:37:25
20220908172859	2025-09-06 14:37:25
20220916233421	2025-09-06 14:37:25
20230119133233	2025-09-06 14:37:25
20230128025114	2025-09-06 14:37:25
20230128025212	2025-09-06 14:37:25
20230227211149	2025-09-06 14:37:25
20230228184745	2025-09-06 14:37:25
20230308225145	2025-09-06 14:37:25
20230328144023	2025-09-06 14:37:25
20231018144023	2025-09-06 14:37:25
20231204144023	2025-09-06 14:37:25
20231204144024	2025-09-06 14:37:25
20231204144025	2025-09-06 14:37:25
20240108234812	2025-09-06 14:37:25
20240109165339	2025-09-06 14:37:25
20240227174441	2025-09-06 14:37:25
20240311171622	2025-09-06 14:37:25
20240321100241	2025-09-06 14:37:25
20240401105812	2025-09-06 14:37:25
20240418121054	2025-09-06 14:37:25
20240523004032	2025-09-06 14:37:25
20240618124746	2025-09-06 14:37:25
20240801235015	2025-09-06 14:37:25
20240805133720	2025-09-06 14:37:25
20240827160934	2025-09-06 14:37:25
20240919163303	2025-09-06 14:37:25
20240919163305	2025-09-06 14:37:25
20241019105805	2025-09-06 14:37:25
20241030150047	2025-09-06 14:37:25
20241108114728	2025-09-06 14:37:25
20241121104152	2025-09-06 14:37:25
20241130184212	2025-09-06 14:37:25
20241220035512	2025-09-06 14:37:25
20241220123912	2025-09-06 14:37:25
20241224161212	2025-09-06 14:37:25
20250107150512	2025-09-06 14:37:26
20250110162412	2025-09-06 14:37:26
20250123174212	2025-09-06 14:37:26
20250128220012	2025-09-06 14:37:26
20250506224012	2025-09-06 14:37:26
20250523164012	2025-09-06 14:37:26
\.


--
-- Data for Name: subscription; Type: TABLE DATA; Schema: realtime; Owner: -
--

COPY realtime.subscription (id, subscription_id, entity, filters, claims, created_at) FROM stdin;
\.


--
-- Data for Name: buckets; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.buckets (id, name, owner, created_at, updated_at, public, avif_autodetection, file_size_limit, allowed_mime_types, owner_id) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.migrations (id, name, hash, executed_at) FROM stdin;
0	create-migrations-table	e18db593bcde2aca2a408c4d1100f6abba2195df	2025-09-06 14:37:21.658945
1	initialmigration	6ab16121fbaa08bbd11b712d05f358f9b555d777	2025-09-06 14:37:21.668298
2	storage-schema	5c7968fd083fcea04050c1b7f6253c9771b99011	2025-09-06 14:37:21.675298
3	pathtoken-column	2cb1b0004b817b29d5b0a971af16bafeede4b70d	2025-09-06 14:37:21.703689
4	add-migrations-rls	427c5b63fe1c5937495d9c635c263ee7a5905058	2025-09-06 14:37:21.731479
5	add-size-functions	79e081a1455b63666c1294a440f8ad4b1e6a7f84	2025-09-06 14:37:21.743632
6	change-column-name-in-get-size	f93f62afdf6613ee5e7e815b30d02dc990201044	2025-09-06 14:37:21.752592
7	add-rls-to-buckets	e7e7f86adbc51049f341dfe8d30256c1abca17aa	2025-09-06 14:37:21.761454
8	add-public-to-buckets	fd670db39ed65f9d08b01db09d6202503ca2bab3	2025-09-06 14:37:21.769167
9	fix-search-function	3a0af29f42e35a4d101c259ed955b67e1bee6825	2025-09-06 14:37:21.778598
10	search-files-search-function	68dc14822daad0ffac3746a502234f486182ef6e	2025-09-06 14:37:21.789989
11	add-trigger-to-auto-update-updated_at-column	7425bdb14366d1739fa8a18c83100636d74dcaa2	2025-09-06 14:37:21.79859
12	add-automatic-avif-detection-flag	8e92e1266eb29518b6a4c5313ab8f29dd0d08df9	2025-09-06 14:37:21.81091
13	add-bucket-custom-limits	cce962054138135cd9a8c4bcd531598684b25e7d	2025-09-06 14:37:21.816035
14	use-bytes-for-max-size	941c41b346f9802b411f06f30e972ad4744dad27	2025-09-06 14:37:21.824672
15	add-can-insert-object-function	934146bc38ead475f4ef4b555c524ee5d66799e5	2025-09-06 14:37:21.861559
16	add-version	76debf38d3fd07dcfc747ca49096457d95b1221b	2025-09-06 14:37:21.870018
17	drop-owner-foreign-key	f1cbb288f1b7a4c1eb8c38504b80ae2a0153d101	2025-09-06 14:37:21.878072
18	add_owner_id_column_deprecate_owner	e7a511b379110b08e2f214be852c35414749fe66	2025-09-06 14:37:21.886885
19	alter-default-value-objects-id	02e5e22a78626187e00d173dc45f58fa66a4f043	2025-09-06 14:37:21.899859
20	list-objects-with-delimiter	cd694ae708e51ba82bf012bba00caf4f3b6393b7	2025-09-06 14:37:21.911562
21	s3-multipart-uploads	8c804d4a566c40cd1e4cc5b3725a664a9303657f	2025-09-06 14:37:21.922772
22	s3-multipart-uploads-big-ints	9737dc258d2397953c9953d9b86920b8be0cdb73	2025-09-06 14:37:21.949717
23	optimize-search-function	9d7e604cddc4b56a5422dc68c9313f4a1b6f132c	2025-09-06 14:37:21.970471
24	operation-function	8312e37c2bf9e76bbe841aa5fda889206d2bf8aa	2025-09-06 14:37:21.979498
25	custom-metadata	d974c6057c3db1c1f847afa0e291e6165693b990	2025-09-06 14:37:21.991509
26	objects-prefixes	ef3f7871121cdc47a65308e6702519e853422ae2	2025-09-06 14:37:21.999009
27	search-v2	33b8f2a7ae53105f028e13e9fcda9dc4f356b4a2	2025-09-06 14:37:22.032863
28	object-bucket-name-sorting	ba85ec41b62c6a30a3f136788227ee47f311c436	2025-09-06 14:37:22.159042
29	create-prefixes	a7b1a22c0dc3ab630e3055bfec7ce7d2045c5b7b	2025-09-06 14:37:22.171147
30	update-object-levels	6c6f6cc9430d570f26284a24cf7b210599032db7	2025-09-06 14:37:22.176829
31	objects-level-index	33f1fef7ec7fea08bb892222f4f0f5d79bab5eb8	2025-09-06 14:37:22.185674
32	backward-compatible-index-on-objects	2d51eeb437a96868b36fcdfb1ddefdf13bef1647	2025-09-06 14:37:22.192773
33	backward-compatible-index-on-prefixes	fe473390e1b8c407434c0e470655945b110507bf	2025-09-06 14:37:22.199761
34	optimize-search-function-v1	82b0e469a00e8ebce495e29bfa70a0797f7ebd2c	2025-09-06 14:37:22.203181
35	add-insert-trigger-prefixes	63bb9fd05deb3dc5e9fa66c83e82b152f0caf589	2025-09-06 14:37:22.21271
36	optimise-existing-functions	81cf92eb0c36612865a18016a38496c530443899	2025-09-06 14:37:22.220089
37	add-bucket-name-length-trigger	3944135b4e3e8b22d6d4cbb568fe3b0b51df15c1	2025-09-06 14:37:22.234445
\.


--
-- Data for Name: objects; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.objects (id, bucket_id, name, owner, created_at, updated_at, last_accessed_at, metadata, version, owner_id, user_metadata, level) FROM stdin;
\.


--
-- Data for Name: prefixes; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.prefixes (bucket_id, name, created_at, updated_at) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.s3_multipart_uploads (id, in_progress_size, upload_signature, bucket_id, key, version, owner_id, created_at, user_metadata) FROM stdin;
\.


--
-- Data for Name: s3_multipart_uploads_parts; Type: TABLE DATA; Schema: storage; Owner: -
--

COPY storage.s3_multipart_uploads_parts (id, upload_id, size, part_number, bucket_id, key, etag, owner_id, version, created_at) FROM stdin;
\.


--
-- Data for Name: hooks; Type: TABLE DATA; Schema: supabase_functions; Owner: -
--

COPY supabase_functions.hooks (id, hook_table_id, hook_name, created_at, request_id) FROM stdin;
\.


--
-- Data for Name: migrations; Type: TABLE DATA; Schema: supabase_functions; Owner: -
--

COPY supabase_functions.migrations (version, inserted_at) FROM stdin;
initial	2025-09-06 05:26:07.386483+00
20210809183423_update_grants	2025-09-06 05:26:07.386483+00
\.


--
-- Data for Name: schema_migrations; Type: TABLE DATA; Schema: supabase_migrations; Owner: -
--

COPY supabase_migrations.schema_migrations (version, statements, name) FROM stdin;
20250101000000	{"-- Bootstrap: utility function for updated_at triggers (idempotente)\n-- Created at: 2025-01-01 00:00:00\n\ncreate or replace function public.update_updated_at_column()\nreturns trigger as $$\nbegin\n  new.updated_at = now();\n  return new;\nend;\n$$ language plpgsql"}	bootstrap_updated_at_function
\.


--
-- Data for Name: secrets; Type: TABLE DATA; Schema: vault; Owner: -
--

COPY vault.secrets (id, name, description, secret, key_id, nonce, created_at, updated_at) FROM stdin;
\.


--
-- Name: refresh_tokens_id_seq; Type: SEQUENCE SET; Schema: auth; Owner: -
--

SELECT pg_catalog.setval('auth.refresh_tokens_id_seq', 1, false);


--
-- Name: subscription_id_seq; Type: SEQUENCE SET; Schema: realtime; Owner: -
--

SELECT pg_catalog.setval('realtime.subscription_id_seq', 1, false);


--
-- Name: hooks_id_seq; Type: SEQUENCE SET; Schema: supabase_functions; Owner: -
--

SELECT pg_catalog.setval('supabase_functions.hooks_id_seq', 1, false);


--
-- Name: extensions extensions_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: -
--

ALTER TABLE ONLY _realtime.extensions
    ADD CONSTRAINT extensions_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: -
--

ALTER TABLE ONLY _realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: _realtime; Owner: -
--

ALTER TABLE ONLY _realtime.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims amr_id_pk; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT amr_id_pk PRIMARY KEY (id);


--
-- Name: audit_log_entries audit_log_entries_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.audit_log_entries
    ADD CONSTRAINT audit_log_entries_pkey PRIMARY KEY (id);


--
-- Name: flow_state flow_state_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.flow_state
    ADD CONSTRAINT flow_state_pkey PRIMARY KEY (id);


--
-- Name: identities identities_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_pkey PRIMARY KEY (id);


--
-- Name: identities identities_provider_id_provider_unique; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_provider_id_provider_unique UNIQUE (provider_id, provider);


--
-- Name: instances instances_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.instances
    ADD CONSTRAINT instances_pkey PRIMARY KEY (id);


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_authentication_method_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_authentication_method_pkey UNIQUE (session_id, authentication_method);


--
-- Name: mfa_challenges mfa_challenges_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_pkey PRIMARY KEY (id);


--
-- Name: mfa_factors mfa_factors_last_challenged_at_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_last_challenged_at_key UNIQUE (last_challenged_at);


--
-- Name: mfa_factors mfa_factors_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_pkey PRIMARY KEY (id);


--
-- Name: one_time_tokens one_time_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_pkey PRIMARY KEY (id);


--
-- Name: refresh_tokens refresh_tokens_token_unique; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_token_unique UNIQUE (token);


--
-- Name: saml_providers saml_providers_entity_id_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_entity_id_key UNIQUE (entity_id);


--
-- Name: saml_providers saml_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_pkey PRIMARY KEY (id);


--
-- Name: saml_relay_states saml_relay_states_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_pkey PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: sessions sessions_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_pkey PRIMARY KEY (id);


--
-- Name: sso_domains sso_domains_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_pkey PRIMARY KEY (id);


--
-- Name: sso_providers sso_providers_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_providers
    ADD CONSTRAINT sso_providers_pkey PRIMARY KEY (id);


--
-- Name: users users_phone_key; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_phone_key UNIQUE (phone);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: account_balances account_balances_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_balances
    ADD CONSTRAINT account_balances_pkey PRIMARY KEY (id);


--
-- Name: account_balances account_balances_tenant_id_account_id_cost_center_id_balanc_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_balances
    ADD CONSTRAINT account_balances_tenant_id_account_id_cost_center_id_balanc_key UNIQUE (tenant_id, account_id, cost_center_id, balance_date);


--
-- Name: accounting_entries accounting_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_pkey PRIMARY KEY (id);


--
-- Name: accounting_entries accounting_entries_tenant_id_entry_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_tenant_id_entry_number_key UNIQUE (tenant_id, entry_number);


--
-- Name: accounting_entry_lines accounting_entry_lines_accounting_entry_id_line_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_accounting_entry_id_line_number_key UNIQUE (accounting_entry_id, line_number);


--
-- Name: accounting_entry_lines accounting_entry_lines_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_pkey PRIMARY KEY (id);


--
-- Name: accounting_rules accounting_rules_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_rules
    ADD CONSTRAINT accounting_rules_pkey PRIMARY KEY (id);


--
-- Name: accounts_payable accounts_payable_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_payable
    ADD CONSTRAINT accounts_payable_pkey PRIMARY KEY (id);


--
-- Name: accounts_receivable accounts_receivable_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_receivable
    ADD CONSTRAINT accounts_receivable_pkey PRIMARY KEY (id);


--
-- Name: appointments appointments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_pkey PRIMARY KEY (id);


--
-- Name: audit_logs audit_logs_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.audit_logs
    ADD CONSTRAINT audit_logs_pkey PRIMARY KEY (id);


--
-- Name: bancos_brasil bancos_brasil_codigo_bacen_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bancos_brasil
    ADD CONSTRAINT bancos_brasil_codigo_bacen_key UNIQUE (codigo_bacen);


--
-- Name: bancos_brasil bancos_brasil_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bancos_brasil
    ADD CONSTRAINT bancos_brasil_pkey PRIMARY KEY (id);


--
-- Name: bank_accounts bank_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_accounts
    ADD CONSTRAINT bank_accounts_pkey PRIMARY KEY (id);


--
-- Name: bank_reconciliation_suggestions bank_reconciliation_suggestions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_reconciliation_suggestions
    ADD CONSTRAINT bank_reconciliation_suggestions_pkey PRIMARY KEY (id);


--
-- Name: bank_statement_imports bank_statement_imports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_statement_imports
    ADD CONSTRAINT bank_statement_imports_pkey PRIMARY KEY (id);


--
-- Name: bank_statement_imports bank_statement_imports_tenant_id_file_hash_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_statement_imports
    ADD CONSTRAINT bank_statement_imports_tenant_id_file_hash_key UNIQUE (tenant_id, file_hash);


--
-- Name: bank_transactions bank_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_transactions
    ADD CONSTRAINT bank_transactions_pkey PRIMARY KEY (id);


--
-- Name: brazilian_banks brazilian_banks_bank_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brazilian_banks
    ADD CONSTRAINT brazilian_banks_bank_code_key UNIQUE (bank_code);


--
-- Name: brazilian_banks brazilian_banks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brazilian_banks
    ADD CONSTRAINT brazilian_banks_pkey PRIMARY KEY (id);


--
-- Name: brazilian_cities_iss brazilian_cities_iss_ibge_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brazilian_cities_iss
    ADD CONSTRAINT brazilian_cities_iss_ibge_code_key UNIQUE (ibge_code);


--
-- Name: brazilian_cities_iss brazilian_cities_iss_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.brazilian_cities_iss
    ADD CONSTRAINT brazilian_cities_iss_pkey PRIMARY KEY (id);


--
-- Name: cfop_codes cfop_codes_cfop_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cfop_codes
    ADD CONSTRAINT cfop_codes_cfop_code_key UNIQUE (cfop_code);


--
-- Name: cfop_codes cfop_codes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cfop_codes
    ADD CONSTRAINT cfop_codes_pkey PRIMARY KEY (id);


--
-- Name: chart_of_accounts chart_of_accounts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_pkey PRIMARY KEY (id);


--
-- Name: chart_of_accounts chart_of_accounts_tenant_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_tenant_id_code_key UNIQUE (tenant_id, code);


--
-- Name: clinic_fiscal_settings clinic_fiscal_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinic_fiscal_settings
    ADD CONSTRAINT clinic_fiscal_settings_pkey PRIMARY KEY (id);


--
-- Name: clinic_fiscal_settings clinic_fiscal_settings_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinic_fiscal_settings
    ADD CONSTRAINT clinic_fiscal_settings_tenant_id_key UNIQUE (tenant_id);


--
-- Name: cnae_clinicas cnae_clinicas_cnae_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cnae_clinicas
    ADD CONSTRAINT cnae_clinicas_cnae_code_key UNIQUE (cnae_code);


--
-- Name: cnae_clinicas cnae_clinicas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cnae_clinicas
    ADD CONSTRAINT cnae_clinicas_pkey PRIMARY KEY (id);


--
-- Name: cnae_codes_clinicas cnae_codes_clinicas_cnae_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cnae_codes_clinicas
    ADD CONSTRAINT cnae_codes_clinicas_cnae_code_key UNIQUE (cnae_code);


--
-- Name: cnae_codes_clinicas cnae_codes_clinicas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cnae_codes_clinicas
    ADD CONSTRAINT cnae_codes_clinicas_pkey PRIMARY KEY (id);


--
-- Name: compliance_validations compliance_validations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compliance_validations
    ADD CONSTRAINT compliance_validations_pkey PRIMARY KEY (id);


--
-- Name: contract_addenda contract_addenda_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_addenda
    ADD CONSTRAINT contract_addenda_pkey PRIMARY KEY (id);


--
-- Name: contract_signatures contract_signatures_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_signatures
    ADD CONSTRAINT contract_signatures_pkey PRIMARY KEY (id);


--
-- Name: contract_templates contract_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_templates
    ADD CONSTRAINT contract_templates_pkey PRIMARY KEY (id);


--
-- Name: contracts contracts_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_pkey PRIMARY KEY (id);


--
-- Name: contracts contracts_tenant_id_contract_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_tenant_id_contract_number_key UNIQUE (tenant_id, contract_number);


--
-- Name: cost_centers cost_centers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cost_centers
    ADD CONSTRAINT cost_centers_pkey PRIMARY KEY (id);


--
-- Name: cost_centers cost_centers_tenant_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cost_centers
    ADD CONSTRAINT cost_centers_tenant_id_code_key UNIQUE (tenant_id, code);


--
-- Name: customers customers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_pkey PRIMARY KEY (id);


--
-- Name: fichas_avaliacao fichas_avaliacao_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fichas_avaliacao
    ADD CONSTRAINT fichas_avaliacao_pkey PRIMARY KEY (id);


--
-- Name: financial_categories financial_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_categories
    ADD CONSTRAINT financial_categories_pkey PRIMARY KEY (id);


--
-- Name: fiscal_compliance_checks fiscal_compliance_checks_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_compliance_checks
    ADD CONSTRAINT fiscal_compliance_checks_pkey PRIMARY KEY (id);


--
-- Name: fiscal_compliance_checks fiscal_compliance_checks_tenant_id_cnpj_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_compliance_checks
    ADD CONSTRAINT fiscal_compliance_checks_tenant_id_cnpj_key UNIQUE (tenant_id, cnpj);


--
-- Name: fiscal_obligations fiscal_obligations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_obligations
    ADD CONSTRAINT fiscal_obligations_pkey PRIMARY KEY (id);


--
-- Name: fiscal_obligations fiscal_obligations_tenant_id_obligation_type_frequency_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_obligations
    ADD CONSTRAINT fiscal_obligations_tenant_id_obligation_type_frequency_key UNIQUE (tenant_id, obligation_type, frequency);


--
-- Name: imported_nfe imported_nfe_nfe_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_nfe_key_key UNIQUE (nfe_key);


--
-- Name: imported_nfe imported_nfe_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_pkey PRIMARY KEY (id);


--
-- Name: installments installments_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_pkey PRIMARY KEY (id);


--
-- Name: integration_configurations integration_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integration_configurations
    ADD CONSTRAINT integration_configurations_pkey PRIMARY KEY (id);


--
-- Name: integration_configurations integration_configurations_tenant_id_integration_type_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integration_configurations
    ADD CONSTRAINT integration_configurations_tenant_id_integration_type_key UNIQUE (tenant_id, integration_type);


--
-- Name: intelligent_cache intelligent_cache_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intelligent_cache
    ADD CONSTRAINT intelligent_cache_pkey PRIMARY KEY (id);


--
-- Name: intelligent_cache intelligent_cache_tenant_id_cache_key_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intelligent_cache
    ADD CONSTRAINT intelligent_cache_tenant_id_cache_key_key UNIQUE (tenant_id, cache_key);


--
-- Name: internal_notifications internal_notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.internal_notifications
    ADD CONSTRAINT internal_notifications_pkey PRIMARY KEY (id);


--
-- Name: inventory_items inventory_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT inventory_items_pkey PRIMARY KEY (id);


--
-- Name: inventory_items inventory_items_tenant_id_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT inventory_items_tenant_id_code_key UNIQUE (tenant_id, code);


--
-- Name: item_fiscal_categories item_fiscal_categories_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item_fiscal_categories
    ADD CONSTRAINT item_fiscal_categories_pkey PRIMARY KEY (id);


--
-- Name: item_fiscal_categories item_fiscal_categories_tenant_id_category_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item_fiscal_categories
    ADD CONSTRAINT item_fiscal_categories_tenant_id_category_code_key UNIQUE (tenant_id, category_code);


--
-- Name: journal_entries journal_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_pkey PRIMARY KEY (id);


--
-- Name: mei_federal_configuration mei_federal_configuration_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mei_federal_configuration
    ADD CONSTRAINT mei_federal_configuration_pkey PRIMARY KEY (id);


--
-- Name: mei_federal_configuration mei_federal_configuration_service_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.mei_federal_configuration
    ADD CONSTRAINT mei_federal_configuration_service_name_key UNIQUE (service_name);


--
-- Name: municipios_iss municipios_iss_codigo_ibge_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.municipios_iss
    ADD CONSTRAINT municipios_iss_codigo_ibge_key UNIQUE (codigo_ibge);


--
-- Name: municipios_iss municipios_iss_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.municipios_iss
    ADD CONSTRAINT municipios_iss_pkey PRIMARY KEY (id);


--
-- Name: ncm_codes_clinicas ncm_codes_clinicas_ncm_code_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ncm_codes_clinicas
    ADD CONSTRAINT ncm_codes_clinicas_ncm_code_key UNIQUE (ncm_code);


--
-- Name: ncm_codes_clinicas ncm_codes_clinicas_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.ncm_codes_clinicas
    ADD CONSTRAINT ncm_codes_clinicas_pkey PRIMARY KEY (id);


--
-- Name: nfe_imports nfe_imports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_imports
    ADD CONSTRAINT nfe_imports_pkey PRIMARY KEY (id);


--
-- Name: nfe_products nfe_products_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_products
    ADD CONSTRAINT nfe_products_pkey PRIMARY KEY (id);


--
-- Name: nfse_autorizador_configurations nfse_autorizador_configurations_autorizador_name_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_autorizador_configurations
    ADD CONSTRAINT nfse_autorizador_configurations_autorizador_name_key UNIQUE (autorizador_name);


--
-- Name: nfse_autorizador_configurations nfse_autorizador_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_autorizador_configurations
    ADD CONSTRAINT nfse_autorizador_configurations_pkey PRIMARY KEY (id);


--
-- Name: nfse_configurations nfse_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_configurations
    ADD CONSTRAINT nfse_configurations_pkey PRIMARY KEY (id);


--
-- Name: nfse_configurations nfse_configurations_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_configurations
    ADD CONSTRAINT nfse_configurations_tenant_id_key UNIQUE (tenant_id);


--
-- Name: nfse_emissions nfse_emissions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_pkey PRIMARY KEY (id);


--
-- Name: notification_templates notification_templates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_templates
    ADD CONSTRAINT notification_templates_pkey PRIMARY KEY (id);


--
-- Name: notification_templates notification_templates_tenant_id_template_name_template_typ_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_templates
    ADD CONSTRAINT notification_templates_tenant_id_template_name_template_typ_key UNIQUE (tenant_id, template_name, template_type);


--
-- Name: notifications notifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_pkey PRIMARY KEY (id);


--
-- Name: odontogram_entries odontogram_entries_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.odontogram_entries
    ADD CONSTRAINT odontogram_entries_pkey PRIMARY KEY (id);


--
-- Name: patients patients_cpf_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_cpf_key UNIQUE (cpf);


--
-- Name: patients patients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_pkey PRIMARY KEY (id);


--
-- Name: payment_gateway_configurations payment_gateway_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway_configurations
    ADD CONSTRAINT payment_gateway_configurations_pkey PRIMARY KEY (id);


--
-- Name: payment_transactions payment_transactions_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_pkey PRIMARY KEY (id);


--
-- Name: performance_metrics performance_metrics_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.performance_metrics
    ADD CONSTRAINT performance_metrics_pkey PRIMARY KEY (id);


--
-- Name: profiles profiles_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_pkey PRIMARY KEY (id);


--
-- Name: purchase_orders purchase_orders_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_pkey PRIMARY KEY (id);


--
-- Name: purchase_orders purchase_orders_tenant_id_order_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_tenant_id_order_number_key UNIQUE (tenant_id, order_number);


--
-- Name: quote_items quote_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_pkey PRIMARY KEY (id);


--
-- Name: quotes quotes_tenant_id_quote_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_tenant_id_quote_number_key UNIQUE (tenant_id, quote_number);


--
-- Name: result_centers result_centers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.result_centers
    ADD CONSTRAINT result_centers_pkey PRIMARY KEY (id);


--
-- Name: sefaz_configurations sefaz_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sefaz_configurations
    ADD CONSTRAINT sefaz_configurations_pkey PRIMARY KEY (id);


--
-- Name: sefaz_configurations sefaz_configurations_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sefaz_configurations
    ADD CONSTRAINT sefaz_configurations_tenant_id_key UNIQUE (tenant_id);


--
-- Name: service_classifications service_classifications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_classifications
    ADD CONSTRAINT service_classifications_pkey PRIMARY KEY (id);


--
-- Name: service_material_composition service_material_composition_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_material_composition
    ADD CONSTRAINT service_material_composition_pkey PRIMARY KEY (id);


--
-- Name: service_material_composition service_material_composition_tenant_id_service_id_inventory_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_material_composition
    ADD CONSTRAINT service_material_composition_tenant_id_service_id_inventory_key UNIQUE (tenant_id, service_id, inventory_item_id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: sped_ecd_exports sped_ecd_exports_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sped_ecd_exports
    ADD CONSTRAINT sped_ecd_exports_pkey PRIMARY KEY (id);


--
-- Name: sped_ecd_exports sped_ecd_exports_tenant_id_reference_year_reference_month_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sped_ecd_exports
    ADD CONSTRAINT sped_ecd_exports_tenant_id_reference_year_reference_month_key UNIQUE (tenant_id, reference_year, reference_month);


--
-- Name: suppliers suppliers_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_pkey PRIMARY KEY (id);


--
-- Name: tax_configurations tax_configurations_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_configurations
    ADD CONSTRAINT tax_configurations_pkey PRIMARY KEY (id);


--
-- Name: tax_configurations tax_configurations_tenant_id_cfop_code_tax_type_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_configurations
    ADD CONSTRAINT tax_configurations_tenant_id_cfop_code_tax_type_key UNIQUE (tenant_id, cfop_code, tax_type);


--
-- Name: tax_periods tax_periods_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_periods
    ADD CONSTRAINT tax_periods_pkey PRIMARY KEY (id);


--
-- Name: tax_periods tax_periods_tenant_id_period_year_period_month_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_periods
    ADD CONSTRAINT tax_periods_tenant_id_period_year_period_month_key UNIQUE (tenant_id, period_year, period_month);


--
-- Name: tenant_certificates tenant_certificates_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_certificates
    ADD CONSTRAINT tenant_certificates_pkey PRIMARY KEY (id);


--
-- Name: tenant_certificates tenant_certificates_tenant_id_certificate_serial_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_certificates
    ADD CONSTRAINT tenant_certificates_tenant_id_certificate_serial_key UNIQUE (tenant_id, certificate_serial);


--
-- Name: tenant_settings tenant_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_settings
    ADD CONSTRAINT tenant_settings_pkey PRIMARY KEY (id);


--
-- Name: tenant_settings tenant_settings_tenant_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_settings
    ADD CONSTRAINT tenant_settings_tenant_id_key UNIQUE (tenant_id);


--
-- Name: tenants tenants_cnpj_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_cnpj_key UNIQUE (cnpj);


--
-- Name: tenants tenants_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenants
    ADD CONSTRAINT tenants_pkey PRIMARY KEY (id);


--
-- Name: treatment_plan_items treatment_plan_items_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plan_items
    ADD CONSTRAINT treatment_plan_items_pkey PRIMARY KEY (id);


--
-- Name: treatment_plans treatment_plans_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_pkey PRIMARY KEY (id);


--
-- Name: treatment_plans treatment_plans_tenant_id_plan_number_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_tenant_id_plan_number_key UNIQUE (tenant_id, plan_number);


--
-- Name: payment_gateway_configurations uq_payment_gateway_tenant_provider; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway_configurations
    ADD CONSTRAINT uq_payment_gateway_tenant_provider UNIQUE (tenant_id, provider);


--
-- Name: payment_transactions uq_payment_transactions_asaas_payment; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT uq_payment_transactions_asaas_payment UNIQUE (asaas_payment_id);


--
-- Name: services uq_services_tenant_tuss; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT uq_services_tenant_tuss UNIQUE (tenant_id, tuss_code);


--
-- Name: users users_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_pkey PRIMARY KEY (id);


--
-- Name: wizard_atendimentos wizard_atendimentos_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_atendimentos
    ADD CONSTRAINT wizard_atendimentos_pkey PRIMARY KEY (id);


--
-- Name: wizard_atendimentos wizard_atendimentos_wizard_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_atendimentos
    ADD CONSTRAINT wizard_atendimentos_wizard_id_key UNIQUE (wizard_id);


--
-- Name: wizard_avaliacoes wizard_avaliacoes_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_avaliacoes
    ADD CONSTRAINT wizard_avaliacoes_pkey PRIMARY KEY (id);


--
-- Name: wizard_avaliacoes wizard_avaliacoes_wizard_id_key; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_avaliacoes
    ADD CONSTRAINT wizard_avaliacoes_wizard_id_key UNIQUE (wizard_id);


--
-- Name: messages messages_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages
    ADD CONSTRAINT messages_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_05 messages_2025_09_05_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_05
    ADD CONSTRAINT messages_2025_09_05_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_06 messages_2025_09_06_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_06
    ADD CONSTRAINT messages_2025_09_06_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_07 messages_2025_09_07_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_07
    ADD CONSTRAINT messages_2025_09_07_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_08 messages_2025_09_08_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_08
    ADD CONSTRAINT messages_2025_09_08_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_09 messages_2025_09_09_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_09
    ADD CONSTRAINT messages_2025_09_09_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: messages_2025_09_10 messages_2025_09_10_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.messages_2025_09_10
    ADD CONSTRAINT messages_2025_09_10_pkey PRIMARY KEY (id, inserted_at);


--
-- Name: subscription pk_subscription; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.subscription
    ADD CONSTRAINT pk_subscription PRIMARY KEY (id);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: realtime; Owner: -
--

ALTER TABLE ONLY realtime.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: buckets buckets_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.buckets
    ADD CONSTRAINT buckets_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_name_key; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_name_key UNIQUE (name);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (id);


--
-- Name: objects objects_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT objects_pkey PRIMARY KEY (id);


--
-- Name: prefixes prefixes_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.prefixes
    ADD CONSTRAINT prefixes_pkey PRIMARY KEY (bucket_id, level, name);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_pkey PRIMARY KEY (id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_pkey; Type: CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_pkey PRIMARY KEY (id);


--
-- Name: hooks hooks_pkey; Type: CONSTRAINT; Schema: supabase_functions; Owner: -
--

ALTER TABLE ONLY supabase_functions.hooks
    ADD CONSTRAINT hooks_pkey PRIMARY KEY (id);


--
-- Name: migrations migrations_pkey; Type: CONSTRAINT; Schema: supabase_functions; Owner: -
--

ALTER TABLE ONLY supabase_functions.migrations
    ADD CONSTRAINT migrations_pkey PRIMARY KEY (version);


--
-- Name: schema_migrations schema_migrations_pkey; Type: CONSTRAINT; Schema: supabase_migrations; Owner: -
--

ALTER TABLE ONLY supabase_migrations.schema_migrations
    ADD CONSTRAINT schema_migrations_pkey PRIMARY KEY (version);


--
-- Name: extensions_tenant_external_id_index; Type: INDEX; Schema: _realtime; Owner: -
--

CREATE INDEX extensions_tenant_external_id_index ON _realtime.extensions USING btree (tenant_external_id);


--
-- Name: extensions_tenant_external_id_type_index; Type: INDEX; Schema: _realtime; Owner: -
--

CREATE UNIQUE INDEX extensions_tenant_external_id_type_index ON _realtime.extensions USING btree (tenant_external_id, type);


--
-- Name: tenants_external_id_index; Type: INDEX; Schema: _realtime; Owner: -
--

CREATE UNIQUE INDEX tenants_external_id_index ON _realtime.tenants USING btree (external_id);


--
-- Name: audit_logs_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX audit_logs_instance_id_idx ON auth.audit_log_entries USING btree (instance_id);


--
-- Name: confirmation_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX confirmation_token_idx ON auth.users USING btree (confirmation_token) WHERE ((confirmation_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: email_change_token_current_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX email_change_token_current_idx ON auth.users USING btree (email_change_token_current) WHERE ((email_change_token_current)::text !~ '^[0-9 ]*$'::text);


--
-- Name: email_change_token_new_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX email_change_token_new_idx ON auth.users USING btree (email_change_token_new) WHERE ((email_change_token_new)::text !~ '^[0-9 ]*$'::text);


--
-- Name: factor_id_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX factor_id_created_at_idx ON auth.mfa_factors USING btree (user_id, created_at);


--
-- Name: flow_state_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX flow_state_created_at_idx ON auth.flow_state USING btree (created_at DESC);


--
-- Name: identities_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX identities_email_idx ON auth.identities USING btree (email text_pattern_ops);


--
-- Name: INDEX identities_email_idx; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON INDEX auth.identities_email_idx IS 'Auth: Ensures indexed queries on the email column';


--
-- Name: identities_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX identities_user_id_idx ON auth.identities USING btree (user_id);


--
-- Name: idx_auth_code; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX idx_auth_code ON auth.flow_state USING btree (auth_code);


--
-- Name: idx_user_id_auth_method; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX idx_user_id_auth_method ON auth.flow_state USING btree (user_id, authentication_method);


--
-- Name: mfa_challenge_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX mfa_challenge_created_at_idx ON auth.mfa_challenges USING btree (created_at DESC);


--
-- Name: mfa_factors_user_friendly_name_unique; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX mfa_factors_user_friendly_name_unique ON auth.mfa_factors USING btree (friendly_name, user_id) WHERE (TRIM(BOTH FROM friendly_name) <> ''::text);


--
-- Name: mfa_factors_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX mfa_factors_user_id_idx ON auth.mfa_factors USING btree (user_id);


--
-- Name: one_time_tokens_relates_to_hash_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX one_time_tokens_relates_to_hash_idx ON auth.one_time_tokens USING hash (relates_to);


--
-- Name: one_time_tokens_token_hash_hash_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX one_time_tokens_token_hash_hash_idx ON auth.one_time_tokens USING hash (token_hash);


--
-- Name: one_time_tokens_user_id_token_type_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX one_time_tokens_user_id_token_type_key ON auth.one_time_tokens USING btree (user_id, token_type);


--
-- Name: reauthentication_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX reauthentication_token_idx ON auth.users USING btree (reauthentication_token) WHERE ((reauthentication_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: recovery_token_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX recovery_token_idx ON auth.users USING btree (recovery_token) WHERE ((recovery_token)::text !~ '^[0-9 ]*$'::text);


--
-- Name: refresh_tokens_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_instance_id_idx ON auth.refresh_tokens USING btree (instance_id);


--
-- Name: refresh_tokens_instance_id_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_instance_id_user_id_idx ON auth.refresh_tokens USING btree (instance_id, user_id);


--
-- Name: refresh_tokens_parent_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_parent_idx ON auth.refresh_tokens USING btree (parent);


--
-- Name: refresh_tokens_session_id_revoked_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_session_id_revoked_idx ON auth.refresh_tokens USING btree (session_id, revoked);


--
-- Name: refresh_tokens_updated_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX refresh_tokens_updated_at_idx ON auth.refresh_tokens USING btree (updated_at DESC);


--
-- Name: saml_providers_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_providers_sso_provider_id_idx ON auth.saml_providers USING btree (sso_provider_id);


--
-- Name: saml_relay_states_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_created_at_idx ON auth.saml_relay_states USING btree (created_at DESC);


--
-- Name: saml_relay_states_for_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_for_email_idx ON auth.saml_relay_states USING btree (for_email);


--
-- Name: saml_relay_states_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX saml_relay_states_sso_provider_id_idx ON auth.saml_relay_states USING btree (sso_provider_id);


--
-- Name: sessions_not_after_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sessions_not_after_idx ON auth.sessions USING btree (not_after DESC);


--
-- Name: sessions_user_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sessions_user_id_idx ON auth.sessions USING btree (user_id);


--
-- Name: sso_domains_domain_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX sso_domains_domain_idx ON auth.sso_domains USING btree (lower(domain));


--
-- Name: sso_domains_sso_provider_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX sso_domains_sso_provider_id_idx ON auth.sso_domains USING btree (sso_provider_id);


--
-- Name: sso_providers_resource_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX sso_providers_resource_id_idx ON auth.sso_providers USING btree (lower(resource_id));


--
-- Name: unique_phone_factor_per_user; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX unique_phone_factor_per_user ON auth.mfa_factors USING btree (user_id, phone);


--
-- Name: user_id_created_at_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX user_id_created_at_idx ON auth.sessions USING btree (user_id, created_at);


--
-- Name: users_email_partial_key; Type: INDEX; Schema: auth; Owner: -
--

CREATE UNIQUE INDEX users_email_partial_key ON auth.users USING btree (email) WHERE (is_sso_user = false);


--
-- Name: INDEX users_email_partial_key; Type: COMMENT; Schema: auth; Owner: -
--

COMMENT ON INDEX auth.users_email_partial_key IS 'Auth: A partial unique index that applies only when is_sso_user is false';


--
-- Name: users_instance_id_email_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_instance_id_email_idx ON auth.users USING btree (instance_id, lower((email)::text));


--
-- Name: users_instance_id_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_instance_id_idx ON auth.users USING btree (instance_id);


--
-- Name: users_is_anonymous_idx; Type: INDEX; Schema: auth; Owner: -
--

CREATE INDEX users_is_anonymous_idx ON auth.users USING btree (is_anonymous);


--
-- Name: idx_account_balances_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_account_balances_date ON public.account_balances USING btree (balance_date DESC);


--
-- Name: idx_accounting_entries_source; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounting_entries_source ON public.accounting_entries USING btree (source_reference_type, source_reference_id);


--
-- Name: idx_accounting_entries_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounting_entries_tenant_id ON public.accounting_entries USING btree (tenant_id);


--
-- Name: idx_accounting_rules_active; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounting_rules_active ON public.accounting_rules USING btree (tenant_id, active);


--
-- Name: idx_accounting_rules_event; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounting_rules_event ON public.accounting_rules USING btree (trigger_event);


--
-- Name: idx_accounts_payable_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounts_payable_tenant_id ON public.accounts_payable USING btree (tenant_id);


--
-- Name: idx_accounts_receivable_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_accounts_receivable_tenant_id ON public.accounts_receivable USING btree (tenant_id);


--
-- Name: idx_appointments_dentist_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointments_dentist_id ON public.appointments USING btree (dentist_id);


--
-- Name: idx_appointments_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointments_patient_id ON public.appointments USING btree (patient_id);


--
-- Name: idx_appointments_start_time; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointments_start_time ON public.appointments USING btree (start_time);


--
-- Name: idx_appointments_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_appointments_tenant_id ON public.appointments USING btree (tenant_id);


--
-- Name: idx_audit_logs_created_at; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_created_at ON public.audit_logs USING btree (created_at);


--
-- Name: idx_audit_logs_table; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_table ON public.audit_logs USING btree (table_name);


--
-- Name: idx_audit_logs_table_name; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_table_name ON public.audit_logs USING btree (table_name);


--
-- Name: idx_audit_logs_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_tenant ON public.audit_logs USING btree (tenant_id);


--
-- Name: idx_audit_logs_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_audit_logs_tenant_id ON public.audit_logs USING btree (tenant_id);


--
-- Name: idx_bank_transactions_account_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_bank_transactions_account_date ON public.bank_transactions USING btree (bank_account_id, transaction_date DESC);


--
-- Name: idx_bank_transactions_amount; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_bank_transactions_amount ON public.bank_transactions USING btree (amount);


--
-- Name: idx_bank_transactions_reconciled; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_bank_transactions_reconciled ON public.bank_transactions USING btree (tenant_id, reconciled);


--
-- Name: idx_compliance_validations_period; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_compliance_validations_period ON public.compliance_validations USING btree (tenant_id, validation_period DESC);


--
-- Name: idx_contract_addenda_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_contract_addenda_tenant ON public.contract_addenda USING btree (tenant_id);


--
-- Name: idx_contract_signatures_contract; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_contract_signatures_contract ON public.contract_signatures USING btree (contract_id);


--
-- Name: idx_contract_signatures_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_contract_signatures_tenant ON public.contract_signatures USING btree (tenant_id);


--
-- Name: idx_contract_templates_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_contract_templates_tenant ON public.contract_templates USING btree (tenant_id);


--
-- Name: idx_contracts_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_contracts_tenant ON public.contracts USING btree (tenant_id);


--
-- Name: idx_entry_lines_account; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entry_lines_account ON public.accounting_entry_lines USING btree (account_id);


--
-- Name: idx_entry_lines_cost_center; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_entry_lines_cost_center ON public.accounting_entry_lines USING btree (cost_center_id);


--
-- Name: idx_fichas_avaliacao_dentist_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fichas_avaliacao_dentist_id ON public.fichas_avaliacao USING btree (dentist_id);


--
-- Name: idx_fichas_avaliacao_evaluation_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fichas_avaliacao_evaluation_date ON public.fichas_avaliacao USING btree (evaluation_date);


--
-- Name: idx_fichas_avaliacao_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fichas_avaliacao_patient_id ON public.fichas_avaliacao USING btree (patient_id);


--
-- Name: idx_fichas_avaliacao_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fichas_avaliacao_tenant_id ON public.fichas_avaliacao USING btree (tenant_id);


--
-- Name: idx_fiscal_compliance_cnpj; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fiscal_compliance_cnpj ON public.fiscal_compliance_checks USING btree (cnpj);


--
-- Name: idx_fiscal_compliance_validity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fiscal_compliance_validity ON public.fiscal_compliance_checks USING btree (valid_until);


--
-- Name: idx_fiscal_obligations_due; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_fiscal_obligations_due ON public.fiscal_obligations USING btree (tenant_id, next_due_date);


--
-- Name: idx_imported_nfe_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_imported_nfe_date ON public.imported_nfe USING btree (emission_date DESC);


--
-- Name: idx_imported_nfe_key; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_imported_nfe_key ON public.imported_nfe USING btree (nfe_key);


--
-- Name: idx_imported_nfe_supplier; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_imported_nfe_supplier ON public.imported_nfe USING btree (supplier_cnpj);


--
-- Name: idx_installments_due_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_installments_due_date ON public.installments USING btree (due_date);


--
-- Name: idx_installments_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_installments_status ON public.installments USING btree (status);


--
-- Name: idx_installments_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_installments_tenant_id ON public.installments USING btree (tenant_id);


--
-- Name: idx_integrations_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_integrations_type ON public.integration_configurations USING btree (tenant_id, integration_type, active);


--
-- Name: idx_journal_entries_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_journal_entries_tenant_id ON public.journal_entries USING btree (tenant_id);


--
-- Name: idx_nfe_imports_tenant_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_imports_tenant_date ON public.nfe_imports USING btree (tenant_id, consultation_date DESC);


--
-- Name: idx_nfe_products_ncm; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_products_ncm ON public.nfe_products USING btree (ncm_code);


--
-- Name: idx_nfe_products_nfe; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfe_products_nfe ON public.nfe_products USING btree (nfe_id);


--
-- Name: idx_nfse_emissions_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfse_emissions_date ON public.nfse_emissions USING btree (data_emissao DESC);


--
-- Name: idx_nfse_emissions_engine; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfse_emissions_engine ON public.nfse_emissions USING btree (emission_engine);


--
-- Name: idx_nfse_emissions_tenant_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_nfse_emissions_tenant_status ON public.nfse_emissions USING btree (tenant_id, status);


--
-- Name: idx_notifications_recipient; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_recipient ON public.notifications USING btree (tenant_id, recipient_type, recipient_id);


--
-- Name: idx_notifications_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_status ON public.notifications USING btree (status, scheduled_for);


--
-- Name: idx_notifications_type; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_type ON public.notifications USING btree (notification_type, created_at DESC);


--
-- Name: idx_notifications_user_priority_unread; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_notifications_user_priority_unread ON public.internal_notifications USING btree (user_id, priority, created_at DESC) WHERE (read_at IS NULL);


--
-- Name: idx_odontogram_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_odontogram_patient_id ON public.odontogram_entries USING btree (patient_id);


--
-- Name: idx_odontogram_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_odontogram_tenant_id ON public.odontogram_entries USING btree (tenant_id);


--
-- Name: idx_patients_cpf; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patients_cpf ON public.patients USING btree (cpf);


--
-- Name: idx_patients_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_patients_tenant_id ON public.patients USING btree (tenant_id);


--
-- Name: idx_payment_transactions_created_desc; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_created_desc ON public.payment_transactions USING btree (created_at DESC);


--
-- Name: idx_payment_transactions_method_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_method_status ON public.payment_transactions USING btree (payment_method, status);


--
-- Name: idx_payment_transactions_tenant_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_payment_transactions_tenant_status ON public.payment_transactions USING btree (tenant_id, status) WHERE (status = ANY (ARRAY['PENDING'::text, 'CONFIRMED'::text]));


--
-- Name: idx_quotes_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quotes_patient_id ON public.quotes USING btree (patient_id);


--
-- Name: idx_quotes_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quotes_status ON public.quotes USING btree (status);


--
-- Name: idx_quotes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quotes_tenant_id ON public.quotes USING btree (tenant_id);


--
-- Name: idx_quotes_validity_date; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_quotes_validity_date ON public.quotes USING btree (validity_date);


--
-- Name: idx_reconciliation_suggestions_score; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reconciliation_suggestions_score ON public.bank_reconciliation_suggestions USING btree (confidence_score DESC);


--
-- Name: idx_reconciliation_suggestions_transaction; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_reconciliation_suggestions_transaction ON public.bank_reconciliation_suggestions USING btree (bank_transaction_id);


--
-- Name: idx_result_centers_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_result_centers_tenant ON public.result_centers USING btree (tenant_id);


--
-- Name: idx_service_classifications_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_service_classifications_tenant ON public.service_classifications USING btree (tenant_id);


--
-- Name: idx_services_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_services_category ON public.services USING btree (category);


--
-- Name: idx_services_specialty; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_services_specialty ON public.services USING btree (specialty_category);


--
-- Name: idx_services_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_services_tenant_id ON public.services USING btree (tenant_id);


--
-- Name: idx_services_tuss_code; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_services_tuss_code ON public.services USING btree (tuss_code);


--
-- Name: idx_sped_exports_period; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sped_exports_period ON public.sped_ecd_exports USING btree (tenant_id, reference_year, reference_month);


--
-- Name: idx_sped_exports_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_sped_exports_status ON public.sped_ecd_exports USING btree (status, generated_at DESC);


--
-- Name: idx_tax_periods_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tax_periods_status ON public.tax_periods USING btree (tenant_id, status, period_year DESC);


--
-- Name: idx_templates_category; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_templates_category ON public.notification_templates USING btree (tenant_id, category, template_type);


--
-- Name: idx_tenant_certificates_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tenant_certificates_tenant ON public.tenant_certificates USING btree (tenant_id, active);


--
-- Name: idx_tenant_certificates_validity; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_tenant_certificates_validity ON public.tenant_certificates USING btree (valid_until);


--
-- Name: idx_treatment_plans_assigned_secretary; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_assigned_secretary ON public.treatment_plans USING btree (assigned_secretary_id, quote_status) WHERE (assigned_secretary_id IS NOT NULL);


--
-- Name: idx_treatment_plans_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_patient_id ON public.treatment_plans USING btree (patient_id);


--
-- Name: idx_treatment_plans_quote_dates; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_quote_dates ON public.treatment_plans USING btree (quote_sent_at, quote_responded_at) WHERE (quote_sent_at IS NOT NULL);


--
-- Name: idx_treatment_plans_quote_status_position; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_quote_status_position ON public.treatment_plans USING btree (tenant_id, quote_status, kanban_position) WHERE (quote_status IS NOT NULL);


--
-- Name: idx_treatment_plans_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_status ON public.treatment_plans USING btree (status);


--
-- Name: idx_treatment_plans_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_treatment_plans_tenant_id ON public.treatment_plans USING btree (tenant_id);


--
-- Name: idx_wizard_atendimentos_dentist_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_atendimentos_dentist_id ON public.wizard_atendimentos USING btree (dentist_id);


--
-- Name: idx_wizard_atendimentos_patient_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_atendimentos_patient_id ON public.wizard_atendimentos USING btree (patient_id);


--
-- Name: idx_wizard_atendimentos_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_atendimentos_status ON public.wizard_atendimentos USING btree (status);


--
-- Name: idx_wizard_atendimentos_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_atendimentos_tenant_id ON public.wizard_atendimentos USING btree (tenant_id);


--
-- Name: idx_wizard_avaliacoes_status; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_avaliacoes_status ON public.wizard_avaliacoes USING btree (status);


--
-- Name: idx_wizard_avaliacoes_tenant_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_avaliacoes_tenant_id ON public.wizard_avaliacoes USING btree (tenant_id);


--
-- Name: idx_wizard_avaliacoes_wizard_id; Type: INDEX; Schema: public; Owner: -
--

CREATE INDEX idx_wizard_avaliacoes_wizard_id ON public.wizard_avaliacoes USING btree (wizard_id);


--
-- Name: uq_contract_addenda_seq; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_contract_addenda_seq ON public.contract_addenda USING btree (tenant_id, contract_id, addendum_number);


--
-- Name: uq_contracts_number_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_contracts_number_tenant ON public.contracts USING btree (tenant_id, contract_number);


--
-- Name: uq_financial_categories_tenant_name; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_financial_categories_tenant_name ON public.financial_categories USING btree (tenant_id, name);


--
-- Name: uq_result_centers_code_tenant; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_result_centers_code_tenant ON public.result_centers USING btree (tenant_id, code);


--
-- Name: uq_service_classification; Type: INDEX; Schema: public; Owner: -
--

CREATE UNIQUE INDEX uq_service_classification ON public.service_classifications USING btree (tenant_id, service_id);


--
-- Name: ix_realtime_subscription_entity; Type: INDEX; Schema: realtime; Owner: -
--

CREATE INDEX ix_realtime_subscription_entity ON realtime.subscription USING btree (entity);


--
-- Name: subscription_subscription_id_entity_filters_key; Type: INDEX; Schema: realtime; Owner: -
--

CREATE UNIQUE INDEX subscription_subscription_id_entity_filters_key ON realtime.subscription USING btree (subscription_id, entity, filters);


--
-- Name: bname; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX bname ON storage.buckets USING btree (name);


--
-- Name: bucketid_objname; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX bucketid_objname ON storage.objects USING btree (bucket_id, name);


--
-- Name: idx_multipart_uploads_list; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_multipart_uploads_list ON storage.s3_multipart_uploads USING btree (bucket_id, key, created_at);


--
-- Name: idx_name_bucket_level_unique; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX idx_name_bucket_level_unique ON storage.objects USING btree (name COLLATE "C", bucket_id, level);


--
-- Name: idx_objects_bucket_id_name; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_objects_bucket_id_name ON storage.objects USING btree (bucket_id, name COLLATE "C");


--
-- Name: idx_objects_lower_name; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_objects_lower_name ON storage.objects USING btree ((path_tokens[level]), lower(name) text_pattern_ops, bucket_id, level);


--
-- Name: idx_prefixes_lower_name; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX idx_prefixes_lower_name ON storage.prefixes USING btree (bucket_id, level, ((string_to_array(name, '/'::text))[level]), lower(name) text_pattern_ops);


--
-- Name: name_prefix_search; Type: INDEX; Schema: storage; Owner: -
--

CREATE INDEX name_prefix_search ON storage.objects USING btree (name text_pattern_ops);


--
-- Name: objects_bucket_id_level_idx; Type: INDEX; Schema: storage; Owner: -
--

CREATE UNIQUE INDEX objects_bucket_id_level_idx ON storage.objects USING btree (bucket_id, level, name COLLATE "C");


--
-- Name: supabase_functions_hooks_h_table_id_h_name_idx; Type: INDEX; Schema: supabase_functions; Owner: -
--

CREATE INDEX supabase_functions_hooks_h_table_id_h_name_idx ON supabase_functions.hooks USING btree (hook_table_id, hook_name);


--
-- Name: supabase_functions_hooks_request_id_idx; Type: INDEX; Schema: supabase_functions; Owner: -
--

CREATE INDEX supabase_functions_hooks_request_id_idx ON supabase_functions.hooks USING btree (request_id);


--
-- Name: messages_2025_09_05_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_05_pkey;


--
-- Name: messages_2025_09_06_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_06_pkey;


--
-- Name: messages_2025_09_07_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_07_pkey;


--
-- Name: messages_2025_09_08_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_08_pkey;


--
-- Name: messages_2025_09_09_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_09_pkey;


--
-- Name: messages_2025_09_10_pkey; Type: INDEX ATTACH; Schema: realtime; Owner: -
--

ALTER INDEX realtime.messages_pkey ATTACH PARTITION realtime.messages_2025_09_10_pkey;


--
-- Name: accounts_payable audit_accounts_payable_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_accounts_payable_trigger AFTER INSERT OR DELETE OR UPDATE ON public.accounts_payable FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: accounts_receivable audit_accounts_receivable_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_accounts_receivable_trigger AFTER INSERT OR DELETE OR UPDATE ON public.accounts_receivable FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: appointments audit_appointments_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_appointments_trigger AFTER INSERT OR DELETE OR UPDATE ON public.appointments FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: patients audit_patients_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_patients_trigger AFTER INSERT OR DELETE OR UPDATE ON public.patients FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: quotes audit_quotes_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_quotes_trigger AFTER INSERT OR DELETE OR UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: treatment_plans audit_treatment_plans_trigger; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER audit_treatment_plans_trigger AFTER INSERT OR DELETE OR UPDATE ON public.treatment_plans FOR EACH ROW EXECUTE FUNCTION public.log_audit_trigger();


--
-- Name: contract_templates set_updated_at_contract_templates; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER set_updated_at_contract_templates BEFORE UPDATE ON public.contract_templates FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: contracts set_updated_at_contracts; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER set_updated_at_contracts BEFORE UPDATE ON public.contracts FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: result_centers set_updated_at_result_centers; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER set_updated_at_result_centers BEFORE UPDATE ON public.result_centers FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();


--
-- Name: treatment_plans trigger_notify_quote_status_change; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER trigger_notify_quote_status_change AFTER UPDATE ON public.treatment_plans FOR EACH ROW EXECUTE FUNCTION public.notify_quote_status_change();


--
-- Name: fichas_avaliacao update_fichas_avaliacao_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_fichas_avaliacao_updated_at BEFORE UPDATE ON public.fichas_avaliacao FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: installments update_installments_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_installments_updated_at BEFORE UPDATE ON public.installments FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: quotes update_quotes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_quotes_updated_at BEFORE UPDATE ON public.quotes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: services update_services_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_services_updated_at BEFORE UPDATE ON public.services FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: tenant_settings update_tenant_settings_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_tenant_settings_updated_at BEFORE UPDATE ON public.tenant_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: treatment_plans update_treatment_plans_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_treatment_plans_updated_at BEFORE UPDATE ON public.treatment_plans FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: users update_users_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON public.users FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: wizard_atendimentos update_wizard_atendimentos_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_wizard_atendimentos_updated_at BEFORE UPDATE ON public.wizard_atendimentos FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: wizard_avaliacoes update_wizard_avaliacoes_updated_at; Type: TRIGGER; Schema: public; Owner: -
--

CREATE TRIGGER update_wizard_avaliacoes_updated_at BEFORE UPDATE ON public.wizard_avaliacoes FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();


--
-- Name: subscription tr_check_filters; Type: TRIGGER; Schema: realtime; Owner: -
--

CREATE TRIGGER tr_check_filters BEFORE INSERT OR UPDATE ON realtime.subscription FOR EACH ROW EXECUTE FUNCTION realtime.subscription_check_filters();


--
-- Name: buckets enforce_bucket_name_length_trigger; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER enforce_bucket_name_length_trigger BEFORE INSERT OR UPDATE OF name ON storage.buckets FOR EACH ROW EXECUTE FUNCTION storage.enforce_bucket_name_length();


--
-- Name: objects objects_delete_delete_prefix; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER objects_delete_delete_prefix AFTER DELETE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.delete_prefix_hierarchy_trigger();


--
-- Name: objects objects_insert_create_prefix; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER objects_insert_create_prefix BEFORE INSERT ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.objects_insert_prefix_trigger();


--
-- Name: objects objects_update_create_prefix; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER objects_update_create_prefix BEFORE UPDATE ON storage.objects FOR EACH ROW WHEN (((new.name <> old.name) OR (new.bucket_id <> old.bucket_id))) EXECUTE FUNCTION storage.objects_update_prefix_trigger();


--
-- Name: prefixes prefixes_create_hierarchy; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER prefixes_create_hierarchy BEFORE INSERT ON storage.prefixes FOR EACH ROW WHEN ((pg_trigger_depth() < 1)) EXECUTE FUNCTION storage.prefixes_insert_trigger();


--
-- Name: prefixes prefixes_delete_hierarchy; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER prefixes_delete_hierarchy AFTER DELETE ON storage.prefixes FOR EACH ROW EXECUTE FUNCTION storage.delete_prefix_hierarchy_trigger();


--
-- Name: objects update_objects_updated_at; Type: TRIGGER; Schema: storage; Owner: -
--

CREATE TRIGGER update_objects_updated_at BEFORE UPDATE ON storage.objects FOR EACH ROW EXECUTE FUNCTION storage.update_updated_at_column();


--
-- Name: extensions extensions_tenant_external_id_fkey; Type: FK CONSTRAINT; Schema: _realtime; Owner: -
--

ALTER TABLE ONLY _realtime.extensions
    ADD CONSTRAINT extensions_tenant_external_id_fkey FOREIGN KEY (tenant_external_id) REFERENCES _realtime.tenants(external_id) ON DELETE CASCADE;


--
-- Name: identities identities_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.identities
    ADD CONSTRAINT identities_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: mfa_amr_claims mfa_amr_claims_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_amr_claims
    ADD CONSTRAINT mfa_amr_claims_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: mfa_challenges mfa_challenges_auth_factor_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_challenges
    ADD CONSTRAINT mfa_challenges_auth_factor_id_fkey FOREIGN KEY (factor_id) REFERENCES auth.mfa_factors(id) ON DELETE CASCADE;


--
-- Name: mfa_factors mfa_factors_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.mfa_factors
    ADD CONSTRAINT mfa_factors_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: one_time_tokens one_time_tokens_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.one_time_tokens
    ADD CONSTRAINT one_time_tokens_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: refresh_tokens refresh_tokens_session_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.refresh_tokens
    ADD CONSTRAINT refresh_tokens_session_id_fkey FOREIGN KEY (session_id) REFERENCES auth.sessions(id) ON DELETE CASCADE;


--
-- Name: saml_providers saml_providers_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_providers
    ADD CONSTRAINT saml_providers_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_flow_state_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_flow_state_id_fkey FOREIGN KEY (flow_state_id) REFERENCES auth.flow_state(id) ON DELETE CASCADE;


--
-- Name: saml_relay_states saml_relay_states_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.saml_relay_states
    ADD CONSTRAINT saml_relay_states_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: sessions sessions_user_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sessions
    ADD CONSTRAINT sessions_user_id_fkey FOREIGN KEY (user_id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: sso_domains sso_domains_sso_provider_id_fkey; Type: FK CONSTRAINT; Schema: auth; Owner: -
--

ALTER TABLE ONLY auth.sso_domains
    ADD CONSTRAINT sso_domains_sso_provider_id_fkey FOREIGN KEY (sso_provider_id) REFERENCES auth.sso_providers(id) ON DELETE CASCADE;


--
-- Name: account_balances account_balances_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_balances
    ADD CONSTRAINT account_balances_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: account_balances account_balances_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_balances
    ADD CONSTRAINT account_balances_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: account_balances account_balances_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.account_balances
    ADD CONSTRAINT account_balances_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: accounting_entries accounting_entries_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id);


--
-- Name: accounting_entries accounting_entries_generated_by_rule_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_generated_by_rule_id_fkey FOREIGN KEY (generated_by_rule_id) REFERENCES public.accounting_rules(id);


--
-- Name: accounting_entries accounting_entries_posted_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_posted_by_fkey FOREIGN KEY (posted_by) REFERENCES public.profiles(id);


--
-- Name: accounting_entries accounting_entries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entries
    ADD CONSTRAINT accounting_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: accounting_entry_lines accounting_entry_lines_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_account_id_fkey FOREIGN KEY (account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: accounting_entry_lines accounting_entry_lines_accounting_entry_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_accounting_entry_id_fkey FOREIGN KEY (accounting_entry_id) REFERENCES public.accounting_entries(id);


--
-- Name: accounting_entry_lines accounting_entry_lines_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: accounting_entry_lines accounting_entry_lines_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_entry_lines
    ADD CONSTRAINT accounting_entry_lines_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: accounting_rules accounting_rules_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounting_rules
    ADD CONSTRAINT accounting_rules_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: accounts_payable accounts_payable_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_payable
    ADD CONSTRAINT accounts_payable_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: accounts_payable accounts_payable_financial_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_payable
    ADD CONSTRAINT accounts_payable_financial_category_id_fkey FOREIGN KEY (financial_category_id) REFERENCES public.financial_categories(id);


--
-- Name: accounts_payable accounts_payable_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_payable
    ADD CONSTRAINT accounts_payable_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: accounts_payable accounts_payable_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_payable
    ADD CONSTRAINT accounts_payable_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: accounts_receivable accounts_receivable_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_receivable
    ADD CONSTRAINT accounts_receivable_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: accounts_receivable accounts_receivable_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_receivable
    ADD CONSTRAINT accounts_receivable_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: accounts_receivable accounts_receivable_financial_category_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_receivable
    ADD CONSTRAINT accounts_receivable_financial_category_id_fkey FOREIGN KEY (financial_category_id) REFERENCES public.financial_categories(id);


--
-- Name: accounts_receivable accounts_receivable_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.accounts_receivable
    ADD CONSTRAINT accounts_receivable_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: appointments appointments_dentist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_dentist_id_fkey FOREIGN KEY (dentist_id) REFERENCES public.profiles(id);


--
-- Name: appointments appointments_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: appointments appointments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.appointments
    ADD CONSTRAINT appointments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: bank_accounts bank_accounts_chart_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_accounts
    ADD CONSTRAINT bank_accounts_chart_account_id_fkey FOREIGN KEY (chart_account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: bank_accounts bank_accounts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_accounts
    ADD CONSTRAINT bank_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: bank_reconciliation_suggestions bank_reconciliation_suggestions_bank_transaction_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_reconciliation_suggestions
    ADD CONSTRAINT bank_reconciliation_suggestions_bank_transaction_id_fkey FOREIGN KEY (bank_transaction_id) REFERENCES public.bank_transactions(id);


--
-- Name: bank_reconciliation_suggestions bank_reconciliation_suggestions_processed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_reconciliation_suggestions
    ADD CONSTRAINT bank_reconciliation_suggestions_processed_by_fkey FOREIGN KEY (processed_by) REFERENCES public.profiles(id);


--
-- Name: bank_reconciliation_suggestions bank_reconciliation_suggestions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_reconciliation_suggestions
    ADD CONSTRAINT bank_reconciliation_suggestions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: bank_statement_imports bank_statement_imports_bank_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_statement_imports
    ADD CONSTRAINT bank_statement_imports_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES public.bank_accounts(id);


--
-- Name: bank_statement_imports bank_statement_imports_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_statement_imports
    ADD CONSTRAINT bank_statement_imports_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: bank_transactions bank_transactions_bank_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_transactions
    ADD CONSTRAINT bank_transactions_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES public.bank_accounts(id);


--
-- Name: bank_transactions bank_transactions_import_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_transactions
    ADD CONSTRAINT bank_transactions_import_id_fkey FOREIGN KEY (import_id) REFERENCES public.bank_statement_imports(id);


--
-- Name: bank_transactions bank_transactions_reconciled_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_transactions
    ADD CONSTRAINT bank_transactions_reconciled_by_fkey FOREIGN KEY (reconciled_by) REFERENCES public.profiles(id);


--
-- Name: bank_transactions bank_transactions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.bank_transactions
    ADD CONSTRAINT bank_transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: chart_of_accounts chart_of_accounts_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: chart_of_accounts chart_of_accounts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.chart_of_accounts
    ADD CONSTRAINT chart_of_accounts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: clinic_fiscal_settings clinic_fiscal_settings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clinic_fiscal_settings
    ADD CONSTRAINT clinic_fiscal_settings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: compliance_validations compliance_validations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compliance_validations
    ADD CONSTRAINT compliance_validations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: compliance_validations compliance_validations_validated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.compliance_validations
    ADD CONSTRAINT compliance_validations_validated_by_fkey FOREIGN KEY (validated_by) REFERENCES public.profiles(id);


--
-- Name: contract_addenda contract_addenda_contract_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_addenda
    ADD CONSTRAINT contract_addenda_contract_id_fkey FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON DELETE CASCADE;


--
-- Name: contract_signatures contract_signatures_contract_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contract_signatures
    ADD CONSTRAINT contract_signatures_contract_id_fkey FOREIGN KEY (contract_id) REFERENCES public.contracts(id) ON DELETE CASCADE;


--
-- Name: contracts contracts_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id);


--
-- Name: contracts contracts_customer_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_customer_id_fkey FOREIGN KEY (customer_id) REFERENCES public.customers(id);


--
-- Name: contracts contracts_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contracts
    ADD CONSTRAINT contracts_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: cost_centers cost_centers_parent_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cost_centers
    ADD CONSTRAINT cost_centers_parent_id_fkey FOREIGN KEY (parent_id) REFERENCES public.cost_centers(id);


--
-- Name: cost_centers cost_centers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.cost_centers
    ADD CONSTRAINT cost_centers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: customers customers_chart_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_chart_account_id_fkey FOREIGN KEY (chart_account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: customers customers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.customers
    ADD CONSTRAINT customers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: fichas_avaliacao fichas_avaliacao_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fichas_avaliacao
    ADD CONSTRAINT fichas_avaliacao_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: fichas_avaliacao fichas_avaliacao_wizard_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fichas_avaliacao
    ADD CONSTRAINT fichas_avaliacao_wizard_id_fkey FOREIGN KEY (wizard_id) REFERENCES public.wizard_avaliacoes(id) ON DELETE SET NULL;


--
-- Name: financial_categories financial_categories_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.financial_categories
    ADD CONSTRAINT financial_categories_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: fiscal_compliance_checks fiscal_compliance_checks_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_compliance_checks
    ADD CONSTRAINT fiscal_compliance_checks_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: fiscal_obligations fiscal_obligations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.fiscal_obligations
    ADD CONSTRAINT fiscal_obligations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: imported_nfe imported_nfe_import_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_import_id_fkey FOREIGN KEY (import_id) REFERENCES public.nfe_imports(id);


--
-- Name: imported_nfe imported_nfe_purchase_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_purchase_id_fkey FOREIGN KEY (purchase_id) REFERENCES public.purchase_orders(id);


--
-- Name: imported_nfe imported_nfe_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: imported_nfe imported_nfe_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.imported_nfe
    ADD CONSTRAINT imported_nfe_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: installments installments_account_payable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_account_payable_id_fkey FOREIGN KEY (account_payable_id) REFERENCES public.accounts_payable(id);


--
-- Name: installments installments_account_receivable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_account_receivable_id_fkey FOREIGN KEY (account_receivable_id) REFERENCES public.accounts_receivable(id);


--
-- Name: installments installments_bank_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_bank_account_id_fkey FOREIGN KEY (bank_account_id) REFERENCES public.bank_accounts(id);


--
-- Name: installments installments_contract_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_contract_id_fkey FOREIGN KEY (contract_id) REFERENCES public.contracts(id);


--
-- Name: installments installments_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_quote_id_fkey FOREIGN KEY (quote_id) REFERENCES public.quotes(id);


--
-- Name: installments installments_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.installments
    ADD CONSTRAINT installments_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: integration_configurations integration_configurations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.integration_configurations
    ADD CONSTRAINT integration_configurations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: intelligent_cache intelligent_cache_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.intelligent_cache
    ADD CONSTRAINT intelligent_cache_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: internal_notifications internal_notifications_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.internal_notifications
    ADD CONSTRAINT internal_notifications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: internal_notifications internal_notifications_user_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.internal_notifications
    ADD CONSTRAINT internal_notifications_user_id_fkey FOREIGN KEY (user_id) REFERENCES public.profiles(id);


--
-- Name: inventory_items inventory_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.inventory_items
    ADD CONSTRAINT inventory_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: item_fiscal_categories item_fiscal_categories_cfop_compra_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item_fiscal_categories
    ADD CONSTRAINT item_fiscal_categories_cfop_compra_fkey FOREIGN KEY (cfop_compra) REFERENCES public.cfop_codes(cfop_code);


--
-- Name: item_fiscal_categories item_fiscal_categories_cfop_venda_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item_fiscal_categories
    ADD CONSTRAINT item_fiscal_categories_cfop_venda_fkey FOREIGN KEY (cfop_venda) REFERENCES public.cfop_codes(cfop_code);


--
-- Name: item_fiscal_categories item_fiscal_categories_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.item_fiscal_categories
    ADD CONSTRAINT item_fiscal_categories_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: journal_entries journal_entries_accounting_entry_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_accounting_entry_id_fkey FOREIGN KEY (accounting_entry_id) REFERENCES public.accounting_entries(id);


--
-- Name: journal_entries journal_entries_chart_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_chart_account_id_fkey FOREIGN KEY (chart_account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: journal_entries journal_entries_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: journal_entries journal_entries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.journal_entries
    ADD CONSTRAINT journal_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: nfe_imports nfe_imports_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_imports
    ADD CONSTRAINT nfe_imports_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: nfe_products nfe_products_nfe_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_products
    ADD CONSTRAINT nfe_products_nfe_id_fkey FOREIGN KEY (nfe_id) REFERENCES public.imported_nfe(id);


--
-- Name: nfe_products nfe_products_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfe_products
    ADD CONSTRAINT nfe_products_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: nfse_configurations nfse_configurations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_configurations
    ADD CONSTRAINT nfse_configurations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: nfse_emissions nfse_emissions_account_receivable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_account_receivable_id_fkey FOREIGN KEY (account_receivable_id) REFERENCES public.accounts_receivable(id);


--
-- Name: nfse_emissions nfse_emissions_certificate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_certificate_id_fkey FOREIGN KEY (certificate_id) REFERENCES public.tenant_certificates(id);


--
-- Name: nfse_emissions nfse_emissions_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: nfse_emissions nfse_emissions_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.services(id);


--
-- Name: nfse_emissions nfse_emissions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.nfse_emissions
    ADD CONSTRAINT nfse_emissions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: notification_templates notification_templates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notification_templates
    ADD CONSTRAINT notification_templates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: notifications notifications_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.notifications
    ADD CONSTRAINT notifications_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: odontogram_entries odontogram_entries_dentist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.odontogram_entries
    ADD CONSTRAINT odontogram_entries_dentist_id_fkey FOREIGN KEY (dentist_id) REFERENCES public.profiles(id);


--
-- Name: odontogram_entries odontogram_entries_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.odontogram_entries
    ADD CONSTRAINT odontogram_entries_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: odontogram_entries odontogram_entries_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.odontogram_entries
    ADD CONSTRAINT odontogram_entries_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: patients patients_responsible_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_responsible_id_fkey FOREIGN KEY (responsible_id) REFERENCES public.patients(id);


--
-- Name: patients patients_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.patients
    ADD CONSTRAINT patients_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: payment_gateway_configurations payment_gateway_configurations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_gateway_configurations
    ADD CONSTRAINT payment_gateway_configurations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: payment_transactions payment_transactions_account_receivable_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_account_receivable_id_fkey FOREIGN KEY (account_receivable_id) REFERENCES public.accounts_receivable(id);


--
-- Name: payment_transactions payment_transactions_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.payment_transactions
    ADD CONSTRAINT payment_transactions_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: performance_metrics performance_metrics_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.performance_metrics
    ADD CONSTRAINT performance_metrics_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: profiles profiles_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id);


--
-- Name: profiles profiles_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.profiles
    ADD CONSTRAINT profiles_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: purchase_orders purchase_orders_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.profiles(id);


--
-- Name: purchase_orders purchase_orders_cost_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_cost_center_id_fkey FOREIGN KEY (cost_center_id) REFERENCES public.cost_centers(id);


--
-- Name: purchase_orders purchase_orders_created_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_created_by_fkey FOREIGN KEY (created_by) REFERENCES public.profiles(id);


--
-- Name: purchase_orders purchase_orders_supplier_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_supplier_id_fkey FOREIGN KEY (supplier_id) REFERENCES public.suppliers(id);


--
-- Name: purchase_orders purchase_orders_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.purchase_orders
    ADD CONSTRAINT purchase_orders_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: quote_items quote_items_quote_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_quote_id_fkey FOREIGN KEY (quote_id) REFERENCES public.quotes(id);


--
-- Name: quote_items quote_items_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.services(id);


--
-- Name: quote_items quote_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_items
    ADD CONSTRAINT quote_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: quotes quotes_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: quotes quotes_professional_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_professional_id_fkey FOREIGN KEY (professional_id) REFERENCES public.profiles(id);


--
-- Name: quotes quotes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: quotes quotes_treatment_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quotes
    ADD CONSTRAINT quotes_treatment_plan_id_fkey FOREIGN KEY (treatment_plan_id) REFERENCES public.treatment_plans(id);


--
-- Name: sefaz_configurations sefaz_configurations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sefaz_configurations
    ADD CONSTRAINT sefaz_configurations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: service_classifications service_classifications_result_center_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_classifications
    ADD CONSTRAINT service_classifications_result_center_id_fkey FOREIGN KEY (result_center_id) REFERENCES public.result_centers(id) ON DELETE CASCADE;


--
-- Name: service_material_composition service_material_composition_inventory_item_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_material_composition
    ADD CONSTRAINT service_material_composition_inventory_item_id_fkey FOREIGN KEY (inventory_item_id) REFERENCES public.inventory_items(id);


--
-- Name: service_material_composition service_material_composition_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_material_composition
    ADD CONSTRAINT service_material_composition_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.services(id);


--
-- Name: service_material_composition service_material_composition_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.service_material_composition
    ADD CONSTRAINT service_material_composition_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: services services_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: sped_ecd_exports sped_ecd_exports_certificate_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sped_ecd_exports
    ADD CONSTRAINT sped_ecd_exports_certificate_id_fkey FOREIGN KEY (certificate_id) REFERENCES public.tenant_certificates(id);


--
-- Name: sped_ecd_exports sped_ecd_exports_generated_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sped_ecd_exports
    ADD CONSTRAINT sped_ecd_exports_generated_by_fkey FOREIGN KEY (generated_by) REFERENCES public.profiles(id);


--
-- Name: sped_ecd_exports sped_ecd_exports_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.sped_ecd_exports
    ADD CONSTRAINT sped_ecd_exports_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: suppliers suppliers_chart_account_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_chart_account_id_fkey FOREIGN KEY (chart_account_id) REFERENCES public.chart_of_accounts(id);


--
-- Name: suppliers suppliers_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.suppliers
    ADD CONSTRAINT suppliers_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tax_configurations tax_configurations_cfop_code_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_configurations
    ADD CONSTRAINT tax_configurations_cfop_code_fkey FOREIGN KEY (cfop_code) REFERENCES public.cfop_codes(cfop_code);


--
-- Name: tax_configurations tax_configurations_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_configurations
    ADD CONSTRAINT tax_configurations_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tax_periods tax_periods_closed_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_periods
    ADD CONSTRAINT tax_periods_closed_by_fkey FOREIGN KEY (closed_by) REFERENCES public.profiles(id);


--
-- Name: tax_periods tax_periods_sped_ecd_export_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_periods
    ADD CONSTRAINT tax_periods_sped_ecd_export_id_fkey FOREIGN KEY (sped_ecd_export_id) REFERENCES public.sped_ecd_exports(id);


--
-- Name: tax_periods tax_periods_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tax_periods
    ADD CONSTRAINT tax_periods_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tenant_certificates tenant_certificates_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_certificates
    ADD CONSTRAINT tenant_certificates_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: tenant_settings tenant_settings_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.tenant_settings
    ADD CONSTRAINT tenant_settings_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: treatment_plan_items treatment_plan_items_service_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plan_items
    ADD CONSTRAINT treatment_plan_items_service_id_fkey FOREIGN KEY (service_id) REFERENCES public.services(id);


--
-- Name: treatment_plan_items treatment_plan_items_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plan_items
    ADD CONSTRAINT treatment_plan_items_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: treatment_plan_items treatment_plan_items_treatment_plan_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plan_items
    ADD CONSTRAINT treatment_plan_items_treatment_plan_id_fkey FOREIGN KEY (treatment_plan_id) REFERENCES public.treatment_plans(id);


--
-- Name: treatment_plans treatment_plans_approved_by_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_approved_by_fkey FOREIGN KEY (approved_by) REFERENCES public.profiles(id);


--
-- Name: treatment_plans treatment_plans_assigned_secretary_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_assigned_secretary_id_fkey FOREIGN KEY (assigned_secretary_id) REFERENCES public.profiles(id);


--
-- Name: treatment_plans treatment_plans_dentist_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_dentist_id_fkey FOREIGN KEY (dentist_id) REFERENCES public.profiles(id);


--
-- Name: treatment_plans treatment_plans_patient_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_patient_id_fkey FOREIGN KEY (patient_id) REFERENCES public.patients(id);


--
-- Name: treatment_plans treatment_plans_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.treatment_plans
    ADD CONSTRAINT treatment_plans_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id);


--
-- Name: users users_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.users
    ADD CONSTRAINT users_id_fkey FOREIGN KEY (id) REFERENCES auth.users(id) ON DELETE CASCADE;


--
-- Name: wizard_atendimentos wizard_atendimentos_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_atendimentos
    ADD CONSTRAINT wizard_atendimentos_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: wizard_avaliacoes wizard_avaliacoes_tenant_id_fkey; Type: FK CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.wizard_avaliacoes
    ADD CONSTRAINT wizard_avaliacoes_tenant_id_fkey FOREIGN KEY (tenant_id) REFERENCES public.tenants(id) ON DELETE CASCADE;


--
-- Name: objects objects_bucketId_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.objects
    ADD CONSTRAINT "objects_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: prefixes prefixes_bucketId_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.prefixes
    ADD CONSTRAINT "prefixes_bucketId_fkey" FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads s3_multipart_uploads_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads
    ADD CONSTRAINT s3_multipart_uploads_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_bucket_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_bucket_id_fkey FOREIGN KEY (bucket_id) REFERENCES storage.buckets(id);


--
-- Name: s3_multipart_uploads_parts s3_multipart_uploads_parts_upload_id_fkey; Type: FK CONSTRAINT; Schema: storage; Owner: -
--

ALTER TABLE ONLY storage.s3_multipart_uploads_parts
    ADD CONSTRAINT s3_multipart_uploads_parts_upload_id_fkey FOREIGN KEY (upload_id) REFERENCES storage.s3_multipart_uploads(id) ON DELETE CASCADE;


--
-- Name: audit_log_entries; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.audit_log_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: flow_state; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.flow_state ENABLE ROW LEVEL SECURITY;

--
-- Name: identities; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.identities ENABLE ROW LEVEL SECURITY;

--
-- Name: instances; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.instances ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_amr_claims; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_amr_claims ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_challenges; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_challenges ENABLE ROW LEVEL SECURITY;

--
-- Name: mfa_factors; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.mfa_factors ENABLE ROW LEVEL SECURITY;

--
-- Name: one_time_tokens; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.one_time_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: refresh_tokens; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.refresh_tokens ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_providers; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.saml_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: saml_relay_states; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.saml_relay_states ENABLE ROW LEVEL SECURITY;

--
-- Name: schema_migrations; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.schema_migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: sessions; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sessions ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_domains; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sso_domains ENABLE ROW LEVEL SECURITY;

--
-- Name: sso_providers; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.sso_providers ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: auth; Owner: -
--

ALTER TABLE auth.users ENABLE ROW LEVEL SECURITY;

--
-- Name: account_balances Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.account_balances USING ((tenant_id = public.tenant_id()));


--
-- Name: accounting_entries Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.accounting_entries USING ((tenant_id = public.tenant_id()));


--
-- Name: accounting_entry_lines Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.accounting_entry_lines USING ((tenant_id = public.tenant_id()));


--
-- Name: accounting_rules Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.accounting_rules USING ((tenant_id = public.tenant_id()));


--
-- Name: accounts_payable Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.accounts_payable USING ((tenant_id = public.tenant_id()));


--
-- Name: accounts_receivable Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.accounts_receivable USING ((tenant_id = public.tenant_id()));


--
-- Name: audit_logs Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.audit_logs USING ((tenant_id = public.tenant_id()));


--
-- Name: bank_accounts Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.bank_accounts USING ((tenant_id = public.tenant_id()));


--
-- Name: bank_reconciliation_suggestions Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.bank_reconciliation_suggestions USING ((tenant_id = public.tenant_id()));


--
-- Name: bank_statement_imports Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.bank_statement_imports USING ((tenant_id = public.tenant_id()));


--
-- Name: bank_transactions Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.bank_transactions USING ((tenant_id = public.tenant_id()));


--
-- Name: compliance_validations Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.compliance_validations USING ((tenant_id = public.tenant_id()));


--
-- Name: contracts Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.contracts USING ((tenant_id = public.tenant_id()));


--
-- Name: customers Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.customers USING ((tenant_id = public.tenant_id()));


--
-- Name: financial_categories Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.financial_categories USING ((tenant_id = public.tenant_id()));


--
-- Name: fiscal_obligations Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.fiscal_obligations USING ((tenant_id = public.tenant_id()));


--
-- Name: imported_nfe Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.imported_nfe USING ((tenant_id = public.tenant_id()));


--
-- Name: installments Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.installments USING ((tenant_id = public.tenant_id()));


--
-- Name: integration_configurations Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.integration_configurations USING ((tenant_id = public.tenant_id()));


--
-- Name: intelligent_cache Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.intelligent_cache USING ((tenant_id = public.tenant_id()));


--
-- Name: journal_entries Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.journal_entries USING ((tenant_id = public.tenant_id()));


--
-- Name: nfe_imports Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.nfe_imports USING ((tenant_id = public.tenant_id()));


--
-- Name: nfe_products Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.nfe_products USING ((tenant_id = public.tenant_id()));


--
-- Name: notification_templates Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.notification_templates USING ((tenant_id = public.tenant_id()));


--
-- Name: notifications Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.notifications USING ((tenant_id = public.tenant_id()));


--
-- Name: odontogram_entries Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.odontogram_entries USING ((tenant_id = public.tenant_id()));


--
-- Name: performance_metrics Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.performance_metrics USING ((tenant_id = public.tenant_id()));


--
-- Name: purchase_orders Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.purchase_orders USING ((tenant_id = public.tenant_id()));


--
-- Name: quote_items Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.quote_items USING ((tenant_id = public.tenant_id()));


--
-- Name: quotes Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.quotes USING ((tenant_id = public.tenant_id()));


--
-- Name: sefaz_configurations Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.sefaz_configurations USING ((tenant_id = public.tenant_id()));


--
-- Name: services Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.services USING (((tenant_id = public.tenant_id()) OR (tenant_id IS NULL)));


--
-- Name: sped_ecd_exports Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.sped_ecd_exports USING ((tenant_id = public.tenant_id()));


--
-- Name: suppliers Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.suppliers USING ((tenant_id = public.tenant_id()));


--
-- Name: tax_periods Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.tax_periods USING ((tenant_id = public.tenant_id()));


--
-- Name: tenant_settings Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.tenant_settings USING ((tenant_id = public.tenant_id()));


--
-- Name: treatment_plan_items Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.treatment_plan_items USING ((tenant_id = public.tenant_id()));


--
-- Name: treatment_plans Tenant isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Tenant isolation" ON public.treatment_plans USING ((tenant_id = public.tenant_id()));


--
-- Name: users Users can read own data; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY "Users can read own data" ON public.users TO authenticated USING ((auth.uid() = id));


--
-- Name: account_balances; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.account_balances ENABLE ROW LEVEL SECURITY;

--
-- Name: accounting_entries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounting_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: accounting_entry_lines; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounting_entry_lines ENABLE ROW LEVEL SECURITY;

--
-- Name: accounting_rules; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounting_rules ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts_payable; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounts_payable ENABLE ROW LEVEL SECURITY;

--
-- Name: accounts_receivable; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.accounts_receivable ENABLE ROW LEVEL SECURITY;

--
-- Name: appointments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;

--
-- Name: audit_logs; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.bank_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_reconciliation_suggestions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.bank_reconciliation_suggestions ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_statement_imports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.bank_statement_imports ENABLE ROW LEVEL SECURITY;

--
-- Name: bank_transactions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.bank_transactions ENABLE ROW LEVEL SECURITY;

--
-- Name: chart_of_accounts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.chart_of_accounts ENABLE ROW LEVEL SECURITY;

--
-- Name: compliance_validations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.compliance_validations ENABLE ROW LEVEL SECURITY;

--
-- Name: contract_addenda; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contract_addenda ENABLE ROW LEVEL SECURITY;

--
-- Name: contract_signatures; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contract_signatures ENABLE ROW LEVEL SECURITY;

--
-- Name: contract_templates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contract_templates ENABLE ROW LEVEL SECURITY;

--
-- Name: contracts; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.contracts ENABLE ROW LEVEL SECURITY;

--
-- Name: cost_centers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.cost_centers ENABLE ROW LEVEL SECURITY;

--
-- Name: customers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.customers ENABLE ROW LEVEL SECURITY;

--
-- Name: fichas_avaliacao; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.fichas_avaliacao ENABLE ROW LEVEL SECURITY;

--
-- Name: financial_categories; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.financial_categories ENABLE ROW LEVEL SECURITY;

--
-- Name: fiscal_compliance_checks; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.fiscal_compliance_checks ENABLE ROW LEVEL SECURITY;

--
-- Name: fiscal_compliance_checks fiscal_compliance_checks_tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY fiscal_compliance_checks_tenant_isolation ON public.fiscal_compliance_checks USING ((tenant_id = (current_setting('app.current_tenant_id'::text))::uuid));


--
-- Name: fiscal_obligations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.fiscal_obligations ENABLE ROW LEVEL SECURITY;

--
-- Name: imported_nfe; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.imported_nfe ENABLE ROW LEVEL SECURITY;

--
-- Name: installments; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.installments ENABLE ROW LEVEL SECURITY;

--
-- Name: integration_configurations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.integration_configurations ENABLE ROW LEVEL SECURITY;

--
-- Name: intelligent_cache; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.intelligent_cache ENABLE ROW LEVEL SECURITY;

--
-- Name: journal_entries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.journal_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: nfe_imports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfe_imports ENABLE ROW LEVEL SECURITY;

--
-- Name: nfe_products; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfe_products ENABLE ROW LEVEL SECURITY;

--
-- Name: nfse_configurations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfse_configurations ENABLE ROW LEVEL SECURITY;

--
-- Name: nfse_configurations nfse_configurations_tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY nfse_configurations_tenant_isolation ON public.nfse_configurations USING ((tenant_id = (current_setting('app.current_tenant_id'::text))::uuid));


--
-- Name: nfse_emissions; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.nfse_emissions ENABLE ROW LEVEL SECURITY;

--
-- Name: nfse_emissions nfse_emissions_tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY nfse_emissions_tenant_isolation ON public.nfse_emissions USING ((tenant_id = (current_setting('app.current_tenant_id'::text))::uuid));


--
-- Name: notification_templates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notification_templates ENABLE ROW LEVEL SECURITY;

--
-- Name: notifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

--
-- Name: odontogram_entries; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.odontogram_entries ENABLE ROW LEVEL SECURITY;

--
-- Name: patients; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;

--
-- Name: performance_metrics; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.performance_metrics ENABLE ROW LEVEL SECURITY;

--
-- Name: purchase_orders; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.purchase_orders ENABLE ROW LEVEL SECURITY;

--
-- Name: quote_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quote_items ENABLE ROW LEVEL SECURITY;

--
-- Name: quotes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.quotes ENABLE ROW LEVEL SECURITY;

--
-- Name: result_centers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.result_centers ENABLE ROW LEVEL SECURITY;

--
-- Name: sefaz_configurations; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.sefaz_configurations ENABLE ROW LEVEL SECURITY;

--
-- Name: service_classifications; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.service_classifications ENABLE ROW LEVEL SECURITY;

--
-- Name: services; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;

--
-- Name: sped_ecd_exports; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.sped_ecd_exports ENABLE ROW LEVEL SECURITY;

--
-- Name: suppliers; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.suppliers ENABLE ROW LEVEL SECURITY;

--
-- Name: tax_periods; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tax_periods ENABLE ROW LEVEL SECURITY;

--
-- Name: tenant_certificates; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tenant_certificates ENABLE ROW LEVEL SECURITY;

--
-- Name: tenant_certificates tenant_certificates_tenant_isolation; Type: POLICY; Schema: public; Owner: -
--

CREATE POLICY tenant_certificates_tenant_isolation ON public.tenant_certificates USING ((tenant_id = (current_setting('app.current_tenant_id'::text))::uuid));


--
-- Name: tenant_settings; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tenant_settings ENABLE ROW LEVEL SECURITY;

--
-- Name: tenants; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.tenants ENABLE ROW LEVEL SECURITY;

--
-- Name: treatment_plan_items; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.treatment_plan_items ENABLE ROW LEVEL SECURITY;

--
-- Name: treatment_plans; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.treatment_plans ENABLE ROW LEVEL SECURITY;

--
-- Name: users; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

--
-- Name: wizard_atendimentos; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.wizard_atendimentos ENABLE ROW LEVEL SECURITY;

--
-- Name: wizard_avaliacoes; Type: ROW SECURITY; Schema: public; Owner: -
--

ALTER TABLE public.wizard_avaliacoes ENABLE ROW LEVEL SECURITY;

--
-- Name: messages; Type: ROW SECURITY; Schema: realtime; Owner: -
--

ALTER TABLE realtime.messages ENABLE ROW LEVEL SECURITY;

--
-- Name: buckets; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.buckets ENABLE ROW LEVEL SECURITY;

--
-- Name: migrations; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.migrations ENABLE ROW LEVEL SECURITY;

--
-- Name: objects; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.objects ENABLE ROW LEVEL SECURITY;

--
-- Name: prefixes; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.prefixes ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.s3_multipart_uploads ENABLE ROW LEVEL SECURITY;

--
-- Name: s3_multipart_uploads_parts; Type: ROW SECURITY; Schema: storage; Owner: -
--

ALTER TABLE storage.s3_multipart_uploads_parts ENABLE ROW LEVEL SECURITY;

--
-- Name: supabase_realtime; Type: PUBLICATION; Schema: -; Owner: -
--

CREATE PUBLICATION supabase_realtime WITH (publish = 'insert, update, delete, truncate');


--
-- Name: issue_graphql_placeholder; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_graphql_placeholder ON sql_drop
         WHEN TAG IN ('DROP EXTENSION')
   EXECUTE FUNCTION extensions.set_graphql_placeholder();


--
-- Name: issue_pg_cron_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_cron_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_cron_access();


--
-- Name: issue_pg_graphql_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_graphql_access ON ddl_command_end
         WHEN TAG IN ('CREATE FUNCTION')
   EXECUTE FUNCTION extensions.grant_pg_graphql_access();


--
-- Name: issue_pg_net_access; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER issue_pg_net_access ON ddl_command_end
         WHEN TAG IN ('CREATE EXTENSION')
   EXECUTE FUNCTION extensions.grant_pg_net_access();


--
-- Name: pgrst_ddl_watch; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER pgrst_ddl_watch ON ddl_command_end
   EXECUTE FUNCTION extensions.pgrst_ddl_watch();


--
-- Name: pgrst_drop_watch; Type: EVENT TRIGGER; Schema: -; Owner: -
--

CREATE EVENT TRIGGER pgrst_drop_watch ON sql_drop
   EXECUTE FUNCTION extensions.pgrst_drop_watch();


--
-- PostgreSQL database dump complete
--

