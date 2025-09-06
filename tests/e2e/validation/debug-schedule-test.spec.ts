import { test, expect } from '@playwright/test';

test.describe('Debug - Agenda Profissional', () => {
  
  test('Debug carregamento de profissionais', async ({ page }) => {
    console.log('🔍 DEBUG CARREGAMENTO PROFISSIONAIS');
    
    // Capturar todos os logs do console
    const consoleLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      consoleLogs.push(text);
      console.log(`[CONSOLE] ${text}`);
    });
    
    // Capturar erros de rede
    const networkErrors = [];
    page.on('requestfailed', request => {
      networkErrors.push(`${request.method()} ${request.url()} - ${request.failure()?.errorText}`);
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    console.log('✅ Login realizado');
    
    // Navegar para agenda
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(5000); // Aguardar mais tempo
    
    console.log('✅ Navegou para agenda');
    
    // Verificar estado da página
    const pageState = await page.evaluate(() => {
      return {
        url: window.location.href,
        title: document.title,
        hasH1: document.querySelector('h1') !== null,
        hasLoadingText: document.body.textContent?.includes('Carregando') || false,
        professionalTabs: document.querySelectorAll('.flex-shrink-0.px-4.py-3.rounded-lg').length,
        bodyText: document.body.textContent?.substring(0, 500)
      };
    });
    
    console.log('📊 Estado da página:', pageState);
    
    // Verificar logs específicos de profissionais
    const professionalLogs = consoleLogs.filter(log => 
      log.includes('Profissionais') || 
      log.includes('profissionais') ||
      log.includes('Estado atual')
    );
    
    console.log('📝 Logs específicos de profissionais:');
    professionalLogs.forEach(log => console.log(`  ${log}`));
    
    // Verificar erros de rede
    if (networkErrors.length > 0) {
      console.log('🚨 Erros de rede:');
      networkErrors.forEach(error => console.log(`  ${error}`));
    } else {
      console.log('✅ Nenhum erro de rede');
    }
    
    // Screenshot para debug
    await page.screenshot({ 
      path: 'test-results/debug-agenda-profissional.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug concluído');
  });
  
});
