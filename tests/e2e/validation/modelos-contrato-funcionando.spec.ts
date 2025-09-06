import { test, expect } from '@playwright/test';

test.describe('Validação - Modelos de Contrato Funcionando', () => {
  
  test('Verificar se modelos de contrato agora aparecem', async ({ page }) => {
    console.log('🎯 TESTANDO MODELOS DE CONTRATO FUNCIONANDO');
    
    // Login
    await page.goto('http://localhost:5173/login');
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // Navegar para Modelos de Contrato
    await page.click('text=Modelos de Contrato');
    await page.waitForTimeout(3000);
    
    console.log('✅ Navegou para Modelos de Contrato');
    
    // Verificar se modelos aparecem
    const pageContent = await page.evaluate(() => {
      return {
        hasTitle: document.body.textContent?.includes('Modelos de Contrato') || false,
        hasTemplates: document.querySelectorAll('.bg-white.rounded-xl.shadow-sm').length,
        hasTable: !!document.querySelector('table'),
        hasRows: document.querySelectorAll('tbody tr').length,
        hasNewButton: document.body.textContent?.includes('Novo Modelo') || false,
        hasNoDataMessage: document.body.textContent?.includes('Nenhum modelo') || false
      };
    });
    
    console.log('📊 Conteúdo da página:');
    console.log('  📋 Título:', pageContent.hasTitle);
    console.log('  📄 Templates cards:', pageContent.hasTemplates);
    console.log('  📊 Tabela:', pageContent.hasTable);
    console.log('  📝 Linhas tabela:', pageContent.hasRows);
    console.log('  ➕ Botão novo:', pageContent.hasNewButton);
    console.log('  ❌ Sem dados:', pageContent.hasNoDataMessage);
    
    if (pageContent.hasRows > 0) {
      console.log(`🎉 SUCESSO! ${pageContent.hasRows} modelos de contrato encontrados!`);
      
      // Verificar dados dos modelos
      const templateData = await page.evaluate(() => {
        const rows = document.querySelectorAll('tbody tr');
        return Array.from(rows).slice(0, 3).map(row => {
          const cells = row.querySelectorAll('td');
          return {
            name: cells[0]?.textContent?.trim() || '',
            specialty: cells[1]?.textContent?.trim() || '',
            status: cells[2]?.textContent?.trim() || ''
          };
        });
      });
      
      console.log('📋 Modelos encontrados:');
      templateData.forEach((template, index) => {
        console.log(`  ${index + 1}. ${template.name} (${template.specialty}) - ${template.status}`);
      });
      
      // Testar funcionalidades
      console.log('🧪 Testando funcionalidades...');
      
      // Testar botão preview do primeiro modelo
      const previewButton = page.locator('button[title="Visualizar"]').first();
      if (await previewButton.count() > 0) {
        await previewButton.click();
        await page.waitForTimeout(2000);
        
        const previewModal = await page.locator('.fixed.inset-0').count() > 0;
        console.log('👁️ Modal de preview abriu:', previewModal);
        
        if (previewModal) {
          // Fechar modal
          const closeButton = page.locator('button:has-text("✕")');
          if (await closeButton.count() > 0) {
            await closeButton.click();
            await page.waitForTimeout(1000);
          }
        }
      }
      
      // Testar botão novo modelo
      const newModelButton = page.locator('button:has-text("Novo Modelo")');
      if (await newModelButton.count() > 0) {
        await newModelButton.click();
        await page.waitForTimeout(2000);
        
        const newModelModal = await page.locator('.fixed.inset-0').count() > 0;
        console.log('➕ Modal novo modelo abriu:', newModelModal);
        
        if (newModelModal) {
          // Verificar campos do formulário
          const formFields = await page.evaluate(() => {
            const inputs = document.querySelectorAll('input, select, textarea');
            return {
              totalFields: inputs.length,
              hasNameField: !!document.querySelector('input[placeholder*="nome"], input[id*="name"]'),
              hasSpecialtySelect: !!document.querySelector('select'),
              hasContentArea: !!document.querySelector('textarea')
            };
          });
          
          console.log('📝 Campos do formulário novo modelo:');
          console.log(`  📋 Total campos: ${formFields.totalFields}`);
          console.log(`  📝 Campo nome: ${formFields.hasNameField}`);
          console.log(`  🏷️ Select especialidade: ${formFields.hasSpecialtySelect}`);
          console.log(`  📄 Área conteúdo: ${formFields.hasContentArea}`);
          
          // Fechar modal
          const closeButton = page.locator('button:has-text("Cancelar")');
          if (await closeButton.count() > 0) {
            await closeButton.click();
            await page.waitForTimeout(1000);
          }
        }
      }
      
    } else {
      console.log('❌ Nenhum modelo de contrato encontrado');
    }
    
    // Screenshot
    await page.screenshot({ 
      path: 'test-results/modelos-contrato-funcionando.png', 
      fullPage: true 
    });
    
    console.log('✅ Teste modelos de contrato concluído');
  });
  
});
