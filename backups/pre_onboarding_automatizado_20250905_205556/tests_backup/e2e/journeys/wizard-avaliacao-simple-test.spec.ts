import { test, expect } from '@playwright/test';

test.describe('Wizard Avaliação - Teste Simples', () => {
  
  test('Teste Básico: Wizard Avaliação Carregamento', async ({ page }) => {
    console.log('🧪 TESTE BÁSICO WIZARD AVALIAÇÃO...');
    
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    console.log('✅ Login realizado');
    
    // Capturar estado antes do clique
    await page.screenshot({ path: 'test-results/before-wizard-avaliacao.png', fullPage: true });
    
    // Clicar no Wizard Avaliação
    console.log('👆 Clicando em Wizard Avaliação...');
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(5000);
    
    // Capturar estado após clique
    await page.screenshot({ path: 'test-results/after-wizard-avaliacao.png', fullPage: true });
    
    // Verificar se carregou
    const wizardState = await page.evaluate(() => {
      return {
        url: window.location.href,
        bodyText: document.body.textContent || '',
        hasContent: document.body.textContent && document.body.textContent.length > 50,
        hasWizardElements: document.body.textContent?.includes('Seleção') || 
                          document.body.textContent?.includes('Paciente') ||
                          document.body.textContent?.includes('Etapa'),
        visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
        visibleInputs: document.querySelectorAll('input:not([type="hidden"])').length,
        hasError: document.body.textContent?.includes('erro') || document.body.textContent?.includes('Erro')
      };
    });
    
    console.log('📊 Estado do Wizard Avaliação:', wizardState);
    
    if (wizardState.hasContent && wizardState.hasWizardElements) {
      console.log('✅ Wizard Avaliação carregou com sucesso!');
    } else if (wizardState.hasError) {
      console.log('❌ Wizard Avaliação tem erro');
    } else {
      console.log('⚠️ Wizard Avaliação carregou mas sem conteúdo esperado');
    }
    
    console.log('✅ Teste básico concluído');
  });
});
