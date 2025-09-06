import { test, expect } from '@playwright/test';

test.describe('Teste Botão Selecionar Wizard', () => {
  
  test('Testar Botão Selecionar Específico', async ({ page }) => {
    console.log('🔘 TESTANDO BOTÃO SELECIONAR ESPECÍFICO...');
    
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
    
    // Procurar especificamente o botão "Selecionar"
    const selectButton = await page.locator('button:has-text("Selecionar")');
    const selectButtonExists = await selectButton.isVisible();
    
    console.log(`🔘 Botão Selecionar existe: ${selectButtonExists}`);
    
    if (selectButtonExists) {
      console.log('👆 Clicando no botão Selecionar...');
      
      await selectButton.click();
      await page.waitForTimeout(2000);
      
      // Verificar logs após clique no botão
      const selectLogs = consoleLogs.filter(log => 
        log.includes('Botão Selecionar clicado') || 
        log.includes('handlePatientSelect') ||
        log.includes('selectedPatient')
      );
      
      console.log('📋 Logs do botão Selecionar:');
      selectLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log}`);
      });
      
      // Verificar estado do botão Continuar
      const continueButtonState = await page.evaluate(() => {
        const button = Array.from(document.querySelectorAll('button')).find(btn => 
          btn.textContent?.includes('Continuar')
        );
        return {
          disabled: button?.disabled || true,
          className: button?.className || ''
        };
      });
      
      console.log('🔘 Botão Continuar após Selecionar:', continueButtonState);
      
      if (!continueButtonState.disabled) {
        console.log('✅ CORREÇÃO FUNCIONOU - Botão Continuar habilitado!');
        
        // Testar se consegue avançar etapa
        try {
          const beforeStep = await page.evaluate(() => 
            document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
          );
          
          await page.click('button:has-text("Continuar")');
          await page.waitForTimeout(3000);
          
          const afterStep = await page.evaluate(() => 
            document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
          );
          
          const stepAdvanced = beforeStep !== afterStep;
          console.log(`📈 Etapa: ${beforeStep} → ${afterStep} (${stepAdvanced ? 'AVANÇOU' : 'NÃO AVANÇOU'})`);
          
          if (stepAdvanced) {
            console.log('🎉 WIZARD AVALIAÇÃO TOTALMENTE FUNCIONAL!');
          }
          
        } catch (error) {
          console.log(`❌ Erro ao clicar Continuar: ${error.message}`);
        }
        
      } else {
        console.log('❌ Botão Continuar ainda desabilitado após Selecionar');
      }
      
    } else {
      console.log('❌ Botão Selecionar não encontrado - correção não aplicada');
    }
    
    await page.screenshot({ path: 'test-results/wizard-select-button-test.png', fullPage: true });
    
    console.log('✅ Teste botão Selecionar concluído');
  });
});
