import { test, expect } from '@playwright/test';

test.describe('Debug - Aplicação', () => {
  
  test('Debug completo da aplicação', async ({ page }) => {
    console.log('🔍 Iniciando debug da aplicação...');
    
    // Capturar console logs
    page.on('console', msg => console.log('BROWSER LOG:', msg.text()));
    page.on('pageerror', error => console.log('BROWSER ERROR:', error.message));
    
    // Ir para a aplicação
    await page.goto('http://localhost:5173');
    console.log('📄 Página carregada');
    
    // Aguardar carregamento
    await page.waitForTimeout(5000);
    
    // Verificar título
    const title = await page.title();
    console.log('📝 Título da página:', title);
    
    // Verificar URL atual
    const url = page.url();
    console.log('🔗 URL atual:', url);
    
    // Capturar screenshot
    await page.screenshot({ path: 'debug-app.png', fullPage: true });
    console.log('📸 Screenshot salvo: debug-app.png');
    
    // Verificar se tem elementos de login
    const loginElements = await page.locator('input[type="email"], input[type="password"], text=Login, text=Entrar').count();
    console.log('🔐 Elementos de login encontrados:', loginElements);
    
    // Verificar se tem sidebar
    const sidebarElements = await page.locator('nav, .sidebar, text=Dashboard, text=Pacientes').count();
    console.log('📋 Elementos de sidebar encontrados:', sidebarElements);
    
    // Verificar se tem VittaCare
    const vittaCareElements = await page.locator('text=VittaCare').count();
    console.log('🏥 Elementos VittaCare encontrados:', vittaCareElements);
    
    // Listar todos os botões visíveis
    const buttons = await page.locator('button').allTextContents();
    console.log('🔘 Botões encontrados:', buttons);
    
    // Listar todos os links visíveis
    const links = await page.locator('a').allTextContents();
    console.log('🔗 Links encontrados:', links);
    
    // Verificar localStorage
    const localStorage = await page.evaluate(() => {
      const items = {};
      for (let i = 0; i < window.localStorage.length; i++) {
        const key = window.localStorage.key(i);
        if (key) {
          items[key] = window.localStorage.getItem(key);
        }
      }
      return items;
    });
    console.log('💾 LocalStorage:', localStorage);
    
  });

});
