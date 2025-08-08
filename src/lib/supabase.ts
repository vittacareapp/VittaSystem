import { createClient } from '@supabase/supabase-js';

// Controle de mock por variável de ambiente (apenas dev)
const FORCE_MOCK = import.meta.env.VITE_FORCE_MOCK === 'true';

// Flag interna (não forçar mock por padrão)
let _forceMockMode = FORCE_MOCK;

// Apenas em browser, respeitar preferência explícita do dev via localStorage
if (typeof window !== 'undefined') {
  if (FORCE_MOCK) {
    localStorage.setItem('force_mock_mode', 'true');
    _forceMockMode = true;
    console.log('VittaCare: DEMO mock habilitado explicitamente (VITE_FORCE_MOCK=true)');
  } else {
    localStorage.removeItem('force_mock_mode');
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Cliente Supabase
export const supabase = createClient(
  supabaseUrl || 'https://placeholder.supabase.co',
  supabaseAnonKey || 'placeholder-key'
);

export const CURRENT_TENANT_ID = '11111111-1111-1111-1111-111111111111';
export const CURRENT_USER_ID = '22222222-2222-2222-2222-222222222222';

export const setTenantContext = async (tenantId: string) => {
  try {
    const { data: { user } } = await supabase.auth.getUser();
    if (user) {
      await supabase.auth.updateUser({ data: { tenant_id: tenantId } });
    }
  } catch (error) {
    console.warn('Could not set tenant context:', error);
  }
};

export const getCurrentTenant = async () => {
  try {
    if (!isUsingSupabase()) {
      return CURRENT_TENANT_ID;
    }
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.user_metadata?.tenant_id) {
      return user.user_metadata.tenant_id;
    }
  } catch (error) {
    console.warn('Could not get current tenant:', error);
  }
  return CURRENT_TENANT_ID; // Fallback apenas para demo
};

export const isUsingSupabase = () => {
  if (_forceMockMode) {
    return false;
  }
  const hasValidCredentials = !!(
    supabaseUrl && supabaseAnonKey &&
    supabaseUrl !== '' && supabaseAnonKey !== '' &&
    supabaseUrl !== 'https://placeholder.supabase.co' &&
    supabaseAnonKey !== 'placeholder-key'
  );
  return hasValidCredentials;
};

export const testSupabaseSchema = async () => {
  if (_forceMockMode) {
    return { success: false, message: 'Using mock mode' };
  }
  if (!isUsingSupabase()) {
    return { success: false, message: 'Supabase not configured' };
  }
  try {
    const criticalTables = ['tenants', 'profiles', 'patients', 'professionals', 'services'];
    for (const table of criticalTables) {
      const { error } = await supabase.from(table).select('id').limit(1);
      if (error?.code === '42P01') {
        return { success: false, message: `Table '${table}' not found` };
      }
    }
    return { success: true, message: 'Connected to Supabase with schema' };
  } catch {
    return { success: false, message: 'Connection failed' };
  }
};

export const initializeDemoTenant = async () => {
  if (!isUsingSupabase()) return;
  try {
    const { data: existingTenant } = await supabase
      .from('tenants')
      .select('id')
      .eq('id', CURRENT_TENANT_ID)
      .single();
    if (!existingTenant) {
      console.warn('Demo tenant not found. Run migrations/seeds.');
    }
  } catch (error) {
    console.warn('Could not initialize demo tenant:', error);
  }
};

export const testSupabaseConnection = async () => {
  if (!isUsingSupabase()) {
    return { success: false, message: 'Supabase not configured' };
  }
  try {
    const { error } = await supabase.from('tenants').select('id').limit(1);
    if (error) return { success: false, message: error.message };
    return { success: true, message: 'Connected to Supabase' };
  } catch {
    return { success: false, message: 'Connection failed' };
  }
};

// =============================
// Multi-tenant helpers (uso progressivo)
// =============================
export const fromTenant = async (table: string) => {
  const tenantId = await getCurrentTenant();
  return supabase.from(table).eq('tenant_id', tenantId);
};

export const withTenant = async <T extends Record<string, any> | Record<string, any>[]>(data: T): Promise<T> => {
  const tenantId = await getCurrentTenant();
  if (Array.isArray(data)) {
    return data.map(item => ({ tenant_id: tenantId, ...item })) as T;
  }
  return ({ tenant_id: tenantId, ...data }) as T;
};