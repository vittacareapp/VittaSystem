import { test, expect } from '@playwright/test';

test.describe('DEBUG ESPECÍFICO - handlePatientSelect', () => {
  
  test('Capturar logs detalhados do handlePatientSelect', async ({ page }) => {
    console.log('🔍 DEBUG ESPECÍFICO handlePatientSelect');
    
    // Capturar TODOS os console.log
    const allLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      allLogs.push(text);
      console.log(`[CONSOLE] ${text}`);
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para agendar
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    console.log('📊 Estado inicial da página:');
    const initialState = await page.evaluate(() => {
      return {
        currentStep: window.__REACT_STATE__?.currentStep || 'N/A',
        selectedPatient: window.__REACT_STATE__?.selectedPatient || 'N/A',
        patientsCount: document.querySelectorAll('.cursor-pointer:has(h4)').length,
        activeSteps: document.querySelectorAll('.bg-blue-500').length
      };
    });
    console.log(initialState);
    
    // Clicar no primeiro paciente e capturar tudo
    console.log('🖱️ Clicando no primeiro paciente...');
    
    // Antes do clique
    const beforeClick = await page.evaluate(() => {
      const steps = document.querySelectorAll('.bg-blue-500');
      return {
        activeSteps: steps.length,
        stepClasses: Array.from(steps).map(step => Array.from(step.classList))
      };
    });
    
    await page.locator('.cursor-pointer:has(h4)').first().click();
    
    // Aguardar um pouco mais para capturar logs
    await page.waitForTimeout(5000);
    
    // Depois do clique
    const afterClick = await page.evaluate(() => {
      const steps = document.querySelectorAll('.bg-blue-500');
      return {
        activeSteps: steps.length,
        stepClasses: Array.from(steps).map(step => Array.from(step.classList))
      };
    });
    
    console.log('📊 Estado antes do clique:', beforeClick);
    console.log('📊 Estado após clique:', afterClick);
    
    // Verificar se os logs do handlePatientSelect apareceram
    const handlePatientLogs = allLogs.filter(log => 
      log.includes('👤 Paciente selecionado') || 
      log.includes('handlePatientSelect')
    );
    
    console.log('📝 Logs específicos do handlePatientSelect:');
    handlePatientLogs.forEach(log => console.log(`  ${log}`));
    
    if (handlePatientLogs.length === 0) {
      console.log('❌ PROBLEMA: handlePatientSelect não foi executado!');
      
      // Investigar se o evento está sendo capturado
      const eventDebug = await page.evaluate(() => {
        const firstPatient = document.querySelector('.cursor-pointer:has(h4)');
        return {
          hasOnClick: !!firstPatient?.onclick,
          eventListeners: firstPatient ? Object.keys(firstPatient) : []
        };
      });
      
      console.log('🔍 Debug eventos:', eventDebug);
    } else {
      console.log('✅ handlePatientSelect foi executado');
    }
    
    // Tentar forçar clique via JavaScript
    console.log('🔧 Tentando clique via JavaScript...');
    await page.evaluate(() => {
      const firstPatient = document.querySelector('.cursor-pointer:has(h4)');
      if (firstPatient && firstPatient.onclick) {
        firstPatient.onclick(new MouseEvent('click'));
      }
    });
    
    await page.waitForTimeout(3000);
    
    // Verificar se algo mudou após clique JS
    const afterJSClick = await page.evaluate(() => {
      const steps = document.querySelectorAll('.bg-blue-500');
      return {
        activeSteps: steps.length,
        stepClasses: Array.from(steps).map(step => Array.from(step.classList))
      };
    });
    
    console.log('📊 Estado após clique JS:', afterJSClick);
    
    // Capturar screenshot final
    await page.screenshot({ 
      path: 'test-results/debug-handlepatientselect-final.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug handlePatientSelect concluído');
  });
  
});
