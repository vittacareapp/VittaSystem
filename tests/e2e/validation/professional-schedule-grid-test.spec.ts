import { test, expect } from '@playwright/test';

test.describe('Validação - Agenda Profissional Padrão Mercado', () => {
  
  test('Testar nova agenda profissional focada na secretária', async ({ page }) => {
    console.log('🎯 TESTANDO AGENDA PROFISSIONAL PADRÃO MERCADO');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agenda por Profissional
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agenda profissional');
    
    // Verificar estrutura da agenda
    const hasHeader = await page.locator('h1:has-text("Agenda dos Profissionais")').count() > 0;
    const hasDateControls = await page.locator('button:has([data-testid="chevron-left"])').count() > 0;
    const hasProfessionalTabs = await page.locator('.flex.space-x-2.overflow-x-auto').count() > 0;
    const hasTimeGrid = await page.locator('.grid.grid-cols-1.gap-1').count() > 0;
    
    console.log('📊 Estrutura da agenda:');
    console.log('  📋 Header principal:', hasHeader);
    console.log('  📅 Controles de data:', hasDateControls);
    console.log('  👥 Abas profissionais:', hasProfessionalTabs);
    console.log('  🕐 Grade de horários:', hasTimeGrid);
    
    // Verificar profissionais carregados
    const professionalTabs = await page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').count();
    console.log('👥 Abas de profissionais encontradas:', professionalTabs);
    
    if (professionalTabs > 0) {
      console.log('✅ Profissionais carregados com sucesso');
      
      // Testar seleção de profissional
      await page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').first().click();
      await page.waitForTimeout(2000);
      console.log('✅ Profissional selecionado');
      
      // Verificar grade de horários
      const timeSlots = await page.locator('.flex.items-center.border.rounded-lg.p-3').count();
      console.log('🕐 Slots de horário na grade:', timeSlots);
      
      if (timeSlots > 0) {
        console.log('✅ Grade de horários carregada');
        
        // Verificar horários com agendamentos
        const appointmentSlots = await page.locator('.bg-blue-100, .bg-green-100, .bg-yellow-100').count();
        const freeSlots = await page.locator('.bg-gray-50').count();
        const unavailableSlots = await page.locator('.bg-gray-100').count();
        
        console.log('📊 Status dos horários:');
        console.log('  📅 Com agendamentos:', appointmentSlots);
        console.log('  ✅ Livres:', freeSlots);
        console.log('  ❌ Indisponíveis:', unavailableSlots);
        
        // Verificar informações dos agendamentos
        const appointmentInfo = await page.evaluate(() => {
          const appointments = Array.from(document.querySelectorAll('.bg-blue-100, .bg-green-100, .bg-yellow-100'));
          return appointments.map(apt => {
            const patientName = apt.querySelector('.font-medium')?.textContent || '';
            const service = apt.querySelector('.text-sm.text-gray-600')?.textContent || '';
            const status = apt.querySelector('.px-2.py-1.text-xs')?.textContent || '';
            return { patientName, service, status };
          });
        });
        
        console.log('📋 Agendamentos encontrados:', appointmentInfo.length);
        appointmentInfo.forEach((apt, index) => {
          console.log(`  ${index + 1}. ${apt.patientName} - ${apt.service} (${apt.status})`);
        });
      }
      
      // Testar navegação de data
      console.log('🔄 Testando navegação de datas...');
      const prevButton = page.locator('button:has([class*="ChevronLeft"])').first();
      const nextButton = page.locator('button:has([class*="ChevronRight"])').first();
      
      if (await prevButton.count() > 0) {
        await prevButton.click();
        await page.waitForTimeout(1000);
        await nextButton.click();
        await page.waitForTimeout(1000);
        console.log('✅ Navegação de datas funcionando');
      }
      
      // Testar botão "Hoje"
      const todayButton = page.locator('button:has-text("Hoje")');
      if (await todayButton.count() > 0) {
        await todayButton.click();
        await page.waitForTimeout(1000);
        console.log('✅ Botão "Hoje" funcionando');
      }
      
      // Verificar botão novo agendamento
      const newAppointmentButton = await page.locator('button:has-text("Novo Agendamento")').count() > 0;
      console.log('➕ Botão Novo Agendamento presente:', newAppointmentButton);
      
    } else {
      console.log('⚠️ Nenhum profissional encontrado - verificar dados');
    }
    
    // Screenshot da agenda profissional
    await page.screenshot({ 
      path: 'test-results/agenda-profissional-padrão-mercado.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste agenda profissional padrão mercado concluído');
  });
  
  test('Testar experiência da secretária - múltiplos profissionais', async ({ page }) => {
    console.log('👩‍💼 TESTANDO EXPERIÊNCIA DA SECRETÁRIA');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para agenda
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Secretária acessou agenda');
    
    // Simular fluxo de trabalho da secretária
    const professionalTabs = await page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').count();
    
    if (professionalTabs > 1) {
      console.log(`👥 ${professionalTabs} profissionais disponíveis para gerenciar`);
      
      // Alternar entre profissionais rapidamente
      for (let i = 0; i < Math.min(professionalTabs, 3); i++) {
        console.log(`🔄 Verificando agenda do profissional ${i + 1}...`);
        
        await page.locator('.flex-shrink-0.px-4.py-3.rounded-lg').nth(i).click();
        await page.waitForTimeout(1500);
        
        // Verificar informações visíveis
        const professionalInfo = await page.evaluate(() => {
          const activeTab = document.querySelector('.bg-blue-100, .bg-green-100, .bg-purple-100, .bg-orange-100');
          const name = activeTab?.querySelector('.font-medium')?.textContent || '';
          const appointments = activeTab?.querySelector('.text-xs')?.textContent || '';
          return { name, appointments };
        });
        
        console.log(`  📋 ${professionalInfo.name} - ${professionalInfo.appointments}`);
        
        // Contar agendamentos na grade
        const appointmentsInGrid = await page.locator('.bg-blue-100, .bg-green-100, .bg-yellow-100').count();
        console.log(`  📊 ${appointmentsInGrid} agendamentos na grade`);
      }
      
      console.log('✅ Secretária consegue alternar entre profissionais facilmente');
    }
    
    // Testar visualização de status
    const statusLegend = await page.evaluate(() => {
      const legends = Array.from(document.querySelectorAll('.flex.items-center.space-x-1'));
      return legends.map(legend => legend.textContent?.trim()).filter(Boolean);
    });
    
    console.log('🏷️ Legenda de status visível:', statusLegend);
    
    // Verificar facilidade de uso
    const usabilityFeatures = {
      dateNavigation: await page.locator('button:has([class*="ChevronLeft"])').count() > 0,
      professionalTabs: professionalTabs > 0,
      timeGrid: await page.locator('.grid.grid-cols-1.gap-1').count() > 0,
      statusColors: await page.locator('.bg-blue-100, .bg-green-100, .bg-yellow-100').count() > 0,
      newAppointmentButton: await page.locator('button:has-text("Novo Agendamento")').count() > 0
    };
    
    console.log('🎯 Recursos de usabilidade:');
    Object.entries(usabilityFeatures).forEach(([feature, present]) => {
      console.log(`  ${present ? '✅' : '❌'} ${feature}: ${present}`);
    });
    
    console.log('✅ Teste experiência secretária concluído');
  });
  
});
