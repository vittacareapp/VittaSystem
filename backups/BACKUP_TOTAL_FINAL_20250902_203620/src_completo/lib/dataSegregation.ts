import { supabase } from './supabase';

/**
 * Serviço de segregação de dados por profissional
 * Garante que cada usuário acesse apenas seus próprios dados
 */
export class DataSegregationService {
  
  /**
   * Filtrar pacientes por profissional
   * Profissionais veem apenas pacientes que atenderam
   */
  async getPatientsByProfessional(professionalId: string, tenantId: string) {
    // Buscar pacientes através dos agendamentos do profissional
    const { data: appointments } = await supabase
      .from('appointments')
      .select('patient_id')
      .eq('tenant_id', tenantId)
      .eq('dentist_id', professionalId);

    if (!appointments || appointments.length === 0) {
      return { data: [], error: null };
    }

    const patientIds = appointments.map(a => a.patient_id);

    return await supabase
      .from('patients')
      .select('*')
      .eq('tenant_id', tenantId)
      .in('id', patientIds);
  }

  /**
   * Filtrar agendamentos por profissional
   * Cada profissional vê apenas sua própria agenda
   */
  async getAppointmentsByProfessional(professionalId: string, tenantId: string) {
    return await supabase
      .from('appointments')
      .select('*, patients(*), profiles(*)')
      .eq('tenant_id', tenantId)
      .eq('dentist_id', professionalId)
      .order('start_time', { ascending: true });
  }

  /**
   * Relatórios de retenção individuais por profissional
   * Cada profissional vê apenas seus próprios cálculos
   */
  async getRetentionReportByProfessional(
    professionalId: string, 
    tenantId: string, 
    period: { start: string; end: string }
  ) {
    return await supabase
      .from('retention_calculations')
      .select(`
        *,
        appointments:appointment_id (
          start_time,
          title,
          patients:patient_id (first_name, last_name)
        )
      `)
      .eq('tenant_id', tenantId)
      .eq('professional_id', professionalId)
      .gte('calculation_date', period.start)
      .lte('calculation_date', period.end)
      .order('calculation_date', { ascending: false });
  }

  /**
   * Verificar se usuário tem permissão para acessar dados de outro profissional
   */
  async canAccessOtherProfessionalData(userId: string, tenantId: string): Promise<boolean> {
    const { data: user } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', userId)
      .eq('tenant_id', tenantId)
      .single();

    return user?.role === 'owner' || user?.role === 'admin';
  }

  /**
   * Obter permissões do usuário para um módulo específico
   */
  async getUserModulePermissions(userId: string, moduleCode: string) {
    const { data: permissions } = await supabase
      .from('user_access_assignments')
      .select(`
        access_profiles:access_profile_id (
          profile_permissions (
            is_granted,
            conditions,
            module_operations (code, operation_type),
            system_modules (code)
          )
        )
      `)
      .eq('user_id', userId)
      .eq('is_active', true);

    if (!permissions) return [];

    // Filtrar permissões para o módulo específico
    const modulePermissions = permissions
      .flatMap(p => p.access_profiles?.profile_permissions || [])
      .filter(perm => perm.system_modules?.code === moduleCode);

    return modulePermissions;
  }

  /**
   * Verificar se usuário tem permissão específica
   */
  async hasPermission(
    userId: string, 
    moduleCode: string, 
    operation: string
  ): Promise<boolean> {
    const permissions = await this.getUserModulePermissions(userId, moduleCode);
    
    return permissions.some(perm => 
      perm.module_operations?.code === operation && 
      perm.is_granted === true
    );
  }
}

export const dataSegregation = new DataSegregationService();
