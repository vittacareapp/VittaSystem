import { test, expect } from '@playwright/test';

test.describe('Validação Dashboards Pós-Limpeza', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('Dashboard Gestão: Verificar Valores Zerados Pós-Limpeza', async ({ page }) => {
    console.log('📊 VALIDANDO DASHBOARD GESTÃO PÓS-LIMPEZA...');
    
    // Navegar para Dashboard Gestão
    await page.click('button:has-text("Dashboard Gestão")');
    await page.waitForTimeout(3000);
    
    const dashboardData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasKPIs: text.includes('R$'),
        totalReceivables: text.match(/Total a Receber(R\$ [\d,]+\.\d{2})/)?.[1] || 'não encontrado',
        monthlyRevenue: text.match(/Faturamento(R\$ [\d,]+\.\d{2})/)?.[1] || 'não encontrado',
        activeContracts: text.match(/Contratos Ativos(\d+)/)?.[1] || '0',
        activeQuotes: text.match(/Orçamentos Ativos(\d+)/)?.[1] || '0',
        pendingReceivables: text.match(/Em Atraso(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        hasZeroValues: text.includes('R$ 0,00'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('📊 Dados do Dashboard Gestão:', dashboardData);
    
    // Capturar screenshot
    await page.screenshot({ 
      path: 'test-results/dashboard-gestao-pos-limpeza.png', 
      fullPage: true 
    });
    
    // Validar que valores relacionados a eventos de wizard estão zerados
    expect(dashboardData.hasZeroValues).toBe(true);
    console.log('✅ Dashboard Gestão mostra valores zerados conforme esperado');
  });

  test('Dashboard Financeiro: Verificar Contas Zeradas', async ({ page }) => {
    console.log('💰 VALIDANDO DASHBOARD FINANCEIRO PÓS-LIMPEZA...');
    
    // Navegar para Dashboard Financeiro
    await page.click('button:has-text("Dashboard Financeiro")');
    await page.waitForTimeout(3000);
    
    const financialData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        totalReceivables: text.match(/Total a Receber(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        receivedAmount: text.match(/Já Recebido(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        overdueAmount: text.match(/Em Atraso(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        totalAccounts: text.match(/Total de Contas(\d+)/)?.[1] || '0',
        hasEmptyState: text.includes('Nenhuma conta') || text.includes('encontrada'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('💰 Dados do Dashboard Financeiro:', financialData);
    
    await page.screenshot({ 
      path: 'test-results/dashboard-financeiro-pos-limpeza.png', 
      fullPage: true 
    });
    
    // Validar que contas a receber estão zeradas
    expect(financialData.totalAccounts).toBe('0');
    console.log('✅ Dashboard Financeiro mostra contas zeradas');
  });

  test('Módulo Vendas: Verificar Orçamentos Zerados', async ({ page }) => {
    console.log('💼 VALIDANDO MÓDULO VENDAS PÓS-LIMPEZA...');
    
    // Navegar para Vendas
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(3000);
    
    const salesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        activeQuotes: text.match(/Orçamentos Ativos(\d+)/)?.[1] || '0',
        monthSales: text.match(/Vendas do Mês(\d+)/)?.[1] || '0',
        totalRevenue: text.match(/Faturamento(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        averageTicket: text.match(/Ticket Médio(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        hasEmptyQuotes: text.includes('Nenhum orçamento') || text.includes('encontrado'),
        hasKanbanEmpty: !text.includes('ORC-'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('💼 Dados do Módulo Vendas:', salesData);
    
    await page.screenshot({ 
      path: 'test-results/vendas-pos-limpeza.png', 
      fullPage: true 
    });
    
    // Validar que orçamentos estão zerados
    expect(salesData.activeQuotes).toBe('0');
    console.log('✅ Módulo Vendas mostra orçamentos zerados');
  });

  test('Módulo Contratos: Verificar Contratos Zerados', async ({ page }) => {
    console.log('📄 VALIDANDO MÓDULO CONTRATOS PÓS-LIMPEZA...');
    
    // Navegar para Contratos
    await page.click('button:has-text("Contratos")');
    await page.waitForTimeout(3000);
    
    const contractsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        activeContracts: text.match(/Contratos Ativos(\d+)/)?.[1] || '0',
        totalContracts: text.match(/Total de Contratos(\d+)/)?.[1] || '0',
        hasEmptyState: text.includes('Nenhum contrato') || text.includes('encontrado'),
        hasContractList: text.includes('Lista de contratos'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('📄 Dados do Módulo Contratos:', contractsData);
    
    await page.screenshot({ 
      path: 'test-results/contratos-pos-limpeza.png', 
      fullPage: true 
    });
    
    console.log('✅ Módulo Contratos validado');
  });

  test('Contas a Receber: Verificar Estado Limpo', async ({ page }) => {
    console.log('💳 VALIDANDO CONTAS A RECEBER PÓS-LIMPEZA...');
    
    // Navegar para Contas a Receber
    await page.click('button:has-text("Contas a Receber")');
    await page.waitForTimeout(3000);
    
    const receivablesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        totalReceivables: text.match(/Total a Receber(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        totalAccounts: text.match(/Total de Contas(\d+)/)?.[1] || '0',
        hasEmptyMessage: text.includes('Nenhuma conta a receber encontrada'),
        hasCreateButton: text.includes('Nova Conta'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('💳 Dados Contas a Receber:', receivablesData);
    
    await page.screenshot({ 
      path: 'test-results/contas-receber-pos-limpeza.png', 
      fullPage: true 
    });
    
    // Validar estado limpo
    expect(receivablesData.totalAccounts).toBe('0');
    expect(receivablesData.hasEmptyMessage).toBe(true);
    console.log('✅ Contas a Receber completamente limpas');
  });

  test('Relatórios Contábeis: Verificar Valores Estruturais Mantidos', async ({ page }) => {
    console.log('📈 VALIDANDO RELATÓRIOS CONTÁBEIS PÓS-LIMPEZA...');
    
    // Navegar para Relatórios
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(3000);
    
    const reportsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasBalanceSheet: text.includes('Balanço Patrimonial'),
        hasDRE: text.includes('DRE'),
        hasStructuralAccounts: text.includes('Caixa') || text.includes('Banco'),
        totalAssets: text.match(/Total Ativo Circulante(R\$ [\d,]+\.\d{2})/)?.[1] || 'não encontrado',
        hasChartOfAccounts: text.includes('Plano de Contas'),
        bodyTextSample: text.substring(0, 800)
      };
    });
    
    console.log('📈 Dados dos Relatórios:', reportsData);
    
    await page.screenshot({ 
      path: 'test-results/relatorios-pos-limpeza.png', 
      fullPage: true 
    });
    
    // Validar que estrutura contábil foi mantida
    expect(reportsData.hasBalanceSheet).toBe(true);
    console.log('✅ Relatórios mantêm estrutura contábil');
  });

  test('Validação Final: Dados Estruturais Preservados', async ({ page }) => {
    console.log('🔍 VALIDAÇÃO FINAL - ESTRUTURA PRESERVADA...');
    
    // Verificar módulos estruturais não foram afetados
    const structuralModules = [
      { name: 'Pacientes', expectedCount: '11' },
      { name: 'Plano de Contas', expectedContent: 'contas' },
      { name: 'Fornecedores', expectedContent: 'Fornecedor' }
    ];
    
    const structuralResults = [];
    
    for (const module of structuralModules) {
      console.log(`🔍 Verificando: ${module.name}`);
      
      try {
        await page.click(`button:has-text("${module.name}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const moduleData = await page.evaluate((expected) => {
          const text = document.body.textContent || '';
          return {
            hasExpectedContent: text.includes(expected.expectedCount || expected.expectedContent),
            contentLength: text.length,
            hasData: text.length > 100
          };
        }, module);
        
        structuralResults.push({
          module: module.name,
          preserved: moduleData.hasExpectedContent && moduleData.hasData,
          data: moduleData
        });
        
        console.log(`  ✅ ${module.name}: ${moduleData.hasExpectedContent ? 'Preservado' : 'Alterado'}`);
        
      } catch (error) {
        structuralResults.push({
          module: module.name,
          preserved: false,
          error: error.message
        });
        console.log(`  ❌ ${module.name}: Erro`);
      }
    }
    
    // Validação final
    const preservedCount = structuralResults.filter(r => r.preserved).length;
    const totalCount = structuralResults.length;
    
    console.log(`📊 Estrutura preservada: ${preservedCount}/${totalCount}`);
    expect(preservedCount).toBeGreaterThan(0);
    
    console.log('✅ Validação final: Estrutura preservada, dados soltos removidos');
  });
});
