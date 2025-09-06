import { test, expect } from '@playwright/test';

test.describe('Investigação - Interface Edição Profissional', () => {
  
  test('Testar interface de edição de profissional', async ({ page }) => {
    console.log('🔍 INVESTIGANDO INTERFACE EDIÇÃO PROFISSIONAL');
    
    // Capturar erros
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Profissionais
    await page.click('text=Profissionais');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para gestão de profissionais');
    
    // Verificar se lista de profissionais carregou
    const professionalsCount = await page.locator('tbody tr').count();
    console.log('👥 Profissionais na lista:', professionalsCount);
    
    if (professionalsCount > 0) {
      // Tentar clicar no botão de editar do primeiro profissional
      const editButton = page.locator('button:has([data-testid="edit-icon"]), button:has(svg)').first();
      const hasEditButton = await editButton.count() > 0;
      
      console.log('✏️ Botão editar encontrado:', hasEditButton);
      
      if (hasEditButton) {
        console.log('🖱️ Clicando no botão editar...');
        await editButton.click();
        await page.waitForTimeout(3000);
        
        // Verificar se modal de edição abriu
        const modal = await page.locator('.fixed, [role="dialog"], .modal').count() > 0;
        const modalContent = await page.locator('h2, h3').count() > 0;
        
        console.log('📋 Modal de edição abriu:', modal);
        console.log('📝 Conteúdo do modal presente:', modalContent);
        
        if (modal) {
          // Verificar campos do formulário
          const formFields = await page.evaluate(() => {
            const inputs = document.querySelectorAll('input, select, textarea');
            return {
              totalInputs: inputs.length,
              hasName: !!document.querySelector('input[placeholder*="nome"], input[id*="name"]'),
              hasEmail: !!document.querySelector('input[type="email"]'),
              hasCPF: !!document.querySelector('input[placeholder*="CPF"], input[id*="cpf"]'),
              hasPhone: !!document.querySelector('input[placeholder*="telefone"], input[id*="phone"]'),
              hasType: !!document.querySelector('select'),
              hasSchedule: !!document.querySelector('input[type="time"]')
            };
          });
          
          console.log('📊 Campos do formulário:');
          console.log(`  📝 Total inputs: ${formFields.totalInputs}`);
          console.log(`  👤 Campo nome: ${formFields.hasName}`);
          console.log(`  📧 Campo email: ${formFields.hasEmail}`);
          console.log(`  🆔 Campo CPF: ${formFields.hasCPF}`);
          console.log(`  📱 Campo telefone: ${formFields.hasPhone}`);
          console.log(`  🏷️ Campo tipo: ${formFields.hasType}`);
          console.log(`  ⏰ Campo horário: ${formFields.hasSchedule}`);
          
          // Verificar se há erros visuais
          const hasErrors = await page.locator('.text-red-500, .border-red-500, .bg-red-100').count() > 0;
          console.log('🚨 Erros visuais na interface:', hasErrors);
          
          // Tentar fechar modal
          const closeButton = page.locator('button:has-text("Cancelar"), button:has-text("Fechar"), button:has([data-testid="close"])');
          if (await closeButton.count() > 0) {
            await closeButton.first().click();
            console.log('✅ Modal fechado com sucesso');
          }
          
        } else {
          console.log('❌ PROBLEMA: Modal de edição não abriu');
          
          // Debug do clique
          const debugInfo = await page.evaluate(() => {
            const editButtons = document.querySelectorAll('button:has(svg)');
            return {
              totalEditButtons: editButtons.length,
              firstButtonText: editButtons[0]?.textContent || '',
              firstButtonClasses: editButtons[0] ? Array.from(editButtons[0].classList) : []
            };
          });
          
          console.log('🔍 Debug botões editar:', debugInfo);
        }
        
      } else {
        console.log('❌ PROBLEMA: Botão editar não encontrado');
        
        // Verificar estrutura da tabela
        const tableStructure = await page.evaluate(() => {
          const rows = document.querySelectorAll('tbody tr');
          const firstRow = rows[0];
          return {
            totalRows: rows.length,
            firstRowCells: firstRow ? firstRow.querySelectorAll('td').length : 0,
            firstRowContent: firstRow ? firstRow.textContent?.substring(0, 100) : 'N/A'
          };
        });
        
        console.log('📊 Estrutura da tabela:', tableStructure);
      }
      
    } else {
      console.log('❌ PROBLEMA: Nenhum profissional na lista');
    }
    
    // Verificar erros de console
    if (consoleErrors.length > 0) {
      console.log('🚨 Erros de console:');
      consoleErrors.forEach((error, index) => {
        console.log(`  ${index + 1}. ${error}`);
      });
    }
    
    // Screenshot para análise
    await page.screenshot({ 
      path: 'test-results/debug-edicao-profissional.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação interface edição concluída');
  });
  
});
