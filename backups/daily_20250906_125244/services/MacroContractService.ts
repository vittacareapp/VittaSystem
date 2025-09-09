import { supabase } from '../lib/supabase';

/**
 * Serviço de Contratos Macro + Anexos
 * Implementa o fluxo: Wizard Avaliação → Contrato Macro → Anexos → Orçamento → Venda
 */

export interface MacroContract {
  id: string;
  tenant_id: string;
  patient_id: string;
  contract_number: string;
  contract_type: 'macro' | 'additive';
  parent_contract_id?: string; // Para aditivos
  
  // Dados do contrato macro
  clinic_data: {
    name: string;
    cnpj: string;
    address: string;
    responsible_professional: string;
  };
  
  patient_data: {
    name: string;
    cpf: string;
    rg: string;
    address: string;
    phone: string;
    email: string;
  };
  
  // Cláusulas macro
  general_clauses: {
    service_authorization: boolean;
    professional_authorization: boolean;
    emergency_authorization: boolean;
    data_treatment_consent: boolean;
    payment_terms_acceptance: boolean;
  };
  
  // Vigência
  validity: {
    start_date: string;
    end_date: string;
    auto_renewal: boolean;
  };
  
  // Status
  status: 'draft' | 'pending_signature' | 'signed' | 'active' | 'expired';
  signature_data?: {
    signed_at: string;
    signature_method: 'digital' | 'physical';
    signature_hash?: string;
  };
  
  created_at: string;
  updated_at: string;
}

export interface ContractAnnex {
  id: string;
  macro_contract_id: string;
  tenant_id: string;
  
  // Dados específicos do procedimento
  procedure_data: {
    service_id: string;
    service_name: string;
    professional_id: string;
    professional_name: string;
    estimated_sessions: number;
    session_duration: number;
  };
  
  // Cronograma
  schedule: {
    start_date: string;
    estimated_end_date: string;
    frequency: string; // 'weekly', 'biweekly', 'monthly'
    preferred_times: string[];
  };
  
  // Financeiro
  financial: {
    total_value: number;
    payment_method: 'cash' | 'installments' | 'insurance';
    installments_count?: number;
    installment_value?: number;
    down_payment?: number;
    insurance_data?: any;
  };
  
  // Status do anexo
  status: 'pending' | 'approved' | 'in_progress' | 'completed' | 'cancelled';
  
  created_at: string;
  updated_at: string;
}

export interface TreatmentQuote {
  id: string;
  macro_contract_id: string;
  annexes_ids: string[];
  tenant_id: string;
  patient_id: string;
  
  // Dados do orçamento
  quote_number: string;
  total_value: number;
  procedures: Array<{
    annex_id: string;
    service_name: string;
    professional_name: string;
    value: number;
    sessions: number;
  }>;
  
  // Condições comerciais
  commercial_terms: {
    validity_days: number;
    payment_options: Array<{
      method: string;
      installments?: number;
      discount?: number;
    }>;
  };
  
  // Conversão em venda
  conversion: {
    converted_to_sale: boolean;
    sale_id?: string;
    converted_at?: string;
    conversion_method: 'immediate' | 'posterior';
  };
  
  status: 'draft' | 'presented' | 'accepted' | 'rejected' | 'expired';
  
  created_at: string;
  updated_at: string;
}

export class MacroContractService {
  
  /**
   * Gerar contrato macro a partir do Wizard de Avaliação
   */
  static async generateMacroContract(
    patientId: string,
    evaluationData: any,
    tenantId: string
  ): Promise<MacroContract> {
    try {
      // Buscar dados do paciente
      const { data: patient } = await supabase
        .from('patients')
        .select('*')
        .eq('id', patientId)
        .single();

      if (!patient) {
        throw new Error('Paciente não encontrado');
      }

      // Buscar dados da clínica/tenant
      const { data: tenant } = await supabase
        .from('tenants')
        .select('*')
        .eq('id', tenantId)
        .single();

      // Gerar número do contrato
      const contractNumber = await this.generateContractNumber(tenantId);

      const macroContract: Omit<MacroContract, 'id' | 'created_at' | 'updated_at'> = {
        tenant_id: tenantId,
        patient_id: patientId,
        contract_number: contractNumber,
        contract_type: 'macro',
        
        clinic_data: {
          name: tenant?.name || 'VittaSystem Clinical Default',
          cnpj: tenant?.cnpj || '00.000.000/0001-00',
          address: tenant?.address || 'Endereço da Clínica',
          responsible_professional: evaluationData.professional_name || 'Dr. Responsável'
        },
        
        patient_data: {
          name: `${patient.first_name} ${patient.last_name}`,
          cpf: patient.cpf,
          rg: patient.rg || 'Não informado',
          address: patient.address || 'Não informado',
          phone: patient.phone,
          email: patient.email
        },
        
        general_clauses: {
          service_authorization: true,
          professional_authorization: true,
          emergency_authorization: true,
          data_treatment_consent: true,
          payment_terms_acceptance: true
        },
        
        validity: {
          start_date: new Date().toISOString().split('T')[0],
          end_date: new Date(Date.now() + 2 * 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 2 anos
          auto_renewal: true
        },
        
        status: 'draft'
      };

      // Inserir contrato macro
      const { data: insertedContract, error } = await supabase
        .from('macro_contracts')
        .insert(macroContract)
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar contrato macro:', error);
        throw error;
      }

      console.log('✅ Contrato macro criado:', insertedContract.contract_number);
      return insertedContract;

    } catch (error) {
      console.error('Erro ao gerar contrato macro:', error);
      throw error;
    }
  }

  /**
   * Criar anexos para cada procedimento definido no wizard
   */
  static async createProcedureAnnexes(
    macroContractId: string,
    procedures: Array<{
      service_id: string;
      professional_id: string;
      estimated_sessions: number;
      total_value: number;
      payment_terms: any;
    }>,
    tenantId: string
  ): Promise<ContractAnnex[]> {
    try {
      const annexes: ContractAnnex[] = [];

      for (const procedure of procedures) {
        // Buscar dados do serviço
        const { data: service } = await supabase
          .from('services')
          .select('name, duration_minutes')
          .eq('id', procedure.service_id)
          .single();

        // Buscar dados do profissional
        const { data: professional } = await supabase
          .from('profiles')
          .select('first_name, last_name')
          .eq('id', procedure.professional_id)
          .single();

        const annex: Omit<ContractAnnex, 'id' | 'created_at' | 'updated_at'> = {
          macro_contract_id: macroContractId,
          tenant_id: tenantId,
          
          procedure_data: {
            service_id: procedure.service_id,
            service_name: service?.name || 'Serviço não especificado',
            professional_id: procedure.professional_id,
            professional_name: professional ? `${professional.first_name} ${professional.last_name}` : 'Profissional',
            estimated_sessions: procedure.estimated_sessions,
            session_duration: service?.duration_minutes || 60
          },
          
          schedule: {
            start_date: new Date().toISOString().split('T')[0],
            estimated_end_date: new Date(Date.now() + procedure.estimated_sessions * 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            frequency: 'weekly',
            preferred_times: ['14:00', '15:00', '16:00']
          },
          
          financial: {
            total_value: procedure.total_value,
            payment_method: procedure.payment_terms?.method || 'installments',
            installments_count: procedure.payment_terms?.installments || 1,
            installment_value: procedure.total_value / (procedure.payment_terms?.installments || 1),
            down_payment: procedure.payment_terms?.down_payment || 0
          },
          
          status: 'pending'
        };

        // Inserir anexo
        const { data: insertedAnnex, error } = await supabase
          .from('contract_annexes')
          .insert(annex)
          .select()
          .single();

        if (error) {
          console.error('Erro ao criar anexo:', error);
          continue;
        }

        annexes.push(insertedAnnex);
      }

      console.log('✅ Anexos criados:', annexes.length);
      return annexes;

    } catch (error) {
      console.error('Erro ao criar anexos:', error);
      throw error;
    }
  }

  /**
   * Gerar orçamento a partir dos anexos
   */
  static async generateQuoteFromAnnexes(
    macroContractId: string,
    annexesIds: string[],
    tenantId: string
  ): Promise<TreatmentQuote> {
    try {
      // Buscar contrato macro
      const { data: macroContract } = await supabase
        .from('macro_contracts')
        .select('*')
        .eq('id', macroContractId)
        .single();

      // Buscar anexos
      const { data: annexes } = await supabase
        .from('contract_annexes')
        .select('*')
        .in('id', annexesIds);

      if (!annexes || annexes.length === 0) {
        throw new Error('Nenhum anexo encontrado');
      }

      // Calcular valor total
      const totalValue = annexes.reduce((sum, annex) => sum + annex.financial.total_value, 0);

      // Gerar número do orçamento
      const quoteNumber = await this.generateQuoteNumber(tenantId);

      const quote: Omit<TreatmentQuote, 'id' | 'created_at' | 'updated_at'> = {
        macro_contract_id: macroContractId,
        annexes_ids: annexesIds,
        tenant_id: tenantId,
        patient_id: macroContract.patient_id,
        
        quote_number: quoteNumber,
        total_value: totalValue,
        
        procedures: annexes.map(annex => ({
          annex_id: annex.id,
          service_name: annex.procedure_data.service_name,
          professional_name: annex.procedure_data.professional_name,
          value: annex.financial.total_value,
          sessions: annex.procedure_data.estimated_sessions
        })),
        
        commercial_terms: {
          validity_days: 30,
          payment_options: [
            { method: 'cash', discount: 10 },
            { method: 'installments', installments: 3 },
            { method: 'installments', installments: 6 },
            { method: 'installments', installments: 12 }
          ]
        },
        
        conversion: {
          converted_to_sale: false,
          conversion_method: 'immediate'
        },
        
        status: 'draft'
      };

      // Inserir orçamento
      const { data: insertedQuote, error } = await supabase
        .from('treatment_quotes')
        .insert(quote)
        .select()
        .single();

      if (error) {
        console.error('Erro ao criar orçamento:', error);
        throw error;
      }

      console.log('✅ Orçamento gerado:', insertedQuote.quote_number, '- Valor:', totalValue);
      return insertedQuote;

    } catch (error) {
      console.error('Erro ao gerar orçamento:', error);
      throw error;
    }
  }

  /**
   * Converter orçamento em venda
   */
  static async convertQuoteToSale(
    quoteId: string,
    paymentTerms: any,
    conversionMethod: 'immediate' | 'posterior' = 'immediate'
  ): Promise<any> {
    try {
      // Buscar orçamento
      const { data: quote } = await supabase
        .from('treatment_quotes')
        .select('*')
        .eq('id', quoteId)
        .single();

      if (!quote) {
        throw new Error('Orçamento não encontrado');
      }

      // Atualizar status do orçamento
      await supabase
        .from('treatment_quotes')
        .update({
          status: 'accepted',
          conversion: {
            converted_to_sale: true,
            converted_at: new Date().toISOString(),
            conversion_method: conversionMethod
          }
        })
        .eq('id', quoteId);

      // Criar venda
      const saleData = {
        tenant_id: quote.tenant_id,
        patient_id: quote.patient_id,
        quote_id: quoteId,
        macro_contract_id: quote.macro_contract_id,
        sale_number: await this.generateSaleNumber(quote.tenant_id),
        total_value: quote.total_value,
        payment_terms: paymentTerms,
        status: 'confirmed',
        conversion_method: conversionMethod
      };

      const { data: sale, error: saleError } = await supabase
        .from('sales')
        .insert(saleData)
        .select()
        .single();

      if (saleError) {
        throw saleError;
      }

      // Gerar contas a receber
      await this.generateAccountsReceivable(sale.id, paymentTerms, quote.tenant_id);

      console.log('✅ Venda criada:', sale.sale_number, '- Método:', conversionMethod);
      return sale;

    } catch (error) {
      console.error('Erro ao converter orçamento em venda:', error);
      throw error;
    }
  }

  /**
   * Gerar contas a receber automáticas
   */
  static async generateAccountsReceivable(
    saleId: string,
    paymentTerms: any,
    tenantId: string
  ): Promise<any[]> {
    try {
      const receivables = [];

      if (paymentTerms.method === 'cash') {
        // Pagamento à vista
        receivables.push({
          tenant_id: tenantId,
          sale_id: saleId,
          description: 'Pagamento à vista',
          amount: paymentTerms.total_value,
          due_date: new Date().toISOString().split('T')[0],
          status: 'pending'
        });
      } else if (paymentTerms.method === 'installments') {
        // Parcelado
        const installmentValue = paymentTerms.total_value / paymentTerms.installments_count;
        
        for (let i = 1; i <= paymentTerms.installments_count; i++) {
          const dueDate = new Date();
          dueDate.setMonth(dueDate.getMonth() + i - 1);
          
          receivables.push({
            tenant_id: tenantId,
            sale_id: saleId,
            description: `Parcela ${i}/${paymentTerms.installments_count}`,
            amount: installmentValue,
            due_date: dueDate.toISOString().split('T')[0],
            installment_number: i,
            status: 'pending'
          });
        }
      }

      // Inserir contas a receber
      const { data: insertedReceivables, error } = await supabase
        .from('accounts_receivable')
        .insert(receivables)
        .select();

      if (error) {
        throw error;
      }

      console.log('✅ Contas a receber geradas:', insertedReceivables.length);
      return insertedReceivables;

    } catch (error) {
      console.error('Erro ao gerar contas a receber:', error);
      throw error;
    }
  }

  /**
   * Gerar números sequenciais
   */
  static async generateContractNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const { data } = await supabase
      .from('macro_contracts')
      .select('contract_number')
      .eq('tenant_id', tenantId)
      .like('contract_number', `MACRO-${year}-%`)
      .order('created_at', { ascending: false })
      .limit(1);

    const lastNumber = data?.[0]?.contract_number;
    const sequence = lastNumber ? parseInt(lastNumber.split('-')[2]) + 1 : 1;
    
    return `MACRO-${year}-${sequence.toString().padStart(4, '0')}`;
  }

  static async generateQuoteNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    const { data } = await supabase
      .from('treatment_quotes')
      .select('quote_number')
      .eq('tenant_id', tenantId)
      .like('quote_number', `ORC-${year}${month}-%`)
      .order('created_at', { ascending: false })
      .limit(1);

    const lastNumber = data?.[0]?.quote_number;
    const sequence = lastNumber ? parseInt(lastNumber.split('-')[1].substring(6)) + 1 : 1;
    
    return `ORC-${year}${month}-${sequence.toString().padStart(4, '0')}`;
  }

  static async generateSaleNumber(tenantId: string): Promise<string> {
    const year = new Date().getFullYear();
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    
    const { data } = await supabase
      .from('sales')
      .select('sale_number')
      .eq('tenant_id', tenantId)
      .like('sale_number', `VND-${year}${month}-%`)
      .order('created_at', { ascending: false })
      .limit(1);

    const lastNumber = data?.[0]?.sale_number;
    const sequence = lastNumber ? parseInt(lastNumber.split('-')[1].substring(6)) + 1 : 1;
    
    return `VND-${year}${month}-${sequence.toString().padStart(4, '0')}`;
  }

  /**
   * Integração com Wizard de Avaliação
   * Chamada no final do wizard para gerar contrato + anexos + orçamento
   */
  static async processWizardCompletion(
    wizardData: any,
    tenantId: string
  ): Promise<{
    macroContract: MacroContract;
    annexes: ContractAnnex[];
    quote: TreatmentQuote;
  }> {
    try {
      console.log('🔄 Processando conclusão do wizard...');

      // 1. Gerar contrato macro
      const macroContract = await this.generateMacroContract(
        wizardData.patient_selection.patient_id,
        wizardData,
        tenantId
      );

      // 2. Extrair procedimentos dos tratamentos definidos
      const procedures = wizardData.treatment_plan?.procedures || [];
      
      // 3. Criar anexos para cada procedimento
      const annexes = await this.createProcedureAnnexes(
        macroContract.id,
        procedures,
        tenantId
      );

      // 4. Gerar orçamento
      const quote = await this.generateQuoteFromAnnexes(
        macroContract.id,
        annexes.map(a => a.id),
        tenantId
      );

      console.log('🎉 Fluxo completo processado:');
      console.log(`  📄 Contrato: ${macroContract.contract_number}`);
      console.log(`  📎 Anexos: ${annexes.length}`);
      console.log(`  💰 Orçamento: ${quote.quote_number} - ${quote.total_value}`);

      return {
        macroContract,
        annexes,
        quote
      };

    } catch (error) {
      console.error('Erro ao processar conclusão do wizard:', error);
      throw error;
    }
  }
}
