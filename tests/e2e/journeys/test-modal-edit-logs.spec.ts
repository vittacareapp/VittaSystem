import { test, expect } from '@playwright/test';

test.describe('Modal Edição - Teste Logs', () => {
  
  test('Verificar Logs HandleEdit Após Correção', async ({ page }) => {
    console.log('🔍 VERIFICANDO LOGS HANDLEEDIT...');
    
    const consoleLogs = [];
    page.on('console', msg => {
      consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    });
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para profissionais
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    console.log(`📊 Console logs até profissionais: ${consoleLogs.length}`);
    
    // Clicar especificamente no botão editar
    const editButton = await page.locator('button[title="Editar Profissional"]').first();
    const editButtonExists = await editButton.isVisible();
    
    console.log(`✏️ Botão Editar encontrado: ${editButtonExists}`);
    
    if (editButtonExists) {
      console.log('👆 Clicando no botão Editar...');
      
      await editButton.click();
      await page.waitForTimeout(3000);
      
      // Filtrar logs do handleEdit
      const editLogs = consoleLogs.filter(log => 
        log.includes('Clique botão Editar') ||
        log.includes('handleEdit chamado') ||
        log.includes('setEditingProfessional') ||
        log.includes('setShowModal')
      );
      
      console.log('📋 Logs do handleEdit:');
      editLogs.forEach((log, index) => {
        console.log(`  ${index + 1}. ${log}`);
      });
      
      // Verificar se modal existe
      const modalState = await page.evaluate(() => {
        const modal = document.querySelector('.fixed');
        const debugInfo = document.querySelector('[class*="yellow-100"]'); // Debug info
        
        return {
          modalExists: modal !== null,
          hasDebugInfo: debugInfo !== null,
          debugText: debugInfo?.textContent || '',
          modalHTML: modal?.innerHTML?.substring(0, 300) || 'não encontrado',
          modalVisible: modal ? modal.offsetParent !== null : false
        };
      });
      
      console.log('📊 Estado modal:', modalState);
      
      if (modalState.hasDebugInfo) {
        console.log(`🐛 Debug info: ${modalState.debugText}`);
      }
      
      if (editLogs.length > 0) {
        console.log('✅ handleEdit ESTÁ sendo chamado - função corrigida');
      } else {
        console.log('❌ handleEdit NÃO está sendo chamado - problema persiste');
      }
      
      if (modalState.modalExists && modalState.modalVisible) {
        console.log('✅ Modal existe e está visível');
        
        // Verificar conteúdo do modal
        const modalContent = await page.evaluate(() => {
          const modal = document.querySelector('.fixed');
          return {
            hasTitle: modal?.querySelector('h3') !== null,
            hasForm: modal?.querySelector('form') !== null,
            hasInputs: modal?.querySelectorAll('input').length || 0,
            hasButtons: modal?.querySelectorAll('button').length || 0,
            titleText: modal?.querySelector('h3')?.textContent || 'sem título'
          };
        });
        
        console.log('📊 Conteúdo modal:', modalContent);
        
        if (modalContent.hasInputs > 0) {
          console.log('✅ Modal tem conteúdo - UI funcional');
        } else {
          console.log('❌ Modal vazio - UI ainda quebrada');
        }
      } else {
        console.log('❌ Modal não existe ou não está visível');
      }
      
    } else {
      console.log('❌ Botão Editar não encontrado');
    }
    
    await page.screenshot({ path: 'test-results/modal-edit-logs-test.png', fullPage: true });
    
    console.log('✅ Teste logs handleEdit concluído');
    console.log(`📊 Total logs capturados: ${consoleLogs.length}`);
  });
});
