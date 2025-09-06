import { test, expect } from '@playwright/test';
import { TestFramework } from '../framework/TestFramework';

test.describe('Investigação Cirúrgica - Navegação Agendamentos', () => {
  
  test('DEBUG: Problema navegação etapas agendamentos', async ({ page }) => {
    const framework = new TestFramework(page, 'appointments-navigation-debug');
    
    console.log('🔍 INVESTIGANDO PROBLEMA NAVEGAÇÃO AGENDAMENTOS...');
    
    // Passo 1: Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@tenantdemo.local');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // Passo 2: Navegar para agendamentos
    console.log('📅 Navegando para agendamentos...');
    await page.click('text=Agendamentos');
    await page.waitForTimeout(3000);
    
    // Passo 3: Testar fluxo sequencial
    const patientSelectTest = await framework.testFeature(
      'Seleção de Paciente - Etapa 1',
      async () => {
        // Verificar se está na etapa 1
        const step1Active = await page.locator('.bg-blue-500').first().isVisible();
        if (!step1Active) {
          throw new Error('Etapa 1 não está ativa');
        }
        
        // Procurar pacientes disponíveis
        const patients = await page.locator('[data-testid="patient-card"], .cursor-pointer:has(h4)').count();
        console.log(`👥 Pacientes encontrados: ${patients}`);
        
        if (patients === 0) {
          throw new Error('Nenhum paciente disponível para seleção');
        }
        
        // Tentar selecionar primeiro paciente
        const firstPatient = page.locator('[data-testid="patient-card"], .cursor-pointer:has(h4)').first();
        await firstPatient.click();
        await page.waitForTimeout(2000);
        
        // Verificar se avançou para etapa 2
        const step2Active = await page.locator('.bg-blue-500').nth(1).isVisible();
        if (!step2Active) {
          throw new Error('Não avançou para etapa 2 após seleção do paciente');
        }
        
        return { patients, advanced: true };
      },
      'Selecionar paciente deve avançar para etapa 2',
      'APPOINTMENTS'
    );
    
    if (patientSelectTest.success) {
      console.log('✅ Seleção de paciente funcionando');
      
      // Passo 4: Testar seleção de profissional
      const professionalSelectTest = await framework.testFeature(
        'Seleção de Profissional - Etapa 2',
        async () => {
          const professionals = await page.locator('.cursor-pointer:has(h4)').count();
          console.log(`👨‍⚕️ Profissionais encontrados: ${professionals}`);
          
          if (professionals === 0) {
            throw new Error('Nenhum profissional disponível');
          }
          
          await page.locator('.cursor-pointer:has(h4)').first().click();
          await page.waitForTimeout(2000);
          
          const step3Active = await page.locator('.bg-blue-500').nth(2).isVisible();
          if (!step3Active) {
            throw new Error('Não avançou para etapa 3');
          }
          
          return { professionals, advanced: true };
        },
        'Selecionar profissional deve avançar para etapa 3',
        'APPOINTMENTS'
      );
      
      if (professionalSelectTest.success) {
        console.log('✅ Seleção de profissional funcionando');
        
        // Passo 5: Testar seleção de serviço
        await framework.testFeature(
          'Seleção de Serviço - Etapa 3',
          async () => {
            const services = await page.locator('.cursor-pointer:has(h4)').count();
            console.log(`🏥 Serviços encontrados: ${services}`);
            
            if (services === 0) {
              throw new Error('Nenhum serviço disponível');
            }
            
            await page.locator('.cursor-pointer:has(h4)').first().click();
            await page.waitForTimeout(2000);
            
            const step4Active = await page.locator('.bg-blue-500').nth(3).isVisible();
            if (!step4Active) {
              throw new Error('Não avançou para etapa 4');
            }
            
            return { services, advanced: true };
          },
          'Selecionar serviço deve avançar para etapa 4',
          'APPOINTMENTS'
        );
      }
    } else {
      console.log('❌ Problema na seleção de paciente - investigando...');
      
      // Investigação profunda do problema
      const pageState = await page.evaluate(() => {
        const step1 = document.querySelector('.bg-blue-500');
        const patients = document.querySelectorAll('[data-testid="patient-card"], .cursor-pointer:has(h4)');
        const clickHandlers = [];
        
        // Verificar event listeners
        patients.forEach((patient, index) => {
          const events = getEventListeners ? getEventListeners(patient) : {};
          clickHandlers.push({
            index,
            hasClick: !!events.click?.length,
            classList: Array.from(patient.classList),
            innerHTML: patient.innerHTML.substring(0, 100)
          });
        });
        
        return {
          step1Active: !!step1,
          patientsCount: patients.length,
          clickHandlers,
          reactErrors: window.__REACT_ERROR_OVERLAY__ ? 'Overlay ativo' : 'OK'
        };
      });
      
      console.log('🔍 Estado detalhado da página:', pageState);
      
      // Testar clique direto via JavaScript
      await page.evaluate(() => {
        const firstPatient = document.querySelector('[data-testid="patient-card"], .cursor-pointer:has(h4)');
        if (firstPatient) {
          firstPatient.click();
        }
      });
      
      await page.waitForTimeout(2000);
      
      const advancedAfterJS = await page.locator('.bg-blue-500').nth(1).isVisible();
      console.log('🔄 Avançou após clique JavaScript:', advancedAfterJS);
    }
    
    // Capturar console errors específicos
    const consoleLogs = await page.evaluate(() => {
      return window.__CONSOLE_LOGS__ || [];
    });
    
    console.log('📝 Console logs capturados:', consoleLogs.length);
    
    // Finalizar teste e gerar relatórios
    const summary = await framework.finalize();
    
    console.log('📊 RESUMO INVESTIGAÇÃO AGENDAMENTOS:');
    console.log(`  Issues encontradas: ${summary.issues_count}`);
    console.log(`  Issues críticas: ${summary.critical_issues}`);
    
    // Capturar screenshot final
    await page.screenshot({ 
      path: 'test-results/appointments-navigation-final.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação navegação agendamentos concluída');
  });
  
  test('DEBUG: Testar handlePatientSelect específico', async ({ page }) => {
    console.log('🔍 TESTANDO handlePatientSelect ESPECÍFICO...');
    
    // Login e navegação
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@tenantdemo.local');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    await page.click('text=Agendamentos');
    await page.waitForTimeout(3000);
    
    // Interceptar console.log do handlePatientSelect
    const handlePatientSelectLogs = [];
    page.on('console', msg => {
      if (msg.text().includes('handlePatientSelect') || msg.text().includes('selectedPatient')) {
        handlePatientSelectLogs.push(msg.text());
      }
    });
    
    // Injetar debug no handlePatientSelect
    await page.evaluate(() => {
      // Hook no React DevTools se disponível
      if (window.__REACT_DEVTOOLS_GLOBAL_HOOK__) {
        console.log('🔧 React DevTools disponível');
      }
      
      // Interceptar cliques em pacientes
      document.addEventListener('click', (e) => {
        const target = e.target.closest('.cursor-pointer');
        if (target && target.querySelector('h4')) {
          console.log('🔍 Clique interceptado em paciente:', target.querySelector('h4').textContent);
        }
      });
    });
    
    // Tentar clicar no primeiro paciente
    const firstPatient = page.locator('.cursor-pointer:has(h4)').first();
    const patientExists = await firstPatient.count() > 0;
    
    if (patientExists) {
      console.log('👤 Primeiro paciente encontrado, tentando clicar...');
      
      await firstPatient.click();
      await page.waitForTimeout(3000);
      
      // Verificar logs do handlePatientSelect
      console.log('📝 Logs handlePatientSelect:', handlePatientSelectLogs);
      
      // Verificar se estado mudou
      const currentStep = await page.evaluate(() => {
        const activeSteps = document.querySelectorAll('.bg-blue-500');
        return activeSteps.length;
      });
      
      console.log('🔢 Steps ativos após clique:', currentStep);
      
    } else {
      console.log('❌ Nenhum paciente encontrado para teste');
    }
    
    console.log('✅ Teste handlePatientSelect específico concluído');
  });
  
  test('DEBUG: Verificar dados dos pacientes', async ({ page }) => {
    console.log('🔍 VERIFICANDO DADOS DOS PACIENTES...');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@tenantdemo.local');
    await page.fill('input[type="password"]', 'admin123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // Ir para agendamentos
    await page.click('text=Agendamentos');
    await page.waitForTimeout(3000);
    
    // Verificar dados carregados
    const patientsData = await page.evaluate(() => {
      const patientElements = document.querySelectorAll('.cursor-pointer:has(h4)');
      const patients = [];
      
      patientElements.forEach((element, index) => {
        const name = element.querySelector('h4')?.textContent || 'N/A';
        const phone = element.querySelector('p')?.textContent || 'N/A';
        const hasClickHandler = element.onclick !== null;
        
        patients.push({
          index,
          name,
          phone,
          hasClickHandler,
          classes: Array.from(element.classList)
        });
      });
      
      return patients;
    });
    
    console.log('👥 Dados dos pacientes encontrados:');
    patientsData.forEach(patient => {
      console.log(`  ${patient.index + 1}. ${patient.name} - ${patient.phone} (Click: ${patient.hasClickHandler})`);
    });
    
    // Verificar se loadInitialData foi chamado
    const networkRequests = [];
    page.on('request', request => {
      if (request.url().includes('patients') || request.url().includes('profiles')) {
        networkRequests.push({
          url: request.url(),
          method: request.method()
        });
      }
    });
    
    await page.reload();
    await page.waitForTimeout(5000);
    
    console.log('🌐 Requests de rede capturados:');
    networkRequests.forEach(req => {
      console.log(`  ${req.method} ${req.url}`);
    });
    
    console.log('✅ Verificação dados pacientes concluída');
  });
  
});
