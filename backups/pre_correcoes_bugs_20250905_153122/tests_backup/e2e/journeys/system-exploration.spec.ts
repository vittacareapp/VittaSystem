import { test, expect } from '@playwright/test';

test.describe('Exploração Completa do Sistema - VittaSystem', () => {
  test('Mapear toda a interface e elementos interativos', async ({ page }) => {
    console.log('🔍 Iniciando exploração completa do sistema...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Capturar screenshot inicial
    await page.screenshot({ path: 'test-results/initial-page.png', fullPage: true });
    
    // Identificar tipo de página inicial
    const url = page.url();
    console.log(`📍 URL inicial: ${url}`);
    
    // Verificar se é página de login
    const emailInput = page.locator('input[type="email"]');
    const passwordInput = page.locator('input[type="password"]');
    
    if (await emailInput.isVisible()) {
      console.log('🔐 Página de LOGIN detectada');
      
      // Mapear elementos de login
      const loginElements = {
        emailField: await emailInput.count(),
        passwordField: await passwordInput.count(),
        submitButtons: await page.locator('button[type="submit"], input[type="submit"]').count(),
        links: await page.locator('a').count(),
        forms: await page.locator('form').count()
      };
      
      console.log('📊 Elementos de login encontrados:', loginElements);
      
      // Tentar identificar elementos de navegação
      const allButtons = await page.locator('button').all();
      console.log(`🔘 Total de botões: ${allButtons.length}`);
      
      for (let i = 0; i < Math.min(allButtons.length, 10); i++) {
        const button = allButtons[i];
        const text = await button.textContent();
        const type = await button.getAttribute('type');
        if (text?.trim()) {
          console.log(`  - Botão ${i + 1}: "${text.trim()}" (type: ${type})`);
        }
      }
      
      // Tentar fazer login com dados de teste para explorar mais
      try {
        await emailInput.fill('admin@vittasystem.local');
        await passwordInput.fill('admin123');
        
        const submitButton = page.locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")').first();
        if (await submitButton.isVisible()) {
          await submitButton.click();
          await page.waitForTimeout(5000);
          
          // Verificar se login foi bem-sucedido
          const newUrl = page.url();
          if (newUrl !== url) {
            console.log(`✅ Login aparentemente bem-sucedido - Nova URL: ${newUrl}`);
            await page.screenshot({ path: 'test-results/after-login.png', fullPage: true });
          } else {
            console.log('⚠️ Login parece ter falhado - URL não mudou');
          }
        }
      } catch (error) {
        console.log(`⚠️ Erro ao tentar login: ${error}`);
      }
    }
    
    // Explorar toda a estrutura da página atual
    const pageStructure = {
      title: await page.title(),
      headers: {
        h1: await page.locator('h1').count(),
        h2: await page.locator('h2').count(),
        h3: await page.locator('h3').count()
      },
      forms: await page.locator('form').count(),
      inputs: await page.locator('input').count(),
      buttons: await page.locator('button').count(),
      links: await page.locator('a').count(),
      images: await page.locator('img').count(),
      tables: await page.locator('table').count(),
      divs: await page.locator('div').count()
    };
    
    console.log('📋 Estrutura da página:', pageStructure);
    
    // Capturar todos os textos visíveis
    const visibleText = await page.locator('body').textContent();
    const wordCount = visibleText?.split(' ').length || 0;
    console.log(`📝 Texto visível na página: ${wordCount} palavras`);
    
    // Identificar possível sidebar/menu
    const sidebarSelectors = [
      '.sidebar', '[data-testid="sidebar"]', 'aside', 
      'nav', '.navigation', '.menu', '.navbar'
    ];
    
    for (const selector of sidebarSelectors) {
      const element = page.locator(selector);
      if (await element.isVisible()) {
        console.log(`🗂️ Menu/Sidebar encontrado: ${selector}`);
        const menuItems = await element.locator('a, button').all();
        console.log(`  - ${menuItems.length} itens no menu`);
        
        for (let i = 0; i < Math.min(menuItems.length, 15); i++) {
          const item = menuItems[i];
          const text = await item.textContent();
          const href = await item.getAttribute('href');
          if (text?.trim()) {
            console.log(`    ${i + 1}. "${text.trim()}"${href ? ` -> ${href}` : ''}`);
          }
        }
        break;
      }
    }
  });

  test('Testar responsividade em diferentes resoluções', async ({ page }) => {
    console.log('📱 Testando responsividade...');
    
    const resolutions = [
      { width: 1920, height: 1080, name: 'Desktop Full HD' },
      { width: 1366, height: 768, name: 'Laptop Standard' },
      { width: 768, height: 1024, name: 'Tablet Portrait' },
      { width: 414, height: 896, name: 'Mobile iPhone XR' },
      { width: 375, height: 667, name: 'Mobile iPhone SE' }
    ];
    
    for (const resolution of resolutions) {
      console.log(`📐 Testando ${resolution.name}: ${resolution.width}x${resolution.height}`);
      
      await page.setViewportSize({ width: resolution.width, height: resolution.height });
      await page.goto('/', { waitUntil: 'networkidle' });
      await page.waitForTimeout(1000);
      
      // Capturar screenshot da resolução
      await page.screenshot({ 
        path: `test-results/responsive-${resolution.name.replace(/\s/g, '-').toLowerCase()}.png`,
        fullPage: true 
      });
      
      // Verificar se elementos essenciais são visíveis
      const essentialElements = await page.evaluate(() => {
        const elements = {
          visibleInputs: document.querySelectorAll('input:not([type="hidden"])').length,
          visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
          visibleLinks: document.querySelectorAll('a:not([style*="display: none"])').length,
          overflowElements: 0
        };
        
        // Verificar elementos que estão causando overflow horizontal
        const allElements = document.querySelectorAll('*');
        allElements.forEach(el => {
          const rect = el.getBoundingClientRect();
          if (rect.right > window.innerWidth) {
            elements.overflowElements++;
          }
        });
        
        return elements;
      });
      
      console.log(`  ✅ ${resolution.name}:`, essentialElements);
      
      if (essentialElements.overflowElements > 0) {
        console.log(`  ⚠️ ${essentialElements.overflowElements} elementos causando overflow horizontal`);
      }
    }
  });

  test('Verificar performance de carregamento', async ({ page }) => {
    console.log('⚡ Testando performance de carregamento...');
    
    const startTime = Date.now();
    
    await page.goto('/', { waitUntil: 'load' });
    const loadTime = Date.now() - startTime;
    console.log(`⏱️ Tempo de carregamento inicial: ${loadTime}ms`);
    
    // Aguardar carregamento completo
    await page.waitForLoadState('networkidle');
    const networkIdleTime = Date.now() - startTime;
    console.log(`🌐 Tempo até network idle: ${networkIdleTime}ms`);
    
    // Verificar recursos carregados
    const performanceMetrics = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
      const resources = performance.getEntriesByType('resource');
      
      return {
        domContentLoaded: Math.round(navigation.domContentLoadedEventEnd - navigation.domContentLoadedEventStart),
        loadComplete: Math.round(navigation.loadEventEnd - navigation.loadEventStart),
        resourcesCount: resources.length,
        totalTransferSize: resources.reduce((sum, resource: any) => sum + (resource.transferSize || 0), 0)
      };
    });
    
    console.log('📊 Métricas de performance:', performanceMetrics);
    
    // Verificar se há erros de console
    const consoleLogs: string[] = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleLogs.push(`ERROR: ${msg.text()}`);
      } else if (msg.type() === 'warning') {
        consoleLogs.push(`WARNING: ${msg.text()}`);
      }
    });
    
    // Recarregar para capturar erros
    await page.reload();
    await page.waitForTimeout(3000);
    
    if (consoleLogs.length > 0) {
      console.log('🚨 Erros/Warnings no console:');
      consoleLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log}`);
      });
    } else {
      console.log('✅ Nenhum erro de console detectado');
    }
  });
});
