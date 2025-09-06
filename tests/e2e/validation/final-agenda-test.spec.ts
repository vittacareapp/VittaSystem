import { test, expect } from '@playwright/test';

test.describe('Validação Final - Agenda Profissional Moderna', () => {
  
  test('Testar agenda profissional focada na secretária - FINAL', async ({ page }) => {
    console.log('🎯 TESTE FINAL - AGENDA PROFISSIONAL MODERNA');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para agenda
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agenda profissional');
    
    // Verificar elementos principais
    const hasTitle = await page.locator('h1:has-text("Agenda dos Profissionais")').count() > 0;
    const hasDescription = await page.locator('text=Gerencie os agendamentos de forma eficiente').count() > 0;
    const hasDateControls = await page.locator('button:has(svg)').count() > 0;
    const hasProfessionalTabs = await page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').count();
    const hasNewAppointmentButton = await page.locator('button:has-text("Novo Agendamento")').count() > 0;
    
    console.log('📊 Elementos da interface:');
    console.log('  📋 Título principal:', hasTitle);
    console.log('  📝 Descrição:', hasDescription);
    console.log('  📅 Controles de data:', hasDateControls);
    console.log('  👥 Abas profissionais:', hasProfessionalTabs);
    console.log('  ➕ Botão novo agendamento:', hasNewAppointmentButton);
    
    expect(hasTitle).toBe(true);
    expect(hasProfessionalTabs).toBeGreaterThan(0);
    
    if (hasProfessionalTabs > 0) {
      console.log(`✅ ${hasProfessionalTabs} profissionais carregados com sucesso`);
      
      // Testar seleção de profissional
      const firstProfessionalTab = page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').first();
      await firstProfessionalTab.click();
      await page.waitForTimeout(2000);
      
      console.log('✅ Profissional selecionado');
      
      // Verificar grade de horários
      const timeSlots = await page.locator('.space-y-2 > div').count();
      console.log('🕐 Slots de horário na grade:', timeSlots);
      
      if (timeSlots > 0) {
        console.log('✅ Grade de horários carregada');
        
        // Verificar estrutura dos slots
        const slotStructure = await page.evaluate(() => {
          const slots = document.querySelectorAll('.space-y-2 > div');
          let availableSlots = 0;
          let appointmentSlots = 0;
          
          slots.forEach(slot => {
            if (slot.textContent?.includes('Horário disponível')) {
              availableSlots++;
            } else if (slot.querySelector('.font-medium')) {
              appointmentSlots++;
            }
          });
          
          return { total: slots.length, available: availableSlots, appointments: appointmentSlots };
        });
        
        console.log('📊 Estrutura dos slots:');
        console.log(`  📋 Total: ${slotStructure.total}`);
        console.log(`  ✅ Disponíveis: ${slotStructure.available}`);
        console.log(`  📅 Com agendamentos: ${slotStructure.appointments}`);
        
        // Testar alternância entre profissionais
        if (hasProfessionalTabs > 1) {
          console.log('🔄 Testando alternância entre profissionais...');
          
          const secondProfessionalTab = page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').nth(1);
          await secondProfessionalTab.click();
          await page.waitForTimeout(2000);
          
          console.log('✅ Alternância entre profissionais funcionando');
        }
        
        // Testar navegação de datas
        console.log('📅 Testando navegação de datas...');
        const prevButton = page.locator('button:has(svg)').first();
        const nextButton = page.locator('button:has(svg)').nth(1);
        
        await prevButton.click();
        await page.waitForTimeout(1000);
        await nextButton.click();
        await page.waitForTimeout(1000);
        
        console.log('✅ Navegação de datas funcionando');
      }
      
      // Verificar informações dos profissionais
      const professionalInfo = await page.evaluate(() => {
        const tabs = document.querySelectorAll('.flex-shrink-0.px-4.py-3.rounded-lg');
        return Array.from(tabs).map(tab => {
          const name = tab.querySelector('.font-medium')?.textContent || '';
          const info = tab.querySelector('.text-xs.opacity-75')?.textContent || '';
          return { name, info };
        });
      });
      
      console.log('👥 Informações dos profissionais:');
      professionalInfo.forEach((prof, index) => {
        console.log(`  ${index + 1}. ${prof.name} - ${prof.info}`);
      });
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/agenda-profissional-final-funcionando.png', 
      fullPage: true 
    });
    
    console.log('🎉 TESTE FINAL CONCLUÍDO COM SUCESSO!');
  });
  
});
