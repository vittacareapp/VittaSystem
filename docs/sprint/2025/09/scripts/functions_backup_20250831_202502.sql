       type       |                                    function_definition                                     
------------------+--------------------------------------------------------------------------------------------
 EXPORT_FUNCTIONS | CREATE OR REPLACE FUNCTION public.tenant_id()                                             +
                  |  RETURNS uuid                                                                             +
                  |  LANGUAGE sql                                                                             +
                  |  STABLE                                                                                   +
                  | AS $function$                                                                             +
                  |   SELECT COALESCE(                                                                        +
                  |     (auth.jwt() -> 'app_metadata' ->> 'tenant_id')::uuid,                                 +
                  |     (auth.jwt() ->> 'tenant_id')::uuid                                                    +
                  |   )                                                                                       +
                  | $function$                                                                                +
                  | 
 EXPORT_FUNCTIONS | CREATE OR REPLACE FUNCTION public.get_user_profile(user_id_param uuid)                    +
                  |  RETURNS json                                                                             +
                  |  LANGUAGE plpgsql                                                                         +
                  |  SECURITY DEFINER                                                                         +
                  | AS $function$                                                                             +
                  | DECLARE                                                                                   +
                  |   result json;                                                                            +
                  | BEGIN                                                                                     +
                  |   SELECT json_build_object(                                                               +
                  |     'id', p.id,                                                                           +
                  |     'tenant_id', p.tenant_id,                                                             +
                  |     'first_name', p.first_name,                                                           +
                  |     'last_name', p.last_name,                                                             +
                  |     'email', p.email,                                                                     +
                  |     'role', p.role,                                                                       +
                  |     'professional_type', p.specialty_type,                                                +
                  |     'module_permissions', json_build_object(                                              +
                  |       'clinical', json_build_array('patients', 'appointments', 'services', 'treatments'), +
                  |       'financial', json_build_array('accounts_receivable', 'accounts_payable', 'reports'),+
                  |       'management', json_build_array('users', 'settings', 'tenants')                      +
                  |     ),                                                                                    +
                  |     'status', 'active',                                                                   +
                  |     'tenant', json_build_object(                                                          +
                  |       'id', t.id,                                                                         +
                  |       'name', t.name,                                                                     +
                  |       'cnpj', t.cnpj,                                                                     +
                  |       'plan', t.plan,                                                                     +
                  |       'onboarding_completed', t.onboarding_completed                                      +
                  |     )                                                                                     +
                  |   ) INTO result                                                                           +
                  |   FROM profiles p                                                                         +
                  |   JOIN tenants t ON p.tenant_id = t.id                                                    +
                  |   WHERE p.id = user_id_param;                                                             +
                  |                                                                                           +
                  |   RETURN result;                                                                          +
                  | END;                                                                                      +
                  | $function$                                                                                +
                  | 
(2 rows)

