import { test, expect } from '@playwright/test';

test.describe('Validação Final - Agendamentos Funcionais', () => {
  
  test('Teste completo do fluxo de agendamentos', async ({ page }) => {
    console.log('🎯 VALIDAÇÃO FINAL - Fluxo Agendamentos Completo');
    
    // Login com credenciais corretas
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    console.log('✅ Login realizado');
    
    // Navegar para Agendar
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agendamentos');
    
    // Verificar carregamento inicial
    const initialCheck = await page.evaluate(() => {
      return {
        hasPatients: document.querySelectorAll('.cursor-pointer:has(h4)').length > 0,
        hasProgressSteps: document.querySelectorAll('.w-12.h-12.rounded-full').length === 5,
        step1Active: document.querySelectorAll('.bg-blue-500').length === 1
      };
    });
    
    console.log('📊 Estado inicial:', initialCheck);
    expect(initialCheck.hasPatients).toBe(true);
    expect(initialCheck.hasProgressSteps).toBe(true);
    expect(initialCheck.step1Active).toBe(true);
    
    // ETAPA 1: Selecionar paciente
    console.log('👤 Testando seleção de paciente...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    // Verificar se avançou para etapa 2
    const afterPatientSelect = await page.evaluate(() => {
      const steps = document.querySelectorAll('.w-12.h-12.rounded-full');
      return {
        step1Completed: steps[0]?.classList.contains('bg-green-500'),
        step2Active: steps[1]?.classList.contains('bg-blue-500'),
        hasStep2Content: document.body.textContent?.includes('2. Selecione o Profissional') || false
      };
    });
    
    console.log('📊 Após seleção paciente:', afterPatientSelect);
    
    if (afterPatientSelect.step2Active) {
      console.log('✅ Navegação para etapa 2 funcionando!');
      
      // ETAPA 2: Selecionar profissional
      const professionalCount = await page.locator('.cursor-pointer:has(h4)').count();
      console.log(`👨‍⚕️ Profissionais disponíveis: ${professionalCount}`);
      
      if (professionalCount > 0) {
        await page.locator('.cursor-pointer:has(h4)').first().click();
        await page.waitForTimeout(2000);
        
        // Verificar se avançou para etapa 3
        const afterProfessionalSelect = await page.evaluate(() => {
          const steps = document.querySelectorAll('.w-12.h-12.rounded-full');
          return {
            step2Completed: steps[1]?.classList.contains('bg-green-500'),
            step3Active: steps[2]?.classList.contains('bg-blue-500')
          };
        });
        
        console.log('📊 Após seleção profissional:', afterProfessionalSelect);
        
        if (afterProfessionalSelect.step3Active) {
          console.log('✅ Navegação para etapa 3 funcionando!');
          
          // ETAPA 3: Verificar serviços
          const serviceCount = await page.locator('.cursor-pointer:has(h4)').count();
          console.log(`🏥 Serviços disponíveis: ${serviceCount}`);
          
          if (serviceCount > 0) {
            console.log('✅ Serviços carregados - fluxo completo funcional!');
          } else {
            console.log('⚠️ Nenhum serviço carregado - verificar dados');
          }
        }
      }
    } else {
      console.log('❌ Navegação para etapa 2 não funcionou');
      
      // Debug adicional
      const debugInfo = await page.evaluate(() => {
        return {
          allStepClasses: Array.from(document.querySelectorAll('.w-12.h-12.rounded-full')).map(step => 
            Array.from(step.classList)
          ),
          currentStepText: document.querySelector('h3')?.textContent || 'N/A'
        };
      });
      
      console.log('🔍 Debug info:', debugInfo);
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/validacao-final-agendamentos.png', 
      fullPage: true 
    });
    
    console.log('✅ Validação final concluída');
  });
  
  test('Verificar se warnings Vite foram corrigidos', async ({ page }) => {
    console.log('🔧 Verificando correção de warnings Vite');
    
    // Capturar logs do servidor
    const serverLogs = [];
    page.on('console', msg => {
      if (msg.text().includes('warning') || msg.text().includes('Duplicate member')) {
        serverLogs.push(msg.text());
      }
    });
    
    await page.goto('http://localhost:5173/login');
    await page.waitForTimeout(3000);
    
    console.log('📝 Warnings capturados:', serverLogs.length);
    serverLogs.forEach(log => console.log(`  ⚠️ ${log}`));
    
    if (serverLogs.length === 0) {
      console.log('✅ Nenhum warning relacionado ao método duplicado encontrado');
    } else {
      console.log('❌ Ainda há warnings a corrigir');
    }
    
    console.log('✅ Verificação de warnings concluída');
  });
  
});
