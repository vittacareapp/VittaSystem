import { test, expect } from '@playwright/test';

test.describe('Validação - Botão Novo Agendamento', () => {
  
  test('Testar botão Novo Agendamento na agenda', async ({ page }) => {
    console.log('🎯 TESTANDO BOTÃO NOVO AGENDAMENTO');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Agenda por Profissional
    await page.click('text=Agenda por Profissional');
    await page.waitForTimeout(3000);
    
    console.log('✅ Na agenda por profissional');
    
    // Verificar se botão Novo Agendamento existe
    const newAppointmentButton = page.locator('button:has-text("Novo Agendamento")');
    const buttonExists = await newAppointmentButton.count() > 0;
    
    console.log('➕ Botão "Novo Agendamento" encontrado:', buttonExists);
    
    if (buttonExists) {
      console.log('🖱️ Clicando no botão Novo Agendamento...');
      
      // Clicar no botão
      await newAppointmentButton.click();
      await page.waitForTimeout(3000);
      
      // Verificar se modal abriu
      const modalOpened = await page.locator('.fixed.inset-0').count() > 0;
      console.log('📋 Modal do wizard abriu:', modalOpened);
      
      if (modalOpened) {
        // Verificar conteúdo do wizard
        const wizardContent = await page.evaluate(() => {
          const modal = document.querySelector('.fixed.inset-0');
          if (modal) {
            const title = modal.querySelector('h3')?.textContent || '';
            const hasSteps = modal.querySelectorAll('.w-12.h-12.rounded-full').length;
            const hasPatientStep = modal.textContent?.includes('1. Selecione o Paciente') || false;
            const hasProfessionalStep = modal.textContent?.includes('2. Selecione o Profissional') || false;
            const hasServiceStep = modal.textContent?.includes('3. Selecione o Serviço') || false;
            const hasDateStep = modal.textContent?.includes('4. Selecione Data') || false;
            
            return { 
              title, 
              hasSteps, 
              hasPatientStep, 
              hasProfessionalStep, 
              hasServiceStep, 
              hasDateStep 
            };
          }
          return null;
        });
        
        console.log('📊 Conteúdo do wizard:', wizardContent);
        
        if (wizardContent && wizardContent.hasSteps > 0) {
          console.log('✅ Wizard de agendamento carregado corretamente!');
          console.log(`  📋 Título: ${wizardContent.title}`);
          console.log(`  📊 Steps: ${wizardContent.hasSteps}`);
          console.log(`  👤 Etapa paciente: ${wizardContent.hasPatientStep}`);
          console.log(`  👨‍⚕️ Etapa profissional: ${wizardContent.hasProfessionalStep}`);
          console.log(`  🏥 Etapa serviço: ${wizardContent.hasServiceStep}`);
          console.log(`  📅 Etapa data: ${wizardContent.hasDateStep}`);
          
          // Testar fluxo básico do wizard
          console.log('🧪 Testando fluxo básico do wizard...');
          
          // Verificar se há pacientes para selecionar
          const patientsCount = await page.locator('.cursor-pointer:has(h4)').count();
          console.log('👥 Pacientes disponíveis no wizard:', patientsCount);
          
          if (patientsCount > 0) {
            // Selecionar primeiro paciente
            await page.locator('.cursor-pointer:has(h4)').first().click();
            await page.waitForTimeout(2000);
            
            console.log('✅ Paciente selecionado no wizard');
            
            // Verificar se avançou para próxima etapa
            const step2Active = await page.locator('.bg-blue-500').nth(1).isVisible();
            console.log('📊 Avançou para etapa 2:', step2Active);
          }
          
          // Fechar modal
          const closeButton = page.locator('button:has-text("✕")');
          if (await closeButton.count() > 0) {
            await closeButton.click();
            await page.waitForTimeout(1000);
            console.log('✅ Modal fechado');
          }
          
        } else {
          console.log('❌ Wizard não carregou corretamente');
        }
        
      } else {
        console.log('❌ PROBLEMA: Modal não abriu');
      }
      
    } else {
      console.log('❌ PROBLEMA: Botão Novo Agendamento não encontrado');
      
      // Verificar todos os botões disponíveis
      const allButtons = await page.evaluate(() => {
        const buttons = document.querySelectorAll('button');
        return Array.from(buttons).map(btn => btn.textContent?.trim() || '').filter(Boolean);
      });
      
      console.log('🔍 Todos os botões encontrados:', allButtons.slice(0, 10));
    }
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/botao-novo-agendamento-teste.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste botão Novo Agendamento concluído');
  });
  
});
