# Sprint 5: SPED ECD Export + Conformidade Contábil Total

**📅 Duração**: 2 semanas  
**🎯 Objetivo**: Compliance contábil e fiscal brasileiro completo  
**👥 Team**: HelixDev + Especialista SPED

---

## 📋 **CONTEXTO FISCAL**

**Situação**: Sprint 4 criou o motor contábil. Agora precisamos **exportar dados para a Receita Federal** via SPED ECD (Escrituração Contábil Digital).

**Criticidade**: **OBRIGAÇÃO LEGAL** - Empresas são obrigadas a entregar SPED ECD anualmente à Receita Federal.

---

## 🎯 **OBJETIVOS FUNCIONAIS**

### **1. SPED ECD Export**
- **Geração arquivo .txt** no formato oficial da Receita Federal
- **Todos os blocos**: 0 (Abertura), I (Plano de Contas), J (Lançamentos), 9 (Encerramento)
- **Validação total**: Estrutura e conteúdo conforme manual técnico
- **Interface de exportação** com filtros por período

### **2. Relatórios Contábeis Completos**
- **Balancete**: Por período e centro de custo
- **DRE**: Demonstração de Resultado do Exercício
- **Balanço Patrimonial**: Assets, liabilities, equity
- **Dashboard executivo**: Métricas contábeis em tempo real

---

## 🔧 **ESPECIFICAÇÕES TÉCNICAS**

### **SPEDService - Geração ECD**
```typescript
// src/services/SPEDService.ts
import { logger } from '@/lib/logger';
import { supabase } from '@/lib/supabase';

interface SPEDGenerationOptions {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  companyData: {
    cnpj: string;
    name: string;
    nire: string; // Registro na Junta Comercial
    tributationRegime: 'real' | 'presumed' | 'simples';
  };
}

class SPEDService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async generateECDFile(options: SPEDGenerationOptions): Promise<string> {
    try {
      logger.info('Starting SPED ECD generation', {
        tenantId: this.tenantId,
        period: `${options.startDate} to ${options.endDate}`
      });
      
      const lines: string[] = [];
      
      // Gerar cada bloco do SPED
      lines.push(...await this.generateBlock0(options));
      lines.push(...await this.generateBlockI(options));
      lines.push(...await this.generateBlockJ(options));
      lines.push(...await this.generateBlock9(lines.length + 1));
      
      const content = lines.join('\n');
      
      logger.info('SPED ECD file generated successfully', {
        tenantId: this.tenantId,
        totalLines: lines.length,
        fileSize: content.length
      });
      
      return content;
      
    } catch (error) {
      logger.error('Error generating SPED ECD', error as Error, {
        tenantId: this.tenantId,
        options
      });
      throw error;
    }
  }
  
  private async generateBlock0(options: SPEDGenerationOptions): Promise<string[]> {
    const lines: string[] = [];
    
    // |0000|014|0|01012024|31122024|RAZAO SOCIAL LTDA|12345678000195|
    lines.push([
      '|0000|014|0', // Versão do layout
      options.startDate.replace(/-/g, '').slice(-8), // Data inicial DDMMYYYY
      options.endDate.replace(/-/g, '').slice(-8), // Data final DDMMYYYY
      options.companyData.name,
      options.companyData.cnpj.replace(/\D/g, ''),
      '|' // Finalizador
    ].join('|'));
    
    // |0001|1|CONTABILISTA NAME|12345678901|123456|PR|
    lines.push('|0001|1|CONTADOR RESPONSAVEL|12345678901|123456|SP|');
    
    // |0007|01012024|31122024|RAZAO SOCIAL LTDA|12345678000195|41201|1|
    lines.push([
      '|0007',
      options.startDate.replace(/-/g, '').slice(-8),
      options.endDate.replace(/-/g, '').slice(-8),
      options.companyData.name,
      options.companyData.cnpj.replace(/\D/g, ''),
      options.companyData.nire || '',
      options.tributationRegime === 'real' ? '1' : '2',
      '|'
    ].join('|'));
    
    return lines;
  }
  
  private async generateBlockI(options: SPEDGenerationOptions): Promise<string[]> {
    const lines: string[] = [];
    
    // Buscar plano de contas
    const { data: accounts } = await supabase
      .from('chart_of_accounts')
      .select('*')
      .eq('tenant_id', this.tenantId)
      .eq('active', true)
      .order('account_code');
      
    if (!accounts) return lines;
    
    for (const account of accounts) {
      // |I050|4.1.1.01|DESPESAS OPERACIONAIS|D|S|
      lines.push([
        '|I050',
        account.account_code,
        account.account_name,
        account.normal_balance === 'debit' ? 'D' : 'C',
        account.accepts_posting ? 'S' : 'N',
        '|'
      ].join('|'));
    }
    
    return lines;
  }
  
  private async generateBlockJ(options: SPEDGenerationOptions): Promise<string[]> {
    const lines: string[] = [];
    
    // Buscar lançamentos contábeis do período
    const { data: entries } = await supabase
      .from('accounting_entries')
      .select(`
        *,
        accounting_entry_lines (
          *,
          chart_of_accounts (
            account_code,
            account_name
          )
        )
      `)
      .eq('tenant_id', this.tenantId)
      .eq('status', 'posted')
      .gte('entry_date', options.startDate)
      .lte('entry_date', options.endDate)
      .order('entry_date', { ascending: true });
      
    if (!entries) return lines;
    
    for (const entry of entries) {
      const entryDate = entry.entry_date.replace(/-/g, ''); // YYYYMMDD
      
      // |J100|01012024|1|001|Lançamento manual|
      lines.push([
        '|J100',
        entryDate,
        '1', // Tipo: 1=Registro original
        entry.entry_number,
        entry.description.substring(0, 200), // Máximo 200 caracteres
        '|'
      ].join('|'));
      
      // Linhas do lançamento
      for (const line of entry.accounting_entry_lines) {
        // |J200|1.1.1.01|CAIXA|D|1500.00|
        if (line.debit_amount > 0) {
          lines.push([
            '|J200',
            line.chart_of_accounts.account_code,
            line.chart_of_accounts.account_name,
            'D',
            line.debit_amount.toFixed(2).replace('.', ','),
            '|'
          ].join('|'));
        }
        
        if (line.credit_amount > 0) {
          lines.push([
            '|J200',
            line.chart_of_accounts.account_code,
            line.chart_of_accounts.account_name,
            'C',
            line.credit_amount.toFixed(2).replace('.', ','),
            '|'
          ].join('|'));
        }
      }
    }
    
    return lines;
  }
  
  private async generateBlock9(totalRecords: number): Promise<string[]> {
    return [
      `|9001|J|${totalRecords}|`,
      `|9900|9001|1|`,
      `|9900|9900|1|`,
      `|9900|9999|1|`,
      `|9999|${totalRecords + 4}|`
    ];
  }
  
  async validateSPEDFile(content: string): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];
    const lines = content.split('\n');
    
    // Validações básicas
    if (!lines[0].startsWith('|0000|')) {
      errors.push('Arquivo deve começar com registro 0000');
    }
    
    if (!lines[lines.length - 1].startsWith('|9999|')) {
      errors.push('Arquivo deve terminar com registro 9999');
    }
    
    // Validar estrutura de cada linha
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.startsWith('|') || !line.endsWith('|')) {
        errors.push(`Linha ${i + 1}: Formato inválido`);
      }
    }
    
    return {
      valid: errors.length === 0,
      errors
    };
  }
}

export { SPEDService };
```

### **Relatórios Contábeis**
```typescript
// src/services/AccountingReportsService.ts
class AccountingReportsService {
  private tenantId: string;
  
  constructor(tenantId: string) {
    this.tenantId = tenantId;
  }
  
  async generateBalanceSheet(date: string) {
    const { data: balances } = await supabase
      .from('account_balances')
      .select(`
        *,
        chart_of_accounts (
          account_code,
          account_name,
          account_type,
          account_subtype
        )
      `)
      .eq('tenant_id', this.tenantId)
      .eq('balance_date', date);
      
    const assets = balances?.filter(b => 
      b.chart_of_accounts.account_type === 'asset'
    ) || [];
    
    const liabilities = balances?.filter(b => 
      b.chart_of_accounts.account_type === 'liability'
    ) || [];
    
    const equity = balances?.filter(b => 
      b.chart_of_accounts.account_type === 'equity'
    ) || [];
    
    return {
      assets: this.groupBySubtype(assets),
      liabilities: this.groupBySubtype(liabilities),
      equity: this.groupBySubtype(equity),
      totalAssets: assets.reduce((sum, a) => sum + a.ending_balance, 0),
      totalLiabilitiesEquity: 
        liabilities.reduce((sum, l) => sum + l.ending_balance, 0) +
        equity.reduce((sum, e) => sum + e.ending_balance, 0)
    };
  }
  
  async generateIncomeStatement(startDate: string, endDate: string) {
    // DRE - Demonstração do Resultado do Exercício
    const { data: balances } = await supabase
      .from('account_balances')
      .select(`
        *,
        chart_of_accounts (
          account_code,
          account_name,
          account_type,
          account_subtype
        )
      `)
      .eq('tenant_id', this.tenantId)
      .gte('balance_date', startDate)
      .lte('balance_date', endDate);
      
    const revenues = balances?.filter(b => 
      b.chart_of_accounts.account_type === 'revenue'
    ) || [];
    
    const expenses = balances?.filter(b => 
      b.chart_of_accounts.account_type === 'expense'
    ) || [];
    
    const totalRevenue = revenues.reduce((sum, r) => sum + r.ending_balance, 0);
    const totalExpenses = expenses.reduce((sum, e) => sum + e.ending_balance, 0);
    
    return {
      revenues: this.groupBySubtype(revenues),
      expenses: this.groupBySubtype(expenses),
      totalRevenue,
      totalExpenses,
      netIncome: totalRevenue - totalExpenses
    };
  }
  
  private groupBySubtype(accounts: any[]) {
    const grouped = accounts.reduce((acc, account) => {
      const subtype = account.chart_of_accounts.account_subtype || 'Outros';
      if (!acc[subtype]) acc[subtype] = [];
      acc[subtype].push(account);
      return acc;
    }, {} as Record<string, any[]>);
    
    return grouped;
  }
}

export { AccountingReportsService };
```

### **Frontend - Exportação SPED**
```typescript
// src/components/Accounting/SPEDExport.tsx
import React, { useState } from 'react';
import { SPEDService } from '@/services/SPEDService';
import { useAuth } from '@/contexts/AuthContext';

const SPEDExport: React.FC = () => {
  const { user } = useAuth();
  const [period, setPeriod] = useState({
    startDate: '2024-01-01',
    endDate: '2024-12-31'
  });
  const [loading, setLoading] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  
  const spedService = new SPEDService(user?.user_metadata?.tenant_id);
  
  const handleExport = async () => {
    try {
      setLoading(true);
      
      const content = await spedService.generateECDFile({
        startDate: period.startDate,
        endDate: period.endDate,
        companyData: {
          cnpj: '12.345.678/0001-95',
          name: 'CLINICA EXEMPLO LTDA',
          nire: '12345678901',
          tributationRegime: 'real'
        }
      });
      
      // Validar arquivo
      const validation = await spedService.validateSPEDFile(content);
      setValidationResult(validation);
      
      if (validation.valid) {
        // Download do arquivo
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `SPED_ECD_${period.startDate.replace(/-/g, '')}_${period.endDate.replace(/-/g, '')}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
      }
      
    } catch (error) {
      console.error('Error generating SPED:', error);
      alert('Erro ao gerar SPED ECD. Verifique os dados contábeis.');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">Exportação SPED ECD</h1>
      
      <div className="bg-white p-6 rounded-lg shadow-md mb-6">
        <h2 className="text-lg font-semibold mb-4">Período de Referência</h2>
        
        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium mb-1">Data Inicial</label>
            <input
              type="date"
              value={period.startDate}
              onChange={(e) => setPeriod(prev => ({ ...prev, startDate: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Data Final</label>
            <input
              type="date"
              value={period.endDate}
              onChange={(e) => setPeriod(prev => ({ ...prev, endDate: e.target.value }))}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>
        </div>
        
        <button
          onClick={handleExport}
          disabled={loading}
          className="bg-blue-600 text-white px-6 py-2 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Gerando...' : 'Gerar SPED ECD'}
        </button>
      </div>
      
      {validationResult && (
        <div className={`p-4 rounded-lg ${validationResult.valid ? 'bg-green-50 border border-green-200' : 'bg-red-50 border border-red-200'}`}>
          <h3 className="font-semibold mb-2">
            {validationResult.valid ? '✅ Arquivo Válido' : '❌ Arquivo Inválido'}
          </h3>
          
          {!validationResult.valid && (
            <ul className="text-red-700 text-sm">
              {validationResult.errors.map((error: string, index: number) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          )}
        </div>
      )}
      
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h3 className="font-semibold text-blue-800 mb-2">💡 Instruções</h3>
        <ul className="text-blue-700 text-sm space-y-1">
          <li>• O arquivo gerado deve ser importado no Programa Validador e Assinador (PVA) da Receita Federal</li>
          <li>• Verifique se todos os lançamentos contábeis do período estão corretos antes de gerar</li>
          <li>• O arquivo será assinado digitalmente no PVA antes da transmissão</li>
          <li>• Mantenha backup do arquivo para consultas futuras</li>
        </ul>
      </div>
    </div>
  );
};

export default SPEDExport;
```

---

## ✅ **CRITÉRIOS DE ACEITE**

### **SPED ECD Export**
- [ ] Geração de arquivo .txt no formato oficial da Receita Federal
- [ ] Todos os blocos obrigatórios (0, I, J, 9) implementados
- [ ] Validação automática da estrutura do arquivo
- [ ] Interface de exportação com seleção de período
- [ ] Download automático do arquivo validado
- [ ] Logs de auditoria de todas as exportações

### **Relatórios Contábeis**
- [ ] Balancete por período com drill-down
- [ ] DRE com comparativo mensal/anual
- [ ] Balanço Patrimonial balanceado
- [ ] Relatórios por centro de custo
- [ ] Dashboard executivo com KPIs contábeis

---

## 📦 **ENTREGÁVEIS DA SPRINT 5**

### **Backend**
- [ ] SPEDService completo com todos os blocos
- [ ] AccountingReportsService implementado
- [ ] Validações de integridade contábil
- [ ] Stored procedures para performance de relatórios

### **Frontend**
- [ ] Interface de exportação SPED ECD
- [ ] Relatórios contábeis interativos
- [ ] Dashboard executivo contábil
- [ ] Validação visual de arquivos SPED

---

**🎯 SPRINT 5 = COMPLIANCE FISCAL TOTAL**

Sistema com **conformidade contábil e fiscal completa** para o Brasil.

**Status**: ✅ Pronto para execução.
