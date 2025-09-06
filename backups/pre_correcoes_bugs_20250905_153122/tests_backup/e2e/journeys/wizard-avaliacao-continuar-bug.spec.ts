import { test, expect } from '@playwright/test';

test.describe('Wizard Avaliação - Teste Específico Botão Continuar', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('Teste Detalhado: Botão Continuar Não Avança Etapas', async ({ page }) => {
    console.log('🔍 TESTE DETALHADO: Botão Continuar Wizard Avaliação...');
    
    // Ir para Wizard Avaliação
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Capturar estado inicial detalhado
    const initialState = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        currentStepText: text.match(/Etapa (\d+) de (\d+)/)?.[0] || 'não detectado',
        currentStepNumber: text.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
        totalSteps: text.match(/Etapa (\d+) de (\d+)/)?.[2] || '0',
        hasPatientSelection: text.includes('Seleção do Paciente'),
        availablePatients: (text.match(/Paciente Demo/g) || []).length,
        continueButtonState: (() => {
          const buttons = Array.from(document.querySelectorAll('button')).filter(btn => 
            btn.textContent?.includes('Continuar')
          );
          return buttons.map(btn => ({
            text: btn.textContent?.trim(),
            disabled: btn.disabled,
            visible: btn.offsetParent !== null,
            className: btn.className
          }));
        })()
      };
    });
    
    console.log('📊 ESTADO INICIAL:');
    console.log(`  📍 Etapa atual: ${initialState.currentStepText}`);
    console.log(`  👥 Pacientes disponíveis: ${initialState.availablePatients}`);
    console.log(`  🔘 Botão Continuar:`, initialState.continueButtonState);
    
    await page.screenshot({ path: 'test-results/wizard-continuar-step1-inicial.png', fullPage: true });
    
    // PASSO 1: Selecionar paciente
    if (initialState.availablePatients > 0) {
      console.log('👆 PASSO 1: Selecionando paciente...');
      
      // Clicar no primeiro paciente disponível
      const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
      await patientCard.click();
      await page.waitForTimeout(2000);
      
      // Verificar se seleção foi registrada
      const afterSelection = await page.evaluate(() => {
        const text = document.body.textContent || '';
        const buttons = Array.from(document.querySelectorAll('button')).filter(btn => 
          btn.textContent?.includes('Continuar')
        );
        
        return {
          currentStep: text.match(/Etapa (\d+) de (\d+)/)?.[0] || 'não detectado',
          patientSelected: text.includes('selecionado') || document.querySelector('[class*="selected"]') !== null,
          continueButtonEnabled: buttons.length > 0 && !buttons[0].disabled,
          continueButtonVisible: buttons.length > 0 && buttons[0].offsetParent !== null,
          buttonDetails: buttons[0] ? {
            text: buttons[0].textContent?.trim(),
            disabled: buttons[0].disabled,
            className: buttons[0].className
          } : null
        };
      });
      
      console.log('📊 APÓS SELEÇÃO:');
      console.log(`  📍 Etapa: ${afterSelection.currentStep}`);
      console.log(`  ✅ Paciente selecionado: ${afterSelection.patientSelected}`);
      console.log(`  🔘 Botão habilitado: ${afterSelection.continueButtonEnabled}`);
      console.log(`  📊 Detalhes botão:`, afterSelection.buttonDetails);
      
      await page.screenshot({ path: 'test-results/wizard-continuar-step1-selecionado.png', fullPage: true });
      
      // PASSO 2: Tentar clicar no botão Continuar
      if (afterSelection.continueButtonEnabled) {
        console.log('👆 PASSO 2: Clicando em Continuar...');
        
        try {
          // Capturar estado ANTES do clique
          const beforeClick = await page.evaluate(() => {
            return {
              url: window.location.href,
              currentStep: document.body.textContent?.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
              bodyTextHash: document.body.textContent?.substring(0, 200).replace(/\s+/g, ' ')
            };
          });
          
          console.log('  📊 ANTES do clique:', beforeClick);
          
          // Clicar no botão
          await page.click('button:has-text("Continuar")');
          await page.waitForTimeout(3000); // Aguardar mais tempo
          
          // Capturar estado DEPOIS do clique
          const afterClick = await page.evaluate(() => {
            return {
              url: window.location.href,
              currentStep: document.body.textContent?.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
              bodyTextHash: document.body.textContent?.substring(0, 200).replace(/\s+/g, ' '),
              hasNextStepContent: document.body.textContent?.includes('Complemento') || 
                                  document.body.textContent?.includes('Cadastro') ||
                                  document.body.textContent?.includes('Etapa 2'),
              stepTitles: Array.from(document.querySelectorAll('h1, h2, h3')).map(h => 
                h.textContent?.trim()
              ).filter(title => title && title.length > 0)
            };
          });
          
          console.log('  📊 DEPOIS do clique:', afterClick);
          
          // Verificar se realmente avançou
          const stepProgressed = beforeClick.currentStep !== afterClick.currentStep;
          const contentChanged = beforeClick.bodyTextHash !== afterClick.bodyTextHash;
          
          console.log('📈 ANÁLISE DO AVANÇO:');
          console.log(`  📍 Etapa mudou: ${stepProgressed} (${beforeClick.currentStep} → ${afterClick.currentStep})`);
          console.log(`  📄 Conteúdo mudou: ${contentChanged}`);
          console.log(`  📋 Tem conteúdo próxima etapa: ${afterClick.hasNextStepContent}`);
          
          await page.screenshot({ path: 'test-results/wizard-continuar-step1-depois-clique.png', fullPage: true });
          
          if (stepProgressed || afterClick.hasNextStepContent) {
            console.log('  ✅ BOTÃO CONTINUAR FUNCIONOU - Etapa avançou');
          } else {
            console.log('  ❌ BOTÃO CONTINUAR FALHOU - Etapa não avançou');
            
            // Investigar por que não avançou
            const debugInfo = await page.evaluate(() => {
              // Verificar se há erros JavaScript
              const errors = window.console?.error || [];
              
              // Verificar se há validações bloqueando
              const validationMessages = Array.from(document.querySelectorAll('[class*="error"], .error, [class*="invalid"]'))
                .map(el => el.textContent?.trim())
                .filter(text => text && text.length > 0);
              
              // Verificar se há loading states
              const loadingElements = Array.from(document.querySelectorAll('[class*="loading"], [class*="spinner"]'))
                .length > 0;
              
              return {
                hasValidationErrors: validationMessages,
                hasLoadingStates: loadingElements,
                formData: Array.from(document.querySelectorAll('input, select')).map(input => ({
                  type: input.type,
                  value: input.value,
                  required: input.required,
                  valid: input.checkValidity ? input.checkValidity() : true
                }))
              };
            });
            
            console.log('  🔍 DEBUG INFO:', debugInfo);
          }
          
        } catch (clickError) {
          console.log('  ❌ ERRO AO CLICAR:', clickError.message);
        }
        
      } else {
        console.log('  ❌ BOTÃO CONTINUAR PERMANECE DESABILITADO');
      }
      
    } else {
      console.log('❌ NENHUM PACIENTE DISPONÍVEL PARA SELEÇÃO');
    }
    
    console.log('✅ Teste detalhado do botão Continuar concluído');
  });

  test('Teste Navegação: Tentar Múltiplas Etapas do Wizard', async ({ page }) => {
    console.log('🔄 TESTE NAVEGAÇÃO: Múltiplas etapas do wizard...');
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Tentar percorrer várias etapas
    for (let attemptStep = 1; attemptStep <= 3; attemptStep++) {
      console.log(`🔢 Tentativa etapa ${attemptStep}:`);
      
      const stepState = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          currentStep: text.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
          stepTitle: Array.from(document.querySelectorAll('h1, h2, h3')).find(h => 
            h.textContent?.includes('Etapa') || h.textContent?.includes('Seleção') || h.textContent?.includes('Complemento')
          )?.textContent?.trim() || 'não encontrado',
          hasForm: document.querySelectorAll('form, input, select').length > 0,
          hasContinueButton: text.includes('Continuar'),
          hasPatients: text.includes('Paciente Demo')
        };
      });
      
      console.log(`  📊 Estado etapa ${attemptStep}:`, stepState);
      
      // Se estamos na etapa 1, selecionar paciente
      if (stepState.currentStep === '1' && stepState.hasPatients) {
        console.log('  👥 Selecionando paciente...');
        const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
        if (await patientCard.isVisible()) {
          await patientCard.click();
          await page.waitForTimeout(1000);
        }
      }
      
      // Tentar avançar
      const continueButton = await page.locator('button:has-text("Continuar")');
      if (await continueButton.isVisible() && !await continueButton.isDisabled()) {
        console.log('  👆 Clicando Continuar...');
        
        const beforeStep = stepState.currentStep;
        await continueButton.click();
        await page.waitForTimeout(3000);
        
        const afterClickState = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            newStep: text.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
            stepTitle: Array.from(document.querySelectorAll('h1, h2, h3')).find(h => 
              h.textContent?.includes('Etapa') || h.textContent?.includes('Seleção') || h.textContent?.includes('Complemento')
            )?.textContent?.trim() || 'não encontrado'
          };
        });
        
        const progressed = beforeStep !== afterClickState.newStep;
        console.log(`  📈 Progresso: ${beforeStep} → ${afterClickState.newStep} (${progressed ? 'SIM' : 'NÃO'})`);
        
        if (!progressed) {
          console.log('  ❌ BOTÃO CONTINUAR NÃO AVANÇA - CONFIRMADO');
          break;
        } else {
          console.log('  ✅ Etapa avançou com sucesso');
        }
        
      } else {
        console.log('  ⚠️ Botão Continuar não disponível/habilitado');
        break;
      }
      
      await page.screenshot({ 
        path: `test-results/wizard-continuar-tentativa-${attemptStep}.png`, 
        fullPage: true 
      });
    }
    
    console.log('✅ Teste navegação múltiplas etapas concluído');
  });

  test('Debug: Investigar Função JavaScript do Botão', async ({ page }) => {
    console.log('🔍 DEBUG: Investigando função JavaScript do botão...');
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Selecionar paciente primeiro
    const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
    if (await patientCard.isVisible()) {
      await patientCard.click();
      await page.waitForTimeout(1000);
    }
    
    // Analisar o botão Continuar em detalhes
    const buttonAnalysis = await page.evaluate(() => {
      const continueButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
        btn.textContent?.includes('Continuar')
      );
      
      if (continueButtons.length === 0) return { error: 'Botão Continuar não encontrado' };
      
      const button = continueButtons[0];
      
      return {
        element: {
          tagName: button.tagName,
          type: button.type,
          disabled: button.disabled,
          className: button.className,
          onclick: button.onclick ? 'função presente' : 'sem função',
          eventListeners: button.getEventListeners ? 'sim' : 'não detectado'
        },
        parentForm: {
          hasForm: button.closest('form') !== null,
          formAction: button.closest('form')?.action || 'sem form',
          formMethod: button.closest('form')?.method || 'sem form'
        },
        reactProps: {
          hasReactProps: button._reactInternalFiber !== undefined || button.__reactInternalInstance !== undefined,
          hasDataProps: Array.from(button.attributes).filter(attr => attr.name.startsWith('data-')).map(attr => attr.name)
        }
      };
    });
    
    console.log('🔍 ANÁLISE DETALHADA DO BOTÃO:', buttonAnalysis);
    
    // Tentar diferentes estratégias de clique
    console.log('🧪 TESTANDO ESTRATÉGIAS DE CLIQUE:');
    
    // Estratégia 1: Clique normal
    try {
      console.log('  1️⃣ Clique normal...');
      const beforeNormal = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      await page.click('button:has-text("Continuar")');
      await page.waitForTimeout(2000);
      const afterNormal = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      console.log(`    📊 ${beforeNormal} → ${afterNormal}: ${beforeNormal !== afterNormal ? 'Funcionou' : 'Falhou'}`);
    } catch (error) {
      console.log(`    ❌ Falhou: ${error.message}`);
    }
    
    // Estratégia 2: Clique forçado
    try {
      console.log('  2️⃣ Clique forçado...');
      const beforeForced = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      await page.locator('button:has-text("Continuar")').click({ force: true });
      await page.waitForTimeout(2000);
      const afterForced = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      console.log(`    📊 ${beforeForced} → ${afterForced}: ${beforeForced !== afterForced ? 'Funcionou' : 'Falhou'}`);
    } catch (error) {
      console.log(`    ❌ Falhou: ${error.message}`);
    }
    
    // Estratégia 3: JavaScript direto
    try {
      console.log('  3️⃣ JavaScript direto...');
      const beforeJS = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      
      await page.evaluate(() => {
        const button = Array.from(document.querySelectorAll('button')).find(btn => 
          btn.textContent?.includes('Continuar')
        );
        if (button) button.click();
      });
      
      await page.waitForTimeout(2000);
      const afterJS = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
      console.log(`    📊 ${beforeJS} → ${afterJS}: ${beforeJS !== afterJS ? 'Funcionou' : 'Falhou'}`);
    } catch (error) {
      console.log(`    ❌ Falhou: ${error.message}`);
    }
    
    // Capturar estado final
    await page.screenshot({ path: 'test-results/wizard-continuar-debug-final.png', fullPage: true });
    
    console.log('✅ Debug função JavaScript concluído');
  });

  test('Investigação: Console Errors Durante Wizard', async ({ page }) => {
    console.log('🔍 INVESTIGANDO: Erros de console durante wizard...');
    
    const consoleErrors = [];
    const consoleWarnings = [];
    
    // Capturar erros de console
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      } else if (msg.type() === 'warn') {
        consoleWarnings.push(msg.text());
      }
    });
    
    // Capturar erros de página
    const pageErrors = [];
    page.on('pageerror', error => {
      pageErrors.push(error.message);
    });
    
    // Navegar para wizard e tentar usar
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Selecionar paciente
    const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
    if (await patientCard.isVisible()) {
      await patientCard.click();
      await page.waitForTimeout(1000);
    }
    
    // Tentar clicar Continuar
    try {
      await page.click('button:has-text("Continuar")');
      await page.waitForTimeout(3000);
    } catch (error) {
      console.log('Erro ao clicar Continuar:', error.message);
    }
    
    // Relatório de erros
    console.log('🚨 ERROS DETECTADOS:');
    console.log(`  ❌ Erros console: ${consoleErrors.length}`);
    console.log(`  ⚠️ Warnings: ${consoleWarnings.length}`);
    console.log(`  🚨 Erros página: ${pageErrors.length}`);
    
    if (consoleErrors.length > 0) {
      console.log('  📋 Erros console:');
      consoleErrors.slice(0, 5).forEach((error, index) => {
        console.log(`    ${index + 1}. ${error.substring(0, 100)}`);
      });
    }
    
    if (pageErrors.length > 0) {
      console.log('  📋 Erros página:');
      pageErrors.slice(0, 3).forEach((error, index) => {
        console.log(`    ${index + 1}. ${error.substring(0, 100)}`);
      });
    }
    
    console.log('✅ Investigação erros console concluída');
  });
});
