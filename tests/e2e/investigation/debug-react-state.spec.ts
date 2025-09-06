import { test, expect } from '@playwright/test';

test.describe('DEBUG REACT STATE - currentStep', () => {
  
  test('Verificar estado React em tempo real', async ({ page }) => {
    console.log('🔍 DEBUG REACT STATE - currentStep');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para agendar
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    // Injetar debug do React
    await page.evaluate(() => {
      // Hook para capturar mudanças de estado
      let originalSetState = null;
      
      // Tentar acessar React DevTools
      if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
        console.log('🔧 React DevTools disponível');
      }
      
      // Interceptar console.log para capturar setCurrentStep
      const originalLog = console.log;
      console.log = function(...args) {
        originalLog.apply(console, args);
        if (args[0] && args[0].includes && args[0].includes('currentStep')) {
          window.__CURRENT_STEP_DEBUG__ = args;
        }
      };
      
      // Adicionar listener para mudanças no DOM
      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          if (mutation.type === 'attributes' && mutation.attributeName === 'class') {
            const target = mutation.target;
            if (target.classList.contains('bg-blue-500')) {
              console.log('🔄 Mudança detectada em step ativo:', target);
            }
          }
        });
      });
      
      observer.observe(document.body, {
        attributes: true,
        subtree: true,
        attributeFilter: ['class']
      });
      
      window.__REACT_DEBUG_OBSERVER__ = observer;
    });
    
    // Capturar estado inicial
    console.log('📊 Estado inicial:');
    const initialState = await page.evaluate(() => {
      return {
        activeSteps: document.querySelectorAll('.bg-blue-500').length,
        currentStepElement: document.querySelector('[data-step="1"]') ? 'Encontrado' : 'Não encontrado',
        allSteps: Array.from(document.querySelectorAll('.w-12.h-12.rounded-full')).map((step, index) => ({
          index: index + 1,
          classes: Array.from(step.classList),
          isActive: step.classList.contains('bg-blue-500')
        }))
      };
    });
    console.log(initialState);
    
    // Capturar logs antes do clique
    const consoleLogs = [];
    page.on('console', msg => {
      if (msg.text().includes('currentStep') || msg.text().includes('setCurrentStep') || msg.text().includes('🔄')) {
        consoleLogs.push(msg.text());
      }
    });
    
    // Clicar no primeiro paciente
    console.log('🖱️ Clicando no primeiro paciente...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    
    // Aguardar um pouco mais
    await page.waitForTimeout(3000);
    
    // Verificar se houve mudança de estado
    const afterState = await page.evaluate(() => {
      return {
        activeSteps: document.querySelectorAll('.bg-blue-500').length,
        allSteps: Array.from(document.querySelectorAll('.w-12.h-12.rounded-full')).map((step, index) => ({
          index: index + 1,
          classes: Array.from(step.classList),
          isActive: step.classList.contains('bg-blue-500')
        }))
      };
    });
    
    console.log('📊 Estado após clique:');
    console.log(afterState);
    
    console.log('📝 Logs de estado capturados:');
    consoleLogs.forEach(log => console.log(`  ${log}`));
    
    // Tentar forçar re-render
    console.log('🔧 Tentando forçar re-render...');
    await page.evaluate(() => {
      // Tentar disparar evento customizado
      window.dispatchEvent(new CustomEvent('forceRerender'));
      
      // Tentar modificar diretamente o DOM para testar
      const step2 = document.querySelectorAll('.w-12.h-12.rounded-full')[1];
      if (step2) {
        step2.className = 'w-12 h-12 rounded-full flex items-center justify-center border-2 bg-blue-500 border-blue-500';
        console.log('🔧 DOM modificado manualmente para step 2');
      }
    });
    
    await page.waitForTimeout(2000);
    
    // Verificar se mudança manual funcionou
    const manualState = await page.evaluate(() => {
      return {
        activeSteps: document.querySelectorAll('.bg-blue-500').length,
        step2Active: document.querySelectorAll('.w-12.h-12.rounded-full')[1]?.classList.contains('bg-blue-500')
      };
    });
    
    console.log('📊 Estado após modificação manual:', manualState);
    
    console.log('✅ Debug React State concluído');
  });
  
});
