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

