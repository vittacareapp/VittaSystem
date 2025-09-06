import { test, expect } from '@playwright/test';

test.describe('Debug Wizard Continue - Análise Detalhada', () => {
  
  test('Debug: Capturar Console Logs do handlePatientSelect', async ({ page }) => {
    console.log('🔍 DEBUG: Capturando logs do handlePatientSelect...');
    
    // Capturar console logs
    const consoleLogs = [];
    page.on('console', msg => {
      consoleLogs.push({
        type: msg.type(),
        text: msg.text(),
        timestamp: Date.now()
      });
    });
    
    // Login e navegar
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    console.log('📊 Console logs até agora:', consoleLogs.length);
    
    // Analisar estrutura de dados ANTES do clique
    const beforeClickData = await page.evaluate(() => {
      // Tentar acessar dados React se possível
      const patientCards = Array.from(document.querySelectorAll('div[class*="cursor-pointer"]'));
      
      return {
        patientCardsCount: patientCards.length,
        firstCardData: patientCards[0] ? {
          innerHTML: patientCards[0].innerHTML.substring(0, 300),
          textContent: patientCards[0].textContent?.trim(),
          onClick: patientCards[0].onclick ? 'função presente' : 'sem função',
          hasDataAttributes: Array.from(patientCards[0].attributes).filter(attr => 
            attr.name.startsWith('data-')
          ).map(attr => attr.name)
        } : null
      };
    });
    
    console.log('📊 Dados ANTES do clique:', beforeClickData);
    
    // Clicar no paciente e capturar logs
    const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
    if (await patientCard.isVisible()) {
      console.log('👆 Clicando no paciente...');
      
      await patientCard.click();
      await page.waitForTimeout(3000);
      
      // Verificar logs após clique
      const logsAfterClick = consoleLogs.filter(log => 
        log.text.includes('handlePatientSelect') || 
        log.text.includes('selectedPatient') ||
        log.text.includes('ID:')
      );
      
      console.log('📋 Logs relacionados à seleção:');
      logsAfterClick.forEach((log, index) => {
        console.log(`  ${index + 1}. [${log.type}] ${log.text}`);
      });
      
      // Analisar estado após clique
      const afterClickData = await page.evaluate(() => {
        const continueButton = Array.from(document.querySelectorAll('button')).find(btn => 
          btn.textContent?.includes('Continuar')
        );
        
        return {
          continueButtonExists: continueButton !== null,
          continueButtonDisabled: continueButton?.disabled || true,
          continueButtonClass: continueButton?.className || '',
          selectedCardExists: document.querySelector('[class*="border-blue-500"]') !== null,
          selectedCardCount: document.querySelectorAll('[class*="border-blue-500"]').length
        };
      });
      
      console.log('📊 Estado APÓS clique:', afterClickData);
      
      // Verificar se houve erros JavaScript
      const errorLogs = consoleLogs.filter(log => log.type === 'error');
      if (errorLogs.length > 0) {
        console.log('🚨 Erros JavaScript detectados:');
        errorLogs.forEach((error, index) => {
          console.log(`  ${index + 1}. ${error.text}`);
        });
      }
      
      // Tentar forçar atualização do estado
      console.log('🧪 Tentando forçar atualização de estado...');
      
      await page.evaluate(() => {
        // Tentar disparar evento customizado
        const card = document.querySelector('div[class*="cursor-pointer"]');
        if (card) {
          const event = new Event('click', { bubbles: true });
          card.dispatchEvent(event);
        }
      });
      
      await page.waitForTimeout(2000);
      
      const afterForceClick = await page.evaluate(() => {
        const continueButton = Array.from(document.querySelectorAll('button')).find(btn => 
          btn.textContent?.includes('Continuar')
        );
        return {
          buttonNowEnabled: !continueButton?.disabled,
          buttonClass: continueButton?.className || ''
        };
      });
      
      console.log('📊 Após força clique:', afterForceClick);
      
    } else {
      console.log('❌ Card de paciente não encontrado');
    }
    
    await page.screenshot({ path: 'test-results/debug-wizard-continue-detailed.png', fullPage: true });
    
    console.log('✅ Debug detalhado concluído');
    console.log(`📊 Total console logs capturados: ${consoleLogs.length}`);
  });
});
