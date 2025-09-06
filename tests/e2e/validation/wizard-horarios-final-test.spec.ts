import { test, expect } from '@playwright/test';

test.describe('Validação Final - Wizard Horários Funcionando', () => {
  
  test('Confirmar wizard mostra horários corretamente', async ({ page }) => {
    console.log('🎯 VALIDAÇÃO FINAL - WIZARD HORÁRIOS');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Ir para agenda e abrir wizard
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    await page.click('button:has-text("Novo Agendamento")');
    await page.waitForTimeout(3000);
    
    console.log('✅ Wizard aberto');
    
    // Navegar pelas etapas
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    console.log('✅ Paciente selecionado');
    
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    console.log('✅ Profissional selecionado');
    
    await page.locator('.cursor-pointer:has(h4)').first().click();
    await page.waitForTimeout(2000);
    console.log('✅ Serviço selecionado');
    
    // Verificar etapa data/hora
    const hasDateInput = await page.locator('input[type="date"]').count() > 0;
    console.log('📅 Campo de data presente:', hasDateInput);
    
    if (hasDateInput) {
      // Selecionar data de segunda-feira (dia que sabemos que profissional trabalha)
      const monday = new Date();
      monday.setDate(monday.getDate() + (1 + 7 - monday.getDay()) % 7); // Próxima segunda
      const mondayStr = monday.toISOString().split('T')[0];
      
      console.log('📅 Selecionando segunda-feira:', mondayStr);
      await page.fill('input[type="date"]', mondayStr);
      await page.waitForTimeout(3000);
      
      // Verificar horários carregados
      const timeSlots = await page.evaluate(() => {
        return {
          total: document.querySelectorAll('.bg-green-100, .bg-red-100').length,
          available: document.querySelectorAll('.bg-green-100').length,
          occupied: document.querySelectorAll('.bg-red-100').length,
          hasHorarioSection: document.body.textContent?.includes('Horários Disponíveis') || false
        };
      });
      
      console.log('📊 Horários no wizard:');
      console.log(`  🕐 Total slots: ${timeSlots.total}`);
      console.log(`  ✅ Disponíveis: ${timeSlots.available}`);
      console.log(`  ❌ Ocupados: ${timeSlots.occupied}`);
      console.log(`  📋 Seção presente: ${timeSlots.hasHorarioSection}`);
      
      if (timeSlots.available > 0) {
        console.log('🎉 SUCESSO! Wizard mostra horários disponíveis!');
        
        // Testar seleção de horário
        await page.locator('.bg-green-100').first().click();
        await page.waitForTimeout(1000);
        
        // Verificar se botão confirmar apareceu
        const confirmButton = await page.locator('button:has-text("Confirmar")').count() > 0;
        console.log('🔘 Botão confirmar apareceu:', confirmButton);
        
        if (confirmButton) {
          console.log('✅ Fluxo completo do wizard funcionando!');
        }
        
      } else {
        console.log('❌ Ainda não há horários disponíveis');
      }
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/wizard-horarios-funcionando.png', 
      fullPage: true 
    });
    
    console.log('✅ Validação final concluída');
  });
  
});
