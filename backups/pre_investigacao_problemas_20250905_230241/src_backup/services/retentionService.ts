import { supabase } from '../lib/supabase';
import { dataSegregation } from '../lib/dataSegregation';
import { permissionsService } from '../lib/permissionsService';

export interface RetentionRule {
  id: string;
  tenant_id: string;
  rule_type: 'service' | 'category' | 'professional' | 'clinic' | 'plan';
  target_id?: string;
  target_name?: string;
  retention_percentage: number;
  effective_from: string;
  effective_until?: string;
  is_active: boolean;
  priority: number;
  notes?: string;
}

export interface RetentionCalculation {
  id: string;
  tenant_id: string;
  appointment_id: string;
  professional_id: string;
  gross_amount: number;
  retention_percentage: number;
  retention_amount: number;
  net_amount: number;
  applied_rule_id?: string;
  calculation_date: string;
}

export interface RetentionReport {
  professional_id: string;
  professional_name: string;
  period_start: string;
  period_end: string;
  total_appointments: number;
  total_gross: number;
  total_retained: number;
  total_net: number;
  average_retention_percentage: number;
  calculations: RetentionCalculation[];
}

/**
 * Serviço de gerenciamento do sistema de retenção
 */
export class RetentionService {

  /**
   * Obter regras de retenção (com controle de permissões)
   */
  async getRetentionRules(userId: string, tenantId: string): Promise<RetentionRule[]> {
    // Verificar permissão para acessar configurações de retenção
    const canAccess = await permissionsService.canPerformOperation(
      userId, 
      'retention', 
      'view'
    );

    if (!canAccess) {
      throw new Error('Acesso negado: sem permissão para visualizar regras de retenção');
    }

    const { data, error } = await supabase
      .from('retention_rules')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('is_active', true)
      .order('priority', { ascending: true });

    if (error) throw error;
    return data || [];
  }

  /**
   * Criar regra de retenção
   */
  async createRetentionRule(
    userId: string,
    tenantId: string,
    rule: Omit<RetentionRule, 'id'>
  ): Promise<RetentionRule> {
    // Verificar permissão para criar regras
    const canCreate = await permissionsService.canPerformOperation(
      userId, 
      'retention', 
      'create'
    );

    if (!canCreate) {
      throw new Error('Acesso negado: sem permissão para criar regras de retenção');
    }

    const { data, error } = await supabase
      .from('retention_rules')
      .insert({ ...rule, tenant_id: tenantId })
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Obter cálculos de retenção por profissional (com segregação)
   */
  async getRetentionCalculationsByProfessional(
    userId: string,
    professionalId: string,
    tenantId: string,
    period: { start: string; end: string }
  ): Promise<RetentionCalculation[]> {
    // Verificar se pode acessar dados do profissional
    const canAccessOthers = await dataSegregation.canAccessOtherProfessionalData(userId, tenantId);
    
    // Se não é admin e tenta acessar dados de outro profissional
    if (!canAccessOthers && userId !== professionalId) {
      throw new Error('Acesso negado: você só pode visualizar seus próprios dados de retenção');
    }

    const { data, error } = await supabase
      .from('retention_calculations')
      .select('*')
      .eq('tenant_id', tenantId)
      .eq('professional_id', professionalId)
      .gte('calculation_date', period.start)
      .lte('calculation_date', period.end)
      .order('calculation_date', { ascending: false });

    if (error) throw error;
    return data || [];
  }

  /**
   * Gerar relatório de retenção por profissional
   */
  async generateRetentionReport(
    userId: string,
    professionalId: string,
    tenantId: string,
    period: { start: string; end: string }
  ): Promise<RetentionReport> {
    // Obter cálculos (já com verificação de permissão)
    const calculations = await this.getRetentionCalculationsByProfessional(
      userId,
      professionalId,
      tenantId,
      period
    );

    // Obter dados do profissional
    const { data: professional, error: profError } = await supabase
      .from('profiles')
      .select('first_name, last_name')
      .eq('id', professionalId)
      .single();

    if (profError) throw profError;

    // Calcular totais
    const totalAppointments = calculations.length;
    const totalGross = calculations.reduce((sum, calc) => sum + calc.gross_amount, 0);
    const totalRetained = calculations.reduce((sum, calc) => sum + calc.retention_amount, 0);
    const totalNet = calculations.reduce((sum, calc) => sum + calc.net_amount, 0);
    const averageRetentionPercentage = totalAppointments > 0 
      ? calculations.reduce((sum, calc) => sum + calc.retention_percentage, 0) / totalAppointments
      : 0;

    return {
      professional_id: professionalId,
      professional_name: `${professional.first_name} ${professional.last_name}`,
      period_start: period.start,
      period_end: period.end,
      total_appointments: totalAppointments,
      total_gross: totalGross,
      total_retained: totalRetained,
      total_net: totalNet,
      average_retention_percentage: averageRetentionPercentage,
      calculations
    };
  }

  /**
   * Calcular retenção para um agendamento específico
   */
  async calculateRetentionForAppointment(
    userId: string,
    appointmentId: string,
    tenantId: string
  ): Promise<RetentionCalculation> {
    // Verificar permissão
    const canExecute = await permissionsService.canPerformOperation(
      userId, 
      'retention', 
      'execute'
    );

    if (!canExecute) {
      throw new Error('Acesso negado: sem permissão para executar cálculos de retenção');
    }

    // Obter dados do agendamento
    const { data: appointment, error: appError } = await supabase
      .from('appointments')
      .select('*, professional:profiles(*)')
      .eq('id', appointmentId)
      .eq('tenant_id', tenantId)
      .single();

    if (appError) throw appError;
    if (!appointment) throw new Error('Agendamento não encontrado');

    // Buscar regras aplicáveis (por prioridade)
    const rules = await this.getRetentionRules(userId, tenantId);
    
    // Aplicar regra com maior prioridade
    let applicableRule = rules.find(rule => 
      rule.rule_type === 'professional' && rule.target_id === appointment.dentist_id
    );

    if (!applicableRule) {
      applicableRule = rules.find(rule => 
        rule.rule_type === 'category' && 
        rule.target_name?.includes(appointment.professional?.specialty_type)
      );
    }

    if (!applicableRule) {
      applicableRule = rules.find(rule => rule.rule_type === 'clinic');
    }

    const retentionPercentage = applicableRule?.retention_percentage || 20; // Fallback 20%
    const retentionAmount = appointment.price * (retentionPercentage / 100);
    const netAmount = appointment.price - retentionAmount;

    // Criar ou atualizar cálculo
    const calculationData = {
      tenant_id: tenantId,
      appointment_id: appointmentId,
      professional_id: appointment.dentist_id,
      gross_amount: appointment.price,
      retention_percentage: retentionPercentage,
      retention_amount: retentionAmount,
      net_amount: netAmount,
      applied_rule_id: applicableRule?.id,
      calculation_date: new Date().toISOString().split('T')[0]
    };

    const { data, error } = await supabase
      .from('retention_calculations')
      .upsert(calculationData)
      .select()
      .single();

    if (error) throw error;
    return data;
  }

  /**
   * Obter dashboard de retenção (dados agregados)
   */
  async getRetentionDashboard(userId: string, tenantId: string) {
    // Verificar permissão
    const canView = await permissionsService.canPerformOperation(
      userId, 
      'retention', 
      'view'
    );

    if (!canView) {
      throw new Error('Acesso negado: sem permissão para visualizar dashboard de retenção');
    }

    // Se não é admin, só pode ver seus próprios dados
    const canAccessAll = await dataSegregation.canAccessOtherProfessionalData(userId, tenantId);
    
    let query = supabase
      .from('retention_calculations')
      .select('*')
      .eq('tenant_id', tenantId);

    if (!canAccessAll) {
      query = query.eq('professional_id', userId);
    }

    const { data: calculations, error } = await query;
    
    if (error) throw error;

    // Calcular métricas agregadas
    const totalCalculations = calculations?.length || 0;
    const totalGross = calculations?.reduce((sum, calc) => sum + calc.gross_amount, 0) || 0;
    const totalRetained = calculations?.reduce((sum, calc) => sum + calc.retention_amount, 0) || 0;
    const totalNet = calculations?.reduce((sum, calc) => sum + calc.net_amount, 0) || 0;
    const averageRetention = totalCalculations > 0 
      ? calculations.reduce((sum, calc) => sum + calc.retention_percentage, 0) / totalCalculations
      : 0;

    return {
      total_calculations: totalCalculations,
      total_gross: totalGross,
      total_retained: totalRetained,
      total_net: totalNet,
      average_retention_percentage: averageRetention,
      calculations: calculations || []
    };
  }
}

export const retentionService = new RetentionService();
