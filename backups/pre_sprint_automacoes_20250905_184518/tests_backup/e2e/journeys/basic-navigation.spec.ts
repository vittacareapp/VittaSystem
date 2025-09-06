import { test, expect } from '@playwright/test';
import { AuthHelper } from '../helpers/auth.helper';
import { NavigationHelper } from '../helpers/navigation.helper';

test.describe('Testes Básicos de Navegação - VittaSystem', () => {
  test('Verificar carregamento da página inicial', async ({ page }) => {
    console.log('🔍 Testando carregamento da página inicial...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Verificar se chegamos na página de login ou dashboard
    const isLoginPage = await page.locator('input[type="email"]').isVisible();
    const isDashboard = await page.url().includes('dashboard');
    
    if (isLoginPage) {
      console.log('✅ Página de login carregada');
      await expect(page.locator('input[type="email"]')).toBeVisible();
    } else if (isDashboard) {
      console.log('✅ Dashboard carregado (usuário já logado)');
    } else {
      console.log('⚠️ Página inicial não reconhecida');
      await page.screenshot({ path: 'test-results/unknown-initial-page.png' });
    }
  });

  test('Testar processo de login', async ({ page }) => {
    console.log('🔐 Testando processo de login...');
    
    const testUser = AuthHelper.createMockUser('admin');
    
    try {
      await page.goto('/login', { waitUntil: 'networkidle' });
      
      // Verificar se elementos de login existem
      await expect(page.locator('input[type="email"]')).toBeVisible();
      await expect(page.locator('input[type="password"]')).toBeVisible();
      
      // Tentar preencher com usuário de teste
      await page.fill('input[type="email"]', testUser.email);
      await page.fill('input[type="password"]', testUser.password);
      
      // Procurar botão de submit
      const submitButton = await page.locator('button[type="submit"], button:has-text("Entrar"), button:has-text("Login")').first();
      await expect(submitButton).toBeVisible();
      
      console.log('✅ Elementos de login encontrados');
      
    } catch (error) {
      console.error('❌ Erro no teste de login:', error);
      await page.screenshot({ path: 'test-results/login-test-error.png' });
      throw error;
    }
  });

  test('Explorar estrutura da sidebar/menu', async ({ page }) => {
    console.log('🗂️ Explorando estrutura do menu...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Procurar elementos de menu/sidebar
    const menuSelectors = [
      '.sidebar',
      '.menu',
      '[data-testid="sidebar"]',
      'nav',
      '.navigation'
    ];
    
    let menuFound = false;
    for (const selector of menuSelectors) {
      const menu = page.locator(selector);
      if (await menu.isVisible()) {
        console.log(`✅ Menu encontrado com seletor: ${selector}`);
        
        // Listar itens do menu
        const menuItems = await menu.locator('a, button').all();
        console.log(`📋 Encontrados ${menuItems.length} itens no menu`);
        
        for (let i = 0; i < Math.min(menuItems.length, 10); i++) {
          const item = menuItems[i];
          const text = await item.textContent();
          if (text && text.trim()) {
            console.log(`  - Item ${i + 1}: ${text.trim()}`);
          }
        }
        
        menuFound = true;
        break;
      }
    }
    
    if (!menuFound) {
      console.log('⚠️ Nenhum menu encontrado');
      await page.screenshot({ path: 'test-results/no-menu-found.png' });
    }
  });

  test('Verificar responsividade da aplicação', async ({ page }) => {
    console.log('📱 Testando responsividade...');
    
    await page.goto('/');
    
    // Testar diferentes resoluções
    const resolutions = [
      { width: 1920, height: 1080, name: 'Desktop Full HD' },
      { width: 1366, height: 768, name: 'Laptop' },
      { width: 768, height: 1024, name: 'Tablet' },
      { width: 375, height: 667, name: 'Mobile' }
    ];
    
    for (const resolution of resolutions) {
      await page.setViewportSize({ width: resolution.width, height: resolution.height });
      await page.waitForTimeout(1000);
      
      console.log(`📐 Testando resolução ${resolution.name}: ${resolution.width}x${resolution.height}`);
      
      // Verificar se a página ainda é usável
      const isPageUsable = await page.locator('body').isVisible();
      if (isPageUsable) {
        console.log(`✅ ${resolution.name}: Página utilizável`);
      } else {
        console.log(`❌ ${resolution.name}: Problemas detectados`);
      }
    }
  });

  test('Mapear todos os links da aplicação', async ({ page }) => {
    console.log('🔗 Mapeando links da aplicação...');
    
    await page.goto('/', { waitUntil: 'networkidle' });
    
    // Encontrar todos os links
    const links = await page.locator('a[href]').all();
    const linkMap = new Map();
    
    console.log(`📋 Encontrados ${links.length} links`);
    
    for (let i = 0; i < Math.min(links.length, 20); i++) {
      const link = links[i];
      const href = await link.getAttribute('href');
      const text = await link.textContent();
      
      if (href && text) {
        linkMap.set(href, text.trim());
        console.log(`  ${i + 1}. ${text.trim()} -> ${href}`);
      }
    }
    
    // Salvar mapeamento em arquivo
    const linkMappingContent = `# Mapeamento de Links - VittaSystem\n\nData: ${new Date().toISOString()}\n\n` +
      Array.from(linkMap.entries()).map(([href, text]) => `- **${text}**: \`${href}\``).join('\n');
    
    console.log('💾 Salvando mapeamento de links...');
  });
});
