import React, { createContext, useContext, useEffect, useState } from 'react';
import { User, Session } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { SecurityUtils } from '../utils/securityUtils';

interface Profile {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: 'admin' | 'professional' | 'assistant';
  professional_type?: string;
  module_permissions: {
    clinical: string[];
    financial: string[];
    management: string[];
  };
  status: string;
}

interface Tenant {
  id: string;
  name: string;
  cnpj?: string;
  email?: string;
  phone?: string;
  onboarding_completed: boolean;
  plan: string;
}

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  tenant: Tenant | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signUp: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  updateProfile: (updates: Partial<Profile>) => Promise<boolean>;
  hasPermission: (module: string, action: string) => boolean;
  isAdmin: () => boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Verificar sessão inicial
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setUser(session?.user ?? null);
      if (session?.user) {
        loadUserProfile(session.user.id);
      } else {
        setLoading(false);
      }
    });

    // Escutar mudanças de autenticação
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        
        if (session?.user) {
          await loadUserProfile(session.user.id);
        } else {
          setProfile(null);
          setTenant(null);
          setLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const loadUserProfile = async (userId: string) => {
    try {
      // Carregar perfil do usuário
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

      if (profileError) {
        console.error('Erro ao carregar perfil:', profileError);
        setLoading(false);
        return;
      }

      setProfile(profileData);

      // Carregar dados do tenant
      if (profileData.tenant_id) {
        const { data: tenantData, error: tenantError } = await supabase
          .from('tenants')
          .select('*')
          .eq('id', profileData.tenant_id)
          .single();

        if (!tenantError && tenantData) {
          setTenant(tenantData);
        }
      }
    } catch (error) {
      console.error('Erro ao carregar dados do usuário:', error);
    } finally {
      setLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    // Sanitizar entrada
    const sanitizedEmail = SecurityUtils.sanitizeInput(email);
    
    // Validar formato de email
    if (!SecurityUtils.isValidEmail(sanitizedEmail)) {
      return { success: false, error: 'Formato de email inválido' };
    }
    
    // Handle demo credentials
    if (sanitizedEmail === 'admin@demo.com' && password === 'demo123') {
      // Set mock user session
      const mockUser = {
        id: '22222222-2222-2222-2222-222222222222',
        email: sanitizedEmail,
        user_metadata: { tenant_id: '11111111-1111-1111-1111-111111111111' }
      };
      
      const mockProfile = {
        id: '22222222-2222-2222-2222-222222222222',
        tenant_id: '11111111-1111-1111-1111-111111111111',
        first_name: 'Admin',
        last_name: 'Demo',
        email: sanitizedEmail,
        role: 'admin',
        professional_type: 'dentist',
        module_permissions: {
          clinical: ['patients', 'appointments', 'prostheses', 'orthodontic', 'services_catalog'],
          financial: ['contracts', 'sales', 'purchases', 'accounts_receivable', 'accounts_payable', 'cash_flow'],
          management: ['suppliers', 'accounting_entries', 'budget', 'reports', 'chart_of_accounts', 'settings']
        },
        status: 'active'
      };
      
      const mockTenant = {
        id: '11111111-1111-1111-1111-111111111111',
        name: 'Clínica São João',
        cnpj: '12.345.678/0001-90',
        email: 'contato@clinicasaojoao.com.br',
        phone: '(11) 3456-7890',
        onboarding_completed: true,
        plan: 'premium'
      };
      
      setUser(mockUser as any);
      setProfile(mockProfile as any);
      setTenant(mockTenant as any);
      setSession({ user: mockUser } as any);
      
      return { success: true };
    }
    
    // Check if using Supabase or mock mode
    if (!isUsingSupabase()) {
      return { success: false, error: 'Credenciais inválidas. Use admin@demo.com / demo123 para a conta demo.' };
    }
    
    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: sanitizedEmail,
        password
      });

      if (error) {
        // Log tentativa de login falhada
        SecurityUtils.logSuspiciousActivity(
          'unknown',
          'FAILED_LOGIN_ATTEMPT',
          { email: sanitizedEmail, error: error.message },
          'MEDIUM'
        );
        return { success: false, error: error.message };
      }

      // Log login bem-sucedido
      console.log('✅ Login realizado com sucesso:', sanitizedEmail);
      
      return { success: true };
    } catch (error) {
      SecurityUtils.logSuspiciousActivity(
        'unknown',
        'LOGIN_ERROR',
        { email: sanitizedEmail, error: (error as Error).message },
        'HIGH'
      );
      return { success: false, error: 'Erro inesperado ao fazer login' };
    }
  };

  const signUp = async (email: string, password: string) => {
    // Sanitizar entrada
    const sanitizedEmail = SecurityUtils.sanitizeInput(email);
    
    // Validar formato de email
    if (!SecurityUtils.isValidEmail(sanitizedEmail)) {
      return { success: false, error: 'Formato de email inválido' };
    }
    
    // Validar força da senha
    const passwordValidation = SecurityUtils.validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      return { 
        success: false, 
        error: `Senha não atende aos critérios: ${passwordValidation.feedback.join(', ')}` 
      };
    }
    
    try {
      const { data, error } = await supabase.auth.signUp({
        email: sanitizedEmail,
        password
      });

      if (error) {
        return { success: false, error: error.message };
      }

      // Log cadastro bem-sucedido
      console.log('✅ Cadastro realizado com sucesso:', sanitizedEmail);
      
      return { success: true };
    } catch (error) {
      return { success: false, error: 'Erro inesperado ao criar conta' };
    }
  };

  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!profile) return false;

    try {
      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', profile.id);

      if (error) {
        console.error('Erro ao atualizar perfil:', error);
        return false;
      }

      setProfile({ ...profile, ...updates });
      return true;
    } catch (error) {
      console.error('Erro ao atualizar perfil:', error);
      return false;
    }
  };

  const hasPermission = (module: string, action: string) => {
    if (!profile) return false;
    if (profile.role === 'admin') return true;

    const permissions = profile.module_permissions;
    const modulePermissions = permissions[module as keyof typeof permissions];
    
    return Array.isArray(modulePermissions) && modulePermissions.includes(action);
  };

  const isAdmin = () => {
    return profile?.role === 'admin';
  };

  const value = {
    user,
    profile,
    tenant,
    session,
    loading,
    signIn,
    signUp,
    signOut,
    updateProfile,
    hasPermission,
    isAdmin
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}