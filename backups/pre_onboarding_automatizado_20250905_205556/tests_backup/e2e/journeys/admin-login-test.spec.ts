import { test, expect } from '@playwright/test';

test.describe('Teste de Login Admin - Tenant Modelo', () => {
  test('Testar login com credenciais admin@demo.local', async ({ page }) => {
    console.log('🔐 Testando login com admin@demo.local...');
    
    // Ir para a página de login
    await page.goto('/login', { waitUntil: 'networkidle' });
    
    // Verificar se estamos na página de login
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]')).toBeVisible();
    
    console.log('✅ Página de login carregada');
    
    // Preencher credenciais do admin
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    
    console.log('📝 Credenciais preenchidas: admin@demo.local / demo123');
    
    // Capturar screenshot antes do login
    await page.screenshot({ path: 'test-results/before-admin-login.png', fullPage: true });
    
    // Clicar no botão de login
    const loginButton = page.locator('button:has-text("Entrar")');
    await expect(loginButton).toBeVisible();
    await loginButton.click();
    
    console.log('👆 Clique no botão Entrar executado');
    
    // Aguardar redirecionamento ou mudança
    await page.waitForTimeout(5000);
    
    // Verificar se houve redirecionamento
    const currentUrl = page.url();
    console.log(`🌐 URL atual após login: ${currentUrl}`);
    
    // Capturar screenshot após login
    await page.screenshot({ path: 'test-results/after-admin-login.png', fullPage: true });
    
    // Verificar se chegamos ao dashboard
    const isDashboard = currentUrl.includes('dashboard') || !currentUrl.includes('login');
    
    if (isDashboard) {
      console.log('✅ Login admin realizado com sucesso!');
      
      // Mapear elementos do dashboard admin
      const dashboardInfo = await page.evaluate(() => {
        return {
          title: document.title,
          url: window.location.href,
          visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
          visibleInputs: document.querySelectorAll('input:not([type="hidden"]):not([style*="display: none"])').length,
          visibleDivs: document.querySelectorAll('div').length,
          bodyText: document.body.textContent?.substring(0, 500) || '',
          hasUserInfo: !!(
            document.querySelector('[data-testid*="user"]') ||
            document.querySelector('[class*="user"]') ||
            document.querySelector('.avatar') ||
            document.querySelector('[class*="profile"]') ||
            document.body.textContent?.includes('admin')
          )
        };
      });
      
      console.log('📊 Informações do dashboard admin:', dashboardInfo);
      
      // Procurar elementos de navegação específicos do admin
      const navigationElements = await page.evaluate(() => {
        const possibleNavElements = [
          // Textos que indicam menus admin
          'Dashboard', 'Pacientes', 'Agendamentos', 'Relatórios', 'Configurações',
          'Usuários', 'Financeiro', 'Contábil', 'Vendas', 'Compras'
        ];
        
        const foundNavigation = [];
        
        possibleNavElements.forEach(text => {
          const elements = Array.from(document.querySelectorAll('*')).filter(el => 
            el.textContent?.includes(text) && 
            (el.tagName === 'BUTTON' || el.tagName === 'A' || el.getAttribute('role') === 'button')
          );
          
          if (elements.length > 0) {
            foundNavigation.push({
              text: text,
              count: elements.length,
              elements: elements.slice(0, 3).map(el => ({
                tagName: el.tagName,
                className: el.className,
                textContent: el.textContent?.substring(0, 50)
              }))
            });
          }
        });
        
        return foundNavigation;
      });
      
      console.log('🗂️ Elementos de navegação encontrados:', navigationElements);
      
      // Verificar se há indicações de permissões admin
      const adminPermissions = await page.evaluate(() => {
        const adminKeywords = [
          'admin', 'administrador', 'configurações', 'usuários', 
          'relatórios', 'gestão', 'permissões'
        ];
        
        const bodyText = document.body.textContent?.toLowerCase() || '';
        const foundKeywords = adminKeywords.filter(keyword => bodyText.includes(keyword));
        
        return {
          foundKeywords: foundKeywords,
          hasAdminElements: foundKeywords.length > 0,
          totalTextLength: bodyText.length
        };
      });
      
      console.log('🔑 Verificação de permissões admin:', adminPermissions);
      
      // Validações finais
      expect(currentUrl).not.toContain('login');
      expect(dashboardInfo.visibleButtons).toBeGreaterThan(0);
      
      console.log('🎯 Login admin validado com sucesso!');
      
    } else {
      console.log('❌ Login admin falhou - ainda na página de login');
      
      // Verificar se há mensagens de erro
      const errorMessages = await page.evaluate(() => {
        const errorSelectors = [
          '.error', '.alert', '.warning', '[class*="error"]', '[class*="alert"]'
        ];
        
        const errors = [];
        errorSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector);
          Array.from(elements).forEach(el => {
            if (el.textContent && el.textContent.trim().length > 0) {
              errors.push({
                selector: selector,
                text: el.textContent.trim()
              });
            }
          });
        });
        
        return errors;
      });
      
      console.log('🚨 Mensagens de erro encontradas:', errorMessages);
    }
  });

  test('Explorar interface completa após login admin', async ({ page }) => {
    console.log('🕵️ Explorando interface completa como admin...');
    
    // Fazer login como admin
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(5000);
    
    // Mapear TODOS os elementos interativos disponíveis para admin
    const allElements = await page.evaluate(() => {
      const interactiveSelectors = [
        'button', 'a', 'input[type="button"]', 'input[type="submit"]', 
        '[role="button"]', '[onclick]', '[class*="clickable"]', '[class*="btn"]'
      ];
      
      const elements = [];
      
      interactiveSelectors.forEach(selector => {
        const found = document.querySelectorAll(selector);
        Array.from(found).forEach((el, index) => {
          const text = el.textContent?.trim() || '';
          const title = el.getAttribute('title') || '';
          const ariaLabel = el.getAttribute('aria-label') || '';
          const className = el.className || '';
          
          if (text.length > 0 || title || ariaLabel) {
            elements.push({
              selector: selector,
              index: index,
              text: text.substring(0, 100),
              title: title,
              ariaLabel: ariaLabel,
              className: className.substring(0, 50),
              id: el.id || '',
              visible: el.offsetParent !== null,
              tagName: el.tagName,
              position: {
                top: el.getBoundingClientRect().top,
                left: el.getBoundingClientRect().left
              }
            });
          }
        });
      });
      
      return elements.filter(el => el.visible).slice(0, 100); // Só elementos visíveis, limitado a 100
    });
    
    console.log(`🔍 Encontrados ${allElements.length} elementos interativos visíveis:`);
    
    // Agrupar elementos por tipo/função
    const menuElements = allElements.filter(el => 
      el.text.toLowerCase().includes('dashboard') ||
      el.text.toLowerCase().includes('pacientes') ||
      el.text.toLowerCase().includes('agenda') ||
      el.text.toLowerCase().includes('relatórios') ||
      el.text.toLowerCase().includes('configurações') ||
      el.text.toLowerCase().includes('financeiro') ||
      el.text.toLowerCase().includes('vendas') ||
      el.text.toLowerCase().includes('compras')
    );
    
    console.log(`🗂️ Elementos de menu identificados (${menuElements.length}):`);
    menuElements.forEach((el, index) => {
      console.log(`  ${index + 1}. [${el.tagName}] "${el.text}" (${el.className})`);
    });
    
    // Salvar mapeamento completo
    await page.screenshot({ path: 'test-results/admin-complete-interface.png', fullPage: true });
    
    console.log('✅ Exploração da interface admin finalizada');
  });
});
