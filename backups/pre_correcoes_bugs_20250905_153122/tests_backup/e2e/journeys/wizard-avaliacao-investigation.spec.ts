import { test, expect } from '@playwright/test';

test.describe('Wizard Avaliação - Investigação Específica', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('Investigação Completa: Wizard Avaliação Carregamento', async ({ page }) => {
    console.log('🔍 INVESTIGANDO WIZARD AVALIAÇÃO...');
    
    // Monitorar erros de console
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Monitorar requests de rede
    const networkRequests = [];
    page.on('request', request => {
      networkRequests.push({
        url: request.url(),
        method: request.method(),
        resourceType: request.resourceType()
      });
    });
    
    // Monitorar responses com erro
    const networkErrors = [];
    page.on('response', response => {
      if (response.status() >= 400) {
        networkErrors.push({
          url: response.url(),
          status: response.status(),
          statusText: response.statusText()
        });
      }
    });
    
    console.log('📊 Estado antes de clicar no Wizard Avaliação:');
    const beforeClick = await page.evaluate(() => {
      return {
        url: window.location.href,
        activeTab: document.querySelector('[active]')?.textContent || 'nenhum',
        visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
        hasWizardButton: document.body.textContent?.includes('Wizard Avaliação')
      };
    });
    console.log('  📋 Estado inicial:', beforeClick);
    
    // Clicar no Wizard Avaliação
    console.log('👆 Clicando em Wizard Avaliação...');
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(5000); // Aguardar mais tempo
    
    console.log('📊 Estado após clicar no Wizard Avaliação:');
    const afterClick = await page.evaluate(() => {
      return {
        url: window.location.href,
        title: document.title,
        bodyTextLength: document.body.textContent?.length || 0,
        bodyTextPreview: document.body.textContent?.substring(0, 1000) || '',
        hasWizardElements: {
          hasWizardTitle: document.body.textContent?.includes('Wizard') && document.body.textContent?.includes('Avaliação'),
          hasStepsText: document.body.textContent?.includes('Etapa'),
          hasPatientText: document.body.textContent?.includes('Paciente'),
          hasAnamneseText: document.body.textContent?.includes('Anamnese'),
          hasOdontogramText: document.body.textContent?.includes('Odontograma'),
          hasTreatmentText: document.body.textContent?.includes('Tratamento'),
          hasQuoteText: document.body.textContent?.includes('Orçamento')
        },
        visibleElements: {
          buttons: document.querySelectorAll('button:not([style*="display: none"])').length,
          inputs: document.querySelectorAll('input:not([type="hidden"]):not([style*="display: none"])').length,
          selects: document.querySelectorAll('select').length,
          forms: document.querySelectorAll('form').length,
          modals: document.querySelectorAll('[class*="modal"], [class*="dialog"]').length
        },
        hasProgressIndicator: {
          progressBars: document.querySelectorAll('[class*="progress"]').length,
          stepIndicators: document.querySelectorAll('[class*="step"]').length,
          breadcrumbs: document.querySelectorAll('[class*="breadcrumb"]').length
        }
      };
    });
    
    console.log('  📋 Estado após clique:', afterClick);
    
    // Capturar screenshot detalhado
    await page.screenshot({ 
      path: 'test-results/wizard-avaliacao-investigation.png', 
      fullPage: true 
    });
    
    // Verificar erros
    console.log(`🚨 Erros de console: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      consoleErrors.slice(0, 5).forEach((error, index) => {
        console.log(`  ${index + 1}. ${error.substring(0, 100)}`);
      });
    }
    
    console.log(`🌐 Network requests: ${networkRequests.length}`);
    console.log(`❌ Network errors: ${networkErrors.length}`);
    
    // Tentar encontrar o componente WizardAvaliacao especificamente
    const wizardAvaliacaoComponent = await page.evaluate(() => {
      // Procurar por elementos específicos do wizard
      const wizardSelectors = [
        '[data-testid*="wizard"]',
        '[class*="wizard"]',
        '[id*="wizard"]',
        'div:has-text("Wizard de Avaliação")',
        'h1:has-text("Wizard")',
        'h2:has-text("Avaliação")'
      ];
      
      const foundElements = [];
      wizardSelectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            foundElements.push({
              selector: selector,
              count: elements.length,
              visible: Array.from(elements).some(el => el.offsetParent !== null)
            });
          }
        } catch (e) {
          // Ignorar seletores inválidos
        }
      });
      
      return {
        foundWizardElements: foundElements,
        hasReactComponents: window.React !== undefined,
        hasRouter: window.location.pathname !== undefined,
        currentRoute: window.location.pathname,
        reactDevtools: !!window.__REACT_DEVTOOLS_GLOBAL_HOOK__
      };
    });
    
    console.log('🔍 Componente Wizard Avaliação:', wizardAvaliacaoComponent);
    
    // Verificar se há componentes React carregando
    const reactState = await page.evaluate(() => {
      // Verificar se há loading states
      const loadingElements = [
        '[class*="loading"]',
        '[class*="spinner"]', 
        'text=Carregando',
        '[class*="animate-spin"]'
      ];
      
      const loadingFound = [];
      loadingElements.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            loadingFound.push(selector);
          }
        } catch (e) {
          // Ignorar
        }
      });
      
      return {
        hasLoadingStates: loadingFound,
        hasEmptyContent: document.body.textContent?.trim().length < 100,
        hasMinimalContent: document.body.textContent?.trim() === 'R$ 0,00' || 
                          document.body.textContent?.trim().length < 50
      };
    });
    
    console.log('⚛️ Estado React:', reactState);
    
    // Tentar aguardar mais tempo para carregamento
    console.log('⏳ Aguardando carregamento adicional...');
    await page.waitForTimeout(5000);
    
    const finalState = await page.evaluate(() => {
      return {
        url: window.location.href,
        bodyText: document.body.textContent?.substring(0, 200) || '',
        hasWizardContent: document.body.textContent?.includes('Wizard') || 
                         document.body.textContent?.includes('Avaliação') ||
                         document.body.textContent?.includes('Etapa'),
        componentLoaded: document.body.textContent?.length > 100
      };
    });
    
    console.log('🎯 Estado final:', finalState);
    
    // Capturar screenshot final
    await page.screenshot({ 
      path: 'test-results/wizard-avaliacao-final-state.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação do Wizard Avaliação concluída');
  });

  test('Análise de UI/UX: Padrões Visuais do Sistema', async ({ page }) => {
    console.log('🎨 ANALISANDO PADRÕES DE UI/UX DO SISTEMA...');
    
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    // Analisar padrões de design
    const designPatterns = await page.evaluate(() => {
      return {
        colorScheme: {
          hasBlueTheme: document.body.innerHTML.includes('blue-'),
          hasGrayTheme: document.body.innerHTML.includes('gray-'),
          hasSlateTheme: document.body.innerHTML.includes('slate-'),
          primaryColors: Array.from(new Set(
            (document.body.innerHTML.match(/(?:bg-|text-|border-)(\w+-\d+)/g) || [])
              .map(match => match.split('-')[1] + '-' + match.split('-')[2])
          )).slice(0, 10)
        },
        iconSystem: {
          hasLucideIcons: document.body.innerHTML.includes('lucide'),
          hasSVGIcons: document.querySelectorAll('svg').length,
          iconClasses: Array.from(new Set(
            Array.from(document.querySelectorAll('svg')).map(svg => 
              svg.className.baseVal || svg.getAttribute('class') || ''
            ).filter(cls => cls.length > 0)
          )).slice(0, 10)
        },
        layoutPatterns: {
          hasFlexLayout: document.body.innerHTML.includes('flex'),
          hasGridLayout: document.body.innerHTML.includes('grid'),
          hasResponsive: document.body.innerHTML.includes('md:') || document.body.innerHTML.includes('lg:'),
          hasShadows: document.body.innerHTML.includes('shadow'),
          hasRoundedCorners: document.body.innerHTML.includes('rounded')
        },
        buttonPatterns: {
          primaryButtons: document.querySelectorAll('button[class*="bg-blue"]').length,
          secondaryButtons: document.querySelectorAll('button[class*="bg-gray"]').length,
          dangerButtons: document.querySelectorAll('button[class*="bg-red"]').length,
          outlineButtons: document.querySelectorAll('button[class*="border"]').length,
          commonClasses: Array.from(new Set(
            Array.from(document.querySelectorAll('button')).map(btn => 
              btn.className.split(' ').filter(cls => 
                cls.includes('bg-') || cls.includes('text-') || cls.includes('border-')
              ).join(' ')
            ).filter(cls => cls.length > 0)
          )).slice(0, 15)
        }
      };
    });
    
    console.log('🎨 Padrões de design identificados:');
    console.log('  🎨 Cores primárias:', designPatterns.colorScheme.primaryColors);
    console.log('  🔲 Ícones SVG:', designPatterns.iconSystem.hasSVGIcons);
    console.log('  📱 Responsivo:', designPatterns.layoutPatterns.hasResponsive);
    console.log('  🔘 Botões primários:', designPatterns.buttonPatterns.primaryButtons);
    
    await page.screenshot({ 
      path: 'test-results/ui-patterns-analysis.png', 
      fullPage: true 
    });
  });

  test('Teste Específico: Wizard Avaliação Passo a Passo', async ({ page }) => {
    console.log('🔬 TESTE ESPECÍFICO WIZARD AVALIAÇÃO...');
    
    // Estado inicial limpo
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    console.log('📊 Estado inicial do dashboard:');
    const initialDashboard = await page.evaluate(() => {
      return {
        url: window.location.href,
        activeModule: document.querySelector('[class*="active"]')?.textContent?.trim() || 'dashboard',
        sidebarVisible: document.querySelector('nav') !== null || document.querySelector('.sidebar') !== null,
        mainContentVisible: document.querySelector('main') !== null,
        hasWizardButton: document.body.textContent?.includes('Wizard Avaliação')
      };
    });
    console.log('  📋', initialDashboard);
    
    // Localizar botão Wizard Avaliação com diferentes estratégias
    console.log('🎯 Localizando botão Wizard Avaliação...');
    
    const wizardButtonAnalysis = await page.evaluate(() => {
      const possibleSelectors = [
        'button:has-text("Wizard Avaliação")',
        'button[data-testid*="wizard-avaliacao"]',
        'button[class*="wizard"]',
        'a[href*="wizard-avaliacao"]'
      ];
      
      const buttonInfo = [];
      possibleSelectors.forEach(selector => {
        try {
          const elements = document.querySelectorAll(selector);
          if (elements.length > 0) {
            Array.from(elements).forEach((el, index) => {
              buttonInfo.push({
                selector: selector,
                index: index,
                text: el.textContent?.trim() || '',
                className: el.className || '',
                visible: el.offsetParent !== null,
                disabled: el.disabled || false,
                tagName: el.tagName
              });
            });
          }
        } catch (e) {
          // Ignorar seletores inválidos
        }
      });
      
      // Busca mais ampla por texto
      const allButtons = Array.from(document.querySelectorAll('button'));
      const wizardButtons = allButtons.filter(btn => 
        btn.textContent?.includes('Wizard') || 
        btn.textContent?.includes('Avaliação')
      );
      
      return {
        foundButtons: buttonInfo,
        allWizardButtons: wizardButtons.map(btn => ({
          text: btn.textContent?.trim(),
          className: btn.className,
          visible: btn.offsetParent !== null,
          disabled: btn.disabled
        }))
      };
    });
    
    console.log('🔘 Análise de botões:', wizardButtonAnalysis);
    
    // Tentar clicar no botão encontrado
    if (wizardButtonAnalysis.allWizardButtons.length > 0) {
      console.log('✅ Botão Wizard Avaliação encontrado, tentando clicar...');
      
      try {
        await page.click('button:has-text("Wizard Avaliação")');
        console.log('👆 Clique executado com sucesso');
        
        // Aguardar carregamento
        await page.waitForTimeout(5000);
        
        // Analisar estado após clique
        const afterWizardClick = await page.evaluate(() => {
          return {
            url: window.location.href,
            urlChanged: window.location.href !== 'http://localhost:5173/dashboard',
            contentChanged: document.body.textContent?.length > 1000,
            hasWizardContent: {
              hasWizardTitle: document.body.textContent?.includes('Wizard'),
              hasSteps: document.body.textContent?.includes('Etapa'),
              hasPatientSelection: document.body.textContent?.includes('Selecionar') || document.body.textContent?.includes('Paciente'),
              hasProgressBar: document.querySelectorAll('[class*="progress"], [class*="step"]').length > 0,
              hasForm: document.querySelectorAll('form').length > 0,
              hasInputs: document.querySelectorAll('input:not([type="hidden"])').length > 0
            },
            componentStructure: {
              divCount: document.querySelectorAll('div').length,
              buttonCount: document.querySelectorAll('button').length,
              hasNavigation: document.querySelectorAll('nav, .sidebar').length > 0,
              hasMainContent: document.querySelectorAll('main').length > 0
            },
            errorIndicators: {
              hasErrorText: document.body.textContent?.includes('erro') || document.body.textContent?.includes('Erro'),
              hasEmptyState: document.body.textContent?.trim().length < 100,
              hasPlaceholder: document.body.textContent?.includes('desenvolvimento') || 
                             document.body.textContent?.includes('Em breve')
            }
          };
        });
        
        console.log('📊 Estado após clicar no wizard:', afterWizardClick);
        
        // Capturar screenshot após clique
        await page.screenshot({ 
          path: 'test-results/wizard-avaliacao-after-click.png', 
          fullPage: true 
        });
        
        // Verificar se carregou o wizard ou se há problemas
        if (afterWizardClick.hasWizardContent.hasWizardTitle) {
          console.log('✅ Wizard Avaliação carregou com sucesso');
        } else if (afterWizardClick.errorIndicators.hasEmptyState) {
          console.log('⚠️ Wizard Avaliação resultou em estado vazio');
        } else if (!afterWizardClick.contentChanged) {
          console.log('❌ Wizard Avaliação não carregou - conteúdo não mudou');
        } else {
          console.log('🤔 Wizard Avaliação em estado indefinido');
        }
        
      } catch (clickError) {
        console.log('❌ Erro ao clicar no Wizard Avaliação:', clickError.message);
      }
    } else {
      console.log('❌ Botão Wizard Avaliação não encontrado');
    }
    
    // Relatório final
    console.log('📋 RELATÓRIO FINAL:');
    console.log(`  🚨 Erros console: ${consoleErrors.length}`);
    console.log(`  🌐 Requests rede: ${networkRequests.length}`);
    console.log(`  ❌ Erros rede: ${networkErrors.length}`);
    console.log(`  🔘 Botões wizard encontrados: ${wizardButtonAnalysis.allWizardButtons.length}`);
    
    console.log('✅ Investigação específica concluída');
  });

  test('Análise de Performance: Carregamento de Componentes', async ({ page }) => {
    console.log('⚡ ANALISANDO PERFORMANCE DOS COMPONENTES...');
    
    // Medir tempo de carregamento do dashboard
    const startTime = Date.now();
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    const dashboardLoadTime = Date.now() - startTime;
    
    console.log(`📊 Dashboard carregou em: ${dashboardLoadTime}ms`);
    
    // Testar carregamento de diferentes módulos
    const modulesToTest = [
      { name: 'Pacientes', expectedContent: 'Total de Pacientes' },
      { name: 'Wizard Avaliação', expectedContent: 'Wizard' },
      { name: 'Wizard Atendimento', expectedContent: 'Selecionar Agendamento' },
      { name: 'Vendas', expectedContent: 'Orçamento' }
    ];
    
    const performanceResults = [];
    
    for (const module of modulesToTest) {
      console.log(`⚡ Testando performance: ${module.name}`);
      
      const moduleStartTime = Date.now();
      
      try {
        await page.click(`button:has-text("${module.name}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const moduleLoadTime = Date.now() - moduleStartTime;
        
        const hasExpectedContent = await page.evaluate((expected) => {
          return document.body.textContent?.includes(expected) || false;
        }, module.expectedContent);
        
        performanceResults.push({
          module: module.name,
          loadTime: moduleLoadTime,
          loaded: hasExpectedContent,
          status: hasExpectedContent ? 'success' : 'partial'
        });
        
        console.log(`  ✅ ${module.name}: ${moduleLoadTime}ms - ${hasExpectedContent ? 'Sucesso' : 'Parcial'}`);
        
      } catch (error) {
        performanceResults.push({
          module: module.name,
          loadTime: 0,
          loaded: false,
          status: 'error',
          error: error.message
        });
        
        console.log(`  ❌ ${module.name}: Erro - ${error.message.substring(0, 50)}`);
      }
    }
    
    // Análise final de performance
    const avgLoadTime = performanceResults
      .filter(r => r.loadTime > 0)
      .reduce((sum, r) => sum + r.loadTime, 0) / 
      performanceResults.filter(r => r.loadTime > 0).length;
    
    const successRate = (performanceResults.filter(r => r.status === 'success').length / 
                        performanceResults.length) * 100;
    
    console.log('📈 MÉTRICAS DE PERFORMANCE:');
    console.log(`  ⏱️ Tempo médio carregamento: ${avgLoadTime?.toFixed(0) || 0}ms`);
    console.log(`  📊 Taxa de sucesso: ${successRate.toFixed(1)}%`);
    console.log(`  🚀 Dashboard: ${dashboardLoadTime}ms`);
    
    // Validar performance aceitável
    expect(dashboardLoadTime).toBeLessThan(5000); // Dashboard < 5s
    
    console.log('✅ Análise de performance concluída');
  });

  test('Investigação: Estrutura de Roteamento React', async ({ page }) => {
    console.log('🧭 INVESTIGANDO ESTRUTURA DE ROTEAMENTO...');
    
    await page.goto('/dashboard');
    await page.waitForTimeout(2000);
    
    // Analisar como o roteamento funciona
    const routingAnalysis = await page.evaluate(() => {
      return {
        currentUrl: window.location.href,
        hasReactRouter: !!window.history.pushState,
        hasHashRouting: window.location.hash.length > 0,
        hasStateManagement: {
          hasLocalStorage: Object.keys(localStorage).length > 0,
          hasSessionStorage: Object.keys(sessionStorage).length > 0,
          localStorageKeys: Object.keys(localStorage),
          sessionStorageKeys: Object.keys(sessionStorage)
        },
        activeTabDetection: {
          hasActiveClass: document.querySelector('[class*="active"]') !== null,
          hasSelectedState: document.querySelector('[aria-selected="true"]') !== null,
          currentActiveText: document.querySelector('[class*="active"]')?.textContent?.trim() || 'none'
        }
      };
    });
    
    console.log('🗺️ Análise de roteamento:', routingAnalysis);
    
    // Testar mudança de estado via JavaScript (como SPA)
    console.log('🔄 Testando mudança de estado SPA...');
    
    // Tentar usar JavaScript para mudar o activeTab
    const stateChangeTest = await page.evaluate(() => {
      // Procurar por função setActiveTab ou similar
      const buttons = Array.from(document.querySelectorAll('button'));
      const wizardButton = buttons.find(btn => btn.textContent?.includes('Wizard Avaliação'));
      
      if (wizardButton) {
        // Simular clique via JavaScript
        wizardButton.click();
        
        // Aguardar mudança
        setTimeout(() => {
          return {
            clickExecuted: true,
            newContent: document.body.textContent?.substring(0, 200)
          };
        }, 1000);
        
        return {
          buttonFound: true,
          buttonText: wizardButton.textContent?.trim(),
          clickAttempted: true
        };
      }
      
      return {
        buttonFound: false,
        clickAttempted: false
      };
    });
    
    console.log('🔄 Teste mudança estado:', stateChangeTest);
    
    await page.waitForTimeout(3000);
    
    // Verificar se houve mudança após JavaScript click
    const afterJSClick = await page.evaluate(() => {
      return {
        url: window.location.href,
        bodyText: document.body.textContent?.substring(0, 300) || '',
        hasNewContent: document.body.textContent?.includes('Wizard') || 
                      document.body.textContent?.includes('Etapa') ||
                      document.body.textContent?.includes('Paciente')
      };
    });
    
    console.log('📊 Estado após JS click:', afterJSClick);
    
    await page.screenshot({ 
      path: 'test-results/wizard-avaliacao-routing-test.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação de roteamento concluída');
  });
});
