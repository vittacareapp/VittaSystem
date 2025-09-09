import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import { permissionsService } from '../lib/permissionsService';
import type {
  FinancialDashboardMetrics,
  ProfessionalFinancialSummary,
  ExportOptions
} from '../types/preInvoices';

/**
 * Serviço para relatórios financeiros e dashboards
 * Integrado com sistema de pré-faturas e retenções
 */
export class FinancialReportService {

  /**
   * Obter métricas do dashboard financeiro
   */
  async getFinancialDashboardMetrics(
    tenantId: string = CURRENT_TENANT_ID,
    currentPeriod: { start: string; end: string },
    userId: string
  ): Promise<FinancialDashboardMetrics> {
    try {
      // Verificar permissões
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'financial_reports', 'view_all'
      );

      // Período anterior (mesmo range, mas anterior)
      const periodLength = new Date(currentPeriod.end).getTime() - new Date(currentPeriod.start).getTime();
      const previousPeriodEnd = new Date(currentPeriod.start);
      previousPeriodEnd.setTime(previousPeriodEnd.getTime() - 1);
      const previousPeriodStart = new Date(previousPeriodEnd);
      previousPeriodStart.setTime(previousPeriodStart.getTime() - periodLength);

      // Buscar dados do período atual
      const currentData = await this.getPeriodMetrics(
        tenantId,
        currentPeriod.start,
        currentPeriod.end,
        canViewAll ? undefined : userId
      );

      // Buscar dados do período anterior
      const previousData = await this.getPeriodMetrics(
        tenantId,
        previousPeriodStart.toISOString().split('T')[0],
        previousPeriodEnd.toISOString().split('T')[0],
        canViewAll ? undefined : userId
      );

      // Calcular taxas de crescimento
      const revenueGrowth = this.calculateGrowthRate(
        previousData.total_revenue,
        currentData.total_revenue
      );
      
      const retainedGrowth = this.calculateGrowthRate(
        previousData.total_retained,
        currentData.total_retained
      );
      
      const netGrowth = this.calculateGrowthRate(
        previousData.total_net,
        currentData.total_net
      );
      
      const volumeGrowth = this.calculateGrowthRate(
        previousData.pre_invoices_count,
        currentData.pre_invoices_count
      );

      // Buscar distribuição por status
      const statusDistribution = await this.getStatusDistribution(
        tenantId,
        currentPeriod.start,
        currentPeriod.end,
        canViewAll ? undefined : userId
      );

      // Buscar top profissionais
      const topProfessionals = await this.getTopProfessionals(
        tenantId,
        currentPeriod.start,
        currentPeriod.end,
        canViewAll ? undefined : userId,
        5
      );

      // Buscar tendências de pagamento
      const paymentTrends = await this.getPaymentTrends(
        tenantId,
        currentPeriod.start,
        currentPeriod.end,
        canViewAll ? undefined : userId
      );

      return {
        current_period: currentData,
        previous_period: previousData,
        growth_rates: {
          revenue_growth: revenueGrowth,
          retained_growth: retainedGrowth,
          net_growth: netGrowth,
          volume_growth: volumeGrowth
        },
        status_distribution: statusDistribution,
        top_professionals: topProfessionals,
        payment_trends: paymentTrends
      };
    } catch (error) {
      console.error('Erro ao obter métricas do dashboard:', error);
      throw error;
    }
  }

  /**
   * Obter métricas de um período específico
   */
  private async getPeriodMetrics(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string
  ) {
    // Buscar cálculos de retenção do período
    let retentionQuery = supabase
      .from('retention_calculations')
      .select('gross_amount, retention_amount, net_amount, professional_id')
      .eq('tenant_id', tenantId)
      .gte('calculation_date', startDate)
      .lte('calculation_date', endDate);

    if (professionalId) {
      retentionQuery = retentionQuery.eq('professional_id', professionalId);
    }

    const { data: retentionData, error: retentionError } = await retentionQuery;
    if (retentionError) throw retentionError;

    // Buscar pré-faturas do período
    let preInvoicesQuery = supabase
      .from('professional_pre_invoices')
      .select('id, total_gross, total_retained, total_net, professional_id')
      .eq('tenant_id', tenantId)
      .gte('period_start', startDate)
      .lte('period_end', endDate);

    if (professionalId) {
      preInvoicesQuery = preInvoicesQuery.eq('professional_id', professionalId);
    }

    const { data: preInvoicesData, error: preInvoicesError } = await preInvoicesQuery;
    if (preInvoicesError) throw preInvoicesError;

    // Calcular métricas
    const totalRevenue = (retentionData || []).reduce((sum, item) => sum + item.gross_amount, 0);
    const totalRetained = (retentionData || []).reduce((sum, item) => sum + item.retention_amount, 0);
    const totalNet = (retentionData || []).reduce((sum, item) => sum + item.net_amount, 0);
    const preInvoicesCount = (preInvoicesData || []).length;
    const professionalsCount = new Set((retentionData || []).map(item => item.professional_id)).size;

    return {
      total_revenue: totalRevenue,
      total_retained: totalRetained,
      total_net: totalNet,
      pre_invoices_count: preInvoicesCount,
      professionals_count: professionalsCount
    };
  }

  /**
   * Calcular taxa de crescimento
   */
  private calculateGrowthRate(previousValue: number, currentValue: number): number {
    if (previousValue === 0) {
      return currentValue > 0 ? 100 : 0;
    }
    return ((currentValue - previousValue) / previousValue) * 100;
  }

  /**
   * Obter distribuição por status das pré-faturas
   */
  private async getStatusDistribution(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string
  ) {
    let query = supabase
      .from('professional_pre_invoices')
      .select('status, total_net')
      .eq('tenant_id', tenantId)
      .gte('period_start', startDate)
      .lte('period_end', endDate);

    if (professionalId) {
      query = query.eq('professional_id', professionalId);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Agrupar por status
    const distribution = {
      draft: { count: 0, amount: 0 },
      pending: { count: 0, amount: 0 },
      approved: { count: 0, amount: 0 },
      paid: { count: 0, amount: 0 },
      rejected: { count: 0, amount: 0 }
    };

    (data || []).forEach(item => {
      const status = item.status === 'submitted' ? 'pending' : item.status;
      if (distribution[status as keyof typeof distribution]) {
        distribution[status as keyof typeof distribution].count += 1;
        distribution[status as keyof typeof distribution].amount += item.total_net;
      }
    });

    return distribution;
  }

  /**
   * Obter top profissionais por performance
   */
  private async getTopProfessionals(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string,
    limit: number = 10
  ) {
    let query = supabase
      .from('retention_calculations')
      .select(`
        professional_id,
        gross_amount,
        net_amount,
        retention_percentage,
        profiles:professional_id (first_name, last_name)
      `)
      .eq('tenant_id', tenantId)
      .gte('calculation_date', startDate)
      .lte('calculation_date', endDate);

    if (professionalId) {
      query = query.eq('professional_id', professionalId);
      limit = 1;
    }

    const { data, error } = await query;
    if (error) throw error;

    // Agrupar por profissional
    const professionalsMap = new Map();
    
    (data || []).forEach(item => {
      const id = item.professional_id;
      if (!professionalsMap.has(id)) {
        professionalsMap.set(id, {
          professional_id: id,
          professional_name: item.profiles 
            ? `${item.profiles.first_name} ${item.profiles.last_name}`
            : 'Nome não disponível',
          total_revenue: 0,
          total_net: 0,
          retention_percentages: []
        });
      }
      
      const prof = professionalsMap.get(id);
      prof.total_revenue += item.gross_amount;
      prof.total_net += item.net_amount;
      prof.retention_percentages.push(item.retention_percentage);
    });

    // Calcular médias e ordenar
    const professionals = Array.from(professionalsMap.values())
      .map(prof => ({
        ...prof,
        retention_percentage: prof.retention_percentages.length > 0
          ? prof.retention_percentages.reduce((sum: number, val: number) => sum + val, 0) / prof.retention_percentages.length
          : 0
      }))
      .sort((a, b) => b.total_revenue - a.total_revenue)
      .slice(0, limit);

    return professionals;
  }

  /**
   * Obter tendências de pagamento ao longo do tempo
   */
  private async getPaymentTrends(
    tenantId: string,
    startDate: string,
    endDate: string,
    professionalId?: string
  ) {
    let query = supabase
      .from('retention_calculations')
      .select('calculation_date, gross_amount, net_amount, retention_amount')
      .eq('tenant_id', tenantId)
      .gte('calculation_date', startDate)
      .lte('calculation_date', endDate);

    if (professionalId) {
      query = query.eq('professional_id', professionalId);
    }

    const { data, error } = await query;
    if (error) throw error;

    // Agrupar por data
    const trendsMap = new Map();
    
    (data || []).forEach(item => {
      const date = item.calculation_date;
      if (!trendsMap.has(date)) {
        trendsMap.set(date, {
          date,
          gross_amount: 0,
          net_amount: 0,
          retained_amount: 0
        });
      }
      
      const trend = trendsMap.get(date);
      trend.gross_amount += item.gross_amount;
      trend.net_amount += item.net_amount;
      trend.retained_amount += item.retention_amount;
    });

    return Array.from(trendsMap.values())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  /**
   * Gerar relatório detalhado de um profissional
   */
  async generateProfessionalReport(
    professionalId: string,
    periodStart: string,
    periodEnd: string,
    format: 'summary' | 'detailed' = 'detailed',
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<ProfessionalFinancialSummary> {
    try {
      // Usar o método existente do preInvoiceService
      const { preInvoiceService } = await import('./preInvoiceService');
      return await preInvoiceService.getProfessionalFinancialSummary(
        professionalId,
        periodStart,
        periodEnd,
        tenantId
      );
    } catch (error) {
      console.error('Erro ao gerar relatório profissional:', error);
      throw error;
    }
  }

  /**
   * Gerar relatório consolidado do tenant
   */
  async generateConsolidatedReport(
    tenantId: string = CURRENT_TENANT_ID,
    periodStart: string,
    periodEnd: string,
    userId: string
  ) {
    try {
      // Verificar permissões
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'financial_reports', 'view_consolidated'
      );

      if (!canViewAll) {
        throw new Error('Acesso negado: sem permissão para relatórios consolidados');
      }

      // Buscar todos os profissionais
      const { data: professionals, error: profError } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, specialty_type')
        .eq('tenant_id', tenantId)
        .in('role', ['professional', 'dentist'])
        .eq('active', true);

      if (profError) throw profError;

      // Gerar relatório para cada profissional
      const professionalReports = await Promise.all(
        (professionals || []).map(async (prof) => {
          try {
            return await this.generateProfessionalReport(
              prof.id,
              periodStart,
              periodEnd,
              'summary',
              tenantId
            );
          } catch (error) {
            console.error(`Erro ao gerar relatório para profissional ${prof.id}:`, error);
            return null;
          }
        })
      );

      // Filtrar relatórios válidos
      const validReports = professionalReports.filter(report => report !== null) as ProfessionalFinancialSummary[];

      // Calcular totais consolidados
      const consolidated = {
        period: { start: periodStart, end: periodEnd },
        professionals_count: validReports.length,
        totals: {
          gross_revenue: validReports.reduce((sum, r) => sum + r.financial.gross_revenue, 0),
          total_retained: validReports.reduce((sum, r) => sum + r.financial.total_retained, 0),
          net_revenue: validReports.reduce((sum, r) => sum + r.financial.net_revenue, 0),
          total_appointments: validReports.reduce((sum, r) => sum + r.services.total_appointments, 0),
          unique_patients: new Set(validReports.flatMap(r => [])).size, // TODO: Implementar contagem única
          total_pre_invoices: validReports.reduce((sum, r) => sum + r.pre_invoices.total_count, 0),
          total_paid: validReports.reduce((sum, r) => sum + r.payments.total_paid, 0)
        },
        by_professional: validReports,
        by_specialty: this.groupBySpecialty(validReports, professionals || [])
      };

      return consolidated;
    } catch (error) {
      console.error('Erro ao gerar relatório consolidado:', error);
      throw error;
    }
  }

  /**
   * Agrupar dados por especialidade
   */
  private groupBySpecialty(
    reports: ProfessionalFinancialSummary[],
    professionals: any[]
  ) {
    const specialtyMap = new Map();
    
    reports.forEach(report => {
      const prof = professionals.find(p => p.id === report.professional_id);
      const specialty = prof?.specialty_type || 'Não especificada';
      
      if (!specialtyMap.has(specialty)) {
        specialtyMap.set(specialty, {
          specialty,
          professionals_count: 0,
          gross_revenue: 0,
          total_retained: 0,
          net_revenue: 0,
          total_appointments: 0
        });
      }
      
      const spec = specialtyMap.get(specialty);
      spec.professionals_count += 1;
      spec.gross_revenue += report.financial.gross_revenue;
      spec.total_retained += report.financial.total_retained;
      spec.net_revenue += report.financial.net_revenue;
      spec.total_appointments += report.services.total_appointments;
    });
    
    return Array.from(specialtyMap.values());
  }

  /**
   * Exportar dados para diferentes formatos
   */
  async exportToExcel(data: any, template: string): Promise<Blob> {
    // TODO: Implementar exportação para Excel usando uma biblioteca como xlsx
    throw new Error('Exportação para Excel não implementada ainda');
  }

  /**
   * Exportar dados para PDF
   */
  async exportToPDF(data: any, template: string): Promise<Blob> {
    // TODO: Implementar exportação para PDF usando uma biblioteca como jsPDF
    throw new Error('Exportação para PDF não implementada ainda');
  }

  /**
   * Exportar para CSV
   */
  exportToCSV(data: any[], headers: string[]): string {
    const csvContent = [
      headers.join(','),
      ...data.map(row => 
        headers.map(header => {
          const value = this.getNestedValue(row, header);
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        }).join(',')
      )
    ].join('\n');
    
    return csvContent;
  }

  /**
   * Obter valor aninhado de um objeto
   */
  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj) || '';
  }

  /**
   * Obter analytics de retenção
   */
  async getRetentionAnalytics(
    tenantId: string = CURRENT_TENANT_ID,
    periodStart: string,
    periodEnd: string,
    userId: string
  ) {
    try {
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'financial_reports', 'view_all'
      );

      let query = supabase
        .from('retention_calculations')
        .select('*')
        .eq('tenant_id', tenantId)
        .gte('calculation_date', periodStart)
        .lte('calculation_date', periodEnd);

      if (!canViewAll) {
        query = query.eq('professional_id', userId);
      }

      const { data, error } = await query;
      if (error) throw error;

      const calculations = data || [];

      // Analytics de retenção
      const totalCalculations = calculations.length;
      const averageRetention = totalCalculations > 0
        ? calculations.reduce((sum, calc) => sum + calc.retention_percentage, 0) / totalCalculations
        : 0;

      const retentionDistribution = calculations.reduce((acc, calc) => {
        const range = this.getRetentionRange(calc.retention_percentage);
        acc[range] = (acc[range] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);

      // Analytics por profissional
      const byProfessional = calculations.reduce((acc, calc) => {
        if (!acc[calc.professional_id]) {
          acc[calc.professional_id] = {
            calculations: 0,
            totalRetention: 0,
            totalGross: 0,
            totalNet: 0
          };
        }
        acc[calc.professional_id].calculations += 1;
        acc[calc.professional_id].totalRetention += calc.retention_amount;
        acc[calc.professional_id].totalGross += calc.gross_amount;
        acc[calc.professional_id].totalNet += calc.net_amount;
        return acc;
      }, {} as Record<string, any>);

      return {
        period: { start: periodStart, end: periodEnd },
        summary: {
          total_calculations: totalCalculations,
          average_retention_percentage: averageRetention,
          total_gross: calculations.reduce((sum, calc) => sum + calc.gross_amount, 0),
          total_retained: calculations.reduce((sum, calc) => sum + calc.retention_amount, 0),
          total_net: calculations.reduce((sum, calc) => sum + calc.net_amount, 0)
        },
        retention_distribution: retentionDistribution,
        by_professional: byProfessional
      };
    } catch (error) {
      console.error('Erro ao obter analytics de retenção:', error);
      throw error;
    }
  }

  /**
   * Obter faixa de retenção para agrupamento
   */
  private getRetentionRange(percentage: number): string {
    if (percentage < 10) return '0-10%';
    if (percentage < 20) return '10-20%';
    if (percentage < 30) return '20-30%';
    if (percentage < 40) return '30-40%';
    return '40%+';
  }

  /**
   * Análise de tendências de pagamento
   */
  async getPaymentTrendsAnalysis(
    tenantId: string = CURRENT_TENANT_ID,
    periodStart: string,
    periodEnd: string,
    userId: string
  ) {
    try {
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'financial_reports', 'view_all'
      );

      let query = supabase
        .from('professional_payables')
        .select('*')
        .eq('tenant_id', tenantId)
        .gte('created_at', periodStart)
        .lte('created_at', periodEnd);

      if (!canViewAll) {
        query = query.eq('professional_id', userId);
      }

      const { data, error } = await query;
      if (error) throw error;

      const payables = data || [];

      // Análise de tendências
      const totalPayables = payables.length;
      const paidPayables = payables.filter(p => p.status === 'paid');
      const overduePayables = payables.filter(p => p.status === 'overdue');
      
      const paymentRate = totalPayables > 0 ? (paidPayables.length / totalPayables) * 100 : 0;
      const overdueRate = totalPayables > 0 ? (overduePayables.length / totalPayables) * 100 : 0;

      // Tempo médio de pagamento
      const avgPaymentTime = paidPayables.length > 0
        ? paidPayables.reduce((sum, p) => {
            const created = new Date(p.created_at).getTime();
            const paid = new Date(p.paid_at!).getTime();
            return sum + (paid - created);
          }, 0) / paidPayables.length / (1000 * 60 * 60 * 24) // Em dias
        : 0;

      return {
        period: { start: periodStart, end: periodEnd },
        summary: {
          total_payables: totalPayables,
          paid_count: paidPayables.length,
          overdue_count: overduePayables.length,
          payment_rate_percentage: paymentRate,
          overdue_rate_percentage: overdueRate,
          average_payment_time_days: avgPaymentTime
        },
        trends: await this.calculatePaymentTrends(payables),
        by_status: this.groupPayablesByStatus(payables)
      };
    } catch (error) {
      console.error('Erro ao analisar tendências de pagamento:', error);
      throw error;
    }
  }

  /**
   * Calcular tendências de pagamento ao longo do tempo
   */
  private async calculatePaymentTrends(payables: any[]) {
    const trendsMap = new Map();
    
    payables.forEach(payable => {
      const date = payable.created_at.split('T')[0]; // YYYY-MM-DD
      if (!trendsMap.has(date)) {
        trendsMap.set(date, {
          date,
          created: 0,
          paid: 0,
          overdue: 0,
          total_amount: 0
        });
      }
      
      const trend = trendsMap.get(date);
      trend.created += 1;
      trend.total_amount += payable.amount;
      
      if (payable.status === 'paid') trend.paid += 1;
      if (payable.status === 'overdue') trend.overdue += 1;
    });
    
    return Array.from(trendsMap.values())
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  }

  /**
   * Agrupar payables por status
   */
  private groupPayablesByStatus(payables: any[]) {
    return payables.reduce((acc, payable) => {
      const status = payable.status;
      if (!acc[status]) {
        acc[status] = { count: 0, total_amount: 0 };
      }
      acc[status].count += 1;
      acc[status].total_amount += payable.amount;
      return acc;
    }, {});
  }
}

export const financialReportService = new FinancialReportService();
