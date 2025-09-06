// =====================================================
// SERVICE: TENANT PROVISIONING
// Data: 09/01/2025
// Objetivo: Interface para provisionar novos tenants
// =====================================================

import { supabase } from '../lib/supabase';

export interface ProvisionTenantRequest {
  companyName: string;
  cnpj: string;
  adminEmail: string;
  adminPassword: string;
  adminFirstName: string;
  adminLastName: string;
}

export interface ProvisionTenantResponse {
  success: boolean;
  data?: {
    tenantId: string;
    companyName: string;
    adminUserId: string;
    replicatedData: {
      chartAccounts: number;
      services: number;
      templates: number;
    };
  };
  error?: string;
}

export class TenantProvisioningService {
  
  /**
   * Provisionar novo tenant replicando dados do tenant modelo
   */
  static async provisionNewTenant(request: ProvisionTenantRequest): Promise<ProvisionTenantResponse> {
    try {
      // Gerar UUID para o novo tenant
      const tenantId = crypto.randomUUID();

      console.log(`🚀 Iniciando provisioning: ${request.companyName} (${tenantId})`);

      // Chamar edge function
      const { data, error } = await supabase.functions.invoke('provision-tenant', {
        body: {
          tenantId,
          companyName: request.companyName,
          cnpj: request.cnpj,
          adminEmail: request.adminEmail,
          adminPassword: request.adminPassword,
          adminFirstName: request.adminFirstName,
          adminLastName: request.adminLastName
        }
      });

      if (error) {
        console.error('❌ Erro na edge function:', error);
        throw error;
      }

      if (!data.success) {
        console.error('❌ Edge function retornou erro:', data.error);
        throw new Error(data.error);
      }

      console.log(`✅ Tenant provisionado com sucesso: ${data.data.companyName}`);

      return {
        success: true,
        data: data.data
      };

    } catch (error) {
      console.error('💥 Erro no provisioning service:', error);
      
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Erro desconhecido no provisioning'
      };
    }
  }

  /**
   * Validar dados antes do provisioning
   */
  static validateProvisionRequest(request: ProvisionTenantRequest): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Validar nome da empresa
    if (!request.companyName || request.companyName.trim().length < 3) {
      errors.push('Nome da empresa deve ter pelo menos 3 caracteres');
    }

    // Validar CNPJ (formato básico)
    if (!request.cnpj || !/^\d{14}$/.test(request.cnpj.replace(/[^\d]/g, ''))) {
      errors.push('CNPJ deve conter 14 dígitos');
    }

    // Validar email admin
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!request.adminEmail || !emailRegex.test(request.adminEmail)) {
      errors.push('Email do administrador deve ser válido');
    }

    // Validar senha
    if (!request.adminPassword || request.adminPassword.length < 6) {
      errors.push('Senha deve ter pelo menos 6 caracteres');
    }

    // Validar nome e sobrenome
    if (!request.adminFirstName || request.adminFirstName.trim().length < 2) {
      errors.push('Nome do administrador deve ter pelo menos 2 caracteres');
    }

    if (!request.adminLastName || request.adminLastName.trim().length < 2) {
      errors.push('Sobrenome do administrador deve ter pelo menos 2 caracteres');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Verificar se CNPJ já existe
   */
  static async checkCnpjExists(cnpj: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select('id')
        .eq('cnpj', cnpj.replace(/[^\d]/g, ''))
        .limit(1);

      if (error) {
        console.error('Erro ao verificar CNPJ:', error);
        return false;
      }

      return data && data.length > 0;

    } catch (error) {
      console.error('Erro na verificação de CNPJ:', error);
      return false;
    }
  }

  /**
   * Verificar se email já existe
   */
  static async checkEmailExists(email: string): Promise<boolean> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('email', email.toLowerCase())
        .limit(1);

      if (error) {
        console.error('Erro ao verificar email:', error);
        return false;
      }

      return data && data.length > 0;

    } catch (error) {
      console.error('Erro na verificação de email:', error);
      return false;
    }
  }

  /**
   * Listar todos os tenants (para administração)
   */
  static async listTenants(): Promise<any[]> {
    try {
      const { data, error } = await supabase
        .from('tenants')
        .select(`
          id,
          name,
          cnpj,
          active,
          created_at,
          profiles!inner(
            first_name,
            last_name,
            email,
            role
          )
        `)
        .eq('profiles.role', 'admin')
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Erro ao listar tenants:', error);
        return [];
      }

      return data || [];

    } catch (error) {
      console.error('Erro na listagem de tenants:', error);
      return [];
    }
  }

  /**
   * Obter estatísticas de provisioning
   */
  static async getProvisioningStats(): Promise<{
    totalTenants: number;
    activeTenants: number;
    recentProvisions: number;
  }> {
    try {
      // Total de tenants
      const { count: totalTenants } = await supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true });

      // Tenants ativos
      const { count: activeTenants } = await supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true })
        .eq('active', true);

      // Provisões recentes (últimos 7 dias)
      const sevenDaysAgo = new Date();
      sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

      const { count: recentProvisions } = await supabase
        .from('tenants')
        .select('*', { count: 'exact', head: true })
        .gte('created_at', sevenDaysAgo.toISOString());

      return {
        totalTenants: totalTenants || 0,
        activeTenants: activeTenants || 0,
        recentProvisions: recentProvisions || 0
      };

    } catch (error) {
      console.error('Erro ao obter estatísticas:', error);
      return {
        totalTenants: 0,
        activeTenants: 0,
        recentProvisions: 0
      };
    }
  }
}
