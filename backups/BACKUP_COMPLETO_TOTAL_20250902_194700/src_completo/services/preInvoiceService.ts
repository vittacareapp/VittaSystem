import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import { retentionService } from './retentionService';
import { permissionsService } from '../lib/permissionsService';
import type {
  ProfessionalPreInvoice,
  ProfessionalPreInvoiceItem,
  ProfessionalPayable,
  PreInvoiceFilters,
  PreInvoiceMetrics,
  CreatePreInvoiceRequest,
  ApprovalActionRequest,
  BulkApprovalRequest,
  PreInvoiceApprovalHistory,
  ProfessionalFinancialSummary,
  PaymentIntegrationData
} from '../types/preInvoices';

/**
 * Serviço para gestão completa de pré-faturas profissionais
 * Integra com sistema de retenção e contas a pagar
 */
export class PreInvoiceService {

  /**
   * Gerar pré-fatura automaticamente baseada nas retenções do período
   */
  async generatePreInvoice(
    request: CreatePreInvoiceRequest,
    userId: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<ProfessionalPreInvoice> {
    try {
      // Verificar permissão para criar pré-faturas
      const canCreate = await permissionsService.canPerformOperation(
        userId, 'pre_invoices', 'create'
      );
      
      if (!canCreate) {
        throw new Error('Acesso negado: sem permissão para criar pré-faturas');
      }

      // Obter cálculos de retenção do período
      let retentionCalculations;
      
      if (request.retention_calculation_ids?.length) {
        // Usar IDs específicos fornecidos
        const { data, error } = await supabase
          .from('retention_calculations')
          .select('*')
          .in('id', request.retention_calculation_ids)
          .eq('tenant_id', tenantId)
          .eq('professional_id', request.professional_id);
          
        if (error) throw error;
        retentionCalculations = data;
      } else {
        // Buscar todos os cálculos do período
        const { data, error } = await supabase
          .from('retention_calculations')
          .select('*')
          .eq('tenant_id', tenantId)
          .eq('professional_id', request.professional_id)
          .gte('calculation_date', request.period_start)
          .lte('calculation_date', request.period_end);
          
        if (error) throw error;
        retentionCalculations = data;
      }

      if (!retentionCalculations?.length) {
        throw new Error('Nenhum cálculo de retenção encontrado para o período especificado');
      }

      // Calcular totais
      const totalGross = retentionCalculations.reduce((sum, calc) => sum + calc.gross_amount, 0);
      const totalRetained = retentionCalculations.reduce((sum, calc) => sum + calc.retention_amount, 0);
      const totalNet = retentionCalculations.reduce((sum, calc) => sum + calc.net_amount, 0);

      // Criar pré-fatura principal
      const { data: preInvoice, error: preInvoiceError } = await supabase
        .from('professional_pre_invoices')
        .insert({
          tenant_id: tenantId,
          professional_id: request.professional_id,
          period_start: request.period_start,
          period_end: request.period_end,
          total_gross: totalGross,
          total_retained: totalRetained,
          total_net: totalNet,
          status: 'draft',
          notes: request.notes
        })
        .select()
        .single();

      if (preInvoiceError) throw preInvoiceError;

      // Criar itens da pré-fatura
      const items = await Promise.all(
        retentionCalculations.map(async (calc) => {
          // Buscar dados do agendamento para obter informações do serviço e paciente
          const { data: appointment } = await supabase
            .from('appointments')
            .select('title, patients(first_name, last_name)')
            .eq('id', calc.appointment_id)
            .single();

          return {
            pre_invoice_id: preInvoice.id,
            retention_calculation_id: calc.id,
            appointment_date: calc.calculation_date,
            service_name: appointment?.title || 'Serviço não especificado',
            patient_name: appointment?.patients 
              ? `${appointment.patients.first_name} ${appointment.patients.last_name}` 
              : 'Paciente não identificado',
            gross_amount: calc.gross_amount,
            retention_amount: calc.retention_amount,
            net_amount: calc.net_amount
          };
        })
      );

      const { error: itemsError } = await supabase
        .from('professional_pre_invoice_items')
        .insert(items);

      if (itemsError) throw itemsError;

      // Registrar no histórico
      await this.logApprovalHistory(
        preInvoice.id,
        'submitted',
        userId,
        'Pré-fatura criada automaticamente',
        'draft',
        'draft',
        tenantId
      );

      // Retornar pré-fatura completa
      return await this.getPreInvoiceById(preInvoice.id, tenantId);

    } catch (error) {
      console.error('Erro ao gerar pré-fatura:', error);
      throw error;
    }
  }

  /**
   * Submeter pré-fatura para aprovação
   */
  async submitForApproval(
    preInvoiceId: string,
    userId: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<boolean> {
    try {
      // Verificar se o usuário pode submeter esta pré-fatura
      const preInvoice = await this.getPreInvoiceById(preInvoiceId, tenantId);
      
      if (preInvoice.professional_id !== userId) {
        // Verificar se é admin
        const canManage = await permissionsService.canPerformOperation(
          userId, 'pre_invoices', 'manage_all'
        );
        
        if (!canManage) {
          throw new Error('Acesso negado: você só pode submeter suas próprias pré-faturas');
        }
      }

      if (preInvoice.status !== 'draft') {
        throw new Error('Apenas pré-faturas em rascunho podem ser submetidas para aprovação');
      }

      // Atualizar status
      const { error } = await supabase
        .from('professional_pre_invoices')
        .update({
          status: 'submitted',
          submitted_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .eq('id', preInvoiceId)
        .eq('tenant_id', tenantId);

      if (error) throw error;

      // Registrar no histórico
      await this.logApprovalHistory(
        preInvoiceId,
        'submitted',
        userId,
        'Pré-fatura submetida para aprovação',
        'draft',
        'submitted',
        tenantId
      );

      return true;
    } catch (error) {
      console.error('Erro ao submeter pré-fatura:', error);
      throw error;
    }
  }

  /**
   * Aprovar pré-fatura
   */
  async approvePreInvoice(
    request: ApprovalActionRequest,
    approvedBy: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<boolean> {
    try {
      // Verificar permissão de aprovação
      const canApprove = await permissionsService.canPerformOperation(
        approvedBy, 'pre_invoices', 'approve'
      );
      
      if (!canApprove) {
        throw new Error('Acesso negado: sem permissão para aprovar pré-faturas');
      }

      const preInvoice = await this.getPreInvoiceById(request.pre_invoice_id, tenantId);
      
      if (!['submitted', 'under_review'].includes(preInvoice.status)) {
        throw new Error('Apenas pré-faturas submetidas ou em revisão podem ser aprovadas');
      }

      // Atualizar status da pré-fatura
      const { error } = await supabase
        .from('professional_pre_invoices')
        .update({
          status: 'approved',
          approved_at: new Date().toISOString(),
          approved_by: approvedBy,
          approval_comments: request.comments,
          updated_at: new Date().toISOString()
        })
        .eq('id', request.pre_invoice_id)
        .eq('tenant_id', tenantId);

      if (error) throw error;

      // Registrar no histórico
      await this.logApprovalHistory(
        request.pre_invoice_id,
        'approved',
        approvedBy,
        request.comments || 'Pré-fatura aprovada',
        preInvoice.status,
        'approved',
        tenantId
      );

      // Criar entrada no contas a pagar automaticamente
      await this.createPayableFromPreInvoice(request.pre_invoice_id, tenantId);

      return true;
    } catch (error) {
      console.error('Erro ao aprovar pré-fatura:', error);
      throw error;
    }
  }

  /**
   * Rejeitar pré-fatura
   */
  async rejectPreInvoice(
    request: ApprovalActionRequest,
    rejectedBy: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<boolean> {
    try {
      // Verificar permissão de aprovação (quem aprova pode rejeitar)
      const canApprove = await permissionsService.canPerformOperation(
        rejectedBy, 'pre_invoices', 'approve'
      );
      
      if (!canApprove) {
        throw new Error('Acesso negado: sem permissão para rejeitar pré-faturas');
      }

      const preInvoice = await this.getPreInvoiceById(request.pre_invoice_id, tenantId);
      
      if (!['submitted', 'under_review'].includes(preInvoice.status)) {
        throw new Error('Apenas pré-faturas submetidas ou em revisão podem ser rejeitadas');
      }

      // Atualizar status
      const { error } = await supabase
        .from('professional_pre_invoices')
        .update({
          status: 'rejected',
          rejected_at: new Date().toISOString(),
          rejected_by: rejectedBy,
          rejection_reason: request.comments || 'Rejeitada pelo aprovador',
          updated_at: new Date().toISOString()
        })
        .eq('id', request.pre_invoice_id)
        .eq('tenant_id', tenantId);

      if (error) throw error;

      // Registrar no histórico
      await this.logApprovalHistory(
        request.pre_invoice_id,
        'rejected',
        rejectedBy,
        request.comments || 'Pré-fatura rejeitada',
        preInvoice.status,
        'rejected',
        tenantId
      );

      return true;
    } catch (error) {
      console.error('Erro ao rejeitar pré-fatura:', error);
      throw error;
    }
  }

  /**
   * Obter pré-fatura por ID com dados completos
   */
  async getPreInvoiceById(
    preInvoiceId: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<ProfessionalPreInvoice> {
    try {
      const { data, error } = await supabase
        .from('professional_pre_invoices')
        .select(`
          *,
          professional:profiles (
            id, first_name, last_name, email, specialty_type
          ),
          approver:approved_by (
            id, first_name, last_name, email
          ),
          items:professional_pre_invoice_items (
            id, retention_calculation_id, appointment_date,
            service_name, patient_name, gross_amount,
            retention_amount, net_amount, created_at
          )
        `)
        .eq('id', preInvoiceId)
        .eq('tenant_id', tenantId)
        .single();

      if (error) throw error;
      if (!data) throw new Error('Pré-fatura não encontrada');

      return data as ProfessionalPreInvoice;
    } catch (error) {
      console.error('Erro ao buscar pré-fatura:', error);
      throw error;
    }
  }

  /**
   * Listar pré-faturas com filtros
   */
  async getPreInvoices(
    filters: PreInvoiceFilters = {},
    userId: string,
    tenantId: string = CURRENT_TENANT_ID,
    limit: number = 100,
    offset: number = 0
  ): Promise<{ data: ProfessionalPreInvoice[]; count: number }> {
    try {
      // Verificar se pode ver todas as pré-faturas ou apenas as suas
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'pre_invoices', 'view_all'
      );

      let query = supabase
        .from('professional_pre_invoices')
        .select(`
          *,
          professional:profiles (
            id, first_name, last_name, email, specialty_type
          ),
          approver:approved_by (
            id, first_name, last_name, email
          )
        `, { count: 'exact' })
        .eq('tenant_id', tenantId);

      // Se não pode ver todas, filtrar apenas as suas
      if (!canViewAll) {
        query = query.eq('professional_id', userId);
      }

      // Aplicar filtros
      if (filters.professional_id) {
        query = query.eq('professional_id', filters.professional_id);
      }
      
      if (filters.status) {
        query = query.eq('status', filters.status);
      }
      
      if (filters.period_start) {
        query = query.gte('period_start', filters.period_start);
      }
      
      if (filters.period_end) {
        query = query.lte('period_end', filters.period_end);
      }
      
      if (filters.created_start) {
        query = query.gte('created_at', filters.created_start);
      }
      
      if (filters.created_end) {
        query = query.lte('created_at', filters.created_end);
      }
      
      if (filters.min_amount) {
        query = query.gte('total_net', filters.min_amount);
      }
      
      if (filters.max_amount) {
        query = query.lte('total_net', filters.max_amount);
      }

      // Ordenação e paginação
      query = query
        .order('created_at', { ascending: false })
        .range(offset, offset + limit - 1);

      const { data, error, count } = await query;

      if (error) throw error;

      return { data: data || [], count: count || 0 };
    } catch (error) {
      console.error('Erro ao listar pré-faturas:', error);
      throw error;
    }
  }

  /**
   * Obter métricas das pré-faturas
   */
  async getPreInvoiceMetrics(
    userId: string,
    tenantId: string = CURRENT_TENANT_ID,
    professionalId?: string
  ): Promise<PreInvoiceMetrics> {
    try {
      const canViewAll = await permissionsService.canPerformOperation(
        userId, 'pre_invoices', 'view_all'
      );

      let query = supabase
        .from('professional_pre_invoices')
        .select('*')
        .eq('tenant_id', tenantId);

      // Filtrar por profissional se especificado ou se não pode ver todas
      if (professionalId) {
        query = query.eq('professional_id', professionalId);
      } else if (!canViewAll) {
        query = query.eq('professional_id', userId);
      }

      const { data, error } = await query;

      if (error) throw error;

      const preInvoices = data || [];

      // Calcular métricas
      const totalPreInvoices = preInvoices.length;
      const totalGrossAmount = preInvoices.reduce((sum, pi) => sum + pi.total_gross, 0);
      const totalRetainedAmount = preInvoices.reduce((sum, pi) => sum + pi.total_retained, 0);
      const totalNetAmount = preInvoices.reduce((sum, pi) => sum + pi.total_net, 0);

      // Métricas por status
      const pendingApproval = preInvoices.filter(pi => pi.status === 'submitted');
      const approved = preInvoices.filter(pi => pi.status === 'approved');
      const rejected = preInvoices.filter(pi => pi.status === 'rejected');
      const paid = preInvoices.filter(pi => pi.status === 'paid');

      // Calcular tempo médio de processamento
      const processedInvoices = preInvoices.filter(pi => pi.approved_at || pi.rejected_at);
      const averageProcessingTime = processedInvoices.length > 0 
        ? processedInvoices.reduce((sum, pi) => {
            const submitTime = new Date(pi.submitted_at || pi.created_at).getTime();
            const processTime = new Date(pi.approved_at || pi.rejected_at!).getTime();
            return sum + (processTime - submitTime);
          }, 0) / processedInvoices.length / (1000 * 60 * 60) // Em horas
        : 0;

      // Contas em atraso (mais de 30 dias da aprovação sem pagamento)
      const overdueThreshold = new Date();
      overdueThreshold.setDate(overdueThreshold.getDate() - 30);
      const overdue = approved.filter(pi => 
        pi.approved_at && 
        new Date(pi.approved_at) < overdueThreshold &&
        pi.status !== 'paid'
      );

      return {
        total_pre_invoices: totalPreInvoices,
        total_gross_amount: totalGrossAmount,
        total_retained_amount: totalRetainedAmount,
        total_net_amount: totalNetAmount,
        pending_approval_count: pendingApproval.length,
        pending_approval_amount: pendingApproval.reduce((sum, pi) => sum + pi.total_net, 0),
        approved_count: approved.length,
        approved_amount: approved.reduce((sum, pi) => sum + pi.total_net, 0),
        rejected_count: rejected.length,
        rejected_amount: rejected.reduce((sum, pi) => sum + pi.total_net, 0),
        paid_count: paid.length,
        paid_amount: paid.reduce((sum, pi) => sum + pi.total_net, 0),
        average_processing_time_hours: averageProcessingTime,
        overdue_count: overdue.length,
        overdue_amount: overdue.reduce((sum, pi) => sum + pi.total_net, 0)
      };
    } catch (error) {
      console.error('Erro ao obter métricas de pré-faturas:', error);
      throw error;
    }
  }

  /**
   * Criar entrada no contas a pagar baseada na pré-fatura aprovada
   */
  async createPayableFromPreInvoice(
    preInvoiceId: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<string> {
    try {
      const preInvoice = await this.getPreInvoiceById(preInvoiceId, tenantId);
      
      if (preInvoice.status !== 'approved') {
        throw new Error('Apenas pré-faturas aprovadas podem gerar contas a pagar');
      }

      // Verificar se já existe um payable para esta pré-fatura
      const { data: existingPayable } = await supabase
        .from('professional_payables')
        .select('id')
        .eq('pre_invoice_id', preInvoiceId)
        .eq('tenant_id', tenantId)
        .single();

      if (existingPayable) {
        return existingPayable.id;
      }

      // Calcular data de vencimento (ex: 30 dias após aprovação)
      const dueDate = new Date(preInvoice.approved_at!);
      dueDate.setDate(dueDate.getDate() + 30);

      // Criar payable
      const { data: payable, error } = await supabase
        .from('professional_payables')
        .insert({
          tenant_id: tenantId,
          pre_invoice_id: preInvoiceId,
          professional_id: preInvoice.professional_id,
          amount: preInvoice.total_net,
          due_date: dueDate.toISOString().split('T')[0],
          status: 'pending'
        })
        .select()
        .single();

      if (error) throw error;

      return payable.id;
    } catch (error) {
      console.error('Erro ao criar payable:', error);
      throw error;
    }
  }

  /**
   * Registrar ação no histórico de aprovação
   */
  private async logApprovalHistory(
    preInvoiceId: string,
    action: PreInvoiceApprovalHistory['action'],
    performedBy: string,
    comments: string,
    previousStatus: ProfessionalPreInvoice['status'],
    newStatus: ProfessionalPreInvoice['status'],
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<void> {
    try {
      // Obter nome do usuário que executou a ação
      const { data: user } = await supabase
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', performedBy)
        .single();

      const performedByName = user 
        ? `${user.first_name} ${user.last_name}`
        : 'Sistema';

      const { error } = await supabase
        .from('pre_invoice_approval_history')
        .insert({
          pre_invoice_id: preInvoiceId,
          action,
          performed_by: performedBy,
          performed_by_name: performedByName,
          comments,
          previous_status: previousStatus,
          new_status: newStatus,
          timestamp: new Date().toISOString(),
          ip_address: '127.0.0.1' // TODO: Obter IP real
        });

      if (error) throw error;
    } catch (error) {
      console.error('Erro ao registrar histórico:', error);
      // Não fazer throw aqui para não quebrar o fluxo principal
    }
  }

  /**
   * Obter resumo financeiro de um profissional
   */
  async getProfessionalFinancialSummary(
    professionalId: string,
    periodStart: string,
    periodEnd: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<ProfessionalFinancialSummary> {
    try {
      // Buscar dados do profissional
      const { data: professional } = await supabase
        .from('profiles')
        .select('first_name, last_name')
        .eq('id', professionalId)
        .single();

      const professionalName = professional 
        ? `${professional.first_name} ${professional.last_name}`
        : 'Profissional não encontrado';

      // Buscar pré-faturas do período
      const { data: preInvoices } = await supabase
        .from('professional_pre_invoices')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('professional_id', professionalId)
        .gte('period_start', periodStart)
        .lte('period_end', periodEnd);

      // Buscar cálculos de retenção do período para dados detalhados
      const { data: retentionCalcs } = await supabase
        .from('retention_calculations')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('professional_id', professionalId)
        .gte('calculation_date', periodStart)
        .lte('calculation_date', periodEnd);

      // Calcular métricas
      const totalGross = (retentionCalcs || []).reduce((sum, calc) => sum + calc.gross_amount, 0);
      const totalRetained = (retentionCalcs || []).reduce((sum, calc) => sum + calc.retention_amount, 0);
      const totalNet = (retentionCalcs || []).reduce((sum, calc) => sum + calc.net_amount, 0);
      const avgRetention = retentionCalcs?.length 
        ? (retentionCalcs.reduce((sum, calc) => sum + calc.retention_percentage, 0) / retentionCalcs.length)
        : 0;

      // Contar serviços únicos (appointments únicos)
      const uniqueAppointments = new Set(retentionCalcs?.map(calc => calc.appointment_id) || []).size;

      // Buscar dados de pacientes únicos
      const appointmentIds = [...new Set(retentionCalcs?.map(calc => calc.appointment_id) || [])];
      const uniquePatientsCount = appointmentIds.length > 0 ? await this.getUniquePatientsCount(appointmentIds) : 0;

      // Métricas de pré-faturas
      const preInvoicesData = preInvoices || [];
      const draftCount = preInvoicesData.filter(pi => pi.status === 'draft').length;
      const pendingCount = preInvoicesData.filter(pi => pi.status === 'submitted').length;
      const approvedCount = preInvoicesData.filter(pi => pi.status === 'approved').length;
      const paidCount = preInvoicesData.filter(pi => pi.status === 'paid').length;
      const rejectedCount = preInvoicesData.filter(pi => pi.status === 'rejected').length;

      // Métricas de pagamento
      const { data: payables } = await supabase
        .from('professional_payables')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('professional_id', professionalId);

      const totalPaid = (payables || [])
        .filter(p => p.status === 'paid')
        .reduce((sum, p) => sum + p.amount, 0);
      
      const pendingPayment = (payables || [])
        .filter(p => p.status === 'pending')
        .reduce((sum, p) => sum + p.amount, 0);
      
      const overduePayment = (payables || [])
        .filter(p => p.status === 'overdue')
        .reduce((sum, p) => sum + p.amount, 0);

      // Calcular tempo médio de pagamento
      const paidPayables = (payables || []).filter(p => p.status === 'paid' && p.paid_at);
      const avgPaymentTime = paidPayables.length > 0
        ? paidPayables.reduce((sum, p) => {
            const createdTime = new Date(p.created_at).getTime();
            const paidTime = new Date(p.paid_at!).getTime();
            return sum + (paidTime - createdTime);
          }, 0) / paidPayables.length / (1000 * 60 * 60 * 24) // Em dias
        : 0;

      return {
        professional_id: professionalId,
        professional_name: professionalName,
        period: {
          start: periodStart,
          end: periodEnd
        },
        services: {
          total_appointments: uniqueAppointments,
          total_services: retentionCalcs?.length || 0,
          unique_patients: uniquePatientsCount
        },
        financial: {
          gross_revenue: totalGross,
          total_retained: totalRetained,
          net_revenue: totalNet,
          average_retention_percentage: avgRetention
        },
        pre_invoices: {
          total_count: preInvoicesData.length,
          draft_count: draftCount,
          pending_count: pendingCount,
          approved_count: approvedCount,
          paid_count: paidCount,
          rejected_count: rejectedCount
        },
        payments: {
          total_paid: totalPaid,
          pending_payment: pendingPayment,
          overdue_payment: overduePayment,
          average_payment_time_days: avgPaymentTime
        }
      };
    } catch (error) {
      console.error('Erro ao obter resumo financeiro:', error);
      throw error;
    }
  }

  /**
   * Obter contagem de pacientes únicos a partir dos appointments
   */
  private async getUniquePatientsCount(appointmentIds: string[]): Promise<number> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('patient_id')
        .in('id', appointmentIds);

      if (error) throw error;

      const uniquePatients = new Set(data?.map(apt => apt.patient_id) || []);
      return uniquePatients.size;
    } catch (error) {
      console.error('Erro ao contar pacientes únicos:', error);
      return 0;
    }
  }

  /**
   * Processar aprovações em lote
   */
  async bulkApproval(
    request: BulkApprovalRequest,
    performedBy: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<{ successful: string[]; failed: { id: string; error: string }[] }> {
    const results = { successful: [], failed: [] } as any;

    for (const preInvoiceId of request.pre_invoice_ids) {
      try {
        if (request.action === 'approve') {
          await this.approvePreInvoice(
            { pre_invoice_id: preInvoiceId, action: 'approve', comments: request.comments },
            performedBy,
            tenantId
          );
        } else {
          await this.rejectPreInvoice(
            { pre_invoice_id: preInvoiceId, action: 'reject', comments: request.comments },
            performedBy,
            tenantId
          );
        }
        
        results.successful.push(preInvoiceId);
      } catch (error) {
        results.failed.push({
          id: preInvoiceId,
          error: error instanceof Error ? error.message : 'Erro desconhecido'
        });
      }
    }

    return results;
  }
}

export const preInvoiceService = new PreInvoiceService();
