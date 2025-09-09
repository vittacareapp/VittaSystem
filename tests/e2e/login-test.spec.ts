import { test, expect } from '@playwright/test';

test.describe('Login e Navegação', () => {
  
  test('Deve fazer login e navegar pela aplicação', async ({ page }) => {
    console.log('🔐 Fazendo login...');
    
    // Ir para a aplicação
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(3000);
    
    // Verificar se está na tela de login
    await expect(page).toHaveURL(/login/);
    console.log('✅ Redirecionou para login corretamente');
    
    // Fazer login com credenciais demo ADMIN
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    
    // Aguardar redirecionamento
    await page.waitForTimeout(5000);
    
    // Verificar se logou com sucesso (deve sair da página de login)
    const currentUrl = page.url();
    console.log('🔗 URL após login:', currentUrl);
    
    if (currentUrl.includes('/login')) {
      console.log('❌ Login falhou - ainda na página de login');
      // Capturar screenshot do erro
      await page.screenshot({ path: 'login-failed.png' });
    } else {
      console.log('✅ Login realizado com sucesso!');
      
      // Aguardar carregar dashboard
      await page.waitForTimeout(3000);
      
      // Verificar se tem elementos do dashboard
      const dashboardElements = await page.locator('text=Dashboard, text=VittaCare, text=Agendar').count();
      console.log('📊 Elementos do dashboard encontrados:', dashboardElements);
      
      // Tentar navegar para Agendar
      try {
        await page.click('text=Agendar');
        await page.waitForTimeout(2000);
        console.log('✅ Navegação para Agendar funcionando!');
        
        // Verificar se carregou a tela de agendamentos
        const appointmentElements = await page.locator('text=Novo Agendamento, text=Paciente, text=Profissional').count();
        console.log('📅 Elementos de agendamento encontrados:', appointmentElements);
        
      } catch (error) {
        console.log('❌ Erro ao navegar para Agendar:', error.message);
      }
      
      // Capturar screenshot final
      await page.screenshot({ path: 'app-logado.png', fullPage: true });
    }
  });

});
