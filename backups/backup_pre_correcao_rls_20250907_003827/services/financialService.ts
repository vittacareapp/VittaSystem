import { supabase, CURRENT_TENANT_ID, CURRENT_USER_ID } from '../lib/supabase';
import { getDatabase } from '../lib/database';

export class FinancialService {
  
  static getClient() {
    return supabase;
  }

  static async getCurrentTenantId(): Promise<string> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.user_metadata?.tenant_id || CURRENT_TENANT_ID;
    } catch (error) {
      return CURRENT_TENANT_ID;
    }
  }

  static async getCurrentUserId(): Promise<string> {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      return user?.id || CURRENT_USER_ID;
    } catch (error) {
      return CURRENT_USER_ID;
    }
  }

  // ===== PATIENTS =====
  static async getPatients() {
    try {
      const client = this.getClient();
      const tenantId = await this.getCurrentTenantId();
      const { data, error } = await client
        .from('patients')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar pacientes:', error);
      return [];
    }
  }

  static async getPatient(id: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('patients')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao carregar paciente:', error);
      return null;
    }
  }

  static async createPatient(patientData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('patients')
        .insert([{
          ...patientData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar paciente:', error);
      throw error;
    }
  }

  static async updatePatient(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('patients')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar paciente:', error);
      throw error;
    }
  }

  static async deletePatient(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('patients')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir paciente:', error);
      throw error;
    }
  }

  // ===== PROFESSIONALS =====
  static async getProfessionals() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('profiles')
        .select('*')
        .eq('role', 'professional')
        .order('first_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar profissionais:', error);
      return [];
    }
  }

  static async createProfessional(professionalData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('profiles')
        .insert([{
          ...professionalData,
          role: 'professional',
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar profissional:', error);
      throw error;
    }
  }

  static async updateProfessional(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('profiles')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar profissional:', error);
      throw error;
    }
  }

  static async deleteProfessional(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('profiles')
        .update({ status: 'inactive' })
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir profissional:', error);
      throw error;
    }
  }

  // ===== APPOINTMENTS =====
  static async getAppointments() {
    try {
      const client = this.getClient();
      const tenantId = await this.getCurrentTenantId();
      const { data, error } = await client
        .from('appointments')
        .select(`
          *,
          patient:patients(*),
          professional:profiles(*)
        `)
        .eq('tenant_id', tenantId)
        .order('start_time');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
      return [];
    }
  }

  static async createAppointment(appointmentData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('appointments')
        .insert([{
          ...appointmentData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      throw error;
    }
  }

  // ===== SERVICES =====
  static async getServicesCatalog() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('services')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar catálogo de serviços:', error);
      return [];
    }
  }

  static async createService(serviceData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('services')
        .insert([{
          ...serviceData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar serviço:', error);
      throw error;
    }
  }

  static async updateService(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('services')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar serviço:', error);
      throw error;
    }
  }

  static async importTUSSData() {
    try {
      // Simular importação de dados TUSS
      console.log('Importando dados TUSS/CBHPM...');
      return [];
    } catch (error) {
      console.error('Erro ao importar TUSS:', error);
      throw error;
    }
  }

  // ===== ODONTOGRAM =====
  static async getOdontogramEntries(patientId: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('odontogram_entries')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar odontograma:', error);
      return [];
    }
  }

  static async createOdontogramEntry(entryData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('odontogram_entries')
        .insert([{
          ...entryData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar entrada do odontograma:', error);
      throw error;
    }
  }

  static async updateOdontogramEntry(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('odontogram_entries')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar entrada do odontograma:', error);
      throw error;
    }
  }

  static async deleteOdontogramEntry(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('odontogram_entries')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir entrada do odontograma:', error);
      throw error;
    }
  }

  // ===== FINANCIAL =====
  static async getAccountsReceivable() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('accounts_receivable')
        .select(`
          *,
          patient:patients(*),
          cost_center:cost_centers(*)
        `)
        .order('due_date');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar contas a receber:', error);
      return [];
    }
  }

  static async getAccountsPayable() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('accounts_payable')
        .select(`
          *,
          supplier:suppliers(*),
          cost_center:cost_centers(*)
        `)
        .order('due_date');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar contas a pagar:', error);
      return [];
    }
  }

  static async getBankAccounts() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('bank_accounts')
        .select('*')
        .eq('active', true)
        .order('is_main', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar contas bancárias:', error);
      return [];
    }
  }

  static async createBankAccount(accountData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('bank_accounts')
        .insert([{
          ...accountData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar conta bancária:', error);
      throw error;
    }
  }

  static async updateBankAccount(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('bank_accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar conta bancária:', error);
      throw error;
    }
  }

  static async deleteBankAccount(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('bank_accounts')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir conta bancária:', error);
      throw error;
    }
  }

  // ===== SUPPLIERS =====
  static async getSuppliers() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('suppliers')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar fornecedores:', error);
      return [];
    }
  }

  static async createSupplier(supplierData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('suppliers')
        .insert([{
          ...supplierData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar fornecedor:', error);
      throw error;
    }
  }

  static async updateSupplier(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('suppliers')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar fornecedor:', error);
      throw error;
    }
  }

  static async deleteSupplier(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('suppliers')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir fornecedor:', error);
      throw error;
    }
  }

  // ===== CUSTOMERS (mapped to patients) =====
  static async getCustomers() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('patients')
        .select('*')
        .eq('active', true)
        .order('first_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar clientes:', error);
      return [];
    }
  }

  // ===== COST CENTERS =====
  static async getCostCenters() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('cost_centers')
        .select('*')
        .eq('active', true)
        .order('code');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar centros de custo:', error);
      return [];
    }
  }

  // ===== CONTRACTS =====
  static async getContracts() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contracts')
        .select(`
          *,
          patient:patients(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
      return [];
    }
  }

  static async createContract(contractData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contracts')
        .insert([{
          ...contractData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar contrato:', error);
      throw error;
    }
  }

  static async updateContract(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contracts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar contrato:', error);
      throw error;
    }
  }

  // ===== PURCHASE ORDERS =====
  static async getPurchaseOrders() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('purchase_orders')
        .select(`
          *,
          supplier:suppliers(*),
          cost_center:cost_centers(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar pedidos de compra:', error);
      return [];
    }
  }

  static async createPurchaseOrder(orderData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('purchase_orders')
        .insert([{
          ...orderData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId(),
          order_number: `PO-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
          status: 'RASCUNHO'
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar pedido de compra:', error);
      throw error;
    }
  }

  static async approvePurchaseOrder(id: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('purchase_orders')
        .update({
          status: 'APROVADO',
          approved_by: await this.getCurrentUserId(),
          approved_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao aprovar pedido:', error);
      throw error;
    }
  }

  // ===== QUOTES =====
  static async getQuotes() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('quotes')
        .select(`
          *,
          patient:patients(*),
          quote_items:quote_items(*)
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar orçamentos:', error);
      return [];
    }
  }

  static async createQuote(quoteData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('quotes')
        .insert([{
          ...quoteData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar orçamento:', error);
      throw error;
    }
  }

  static async updateQuote(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('quotes')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar orçamento:', error);
      throw error;
    }
  }

  static async deleteQuote(id: string) {
    try {
      const client = this.getClient();
      const { error } = await client
        .from('quotes')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Erro ao excluir orçamento:', error);
      throw error;
    }
  }

  // ===== DASHBOARD =====
  static async getDashboardData() {
    try {
      const kpis = await this.getDashboardKPIs();
      const charts = await this.getMonthlyRevenueExpenses();
      
      return {
        // KPIs básicos
        monthlyRevenue: `R$ ${kpis.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        accountsReceivable: `R$ ${kpis.totalReceivable.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        accountsPayable: `R$ ${kpis.totalPayable.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        cashFlow: `R$ ${kpis.bankBalance.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        
        // Métricas calculadas
        profitMargin: `${((kpis.netProfit / kpis.monthlyRevenue) * 100).toFixed(1)}%`,
        defaultRate: `${((kpis.overdueReceivable / kpis.totalReceivable) * 100).toFixed(1)}%`,
        averageROI: `${(((kpis.monthlyRevenue - kpis.monthlyExpenses) / kpis.monthlyExpenses) * 100).toFixed(1)}%`,
        currentLiquidity: (kpis.bankBalance / kpis.totalPayable).toFixed(2),
        
        // Trends (simulado para demo)
        revenueChange: '+12.5%',
        receivableChange: '+8.3%',
        payableChange: '-5.2%',
        cashFlowChange: '+15.7%',
        marginChange: '+2.1%',
        defaultChange: '-1.8%',
        roiChange: '+4.3%',
        liquidityChange: '+6.9%',
        
        // Trends direction
        revenueTrend: 'up',
        receivableTrend: 'up',
        payableTrend: 'down',
        cashFlowTrend: 'up',
        marginTrend: 'up',
        defaultTrend: 'down',
        roiTrend: 'up',
        liquidityTrend: 'up',
        
        // Dados dos gráficos
        revenueChart: charts,
        
        // Resumo financeiro
        totalRevenue: `R$ ${kpis.monthlyRevenue.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        totalExpenses: `R$ ${kpis.monthlyExpenses.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`,
        netProfit: `R$ ${kpis.netProfit.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}`
      };
    } catch (error) {
      console.error('Erro ao carregar dados do dashboard:', error);
      return {
        monthlyRevenue: 'R$ 0,00',
        accountsReceivable: 'R$ 0,00',
        accountsPayable: 'R$ 0,00',
        cashFlow: 'R$ 0,00',
        profitMargin: '0%',
        defaultRate: '0%',
        averageROI: '0%',
        currentLiquidity: '0',
        revenueChange: '0%',
        receivableChange: '0%',
        payableChange: '0%',
        cashFlowChange: '0%',
        marginChange: '0%',
        defaultChange: '0%',
        roiChange: '0%',
        liquidityChange: '0%',
        revenueTrend: 'neutral',
        receivableTrend: 'neutral',
        payableTrend: 'neutral',
        cashFlowTrend: 'neutral',
        marginTrend: 'neutral',
        defaultTrend: 'neutral',
        roiTrend: 'neutral',
        liquidityTrend: 'neutral',
        revenueChart: [],
        totalRevenue: 'R$ 0,00',
        totalExpenses: 'R$ 0,00',
        netProfit: 'R$ 0,00'
      };
    }
  }

  static async getDashboardKPIs() {
    try {
      // Simular KPIs para demonstração
      return {
        totalReceivable: 45750.00,
        totalPayable: 26700.00,
        bankBalance: 87050.00,
        monthlyRevenue: 76300.00,
        monthlyExpenses: 38050.00,
        netProfit: 38250.00,
        overdueReceivable: 0,
        overduePayable: 0
      };
    } catch (error) {
      console.error('Erro ao carregar KPIs:', error);
      return {
        totalReceivable: 0,
        totalPayable: 0,
        bankBalance: 0,
        monthlyRevenue: 0,
        monthlyExpenses: 0,
        netProfit: 0,
        overdueReceivable: 0,
        overduePayable: 0
      };
    }
  }

  static async getMonthlyRevenueExpenses() {
    try {
      // Simular dados do gráfico
      return [
        { name: 'Jan', revenue: 65000, expenses: 35000, profit: 30000 },
        { name: 'Fev', revenue: 72000, expenses: 38000, profit: 34000 },
        { name: 'Mar', revenue: 68000, expenses: 36000, profit: 32000 },
        { name: 'Abr', revenue: 75000, expenses: 40000, profit: 35000 },
        { name: 'Mai', revenue: 78000, expenses: 42000, profit: 36000 },
        { name: 'Jun', revenue: 82000, expenses: 44000, profit: 38000 }
      ];
    } catch (error) {
      console.error('Erro ao carregar dados do gráfico:', error);
      return [];
    }
  }

  // ===== PROSTHESES =====
  static async getProstheses() {
    try {
      // Retornar dados mock para demonstração
      return [];
    } catch (error) {
      console.error('Erro ao carregar próteses:', error);
      return [];
    }
  }

  // ===== ORTHODONTIC TREATMENTS =====
  static async getOrthodonticTreatments() {
    try {
      // Retornar dados mock para demonstração
      return [];
    } catch (error) {
      console.error('Erro ao carregar tratamentos ortodônticos:', error);
      return [];
    }
  }

  // ===== REPORTS =====
  static async getBalanceSheet(startDate: string, endDate: string) {
    try {
      // Simular balanço patrimonial
      return {
        assets: {
          current_assets: {
            cash_and_equivalents: 87050.00,
            accounts_receivable: 45750.00,
            inventory: 8500.00,
            other_current_assets: 2500.00,
            total: 143800.00
          },
          non_current_assets: {
            property_plant_equipment: 125000.00,
            intangible_assets: 15000.00,
            other_non_current_assets: 5000.00,
            total: 145000.00
          },
          total_assets: 288800.00
        },
        liabilities: {
          current_liabilities: {
            accounts_payable: 26700.00,
            short_term_debt: 15000.00,
            accrued_expenses: 8500.00,
            other_current_liabilities: 3200.00,
            total: 53400.00
          },
          non_current_liabilities: {
            long_term_debt: 45000.00,
            other_non_current_liabilities: 2500.00,
            total: 47500.00
          },
          total_liabilities: 100900.00
        },
        equity: {
          share_capital: 100000.00,
          retained_earnings: 87900.00,
          other_equity: 0,
          total_equity: 187900.00
        },
        total_liabilities_equity: 288800.00
      };
    } catch (error) {
      console.error('Erro ao gerar balanço patrimonial:', error);
      throw error;
    }
  }

  static async getIncomeStatement(startDate: string, endDate: string) {
    try {
      // Simular DRE
      return {
        revenue: {
          gross_revenue: 85000.00,
          deductions: 8500.00,
          net_revenue: 76500.00
        },
        costs: {
          cost_of_goods_sold: 25000.00,
          gross_profit: 51500.00
        },
        expenses: {
          operating_expenses: {
            administrative: 15000.00,
            selling: 8000.00,
            general: 5000.00,
            total: 28000.00
          },
          financial_expenses: 2500.00,
          other_expenses: 1000.00,
          total_expenses: 31500.00
        },
        ebitda: 23500.00,
        depreciation: 8500.00,
        ebit: 15000.00,
        financial_result: -1500.00,
        profit_before_taxes: 13500.00,
        taxes: 2700.00,
        net_profit: 10800.00
      };
    } catch (error) {
      console.error('Erro ao gerar DRE:', error);
      throw error;
    }
  }

  // ===== PATIENT SPECIFIC DATA =====
  static async getPatientContracts(patientId: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contracts')
        .select('*')
        .eq('patient_id', patientId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar contratos do paciente:', error);
      return [];
    }
  }

  static async getPatientFinancialData(patientId: string) {
    try {
      // Simular dados financeiros do paciente
      return {
        totalReceivable: 1500.00,
        totalReceived: 850.00,
        totalPending: 650.00,
        totalOverdue: 0,
        accountsReceivable: [],
        payments: [],
        invoices: []
      };
    } catch (error) {
      console.error('Erro ao carregar dados financeiros do paciente:', error);
      return {
        totalReceivable: 0,
        totalReceived: 0,
        totalPending: 0,
        totalOverdue: 0,
        accountsReceivable: [],
        payments: [],
        invoices: []
      };
    }
  }

  static async getPatientAppointments(patientId: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('appointments')
        .select(`
          *,
          professional:profiles(*)
        `)
        .eq('patient_id', patientId)
        .order('start_time', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar agendamentos do paciente:', error);
      return [];
    }
  }

  static async getPatientQuotes(patientId: string) {
    try {
      // Simular orçamentos do paciente
      return [];
    } catch (error) {
      console.error('Erro ao carregar orçamentos do paciente:', error);
      return [];
    }
  }

  static async getPatientSales(patientId: string) {
    try {
      // Simular vendas do paciente
      return [];
    } catch (error) {
      console.error('Erro ao carregar vendas do paciente:', error);
      return [];
    }
  }

  static async getPatientAttachments(patientId: string) {
    try {
      // Simular anexos do paciente
      return [];
    } catch (error) {
      console.error('Erro ao carregar anexos do paciente:', error);
      return [];
    }
  }

  static async getPatientPhotos(patientId: string) {
    try {
      // Simular fotos do paciente
      return [];
    } catch (error) {
      console.error('Erro ao carregar fotos do paciente:', error);
      return [];
    }
  }

  // ===== PAYMENT METHODS =====
  static async createPayment(paymentData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('payments')
        .insert([{
          ...paymentData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar pagamento:', error);
      throw error;
    }
  }

  static async updateAccountReceivable(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('accounts_receivable')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar conta a receber:', error);
      throw error;
    }
  }

  static async updateBankAccountBalance(accountId: string, newBalance: number) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('bank_accounts')
        .update({ current_balance: newBalance })
        .eq('id', accountId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar saldo bancário:', error);
      throw error;
    }
  }

  // ===== ADDITIONAL METHODS =====
  static async getContractTemplates() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contract_templates')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) {
        console.error('Erro ao carregar templates de contrato:', error);
        throw error;
      }
      
      console.log('✅ Contract templates carregados:', data?.length);
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
      return [];
    }
  }

  static async getQuoteTemplates() {
    try {
      // Simular templates de orçamento
      return [];
    } catch (error) {
      console.error('Erro ao carregar templates de orçamento:', error);
      return [];
    }
  }

  static async updateContractSignature(contractId: string, signatureData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('contracts')
        .update({
          signature_status: 'ASSINADO',
          signed_at: new Date().toISOString(),
          status: 'ATIVO'
        })
        .eq('id', contractId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar assinatura:', error);
      throw error;
    }
  }

  static async getBankTransactions(accountId: string, filters: any) {
    try {
      // Simular transações bancárias
      return [];
    } catch (error) {
      console.error('Erro ao carregar transações:', error);
      return [];
    }
  }

  static async getCommissions() {
    try {
      // Simular comissões
      return [];
    } catch (error) {
      console.error('Erro ao carregar comissões:', error);
      return [];
    }
  }

  static async createCommission(commissionData: any) {
    try {
      // Simular criação de comissão
      return {};
    } catch (error) {
      console.error('Erro ao criar comissão:', error);
      throw error;
    }
  }

  static async updateCommission(id: string, updates: any) {
    try {
      // Simular atualização de comissão
      return {};
    } catch (error) {
      console.error('Erro ao atualizar comissão:', error);
      throw error;
    }
  }

  static async deleteCommission(id: string) {
    try {
      // Simular exclusão de comissão
      return true;
    } catch (error) {
      console.error('Erro ao excluir comissão:', error);
      throw error;
    }
  }

  static async getAuditLogs(filters: any) {
    try {
      // Simular logs de auditoria
      return [
        {
          id: '1',
          user_name: 'Dr. João Silva',
          action: 'LOGIN',
          timestamp: new Date().toISOString(),
          ip_address: '192.168.1.100'
        }
      ];
    } catch (error) {
      console.error('Erro ao carregar logs de auditoria:', error);
      return [];
    }
  }

  static async getCommissionReports(professionalId?: string, month?: number, year?: number) {
    try {
      // Simular relatórios de comissão
      return [];
    } catch (error) {
      console.error('Erro ao carregar relatórios de comissão:', error);
      return [];
    }
  }

  static async generateCommissionReport(professionalId: string, month: number, year: number) {
    try {
      // Simular geração de relatório
      return {};
    } catch (error) {
      console.error('Erro ao gerar relatório de comissão:', error);
      throw error;
    }
  }

  static async markCommissionAsPaid(reportId: string) {
    try {
      // Simular marcação como pago
      return {};
    } catch (error) {
      console.error('Erro ao marcar comissão como paga:', error);
      throw error;
    }
  }

  static async getTenantSettings() {
    try {
      // Simular configurações do tenant
      return null;
    } catch (error) {
      console.error('Erro ao carregar configurações:', error);
      return null;
    }
  }

  static async saveTenantSettings(settings: any) {
    try {
      // Simular salvamento de configurações
      console.log('Configurações salvas:', settings);
      return true;
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      throw error;
    }
  }

  // ===== ENTERPRISE METHODS =====
  static async getOrganizationalBudgets() {
    try {
      // Simular orçamentos organizacionais
      return [];
    } catch (error) {
      console.error('Erro ao carregar orçamentos organizacionais:', error);
      return [];
    }
  }

  static async getBudgetLines(budgetId: string) {
    try {
      // Simular linhas orçamentárias
      return [];
    } catch (error) {
      console.error('Erro ao carregar linhas orçamentárias:', error);
      return [];
    }
  }

  static async createBudgetLine(lineData: any) {
    try {
      // Simular criação de linha orçamentária
      return {};
    } catch (error) {
      console.error('Erro ao criar linha orçamentária:', error);
      throw error;
    }
  }

  static async updateBudgetLine(lineId: string, updates: any) {
    try {
      // Simular atualização de linha orçamentária
      return {};
    } catch (error) {
      console.error('Erro ao atualizar linha orçamentária:', error);
      throw error;
    }
  }

  static async getAssets() {
    try {
      // Simular ativos
      return [];
    } catch (error) {
      console.error('Erro ao carregar ativos:', error);
      return [];
    }
  }

  static async createAsset(assetData: any) {
    try {
      // Simular criação de ativo
      return {};
    } catch (error) {
      console.error('Erro ao criar ativo:', error);
      throw error;
    }
  }

  static async updateAsset(assetId: string, updates: any) {
    try {
      // Simular atualização de ativo
      return {};
    } catch (error) {
      console.error('Erro ao atualizar ativo:', error);
      throw error;
    }
  }

  static async getAssetCategories() {
    try {
      // Simular categorias de ativos
      return [];
    } catch (error) {
      console.error('Erro ao carregar categorias de ativos:', error);
      return [];
    }
  }

  static async getAssetLocations() {
    try {
      // Simular localizações
      return [];
    } catch (error) {
      console.error('Erro ao carregar localizações:', error);
      return [];
    }
  }

  static async createAssetMovement(movementData: any) {
    try {
      // Simular movimentação de ativo
      return {};
    } catch (error) {
      console.error('Erro ao criar movimentação:', error);
      throw error;
    }
  }

  static async createDepreciationEntry(depreciationData: any) {
    try {
      // Simular lançamento de depreciação
      return {};
    } catch (error) {
      console.error('Erro ao criar lançamento de depreciação:', error);
      throw error;
    }
  }

  static async getNFes() {
    try {
      // Simular NFes
      return [];
    } catch (error) {
      console.error('Erro ao carregar NFes:', error);
      return [];
    }
  }

  static async createNFe(nfeData: any) {
    try {
      // Simular criação de NFe
      return {};
    } catch (error) {
      console.error('Erro ao criar NFe:', error);
      throw error;
    }
  }

  static async updateNFe(nfeId: string, updates: any) {
    try {
      // Simular atualização de NFe
      return {};
    } catch (error) {
      console.error('Erro ao atualizar NFe:', error);
      throw error;
    }
  }

  static async sendNFeToSEFAZ(nfeId: string) {
    try {
      // Simular envio para SEFAZ
      return {};
    } catch (error) {
      console.error('Erro ao enviar NFe:', error);
      throw error;
    }
  }

  static async cancelNFe(nfeId: string, reason: string) {
    try {
      // Simular cancelamento de NFe
      return {};
    } catch (error) {
      console.error('Erro ao cancelar NFe:', error);
      throw error;
    }
  }

  static async getDetailedBalanceSheet(referenceDate: string) {
    try {
      // Simular balanço detalhado
      return {};
    } catch (error) {
      console.error('Erro ao gerar balanço detalhado:', error);
      throw error;
    }
  }

  static async getDetailedIncomeStatement(startDate: string, endDate: string) {
    try {
      // Simular DRE detalhada
      return {};
    } catch (error) {
      console.error('Erro ao gerar DRE detalhada:', error);
      throw error;
    }
  }

  static async getCashFlowStatement(startDate: string, endDate: string) {
    try {
      // Simular DFC
      return {};
    } catch (error) {
      console.error('Erro ao gerar DFC:', error);
      throw error;
    }
  }

  static async getTaxConfiguration() {
    try {
      // Simular configuração fiscal
      return {
        tax_regime: 'SIMPLES_NACIONAL',
        iss_rate: 5.0,
        pis_rate: 3.0,
        cofins_rate: 13.8,
        simples_rate: 6.0
      };
    } catch (error) {
      console.error('Erro ao carregar configuração fiscal:', error);
      return {};
    }
  }

  static async exportReport(reportType: string, dateRange: any, format: string) {
    try {
      // Simular exportação
      console.log(`Exportando ${reportType} em ${format}`);
      return Promise.resolve();
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      throw error;
    }
  }

  static async getUsers() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('profiles')
        .select('id, first_name, last_name, email')
        .eq('status', 'active')
        .order('first_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
      return [];
    }
  }

  static async getFinancialCategories() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('financial_categories')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar categorias financeiras:', error);
      return [];
    }
  }

  static async getChartOfAccounts() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('chart_of_accounts')
        .select('*')
        .eq('active', true)
        .order('code');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar plano de contas:', error);
      return [];
    }
  }

  static async createChartOfAccount(accountData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('chart_of_accounts')
        .insert([{
          ...accountData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar conta contábil:', error);
      throw error;
    }
  }

  static async updateChartOfAccount(id: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('chart_of_accounts')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar conta contábil:', error);
      throw error;
    }
  }

  static async createAccountingEntry(entryData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('accounting_entries')
        .insert([{
          ...entryData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar lançamento contábil:', error);
      throw error;
    }
  }

  static async createInvoiceRequest(invoiceData: any) {
    try {
      // Simular solicitação de nota fiscal
      console.log('Solicitação de NF criada:', invoiceData);
      return {};
    } catch (error) {
      console.error('Erro ao solicitar nota fiscal:', error);
      throw error;
    }
  }

  static async deletePatientAttachment(attachmentId: string) {
    try {
      // Simular exclusão de anexo
      return true;
    } catch (error) {
      console.error('Erro ao excluir anexo:', error);
      throw error;
    }
  }

  static async createOrthodonticContract(orthodonticData: any) {
    try {
      // Simular contrato ortodôntico
      return {};
    } catch (error) {
      console.error('Erro ao criar contrato ortodôntico:', error);
      throw error;
    }
  }

  static async generateOrthodonticInstallments(contractId: string, startDate: string, monthlyFee: number, totalSessions: number, paymentDay: number) {
    try {
      // Simular geração de parcelas
      return {};
    } catch (error) {
      console.error('Erro ao gerar parcelas:', error);
      throw error;
    }
  }

  static async createApprovalWorkflow(workflowData: any) {
    try {
      // Simular workflow de aprovação
      return {};
    } catch (error) {
      console.error('Erro ao criar workflow:', error);
      throw error;
    }
  }

  /**
   * Sprint 8: Buscar pacientes por nome/CPF (função faltante)
   * Implementado conforme melhores práticas React 2025
   */
  static async searchPatients(searchTerm: string, tenantId: string = CURRENT_TENANT_ID) {
    try {
      if (!searchTerm || searchTerm.length < 2) {
        return [];
      }

      const { data, error } = await supabase
        .from('patients')
        .select('id, first_name, last_name, cpf, phone, email, birth_date')
        .eq('tenant_id', tenantId)
        .or(`first_name.ilike.%${searchTerm}%,last_name.ilike.%${searchTerm}%,cpf.ilike.%${searchTerm}%`)
        .order('first_name')
        .limit(20);

      if (error) {
        console.error('Erro ao buscar pacientes:', error);
        return [];
      }

      return data || [];
    } catch (error) {
      console.error('Erro na busca de pacientes:', error);
      return [];
    }
  }

  /**
   * Sprint 8: Criar prótese (função faltante)
   * Implementado conforme melhores práticas Supabase 2025
   */
  static async createProsthesis(prosthesisData: any, tenantId: string = CURRENT_TENANT_ID) {
    try {
      const { data, error } = await supabase
        .from('prostheses')
        .insert({
          ...prosthesisData,
          tenant_id: tenantId,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        })
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar prótese:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Erro na criação de prótese:', error);
      throw error;
    }
  }
}