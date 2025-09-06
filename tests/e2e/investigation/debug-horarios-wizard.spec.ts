import { test, expect } from '@playwright/test';

test.describe('Debug - Horários Wizard vs Agenda', () => {
  
  test('Investigar por que wizard não mostra horários', async ({ page }) => {
    console.log('🔍 DEBUG HORÁRIOS WIZARD VS AGENDA');
    
    // Capturar logs específicos
    const horarioLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('horário') || text.includes('slot') || text.includes('disponível') || text.includes('agenda')) {
        horarioLogs.push(text);
        console.log(`[HORARIOS] ${text}`);
      }
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // PASSO 1: Verificar agenda por profissional primeiro
    console.log('📅 VERIFICANDO AGENDA POR PROFISSIONAL...');
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    // Verificar horários na agenda
    const agendaTimeSlots = await page.evaluate(() => {
      const slots = document.querySelectorAll('.space-y-2 > div');
      let available = 0;
      let occupied = 0;
      
      slots.forEach(slot => {
        if (slot.textContent?.includes('Horário disponível')) {
          available++;
        } else if (slot.querySelector('.font-medium')) {
          occupied++;
        }
      });
      
      return { total: slots.length, available, occupied };
    });
    
    console.log('📊 Horários na agenda:');
    console.log(`  📋 Total slots: ${agendaTimeSlots.total}`);
    console.log(`  ✅ Disponíveis: ${agendaTimeSlots.available}`);
    console.log(`  📅 Ocupados: ${agendaTimeSlots.occupied}`);
    
    // PASSO 2: Testar wizard de agendamento
    console.log('🧙‍♂️ TESTANDO WIZARD DE AGENDAMENTO...');
    
    // Abrir wizard via botão Novo
    await page.click('button:has-text("Novo Agendamento")');
    await page.waitForTimeout(3000);
    
    console.log('✅ Wizard aberto');
    
    // Navegar pelo wizard até chegar nos horários
    console.log('👤 ETAPA 1: Selecionando paciente...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('👨‍⚕️ ETAPA 2: Selecionando profissional...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('🏥 ETAPA 3: Selecionando serviço...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('📅 ETAPA 4: Verificando data e horários...');
    
    // Verificar se chegou na etapa de data/hora
    const dateHourStep = await page.evaluate(() => {
      return {
        hasDateInput: !!document.querySelector('input[type="date"]'),
        dateInputValue: document.querySelector('input[type="date"]')?.value || '',
        hasHorarioSection: document.body.textContent?.includes('Horários Disponíveis') || false,
        timeSlots: document.querySelectorAll('.bg-green-100, .bg-red-100').length,
        noTimeMessage: document.body.textContent?.includes('Nenhum horário disponível') || false
      };
    });
    
    console.log('📊 Estado da etapa data/hora:', dateHourStep);
    
    if (dateHourStep.hasDateInput) {
      // Selecionar data de amanhã (mesmo dia testado na agenda)
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateString = tomorrow.toISOString().split('T')[0];
      
      console.log(`📅 Selecionando data: ${dateString}`);
      await page.fill('input[type="date"]', dateString);
      await page.waitForTimeout(5000); // Aguardar mais tempo para carregar horários
      
      // Verificar se horários carregaram
      const afterDateSelect = await page.evaluate(() => {
        return {
          timeSlots: document.querySelectorAll('.bg-green-100, .bg-red-100').length,
          availableSlots: document.querySelectorAll('.bg-green-100').length,
          occupiedSlots: document.querySelectorAll('.bg-red-100').length,
          noTimeMessage: document.body.textContent?.includes('Nenhum horário disponível') || false,
          professionalNotWorking: document.body.textContent?.includes('Profissional não atende') || false,
          hasHorarioSection: document.body.textContent?.includes('Horários Disponíveis') || false
        };
      });
      
      console.log('📊 Após selecionar data no wizard:');
      console.log(`  🕐 Total slots: ${afterDateSelect.timeSlots}`);
      console.log(`  ✅ Disponíveis: ${afterDateSelect.availableSlots}`);
      console.log(`  ❌ Ocupados: ${afterDateSelect.occupiedSlots}`);
      console.log(`  ⚠️ Sem horários: ${afterDateSelect.noTimeMessage}`);
      console.log(`  🚫 Não atende: ${afterDateSelect.professionalNotWorking}`);
      console.log(`  📋 Seção horários: ${afterDateSelect.hasHorarioSection}`);
      
      // Verificar dados do profissional selecionado
      const professionalData = await page.evaluate(() => {
        const resumo = document.querySelector('h4:has-text("Resumo do Agendamento")');
        if (resumo) {
          const professional = resumo.parentElement?.textContent || '';
          return professional;
        }
        return 'N/A';
      });
      
      console.log('👨‍⚕️ Dados do profissional no wizard:', professionalData);
      
    } else {
      console.log('❌ Campo de data não encontrado no wizard');
    }
    
    // Comparar com horários da agenda
    console.log('🔄 COMPARANDO COM AGENDA...');
    console.log(`Agenda tinha ${agendaTimeSlots.available} horários disponíveis`);
    console.log(`Wizard mostrou ${afterDateSelect?.availableSlots || 0} horários disponíveis`);
    
    if (agendaTimeSlots.available > 0 && (afterDateSelect?.availableSlots || 0) === 0) {
      console.log('❌ PROBLEMA CONFIRMADO: Agenda tem horários, wizard não mostra');
    } else {
      console.log('✅ Horários sincronizados entre agenda e wizard');
    }
    
    // Logs específicos capturados
    console.log('📝 Logs de horários capturados:');
    horarioLogs.forEach(log => console.log(`  ${log}`));
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/debug-horarios-wizard-vs-agenda.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug horários concluído');
  });
  
});
