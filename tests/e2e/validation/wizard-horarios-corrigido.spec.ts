import { test, expect } from '@playwright/test';

test.describe('Validação - Wizard Horários Corrigido', () => {
  
  test('Verificar se correção do work_schedule funcionou', async ({ page }) => {
    console.log('🔧 TESTANDO CORREÇÃO WORK_SCHEDULE');
    
    // Capturar logs específicos da correção
    const debugLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('Work schedule') || text.includes('Data selecionada') || text.includes('Dia da semana') || 
          text.includes('Profissional trabalha') || text.includes('Slots gerados')) {
        debugLogs.push(text);
        console.log(`[DEBUG] ${text}`);
      }
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Abrir wizard
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    await page.click('button:has-text("Novo Agendamento")');
    await page.waitForTimeout(3000);
    
    // Navegar até data/hora
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('✅ Chegou na etapa data/hora');
    
    // Testar com data de hoje (que sabemos que é dia útil)
    const today = new Date();
    const todayStr = today.toISOString().split('T')[0];
    
    console.log('📅 Testando com data de hoje:', todayStr);
    await page.fill('input[type="date"]', todayStr);
    await page.waitForTimeout(5000);
    
    // Verificar resultado
    const result = await page.evaluate(() => {
      const timeSlots = document.querySelectorAll('.bg-green-100, .bg-red-100');
      const availableSlots = document.querySelectorAll('.bg-green-100');
      const noTimeMessage = document.body.textContent?.includes('Nenhum horário disponível');
      const professionalNotWorking = document.body.textContent?.includes('Profissional não atende');
      
      return {
        timeSlots: timeSlots.length,
        availableSlots: availableSlots.length,
        noTimeMessage,
        professionalNotWorking
      };
    });
    
    console.log('📊 Resultado após correção:');
    console.log(`  🕐 Total slots: ${result.timeSlots}`);
    console.log(`  ✅ Disponíveis: ${result.availableSlots}`);
    console.log(`  ⚠️ Sem horários: ${result.noTimeMessage}`);
    console.log(`  🚫 Não atende: ${result.professionalNotWorking}`);
    
    // Mostrar logs de debug capturados
    console.log('📝 Logs de debug da correção:');
    debugLogs.forEach(log => console.log(`  ${log}`));
    
    if (result.availableSlots > 0) {
      console.log('🎉 SUCESSO! Horários disponíveis estão aparecendo!');
    } else {
      console.log('❌ Ainda há problema com os horários');
    }
    
    // Testar diferentes dias da semana
    const weekDays = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
    
    for (const dayName of weekDays.slice(0, 2)) { // Testar 2 dias
      const testDate = new Date();
      
      // Calcular próxima ocorrência deste dia
      const dayIndex = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'].indexOf(dayName);
      const daysUntilTarget = (dayIndex - testDate.getDay() + 7) % 7 || 7;
      testDate.setDate(testDate.getDate() + daysUntilTarget);
      
      const testDateStr = testDate.toISOString().split('T')[0];
      
      console.log(`📅 Testando ${dayName} (${testDateStr})...`);
      await page.fill('input[type="date"]', testDateStr);
      await page.waitForTimeout(3000);
      
      const dayResult = await page.evaluate(() => {
        return {
          availableSlots: document.querySelectorAll('.bg-green-100').length,
          noTimeMessage: document.body.textContent?.includes('Nenhum horário disponível')
        };
      });
      
      console.log(`  📊 ${dayName}: ${dayResult.availableSlots} slots, sem horários: ${dayResult.noTimeMessage}`);
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/wizard-horarios-debug-profundo.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug profundo concluído');
  });
  
});
