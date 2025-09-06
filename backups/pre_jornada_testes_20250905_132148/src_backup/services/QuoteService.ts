import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import { captureError } from '@/lib/errorTracking';

interface Quote {
  id: string;
  patientId: string;
  dentistId: string;
  assignedSecretaryId?: string;
  planNumber: string;
  title: string;
  totalValue: number;
  status: 'draft' | 'sent' | 'negotiating' | 'approved' | 'rejected';
  paymentTerms?: {
    installments: number;
    downPayment?: number;
    discount?: number;
    paymentMethods: string[];
  };
  createdAt: string;
  sentAt?: string;
  respondedAt?: string;
  notes?: string;
  validUntil?: string;
  daysInPipeline: number;
  isExpired: boolean;
  
  // Dados relacionados
  patient?: {
    fullName: string;
    email: string;
    phone?: string;
    cpf: string;
  };
  dentist?: {
    fullName: string;
    specialty?: string;
  };
  secretary?: {
    fullName: string;
  };
}

interface KanbanColumn {
  id: string;
  title: string;
  status: Quote['status'];
  color: string;
  count: number;
  totalValue: number;
}

interface KanbanMetrics {
  totalQuotes: number;
  totalValue: number;
  conversionRate: number;
  averageTimeToClose: number;
  valueByStatus: Record<string, number>;
}

export class QuoteService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Buscar dados completos do kanban
   */
  async getKanbanData(): Promise<{
    columns: KanbanColumn[];
    quotes: Quote[];
    metrics: KanbanMetrics;
  }> {
    try {
      logger.debug('Fetching kanban data', {
        tenantId: this.tenantId,
        component: 'QuoteService'
      });
      
      // Buscar todos os orçamentos do tenant com dados relacionados
      const { data: quotesData, error } = await supabase
        .from('treatment_plans')
        .select(`
          id,
          patient_id,
          dentist_id,
          assigned_secretary_id,
          plan_number,
          title,
          total_estimated_cost,
          quote_status,
          payment_terms,
          created_at,
          quote_sent_at,
          quote_responded_at,
          quote_notes,
          quote_valid_until,
          kanban_position,
          patients (
            id,
            full_name,
            email,
            phone,
            cpf
          ),
          dentist:profiles!dentist_id (
            id,
            full_name,
            specialty
          ),
          secretary:profiles!assigned_secretary_id (
            id,
            full_name
          )
        `)
        .eq('tenant_id', this.tenantId)
        .not('quote_status', 'is', null)
        .order('kanban_position', { ascending: true });
        
      if (error) {
        logger.error('Error fetching kanban data', error, { 
          tenantId: this.tenantId 
        });
        throw error;
      }
      
      // Definir colunas do kanban
      const columns: KanbanColumn[] = [
        { 
          id: 'draft', 
          title: 'Novo Orçamento', 
          status: 'draft', 
          color: 'bg-gray-100 border-gray-300', 
          count: 0,
          totalValue: 0
        },
        { 
          id: 'sent', 
          title: 'Apresentado', 
          status: 'sent', 
          color: 'bg-blue-100 border-blue-300', 
          count: 0,
          totalValue: 0
        },
        { 
          id: 'negotiating', 
          title: 'Em Negociação', 
          status: 'negotiating', 
          color: 'bg-yellow-100 border-yellow-300', 
          count: 0,
          totalValue: 0
        },
        { 
          id: 'approved', 
          title: 'Aprovado', 
          status: 'approved', 
          color: 'bg-green-100 border-green-300', 
          count: 0,
          totalValue: 0
        },
        { 
          id: 'rejected', 
          title: 'Rejeitado', 
          status: 'rejected', 
          color: 'bg-red-100 border-red-300', 
          count: 0,
          totalValue: 0
        },
      ];
      
      // Mapear quotes e calcular métricas
      const quotes: Quote[] = quotesData?.map(quote => {
        const createdDate = new Date(quote.created_at);
        const now = new Date();
        const respondedDate = quote.quote_responded_at ? new Date(quote.quote_responded_at) : null;
        
        const daysInPipeline = respondedDate 
          ? Math.ceil((respondedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
          : Math.ceil((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
          
        const isExpired = quote.quote_valid_until 
          ? new Date(quote.quote_valid_until) < now
          : false;
        
        return {
          id: quote.id,
          patientId: quote.patient_id,
          dentistId: quote.dentist_id,
          assignedSecretaryId: quote.assigned_secretary_id,
          planNumber: quote.plan_number,
          title: quote.title,
          totalValue: quote.total_estimated_cost || 0,
          status: quote.quote_status,
          paymentTerms: quote.payment_terms,
          createdAt: quote.created_at,
          sentAt: quote.quote_sent_at,
          respondedAt: quote.quote_responded_at,
          notes: quote.quote_notes,
          validUntil: quote.quote_valid_until,
          daysInPipeline,
          isExpired,
          patient: quote.patients ? {
            fullName: quote.patients.full_name,
            email: quote.patients.email,
            phone: quote.patients.phone,
            cpf: quote.patients.cpf
          } : undefined,
          dentist: quote.dentist ? {
            fullName: quote.dentist.full_name,
            specialty: quote.dentist.specialty
          } : undefined,
          secretary: quote.secretary ? {
            fullName: quote.secretary.full_name
          } : undefined
        };
      }) || [];
      
      // Calcular contadores e valores por coluna
      columns.forEach(column => {
        const columnQuotes = quotes.filter(q => q.status === column.status);
        column.count = columnQuotes.length;
        column.totalValue = columnQuotes.reduce((sum, q) => sum + q.totalValue, 0);
      });
      
      // Calcular métricas gerais
      const totalQuotes = quotes.length;
      const approvedQuotes = quotes.filter(q => q.status === 'approved');
      const rejectedQuotes = quotes.filter(q => q.status === 'rejected');
      const closedQuotes = [...approvedQuotes, ...rejectedQuotes];
      
      const totalValue = approvedQuotes.reduce((sum, q) => sum + q.totalValue, 0);
      const conversionRate = totalQuotes > 0 ? (approvedQuotes.length / totalQuotes) * 100 : 0;
      
      // Tempo médio para fechamento
      let averageTimeToClose = 0;
      if (closedQuotes.length > 0) {
        const totalDays = closedQuotes.reduce((sum, quote) => sum + quote.daysInPipeline, 0);
        averageTimeToClose = Math.round(totalDays / closedQuotes.length);
      }
      
      // Valor por status
      const valueByStatus: Record<string, number> = {};
      columns.forEach(column => {
        valueByStatus[column.status] = column.totalValue;
      });
      
      const metrics: KanbanMetrics = {
        totalQuotes,
        totalValue,
        conversionRate: Math.round(conversionRate * 100) / 100,
        averageTimeToClose,
        valueByStatus
      };
      
      logger.info('Kanban data fetched successfully', {
        tenantId: this.tenantId,
        totalQuotes,
        totalValue,
        conversionRate
      });
      
      return {
        columns,
        quotes,
        metrics
      };
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'getKanbanData'
      });
      throw error;
    }
  }
  
  /**
   * Atualizar status de um orçamento (usado no drag & drop)
   */
  async updateQuoteStatus(
    quoteId: string, 
    newStatus: Quote['status'], 
    userId?: string,
    notes?: string
  ): Promise<void> {
    try {
      logger.info('Updating quote status', {
        tenantId: this.tenantId,
        quoteId,
        newStatus,
        userId,
        component: 'QuoteService'
      });
      
      const updates: any = {
        quote_status: newStatus,
        updated_at: new Date().toISOString()
      };
      
      // Adicionar timestamps específicos
      if (newStatus === 'sent') {
        updates.quote_sent_at = new Date().toISOString();
      } else if (newStatus === 'approved' || newStatus === 'rejected') {
        updates.quote_responded_at = new Date().toISOString();
      }
      
      // Adicionar notas se fornecidas
      if (notes) {
        updates.quote_notes = notes;
      }
      
      const { error } = await supabase
        .from('treatment_plans')
        .update(updates)
        .eq('id', quoteId)
        .eq('tenant_id', this.tenantId);
        
      if (error) {
        logger.error('Error updating quote status', error, { 
          tenantId: this.tenantId, 
          quoteId,
          newStatus 
        });
        throw error;
      }
      
      // Se aprovado, pode gerar contrato automaticamente (Sprint 2)
      if (newStatus === 'approved') {
        await this.handleQuoteApproval(quoteId);
      }
      
      logger.info('Quote status updated successfully', {
        tenantId: this.tenantId,
        quoteId,
        newStatus
      });
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'updateQuoteStatus',
        metadata: { quoteId, newStatus, userId }
      });
      throw error;
    }
  }
  
  /**
   * Atribuir secretária a um orçamento
   */
  async assignSecretaryToQuote(quoteId: string, secretaryId: string): Promise<void> {
    try {
      const { error } = await supabase
        .from('treatment_plans')
        .update({
          assigned_secretary_id: secretaryId,
          updated_at: new Date().toISOString()
        })
        .eq('id', quoteId)
        .eq('tenant_id', this.tenantId);
        
      if (error) {
        throw error;
      }
      
      // Criar notificação para a secretária
      await supabase
        .from('internal_notifications')
        .insert({
          tenant_id: this.tenantId,
          user_id: secretaryId,
          type: 'quote_created',
          title: 'Novo Orçamento Atribuído',
          message: 'Um novo orçamento foi atribuído para você gerenciar',
          related_entity_type: 'treatment_plan',
          related_entity_id: quoteId,
          action_url: `/sales/kanban?quote=${quoteId}`,
          action_label: 'Ver Orçamento',
          priority: 'normal'
        });
        
      logger.info('Secretary assigned to quote', {
        tenantId: this.tenantId,
        quoteId,
        secretaryId
      });
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'assignSecretaryToQuote',
        metadata: { quoteId, secretaryId }
      });
      throw error;
    }
  }
  
  /**
   * Gerar PDF do orçamento (placeholder para implementação futura)
   */
  async generateQuotePDF(quoteId: string): Promise<Buffer> {
    // TODO: Implementar geração de PDF usando puppeteer, jsPDF, ou react-pdf
    logger.info('Quote PDF generation requested', {
      tenantId: this.tenantId,
      quoteId,
      component: 'QuoteService'
    });
    
    throw new Error('PDF generation not implemented yet. Will be added in Sprint 2.');
  }
  
  /**
   * Buscar orçamentos por filtros
   */
  async getQuotesByFilter(filters: {
    status?: Quote['status'];
    dentistId?: string;
    secretaryId?: string;
    dateFrom?: string;
    dateTo?: string;
    minValue?: number;
    maxValue?: number;
  }): Promise<Quote[]> {
    try {
      let query = supabase
        .from('treatment_plans')
        .select(`
          id,
          patient_id,
          dentist_id,
          assigned_secretary_id,
          plan_number,
          title,
          total_estimated_cost,
          quote_status,
          payment_terms,
          created_at,
          quote_sent_at,
          quote_responded_at,
          patients (
            full_name,
            email,
            phone,
            cpf
          ),
          dentist:profiles!dentist_id (
            full_name,
            specialty
          ),
          secretary:profiles!assigned_secretary_id (
            full_name
          )
        `)
        .eq('tenant_id', this.tenantId)
        .not('quote_status', 'is', null);
        
      // Aplicar filtros
      if (filters.status) {
        query = query.eq('quote_status', filters.status);
      }
      
      if (filters.dentistId) {
        query = query.eq('dentist_id', filters.dentistId);
      }
      
      if (filters.secretaryId) {
        query = query.eq('assigned_secretary_id', filters.secretaryId);
      }
      
      if (filters.dateFrom) {
        query = query.gte('created_at', filters.dateFrom);
      }
      
      if (filters.dateTo) {
        query = query.lte('created_at', filters.dateTo);
      }
      
      if (filters.minValue) {
        query = query.gte('total_estimated_cost', filters.minValue);
      }
      
      if (filters.maxValue) {
        query = query.lte('total_estimated_cost', filters.maxValue);
      }
      
      const { data, error: queryError } = await query.order('created_at', { ascending: false });
      
      if (queryError) {
        throw queryError;
      }
      
      // Processar resultados
      const quotes: Quote[] = data?.map(quote => {
        const createdDate = new Date(quote.created_at);
        const now = new Date();
        const respondedDate = quote.quote_responded_at ? new Date(quote.quote_responded_at) : null;
        
        const daysInPipeline = respondedDate 
          ? Math.ceil((respondedDate.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24))
          : Math.ceil((now.getTime() - createdDate.getTime()) / (1000 * 60 * 60 * 24));
          
        const isExpired = quote.quote_valid_until 
          ? new Date(quote.quote_valid_until) < now
          : false;
        
        return {
          id: quote.id,
          patientId: quote.patient_id,
          dentistId: quote.dentist_id,
          assignedSecretaryId: quote.assigned_secretary_id,
          planNumber: quote.plan_number,
          title: quote.title,
          totalValue: quote.total_estimated_cost || 0,
          status: quote.quote_status,
          paymentTerms: quote.payment_terms,
          createdAt: quote.created_at,
          sentAt: quote.quote_sent_at,
          respondedAt: quote.quote_responded_at,
          notes: quote.quote_notes,
          validUntil: quote.quote_valid_until,
          daysInPipeline,
          isExpired,
          patient: quote.patients ? {
            fullName: quote.patients.full_name,
            email: quote.patients.email,
            phone: quote.patients.phone,
            cpf: quote.patients.cpf
          } : undefined,
          dentist: quote.dentist ? {
            fullName: quote.dentist.full_name,
            specialty: quote.dentist.specialty
          } : undefined,
          secretary: quote.secretary ? {
            fullName: quote.secretary.full_name
          } : undefined
        };
      }) || [];
      
      return quotes;
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'getQuotesByFilter',
        metadata: { filters }
      });
      throw error;
    }
  }
  
  /**
   * Processar aprovação de orçamento
   */
  private async handleQuoteApproval(quoteId: string): Promise<void> {
    try {
      // Buscar dados do orçamento aprovado
      const { data: quote } = await supabase
        .from('treatment_plans')
        .select(`
          id,
          patient_id,
          title,
          total_estimated_cost,
          payment_terms,
          patients (
            full_name,
            email,
            cpf,
            phone
          )
        `)
        .eq('id', quoteId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (!quote) {
        throw new Error('Quote not found for approval processing');
      }
      
      // TODO: Implementar geração automática de contrato (Sprint 2)
      logger.info('Quote approved - contract generation pending', {
        tenantId: this.tenantId,
        quoteId,
        patientName: quote.patients?.full_name,
        totalValue: quote.total_estimated_cost
      });
      
      // Criar notificação para próximos passos
      await supabase
        .from('internal_notifications')
        .insert({
          tenant_id: this.tenantId,
          user_id: null,
          type: 'quote_approved',
          title: 'Orçamento Aprovado - Próximos Passos',
          message: `Orçamento de ${quote.patients?.full_name} foi aprovado. Gerar contrato e cobrança.`,
          related_entity_type: 'treatment_plan',
          related_entity_id: quoteId,
          action_url: `/sales/kanban?quote=${quoteId}`,
          action_label: 'Gerar Contrato',
          priority: 'high'
        });
        
    } catch (error) {
      logger.error('Error handling quote approval', error as Error, {
        tenantId: this.tenantId,
        quoteId
      });
      throw error;
    }
  }
  
  /**
   * Buscar estatísticas do funil de vendas
   */
  async getKanbanStatistics(dateFrom?: string, dateTo?: string): Promise<{
    conversionFunnel: { status: string; count: number; percentage: number }[];
    timeToClose: { average: number; median: number; fastest: number; slowest: number };
    valueMetrics: { total: number; average: number; highest: number; lowest: number };
    trends: { date: string; created: number; approved: number; rejected: number }[];
  }> {
    try {
      // Buscar dados para estatísticas
      let query = supabase
        .from('treatment_plans')
        .select('quote_status, total_estimated_cost, created_at, quote_responded_at')
        .eq('tenant_id', this.tenantId)
        .not('quote_status', 'is', null);
        
      if (dateFrom) {
        query = query.gte('created_at', dateFrom);
      }
      
      if (dateTo) {
        query = query.lte('created_at', dateTo);
      }
      
      const { data: quotes, error } = await query;
      
      if (error) {
        throw error;
      }
      
      if (!quotes || quotes.length === 0) {
        return {
          conversionFunnel: [],
          timeToClose: { average: 0, median: 0, fastest: 0, slowest: 0 },
          valueMetrics: { total: 0, average: 0, highest: 0, lowest: 0 },
          trends: []
        };
      }
      
      // Calcular funil de conversão
      const statusCounts = quotes.reduce((acc, quote) => {
        acc[quote.quote_status] = (acc[quote.quote_status] || 0) + 1;
        return acc;
      }, {} as Record<string, number>);
      
      const totalQuotes = quotes.length;
      const conversionFunnel = Object.entries(statusCounts).map(([status, count]) => ({
        status,
        count,
        percentage: Math.round((count / totalQuotes) * 100)
      }));
      
      // Calcular tempo para fechamento
      const closedQuotes = quotes.filter(q => 
        q.quote_responded_at && (q.quote_status === 'approved' || q.quote_status === 'rejected')
      );
      
      const closingTimes = closedQuotes.map(q => {
        const created = new Date(q.created_at);
        const responded = new Date(q.quote_responded_at!);
        return Math.ceil((responded.getTime() - created.getTime()) / (1000 * 60 * 60 * 24));
      }).sort((a, b) => a - b);
      
      const timeToClose = {
        average: closingTimes.length > 0 ? Math.round(closingTimes.reduce((sum, time) => sum + time, 0) / closingTimes.length) : 0,
        median: closingTimes.length > 0 ? closingTimes[Math.floor(closingTimes.length / 2)] : 0,
        fastest: closingTimes.length > 0 ? closingTimes[0] : 0,
        slowest: closingTimes.length > 0 ? closingTimes[closingTimes.length - 1] : 0
      };
      
      // Calcular métricas de valor
      const values = quotes.map(q => q.total_estimated_cost || 0).filter(v => v > 0).sort((a, b) => a - b);
      const valueMetrics = {
        total: values.reduce((sum, val) => sum + val, 0),
        average: values.length > 0 ? Math.round(values.reduce((sum, val) => sum + val, 0) / values.length) : 0,
        highest: values.length > 0 ? values[values.length - 1] : 0,
        lowest: values.length > 0 ? values[0] : 0
      };
      
      // TODO: Implementar trends por data (agrupamento diário)
      const trends: { date: string; created: number; approved: number; rejected: number }[] = [];
      
      return {
        conversionFunnel,
        timeToClose,
        valueMetrics,
        trends
      };
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'getKanbanStatistics'
      });
      throw error;
    }
  }
  
  /**
   * Converter treatment plan existente em orçamento
   */
  async convertTreatmentPlanToQuote(treatmentPlanId: string, secretaryId?: string): Promise<void> {
    try {
      const updates: any = {
        quote_status: 'draft',
        updated_at: new Date().toISOString()
      };
      
      if (secretaryId) {
        updates.assigned_secretary_id = secretaryId;
      }
      
      const { error } = await supabase
        .from('treatment_plans')
        .update(updates)
        .eq('id', treatmentPlanId)
        .eq('tenant_id', this.tenantId);
        
      if (error) {
        throw error;
      }
      
      logger.info('Treatment plan converted to quote', {
        tenantId: this.tenantId,
        treatmentPlanId,
        secretaryId
      });
      
    } catch (error) {
      captureError(error as Error, {
        tenantId: this.tenantId,
        component: 'QuoteService',
        operation: 'convertTreatmentPlanToQuote',
        metadata: { treatmentPlanId, secretaryId }
      });
      throw error;
    }
  }
}

// Factory function
export function createQuoteService(tenantId: string): QuoteService {
  return new QuoteService(tenantId);
}

// Constantes úteis
export const QUOTE_STATUSES = ['draft', 'sent', 'negotiating', 'approved', 'rejected'] as const;
export const KANBAN_COLUMNS = [
  { id: 'draft', title: 'Novo Orçamento', color: 'gray' },
  { id: 'sent', title: 'Apresentado', color: 'blue' },
  { id: 'negotiating', title: 'Em Negociação', color: 'yellow' },
  { id: 'approved', title: 'Aprovado', color: 'green' },
  { id: 'rejected', title: 'Rejeitado', color: 'red' }
] as const;

export type QuoteStatus = typeof QUOTE_STATUSES[number];
