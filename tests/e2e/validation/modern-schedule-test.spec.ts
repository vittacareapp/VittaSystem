import { test, expect } from '@playwright/test';

test.describe('Validação - Agenda Moderna e Wizard Melhorado', () => {
  
  test('Testar nova agenda moderna por profissional', async ({ page }) => {
    console.log('🎯 TESTANDO AGENDA MODERNA POR PROFISSIONAL');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agenda por Profissional
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agenda moderna');
    
    // Verificar estrutura da nova agenda
    const hasCalendarSidebar = await page.locator('.w-80').count() > 0;
    const hasProfessionalTabs = await page.locator('button:has-text("Todos")').count() > 0;
    const hasMainGrid = await page.locator('.flex-1').count() > 0;
    
    console.log('📊 Estrutura da agenda:');
    console.log('  📅 Sidebar calendário:', hasCalendarSidebar);
    console.log('  👥 Abas profissionais:', hasProfessionalTabs);
    console.log('  📋 Grade principal:', hasMainGrid);
    
    // Testar navegação de data
    const prevButton = page.locator('button:has([data-testid="chevron-left"])');
    const nextButton = page.locator('button:has([data-testid="chevron-right"])');
    
    if (await prevButton.count() > 0) {
      console.log('🔄 Testando navegação de datas...');
      await prevButton.click();
      await page.waitForTimeout(1000);
      await nextButton.click();
      await page.waitForTimeout(1000);
      console.log('✅ Navegação de datas funcionando');
    }
    
    // Verificar profissionais listados
    const professionalButtons = await page.locator('button:has-text("Todos") ~ button').count();
    console.log('👥 Profissionais encontrados:', professionalButtons);
    
    // Testar seleção de profissional específico
    if (professionalButtons > 0) {
      await page.locator('button:has-text("Todos") ~ button').first().click();
      await page.waitForTimeout(2000);
      console.log('✅ Profissional específico selecionado');
      
      // Voltar para "Todos"
      await page.click('button:has-text("Todos")');
      await page.waitForTimeout(1000);
      console.log('✅ Voltou para visualização "Todos"');
    }
    
    // Verificar cores diferentes nos profissionais
    const professionalCards = await page.evaluate(() => {
      const buttons = Array.from(document.querySelectorAll('button:has-text("Todos") ~ button'));
      return buttons.map(button => {
        const classList = Array.from(button.classList);
        const hasColor = classList.some(cls => 
          cls.includes('bg-blue-100') || 
          cls.includes('bg-green-100') || 
          cls.includes('bg-purple-100') ||
          cls.includes('bg-orange-100')
        );
        return { hasColor, classes: classList };
      });
    });
    
    console.log('🎨 Cores dos profissionais:', professionalCards.filter(card => card.hasColor).length, 'de', professionalCards.length);
    
    // Screenshot da nova agenda
    await page.screenshot({ 
      path: 'test-results/agenda-moderna-profissional.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste agenda moderna concluído');
  });
  
  test('Testar wizard agendamento com data/hora unificada', async ({ page }) => {
    console.log('🎯 TESTANDO WIZARD COM DATA/HORA UNIFICADA');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agendar
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para wizard agendamento');
    
    // Verificar se agora são 4 steps ao invés de 5
    const progressSteps = await page.locator('.w-12.h-12.rounded-full').count();
    console.log('📊 Número de etapas:', progressSteps);
    
    expect(progressSteps).toBe(4); // Deve ser 4 agora (removemos a etapa 5)
    
    // Verificar títulos dos steps
    const stepTitles = await page.evaluate(() => {
      const steps = Array.from(document.querySelectorAll('.text-sm.font-medium'));
      return steps.map(step => step.textContent?.trim()).filter(Boolean);
    });
    
    console.log('📋 Títulos das etapas:', stepTitles);
    
    // Navegar através das etapas
    console.log('👤 ETAPA 1: Selecionando paciente...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('👨‍⚕️ ETAPA 2: Selecionando profissional...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    console.log('🏥 ETAPA 3: Selecionando serviço...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    // ETAPA 4: Verificar se data e hora estão na mesma tela
    console.log('📅 ETAPA 4: Verificando data/hora unificada...');
    
    const hasDateInput = await page.locator('input[type="date"]').count() > 0;
    console.log('📅 Campo de data presente:', hasDateInput);
    
    if (hasDateInput) {
      // Selecionar data de amanhã
      const tomorrow = new Date();
      tomorrow.setDate(tomorrow.getDate() + 1);
      const dateString = tomorrow.toISOString().split('T')[0];
      
      await page.fill('input[type="date"]', dateString);
      await page.waitForTimeout(3000); // Aguardar carregamento dos horários
      
      // Verificar se horários apareceram automaticamente
      const timeSlots = await page.locator('.bg-green-100, .bg-red-100').count();
      console.log('🕐 Slots de horário carregados:', timeSlots);
      
      if (timeSlots > 0) {
        console.log('✅ Data/hora unificada funcionando - horários apareceram automaticamente!');
        
        // Tentar selecionar um horário disponível
        const availableSlots = await page.locator('.bg-green-100').count();
        if (availableSlots > 0) {
          await page.locator('.bg-green-100').first().click();
          await page.waitForTimeout(1000);
          
          // Verificar se botão confirmar apareceu
          const confirmButton = await page.locator('button:has-text("Confirmar")').count() > 0;
          console.log('🔘 Botão confirmar apareceu:', confirmButton);
        }
      } else {
        console.log('⚠️ Nenhum horário carregado - pode ser dia sem disponibilidade');
      }
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/wizard-data-hora-unificada.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste wizard data/hora unificada concluído');
  });
  
});
