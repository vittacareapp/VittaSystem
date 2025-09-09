// Result Center Service - Multi-tenant Enterprise
// Backend service for managing result centers and cost centers
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

import { supabase } from '../lib/supabase';
import { permissionsService } from '../lib/permissionsService';
import type {
  ResultCenter,
  ServiceClassificationRule,
  ResultCenterMetrics,
  ResultCenterFilters,
  CreateResultCenterRequest,
  UpdateResultCenterRequest,
  ResultCenterDashboardMetrics,
  defaultResultCenterTemplates
} from '../types/resultCenter';

export class ResultCenterService {
  private readonly CURRENT_TENANT_ID = '00000000-0000-0000-0000-000000000001';

  /**
   * Get all result centers with filters
   */
  async getResultCenters(
    filters: ResultCenterFilters = {},
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID,
    limit: number = 100,
    offset: number = 0
  ): Promise<{ data: ResultCenter[]; count: number }> {
    try {
      // Check permissions
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'result_centers', 'view_all'
      );

      let query = supabase
        .from('result_centers')
        .select(`
          *,
          manager:profiles!result_centers_manager_id_fkey (
            id, first_name, last_name, email, specialty_type
          ),
          revenue_account:chart_of_accounts!result_centers_revenue_account_id_fkey (
            id, code, name
          ),
          cost_account:chart_of_accounts!result_centers_cost_account_id_fkey (
            id, code, name
          )
        `, { count: 'exact' })
        .eq('tenant_id', tenantId)
        .order('name', { ascending: true })
        .range(offset, offset + limit - 1);

      // Apply filters
      if (filters.specialty) {
        query = query.eq('specialty', filters.specialty);
      }
      
      if (filters.active !== undefined) {
        query = query.eq('active', filters.active);
      }
      
      if (filters.is_cost_center !== undefined) {
        query = query.eq('is_cost_center', filters.is_cost_center);
      }
      
      if (filters.is_profit_center !== undefined) {
        query = query.eq('is_profit_center', filters.is_profit_center);
      }
      
      if (filters.manager_id) {
        query = query.eq('manager_id', filters.manager_id);
      }
      
      if (filters.tuss_category) {
        query = query.eq('tuss_category', filters.tuss_category);
      }
      
      if (filters.search_term) {
        query = query.or(`name.ilike.%${filters.search_term}%,code.ilike.%${filters.search_term}%,description.ilike.%${filters.search_term}%`);
      }

      const { data, error, count } = await query;

      if (error) throw error;

      return {
        data: data as ResultCenter[],
        count: count || 0
      };
    } catch (error) {
      console.error('Error fetching result centers:', error);
      throw new Error('Erro ao buscar centros de resultado');
    }
  }

  /**
   * Get result center by ID
   */
  async getResultCenterById(
    id: string,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenter> {
    try {
      const { data, error } = await supabase
        .from('result_centers')
        .select(`
          *,
          manager:profiles!result_centers_manager_id_fkey (
            id, first_name, last_name, email, specialty_type
          ),
          revenue_account:chart_of_accounts!result_centers_revenue_account_id_fkey (
            id, code, name
          ),
          cost_account:chart_of_accounts!result_centers_cost_account_id_fkey (
            id, code, name
          )
        `)
        .eq('id', id)
        .eq('tenant_id', tenantId)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Centro de resultado não encontrado');

      return data as ResultCenter;
    } catch (error) {
      console.error('Error fetching result center:', error);
      throw error;
    }
  }

  /**
   * Create new result center
   */
  async createResultCenter(
    request: CreateResultCenterRequest,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenter> {
    try {
      // Check permissions
      const canCreate = await permissionsService.canPerformOperation(
        userId, 'result_centers', 'create'
      );
      
      if (!canCreate) {
        throw new Error('Sem permissão para criar centros de resultado');
      }

      // Validate unique code within tenant
      const { data: existingCenter } = await supabase
        .from('result_centers')
        .select('id')
        .eq('tenant_id', tenantId)
        .eq('code', request.code)
        .single();

      if (existingCenter) {
        throw new Error(`Código ${request.code} já está em uso`);
      }

      // Create result center
      const resultCenterData = {
        tenant_id: tenantId,
        name: request.name,
        code: request.code,
        description: request.description,
        specialty: request.specialty,
        tuss_category: request.tuss_category,
        tuss_subcategory: request.tuss_subcategory,
        revenue_account_id: request.revenue_account_id,
        cost_account_id: request.cost_account_id,
        profit_margin_target: request.profit_margin_target || 0,
        manager_id: request.manager_id,
        responsible_professional_ids: request.responsible_professional_ids || [],
        is_cost_center: request.is_cost_center,
        is_profit_center: request.is_profit_center,
        cost_allocation_method: request.cost_allocation_method || 'direct',
        service_classification_rules: [],
        active: true,
        is_default: false
      };

      const { data: createdCenter, error: centerError } = await supabase
        .from('result_centers')
        .insert([resultCenterData])
        .select()
        .single();

      if (centerError) throw centerError;

      // Create classification rules if provided
      if (request.service_classification_rules && request.service_classification_rules.length > 0) {
        const rules = request.service_classification_rules.map(rule => ({
          result_center_id: createdCenter.id,
          tenant_id: tenantId,
          ...rule,
          active: true
        }));

        const { error: rulesError } = await supabase
          .from('service_classification_rules')
          .insert(rules);

        if (rulesError) {
          console.error('Error creating classification rules:', rulesError);
          // Don't throw here, center was created successfully
        }
      }

      return await this.getResultCenterById(createdCenter.id, userId, tenantId);
    } catch (error) {
      console.error('Error creating result center:', error);
      throw error;
    }
  }

  /**
   * Update result center
   */
  async updateResultCenter(
    request: UpdateResultCenterRequest,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenter> {
    try {
      // Check permissions
      const canUpdate = await permissionsService.canPerformOperation(
        userId, 'result_centers', 'edit'
      );
      
      if (!canUpdate) {
        throw new Error('Sem permissão para editar centros de resultado');
      }

      // Validate unique code if changed
      if (request.code) {
        const { data: existingCenter } = await supabase
          .from('result_centers')
          .select('id')
          .eq('tenant_id', tenantId)
          .eq('code', request.code)
          .neq('id', request.id)
          .single();

        if (existingCenter) {
          throw new Error(`Código ${request.code} já está em uso`);
        }
      }

      const updateData = {
        ...request,
        updated_at: new Date().toISOString()
      };

      delete updateData.id; // Remove id from update data

      const { data, error } = await supabase
        .from('result_centers')
        .update(updateData)
        .eq('id', request.id)
        .eq('tenant_id', tenantId)
        .select()
        .single();

      if (error) throw error;
      if (!data) throw new Error('Centro de resultado não encontrado');

      return await this.getResultCenterById(request.id, userId, tenantId);
    } catch (error) {
      console.error('Error updating result center:', error);
      throw error;
    }
  }

  /**
   * Delete result center
   */
  async deleteResultCenter(
    id: string,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<boolean> {
    try {
      // Check permissions
      const canDelete = await permissionsService.canPerformOperation(
        userId, 'result_centers', 'delete'
      );
      
      if (!canDelete) {
        throw new Error('Sem permissão para excluir centros de resultado');
      }

      // Check if center is being used
      const { data: appointments } = await supabase
        .from('appointments')
        .select('id')
        .eq('result_center_id', id)
        .limit(1);

      if (appointments && appointments.length > 0) {
        throw new Error('Centro de resultado não pode ser excluído pois possui agendamentos vinculados');
      }

      const { error } = await supabase
        .from('result_centers')
        .delete()
        .eq('id', id)
        .eq('tenant_id', tenantId);

      if (error) throw error;

      return true;
    } catch (error) {
      console.error('Error deleting result center:', error);
      throw error;
    }
  }

  /**
   * Get result centers by specialty
   */
  async getResultCentersBySpecialty(
    specialty: string,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenter[]> {
    const { data } = await this.getResultCenters(
      { specialty, active: true },
      userId,
      tenantId,
      100,
      0
    );
    return data;
  }

  /**
   * Auto-classify service to result center
   */
  async autoClassifyService(
    serviceData: {
      tuss_code?: string;
      service_name?: string;
      specialty?: string;
      procedure_type?: string;
    },
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenter | null> {
    try {
      // Get classification rules ordered by priority
      const { data: rules, error } = await supabase
        .from('service_classification_rules')
        .select(`
          *,
          result_center:result_centers (*)
        `)
        .eq('tenant_id', tenantId)
        .eq('active', true)
        .order('priority', { ascending: false });

      if (error) throw error;
      if (!rules || rules.length === 0) return null;

      // Check each rule for match
      for (const rule of rules) {
        let isMatch = false;

        switch (rule.rule_type) {
          case 'tuss_code':
            if (serviceData.tuss_code) {
              isMatch = this.checkCriteriaMatch(serviceData.tuss_code, rule.criteria_value, rule.criteria_operator);
            }
            break;
          
          case 'service_name':
            if (serviceData.service_name) {
              isMatch = this.checkCriteriaMatch(serviceData.service_name.toLowerCase(), rule.criteria_value.toLowerCase(), rule.criteria_operator);
            }
            break;
          
          case 'specialty':
            if (serviceData.specialty) {
              isMatch = this.checkCriteriaMatch(serviceData.specialty, rule.criteria_value, rule.criteria_operator);
            }
            break;
          
          case 'procedure_type':
            if (serviceData.procedure_type) {
              isMatch = this.checkCriteriaMatch(serviceData.procedure_type, rule.criteria_value, rule.criteria_operator);
            }
            break;
        }

        if (isMatch && rule.result_center) {
          return rule.result_center as ResultCenter;
        }
      }

      return null;
    } catch (error) {
      console.error('Error auto-classifying service:', error);
      return null;
    }
  }

  /**
   * Helper method to check criteria match
   */
  private checkCriteriaMatch(
    value: string,
    criteria: string,
    operator: ServiceClassificationRule['criteria_operator']
  ): boolean {
    switch (operator) {
      case 'equals':
        return value === criteria;
      case 'contains':
        return value.includes(criteria);
      case 'starts_with':
        return value.startsWith(criteria);
      case 'regex':
        try {
          const regex = new RegExp(criteria, 'i');
          return regex.test(value);
        } catch {
          return false;
        }
      default:
        return false;
    }
  }

  /**
   * Get result center metrics
   */
  async getResultCenterMetrics(
    resultCenterId: string,
    periodStart: string,
    periodEnd: string,
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenterMetrics> {
    try {
      // This would integrate with appointments, invoices, and cost tracking
      // For now, return mock data structure
      const metrics: ResultCenterMetrics = {
        result_center_id: resultCenterId,
        period_start: periodStart,
        period_end: periodEnd,
        total_revenue: 0,
        revenue_by_service: [],
        total_costs: 0,
        direct_costs: 0,
        indirect_costs: 0,
        cost_by_category: [],
        gross_profit: 0,
        profit_margin: 0,
        target_margin: 0,
        variance: 0,
        appointments_count: 0,
        average_appointment_value: 0,
        professional_utilization: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      return metrics;
    } catch (error) {
      console.error('Error getting result center metrics:', error);
      throw error;
    }
  }

  /**
   * Get dashboard metrics
   */
  async getDashboardMetrics(
    userId: string,
    tenantId: string = this.CURRENT_TENANT_ID
  ): Promise<ResultCenterDashboardMetrics> {
    try {
      const { data: centers } = await this.getResultCenters({}, userId, tenantId, 1000, 0);
      
      const metrics: ResultCenterDashboardMetrics = {
        total_centers: centers.length,
        active_centers: centers.filter(c => c.active).length,
        cost_centers: centers.filter(c => c.is_cost_center).length,
        profit_centers: centers.filter(c => c.is_profit_center).length,
        total_revenue: 0,
        total_costs: 0,
        overall_profit_margin: 0,
        top_profitable_centers: [],
        specialty_distribution: this.calculateSpecialtyDistribution(centers),
        period_comparison: {
          current_period: {
            start: '',
            end: '',
            revenue: 0,
            costs: 0,
            margin: 0
          },
          previous_period: {
            start: '',
            end: '',
            revenue: 0,
            costs: 0,
            margin: 0
          },
          growth_rates: {
            revenue_growth: 0,
            cost_growth: 0,
            margin_improvement: 0
          }
        },
        alerts: []
      };

      return metrics;
    } catch (error) {
      console.error('Error getting dashboard metrics:', error);
      throw error;
    }
  }

  /**
   * Calculate specialty distribution
   */
  private calculateSpecialtyDistribution(centers: ResultCenter[]) {
    const distribution = new Map();
    
    centers.forEach(center => {
      const existing = distribution.get(center.specialty) || {
        specialty: center.specialty,
        centers_count: 0,
        total_revenue: 0,
        average_margin: 0
      };
      
      existing.centers_count++;
      distribution.set(center.specialty, existing);
    });
    
    return Array.from(distribution.values());
  }

  /**
   * Seed default result centers for new tenant
   */
  async seedDefaultResultCenters(
    tenantId: string,
    workspaceId?: string
  ): Promise<ResultCenter[]> {
    try {
      const createdCenters: ResultCenter[] = [];

      for (const template of defaultResultCenterTemplates) {
        const centerData = {
          tenant_id: tenantId,
          workspace_id: workspaceId,
          name: template.name,
          code: template.code,
          description: template.description,
          specialty: template.specialty,
          tuss_category: template.tuss_category,
          tuss_subcategory: template.tuss_subcategory,
          is_cost_center: template.is_cost_center,
          is_profit_center: template.is_profit_center,
          profit_margin_target: template.profit_margin_target,
          cost_allocation_method: 'direct' as const,
          service_classification_rules: [],
          active: true,
          is_default: true
        };

        const { data: createdCenter, error } = await supabase
          .from('result_centers')
          .insert([centerData])
          .select()
          .single();

        if (error) {
          console.error(`Error creating default center ${template.name}:`, error);
          continue;
        }

        // Create classification rules
        if (template.service_classification_rules.length > 0) {
          const rules = template.service_classification_rules.map(rule => ({
            result_center_id: createdCenter.id,
            tenant_id: tenantId,
            ...rule,
            active: true
          }));

          const { error: rulesError } = await supabase
            .from('service_classification_rules')
            .insert(rules);

          if (rulesError) {
            console.error(`Error creating rules for ${template.name}:`, rulesError);
          }
        }

        createdCenters.push(createdCenter);
      }

      return createdCenters;
    } catch (error) {
      console.error('Error seeding default result centers:', error);
      throw error;
    }
  }
}

export const resultCenterService = new ResultCenterService();
