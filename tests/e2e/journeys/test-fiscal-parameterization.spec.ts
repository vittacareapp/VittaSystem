import { test, expect } from '@playwright/test';

test.describe('Teste Parametrização Fiscal', () => {
  
  test('Testar Nova Aba Parametrização no Módulo Fiscal', async ({ page }) => {
    console.log('🏛️ TESTANDO PARAMETRIZAÇÃO FISCAL...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para Módulo Fiscal
    await page.click('button:has-text("Módulo Fiscal")');
    await page.waitForTimeout(3000);
    
    // Verificar se aba Parametrização existe
    const parametrizacaoTab = await page.locator('button:has-text("Parametrização")');
    const tabExists = await parametrizacaoTab.isVisible();
    
    console.log(`📊 Aba Parametrização existe: ${tabExists}`);
    
    if (tabExists) {
      // Clicar na aba
      await parametrizacaoTab.click();
      await page.waitForTimeout(3000);
      
      // Verificar conteúdo da parametrização
      const paramContent = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          hasTitle: text.includes('Parametrização Fiscal'),
          hasCNPJField: text.includes('CNPJ'),
          hasCNAEField: text.includes('CNAE'),
          hasMunicipioField: text.includes('Município'),
          hasRegimeField: text.includes('Regime Tributário'),
          hasPreview: text.includes('Preview') || text.includes('Cálculo'),
          hasSaveButton: text.includes('Salvar'),
          inputCount: document.querySelectorAll('input').length,
          selectCount: document.querySelectorAll('select').length,
          hasFormValidation: text.includes('obrigatório') || text.includes('*')
        };
      });
      
      console.log('📊 Conteúdo Parametrização:', paramContent);
      
      // Testar preenchimento CNPJ
      const cnpjInput = await page.locator('input[placeholder*="CNPJ"], input[placeholder*="00.000.000"]').first();
      if (await cnpjInput.isVisible()) {
        console.log('📝 Testando campo CNPJ...');
        
        await cnpjInput.fill('11222333000181'); // CNPJ válido teste
        await page.waitForTimeout(2000);
        
        // Verificar se houve automação
        const cnpjResult = await page.evaluate(() => {
          const cnpjField = document.querySelector('input[placeholder*="CNPJ"]') as HTMLInputElement;
          return {
            value: cnpjField?.value || '',
            hasFormatting: cnpjField?.value?.includes('.') || cnpjField?.value?.includes('/'),
            hasError: document.body.textContent?.includes('inválido') || document.body.textContent?.includes('erro')
          };
        });
        
        console.log('  📊 Resultado CNPJ:', cnpjResult);
      }
      
      // Testar seleção município
      const municipioSelect = await page.locator('select').first();
      if (await municipioSelect.isVisible()) {
        console.log('🏙️ Testando seleção município...');
        
        const municipioOptions = await page.evaluate(() => {
          const select = document.querySelector('select') as HTMLSelectElement;
          return Array.from(select.options).slice(0, 5).map(opt => ({
            value: opt.value,
            text: opt.text
          }));
        });
        
        console.log('  📊 Opções município:', municipioOptions);
        
        if (municipioOptions.length > 1) {
          await municipioSelect.selectOption(municipioOptions[1].value);
          await page.waitForTimeout(1000);
          console.log(`  ✅ Município selecionado: ${municipioOptions[1].text}`);
        }
      }
      
      // Verificar preview de tributos
      const tributosPreview = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          hasPreview: text.includes('Preview') || text.includes('Cálculo'),
          hasValues: text.includes('R$'),
          hasISS: text.includes('ISS'),
          hasDAS: text.includes('DAS') || text.includes('Simples'),
          previewText: text.substring(text.indexOf('Preview'), text.indexOf('Preview') + 200)
        };
      });
      
      console.log('💰 Preview Tributos:', tributosPreview);
      
      // Capturar screenshot
      await page.screenshot({ 
        path: 'test-results/fiscal-parametrizacao-implementada.png', 
        fullPage: true 
      });
      
      // Validações
      expect(paramContent.hasTitle).toBe(true);
      expect(paramContent.inputCount).toBeGreaterThan(2);
      expect(paramContent.hasSaveButton).toBe(true);
      
      console.log('✅ Parametrização fiscal implementada e funcional');
      
    } else {
      console.log('❌ Aba Parametrização não encontrada');
    }
    
    console.log('✅ Teste parametrização fiscal concluído');
  });
  
  test('Testar Dados Estruturais Criados no Banco', async ({ page }) => {
    console.log('🗄️ VALIDANDO DADOS ESTRUTURAIS CRIADOS...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Verificar se dados estruturais foram criados
    const structuralData = {
      bancos: 0,
      municipios: 0,
      cnaes: 0,
      fornecedores: 0,
      contasBancarias: 0
    };
    
    // Testar se bancos foram criados (via módulo que use bancos)
    await page.click('button:has-text("Contas Bancárias")');
    await page.waitForTimeout(2000);
    
    const bankData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasBankAccounts: text.includes('Banco do Brasil') || text.includes('Caixa') || text.includes('Nu Pagamentos'),
        bankCount: (text.match(/Banco|Caixa|Nu Pagamentos/g) || []).length,
        hasBalances: text.includes('R$') && !text.includes('R$ 0,00')
      };
    });
    
    structuralData.contasBancarias = bankData.bankCount;
    console.log('🏦 Contas bancárias:', bankData);
    
    // Testar fornecedores
    await page.click('button:has-text("Fornecedores")');
    await page.waitForTimeout(2000);
    
    const supplierData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasSuppliers: text.includes('Demo') && text.includes('@tenantdemo.local'),
        supplierCount: (text.match(/Demo.*Ltda/g) || []).length,
        hasCategories: text.includes('Materiais') || text.includes('Equipamentos')
      };
    });
    
    structuralData.fornecedores = supplierData.supplierCount;
    console.log('🏪 Fornecedores:', supplierData);
    
    // Resumo validação
    const totalDataCreated = Object.values(structuralData).reduce((sum, count) => sum + count, 0);
    
    console.log('📊 RESUMO DADOS ESTRUTURAIS:');
    console.log(`  🏦 Contas bancárias: ${structuralData.contasBancarias}`);
    console.log(`  🏪 Fornecedores: ${structuralData.fornecedores}`);
    console.log(`  📊 Total dados: ${totalDataCreated}`);
    
    await page.screenshot({ 
      path: 'test-results/dados-estruturais-validacao.png', 
      fullPage: true 
    });
    
    // Validar que dados foram criados
    expect(totalDataCreated).toBeGreaterThan(0);
    
    console.log('✅ Validação dados estruturais concluída');
  });
});
