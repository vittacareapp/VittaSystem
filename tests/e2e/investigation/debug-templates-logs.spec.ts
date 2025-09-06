import { test, expect } from '@playwright/test';

test.describe('Debug - Logs Templates', () => {
  
  test('Capturar logs específicos dos templates', async ({ page }) => {
    console.log('🔍 DEBUG LOGS TEMPLATES');
    
    // Capturar TODOS os logs
    const allLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      allLogs.push(text);
      if (text.includes('template') || text.includes('contrato') || text.includes('Templates')) {
        console.log(`[TEMPLATE] ${text}`);
      }
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para modelos
    await page.click('text=Modelos de Contrato');
    await page.waitForTimeout(5000);
    
    console.log('📝 Todos os logs capturados:');
    allLogs.forEach(log => {
      if (log.includes('template') || log.includes('carregad') || log.includes('erro') || log.includes('Templates')) {
        console.log(`  ${log}`);
      }
    });
    
    // Verificar estado do componente
    const componentState = await page.evaluate(() => {
      return {
        hasTemplatesInDOM: document.querySelectorAll('tbody tr').length,
        hasLoadingState: document.body.textContent?.includes('Carregando') || false,
        hasErrorState: document.body.textContent?.includes('Erro') || false,
        bodyTextSample: document.body.textContent?.substring(0, 1000)
      };
    });
    
    console.log('📊 Estado do componente:', componentState);
    
    console.log('✅ Debug logs concluído');
  });
  
});
