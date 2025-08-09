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
    
    // Sempre usar autenticação Supabase
    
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