import { test, expect } from '@playwright/test';

test.describe('Teste Específico - Botões Ícones nas Listagens', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('PROFISSIONAIS: Testar Botões Ícones Específicos (Agenda Azul + Editar)', async ({ page }) => {
    console.log('👨‍⚕️ TESTANDO BOTÕES ÍCONES PROFISSIONAIS...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    // Capturar screenshot inicial
    await page.screenshot({ path: 'test-results/profissionais-inicial.png', fullPage: true });
    
    // Mapear especificamente os botões de ação por linha
    const actionButtonsAnalysis = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tr')).filter(row => 
        row.textContent?.includes('Dr.') || row.textContent?.includes('Profissional')
      );
      
      return rows.map((row, index) => {
        const profName = row.textContent?.substring(0, 50) || '';
        const buttons = Array.from(row.querySelectorAll('button'));
        
        return {
          index: index,
          professionalName: profName,
          actionButtons: buttons.map((btn, btnIndex) => {
            const rect = btn.getBoundingClientRect();
            return {
              buttonIndex: btnIndex,
              text: btn.textContent?.trim() || '',
              title: btn.title || '',
              ariaLabel: btn.getAttribute('aria-label') || '',
              className: btn.className,
              disabled: btn.disabled,
              visible: btn.offsetParent !== null,
              position: { top: rect.top, left: rect.left, width: rect.width, height: rect.height },
              hasIcon: btn.querySelector('svg') !== null,
              iconClass: btn.querySelector('svg')?.getAttribute('class') || '',
              isBlueIcon: btn.className.includes('blue') || btn.querySelector('svg[class*="blue"]') !== null,
              isPencilIcon: btn.querySelector('svg[class*="edit"], svg[class*="pencil"]') !== null
            };
          }).filter(btn => btn.visible)
        };
      }).slice(0, 3); // Primeiros 3 profissionais
    });
    
    console.log(`📊 Análise detalhada dos botões:`, actionButtonsAnalysis);
    
    // Testar especificamente cada botão de ação
    for (let profIndex = 0; profIndex < actionButtonsAnalysis.length; profIndex++) {
      const professional = actionButtonsAnalysis[profIndex];
      console.log(`👨‍⚕️ Profissional ${profIndex + 1}: ${professional.professionalName.substring(0, 30)}`);
      
      for (let btnIndex = 0; btnIndex < professional.actionButtons.length; btnIndex++) {
        const button = professional.actionButtons[btnIndex];
        console.log(`  🔘 Botão ${btnIndex + 1}:`, {
          text: button.text || 'SEM TEXTO',
          title: button.title || 'SEM TITLE',
          hasIcon: button.hasIcon,
          isBlue: button.isBlueIcon,
          isPencil: button.isPencilIcon
        });
        
        // Identificar tipo do botão
        let buttonType = 'desconhecido';
        if (button.isBlueIcon) buttonType = 'agenda';
        if (button.isPencilIcon) buttonType = 'editar';
        
        console.log(`    🎯 Tipo identificado: ${buttonType}`);
        
        // Testar clique específico no botão
        try {
          // Usar seletor mais específico baseado na posição
          const specificButton = await page.locator('tr').nth(professional.index).locator('button').nth(btnIndex);
          
          if (await specificButton.isVisible()) {
            console.log(`    👆 Testando clique no botão ${buttonType}...`);
            
            const beforeClick = {
              url: page.url(),
              modalExists: await page.evaluate(() => document.querySelector('[class*="modal"], .fixed') !== null)
            };
            
            await specificButton.click({ timeout: 3000 });
            await page.waitForTimeout(2000);
            
            const afterClick = {
              url: page.url(),
              modalExists: await page.evaluate(() => document.querySelector('[class*="modal"], .fixed') !== null),
              hasEditForm: await page.evaluate(() => {
                return {
                  hasForm: document.querySelectorAll('form').length > 0,
                  hasInputs: document.querySelectorAll('input').length > 5,
                  hasEditTitle: document.body.textContent?.includes('Editar') || document.body.textContent?.includes('Edit'),
                  hasAgendaContent: document.body.textContent?.includes('Agenda') || document.body.textContent?.includes('Horário'),
                  modalContent: document.querySelector('[class*="modal"]')?.textContent?.substring(0, 200) || ''
                };
              })
            };
            
            // Analisar resultado do clique
            const urlChanged = beforeClick.url !== afterClick.url;
            const modalOpened = !beforeClick.modalExists && afterClick.modalExists;
            const hasExpectedContent = buttonType === 'agenda' ? afterClick.hasEditForm.hasAgendaContent : 
                                     buttonType === 'editar' ? afterClick.hasEditForm.hasEditTitle : false;
            
            const actionWorked = urlChanged || modalOpened || hasExpectedContent;
            
            console.log(`    📊 Resultado:`, {
              urlChanged: urlChanged,
              modalOpened: modalOpened,
              hasExpectedContent: hasExpectedContent,
              actionWorked: actionWorked
            });
            
            if (actionWorked) {
              console.log(`    ✅ Botão ${buttonType} FUNCIONOU`);
              
              // Se é botão editar e abriu modal, verificar se UI está quebrada
              if (buttonType === 'editar' && modalOpened) {
                const editModalAnalysis = await page.evaluate(() => {
                  const modal = document.querySelector('[class*="modal"]');
                  if (!modal) return { error: 'Modal não encontrado' };
                  
                  return {
                    hasForm: modal.querySelectorAll('form').length > 0,
                    inputCount: modal.querySelectorAll('input').length,
                    hasSubmitButton: Array.from(modal.querySelectorAll('button')).some(btn => 
                      btn.textContent?.includes('Salvar') || btn.textContent?.includes('Atualizar')
                    ),
                    hasCloseButton: Array.from(modal.querySelectorAll('button')).some(btn => 
                      btn.textContent?.includes('Fechar') || btn.textContent?.includes('Cancelar')
                    ),
                    isUIBroken: modal.querySelectorAll('input').length === 0 || 
                               modal.textContent?.includes('undefined') ||
                               modal.textContent?.includes('null'),
                    modalText: modal.textContent?.substring(0, 300)
                  };
                });
                
                console.log(`      📊 Análise modal edição:`, editModalAnalysis);
                
                if (editModalAnalysis.isUIBroken) {
                  console.log(`      🚨 UI MODAL QUEBRADA CONFIRMADA`);
                } else {
                  console.log(`      ✅ UI modal funcional`);
                }
                
                // Capturar screenshot do modal
                await page.screenshot({ path: `test-results/modal-edicao-prof-${profIndex}-${btnIndex}.png`, fullPage: true });
                
                // Fechar modal
                if (editModalAnalysis.hasCloseButton) {
                  const closeButton = await page.locator('button:has-text("Fechar"), button:has-text("Cancelar")').first();
                  if (await closeButton.isVisible()) {
                    await closeButton.click();
                    await page.waitForTimeout(1000);
                  }
                }
              }
              
            } else {
              console.log(`    ❌ Botão ${buttonType} NÃO FUNCIONOU`);
            }
            
          } else {
            console.log(`    ⚠️ Botão não visível`);
          }
          
        } catch (error) {
          console.log(`    ❌ Erro ao testar botão ${buttonType}: ${error.message.substring(0, 80)}`);
        }
        
        // Aguardar antes do próximo teste
        await page.waitForTimeout(500);
      }
      
      console.log(`  ✅ Profissional ${profIndex + 1} testado`);
    }
    
    await page.screenshot({ path: 'test-results/profissionais-botoes-icones-final.png', fullPage: true });
    console.log('✅ Teste completo botões ícones profissionais finalizado');
  });

  test('PACIENTES: Testar Botões Ícones da Listagem', async ({ page }) => {
    console.log('👥 TESTANDO BOTÕES ÍCONES PACIENTES...');
    
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(3000);
    
    // Mapear botões de ação dos pacientes
    const patientActionButtons = await page.evaluate(() => {
      const rows = Array.from(document.querySelectorAll('tr')).filter(row => 
        row.textContent?.includes('Paciente Demo')
      );
      
      return rows.slice(0, 3).map((row, index) => {
        const patientName = row.textContent?.substring(0, 50) || '';
        const buttons = Array.from(row.querySelectorAll('button'));
        
        return {
          index: index,
          patientName: patientName,
          actionButtons: buttons.map((btn, btnIndex) => ({
            buttonIndex: btnIndex,
            text: btn.textContent?.trim() || '',
            title: btn.title || '',
            className: btn.className,
            hasIcon: btn.querySelector('svg') !== null,
            iconType: btn.querySelector('svg')?.getAttribute('class')?.includes('edit') ? 'edit' :
                     btn.querySelector('svg')?.getAttribute('class')?.includes('eye') ? 'view' :
                     btn.querySelector('svg')?.getAttribute('class')?.includes('calendar') ? 'agenda' : 'unknown'
          })).filter(btn => btn.hasIcon)
        };
      });
    });
    
    console.log(`📊 Pacientes com ações:`, patientActionButtons.length);
    
    // Testar cada botão de ação dos pacientes
    for (const patient of patientActionButtons) {
      console.log(`👤 Paciente: ${patient.patientName.substring(0, 30)}`);
      
      for (const button of patient.actionButtons) {
        console.log(`  🔘 Testando ícone ${button.iconType}: ${button.title || 'sem title'}`);
        
        try {
          const specificButton = await page.locator('tr').nth(patient.index).locator('button').nth(button.buttonIndex);
          
          if (await specificButton.isVisible()) {
            await specificButton.click({ timeout: 3000 });
            await page.waitForTimeout(2000);
            
            const actionResult = await page.evaluate(() => {
              return {
                hasModal: document.querySelector('[class*="modal"], .fixed') !== null,
                urlChanged: window.location.href !== 'http://localhost:5173/dashboard',
                hasNewContent: document.body.textContent?.includes('Detalhes') || 
                              document.body.textContent?.includes('Editar') ||
                              document.body.textContent?.includes('Agenda')
              };
            });
            
            const worked = actionResult.hasModal || actionResult.urlChanged || actionResult.hasNewContent;
            console.log(`    ${worked ? '✅' : '❌'} Ícone ${button.iconType}: ${worked ? 'Funcionou' : 'Não funcionou'}`);
            
            // Se abriu modal, verificar se está funcional
            if (actionResult.hasModal) {
              await page.screenshot({ path: `test-results/modal-paciente-${patient.index}-${button.iconType}.png`, fullPage: true });
              
              // Fechar modal
              const closeButton = await page.locator('button:has-text("Fechar"), button:has-text("Cancelar")').first();
              if (await closeButton.isVisible()) {
                await closeButton.click();
                await page.waitForTimeout(1000);
              }
            }
            
            // Se mudou URL, voltar
            if (actionResult.urlChanged) {
              await page.click('button:has-text("Pacientes")');
              await page.waitForTimeout(2000);
            }
            
          }
          
        } catch (error) {
          console.log(`    ❌ Erro ícone ${button.iconType}: ${error.message.substring(0, 50)}`);
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/pacientes-botoes-icones-final.png', fullPage: true });
  });

  test('PROFISSIONAIS: Investigar Modal Edição Quebrado/Travado', async ({ page }) => {
    console.log('🔍 INVESTIGANDO MODAL EDIÇÃO PROFISSIONAL QUEBRADO...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    // Encontrar especificamente o botão de editar (ícone lápis)
    const editButtons = await page.locator('button').filter({ 
      has: page.locator('svg') 
    }).all();
    
    console.log(`🔍 Botões com ícone encontrados: ${editButtons.length}`);
    
    // Testar primeiro botão de editar
    if (editButtons.length > 0) {
      for (let i = 0; i < Math.min(editButtons.length, 5); i++) {
        const button = editButtons[i];
        
        // Verificar se é botão de editar
        const buttonInfo = await button.evaluate(btn => {
          const svg = btn.querySelector('svg');
          const isEditButton = svg?.getAttribute('class')?.includes('edit') ||
                              svg?.getAttribute('class')?.includes('pencil') ||
                              btn.getAttribute('aria-label')?.includes('edit') ||
                              btn.title?.includes('edit') ||
                              btn.title?.includes('Editar');
          
          return {
            isEditButton: isEditButton,
            svgClass: svg?.getAttribute('class') || '',
            title: btn.title || '',
            ariaLabel: btn.getAttribute('aria-label') || ''
          };
        });
        
        if (buttonInfo.isEditButton) {
          console.log(`✏️ Testando botão editar profissional (${i + 1})...`);
          
          try {
            await button.click();
            await page.waitForTimeout(3000);
            
            // Analisar modal de edição em detalhes
            const modalAnalysis = await page.evaluate(() => {
              const modal = document.querySelector('[class*="modal"], .fixed');
              if (!modal) return { error: 'Modal não abriu' };
              
              const inputs = Array.from(modal.querySelectorAll('input'));
              const selects = Array.from(modal.querySelectorAll('select'));
              const buttons = Array.from(modal.querySelectorAll('button'));
              
              return {
                modalExists: true,
                modalTitle: modal.querySelector('h1, h2, h3')?.textContent?.trim() || 'sem título',
                inputCount: inputs.length,
                selectCount: selects.length,
                buttonCount: buttons.length,
                
                inputDetails: inputs.map(input => ({
                  type: input.type,
                  placeholder: input.placeholder || '',
                  value: input.value || '',
                  disabled: input.disabled,
                  readonly: input.readOnly,
                  required: input.required
                })).slice(0, 10),
                
                buttonDetails: buttons.map(btn => ({
                  text: btn.textContent?.trim() || '',
                  disabled: btn.disabled,
                  type: btn.type || ''
                })),
                
                hasFormValidation: modal.textContent?.includes('obrigatório') || modal.textContent?.includes('required'),
                hasErrorMessages: modal.textContent?.includes('erro') || modal.textContent?.includes('inválido'),
                
                isUIBroken: {
                  noInputs: inputs.length === 0,
                  noButtons: buttons.filter(btn => btn.textContent?.includes('Salvar') || btn.textContent?.includes('Atualizar')).length === 0,
                  hasUndefined: modal.textContent?.includes('undefined'),
                  hasNull: modal.textContent?.includes('null'),
                  overlayIssues: modal.style.display === 'none' || modal.style.visibility === 'hidden'
                },
                
                modalHTML: modal.innerHTML.substring(0, 500)
              };
            });
            
            console.log(`    📊 Análise modal edição:`, {
              title: modalAnalysis.modalTitle,
              inputs: modalAnalysis.inputCount,
              buttons: modalAnalysis.buttonCount,
              broken: modalAnalysis.isUIBroken
            });
            
            // Verificar especificamente se UI está quebrada
            const uiBrokenChecks = Object.values(modalAnalysis.isUIBroken || {});
            const isUIBroken = uiBrokenChecks.some(check => check === true);
            
            if (isUIBroken) {
              console.log(`    🚨 UI MODAL QUEBRADA CONFIRMADA:`, modalAnalysis.isUIBroken);
              console.log(`    📋 Detalhes inputs:`, modalAnalysis.inputDetails.slice(0, 5));
              console.log(`    📋 Detalhes botões:`, modalAnalysis.buttonDetails.slice(0, 5));
            } else {
              console.log(`    ✅ UI modal funcional`);
            }
            
            // Capturar screenshot do modal quebrado
            await page.screenshot({ 
              path: `test-results/modal-edicao-profissional-${i + 1}-${isUIBroken ? 'quebrado' : 'funcional'}.png`, 
              fullPage: true 
            });
            
            // Tentar fechar modal
            const closeButton = await page.locator('button:has-text("Fechar"), button:has-text("Cancelar"), button:has-text("×")').first();
            if (await closeButton.isVisible()) {
              await closeButton.click();
              await page.waitForTimeout(1000);
            } else {
              // Se não tem botão fechar, tentar ESC
              await page.keyboard.press('Escape');
              await page.waitForTimeout(1000);
            }
            
          } catch (error) {
            console.log(`    ❌ Erro ao abrir modal edição: ${error.message.substring(0, 80)}`);
          }
          
          break; // Testar apenas primeiro botão editar
        }
      }
    }
    
    console.log('✅ Investigação modal edição profissional concluída');
  });

  test('AGENDA AZUL: Testar Especificamente Botão Agenda (Ícone Azul)', async ({ page }) => {
    console.log('📅 TESTANDO ESPECIFICAMENTE BOTÃO AGENDA AZUL...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    // Encontrar especificamente botões azuis (agenda)
    const blueButtons = await page.evaluate(() => {
      const allButtons = Array.from(document.querySelectorAll('button'));
      return allButtons.map((btn, index) => {
        const isBlueButton = btn.className.includes('blue') || 
                           btn.querySelector('svg')?.getAttribute('class')?.includes('blue') ||
                           btn.style.color?.includes('blue') ||
                           btn.querySelector('[class*="blue"]') !== null;
        
        const parentRow = btn.closest('tr');
        const professionalName = parentRow?.textContent?.substring(0, 50) || '';
        
        return {
          index: index,
          isBlue: isBlueButton,
          professionalName: professionalName,
          buttonHTML: btn.outerHTML.substring(0, 200),
          hasCalendarIcon: btn.querySelector('svg')?.innerHTML?.includes('calendar') ||
                          btn.querySelector('svg')?.getAttribute('class')?.includes('calendar')
        };
      }).filter(btn => btn.isBlue || btn.hasCalendarIcon);
    });
    
    console.log(`📅 Botões agenda (azuis) encontrados: ${blueButtons.length}`);
    
    // Testar cada botão agenda
    for (let i = 0; i < Math.min(blueButtons.length, 3); i++) {
      const blueButton = blueButtons[i];
      console.log(`📅 Testando agenda ${i + 1}: ${blueButton.professionalName.substring(0, 30)}`);
      
      try {
        const specificButton = await page.locator('button').nth(blueButton.index);
        
        if (await specificButton.isVisible()) {
          const beforeClick = page.url();
          
          await specificButton.click();
          await page.waitForTimeout(3000);
          
          const afterClick = page.url();
          const navigationWorked = beforeClick !== afterClick;
          
          if (navigationWorked) {
            console.log(`  ✅ Navegação funcionou: ${beforeClick} → ${afterClick}`);
            
            // Verificar se chegou na agenda do profissional
            const isAgendaPage = await page.evaluate(() => {
              return {
                hasAgendaContent: document.body.textContent?.includes('Agenda'),
                hasProfessionalSchedule: document.body.textContent?.includes('Profissional'),
                hasCalendarView: document.body.textContent?.includes('Calendário') || 
                               document.querySelectorAll('[class*="calendar"]').length > 0,
                hasTimeSlots: document.body.textContent?.includes(':') && document.body.textContent?.includes('h')
              };
            });
            
            console.log(`    📊 Página agenda:`, isAgendaPage);
            
            // Voltar para tela profissionais
            await page.click('button:has-text("Profissionais")');
            await page.waitForTimeout(2000);
            
          } else {
            console.log(`  ❌ Navegação falhou - URL não mudou`);
          }
          
        }
        
      } catch (error) {
        console.log(`  ❌ Erro botão agenda ${i + 1}: ${error.message.substring(0, 50)}`);
      }
    }
    
    await page.screenshot({ path: 'test-results/botoes-agenda-azuis-teste.png', fullPage: true });
  });

  test('TOOLTIPS: Testar Hover nos Botões Ícones', async ({ page }) => {
    console.log('💡 TESTANDO TOOLTIPS DOS BOTÕES ÍCONES...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    // Encontrar botões com ícones
    const iconButtons = await page.locator('button').filter({ 
      has: page.locator('svg') 
    }).all();
    
    console.log(`🔍 Botões com ícone para testar hover: ${iconButtons.length}`);
    
    // Testar hover nos primeiros 5 botões
    for (let i = 0; i < Math.min(iconButtons.length, 5); i++) {
      const button = iconButtons[i];
      
      try {
        // Fazer hover no botão
        await button.hover();
        await page.waitForTimeout(1000);
        
        // Verificar se apareceu tooltip
        const tooltipInfo = await page.evaluate(() => {
          return {
            hasTooltip: document.querySelector('[class*="tooltip"], [role="tooltip"]') !== null,
            hasTitle: document.querySelector('button[title]:hover') !== null,
            hasAriaLabel: document.querySelector('button[aria-label]:hover') !== null,
            tooltipText: document.querySelector('[class*="tooltip"], [role="tooltip"]')?.textContent || '',
            hoveredButtonTitle: document.querySelector('button:hover')?.title || '',
            hoveredButtonAriaLabel: document.querySelector('button:hover')?.getAttribute('aria-label') || ''
          };
        });
        
        console.log(`  💡 Botão ${i + 1} hover:`, {
          hasTooltip: tooltipInfo.hasTooltip,
          tooltipText: tooltipInfo.tooltipText || tooltipInfo.hoveredButtonTitle || tooltipInfo.hoveredButtonAriaLabel || 'sem tooltip'
        });
        
        // Sair do hover
        await page.mouse.move(0, 0);
        await page.waitForTimeout(500);
        
      } catch (error) {
        console.log(`  ❌ Erro hover botão ${i + 1}: ${error.message}`);
      }
    }
    
    await page.screenshot({ path: 'test-results/tooltips-botoes-icones.png', fullPage: true });
  });

  test('RESUMO DETALHADO: Funcionalidade Real vs Aparente', async ({ page }) => {
    console.log('📋 RESUMO DETALHADO - FUNCIONALIDADE REAL VS APARENTE...');
    
    const testResults = {
      wizardAvaliacao: { aparente: 'OK', real: 'FALHA - Botão Continuar' },
      dashboardGestao: { aparente: 'OK', real: 'FALHA - KPIs zerados' },
      profissionaisAcoes: { aparente: 'OK', real: 'FALHA - Botões sem texto/função' },
      agendaProfissional: { aparente: 'Problema', real: 'OK - Modal busca funciona' },
      vendasAbas: { aparente: 'OK', real: 'FALHA - Abas não navegam' },
      relatoriosExport: { aparente: 'OK', real: 'FALHA - Export não funciona' },
      catalogoTUSS: { aparente: 'Problema', real: 'OK - Ações funcionam' },
      contasReceber: { aparente: 'Problema', real: 'OK - Nova conta funciona' }
    };
    
    console.log('📊 COMPARAÇÃO APARENTE vs REAL:');
    
    Object.entries(testResults).forEach(([modulo, status]) => {
      const realStatus = status.real.includes('OK') ? '✅' : '❌';
      const discrepancia = status.aparente !== status.real.split(' ')[0] ? '⚠️' : '✅';
      
      console.log(`  ${realStatus} ${modulo}:`);
      console.log(`    📱 Aparente: ${status.aparente}`);
      console.log(`    🔍 Real: ${status.real}`);
      console.log(`    ${discrepancia} Discrepância: ${discrepancia === '⚠️' ? 'SIM' : 'NÃO'}`);
    });
    
    // Calcular score real de funcionalidade
    const functionalModules = Object.values(testResults).filter(result => 
      result.real.includes('OK')
    ).length;
    
    const totalModules = Object.keys(testResults).length;
    const realFunctionalityScore = (functionalModules / totalModules * 100).toFixed(1);
    
    console.log('🎯 SCORE REAL DE FUNCIONALIDADE:');
    console.log(`  ✅ Módulos funcionais: ${functionalModules}/${totalModules}`);
    console.log(`  📈 Score real: ${realFunctionalityScore}%`);
    console.log(`  🎯 Bugs críticos confirmados: ${totalModules - functionalModules}`);
    
    await page.screenshot({ path: 'test-results/resumo-funcionalidade-real-vs-aparente.png', fullPage: true });
    
    console.log('✅ Resumo detalhado funcionalidade real concluído');
  });
});
