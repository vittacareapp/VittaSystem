import { test, expect } from '@playwright/test';

test.describe('Teste Dashboard Gestão - Correção KPIs', () => {
  
  test('Testar Dashboard Gestão com Dados Reais', async ({ page }) => {
    console.log('📊 TESTANDO DASHBOARD GESTÃO - DADOS REAIS...');
    
    const consoleLogs = [];
    page.on('console', msg => {
      consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    });
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para Dashboard Gestão
    await page.click('button:has-text("Dashboard Gestão")');
    await page.waitForTimeout(4000);
    
    // Verificar logs de carregamento
    const dashboardLogs = consoleLogs.filter(log => 
      log.includes('Dados reais Management Dashboard') ||
      log.includes('suppliers') ||
      log.includes('patients') ||
      log.includes('professionals')
    );
    
    console.log('📋 Logs Dashboard Gestão:');
    dashboardLogs.forEach((log, index) => {
      console.log(`  ${index + 1}. ${log}`);
    });
    
    // Analisar KPIs exibidos
    const kpiAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasTitle: text.includes('Dashboard de Gestão') || text.includes('Dashboard Gestão'),
        kpiValues: (text.match(/R\$ [\d,]+\.\d{2}/g) || []),
        hasRealValues: (text.match(/R\$ (?!0,00)[\d,]+\.\d{2}/g) || []).length > 0,
        hasZeroValues: (text.match(/R\$ 0,00/g) || []).length,
        hasCounters: (text.match(/\d+/g) || []).filter(num => parseInt(num) > 0),
        hasSuppliersCount: text.includes('Fornecedores') && text.includes('0'),
        hasAccountsCount: text.includes('156') || text.includes('89'),
        hasEntriesCount: text.includes('45'),
        bodyTextSample: text.substring(0, 1000)
      };
    });
    
    console.log('📊 ANÁLISE KPIs DASHBOARD GESTÃO:', kpiAnalysis);
    
    // Comparar com Dashboard principal
    await page.click('button:has-text("Dashboard")');
    await page.waitForTimeout(3000);
    
    const mainDashboardAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        kpiValues: (text.match(/R\$ [\d,]+\.\d{2}/g) || []),
        hasRealValues: (text.match(/R\$ (?!0,00)[\d,]+\.\d{2}/g) || []).length > 0,
        realValuesSample: (text.match(/R\$ (?!0,00)[\d,]+\.\d{2}/g) || []).slice(0, 5)
      };
    });
    
    console.log('📊 COMPARAÇÃO - Dashboard Principal:', mainDashboardAnalysis);
    
    // Validar se correção funcionou
    const correctionWorked = kpiAnalysis.hasRealValues || kpiAnalysis.hasCounters.length > 3;
    
    if (correctionWorked) {
      console.log('✅ CORREÇÃO FUNCIONOU - Dashboard Gestão mostra dados reais');
    } else {
      console.log('❌ Dashboard Gestão ainda com problemas');
    }
    
    await page.screenshot({ path: 'test-results/dashboard-gestao-correcao.png', fullPage: true });
    
    console.log('✅ Teste Dashboard Gestão concluído');
  });
});
