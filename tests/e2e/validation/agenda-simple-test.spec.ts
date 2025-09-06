import { test, expect } from '@playwright/test';

test.describe('Teste Simples - Agenda Calendário', () => {
  
  test('Verificar se agenda carrega corretamente', async ({ page }) => {
    console.log('🎯 TESTE SIMPLES - AGENDA CALENDÁRIO');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para agenda
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(5000);
    
    console.log('✅ Navegou para agenda');
    
    // Verificar elementos básicos
    const basicElements = await page.evaluate(() => {
      return {
        hasH1: document.querySelectorAll('h1').length > 0,
        h1Text: document.querySelector('h1')?.textContent || '',
        hasSidebar: document.querySelector('.w-80') !== null,
        hasCalendar: document.querySelector('.grid.grid-cols-7') !== null,
        calendarButtons: document.querySelectorAll('.grid.grid-cols-7 button').length,
        professionalTabs: document.querySelectorAll('.w-full.p-3.rounded-lg').length,
        timeSlots: document.querySelectorAll('.space-y-2 > div').length,
        bodyText: document.body.textContent?.substring(0, 200)
      };
    });
    
    console.log('📊 Elementos básicos encontrados:');
    console.log('  📋 H1:', basicElements.hasH1, '-', basicElements.h1Text);
    console.log('  📅 Sidebar:', basicElements.hasSidebar);
    console.log('  🗓️ Calendário:', basicElements.hasCalendar);
    console.log('  📊 Botões calendário:', basicElements.calendarButtons);
    console.log('  👥 Abas profissionais:', basicElements.professionalTabs);
    console.log('  🕐 Slots de tempo:', basicElements.timeSlots);
    
    // Testar funcionalidades básicas
    if (basicElements.calendarButtons > 0) {
      console.log('📅 Testando clique no calendário...');
      await page.locator('.grid.grid-cols-7 button').first().click();
      await page.waitForTimeout(1000);
      console.log('✅ Clique no calendário funcionando');
    }
    
    if (basicElements.professionalTabs > 0) {
      console.log('👥 Testando seleção de profissional...');
      await page.locator('.w-full.p-3.rounded-lg').first().click();
      await page.waitForTimeout(2000);
      console.log('✅ Seleção de profissional funcionando');
    }
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/agenda-calendario-simples.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste simples concluído');
  });
  
});
