import { test, expect } from '@playwright/test';

test.describe('Wizard de Atendimento - Teste Completo', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('Verificar se Wizard de Atendimento carrega corretamente', async ({ page }) => {
    console.log('🧪 Testando carregamento do Wizard de Atendimento...');
    
    // Navegar para o Wizard de Atendimento
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    
    // Verificar se não é mais o placeholder "Em desenvolvimento"
    const isPlaceholder = await page.locator('text=Em desenvolvimento').isVisible();
    console.log(`❌ Placeholder detectado: ${isPlaceholder}`);
    
    if (!isPlaceholder) {
      console.log('✅ Wizard de Atendimento carregou componente real!');
      
      // Verificar elementos do wizard
      const wizardElements = await page.evaluate(() => {
        return {
          title: document.title,
          hasWizardHeader: document.body.textContent?.includes('Wizard de Atendimento'),
          hasProgressSteps: document.body.textContent?.includes('Preparação'),
          hasAppointmentSelection: document.body.textContent?.includes('agendamento'),
          visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
          visibleInputs: document.querySelectorAll('input:not([type="hidden"]):not([style*="display: none"])').length
        };
      });
      
      console.log('📊 Elementos do Wizard:', wizardElements);
      
      // Capturar screenshot
      await page.screenshot({ 
        path: 'test-results/wizard-atendimento-loaded.png', 
        fullPage: true 
      });
      
      // Validações
      expect(wizardElements.hasWizardHeader).toBe(true);
      expect(wizardElements.visibleButtons).toBeGreaterThan(0);
      
    } else {
      console.log('❌ Wizard ainda mostra placeholder - correção não foi aplicada');
      throw new Error('Wizard de Atendimento ainda mostra placeholder');
    }
  });

  test('Testar seleção de agendamento (Etapa 0)', async ({ page }) => {
    console.log('🧪 Testando seleção de agendamento...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    
    // Verificar se aparece seleção de agendamento
    const hasAppointmentSelection = await page.evaluate(() => {
      return {
        hasSelectionTitle: document.body.textContent?.includes('Selecionar Agendamento'),
        hasAppointmentList: document.body.textContent?.includes('agendamento'),
        hasLoadingState: document.body.textContent?.includes('Carregando'),
        hasNoAppointments: document.body.textContent?.includes('Nenhum agendamento'),
        appointmentCount: document.querySelectorAll('[class*="appointment"], [class*="card"]').length
      };
    });
    
    console.log('📅 Estado da seleção de agendamentos:', hasAppointmentSelection);
    
    if (hasAppointmentSelection.hasSelectionTitle) {
      console.log('✅ Tela de seleção de agendamento carregou');
    }
    
    await page.screenshot({ 
      path: 'test-results/wizard-atendimento-appointment-selection.png', 
      fullPage: true 
    });
  });

  test('Testar navegação pelas etapas do wizard', async ({ page }) => {
    console.log('🧪 Testando navegação pelas etapas...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    
    // Verificar se existem as 6 etapas esperadas
    const wizardSteps = await page.evaluate(() => {
      const stepTexts = [
        'Preparação', 'Procedimento', 'Materiais', 
        'Evolução', 'Prescrições', 'Finalização'
      ];
      
      const foundSteps = [];
      stepTexts.forEach(step => {
        if (document.body.textContent?.includes(step)) {
          foundSteps.push(step);
        }
      });
      
      return {
        expectedSteps: stepTexts,
        foundSteps: foundSteps,
        hasProgressBar: document.querySelector('[class*="progress"]') !== null,
        hasStepIcons: document.querySelectorAll('svg').length > 0
      };
    });
    
    console.log('🔢 Etapas do wizard:', wizardSteps);
    
    expect(wizardSteps.foundSteps.length).toBeGreaterThan(0);
    
    await page.screenshot({ 
      path: 'test-results/wizard-atendimento-steps.png', 
      fullPage: true 
    });
  });

  test('Testar integração com dados do banco', async ({ page }) => {
    console.log('🧪 Testando integração com banco de dados...');
    
    // Monitorar requests de rede
    const networkRequests = [];
    page.on('request', request => {
      if (request.url().includes('supabase') || request.url().includes('/rest/')) {
        networkRequests.push({
          url: request.url(),
          method: request.method()
        });
      }
    });
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(5000);
    
    console.log(`🌐 Requests capturados: ${networkRequests.length}`);
    networkRequests.slice(0, 5).forEach((req, index) => {
      console.log(`  ${index + 1}. [${req.method}] ${req.url.substring(0, 80)}`);
    });
    
    // Verificar se houve consulta de agendamentos
    const hasAppointmentQuery = networkRequests.some(req => 
      req.url.includes('appointments') && req.method === 'GET'
    );
    
    console.log(`📅 Query de agendamentos detectada: ${hasAppointmentQuery}`);
    
    if (hasAppointmentQuery) {
      console.log('✅ Wizard está integrado com banco de dados');
    }
  });

  test('Testar dados mock dos materiais', async ({ page }) => {
    console.log('🧪 Testando dados mock dos materiais...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    
    // Verificar se os materiais mock estão carregados
    const hasMaterialsData = await page.evaluate(() => {
      const materialNames = [
        'Resina Composta', 'Anestésico Lidocaína', 'Algodão Estéril',
        'Fio de Sutura', 'Cimento de Ionômero'
      ];
      
      const foundMaterials = [];
      materialNames.forEach(material => {
        if (document.body.textContent?.includes(material)) {
          foundMaterials.push(material);
        }
      });
      
      return {
        expectedMaterials: materialNames,
        foundMaterials: foundMaterials,
        hasPriceInfo: document.body.textContent?.includes('R$'),
        hasStockInfo: document.body.textContent?.includes('estoque')
      };
    });
    
    console.log('💊 Dados de materiais:', hasMaterialsData);
    
    if (hasMaterialsData.foundMaterials.length > 0) {
      console.log('✅ Dados mock de materiais estão carregados');
    }
  });

  test('Testar responsividade do wizard', async ({ page }) => {
    console.log('🧪 Testando responsividade...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    
    // Testar diferentes tamanhos de tela
    const viewports = [
      { width: 1920, height: 1080, name: 'Desktop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await page.waitForTimeout(1000);
      
      const responsiveCheck = await page.evaluate(() => {
        return {
          isUsable: window.innerWidth > 0 && window.innerHeight > 0,
          hasOverflow: document.documentElement.scrollWidth > window.innerWidth,
          visibleElements: document.querySelectorAll('button, input').length
        };
      });
      
      console.log(`📱 ${viewport.name}: Usável=${responsiveCheck.isUsable}, Elementos=${responsiveCheck.visibleElements}`);
      
      await page.screenshot({ 
        path: `test-results/wizard-atendimento-${viewport.name.toLowerCase()}.png`,
        fullPage: true 
      });
      
      expect(responsiveCheck.isUsable).toBe(true);
      expect(responsiveCheck.visibleElements).toBeGreaterThan(0);
    }
  });
});
