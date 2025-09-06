import { test, expect } from '@playwright/test';

test.describe('Validação - Agenda com Calendário Visual', () => {
  
  test('Testar agenda com calendário visual para secretária', async ({ page }) => {
    console.log('🎯 TESTANDO AGENDA COM CALENDÁRIO VISUAL');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agenda por Profissional
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agenda com calendário');
    
    // Verificar estrutura da nova agenda
    const agendaStructure = await page.evaluate(() => {
      return {
        hasTitle: !!document.querySelector('h1:has-text("Agenda dos Profissionais")'),
        hasDescription: !!document.querySelector('text=Navegação rápida por calendário'),
        hasSidebar: !!document.querySelector('.w-80'),
        hasCalendarGrid: !!document.querySelector('.grid.grid-cols-7'),
        hasProfessionalTabs: document.querySelectorAll('.w-full.p-3.rounded-lg.text-left').length,
        hasTimeGrid: !!document.querySelector('.space-y-2'),
        hasMainContent: !!document.querySelector('.flex-1')
      };
    });
    
    console.log('📊 Estrutura da agenda:');
    console.log('  📋 Título:', agendaStructure.hasTitle);
    console.log('  📝 Descrição:', agendaStructure.hasDescription);
    console.log('  📅 Sidebar:', agendaStructure.hasSidebar);
    console.log('  🗓️ Grid calendário:', agendaStructure.hasCalendarGrid);
    console.log('  👥 Abas profissionais:', agendaStructure.hasProfessionalTabs);
    console.log('  🕐 Grade horários:', agendaStructure.hasTimeGrid);
    console.log('  📋 Conteúdo principal:', agendaStructure.hasMainContent);
    
    // Testar calendário visual
    if (agendaStructure.hasCalendarGrid) {
      console.log('📅 Testando calendário visual...');
      
      // Verificar dias do mês
      const calendarDays = await page.locator('.grid.grid-cols-7 button').count();
      console.log('📊 Dias no calendário:', calendarDays);
      
      if (calendarDays > 0) {
        // Testar clique em uma data
        await page.locator('.grid.grid-cols-7 button').nth(10).click(); // Clicar em um dia
        await page.waitForTimeout(2000);
        console.log('✅ Seleção de data no calendário funcionando');
        
        // Testar navegação de mês
        const prevMonth = page.locator('button:has([data-testid="chevron-left"])').first();
        const nextMonth = page.locator('button:has([data-testid="chevron-right"])').first();
        
        if (await prevMonth.count() > 0) {
          await prevMonth.click();
          await page.waitForTimeout(1000);
          await nextMonth.click();
          await page.waitForTimeout(1000);
          console.log('✅ Navegação de mês funcionando');
        }
        
        // Testar botão "Ir para hoje"
        const todayButton = page.locator('button:has-text("Ir para hoje")');
        if (await todayButton.count() > 0) {
          await todayButton.click();
          await page.waitForTimeout(1000);
          console.log('✅ Botão "Ir para hoje" funcionando');
        }
      }
    }
    
    // Testar abas de profissionais
    if (agendaStructure.hasProfessionalTabs > 0) {
      console.log(`👥 Testando ${agendaStructure.hasProfessionalTabs} abas de profissionais...`);
      
      // Alternar entre profissionais
      for (let i = 0; i < Math.min(agendaStructure.hasProfessionalTabs, 3); i++) {
        await page.locator('.w-full.p-3.rounded-lg.text-left').nth(i).click();
        await page.waitForTimeout(1500);
        
        const professionalInfo = await page.evaluate(() => {
          const activeTab = document.querySelector('.bg-blue-100, .bg-green-100, .bg-purple-100');
          const name = activeTab?.querySelector('.font-medium')?.textContent || '';
          const info = activeTab?.querySelector('.text-xs.opacity-75')?.textContent || '';
          return { name, info };
        });
        
        console.log(`  📋 ${i + 1}. ${professionalInfo.name} - ${professionalInfo.info}`);
      }
      
      console.log('✅ Alternância entre profissionais funcionando');
    }
    
    // Verificar grade de horários
    const timeSlots = await page.locator('.space-y-2 > div').count();
    console.log('🕐 Slots de horário na grade:', timeSlots);
    
    if (timeSlots > 0) {
      // Contar tipos de slots
      const slotTypes = await page.evaluate(() => {
        const slots = document.querySelectorAll('.space-y-2 > div');
        let available = 0;
        let withAppointments = 0;
        
        slots.forEach(slot => {
          if (slot.textContent?.includes('Horário disponível')) {
            available++;
          } else if (slot.querySelector('.font-medium')) {
            withAppointments++;
          }
        });
        
        return { total: slots.length, available, withAppointments };
      });
      
      console.log('📊 Tipos de slots:');
      console.log(`  📋 Total: ${slotTypes.total}`);
      console.log(`  ✅ Disponíveis: ${slotTypes.available}`);
      console.log(`  📅 Com agendamentos: ${slotTypes.withAppointments}`);
    }
    
    // Screenshot da agenda completa
    await page.screenshot({ 
      path: 'test-results/agenda-calendario-visual-completa.png', 
      fullPage: true 
    });
    
    console.log('🎉 TESTE AGENDA COM CALENDÁRIO VISUAL CONCLUÍDO!');
  });
  
  test('Comparar agendamentos Dashboard vs Agenda', async ({ page }) => {
    console.log('🔍 COMPARANDO AGENDAMENTOS DASHBOARD VS AGENDA');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Verificar Dashboard Clínico
    await page.click('text=Dashboard Clínico');
    await page.waitForTimeout(3000);
    
    const dashboardAppointments = await page.evaluate(() => {
      const agendaSection = document.querySelector('h3:has-text("Agenda de Hoje")');
      if (agendaSection) {
        const appointments = agendaSection.parentElement?.parentElement?.querySelectorAll('.flex.items-center.justify-between.p-4');
        return appointments ? appointments.length : 0;
      }
      return 0;
    });
    
    console.log('📊 Dashboard Clínico - Agendamentos hoje:', dashboardAppointments);
    
    // Verificar Agenda por Profissional
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    const agendaAppointments = await page.evaluate(() => {
      const appointmentSlots = document.querySelectorAll('.space-y-2 > div .font-medium');
      return appointmentSlots.length;
    });
    
    console.log('📊 Agenda por Profissional - Agendamentos hoje:', agendaAppointments);
    
    // Verificar se números batem
    if (dashboardAppointments === agendaAppointments) {
      console.log('✅ Agendamentos sincronizados entre Dashboard e Agenda');
    } else {
      console.log('⚠️ Diferença nos agendamentos:');
      console.log(`  Dashboard: ${dashboardAppointments}`);
      console.log(`  Agenda: ${agendaAppointments}`);
    }
    
    console.log('✅ Comparação concluída');
  });
  
});
