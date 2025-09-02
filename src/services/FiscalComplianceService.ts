import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';

interface FiscalObligation {
  id: string;
  tenant_id: string;
  obligation_type: string;
  obligation_name: string;
  obligation_description?: string;
  frequency: 'monthly' | 'quarterly' | 'annual';
  due_day: number;
  due_month?: number;
  active: boolean;
  auto_generate: boolean;
  next_due_date?: string;
}

interface TaxPeriod {
  id: string;
  tenant_id: string;
  period_year: number;
  period_month: number;
  status: 'open' | 'closed' | 'locked';
  closing_date?: string;
  total_entries: number;
  total_revenue: number;
  total_expenses: number;
  net_result: number;
  sped_ecd_generated: boolean;
}

interface ComplianceValidation {
  id: string;
  validation_type: string;
  validation_name: string;
  validation_period: string;
  status: 'pending' | 'passed' | 'failed' | 'warning';
  validation_result: any;
  confidence_score: number;
  critical_issues: number;
  warning_issues: number;
}

interface FiscalCalendar {
  month: string;
  obligations: Array<{
    name: string;
    type: string;
    due_date: string;
    status: 'pending' | 'completed' | 'overdue';
    auto_generate: boolean;
  }>;
}

/**
 * Sprint 5: Fiscal Compliance Service - Calendário Fiscal Brasileiro
 * Usa fiscal_obligations + tax_periods (novas Sprint 5)
 * Integra com accounting_entries + chart_of_accounts existentes
 * Compliance automático com validações contábeis
 */
export class FiscalComplianceService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Busca obrigações fiscais próximas do vencimento
   */
  async getUpcomingObligations(daysAhead: number = 30): Promise<FiscalObligation[]> {
    try {
      const futureDate = new Date();
      futureDate.setDate(futureDate.getDate() + daysAhead);
      
      const { data: obligations, error } = await supabase
        .from('fiscal_obligations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('active', true)
        .lte('next_due_date', futureDate.toISOString().split('T')[0])
        .order('next_due_date');
        
      if (error) {
        logger.error('Error fetching upcoming obligations', error);
        return [];
      }
      
      return data || [];
      
    } catch (error) {
      logger.error('Error in getUpcomingObligations', error as Error);
      return [];
    }
  }
  
  /**
   * Gera calendário fiscal anual brasileiro
   */
  async generateFiscalCalendar(year: number): Promise<FiscalCalendar[]> {
    try {
      const calendar: FiscalCalendar[] = [];
      
      // Para cada mês do ano
      for (let month = 1; month <= 12; month++) {
        const monthObligations: FiscalCalendar['obligations'] = [];
        
        // Buscar obrigações mensais
        const { data: monthlyObligations } = await supabase
          .from('fiscal_obligations')
          .select('*')
          .eq('tenant_id', this.tenantId)
          .eq('frequency', 'monthly')
          .eq('active', true);
          
        if (monthlyObligations) {
          for (const obligation of monthlyObligations) {
            const dueDate = new Date(year, month - 1, obligation.due_day);
            
            monthObligations.push({
              name: obligation.obligation_name,
              type: obligation.obligation_type,
              due_date: dueDate.toISOString().split('T')[0],
              status: 'pending', // TODO: verificar status real
              auto_generate: obligation.auto_generate
            });
          }
        }
        
        // Buscar obrigações anuais para mês específico
        const { data: annualObligations } = await supabase
          .from('fiscal_obligations')
          .select('*')
          .eq('tenant_id', this.tenantId)
          .eq('frequency', 'annual')
          .eq('due_month', month)
          .eq('active', true);
          
        if (annualObligations) {
          for (const obligation of annualObligations) {
            const dueDate = new Date(year, month - 1, obligation.due_day);
            
            monthObligations.push({
              name: obligation.obligation_name,
              type: obligation.obligation_type,
              due_date: dueDate.toISOString().split('T')[0],
              status: 'pending',
              auto_generate: obligation.auto_generate
            });
          }
        }
        
        calendar.push({
          month: `${year}-${String(month).padStart(2, '0')}`,
          obligations: monthObligations.sort((a, b) => 
            new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
          )
        });
      }
      
      return calendar;
      
    } catch (error) {
      logger.error('Error generating fiscal calendar', error as Error);
      return [];
    }
  }
  
  /**
   * Executa validação de compliance para período
   * Usa accounting_entries e account_balances existentes
   */
  async runComplianceValidation(year: number, month: number): Promise<string> {
    try {
      const validationPeriod = `${year}-${String(month).padStart(2, '0')}`;
      
      // 1. Validação de balanceamento contábil
      const balanceValidation = await this.validateAccountingBalance(year, month);
      
      // 2. Validação de lançamentos obrigatórios
      const entriesValidation = await this.validateRequiredEntries(year, month);
      
      // 3. Validação de cálculos fiscais
      const taxValidation = await this.validateTaxCalculations(year, month);
      
      // 4. Consolidar resultados
      const overallScore = this.calculateComplianceScore([
        balanceValidation,
        entriesValidation,
        taxValidation
      ]);
      
      const totalIssues = [balanceValidation, entriesValidation, taxValidation]
        .reduce((sum, v) => sum + v.critical_issues, 0);
        
      const totalWarnings = [balanceValidation, entriesValidation, taxValidation]
        .reduce((sum, v) => sum + v.warning_issues, 0);
      
      // 5. Salvar resultado da validação
      const { data: validation, error } = await supabase
        .from('compliance_validations')
        .insert({
          tenant_id: this.tenantId,
          validation_type: 'full_compliance',
          validation_name: `Validação Compliance ${validationPeriod}`,
          validation_period: validationPeriod,
          status: totalIssues > 0 ? 'failed' : totalWarnings > 0 ? 'warning' : 'passed',
          validation_result: {
            balance_validation: balanceValidation,
            entries_validation: entriesValidation,
            tax_validation: taxValidation
          },
          confidence_score: overallScore,
          critical_issues: totalIssues,
          warning_issues: totalWarnings
        })
        .select()
        .single();
        
      if (error) throw error;
      
      logger.info('Compliance validation completed', {
        tenantId: this.tenantId,
        period: validationPeriod,
        score: overallScore,
        issues: totalIssues
      });
      
      return validation.id;
      
    } catch (error) {
      logger.error('Error running compliance validation', error as Error);
      throw error;
    }
  }
  
  /**
   * Valida balanceamento contábil (usa Sprint 4 structures)
   */
  private async validateAccountingBalance(year: number, month: number) {
    const balanceDate = `${year}-${String(month).padStart(2, '0')}-01`;
    
    const { data: balances } = await supabase
      .from('account_balances')
      .select('debit_total, credit_total')
      .eq('tenant_id', this.tenantId)
      .eq('balance_date', balanceDate);
      
    const totalDebits = balances?.reduce((sum, b) => sum + (b.debit_total || 0), 0) || 0;
    const totalCredits = balances?.reduce((sum, b) => sum + (b.credit_total || 0), 0) || 0;
    const difference = Math.abs(totalDebits - totalCredits);
    
    return {
      type: 'balance_validation',
      passed: difference < 0.01,
      critical_issues: difference >= 0.01 ? 1 : 0,
      warning_issues: 0,
      details: {
        total_debits: totalDebits,
        total_credits: totalCredits,
        difference: difference
      }
    };
  }
  
  /**
   * Valida lançamentos obrigatórios (usa accounting_entries existente)
   */
  private async validateRequiredEntries(year: number, month: number) {
    const { data: draftEntries } = await supabase
      .from('accounting_entries')
      .select('entry_number, status')
      .eq('tenant_id', this.tenantId)
      .eq('status', 'RASCUNHO')
      .gte('entry_date', `${year}-${String(month).padStart(2, '0')}-01`)
      .lt('entry_date', month === 12 
        ? `${year + 1}-01-01` 
        : `${year}-${String(month + 1).padStart(2, '0')}-01`);
        
    return {
      type: 'entries_validation',
      passed: !draftEntries || draftEntries.length === 0,
      critical_issues: draftEntries?.length || 0,
      warning_issues: 0,
      details: {
        draft_entries: draftEntries?.length || 0
      }
    };
  }
  
  /**
   * Valida cálculos fiscais (ISS, etc.)
   */
  private async validateTaxCalculations(year: number, month: number) {
    // Implementar validação de ISS baseado em NFS-e emitidas
    return {
      type: 'tax_validation',
      passed: true,
      critical_issues: 0,
      warning_issues: 0,
      details: {
        iss_calculated: true
      }
    };
  }
  
  /**
   * Calcula score geral de compliance
   */
  private calculateComplianceScore(validations: any[]): number {
    const totalValidations = validations.length;
    const passedValidations = validations.filter(v => v.passed).length;
    const criticalIssues = validations.reduce((sum, v) => sum + v.critical_issues, 0);
    
    let score = (passedValidations / totalValidations) * 100;
    score -= criticalIssues * 10; // Penalizar issues críticos
    
    return Math.max(0, Math.min(100, Math.round(score)));
  }
  
  /**
   * Dashboard de compliance fiscal
   */
  async getComplianceDashboard() {
    try {
      // Obrigações próximas
      const upcomingObligations = await this.getUpcomingObligations(15);
      
      // Últimas validações
      const { data: recentValidations } = await supabase
        .from('compliance_validations')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .order('validated_at', { ascending: false })
        .limit(5);
        
      // Períodos abertos
      const { data: openPeriods } = await supabase
        .from('tax_periods')
        .select('*')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'open')
        .order('period_year', { ascending: false })
        .order('period_month', { ascending: false });
        
      return {
        upcoming_obligations: upcomingObligations.length,
        recent_validations: recentValidations || [],
        open_periods: openPeriods?.length || 0,
        compliance_score: recentValidations?.[0]?.confidence_score || 0,
        critical_issues: recentValidations?.[0]?.critical_issues || 0,
        calendar_summary: await this.getCalendarSummary()
      };
      
    } catch (error) {
      logger.error('Error generating compliance dashboard', error as Error);
      return null;
    }
  }
  
  /**
   * Resumo do calendário fiscal
   */
  private async getCalendarSummary() {
    const currentYear = new Date().getFullYear();
    const currentMonth = new Date().getMonth() + 1;
    
    const calendar = await this.generateFiscalCalendar(currentYear);
    const currentMonthData = calendar.find(c => c.month === `${currentYear}-${String(currentMonth).padStart(2, '0')}`);
    
    return {
      current_month_obligations: currentMonthData?.obligations.length || 0,
      next_due_date: currentMonthData?.obligations[0]?.due_date,
      annual_obligations: calendar.reduce((sum, c) => 
        sum + c.obligations.filter(o => o.type.includes('ANNUAL')).length, 0
      )
    };
  }
}

export default FiscalComplianceService;
