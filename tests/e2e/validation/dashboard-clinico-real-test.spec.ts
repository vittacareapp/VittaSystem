import { test, expect } from '@playwright/test';

test.describe('Validação - Dashboard Clínico Real', () => {
  
  test('Testar novo dashboard clínico com métricas reais', async ({ page }) => {
    console.log('🎯 TESTANDO DASHBOARD CLÍNICO REAL');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Dashboard Clínico
    await page.click('text=Dashboard Clínico');
    await page.waitForTimeout(5000);
    
    console.log('✅ Navegou para Dashboard Clínico');
    
    // Verificar estrutura do novo dashboard
    const dashboardStructure = await page.evaluate(() => {
      return {
        hasTitle: document.body.textContent?.includes('Dashboard de Gestão Clínica') || false,
        hasDescription: document.body.textContent?.includes('Performance, crescimento e métricas') || false,
        hasKPIs: document.querySelectorAll('.bg-white.p-6.rounded-xl').length,
        hasPerformanceSection: document.body.textContent?.includes('Performance dos Profissionais') || false,
        hasTopServices: document.body.textContent?.includes('Top 10 Serviços') || false,
        hasTopClients: document.body.textContent?.includes('Clientes VIP') || false,
        hasAlerts: document.body.textContent?.includes('Alertas de Gestão') || false,
        hasQuotes: document.body.textContent?.includes('Orçamentos') || false,
        hasMonthlyStats: document.body.textContent?.includes('Estatísticas do Mês') || false
      };
    });
    
    console.log('📊 Estrutura do Dashboard Clínico:');
    console.log('  📋 Título moderno:', dashboardStructure.hasTitle);
    console.log('  📝 Descrição gestão:', dashboardStructure.hasDescription);
    console.log('  📈 KPIs principais:', dashboardStructure.hasKPIs);
    console.log('  👨‍⚕️ Performance profissionais:', dashboardStructure.hasPerformanceSection);
    console.log('  🏥 Top serviços:', dashboardStructure.hasTopServices);
    console.log('  👑 Clientes VIP:', dashboardStructure.hasTopClients);
    console.log('  🚨 Alertas gestão:', dashboardStructure.hasAlerts);
    console.log('  💰 Orçamentos:', dashboardStructure.hasQuotes);
    console.log('  📊 Estatísticas mês:', dashboardStructure.hasMonthlyStats);
    
    // Verificar métricas específicas
    const metricsData = await page.evaluate(() => {
      const kpiCards = document.querySelectorAll('.bg-white.p-6.rounded-xl');
      const metrics = [];
      
      kpiCards.forEach(card => {
        const title = card.querySelector('.text-sm.font-medium')?.textContent || '';
        const value = card.querySelector('.text-2xl.font-bold')?.textContent || '';
        const subtitle = card.querySelector('.text-xs.text-gray-500')?.textContent || '';
        
        if (title && value) {
          metrics.push({ title, value, subtitle });
        }
      });
      
      return metrics;
    });
    
    console.log('📊 Métricas encontradas:');
    metricsData.forEach((metric, index) => {
      console.log(`  ${index + 1}. ${metric.title}: ${metric.value} (${metric.subtitle})`);
    });
    
    // Verificar se há dados reais (não mock)
    const hasRealData = metricsData.some(metric => 
      !metric.value.includes('1250') && // Não é o mock de 1250 pacientes
      !metric.value.includes('18') && // Não é o mock de 18 consultas
      parseInt(metric.value) > 0 // Tem dados reais
    );
    
    console.log('✅ Dashboard tem dados reais:', hasRealData);
    
    // Verificar seções específicas
    if (dashboardStructure.hasPerformanceSection) {
      const performanceItems = await page.evaluate(() => {
        return document.querySelectorAll('.bg-gray-50.rounded-lg').length;
      });
      console.log('👨‍⚕️ Itens de performance encontrados:', performanceItems);
    }
    
    if (dashboardStructure.hasTopServices) {
      const serviceItems = await page.evaluate(() => {
        const serviceSection = Array.from(document.querySelectorAll('h3')).find(h3 => 
          h3.textContent?.includes('Top 10 Serviços')
        );
        if (serviceSection) {
          const container = serviceSection.closest('.bg-white');
          return container ? container.querySelectorAll('.flex.items-center.justify-between').length : 0;
        }
        return 0;
      });
      console.log('🏥 Serviços top encontrados:', serviceItems);
    }
    
    // Screenshot do novo dashboard
    await page.screenshot({ 
      path: 'test-results/dashboard-clinico-gestao-real.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste Dashboard Clínico Real concluído');
  });
  
});
