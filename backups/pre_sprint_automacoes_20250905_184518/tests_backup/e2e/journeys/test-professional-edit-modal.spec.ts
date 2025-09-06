import { test, expect } from '@playwright/test';

test.describe('Teste Modal Edição Profissional', () => {
  
  test('Testar Modal Edição Profissional - UI Quebrada', async ({ page }) => {
    console.log('✏️ TESTANDO MODAL EDIÇÃO PROFISSIONAL...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para profissionais
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    await page.screenshot({ path: 'test-results/profissionais-antes-editar.png', fullPage: true });
    
    // Encontrar especificamente o botão de editar (ícone lápis/verde)
    const editButton = await page.locator('button[title="Editar"]').first();
    const editButtonExists = await editButton.isVisible();
    
    console.log(`✏️ Botão Editar encontrado: ${editButtonExists}`);
    
    if (editButtonExists) {
      try {
        console.log('👆 Clicando no botão Editar...');
        
        await editButton.click();
        await page.waitForTimeout(3000);
        
        // Analisar modal em detalhes
        const modalAnalysis = await page.evaluate(() => {
          const modal = document.querySelector('.fixed');
          if (!modal) return { error: 'Modal não encontrado' };
          
          const inputs = Array.from(modal.querySelectorAll('input'));
          const selects = Array.from(modal.querySelectorAll('select'));
          const buttons = Array.from(modal.querySelectorAll('button'));
          const labels = Array.from(modal.querySelectorAll('label'));
          
          return {
            modalExists: true,
            modalTitle: modal.querySelector('h3')?.textContent?.trim() || 'sem título',
            
            // Análise de campos
            totalInputs: inputs.length,
            totalSelects: selects.length,
            totalButtons: buttons.length,
            totalLabels: labels.length,
            
            // Detalhes dos inputs
            inputDetails: inputs.slice(0, 10).map(input => ({
              type: input.type,
              placeholder: input.placeholder || '',
              value: input.value || '',
              name: input.name || '',
              disabled: input.disabled,
              readonly: input.readOnly,
              required: input.required,
              hasLabel: input.id && modal.querySelector(`label[for="${input.id}"]`) !== null
            })),
            
            // Detalhes dos botões
            buttonDetails: buttons.map(btn => ({
              text: btn.textContent?.trim() || '',
              type: btn.type || '',
              disabled: btn.disabled,
              className: btn.className.substring(0, 50)
            })),
            
            // Verificação de problemas UI
            uiProblems: {
              emptyInputs: inputs.filter(inp => !inp.value && inp.required).length,
              missingLabels: inputs.filter(inp => inp.id && !modal.querySelector(`label[for="${inp.id}"]`)).length,
              overlappingElements: modal.querySelectorAll('[style*="position: absolute"]').length,
              hiddenElements: Array.from(modal.querySelectorAll('*')).filter(el => 
                el.style.display === 'none' || el.style.visibility === 'hidden'
              ).length,
              brokenLayout: modal.scrollHeight > window.innerHeight * 0.9
            },
            
            // Verificação de funcionalidade
            functionality: {
              hasSubmitButton: buttons.some(btn => 
                btn.type === 'submit' || btn.textContent?.includes('Salvar') || btn.textContent?.includes('Atualizar')
              ),
              hasCancelButton: buttons.some(btn => 
                btn.textContent?.includes('Cancelar') || btn.textContent?.includes('Fechar')
              ),
              hasValidation: modal.textContent?.includes('obrigatório') || modal.textContent?.includes('*'),
              allFieldsAccessible: inputs.every(inp => inp.offsetParent !== null)
            },
            
            modalContent: modal.textContent?.substring(0, 500) || ''
          };
        });
        
        console.log('📊 ANÁLISE MODAL EDIÇÃO:');
        console.log(`  📋 Título: ${modalAnalysis.modalTitle}`);
        console.log(`  📝 Inputs: ${modalAnalysis.totalInputs}`);
        console.log(`  🔽 Selects: ${modalAnalysis.totalSelects}`);
        console.log(`  🔘 Botões: ${modalAnalysis.totalButtons}`);
        console.log(`  🏷️ Labels: ${modalAnalysis.totalLabels}`);
        
        console.log('🚨 PROBLEMAS UI:');
        Object.entries(modalAnalysis.uiProblems || {}).forEach(([problem, count]) => {
          if (count > 0) {
            console.log(`  ❌ ${problem}: ${count}`);
          }
        });
        
        console.log('✅ FUNCIONALIDADE:');
        Object.entries(modalAnalysis.functionality || {}).forEach(([feature, working]) => {
          console.log(`  ${working ? '✅' : '❌'} ${feature}: ${working}`);
        });
        
        // Capturar screenshot do modal
        await page.screenshot({ path: 'test-results/modal-edicao-profissional-detalhado.png', fullPage: true });
        
        // Testar preenchimento de campo
        console.log('📝 Testando preenchimento de campos...');
        
        const firstInput = await page.locator('input[type="text"]').first();
        if (await firstInput.isVisible()) {
          try {
            await firstInput.clear();
            await firstInput.fill('Teste Edição');
            await page.waitForTimeout(1000);
            
            const inputValue = await firstInput.inputValue();
            console.log(`  📝 Campo preenchido: "${inputValue}"`);
            
            if (inputValue === 'Teste Edição') {
              console.log('  ✅ Campo funcional - aceita digitação');
            } else {
              console.log('  ❌ Campo não aceita digitação');
            }
            
          } catch (error) {
            console.log(`  ❌ Erro ao preencher campo: ${error.message}`);
          }
        }
        
        // Testar botão salvar
        const saveButton = await page.locator('button[type="submit"], button:has-text("Salvar"), button:has-text("Atualizar")').first();
        if (await saveButton.isVisible()) {
          const isDisabled = await saveButton.isDisabled();
          console.log(`💾 Botão salvar: ${isDisabled ? 'Desabilitado' : 'Habilitado'}`);
        }
        
        // Fechar modal
        const closeButton = await page.locator('button:has-text("Cancelar"), button:has-text("Fechar")').first();
        if (await closeButton.isVisible()) {
          await closeButton.click();
          await page.waitForTimeout(1000);
          console.log('✅ Modal fechado com sucesso');
        }
        
        // Verificar se modal realmente fechou
        const modalStillOpen = await page.evaluate(() => 
          document.querySelector('.fixed') !== null
        );
        
        if (!modalStillOpen) {
          console.log('✅ Modal fechou corretamente');
        } else {
          console.log('❌ Modal não fechou - UI pode estar travada');
        }
        
      } catch (error) {
        console.log(`❌ Erro ao testar modal edição: ${error.message}`);
      }
      
    } else {
      console.log('❌ Botão Editar não encontrado');
    }
    
    console.log('✅ Teste modal edição profissional concluído');
  });
});
