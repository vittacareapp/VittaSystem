import { test, expect } from '@playwright/test';

test.describe('Debug Login Detalhado', () => {
  
  test('Debug completo do processo de login', async ({ page }) => {
    console.log('🔍 Iniciando debug detalhado do login...');
    
    // Capturar todos os logs do browser
    page.on('console', msg => {
      console.log(`BROWSER ${msg.type().toUpperCase()}: ${msg.text()}`);
    });
    
    page.on('pageerror', error => {
      console.log('BROWSER ERROR:', error.message);
    });
    
    page.on('response', response => {
      if (response.url().includes('auth') || response.url().includes('login')) {
        console.log(`API RESPONSE: ${response.status()} ${response.url()}`);
      }
    });
    
    // Ir para a aplicação
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(3000);
    
    console.log('📍 URL atual:', page.url());
    
    // Verificar se está na tela de login
    const loginForm = await page.locator('form, input[type="email"]').count();
    console.log('📝 Formulários de login encontrados:', loginForm);
    
    // Capturar screenshot antes do login
    await page.screenshot({ path: 'debug-antes-login.png' });
    
    // Preencher formulário
    console.log('✏️ Preenchendo formulário...');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    
    // Capturar screenshot com dados preenchidos
    await page.screenshot({ path: 'debug-form-preenchido.png' });
    
    // Tentar submit
    console.log('🚀 Enviando formulário...');
    await page.click('button[type="submit"]');
    
    // Aguardar e capturar resposta
    await page.waitForTimeout(3000);
    
    console.log('📍 URL após submit:', page.url());
    
    // Capturar screenshot após submit
    await page.screenshot({ path: 'debug-apos-submit.png' });
    
    // Verificar se há mensagens de erro
    const errorMessages = await page.locator('text=erro, text=Erro, text=inválido, text=falhou, .error, .alert-error').allTextContents();
    console.log('❌ Mensagens de erro encontradas:', errorMessages);
    
    // Verificar se há mensagens de sucesso
    const successMessages = await page.locator('text=sucesso, text=Sucesso, text=logado, .success').allTextContents();
    console.log('✅ Mensagens de sucesso encontradas:', successMessages);
    
    // Aguardar mais um pouco para ver se há redirecionamento
    await page.waitForTimeout(5000);
    console.log('📍 URL final:', page.url());
    
    // Screenshot final
    await page.screenshot({ path: 'debug-final.png', fullPage: true });
  });

});
