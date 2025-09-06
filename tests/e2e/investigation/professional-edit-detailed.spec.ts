import { test, expect } from '@playwright/test';

test.describe('Debug Detalhado - Edição Profissional', () => {
  
  test('Investigar modal de edição em detalhes', async ({ page }) => {
    console.log('🔍 DEBUG DETALHADO - MODAL EDIÇÃO PROFISSIONAL');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Profissionais
    await page.click('text=Profissionais');
    await page.waitForTimeout(3000);
    
    console.log('✅ Na tela de profissionais');
    
    // Verificar estrutura da lista
    const tableInfo = await page.evaluate(() => {
      const table = document.querySelector('table');
      const rows = table?.querySelectorAll('tbody tr') || [];
      const firstRow = rows[0];
      
      if (firstRow) {
        const cells = firstRow.querySelectorAll('td');
        const buttons = firstRow.querySelectorAll('button');
        
        return {
          hasTable: !!table,
          rowsCount: rows.length,
          cellsInFirstRow: cells.length,
          buttonsInFirstRow: buttons.length,
          firstRowHTML: firstRow.innerHTML.substring(0, 300),
          buttonTexts: Array.from(buttons).map(btn => btn.textContent?.trim() || 'N/A')
        };
      }
      
      return { hasTable: !!table, rowsCount: rows.length };
    });
    
    console.log('📊 Estrutura da tabela:', tableInfo);
    
    // Procurar botão de editar especificamente
    const editButtons = await page.evaluate(() => {
      const buttons = document.querySelectorAll('button');
      const editButtons = [];
      
      buttons.forEach((button, index) => {
        const hasEditIcon = button.querySelector('svg');
        const text = button.textContent?.trim() || '';
        const classes = Array.from(button.classList);
        
        if (hasEditIcon || text.includes('Editar') || classes.some(c => c.includes('edit'))) {
          editButtons.push({
            index,
            text,
            classes,
            hasIcon: !!hasEditIcon,
            innerHTML: button.innerHTML.substring(0, 100)
          });
        }
      });
      
      return editButtons;
    });
    
    console.log('✏️ Botões de editar encontrados:', editButtons.length);
    editButtons.forEach((btn, index) => {
      console.log(`  ${index + 1}. "${btn.text}" - hasIcon: ${btn.hasIcon}`);
    });
    
    if (editButtons.length > 0) {
      // Clicar no primeiro botão de editar
      const firstEditButton = page.locator('button').nth(editButtons[0].index);
      await firstEditButton.click();
      await page.waitForTimeout(3000);
      
      console.log('🖱️ Clicou no botão editar');
      
      // Verificar se modal abriu
      const modalInfo = await page.evaluate(() => {
        const modal = document.querySelector('.fixed.inset-0');
        const modalContent = document.querySelector('.bg-white.rounded-xl');
        
        if (modal && modalContent) {
          const inputs = modalContent.querySelectorAll('input');
          const selects = modalContent.querySelectorAll('select');
          const textareas = modalContent.querySelectorAll('textarea');
          const labels = modalContent.querySelectorAll('label');
          const errors = modalContent.querySelectorAll('.text-red-500');
          
          return {
            modalExists: true,
            inputs: inputs.length,
            selects: selects.length,
            textareas: textareas.length,
            labels: labels.length,
            errors: errors.length,
            modalHTML: modalContent.innerHTML.substring(0, 500),
            inputTypes: Array.from(inputs).map(input => input.type),
            inputPlaceholders: Array.from(inputs).map(input => input.placeholder)
          };
        }
        
        return { modalExists: false };
      });
      
      console.log('📋 Informações do modal:', modalInfo);
      
      if (modalInfo.modalExists) {
        console.log('✅ Modal abriu corretamente');
        console.log(`  📝 Inputs: ${modalInfo.inputs}`);
        console.log(`  🔽 Selects: ${modalInfo.selects}`);
        console.log(`  📄 Textareas: ${modalInfo.textareas}`);
        console.log(`  🏷️ Labels: ${modalInfo.labels}`);
        console.log(`  🚨 Erros: ${modalInfo.errors}`);
        
        if (modalInfo.inputs > 0) {
          console.log('✅ Campos de input estão presentes');
          
          // Testar preenchimento de um campo
          const firstInput = page.locator('input').first();
          await firstInput.fill('Teste');
          await page.waitForTimeout(1000);
          
          const inputValue = await firstInput.inputValue();
          console.log('✏️ Teste de preenchimento:', inputValue);
          
        } else {
          console.log('❌ PROBLEMA: Nenhum campo de input no modal');
          console.log('🔍 HTML do modal:', modalInfo.modalHTML);
        }
        
      } else {
        console.log('❌ PROBLEMA: Modal não abriu');
      }
      
    } else {
      console.log('❌ PROBLEMA: Nenhum botão de editar encontrado');
    }
    
    // Screenshot final
    await page.screenshot({ 
      path: 'test-results/debug-edicao-profissional-detalhado.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug detalhado concluído');
  });
  
});
