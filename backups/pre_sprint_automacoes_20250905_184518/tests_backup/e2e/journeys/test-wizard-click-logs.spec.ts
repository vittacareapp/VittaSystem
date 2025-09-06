import { test, expect } from '@playwright/test';

test.describe('Teste Wizard - Logs de Clique', () => {
  
  test('Testar Clique Paciente com Logs Detalhados', async ({ page }) => {
    console.log('🔍 TESTANDO CLIQUE PACIENTE COM LOGS...');
    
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
    
    console.log(`📊 Console logs até wizard: ${consoleLogs.length}`);
    
    // Clicar no paciente
    const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
    if (await patientCard.isVisible()) {
      console.log('👆 Clicando no paciente...');
      
      await patientCard.click();
      await page.waitForTimeout(2000);
      
      // Filtrar logs relevantes
      const relevantLogs = consoleLogs.filter(log => 
        log.includes('Card clicado') || 
        log.includes('handlePatientSelect') ||
        log.includes('selectedPatient') ||
        log.includes('Patient data')
      );
      
      console.log('📋 Logs relevantes após clique:');
      relevantLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log}`);
      });
      
      // Verificar estado do botão
      const buttonState = await page.evaluate(() => {
        const button = Array.from(document.querySelectorAll('button')).find(btn => 
          btn.textContent?.includes('Continuar')
        );
        return {
          exists: button !== null,
          disabled: button?.disabled || true,
          text: button?.textContent?.trim() || '',
          className: button?.className || ''
        };
      });
      
      console.log('🔘 Estado botão após clique:', buttonState);
      
      if (relevantLogs.length > 0) {
        console.log('✅ Logs de clique detectados - função sendo chamada');
      } else {
        console.log('❌ Nenhum log de clique - função NÃO sendo chamada');
      }
      
      if (!buttonState.disabled) {
        console.log('✅ Botão Continuar HABILITADO - correção funcionou');
        
        // Testar se consegue avançar
        try {
          await page.click('button:has-text("Continuar")');
          await page.waitForTimeout(3000);
          
          const stepAdvanced = await page.evaluate(() => {
            return document.body.textContent?.includes('Etapa 2') || 
                   document.body.textContent?.includes('Complemento');
          });
          
          console.log(`📈 Etapa avançou: ${stepAdvanced ? 'SIM' : 'NÃO'}`);
          
        } catch (error) {
          console.log(`❌ Erro ao clicar Continuar: ${error.message}`);
        }
      } else {
        console.log('❌ Botão Continuar ainda desabilitado');
      }
    }
    
    await page.screenshot({ path: 'test-results/wizard-click-logs-test.png', fullPage: true });
    
    console.log(`📊 Total logs capturados: ${consoleLogs.length}`);
    console.log('✅ Teste clique com logs concluído');
  });
});
