import { supabase } from '@/lib/supabase';
import { logger } from '@/lib/logger';
import CryptoJS from 'crypto-js';

interface SPEDECDExport {
  id: string;
  tenant_id: string;
  reference_year: number;
  reference_month: number;
  company_cnpj: string;
  company_name: string;
  status: 'pending' | 'generating' | 'completed' | 'error';
  file_name?: string;
  file_content?: string;
  file_size?: number;
  total_entries: number;
  total_accounts: number;
  generated_at?: string;
  error_message?: string;
}

interface SPEDRecord {
  registro: string;
  campos: string[];
}

interface AccountBalance {
  account_code: string;
  account_name: string;
  debit_total: number;
  credit_total: number;
  balance: number;
}

/**
 * Sprint 5: SPED ECD Service - Escrituração Contábil Digital
 * Usa chart_of_accounts existente (147 contas) + accounting_entries existente
 * Usa account_balances existente (Sprint 4) + novas sped_ecd_exports
 * Gera arquivo .txt padrão Receita Federal brasileiro
 */
export class SPEDECDService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  /**
   * Gera exportação SPED ECD para período específico
   * Usa dados das accounting_entries e chart_of_accounts existentes
   */
  async generateSPEDECD(year: number, month: number): Promise<string> {
    try {
      // 1. Verificar se período já foi exportado
      const { data: existingExport } = await supabase
        .from('sped_ecd_exports')
        .select('id, status')
        .eq('tenant_id', this.tenantId)
        .eq('reference_year', year)
        .eq('reference_month', month)
        .single();
        
      if (existingExport && existingExport.status === 'completed') {
        return existingExport.id;
      }
      
      // 2. Buscar dados da empresa
      const { data: tenant } = await supabase
        .from('tenants')
        .select('name, cnpj')
        .eq('id', this.tenantId)
        .single();
        
      if (!tenant) {
        throw new Error('Dados da empresa não encontrados');
      }
      
      // 3. Criar registro de exportação
      const { data: exportRecord, error: exportError } = await supabase
        .from('sped_ecd_exports')
        .insert({
          tenant_id: this.tenantId,
          reference_year: year,
          reference_month: month,
          company_cnpj: tenant.cnpj?.replace(/[^\d]/g, '') || '',
          company_name: tenant.name,
          status: 'generating'
        })
        .select()
        .single();
        
      if (exportError || !exportRecord) {
        throw new Error(`Erro ao criar registro de exportação: ${exportError?.message}`);
      }
      
      // 4. Gerar conteúdo SPED ECD
      const spedContent = await this.generateSPEDContent(year, month, tenant);
      
      // 5. Salvar arquivo gerado
      const fileName = `ECD_${tenant.cnpj?.replace(/[^\d]/g, '')}_${year}${String(month).padStart(2, '0')}.txt`;
      
      await supabase
        .from('sped_ecd_exports')
        .update({
          status: 'completed',
          file_name: fileName,
          file_content: spedContent.content,
          file_size: spedContent.content.length,
          total_entries: spedContent.totalEntries,
          total_accounts: spedContent.totalAccounts,
          generated_at: new Date().toISOString()
        })
        .eq('id', exportRecord.id);
        
      logger.info('SPED ECD generated successfully', {
        tenantId: this.tenantId,
        year,
        month,
        exportId: exportRecord.id,
        totalEntries: spedContent.totalEntries
      });
      
      return exportRecord.id;
      
    } catch (error) {
      logger.error('Error generating SPED ECD', error as Error, {
        tenantId: this.tenantId,
        year,
        month
      });
      throw error;
    }
  }
  
  /**
   * Gera conteúdo do arquivo SPED ECD conforme layout Receita Federal
   * Usa chart_of_accounts e account_balances existentes
   */
  private async generateSPEDContent(year: number, month: number, tenant: any) {
    const records: SPEDRecord[] = [];
    
    // REGISTRO 0000: ABERTURA DO ARQUIVO DIGITAL
    records.push({
      registro: '0000',
      campos: [
        'LECD', // Texto fixo
        this.formatDate(new Date()), // Data inicial
        this.formatDate(new Date()), // Data final
        tenant.name || 'EMPRESA MODELO', // Nome da empresa
        tenant.cnpj?.replace(/[^\d]/g, '') || '00000000000000', // CNPJ
        '', // UF (vazio para pessoa jurídica)
        '', // Inscrição estadual
        '', // Código do município
        '', // Inscrição municipal
        '', // Substituto tributário
        'G' // Indicador de situação especial
      ]
    });
    
    // REGISTRO 0001: ABERTURA DO BLOCO 0
    records.push({
      registro: '0001',
      campos: ['0']
    });
    
    // REGISTRO 0007: OUTRAS INFORMAÇÕES
    records.push({
      registro: '0007',
      campos: [
        tenant.cnpj?.replace(/[^\d]/g, '') || '00000000000000',
        'VITTASYSTEM', // Indicador da natureza do livro
        this.formatDate(new Date(year, 0, 1)), // Data inicial
        this.formatDate(new Date(year, 11, 31)), // Data final
        tenant.name || 'EMPRESA MODELO',
        '142' // Código da natureza do livro (Livro Diário)
      ]
    });
    
    // REGISTRO 0020: ESCRITURAÇÃO CONTÁBIL
    records.push({
      registro: '0020',
      campos: [
        '0', // Indicador de descentralização
        tenant.cnpj?.replace(/[^\d]/g, '') || '00000000000000',
        '', // UF
        '', // Inscrição estadual
        '', // Código do município
        '', // Inscrição municipal
        '1' // Natureza do livro
      ]
    });
    
    // REGISTRO 0035: IDENTIFICAÇÃO DO CONTABILISTA
    records.push({
      registro: '0035',
      campos: [
        '00000000000', // CPF do contabilista (demo)
        'CONTABILISTA MODELO', // Nome do contabilista
        '123456', // Número de registro no CRC
        'SP', // UF do CRC
        'contabilista@demo.local', // Email do contabilista
        '(11) 99999-9999' // Telefone
      ]
    });
    
    // REGISTRO 0990: ENCERRAMENTO DO BLOCO 0
    const bloco0Count = records.length + 1;
    records.push({
      registro: '0990',
      campos: [String(bloco0Count)]
    });
    
    // BLOCO I: LANÇAMENTOS CONTÁBEIS
    records.push({
      registro: 'I001',
      campos: ['0']
    });
    
    // REGISTRO I030: TERMO DE ABERTURA
    records.push({
      registro: 'I030',
      campos: [
        'TERMO DE ABERTURA',
        '1', // Número da ordem
        'LIVRO DIÁRIO DA EMPRESA ' + (tenant.name || 'MODELO').toUpperCase(),
        this.formatDate(new Date(year, 0, 1)),
        this.formatDate(new Date(year, 11, 31)),
        '1' // Quantidade de folhas
      ]
    });
    
    // REGISTRO I050: PLANO DE CONTAS (usa chart_of_accounts existente)
    const { data: chartAccounts } = await supabase
      .from('chart_of_accounts')
      .select('code, name, type, nature')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .order('code');
      
    let totalAccounts = 0;
    if (chartAccounts) {
      for (const account of chartAccounts) {
        records.push({
          registro: 'I050',
          campos: [
            this.formatDate(new Date(year, month - 1, 1)), // Data de inclusão
            account.code,
            account.name,
            account.nature === 'DEBITO' ? '01' : '02' // Natureza da conta
          ]
        });
        totalAccounts++;
      }
    }
    
    // REGISTRO I150: LANÇAMENTOS CONTÁBEIS (usa accounting_entries existente)
    const { data: accountingEntries } = await supabase
      .from('accounting_entries')
      .select(`
        entry_number,
        entry_date,
        description,
        accounting_entry_lines (
          account_id,
          debit_amount,
          credit_amount,
          line_description,
          chart_of_accounts (code, name)
        )
      `)
      .eq('tenant_id', this.tenantId)
      .eq('status', 'CONFIRMADO')
      .gte('entry_date', `${year}-${String(month).padStart(2, '0')}-01`)
      .lt('entry_date', month === 12 
        ? `${year + 1}-01-01` 
        : `${year}-${String(month + 1).padStart(2, '0')}-01`)
      .order('entry_date');
      
    let totalEntries = 0;
    if (accountingEntries) {
      for (const entry of accountingEntries) {
        // Registro I200: Lançamento contábil
        records.push({
          registro: 'I200',
          campos: [
            entry.entry_number,
            entry.description,
            entry.entry_date
          ]
        });
        
        // Registro I250: Partidas do lançamento
        if (entry.accounting_entry_lines) {
          for (const line of entry.accounting_entry_lines) {
            records.push({
              registro: 'I250',
              campos: [
                line.chart_of_accounts?.code || '',
                line.line_description || line.chart_of_accounts?.name || '',
                String(line.debit_amount || 0),
                String(line.credit_amount || 0)
              ]
            });
          }
        }
        totalEntries++;
      }
    }
    
    // REGISTRO I990: ENCERRAMENTO DO BLOCO I
    const blocoICount = records.filter(r => r.registro.startsWith('I')).length + 1;
    records.push({
      registro: 'I990',
      campos: [String(blocoICount)]
    });
    
    // REGISTRO 9999: ENCERRAMENTO DO ARQUIVO
    records.push({
      registro: '9999',
      campos: [String(records.length + 1)]
    });
    
    // Converter para formato SPED ECD (.txt)
    const spedContent = records.map(record => 
      `|${record.registro}|${record.campos.join('|')}|`
    ).join('\n');
    
    return {
      content: spedContent,
      totalEntries,
      totalAccounts
    };
  }
  
  /**
   * Formata data para padrão SPED (DDMMAAAA)
   */
  private formatDate(date: Date): string {
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}${month}${year}`;
  }
  
  /**
   * Valida balancete antes da exportação (compliance)
   * Usa account_balances existente da Sprint 4
   */
  async validateAccountingBalance(year: number, month: number): Promise<{
    valid: boolean;
    errors: string[];
    warnings: string[];
  }> {
    const errors: string[] = [];
    const warnings: string[] = [];
    
    try {
      // 1. Verificar se débitos = créditos no período
      const balanceDate = `${year}-${String(month).padStart(2, '0')}-01`;
      
      const { data: balances } = await supabase
        .from('account_balances')
        .select(`
          debit_total,
          credit_total,
          chart_of_accounts (code, name, nature)
        `)
        .eq('tenant_id', this.tenantId)
        .eq('balance_date', balanceDate);
        
      if (balances) {
        const totalDebits = balances.reduce((sum, b) => sum + (b.debit_total || 0), 0);
        const totalCredits = balances.reduce((sum, b) => sum + (b.credit_total || 0), 0);
        
        if (Math.abs(totalDebits - totalCredits) > 0.01) {
          errors.push(`Balancete desbalanceado: Débitos ${totalDebits} ≠ Créditos ${totalCredits}`);
        }
        
        // 2. Verificar contas sem movimento (aviso)
        const accountsWithoutMovement = balances.filter(b => 
          (b.debit_total || 0) === 0 && (b.credit_total || 0) === 0
        );
        
        if (accountsWithoutMovement.length > 0) {
          warnings.push(`${accountsWithoutMovement.length} contas sem movimento no período`);
        }
      }
      
      // 3. Verificar lançamentos não confirmados
      const { data: draftEntries } = await supabase
        .from('accounting_entries')
        .select('entry_number')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'RASCUNHO')
        .gte('entry_date', `${year}-${String(month).padStart(2, '0')}-01`)
        .lt('entry_date', month === 12 
          ? `${year + 1}-01-01` 
          : `${year}-${String(month + 1).padStart(2, '0')}-01`);
          
      if (draftEntries && draftEntries.length > 0) {
        errors.push(`${draftEntries.length} lançamentos em rascunho não confirmados`);
      }
      
      return {
        valid: errors.length === 0,
        errors,
        warnings
      };
      
    } catch (error) {
      logger.error('Error validating accounting balance', error as Error);
      return {
        valid: false,
        errors: ['Erro na validação do balancete'],
        warnings: []
      };
    }
  }
  
  /**
   * Lista exportações SPED ECD do tenant
   */
  async getSPEDExports(filters?: {
    year?: number;
    status?: string;
  }) {
    let query = supabase
      .from('sped_ecd_exports')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .order('reference_year', { ascending: false })
      .order('reference_month', { ascending: false });
      
    if (filters?.year) {
      query = query.eq('reference_year', filters.year);
    }
    
    if (filters?.status) {
      query = query.eq('status', filters.status);
    }
    
    const { data, error } = await query;
    
    if (error) {
      logger.error('Error fetching SPED exports', error);
      return [];
    }
    
    return data || [];
  }
  
  /**
   * Download do arquivo SPED ECD gerado
   */
  async downloadSPEDFile(exportId: string): Promise<{
    success: boolean;
    fileName?: string;
    content?: string;
    error?: string;
  }> {
    try {
      const { data: exportData, error } = await supabase
        .from('sped_ecd_exports')
        .select('file_name, file_content, status')
        .eq('id', exportId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (error || !exportData) {
        return { success: false, error: 'Exportação não encontrada' };
      }
      
      if (exportData.status !== 'completed') {
        return { success: false, error: 'Exportação não finalizada' };
      }
      
      return {
        success: true,
        fileName: exportData.file_name,
        content: exportData.file_content
      };
      
    } catch (error) {
      logger.error('Error downloading SPED file', error as Error);
      return { success: false, error: 'Erro ao baixar arquivo' };
    }
  }
  
  /**
   * Calcula estatísticas do período para compliance
   */
  async getPeriodStatistics(year: number, month: number) {
    try {
      // Estatísticas das accounting_entries existentes
      const { data: entries } = await supabase
        .from('accounting_entries')
        .select('total_debit, total_credit, entry_type')
        .eq('tenant_id', this.tenantId)
        .eq('status', 'CONFIRMADO')
        .gte('entry_date', `${year}-${String(month).padStart(2, '0')}-01`)
        .lt('entry_date', month === 12 
          ? `${year + 1}-01-01` 
          : `${year}-${String(month + 1).padStart(2, '0')}-01`);
          
      // Estatísticas das account_balances existentes
      const { data: balances } = await supabase
        .from('account_balances')
        .select(`
          debit_total,
          credit_total,
          chart_of_accounts (type)
        `)
        .eq('tenant_id', this.tenantId)
        .eq('balance_date', `${year}-${String(month).padStart(2, '0')}-01`);
        
      const totalEntries = entries?.length || 0;
      const totalDebits = entries?.reduce((sum, e) => sum + (e.total_debit || 0), 0) || 0;
      const totalCredits = entries?.reduce((sum, e) => sum + (e.total_credit || 0), 0) || 0;
      
      const receitas = balances?.filter(b => b.chart_of_accounts?.type === 'RECEITA') || [];
      const despesas = balances?.filter(b => b.chart_of_accounts?.type === 'DESPESA') || [];
      
      const totalReceitas = receitas.reduce((sum, r) => sum + ((r.credit_total || 0) - (r.debit_total || 0)), 0);
      const totalDespesas = despesas.reduce((sum, d) => sum + ((d.debit_total || 0) - (d.credit_total || 0)), 0);
      
      return {
        period: `${year}-${String(month).padStart(2, '0')}`,
        total_entries: totalEntries,
        total_debits: totalDebits,
        total_credits: totalCredits,
        total_revenue: totalReceitas,
        total_expenses: totalDespesas,
        net_result: totalReceitas - totalDespesas,
        balance_difference: Math.abs(totalDebits - totalCredits),
        is_balanced: Math.abs(totalDebits - totalCredits) < 0.01
      };
      
    } catch (error) {
      logger.error('Error calculating period statistics', error as Error);
      return null;
    }
  }
  
  /**
   * Valida arquivo SPED ECD gerado
   */
  async validateSPEDFile(exportId: string): Promise<{
    valid: boolean;
    errors: string[];
    summary: any;
  }> {
    try {
      const { data: exportData } = await supabase
        .from('sped_ecd_exports')
        .select('file_content, total_entries, total_accounts')
        .eq('id', exportId)
        .eq('tenant_id', this.tenantId)
        .single();
        
      if (!exportData?.file_content) {
        return {
          valid: false,
          errors: ['Arquivo não encontrado'],
          summary: {}
        };
      }
      
      const lines = exportData.file_content.split('\n');
      const errors: string[] = [];
      
      // Validações básicas SPED ECD
      if (!lines[0]?.startsWith('|0000|')) {
        errors.push('Arquivo deve iniciar com registro 0000');
      }
      
      if (!lines[lines.length - 1]?.startsWith('|9999|')) {
        errors.push('Arquivo deve terminar com registro 9999');
      }
      
      const i050Records = lines.filter(line => line.startsWith('|I050|'));
      if (i050Records.length !== exportData.total_accounts) {
        errors.push('Quantidade de contas inconsistente');
      }
      
      return {
        valid: errors.length === 0,
        errors,
        summary: {
          total_lines: lines.length,
          total_i050: i050Records.length,
          file_size: exportData.file_content.length
        }
      };
      
    } catch (error) {
      logger.error('Error validating SPED file', error as Error);
      return {
        valid: false,
        errors: ['Erro na validação do arquivo'],
        summary: {}
      };
    }
  }
}

export default SPEDECDService;
