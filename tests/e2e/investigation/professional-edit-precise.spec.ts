import { test, expect } from '@playwright/test';

test.describe('Debug Preciso - Botão Editar Profissional', () => {
  
  test('Clicar no botão editar correto da tabela', async ({ page }) => {
    console.log('🎯 DEBUG PRECISO - BOTÃO EDITAR TABELA');
    
    // Capturar logs do handleEdit
    const handleEditLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('handleEdit') || text.includes('setShowModal') || text.includes('Modal')) {
        handleEditLogs.push(text);
        console.log(`[HANDLE_EDIT] ${text}`);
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
    
    console.log('✅ Na tela de profissionais');
    
    // Procurar especificamente botão com ícone Edit na tabela
    const editButtonInTable = page.locator('table tbody tr:first-child button[title="Editar Profissional"]');
    const editButtonExists = await editButtonInTable.count() > 0;
    
    console.log('✏️ Botão editar na tabela existe:', editButtonExists);
    
    if (editButtonExists) {
      console.log('🖱️ Clicando no botão editar específico...');
      
      // Clicar no botão correto
      await editButtonInTable.click();
      await page.waitForTimeout(3000);
      
      console.log('📝 Logs do handleEdit capturados:');
      handleEditLogs.forEach(log => console.log(`  ${log}`));
      
      // Verificar se modal abriu
      const modalOpened = await page.locator('.fixed.inset-0').count() > 0;
      console.log('📋 Modal abriu:', modalOpened);
      
      if (modalOpened) {
        // Verificar conteúdo do modal
        const modalContent = await page.evaluate(() => {
          const modal = document.querySelector('.fixed.inset-0 .bg-white.rounded-xl');
          if (modal) {
            const title = modal.querySelector('h3')?.textContent || '';
            const inputs = modal.querySelectorAll('input').length;
            const selects = modal.querySelectorAll('select').length;
            const hasForm = !!modal.querySelector('form');
            const hasDebugInfo = !!modal.querySelector('.bg-yellow-100');
            
            return { title, inputs, selects, hasForm, hasDebugInfo };
          }
          return null;
        });
        
        console.log('📊 Conteúdo do modal:', modalContent);
        
        if (modalContent && modalContent.inputs > 0) {
          console.log('✅ Modal de edição funcionando corretamente!');
          
          // Testar edição de um campo
          const nameInput = page.locator('input[placeholder*="nome"], input[aria-label*="Nome"]').first();
          const nameInputExists = await nameInput.count() > 0;
          
          if (nameInputExists) {
            await nameInput.fill('Nome Teste Editado');
            await page.waitForTimeout(1000);
            
            const newValue = await nameInput.inputValue();
            console.log('✏️ Campo nome editado para:', newValue);
            
            // Fechar modal
            const cancelButton = page.locator('button:has-text("Cancelar")');
            if (await cancelButton.count() > 0) {
              await cancelButton.click();
              console.log('✅ Modal fechado');
            }
          }
          
        } else {
          console.log('❌ Modal abriu mas sem campos de input');
        }
        
      } else {
        console.log('❌ Modal não abriu após clicar');
      }
      
    } else {
      console.log('❌ Botão editar específico não encontrado');
      
      // Procurar todos os botões na primeira linha da tabela
      const buttonsInFirstRow = await page.evaluate(() => {
        const firstRow = document.querySelector('table tbody tr:first-child');
        if (firstRow) {
          const buttons = firstRow.querySelectorAll('button');
          return Array.from(buttons).map((btn, index) => ({
            index,
            title: btn.title || '',
            ariaLabel: btn.getAttribute('aria-label') || '',
            classes: Array.from(btn.classList),
            innerHTML: btn.innerHTML.substring(0, 100)
          }));
        }
        return [];
      });
      
      console.log('🔍 Botões na primeira linha da tabela:');
      buttonsInFirstRow.forEach((btn, index) => {
        console.log(`  ${index + 1}. Title: "${btn.title}" | AriaLabel: "${btn.ariaLabel}"`);
      });
    }
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/debug-edicao-profissional-preciso.png', 
      fullPage: true 
    });
    
    console.log('✅ Debug preciso concluído');
  });
  
});
