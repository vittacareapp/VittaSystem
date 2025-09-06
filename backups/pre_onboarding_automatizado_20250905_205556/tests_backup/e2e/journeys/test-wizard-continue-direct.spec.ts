import { test, expect } from '@playwright/test';

test.describe('Teste Direto Botão Continuar', () => {
  
  test('Testar Clique Direto no Botão Continuar', async ({ page }) => {
    console.log('🎯 TESTANDO CLIQUE DIRETO NO BOTÃO CONTINUAR...');
    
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
    
    // Ir para wizard
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Verificar estado inicial do botão
    const initialButtonState = await page.evaluate(() => {
      const button = Array.from(document.querySelectorAll('button')).find(btn => 
        btn.textContent?.includes('Continuar')
      );
      return {
        exists: button !== null,
        disabled: button?.disabled || true,
        text: button?.textContent?.trim() || ''
      };
    });
    
    console.log('🔘 Estado inicial botão Continuar:', initialButtonState);
    
    // Tentar clicar direto no botão (mesmo desabilitado)
    try {
      console.log('👆 Tentando clicar direto no Continuar...');
      
      const beforeStep = await page.evaluate(() => 
        document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
      );
      
      // Forçar clique mesmo se desabilitado
      await page.locator('button:has-text("Continuar")').click({ force: true });
      await page.waitForTimeout(3000);
      
      const afterStep = await page.evaluate(() => 
        document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
      );
      
      const stepAdvanced = beforeStep !== afterStep;
      console.log(`📈 Etapa: ${beforeStep} → ${afterStep} (${stepAdvanced ? 'AVANÇOU' : 'NÃO AVANÇOU'})`);
      
      // Verificar logs do clique forçado
      const continueLogs = consoleLogs.filter(log => 
        log.includes('Botão Continuar clicado') || 
        log.includes('Auto-selecionando') ||
        log.includes('Estado atual')
      );
      
      console.log('📋 Logs do Continuar:');
      continueLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log}`);
      });
      
      if (stepAdvanced) {
        console.log('🎉 CORREÇÃO FUNCIONOU - Wizard pode avançar!');
      } else if (continueLogs.length > 0) {
        console.log('⚠️ Função chamada mas não avançou - verificar handleContinue');
      } else {
        console.log('❌ Função não chamada - problema mais profundo');
      }
      
    } catch (error) {
      console.log(`❌ Erro ao clicar Continuar: ${error.message}`);
    }
    
    await page.screenshot({ path: 'test-results/wizard-continue-direct-test.png', fullPage: true });
    
    console.log('✅ Teste direto botão Continuar concluído');
    console.log(`📊 Total logs: ${consoleLogs.length}`);
  });
});
