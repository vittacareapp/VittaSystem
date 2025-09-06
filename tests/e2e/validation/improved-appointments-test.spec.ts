import { test, expect } from '@playwright/test';

test.describe('Validação - Wizard Agendamento Melhorado', () => {
  
  test('Testar melhorias no wizard de agendamento', async ({ page }) => {
    console.log('🎯 TESTANDO MELHORIAS WIZARD AGENDAMENTO');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agendar
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para agendamentos');
    
    // ETAPA 1: Selecionar paciente
    console.log('👤 ETAPA 1: Selecionando paciente...');
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    // ETAPA 2: Selecionar profissional e verificar tipos
    console.log('👨‍⚕️ ETAPA 2: Verificando tipos de profissionais...');
    
    // Verificar se existem diferentes tipos de profissionais
    const professionalTypes = await page.evaluate(() => {
      const professionals = Array.from(document.querySelectorAll('.cursor-pointer:has(h4)'));
      return professionals.map(prof => {
        const badge = prof.querySelector('.bg-blue-100');
        return badge ? badge.textContent?.trim() : 'N/A';
      });
    });
    
    console.log('🏷️ Tipos de profissionais encontrados:', professionalTypes);
    
    // Selecionar um profissional específico (dentista)
    const dentistFound = await page.locator('text=dentist').first().isVisible();
    if (dentistFound) {
      await page.locator('.cursor-pointer:has(.bg-blue-100:has-text("dentist"))').first().click();
      await page.waitForTimeout(2000);
      console.log('✅ Dentista selecionado');
    } else {
      // Fallback: selecionar primeiro profissional
      await page.locator('.cursor-pointer:has(h4)').first().click();
      await page.waitForTimeout(2000);
      console.log('✅ Primeiro profissional selecionado');
    }
    
    // ETAPA 3: Testar busca de serviços
    console.log('🏥 ETAPA 3: Testando busca de serviços...');
    
    // Verificar se campo de busca existe
    const searchField = page.locator('input[placeholder*="Buscar serviços"]');
    const hasSearchField = await searchField.count() > 0;
    console.log('🔍 Campo de busca presente:', hasSearchField);
    
    if (hasSearchField) {
      // Contar serviços antes da busca
      const totalServices = await page.locator('.cursor-pointer:has(h4)').count();
      console.log('📊 Total de serviços:', totalServices);
      
      // Fazer uma busca
      await searchField.fill('consulta');
      await page.waitForTimeout(1000);
      
      // Contar serviços após busca
      const filteredServices = await page.locator('.cursor-pointer:has(h4)').count();
      console.log('📊 Serviços filtrados:', filteredServices);
      
      // Limpar busca
      await page.click('button:has-text("✕")');
      await page.waitForTimeout(1000);
      
      const servicesAfterClear = await page.locator('.cursor-pointer:has(h4)').count();
      console.log('📊 Serviços após limpar busca:', servicesAfterClear);
    }
    
    // Selecionar um serviço
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    console.log('✅ Serviço selecionado');
    
    // ETAPA 4: Selecionar data
    console.log('📅 ETAPA 4: Selecionando data...');
    
    // Selecionar data de amanhã
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateString = tomorrow.toISOString().split('T')[0];
    
    await page.fill('input[type="date"]', dateString);
    await page.waitForTimeout(3000); // Aguardar carregamento dos slots
    
    console.log('✅ Data selecionada:', dateString);
    
    // ETAPA 5: Verificar slots de horário melhorados
    console.log('🕐 ETAPA 5: Verificando slots de horário...');
    
    // Verificar se resumo de disponibilidade existe
    const availabilitySummary = await page.locator('.bg-blue-50').count() > 0;
    console.log('📊 Resumo de disponibilidade presente:', availabilitySummary);
    
    // Contar slots disponíveis e ocupados
    const availableSlots = await page.locator('.bg-green-100').count();
    const occupiedSlots = await page.locator('.bg-red-100').count();
    
    console.log('✅ Slots disponíveis:', availableSlots);
    console.log('❌ Slots ocupados:', occupiedSlots);
    
    // Verificar tooltips nos slots
    if (occupiedSlots > 0) {
      const firstOccupiedSlot = page.locator('.bg-red-100').first();
      const tooltip = await firstOccupiedSlot.getAttribute('title');
      console.log('💡 Tooltip slot ocupado:', tooltip);
    }
    
    // Selecionar um horário disponível se existir
    if (availableSlots > 0) {
      await page.locator('.bg-green-100').first().click();
      await page.waitForTimeout(1000);
      console.log('✅ Horário selecionado');
      
      // Verificar se botão confirmar apareceu
      const confirmButton = await page.locator('button:has-text("Confirmar")').count() > 0;
      console.log('🔘 Botão confirmar presente:', confirmButton);
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/wizard-agendamento-melhorado.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste wizard agendamento melhorado concluído');
  });
  
  test('Testar filtro de serviços por especialidade', async ({ page }) => {
    console.log('🔬 TESTANDO FILTRO DE SERVIÇOS POR ESPECIALIDADE');
    
    // Login e navegação
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    await page.click('text=Agendar');
    await page.waitForTimeout(3000);
    
    // Selecionar paciente
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    
    // Testar diferentes tipos de profissionais
    const professionals = await page.evaluate(() => {
      const profElements = Array.from(document.querySelectorAll('.cursor-pointer:has(h4)'));
      return profElements.map((prof, index) => {
        const name = prof.querySelector('h4')?.textContent || '';
        const badge = prof.querySelector('.bg-blue-100')?.textContent?.trim() || '';
        return { index, name, type: badge };
      });
    });
    
    console.log('👥 Profissionais disponíveis:', professionals);
    
    // Testar com diferentes tipos de profissionais
    for (const prof of professionals.slice(0, 3)) { // Testar primeiros 3
      console.log(`🧪 Testando ${prof.name} (${prof.type})...`);
      
      // Selecionar profissional
      await page.locator('.cursor-pointer:has(h4)').nth(prof.index).click();
      await page.waitForTimeout(2000);
      
      // Verificar serviços carregados
      const servicesCount = await page.locator('.cursor-pointer:has(h4)').count();
      const categoryBadge = await page.locator('.bg-gray-100').textContent();
      
      console.log(`  📊 Serviços: ${servicesCount}, Categoria: ${categoryBadge}`);
      
      // Voltar para seleção de profissional
      await page.click('text=← Voltar para seleção de profissional');
      await page.waitForTimeout(1000);
    }
    
    console.log('✅ Teste filtro por especialidade concluído');
  });
  
});
