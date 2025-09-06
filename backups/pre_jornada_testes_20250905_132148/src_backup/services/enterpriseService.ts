import { FinancialService } from './financialService';
import type { 
  OrganizationalBudget, 
  BudgetLine, 
  Asset, 
  AssetCategory, 
  AssetMovement,
  NFe,
  BalanceSheetDetailed,
  IncomeStatementDetailed,
  CashFlowStatement,
  ApprovalWorkflow
} from '../types/enterprise';

export class EnterpriseService extends FinancialService {
  
  // ===== ORÇAMENTO ORGANIZACIONAL =====
  static async getOrganizationalBudgets() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('organizational_budgets')
        .select('*')
        .order('fiscal_year', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar orçamentos organizacionais:', error);
      return [];
    }
  }

  static async createOrganizationalBudget(budgetData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('organizational_budgets')
        .insert([{
          ...budgetData,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar orçamento organizacional:', error);
      throw error;
    }
  }

  static async getBudgetLines(budgetId: string) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('budget_lines')
        .select(`
          *,
          cost_center:cost_centers(*),
          account:chart_of_accounts(*),
          category:financial_categories(*)
        `)
        .eq('budget_id', budgetId)
        .order('line_type', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar linhas orçamentárias:', error);
      return [];
    }
  }

  static async createBudgetLine(lineData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('budget_lines')
        .insert([{
          ...lineData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar linha orçamentária:', error);
      throw error;
    }
  }

  static async updateBudgetLine(lineId: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('budget_lines')
        .update(updates)
        .eq('id', lineId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar linha orçamentária:', error);
      throw error;
    }
  }

  // ===== WORKFLOW DE APROVAÇÃO =====
  static async createApprovalWorkflow(workflowData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('approval_workflows')
        .insert([{
          ...workflowData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar workflow de aprovação:', error);
      throw error;
    }
  }

  // ===== GESTÃO DE PATRIMÔNIO =====
  static async getAssets() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('assets')
        .select(`
          *,
          category:asset_categories(*),
          location:asset_locations(*),
          responsible:profiles(*)
        `)
        .order('asset_code');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar ativos:', error);
      return [];
    }
  }

  static async createAsset(assetData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('assets')
        .insert([{
          ...assetData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar ativo:', error);
      throw error;
    }
  }

  static async updateAsset(assetId: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('assets')
        .update(updates)
        .eq('id', assetId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar ativo:', error);
      throw error;
    }
  }

  static async getAssetCategories() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('asset_categories')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar categorias de ativos:', error);
      return [];
    }
  }

  static async getAssetLocations() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('asset_locations')
        .select('*')
        .eq('active', true)
        .order('name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar localizações:', error);
      return [];
    }
  }

  static async createAssetMovement(movementData: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('asset_movements')
        .insert([{
          ...movementData,
          tenant_id: await this.getCurrentTenantId()
        }])
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar movimentação de ativo:', error);
      throw error;
    }
  }

  static async createDepreciationEntry(depreciationData: any) {
    try {
      // Criar lançamento contábil automático para depreciação
      const entryData = {
        entry_number: `DEP-${depreciationData.period}-${Date.now().toString().slice(-6)}`,
        entry_date: new Date().toISOString().split('T')[0],
        description: depreciationData.description,
        total_debit: depreciationData.depreciation_amount,
        total_credit: depreciationData.depreciation_amount,
        entry_type: 'AUTOMATICO',
        source_type: 'DEPRECIACAO',
        source_id: depreciationData.asset_id,
        status: 'CONFIRMADO'
      };

      return await this.createAccountingEntry(entryData);
    } catch (error) {
      console.error('Erro ao criar lançamento de depreciação:', error);
      throw error;
    }
  }

  // ===== NFe =====
  static async getNFes() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('nfes')
        .select(`
          *,
          nfe_items:nfe_items(*),
          customer:customers(*)
        `)
        .order('nfe_number', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao carregar NFes:', error);
      return [];
    }
  }

  static async createNFe(nfeData: any) {
    try {
      const client = this.getClient();
      
      // Gerar número sequencial da NFe
      const { data: lastNFe } = await client
        .from('nfes')
        .select('nfe_number')
        .eq('tenant_id', await this.getCurrentTenantId())
        .order('nfe_number', { ascending: false })
        .limit(1)
        .single();

      const nextNumber = (lastNFe?.nfe_number || 0) + 1;
      
      // Gerar chave da NFe (simplificada para demo)
      const nfeKey = this.generateNFeKey(nextNumber, nfeData.nfe_series);

      const { data: nfe, error: nfeError } = await client
        .from('nfes')
        .insert([{
          ...nfeData,
          nfe_number: nextNumber,
          nfe_key: nfeKey,
          tenant_id: await this.getCurrentTenantId(),
          created_by: await this.getCurrentUserId()
        }])
        .select()
        .single();

      if (nfeError) throw nfeError;

      // Inserir itens da NFe
      if (nfeData.items && nfeData.items.length > 0) {
        const items = nfeData.items.map((item: any, index: number) => ({
          ...item,
          tenant_id: await this.getCurrentTenantId(),
          nfe_id: nfe.id,
          item_sequence: index + 1,
          // Calcular impostos
          total_value: item.quantity * item.unit_value - (item.discount_value || 0),
          iss_rate: 5.0,
          iss_value: (item.quantity * item.unit_value - (item.discount_value || 0)) * 0.05,
          pis_rate: 3.0,
          pis_value: (item.quantity * item.unit_value - (item.discount_value || 0)) * 0.03,
          cofins_rate: 13.8,
          cofins_value: (item.quantity * item.unit_value - (item.discount_value || 0)) * 0.138,
          icms_origin: '0',
          icms_cst: '41',
          icms_rate: 0,
          icms_value: 0,
          pis_cst: '01',
          cofins_cst: '01'
        }));

        const { error: itemsError } = await client
          .from('nfe_items')
          .insert(items);

        if (itemsError) throw itemsError;
      }

      return nfe;
    } catch (error) {
      console.error('Erro ao criar NFe:', error);
      throw error;
    }
  }

  static async updateNFe(nfeId: string, updates: any) {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('nfes')
        .update(updates)
        .eq('id', nfeId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao atualizar NFe:', error);
      throw error;
    }
  }

  static async sendNFeToSEFAZ(nfeId: string) {
    try {
      // Simular envio para SEFAZ
      const authorizationProtocol = `SP${Date.now().toString().slice(-12)}`;
      
      const updates = {
        status: 'AUTORIZADA',
        authorization_protocol: authorizationProtocol,
        authorization_date: new Date().toISOString()
      };

      return await this.updateNFe(nfeId, updates);
    } catch (error) {
      console.error('Erro ao enviar NFe para SEFAZ:', error);
      throw error;
    }
  }

  static async cancelNFe(nfeId: string, reason: string) {
    try {
      const cancellationProtocol = `CANC${Date.now().toString().slice(-10)}`;
      
      const updates = {
        status: 'CANCELADA',
        cancellation_reason: reason,
        cancellation_protocol: cancellationProtocol
      };

      return await this.updateNFe(nfeId, updates);
    } catch (error) {
      console.error('Erro ao cancelar NFe:', error);
      throw error;
    }
  }

  private static generateNFeKey(number: number, series: number): string {
    // Gerar chave simplificada para demo (44 dígitos)
    const uf = '35'; // São Paulo
    const year = new Date().getFullYear().toString().slice(-2);
    const month = String(new Date().getMonth() + 1).padStart(2, '0');
    const cnpj = '12345678000190'; // CNPJ da empresa
    const model = '55'; // NFe
    const seriesStr = String(series).padStart(3, '0');
    const numberStr = String(number).padStart(9, '0');
    const dv = '1'; // Dígito verificador simplificado
    const emission = '1'; // Emissão normal
    const random = Math.floor(Math.random() * 100000000).toString().padStart(8, '0');

    return `${uf}${year}${month}${cnpj}${model}${seriesStr}${numberStr}${dv}${emission}${random}`;
  }

  // ===== RELATÓRIOS CONTÁBEIS DETALHADOS =====
  static async getDetailedBalanceSheet(referenceDate: string): Promise<BalanceSheetDetailed> {
    try {
      // Mock data detalhado para balanço patrimonial
      return {
        reference_date: referenceDate,
        assets: {
          current_assets: {
            cash_and_equivalents: {
              accounts: [
                { account_id: '1', account_code: '1.1.1.001', account_name: 'Caixa Geral', debit_balance: 5000, credit_balance: 0, net_balance: 5000 },
                { account_id: '2', account_code: '1.1.1.002', account_name: 'Banco Bradesco CC', debit_balance: 68550, credit_balance: 0, net_balance: 68550 }
              ],
              total: 73550
            },
            accounts_receivable: {
              accounts: [
                { account_id: '3', account_code: '1.1.2.001', account_name: 'Clientes Nacionais', debit_balance: 13580, credit_balance: 0, net_balance: 13580 }
              ],
              total: 13580
            },
            inventory: {
              accounts: [
                { account_id: '4', account_code: '1.1.3.001', account_name: 'Estoque de Materiais', debit_balance: 8500, credit_balance: 0, net_balance: 8500 }
              ],
              total: 8500
            },
            prepaid_expenses: {
              accounts: [
                { account_id: '5', account_code: '1.1.4.001', account_name: 'Seguros a Vencer', debit_balance: 2500, credit_balance: 0, net_balance: 2500 }
              ],
              total: 2500
            },
            other_current_assets: {
              accounts: [],
              total: 0
            },
            total_current_assets: 98130
          },
          non_current_assets: {
            investments: {
              accounts: [],
              total: 0
            },
            property_plant_equipment: {
              accounts: [
                { account_id: '6', account_code: '1.2.1.001', account_name: 'Equipamentos Médicos', debit_balance: 125000, credit_balance: 0, net_balance: 125000 }
              ],
              total: 125000
            },
            intangible_assets: {
              accounts: [
                { account_id: '7', account_code: '1.2.2.001', account_name: 'Software', debit_balance: 15000, credit_balance: 0, net_balance: 15000 }
              ],
              total: 15000
            },
            other_non_current_assets: {
              accounts: [
                { account_id: '8', account_code: '1.2.3.001', account_name: 'Depósitos Judiciais', debit_balance: 5000, credit_balance: 0, net_balance: 5000 }
              ],
              total: 5000
            },
            total_non_current_assets: 145000
          },
          total_assets: 243130
        },
        liabilities: {
          current_liabilities: {
            accounts_payable: {
              accounts: [
                { account_id: '9', account_code: '2.1.1.001', account_name: 'Fornecedores Nacionais', debit_balance: 0, credit_balance: 26700, net_balance: 26700 }
              ],
              total: 26700
            },
            short_term_debt: {
              accounts: [
                { account_id: '10', account_code: '2.1.2.001', account_name: 'Empréstimos Bancários', debit_balance: 0, credit_balance: 15000, net_balance: 15000 }
              ],
              total: 15000
            },
            accrued_expenses: {
              accounts: [
                { account_id: '11', account_code: '2.1.3.001', account_name: 'Salários a Pagar', debit_balance: 0, credit_balance: 8500, net_balance: 8500 }
              ],
              total: 8500
            },
            taxes_payable: {
              accounts: [
                { account_id: '12', account_code: '2.1.4.001', account_name: 'Impostos a Recolher', debit_balance: 0, credit_balance: 3200, net_balance: 3200 }
              ],
              total: 3200
            },
            other_current_liabilities: {
              accounts: [],
              total: 0
            },
            total_current_liabilities: 53400
          },
          non_current_liabilities: {
            long_term_debt: {
              accounts: [
                { account_id: '13', account_code: '2.2.1.001', account_name: 'Financiamentos de Longo Prazo', debit_balance: 0, credit_balance: 45000, net_balance: 45000 }
              ],
              total: 45000
            },
            deferred_tax_liabilities: {
              accounts: [],
              total: 0
            },
            other_non_current_liabilities: {
              accounts: [
                { account_id: '14', account_code: '2.2.2.001', account_name: 'Provisões Diversas', debit_balance: 0, credit_balance: 2500, net_balance: 2500 }
              ],
              total: 2500
            },
            total_non_current_liabilities: 47500
          },
          total_liabilities: 100900
        },
        equity: {
          share_capital: {
            accounts: [
              { account_id: '15', account_code: '3.1.1.001', account_name: 'Capital Social', debit_balance: 0, credit_balance: 100000, net_balance: 100000 }
            ],
            total: 100000
          },
          capital_reserves: {
            accounts: [],
            total: 0
          },
          retained_earnings: {
            accounts: [
              { account_id: '16', account_code: '3.2.1.001', account_name: 'Lucros Acumulados', debit_balance: 0, credit_balance: 42230, net_balance: 42230 }
            ],
            total: 42230
          },
          other_comprehensive_income: {
            accounts: [],
            total: 0
          },
          total_equity: 142230
        },
        total_liabilities_equity: 243130
      };
    } catch (error) {
      console.error('Erro ao gerar balanço patrimonial detalhado:', error);
      throw error;
    }
  }

  static async getDetailedIncomeStatement(startDate: string, endDate: string): Promise<IncomeStatementDetailed> {
    try {
      // Mock data detalhado para DRE
      return {
        reference_period: `${startDate} a ${endDate}`,
        start_date: startDate,
        end_date: endDate,
        revenue: {
          gross_revenue: {
            accounts: [
              { account_id: '17', account_code: '4.1.1.001', account_name: 'Receita de Consultas', debit_balance: 0, credit_balance: 65000, net_balance: 65000 },
              { account_id: '18', account_code: '4.1.1.002', account_name: 'Receita de Exames', debit_balance: 0, credit_balance: 20000, net_balance: 20000 }
            ],
            total: 85000
          },
          sales_deductions: {
            returns_and_cancellations: {
              accounts: [
                { account_id: '19', account_code: '4.2.1.001', account_name: 'Devoluções', debit_balance: 1000, credit_balance: 0, net_balance: 1000 }
              ],
              total: 1000
            },
            sales_discounts: {
              accounts: [
                { account_id: '20', account_code: '4.2.2.001', account_name: 'Descontos Comerciais', debit_balance: 2000, credit_balance: 0, net_balance: 2000 }
              ],
              total: 2000
            },
            taxes_on_sales: {
              accounts: [
                { account_id: '21', account_code: '4.2.3.001', account_name: 'ISS sobre Vendas', debit_balance: 4250, credit_balance: 0, net_balance: 4250 },
                { account_id: '22', account_code: '4.2.3.002', account_name: 'PIS sobre Vendas', debit_balance: 1250, credit_balance: 0, net_balance: 1250 }
              ],
              total: 5500
            },
            total_deductions: 8500
          },
          net_revenue: 76500
        },
        costs: {
          cost_of_goods_sold: {
            accounts: [],
            total: 0
          },
          cost_of_services: {
            accounts: [
              { account_id: '23', account_code: '5.1.1.001', account_name: 'Custo dos Serviços', debit_balance: 25000, credit_balance: 0, net_balance: 25000 }
            ],
            total: 25000
          },
          total_costs: 25000,
          gross_profit: 51500
        },
        expenses: {
          selling_expenses: {
            accounts: [
              { account_id: '24', account_code: '5.2.1.001', account_name: 'Marketing e Publicidade', debit_balance: 8000, credit_balance: 0, net_balance: 8000 }
            ],
            total: 8000
          },
          administrative_expenses: {
            accounts: [
              { account_id: '25', account_code: '5.2.2.001', account_name: 'Salários Administrativos', debit_balance: 15000, credit_balance: 0, net_balance: 15000 }
            ],
            total: 15000
          },
          other_operating_expenses: {
            accounts: [
              { account_id: '26', account_code: '5.2.3.001', account_name: 'Outras Despesas', debit_balance: 5000, credit_balance: 0, net_balance: 5000 }
            ],
            total: 5000
          },
          total_operating_expenses: 28000,
          operating_result: 23500
        },
        financial_result: {
          financial_revenues: {
            accounts: [
              { account_id: '27', account_code: '6.1.1.001', account_name: 'Receitas Financeiras', debit_balance: 0, credit_balance: 1000, net_balance: 1000 }
            ],
            total: 1000
          },
          financial_expenses: {
            accounts: [
              { account_id: '28', account_code: '6.2.1.001', account_name: 'Despesas Financeiras', debit_balance: 2500, credit_balance: 0, net_balance: 2500 }
            ],
            total: 2500
          },
          net_financial_result: -1500
        },
        other_results: {
          other_revenues: {
            accounts: [],
            total: 0
          },
          other_expenses: {
            accounts: [],
            total: 0
          },
          net_other_results: 0
        },
        result_before_taxes: 22000,
        income_tax_and_contributions: {
          current_tax: 3300,
          deferred_tax: 400,
          total_tax: 3700
        },
        net_result: 18300
      };
    } catch (error) {
      console.error('Erro ao gerar DRE detalhada:', error);
      throw error;
    }
  }

  static async getCashFlowStatement(startDate: string, endDate: string): Promise<CashFlowStatement> {
    try {
      // Mock data para DFC
      return {
        reference_period: `${startDate} a ${endDate}`,
        start_date: startDate,
        end_date: endDate,
        operating_activities: {
          net_income: 18300,
          adjustments: {
            depreciation_amortization: 8500,
            provisions: 2000,
            other_adjustments: 500,
            total_adjustments: 11000
          },
          working_capital_changes: {
            accounts_receivable_change: -5000,
            inventory_change: -2000,
            accounts_payable_change: 3000,
            other_working_capital_changes: 1000,
            total_working_capital_changes: -3000
          },
          net_cash_from_operating: 26300
        },
        investing_activities: {
          property_plant_equipment_purchases: -15000,
          property_plant_equipment_sales: 2000,
          investments_purchases: 0,
          investments_sales: 0,
          other_investing_activities: 0,
          net_cash_from_investing: -13000
        },
        financing_activities: {
          debt_proceeds: 10000,
          debt_payments: -8000,
          equity_proceeds: 0,
          dividends_paid: -5000,
          other_financing_activities: 0,
          net_cash_from_financing: -3000
        },
        net_cash_change: 10300,
        cash_beginning_period: 63250,
        cash_end_period: 73550
      };
    } catch (error) {
      console.error('Erro ao gerar DFC:', error);
      throw error;
    }
  }

  // ===== CONFIGURAÇÃO FISCAL =====
  static async getTaxConfiguration() {
    try {
      const client = this.getClient();
      const { data, error } = await client
        .from('tax_configurations')
        .select('*')
        .eq('tenant_id', await this.getCurrentTenantId())
        .eq('active', true)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      
      // Retornar configuração padrão se não existir
      return data || {
        tax_regime: 'SIMPLES_NACIONAL',
        iss_rate: 5.0,
        pis_rate: 3.0,
        cofins_rate: 13.8,
        simples_rate: 6.0
      };
    } catch (error) {
      console.error('Erro ao carregar configuração fiscal:', error);
      return {
        tax_regime: 'SIMPLES_NACIONAL',
        iss_rate: 5.0,
        pis_rate: 3.0,
        cofins_rate: 13.8,
        simples_rate: 6.0
      };
    }
  }

  // ===== EXPORTAÇÃO DE RELATÓRIOS =====
  static async exportReport(reportType: string, dateRange: any, format: string) {
    try {
      // Simular exportação
      console.log(`Exportando relatório ${reportType} em formato ${format}`);
      console.log('Período:', dateRange);
      
      // Em produção, aqui seria feita a chamada para gerar o arquivo
      return Promise.resolve();
    } catch (error) {
      console.error('Erro ao exportar relatório:', error);
      throw error;
    }
  }

  // ===== UTILITÁRIOS =====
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
}