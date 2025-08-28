import { createClient } from '@supabase/supabase-js';

// Configuração direta do Supabase (sem fallbacks mock)
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Validar configurações obrigatórias
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY são obrigatórias');
}

// Cliente Supabase com configurações específicas
export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: true
  },
  global: {
    headers: {
      'Accept': 'application/json',
      'Content-Type': 'application/json'
    }
  }
});

export const CURRENT_TENANT_ID = '00000000-0000-0000-0000-000000000001';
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
    const { data: { user } } = await supabase.auth.getUser();
    if (user?.user_metadata?.tenant_id) {
      return user.user_metadata.tenant_id;
    }
  } catch (error) {
    console.warn('Could not get current tenant:', error);
  }
  return CURRENT_TENANT_ID; // Fallback para tenant demo
};

// Função removida - sempre usar Supabase

export const testSupabaseSchema = async () => {
  try {
    const criticalTables = ['tenants', 'profiles', 'patients', 'services'];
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