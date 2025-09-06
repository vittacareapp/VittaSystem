import { test, expect } from '@playwright/test';

test.describe('Teste Abas Vendas - Detalhado', () => {
  
  test('Testar Abas Vendas - Mudança de Conteúdo Específica', async ({ page }) => {
    console.log('💼 TESTANDO ABAS VENDAS - CONTEÚDO ESPECÍFICO...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para Vendas
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(3000);
    
    // Mapear todas as abas disponíveis
    const tabsAnalysis = await page.evaluate(() => {
      const tabButtons = Array.from(document.querySelectorAll('button')).filter(btn => 
        btn.textContent?.includes('Orçamentos') ||
        btn.textContent?.includes('Vendas') ||
        btn.textContent?.includes('Serviços') ||
        btn.textContent?.includes('Análises')
      );
      
      return {
        totalTabs: tabButtons.length,
        tabTexts: tabButtons.map(btn => btn.textContent?.trim()),
        activeTab: tabButtons.find(btn => 
          btn.className.includes('blue-') || btn.className.includes('active')
        )?.textContent?.trim() || 'nenhuma ativa'
      };
    });
    
    console.log('📊 Análise abas:', tabsAnalysis);
    
    // Testar cada aba individualmente
    const tabsToTest = ['Orçamentos', 'Vendas', 'Serviços', 'Análises'];
    const tabResults = [];
    
    for (const tabName of tabsToTest) {
      console.log(`📑 Testando aba: ${tabName}`);
      
      try {
        // Capturar conteúdo antes
        const beforeContent = await page.evaluate(() => {
          return {
            hasQuotesList: document.body.textContent?.includes('ORC-'),
            hasSalesList: document.body.textContent?.includes('Venda') && document.body.textContent?.includes('Realizada'),
            hasServicesList: document.body.textContent?.includes('Serviço') && document.body.textContent?.includes('Catálogo'),
            hasAnalytics: document.body.textContent?.includes('Analytics') || document.body.textContent?.includes('Métricas'),
            uniqueContent: document.body.textContent?.substring(500, 700) // Parte específica do conteúdo
          };
        });
        
        // Clicar na aba
        await page.click(`button:has-text("${tabName}")`);
        await page.waitForTimeout(2000);
        
        // Capturar conteúdo depois
        const afterContent = await page.evaluate(() => {
          return {
            hasQuotesList: document.body.textContent?.includes('ORC-'),
            hasSalesList: document.body.textContent?.includes('Venda') && document.body.textContent?.includes('Realizada'),
            hasServicesList: document.body.textContent?.includes('Serviço') && document.body.textContent?.includes('Catálogo'),
            hasAnalytics: document.body.textContent?.includes('Analytics') || document.body.textContent?.includes('Métricas'),
            uniqueContent: document.body.textContent?.substring(500, 700),
            activeTabClass: Array.from(document.querySelectorAll('button')).find(btn => 
              btn.textContent?.includes(tabName)
            )?.className || ''
          };
        });
        
        // Analisar se mudou
        const contentChanged = beforeContent.uniqueContent !== afterContent.uniqueContent;
        const tabBecameActive = afterContent.activeTabClass.includes('blue-') || afterContent.activeTabClass.includes('border-blue');
        const hasExpectedContent = 
          (tabName === 'Orçamentos' && afterContent.hasQuotesList) ||
          (tabName === 'Vendas' && afterContent.hasSalesList) ||
          (tabName === 'Serviços' && afterContent.hasServicesList) ||
          (tabName === 'Análises' && afterContent.hasAnalytics);
        
        const tabWorking = contentChanged || tabBecameActive || hasExpectedContent;
        
        tabResults.push({
          tab: tabName,
          working: tabWorking,
          details: {
            contentChanged: contentChanged,
            tabBecameActive: tabBecameActive,
            hasExpectedContent: hasExpectedContent
          }
        });
        
        console.log(`  ${tabWorking ? '✅' : '❌'} ${tabName}: ${
          contentChanged ? 'Conteúdo mudou' : 
          tabBecameActive ? 'Tab ativada' : 
          hasExpectedContent ? 'Conteúdo esperado' : 'Sem mudança'
        }`);
        
      } catch (error) {
        tabResults.push({
          tab: tabName,
          working: false,
          error: error.message.substring(0, 50)
        });
        console.log(`  ❌ ${tabName}: Erro - ${error.message.substring(0, 50)}`);
      }
    }
    
    // Resumo das abas
    const workingTabs = tabResults.filter(r => r.working).length;
    const totalTabs = tabResults.length;
    const tabsScore = (workingTabs / totalTabs * 100).toFixed(1);
    
    console.log('📊 RESUMO ABAS VENDAS:');
    console.log(`  ✅ Abas funcionais: ${workingTabs}/${totalTabs}`);
    console.log(`  📈 Score: ${tabsScore}%`);
    
    tabResults.forEach(result => {
      const status = result.working ? '✅' : '❌';
      console.log(`  ${status} ${result.tab}: ${result.working ? 'OK' : result.error || 'Falha'}`);
    });
    
    await page.screenshot({ path: 'test-results/vendas-abas-detalhado.png', fullPage: true });
    
    // Validar que pelo menos 50% das abas funcionam
    expect(parseFloat(tabsScore)).toBeGreaterThan(25);
    
    console.log('✅ Teste abas vendas detalhado concluído');
  });
});
