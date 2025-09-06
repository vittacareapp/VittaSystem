import { test, expect } from '@playwright/test';

test.describe('Investigação Profunda - Erro React', () => {
  
  test('DEBUG: Capturar Erro React Específico', async ({ page }) => {
    console.log('🔍 INVESTIGANDO ERRO REACT ESPECÍFICO...');
    
    // Capturar TODOS os erros
    const allErrors = [];
    const reactErrors = [];
    const consoleMessages = [];
    
    page.on('console', msg => {
      consoleMessages.push(`[${msg.type()}] ${msg.text()}`);
      if (msg.type() === 'error') {
        allErrors.push(msg.text());
        if (msg.text().includes('React') || msg.text().includes('component')) {
          reactErrors.push(msg.text());
        }
      }
    });
    
    page.on('pageerror', error => {
      allErrors.push(`PAGE ERROR: ${error.message}`);
      console.log('🚨 PAGE ERROR:', error.message);
    });
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    console.log('📊 Erros até login:', allErrors.length);
    
    // Tentar ir para agendamentos
    console.log('📅 Tentando acessar agendamentos...');
    
    try {
      await page.click('button:has-text("Agendar")');
      await page.waitForTimeout(5000); // Mais tempo para carregar
      
      // Capturar estado da página
      const pageState = await page.evaluate(() => {
        return {
          url: window.location.href,
          title: document.title,
          bodyLength: document.body.textContent?.length || 0,
          hasReactError: document.body.textContent?.includes('error') || 
                        document.body.textContent?.includes('Error'),
          reactErrorBoundary: document.querySelector('[data-react-error-boundary]') !== null,
          componentDidMount: document.body.innerHTML.includes('ImprovedAppointments'),
          hasLoadingState: document.body.textContent?.includes('carregando') ||
                          document.body.textContent?.includes('loading'),
          errorElements: Array.from(document.querySelectorAll('[class*="error"]')).length
        };
      });
      
      console.log('📊 Estado da página após navegação:', pageState);
      
      // Capturar screenshot do erro
      await page.screenshot({ 
        path: 'test-results/react-error-investigation.png', 
        fullPage: true 
      });
      
    } catch (navigationError) {
      console.log('❌ Erro na navegação:', navigationError.message);
    }
    
    // Análise dos erros
    console.log('🔍 ANÁLISE COMPLETA DOS ERROS:');
    console.log(`  📊 Total erros: ${allErrors.length}`);
    console.log(`  ⚛️ Erros React: ${reactErrors.length}`);
    console.log(`  📝 Console messages: ${consoleMessages.length}`);
    
    console.log('🚨 ERROS DETALHADOS:');
    allErrors.forEach((error, index) => {
      console.log(`  ${index + 1}. ${error}`);
    });
    
    console.log('⚛️ ERROS REACT ESPECÍFICOS:');
    reactErrors.forEach((error, index) => {
      console.log(`  ${index + 1}. ${error}`);
    });
    
    // Tentar acessar componente original para comparar
    console.log('🔄 Testando componente original...');
    
    try {
      // Voltar ao dashboard
      await page.goto('/dashboard');
      await page.waitForTimeout(2000);
      
      // Verificar se outros módulos funcionam
      const workingModules = [];
      const modules = ['Dashboard', 'Pacientes', 'Profissionais'];
      
      for (const module of modules) {
        try {
          await page.click(`button:has-text("${module}")`, { timeout: 3000 });
          await page.waitForTimeout(1000);
          
          const moduleWorking = await page.evaluate(() => 
            document.body.textContent && document.body.textContent.length > 500
          );
          
          workingModules.push({ module, working: moduleWorking });
          
        } catch (moduleError) {
          workingModules.push({ module, working: false, error: moduleError.message });
        }
      }
      
      console.log('📊 MÓDULOS FUNCIONAIS:');
      workingModules.forEach(result => {
        console.log(`  ${result.working ? '✅' : '❌'} ${result.module}: ${result.working ? 'OK' : 'Erro'}`);
      });
      
    } catch (error) {
      console.log('❌ Erro ao testar outros módulos:', error.message);
    }
    
    console.log('✅ Investigação profunda concluída');
  });
});
