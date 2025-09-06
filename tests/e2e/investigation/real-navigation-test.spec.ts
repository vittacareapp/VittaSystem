import { test, expect } from '@playwright/test';

test.describe('Investigação REAL - Navegação Agendamentos', () => {
  
  test('Teste HONESTO com credenciais corretas', async ({ page }) => {
    console.log('🔍 INVESTIGAÇÃO HONESTA - SEM MÁSCARAS');
    
    // Usar credenciais corretas fornecidas pelo usuário
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    console.log('✅ Login realizado com credenciais corretas');
    
    // Verificar se chegou ao dashboard
    const currentUrl = page.url();
    console.log('📍 URL atual após login:', currentUrl);
    
    // Capturar erros de console
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Tentar navegar para agendamentos
    console.log('📅 Tentando navegar para agendamentos...');
    
    // Verificar se botão existe (nome correto é "Agendar")
    const agendarButton = page.locator('text=Agendar');
    const buttonExists = await agendarButton.count() > 0;
    console.log('🔘 Botão Agendar existe:', buttonExists);
    
    if (buttonExists) {
      await agendarButton.click();
      await page.waitForTimeout(5000);
      
      const newUrl = page.url();
      console.log('📍 URL após clicar agendamentos:', newUrl);
      
      // Verificar se carregou a interface de agendamentos
      const hasPatientStep = await page.locator('text=1. Selecione o Paciente').count() > 0;
      const hasProgressSteps = await page.locator('.bg-blue-500').count() > 0;
      
      console.log('👤 Tem etapa seleção paciente:', hasPatientStep);
      console.log('📊 Tem steps de progresso:', hasProgressSteps);
      
      // Verificar pacientes carregados
      const patientCards = await page.locator('.cursor-pointer:has(h4)').count();
      console.log('👥 Pacientes carregados:', patientCards);
      
      if (patientCards > 0) {
        console.log('✅ Pacientes encontrados, testando clique...');
        
        // Capturar estado antes do clique
        const beforeClick = await page.evaluate(() => {
          return {
            activeSteps: document.querySelectorAll('.bg-blue-500').length,
            url: window.location.href
          };
        });
        
        console.log('📊 Estado antes clique:', beforeClick);
        
        // Clicar no primeiro paciente
        await page.locator('.cursor-pointer:has(h4)').first().click();
        await page.waitForTimeout(3000);
        
        // Capturar estado após clique
        const afterClick = await page.evaluate(() => {
          return {
            activeSteps: document.querySelectorAll('.bg-blue-500').length,
            url: window.location.href
          };
        });
        
        console.log('📊 Estado após clique:', afterClick);
        
        // Verificar se avançou
        const advanced = afterClick.activeSteps !== beforeClick.activeSteps || afterClick.url !== beforeClick.url;
        console.log('🔄 Navegação funcionou:', advanced);
        
        if (!advanced) {
          console.log('❌ PROBLEMA CONFIRMADO: Clique não avança etapa');
          
          // Investigar event handlers
          const debugInfo = await page.evaluate(() => {
            const firstPatient = document.querySelector('.cursor-pointer:has(h4)');
            return {
              hasOnClick: firstPatient?.onclick !== null,
              classList: firstPatient ? Array.from(firstPatient.classList) : [],
              innerHTML: firstPatient?.innerHTML.substring(0, 200) || 'N/A'
            };
          });
          
          console.log('🔍 Debug primeiro paciente:', debugInfo);
        }
        
      } else {
        console.log('❌ PROBLEMA: Nenhum paciente carregado');
        
        // Verificar requests de rede
        const networkLogs = [];
        page.on('request', req => networkLogs.push(req.url()));
        
        await page.reload();
        await page.waitForTimeout(5000);
        
        console.log('🌐 Requests após reload:', networkLogs.filter(url => 
          url.includes('patients') || url.includes('profiles')
        ));
      }
      
    } else {
      console.log('❌ PROBLEMA CRÍTICO: Botão Agendamentos não encontrado');
    }
    
    // Capturar todos os erros de console
    console.log('🚨 Erros de console capturados:', consoleErrors.length);
    consoleErrors.forEach((error, index) => {
      console.log(`  ${index + 1}. ${error}`);
    });
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/investigacao-real-agendamentos.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação HONESTA concluída');
  });
  
  test('Teste específico handlePatientSelect', async ({ page }) => {
    console.log('🔍 TESTE ESPECÍFICO handlePatientSelect');
    
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    // Interceptar logs específicos do handlePatientSelect
    const handlePatientLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('handlePatientSelect') || 
          text.includes('selectedPatient') || 
          text.includes('onComplete') ||
          text.includes('handleContinue')) {
        handlePatientLogs.push(text);
      }
    });
    
    // Tentar clicar em paciente
    const patientCount = await page.locator('.cursor-pointer:has(h4)').count();
    console.log('👥 Pacientes disponíveis:', patientCount);
    
    if (patientCount > 0) {
      console.log('🖱️ Clicando no primeiro paciente...');
      await page.locator('.cursor-pointer:has(h4)').first().click();
      await page.waitForTimeout(5000);
      
      console.log('📝 Logs do handlePatientSelect:');
      handlePatientLogs.forEach(log => console.log(`  ${log}`));
      
      // Verificar se botão Continuar apareceu
      const continueButton = await page.locator('button:has-text("Continuar")').count() > 0;
      console.log('🔘 Botão Continuar visível:', continueButton);
      
      if (continueButton) {
        console.log('🖱️ Clicando em Continuar...');
        await page.click('button:has-text("Continuar")');
        await page.waitForTimeout(3000);
        
        const step2Active = await page.locator('.bg-blue-500').nth(1).isVisible();
        console.log('✅ Avançou para etapa 2:', step2Active);
      }
      
    } else {
      console.log('❌ Nenhum paciente disponível para teste');
    }
    
    console.log('✅ Teste handlePatientSelect específico concluído');
  });
  
});
