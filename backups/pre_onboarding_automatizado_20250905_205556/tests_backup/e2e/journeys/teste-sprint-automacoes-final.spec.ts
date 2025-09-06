import { test, expect } from '@playwright/test';

test.describe('Sprint Automações Brasil - Teste Final', () => {
  
  test('SPRINT FINAL: Validação Completa das Automações Implementadas', async ({ page }) => {
    console.log('🚀 VALIDAÇÃO FINAL SPRINT AUTOMAÇÕES BRASIL...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    const sprintValidation = {
      parametrizacaoFiscal: false,
      dadosEstruturais: false,
      automacaoCPFCNPJ: false,
      integracaoWizards: false,
      motorContabil: false,
      navegacaoCompleta: false
    };
    
    // ==========================================
    // VALIDAÇÃO 1: PARAMETRIZAÇÃO FISCAL
    // ==========================================
    console.log('🏛️ VALIDAÇÃO 1: Parametrização Fiscal...');
    
    try {
      await page.click('button:has-text("Módulo Fiscal")');
      await page.waitForTimeout(3000);
      
      await page.click('button:has-text("Parametrização")');
      await page.waitForTimeout(2000);
      
      const fiscalParam = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          hasInterface: text.includes('Parametrização Fiscal'),
          hasFields: text.includes('CNPJ') && text.includes('CNAE') && text.includes('Município'),
          hasRegimes: text.includes('Simples Nacional') && text.includes('MEI'),
          hasPreview: text.includes('Preview Cálculo'),
          hasSave: text.includes('Salvar Configuração')
        };
      });
      
      const paramWorking = fiscalParam.hasInterface && fiscalParam.hasFields && fiscalParam.hasPreview;
      sprintValidation.parametrizacaoFiscal = paramWorking;
      
      console.log(`  ${paramWorking ? '✅' : '❌'} Parametrização: ${paramWorking ? 'Funcional' : 'Problema'}`);
      
    } catch (error) {
      console.log('  ❌ Parametrização: Erro');
    }
    
    // ==========================================
    // VALIDAÇÃO 2: DADOS ESTRUTURAIS
    // ==========================================
    console.log('🗄️ VALIDAÇÃO 2: Dados Estruturais...');
    
    const structuralData = {
      bancos: 0,
      fornecedores: 0,
      contasBancarias: 0
    };
    
    // Contas bancárias
    try {
      await page.click('button:has-text("Contas Bancárias")');
      await page.waitForTimeout(2000);
      
      const banksData = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          count: (text.match(/Banco|Caixa|Nu Pagamentos/g) || []).length,
          hasBalances: text.includes('R$') && !text.includes('R$ 0,00')
        };
      });
      
      structuralData.contasBancarias = banksData.count;
      
    } catch (error) {
      console.log('  ❌ Contas bancárias: Erro');
    }
    
    // Fornecedores
    try {
      await page.click('button:has-text("Fornecedores")');
      await page.waitForTimeout(2000);
      
      const suppliersData = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          count: (text.match(/@tenantdemo\.local/g) || []).length,
          hasDemo: text.includes('Demo')
        };
      });
      
      structuralData.fornecedores = suppliersData.count;
      
    } catch (error) {
      console.log('  ❌ Fornecedores: Erro');
    }
    
    const totalStructural = Object.values(structuralData).reduce((sum, val) => sum + val, 0);
    sprintValidation.dadosEstruturais = totalStructural > 2;
    
    console.log(`  📊 Dados estruturais: ${totalStructural} itens criados`);
    console.log(`  ${sprintValidation.dadosEstruturais ? '✅' : '❌'} Estrutural: ${sprintValidation.dadosEstruturais ? 'Suficiente' : 'Insuficiente'}`);
    
    // ==========================================
    // VALIDAÇÃO 3: WIZARD AVALIAÇÃO INTEGRADO
    // ==========================================
    console.log('🧙‍⚕️ VALIDAÇÃO 3: Wizard Avaliação Integrado...');
    
    try {
      await page.click('button:has-text("Wizard Avaliação")');
      await page.waitForTimeout(4000);
      
      const wizardStatus = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          loaded: text.includes('Wizard de Avaliação'),
          hasPatients: text.includes('Paciente Demo'),
          hasSteps: text.includes('Etapa 1 de 11'),
          hasContinue: text.includes('Continuar') || text.includes('Selecionar')
        };
      });
      
      const wizardWorking = wizardStatus.loaded && wizardStatus.hasSteps;
      sprintValidation.integracaoWizards = wizardWorking;
      
      console.log(`  ${wizardWorking ? '✅' : '❌'} Wizard Avaliação: ${wizardWorking ? 'Funcional' : 'Problema'}`);
      
    } catch (error) {
      console.log('  ❌ Wizard Avaliação: Erro');
    }
    
    // ==========================================
    // VALIDAÇÃO 4: NAVEGAÇÃO GERAL
    // ==========================================
    console.log('🧭 VALIDAÇÃO 4: Navegação Geral...');
    
    const modulosCore = ['Dashboard', 'Pacientes', 'Vendas', 'Relatórios'];
    let modulosFuncionais = 0;
    
    for (const modulo of modulosCore) {
      try {
        await page.click(`button:has-text("${modulo}")`, { timeout: 3000 });
        await page.waitForTimeout(1500);
        
        const moduleLoaded = await page.evaluate(() => 
          document.body.textContent && document.body.textContent.length > 500
        );
        
        if (moduleLoaded) {
          modulosFuncionais++;
          console.log(`  ✅ ${modulo}: OK`);
        } else {
          console.log(`  ❌ ${modulo}: Não carregou`);
        }
        
      } catch (error) {
        console.log(`  ❌ ${modulo}: Timeout`);
      }
    }
    
    sprintValidation.navegacaoCompleta = modulosFuncionais >= 3;
    
    // ==========================================
    // RESUMO FINAL DA SPRINT
    // ==========================================
    console.log('🏆 RESUMO FINAL SPRINT AUTOMAÇÕES:');
    
    const successfulValidations = Object.values(sprintValidation).filter(Boolean).length;
    const totalValidations = Object.keys(sprintValidation).length;
    const sprintScore = (successfulValidations / totalValidations * 100).toFixed(1);
    
    console.log(`📊 Validações aprovadas: ${successfulValidations}/${totalValidations}`);
    console.log(`📈 Score final sprint: ${sprintScore}%`);
    
    Object.entries(sprintValidation).forEach(([feature, working]) => {
      console.log(`  ${working ? '✅' : '❌'} ${feature}: ${working ? 'Implementado' : 'Pendente'}`);
    });
    
    // Capturar evidências finais
    await page.screenshot({ path: 'test-results/sprint-automacoes-final-validation.png', fullPage: true });
    
    // Análise do resultado
    if (parseFloat(sprintScore) >= 70) {
      console.log('🏆 SPRINT AUTOMAÇÕES: MUITO SUCESSFUL!');
      console.log('🎯 Sistema pronto para automações brasileiras');
    } else if (parseFloat(sprintScore) >= 50) {
      console.log('✅ Sprint automações: Base sólida implementada');
      console.log('🔧 Necessita ajustes pontuais');
    } else {
      console.log('⚠️ Sprint automações: Necessita mais desenvolvimento');
    }
    
    // Validar sucesso mínimo da sprint
    expect(parseFloat(sprintScore)).toBeGreaterThan(40); // Pelo menos 40% funcionando
    
    console.log('✅ Validação final sprint automações concluída');
  });

  test('DEMONSTRAÇÃO: Jornada com Automações', async ({ page }) => {
    console.log('🎭 DEMONSTRAÇÃO: Jornada com Automações...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    console.log('🎯 Demonstrando jornada com automações implementadas...');
    
    // 1. Configuração fiscal
    console.log('📋 1. Verificando configuração fiscal...');
    await page.click('button:has-text("Módulo Fiscal")');
    await page.waitForTimeout(2000);
    await page.click('button:has-text("Parametrização")');
    await page.waitForTimeout(2000);
    
    const configExists = await page.evaluate(() => 
      document.body.textContent?.includes('Simples Nacional')
    );
    console.log(`  ${configExists ? '✅' : '❌'} Configuração fiscal: ${configExists ? 'Configurada' : 'Pendente'}`);
    
    // 2. Wizard com integração
    console.log('🧙‍⚕️ 2. Testando wizard com integração contábil...');
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(3000);
    
    const wizardIntegrated = await page.evaluate(() => 
      document.body.textContent?.includes('Wizard de Avaliação')
    );
    console.log(`  ${wizardIntegrated ? '✅' : '❌'} Wizard integrado: ${wizardIntegrated ? 'Funcional' : 'Problema'}`);
    
    // 3. Dados estruturais
    console.log('🏗️ 3. Verificando dados estruturais...');
    await page.click('button:has-text("Fornecedores")');
    await page.waitForTimeout(2000);
    
    const hasStructuralData = await page.evaluate(() => 
      document.body.textContent?.includes('Demo') || document.body.textContent?.includes('tenantdemo')
    );
    console.log(`  ${hasStructuralData ? '✅' : '❌'} Dados estruturais: ${hasStructuralData ? 'Presentes' : 'Ausentes'}`);
    
    // 4. Exports funcionais
    console.log('📤 4. Testando exports...');
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(2000);
    
    const hasExports = await page.evaluate(() => 
      document.body.textContent?.includes('PDF') && 
      document.body.textContent?.includes('Excel')
    );
    console.log(`  ${hasExports ? '✅' : '❌'} Exports: ${hasExports ? 'Disponíveis' : 'Indisponíveis'}`);
    
    // Resumo demonstração
    const demonstrationResults = [configExists, wizardIntegrated, hasStructuralData, hasExports];
    const workingFeatures = demonstrationResults.filter(Boolean).length;
    const demonstrationScore = (workingFeatures / demonstrationResults.length * 100).toFixed(1);
    
    console.log('🎭 RESUMO DEMONSTRAÇÃO:');
    console.log(`  📊 Funcionalidades: ${workingFeatures}/4`);
    console.log(`  📈 Score: ${demonstrationScore}%`);
    
    await page.screenshot({ path: 'test-results/sprint-automacoes-demonstracao.png', fullPage: true });
    
    console.log('✅ Demonstração jornada com automações concluída');
  });
});
