import { test, expect } from '@playwright/test';

test.describe('Investigação - Modelos de Contrato', () => {
  
  test('Verificar por que modelos de contrato não mostra nada', async ({ page }) => {
    console.log('🔍 INVESTIGANDO MODELOS DE CONTRATO');
    
    // Capturar logs e erros
    const consoleLogs = [];
    page.on('console', msg => {
      const text = msg.text();
      if (text.includes('contrato') || text.includes('template') || text.includes('modelo')) {
        consoleLogs.push(text);
        console.log(`[CONTRATO] ${text}`);
      }
    });
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Modelos de Contrato
    console.log('📋 Tentando navegar para Modelos de Contrato...');
    
    // Verificar se item existe no sidebar
    const sidebarItems = await page.evaluate(() => {
      const buttons = document.querySelectorAll('nav button');
      return Array.from(buttons).map(btn => btn.textContent?.trim()).filter(Boolean);
    });
    
    console.log('📝 Itens do sidebar:', sidebarItems);
    
    const hasModelosContrato = sidebarItems.some(item => 
      item.includes('Modelos de Contrato') || item.includes('Contrato')
    );
    
    console.log('📋 "Modelos de Contrato" no sidebar:', hasModelosContrato);
    
    if (hasModelosContrato) {
      // Tentar clicar no item correto
      const contractButton = page.locator('nav button:has-text("Modelos de Contrato")');
      const buttonExists = await contractButton.count() > 0;
      
      console.log('🔘 Botão encontrado:', buttonExists);
      
      if (buttonExists) {
        await contractButton.click();
        await page.waitForTimeout(5000);
        
        console.log('✅ Clicou em Modelos de Contrato');
        
        // Verificar conteúdo da página
        const pageContent = await page.evaluate(() => {
          return {
            hasTitle: document.body.textContent?.includes('Modelos de Contrato') || false,
            hasDescription: document.body.textContent?.includes('Gerencie modelos') || false,
            hasNewButton: document.body.textContent?.includes('Novo Modelo') || false,
            hasTable: !!document.querySelector('table'),
            hasTemplateCards: document.querySelectorAll('.bg-white.rounded-xl').length,
            hasLoadingState: document.body.textContent?.includes('Carregando') || false,
            hasNoDataMessage: document.body.textContent?.includes('Nenhum modelo') || false,
            bodyText: document.body.textContent?.substring(0, 500)
          };
        });
        
        console.log('📊 Conteúdo da página de modelos:');
        console.log('  📋 Título:', pageContent.hasTitle);
        console.log('  📝 Descrição:', pageContent.hasDescription);
        console.log('  ➕ Botão novo:', pageContent.hasNewButton);
        console.log('  📊 Tabela:', pageContent.hasTable);
        console.log('  📄 Cards templates:', pageContent.hasTemplateCards);
        console.log('  ⏳ Loading:', pageContent.hasLoadingState);
        console.log('  ❌ Sem dados:', pageContent.hasNoDataMessage);
        
        // Verificar se há dados na tabela/lista
        if (pageContent.hasTable) {
          const tableRows = await page.locator('tbody tr').count();
          console.log('📊 Linhas na tabela:', tableRows);
          
          if (tableRows === 0) {
            console.log('❌ PROBLEMA: Tabela vazia - sem modelos de contrato');
          } else {
            console.log('✅ Modelos de contrato encontrados na tabela');
          }
        }
        
        // Verificar se é problema de permissão
        const hasPermissionError = await page.evaluate(() => {
          return document.body.textContent?.includes('permissão') || 
                 document.body.textContent?.includes('acesso negado') ||
                 document.body.textContent?.includes('não autorizado') || false;
        });
        
        console.log('🔐 Erro de permissão:', hasPermissionError);
        
      } else {
        console.log('❌ Botão Modelos de Contrato não encontrado');
      }
      
    } else {
      console.log('❌ "Modelos de Contrato" não está no sidebar');
      
      // Verificar se há outros itens relacionados a contrato
      const contractRelated = sidebarItems.filter(item => 
        item.toLowerCase().includes('contrato')
      );
      
      console.log('📋 Itens relacionados a contrato:', contractRelated);
    }
    
    // Verificar logs capturados
    console.log('📝 Logs de contrato capturados:', consoleLogs.length);
    consoleLogs.forEach(log => console.log(`  ${log}`));
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/debug-modelos-contrato.png', 
      fullPage: true 
    });
    
    console.log('✅ Investigação modelos de contrato concluída');
  });
  
});
