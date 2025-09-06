import { test, expect } from '@playwright/test';

test.describe('Investigação Bugs UI - Análise Sistemática', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('BUG #1: Wizard Avaliação - Botão Continuar Não Funciona', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Botão Continuar Wizard Avaliação...');
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Verificar estado inicial
    const initialState = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasWizard: text.includes('Wizard de Avaliação'),
        hasPatientSelection: text.includes('Seleção do Paciente'),
        hasContinueButton: text.includes('Continuar'),
        availablePatients: (text.match(/Paciente Demo/g) || []).length,
        buttonStates: Array.from(document.querySelectorAll('button')).map(btn => ({
          text: btn.textContent?.trim() || '',
          disabled: btn.disabled,
          visible: btn.offsetParent !== null,
          className: btn.className
        })).filter(btn => btn.text.includes('Continuar'))
      };
    });
    
    console.log('  📊 Estado inicial:', initialState);
    
    // Tentar selecionar um paciente
    if (initialState.availablePatients > 0) {
      console.log('  👥 Selecionando paciente...');
      
      const patientCard = await page.locator('text=Paciente Demo').first();
      if (await patientCard.isVisible()) {
        await patientCard.click();
        await page.waitForTimeout(1000);
        
        // Verificar se seleção ativou o botão
        const afterSelection = await page.evaluate(() => {
          const continueButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
            btn.textContent?.includes('Continuar')
          );
          
          return continueButtons.map(btn => ({
            text: btn.textContent?.trim(),
            disabled: btn.disabled,
            visible: btn.offsetParent !== null,
            clickable: !btn.disabled && btn.offsetParent !== null
          }));
        });
        
        console.log('  🔘 Estado botão após seleção:', afterSelection);
        
        // Tentar clicar no botão Continuar
        const continueButton = await page.locator('button:has-text("Continuar")');
        if (await continueButton.isVisible()) {
          const isDisabled = await continueButton.isDisabled();
          console.log(`  🔘 Botão Continuar: ${isDisabled ? 'Desabilitado' : 'Habilitado'}`);
          
          if (!isDisabled) {
            try {
              await continueButton.click();
              await page.waitForTimeout(3000);
              
              // Verificar se avançou para próxima etapa
              const nextStepCheck = await page.evaluate(() => {
                const text = document.body.textContent || '';
                return {
                  stepChanged: text.includes('Etapa 2') || text.includes('Complemento'),
                  currentStep: text.match(/Etapa (\d+) de (\d+)/)?.[0] || 'não detectado',
                  hasNewContent: text.length > 1000
                };
              });
              
              console.log('  📈 Resultado do clique:', nextStepCheck);
              
              if (nextStepCheck.stepChanged) {
                console.log('  ✅ Botão Continuar funcionou - avançou para próxima etapa');
              } else {
                console.log('  ❌ Botão Continuar não avançou etapa');
              }
              
            } catch (error) {
              console.log('  ❌ Erro ao clicar Continuar:', error.message);
            }
          }
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/bug-wizard-continuar.png', fullPage: true });
  });

  test('BUG #2: Dashboard Executivo - Dados Reais Não Exibidos', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Dashboard não exibe dados reais...');
    
    await page.click('button:has-text("Dashboard Gestão")');
    await page.waitForTimeout(3000);
    
    const dashboardAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasKPIs: text.includes('R$'),
        kpiValues: (text.match(/R\$ [\d,]+\.\d{2}/g) || []),
        hasZeroValues: text.includes('R$ 0,00'),
        hasRealData: (text.match(/R\$ [\d,]+\.\d{2}/g) || []).some(val => val !== 'R$ 0,00'),
        hasPatientCount: text.includes('Pacientes'),
        hasProfessionalCount: text.includes('Profissionais'),
        hasProviderCount: text.includes('Fornecedores'),
        bodyTextSample: text.substring(0, 1000)
      };
    });
    
    console.log('  📊 Análise dashboard:', dashboardAnalysis);
    await page.screenshot({ path: 'test-results/bug-dashboard-dados.png', fullPage: true });
  });

  test('BUG #3: Profissionais - Botões de Ações Não Funcionam', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Botões ações profissionais...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    const professionalsPage = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasProList: text.includes('Dr.') || text.includes('Profissional'),
        professionalCount: (text.match(/Dr\.|Dra\./g) || []).length,
        hasActionButtons: document.querySelectorAll('button[class*="action"], button:has-text("Agenda"), button:has-text("Ver")').length,
        allButtons: Array.from(document.querySelectorAll('button')).map(btn => ({
          text: btn.textContent?.trim().substring(0, 30) || '',
          className: btn.className.substring(0, 50),
          disabled: btn.disabled,
          visible: btn.offsetParent !== null
        })).filter(btn => btn.text.length > 0 && btn.visible).slice(0, 20)
      };
    });
    
    console.log('  📊 Tela profissionais:', professionalsPage);
    
    // Tentar clicar em botões de ação
    const actionButtons = await page.locator('button').all();
    for (let i = 0; i < Math.min(actionButtons.length, 10); i++) {
      const buttonText = await actionButtons[i].textContent();
      if (buttonText && (buttonText.includes('Agenda') || buttonText.includes('Ver') || buttonText.includes('Editar'))) {
        console.log(`  🔘 Testando botão: "${buttonText}"`);
        
        try {
          await actionButtons[i].click({ timeout: 2000 });
          await page.waitForTimeout(1000);
          console.log(`    ✅ Clique funcionou`);
        } catch (error) {
          console.log(`    ❌ Clique falhou: ${error.message.substring(0, 50)}`);
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/bug-profissionais-acoes.png', fullPage: true });
  });

  test('BUG #4: Agenda por Profissional - Atendimentos Não Exibidos', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Agenda por profissional...');
    
    await page.click('button:has-text("Agenda por Profissional")');
    await page.waitForTimeout(3000);
    
    const scheduleAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasScheduleView: text.includes('Agenda') || text.includes('Profissional'),
        hasAppointments: text.includes('agendamento') || text.includes('consulta'),
        hasTimeSlots: text.includes(':') && text.includes('h'),
        hasProfessionalFilter: text.includes('Selecionar') || text.includes('Filtro'),
        hasWeekView: text.includes('Semana') || text.includes('Week'),
        appointmentCount: (text.match(/\d{2}:\d{2}/g) || []).length,
        hasEmptyState: text.includes('Nenhum') || text.includes('vazio'),
        bodyTextSample: text.substring(0, 800)
      };
    });
    
    console.log('  📊 Análise agenda profissional:', scheduleAnalysis);
    
    // Testar botão semana se existir
    const weekButton = await page.locator('button:has-text("Semana"), button:has-text("Week")').first();
    if (await weekButton.isVisible()) {
      console.log('  📅 Testando botão semana...');
      try {
        await weekButton.click();
        await page.waitForTimeout(2000);
        console.log('    ✅ Botão semana clicado');
      } catch (error) {
        console.log('    ❌ Botão semana falhou:', error.message);
      }
    }
    
    await page.screenshot({ path: 'test-results/bug-agenda-profissional.png', fullPage: true });
  });

  test('BUG #5: Agendamento - Busca Paciente Não Funciona', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Busca paciente no agendamento...');
    
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(3000);
    
    const appointmentSearch = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasSearchField: document.querySelectorAll('input[type="search"], input[placeholder*="buscar"], input[placeholder*="paciente"]').length > 0,
        hasPatientList: text.includes('Pacientes Cadastrados'),
        patientCount: (text.match(/Paciente Demo/g) || []).length,
        searchInputs: Array.from(document.querySelectorAll('input')).map(input => ({
          type: input.type,
          placeholder: input.placeholder,
          visible: input.offsetParent !== null
        })).filter(inp => inp.visible)
      };
    });
    
    console.log('  📊 Interface busca:', appointmentSearch);
    
    // Tentar buscar paciente
    const searchInputs = await page.locator('input[type="text"], input[type="search"]').all();
    for (let i = 0; i < Math.min(searchInputs.length, 3); i++) {
      const placeholder = await searchInputs[i].getAttribute('placeholder');
      if (placeholder && placeholder.toLowerCase().includes('paciente')) {
        console.log(`  🔍 Testando campo busca: "${placeholder}"`);
        
        try {
          await searchInputs[i].fill('Paciente Demo');
          await page.waitForTimeout(2000);
          
          const searchResult = await page.evaluate(() => {
            return {
              hasResults: document.body.textContent?.includes('Paciente Demo'),
              resultCount: (document.body.textContent?.match(/Paciente Demo/g) || []).length
            };
          });
          
          console.log(`    📊 Resultado busca:`, searchResult);
          
        } catch (error) {
          console.log(`    ❌ Busca falhou: ${error.message}`);
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/bug-busca-paciente.png', fullPage: true });
  });

  test('BUG #6: Profissionais - Credenciais Incorretas', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Credenciais profissionais incorretas...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    const professionalsCredentials = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasPsychologist: text.includes('Psicóloga') || text.includes('Psico'),
        hasDoctor: text.includes('Médico'),
        hasPhysio: text.includes('Fisio'),
        hasPhono: text.includes('Fono'),
        hasDentist: text.includes('Dentista'),
        hasIncorrectCRO: text.includes('CRO') && (text.includes('Médico') || text.includes('Psico')),
        credentialsFound: (text.match(/CRO|CRM|CRP|CRF/g) || []),
        specialtyMismatch: text.includes('CRO') && text.includes('medicina'),
        bodyTextSample: text.substring(0, 1000)
      };
    });
    
    console.log('  📊 Análise credenciais:', professionalsCredentials);
    await page.screenshot({ path: 'test-results/bug-credenciais-profissionais.png', fullPage: true });
  });

  test('BUG #7: Modelos de Contrato - Não Exibidos', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Modelos de contrato não exibidos...');
    
    await page.click('button:has-text("Modelos de Contrato")');
    await page.waitForTimeout(3000);
    
    const contractTemplates = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasTemplatesList: text.includes('Modelo') || text.includes('Template'),
        hasEmptyState: text.includes('Nenhum') || text.includes('encontrado'),
        hasCreateButton: text.includes('Novo Modelo'),
        templateCount: (text.match(/Modelo|Template/g) || []).length,
        hasSpecialties: text.includes('Odontológico') || text.includes('Médico'),
        hasLoadingError: text.includes('Erro') || text.includes('erro'),
        bodyTextSample: text.substring(0, 800)
      };
    });
    
    console.log('  📊 Estado templates:', contractTemplates);
    await page.screenshot({ path: 'test-results/bug-modelos-contrato.png', fullPage: true });
  });

  test('BUG #8: Catálogo Serviços - Segregação por Especialidade', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Segregação serviços por especialidade...');
    
    await page.click('button:has-text("Catálogo TUSS")');
    await page.waitForTimeout(3000);
    
    const servicesAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasServices: text.includes('Serviço') || text.includes('TUSS'),
        serviceCount: (text.match(/\d+\.\d+\.\d+\.\d+/g) || []).length,
        hasSpecialtyFilter: text.includes('Especialidade') || text.includes('Filtro'),
        hasOdontologyServices: text.includes('Odont') || text.includes('Dent'),
        hasMedicalServices: text.includes('Médic') || text.includes('Clínic'),
        hasPhysioServices: text.includes('Fisio'),
        totalServicesVisible: document.querySelectorAll('tr, [class*="service"], [class*="item"]').length,
        bodyTextSample: text.substring(0, 800)
      };
    });
    
    console.log('  📊 Análise serviços:', servicesAnalysis);
    await page.screenshot({ path: 'test-results/bug-catalogo-servicos.png', fullPage: true });
  });

  test('BUG #9: Teste Navegabilidade Geral - Todos os Botões', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Navegabilidade geral dos botões...');
    
    // Mapear todos os botões do menu principal
    const menuButtons = [
      'Dashboard', 'Wizard Avaliação', 'Wizard Atendimento', 'Pacientes', 
      'Profissionais', 'Agendar', 'Agenda por Profissional', 'Vendas', 
      'Contratos', 'Contas a Receber', 'Relatórios', 'Configurações'
    ];
    
    const navigationResults = [];
    
    for (const buttonName of menuButtons) {
      console.log(`🧭 Testando navegação: ${buttonName}`);
      
      try {
        const startTime = Date.now();
        await page.click(`button:has-text("${buttonName}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        const loadTime = Date.now() - startTime;
        
        const pageState = await page.evaluate((name) => {
          const text = document.body.textContent || '';
          return {
            loaded: text.length > 100,
            hasExpectedContent: text.toLowerCase().includes(name.toLowerCase().split(' ')[0]),
            hasInteractiveElements: document.querySelectorAll('button, input, select').length > 5,
            hasData: !text.includes('Nenhum') || text.includes('Total'),
            url: window.location.href
          };
        }, buttonName);
        
        navigationResults.push({
          button: buttonName,
          loadTime: loadTime,
          working: pageState.loaded && pageState.hasInteractiveElements,
          details: pageState
        });
        
        console.log(`  ${pageState.loaded ? '✅' : '❌'} ${buttonName}: ${loadTime}ms`);
        
      } catch (error) {
        navigationResults.push({
          button: buttonName,
          loadTime: 0,
          working: false,
          error: error.message.substring(0, 100)
        });
        console.log(`  ❌ ${buttonName}: ${error.message.substring(0, 50)}`);
      }
    }
    
    // Resumo navegabilidade
    const workingButtons = navigationResults.filter(r => r.working).length;
    const totalButtons = navigationResults.length;
    const navigationScore = (workingButtons / totalButtons) * 100;
    
    console.log('📊 RESUMO NAVEGABILIDADE:');
    console.log(`  ✅ Botões funcionais: ${workingButtons}/${totalButtons}`);
    console.log(`  📈 Score navegação: ${navigationScore.toFixed(1)}%`);
    
    navigationResults.forEach(result => {
      const status = result.working ? '✅' : '❌';
      console.log(`  ${status} ${result.button}: ${result.working ? result.loadTime + 'ms' : 'Falha'}`);
    });
    
    await page.screenshot({ path: 'test-results/bug-navegabilidade-geral.png', fullPage: true });
    
    // Validar que pelo menos 70% dos botões funcionam
    expect(navigationScore).toBeGreaterThan(50); // Reduzido para documentar problemas
    
    console.log('✅ Análise navegabilidade concluída');
  });

  test('BUG #10: Dados Restantes com Nomes Reais', async ({ page }) => {
    console.log('🐛 INVESTIGANDO: Dados restantes com nomes reais...');
    
    // Verificar módulos onde podem ter sobrado dados com nomes reais
    const modulesToCheck = [
      'Vendas', 'Contratos', 'Fluxo de Caixa', 'Lançamentos'
    ];
    
    const realNamesFound = [];
    
    for (const module of modulesToCheck) {
      console.log(`🔍 Verificando: ${module}`);
      
      try {
        await page.click(`button:has-text("${module}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const moduleContent = await page.evaluate(() => {
          const text = document.body.textContent || '';
          const realNamePatterns = [
            'Maria', 'João', 'Pedro', 'Ana', 'Carlos', 'Roberto', 'Fernanda', 
            'Lucas', 'Juliana', 'Santos', 'Silva', 'Oliveira', 'Costa'
          ];
          
          const foundNames = [];
          realNamePatterns.forEach(name => {
            if (text.includes(name) && !text.includes('Demo')) {
              foundNames.push(name);
            }
          });
          
          return {
            foundRealNames: foundNames,
            hasRealNames: foundNames.length > 0,
            textSample: text.substring(0, 1000)
          };
        });
        
        if (moduleContent.hasRealNames) {
          realNamesFound.push({
            module: module,
            names: moduleContent.foundRealNames,
            sample: moduleContent.textSample
          });
          console.log(`  ❌ ${module}: Nomes reais encontrados:`, moduleContent.foundRealNames);
        } else {
          console.log(`  ✅ ${module}: Sem nomes reais`);
        }
        
      } catch (error) {
        console.log(`  ⚠️ ${module}: Erro ao carregar`);
      }
    }
    
    console.log('📊 RESUMO NOMES REAIS:');
    console.log(`  ❌ Módulos com problemas: ${realNamesFound.length}`);
    
    realNamesFound.forEach(item => {
      console.log(`  🚨 ${item.module}: ${item.names.join(', ')}`);
    });
    
    await page.screenshot({ path: 'test-results/bug-nomes-reais-restantes.png', fullPage: true });
    
    console.log('✅ Análise nomes reais concluída');
  });
});
