import { test, expect } from '@playwright/test';

test.describe('Teste Simples - Dashboard Clínico', () => {
  
  test('Verificar se dashboard clínico carrega', async ({ page }) => {
    console.log('🎯 TESTE SIMPLES - DASHBOARD CLÍNICO');
    
    // Capturar erros
    const errors = [];
    page.on('pageerror', error => {
      errors.push(error.message);
      console.log(`[ERROR] ${error.message}`);
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    console.log('✅ Login realizado');
    
    // Verificar se está no dashboard principal
    const currentUrl = page.url();
    console.log('📍 URL atual:', currentUrl);
    
    // Verificar se sidebar tem Dashboard Clínico
    const sidebarItems = await page.evaluate(() => {
      const buttons = document.querySelectorAll('button');
      return Array.from(buttons).map(btn => btn.textContent?.trim()).filter(Boolean);
    });
    
    const hasDashboardClinico = sidebarItems.some(item => item.includes('Dashboard Clínico'));
    console.log('📋 Dashboard Clínico no sidebar:', hasDashboardClinico);
    console.log('📝 Itens do sidebar:', sidebarItems.slice(0, 10));
    
    if (hasDashboardClinico) {
      // Tentar clicar com seletor mais específico
      const dashboardButton = page.locator('nav button:has-text("Dashboard Clínico")');
      const buttonExists = await dashboardButton.count() > 0;
      
      console.log('🔘 Botão Dashboard Clínico existe:', buttonExists);
      
      if (buttonExists) {
        await dashboardButton.click();
        await page.waitForTimeout(5000);
        
        console.log('✅ Clicou em Dashboard Clínico');
        
        // Verificar se carregou
        const newUrl = page.url();
        const pageContent = await page.evaluate(() => {
          return {
            url: window.location.href,
            hasGestaoTitle: document.body.textContent?.includes('Dashboard de Gestão Clínica') || false,
            hasKPICards: document.querySelectorAll('.bg-white.p-6.rounded-xl').length,
            bodyText: document.body.textContent?.substring(0, 300)
          };
        });
        
        console.log('📊 Conteúdo da página:', pageContent);
        
        if (pageContent.hasGestaoTitle) {
          console.log('🎉 SUCESSO! Novo Dashboard Clínico carregado!');
          console.log(`  📈 KPI Cards: ${pageContent.hasKPICards}`);
        } else {
          console.log('❌ Dashboard não carregou corretamente');
        }
      }
    } else {
      console.log('❌ Dashboard Clínico não encontrado no sidebar');
    }
    
    // Verificar erros
    if (errors.length > 0) {
      console.log('🚨 Erros encontrados:');
      errors.forEach(error => console.log(`  ${error}`));
    } else {
      console.log('✅ Nenhum erro encontrado');
    }
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/dashboard-clinico-teste-simples.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste simples concluído');
  });
  
});
