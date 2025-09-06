import { test, expect } from '@playwright/test';

test.describe('Teste de Acesso Demo - VittaSystem', () => {
  test('Testar funcionalidade do botão "Acessar Conta Demo"', async ({ page }) => {
    console.log('🎭 Testando acesso à conta demo...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Capturar estado inicial
    await page.screenshot({ path: 'test-results/before-demo-access.png', fullPage: true });
    
    // Verificar se estamos na página de login
    const isLoginPage = await page.locator('input[type="email"]').isVisible();
    
    if (isLoginPage) {
      console.log('🔐 Página de login detectada, procurando botão demo...');
      
      // Procurar e clicar no botão "Acessar Conta Demo"
      const demoButton = page.locator('button:has-text("Acessar Conta Demo")');
      
      if (await demoButton.isVisible()) {
        console.log('✅ Botão "Acessar Conta Demo" encontrado');
        
        // Capturar informações sobre o botão
        const buttonInfo = await page.evaluate(() => {
          // Buscar botão com texto "Acessar Conta Demo"
          const buttons = Array.from(document.querySelectorAll('button'));
          const btn = buttons.find(b => b.textContent?.includes('Acessar Conta Demo'));
          return {
            tagName: btn?.tagName,
            className: btn?.className,
            id: btn?.id,
            type: btn?.getAttribute('type'),
            disabled: btn?.disabled
          };
        });
        
        console.log('🔘 Informações do botão demo:', buttonInfo);
        
        // Clicar no botão demo
        await demoButton.click();
        console.log('👆 Clique no botão demo executado');
        
        // Aguardar possível redirecionamento ou mudança
        await page.waitForTimeout(3000);
        
        // Verificar mudanças após o clique
        const newUrl = page.url();
        console.log(`🌐 URL após clique: ${newUrl}`);
        
        // Capturar estado após clique
        await page.screenshot({ path: 'test-results/after-demo-access.png', fullPage: true });
        
        // Verificar se chegamos ao dashboard
        const isDashboard = newUrl.includes('dashboard') || newUrl.includes('/');
        
        if (isDashboard || newUrl !== 'http://localhost:5173/login') {
          console.log('✅ Acesso demo funcionou - redirecionamento detectado');
          
          // Explorar interface após login demo
          await page.waitForTimeout(2000);
          
          // Mapear elementos visíveis após login demo
          const dashboardElements = await page.evaluate(() => {
            return {
              title: document.title,
              visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
              visibleInputs: document.querySelectorAll('input:not([type="hidden"]):not([style*="display: none"])').length,
              visibleDivs: document.querySelectorAll('div').length,
              visibleText: document.body.textContent?.split(' ').length || 0,
              hasNavigation: !!(
                document.querySelector('nav') || 
                document.querySelector('.sidebar') || 
                document.querySelector('[class*="menu"]') ||
                document.querySelector('[class*="navigation"]')
              )
            };
          });
          
          console.log('📊 Elementos do dashboard após login demo:', dashboardElements);
          
          // Tentar encontrar menu/navegação com diferentes estratégias
          const navigationElements = await page.evaluate(() => {
            const selectors = [
              'nav', '.nav', '.navbar', '.navigation',
              '.sidebar', '.side-nav', '.menu', '.main-menu',
              '[role="navigation"]', '[data-testid*="nav"]', '[data-testid*="menu"]',
              '[class*="nav"]', '[class*="menu"]', '[class*="sidebar"]'
            ];
            
            const foundElements = [];
            for (const selector of selectors) {
              const elements = document.querySelectorAll(selector);
              if (elements.length > 0) {
                foundElements.push({
                  selector: selector,
                  count: elements.length,
                  visible: Array.from(elements).some(el => el.offsetParent !== null),
                  textContent: Array.from(elements).map(el => el.textContent?.substring(0, 100)).join(' | ')
                });
              }
            }
            return foundElements;
          });
          
          console.log('🗂️ Elementos de navegação encontrados:', navigationElements);
          
          // Tentar encontrar botões/links clicáveis que podem ser menu
          const clickableElements = await page.evaluate(() => {
            const clickables = document.querySelectorAll('button, a, [role="button"], [class*="clickable"]');
            const menuLikeElements = [];
            
            Array.from(clickables).forEach((el, index) => {
              const text = el.textContent?.trim();
              const classes = el.className;
              
              if (text && (
                text.toLowerCase().includes('dashboard') ||
                text.toLowerCase().includes('pacientes') ||
                text.toLowerCase().includes('agenda') ||
                text.toLowerCase().includes('relatórios') ||
                text.toLowerCase().includes('configurações') ||
                classes.includes('menu') ||
                classes.includes('nav')
              )) {
                menuLikeElements.push({
                  index: index,
                  text: text.substring(0, 50),
                  tagName: el.tagName,
                  className: classes,
                  visible: el.offsetParent !== null
                });
              }
            });
            
            return menuLikeElements.slice(0, 20); // Limitar a 20 elementos
          });
          
          console.log('🔗 Elementos clicáveis relacionados a menu:', clickableElements);
          
        } else {
          console.log('❌ Acesso demo falhou - URL não mudou');
        }
        
      } else {
        console.log('❌ Botão "Acessar Conta Demo" não encontrado');
      }
    } else {
      console.log('⚠️ Não estamos na página de login - testando estado atual');
      
      // Se não estamos na página de login, explorar estado atual
      const currentState = await page.evaluate(() => {
        return {
          url: window.location.href,
          title: document.title,
          hasAuthenticatedElements: !!(
            document.querySelector('[data-testid*="user"]') ||
            document.querySelector('[class*="user"]') ||
            document.querySelector('.avatar') ||
            document.querySelector('[class*="profile"]')
          )
        };
      });
      
      console.log('📊 Estado atual da aplicação:', currentState);
    }
  });

  test('Explorar interface completa após acesso demo', async ({ page }) => {
    console.log('🕵️ Explorando interface completa...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Tentar acessar demo se disponível
    const demoButton = page.locator('button:has-text("Acessar Conta Demo")');
    if (await demoButton.isVisible()) {
      await demoButton.click();
      await page.waitForTimeout(3000);
    }
    
    // Mapear TODOS os elementos clicáveis da página
    const allInteractiveElements = await page.evaluate(() => {
      const selectors = ['button', 'a', 'input[type="button"]', 'input[type="submit"]', '[role="button"]', '[onclick]'];
      const elements = [];
      
      selectors.forEach(selector => {
        const found = document.querySelectorAll(selector);
        Array.from(found).forEach((el, index) => {
          const text = el.textContent?.trim();
          const title = el.getAttribute('title');
          const ariaLabel = el.getAttribute('aria-label');
          
          if ((text && text.length > 0) || title || ariaLabel) {
            elements.push({
              selector: selector,
              index: index,
              text: text?.substring(0, 50) || '',
              title: title || '',
              ariaLabel: ariaLabel || '',
              className: el.className || '',
              id: el.id || '',
              visible: el.offsetParent !== null,
              tagName: el.tagName
            });
          }
        });
      });
      
      return elements.slice(0, 50); // Limitar para não sobrecarregar
    });
    
    console.log(`🔍 Encontrados ${allInteractiveElements.length} elementos interativos:`);
    allInteractiveElements.forEach((el, index) => {
      console.log(`  ${index + 1}. [${el.tagName}] "${el.text}" (classe: ${el.className.substring(0, 30)})`);
    });
    
    // Salvar mapeamento completo
    await page.screenshot({ path: 'test-results/complete-interface-map.png', fullPage: true });
    
    console.log('✅ Exploração completa finalizada');
  });
});
