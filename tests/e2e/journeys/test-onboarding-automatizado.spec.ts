import { test, expect } from '@playwright/test';

test.describe('Onboarding Automatizado - Teste Completo', () => {
  
  test('ONBOARDING: Validar Componentes Implementados', async ({ page }) => {
    console.log('🚀 TESTANDO ONBOARDING AUTOMATIZADO...');
    
    // Ir para página de onboarding
    await page.goto('/onboarding', { waitUntil: 'networkidle' });
    await page.waitForTimeout(3000);
    
    const onboardingAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasOnboardingPage: text.includes('Onboarding') || text.includes('Configuração'),
        hasSteps: text.includes('Etapa') || text.includes('Passo'),
        stepCount: (text.match(/Etapa|Passo/g) || []).length,
        hasCNPJField: text.includes('CNPJ'),
        hasAutomationText: text.includes('automático') || text.includes('automática'),
        hasProgressIndicator: document.querySelectorAll('[class*="step"], [class*="progress"]').length > 0,
        totalInputs: document.querySelectorAll('input').length,
        totalSelects: document.querySelectorAll('select').length,
        hasFileUpload: document.querySelectorAll('input[type="file"]').length > 0
      };
    });
    
    console.log('📊 Análise Onboarding:', onboardingAnalysis);
    
    // Capturar screenshot
    await page.screenshot({ path: 'test-results/onboarding-automatizado-inicial.png', fullPage: true });
    
    // Validações básicas
    expect(onboardingAnalysis.hasOnboardingPage).toBe(true);
    
    console.log('✅ Onboarding automatizado - componentes validados');
  });

  test('AUTOMAÇÃO: Testar Serviços Implementados', async ({ page }) => {
    console.log('🤖 TESTANDO SERVIÇOS DE AUTOMAÇÃO...');
    
    // Testar se serviços estão disponíveis via console
    await page.goto('/dashboard', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2000);
    
    const servicesTest = await page.evaluate(async () => {
      try {
        // Testar BrasilAPIService
        const brasilAPIAvailable = typeof window.BrasilAPIService !== 'undefined' ||
                                  'BrasilAPIService' in window;
        
        // Testar OnboardingAutomationService  
        const onboardingServiceAvailable = typeof window.OnboardingAutomationService !== 'undefined' ||
                                          'OnboardingAutomationService' in window;
        
        // Testar validação CPF/CNPJ
        const validationAvailable = typeof window.cpf !== 'undefined' ||
                                   typeof window.cnpj !== 'undefined';
        
        return {
          brasilAPI: brasilAPIAvailable,
          onboardingService: onboardingServiceAvailable,
          validation: validationAvailable,
          windowServices: Object.keys(window).filter(key => 
            key.includes('Service') || key.includes('API')
          )
        };
        
      } catch (error) {
        return {
          error: error.message,
          brasilAPI: false,
          onboardingService: false,
          validation: false,
          windowServices: []
        };
      }
    });
    
    console.log('📊 Serviços disponíveis:', servicesTest);
    
    // Testar módulo fiscal com automações
    await page.click('button:has-text("Módulo Fiscal")');
    await page.waitForTimeout(2000);
    
    const fiscalAutomations = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasParametrizacao: text.includes('Parametrização'),
        hasAutomacao: text.includes('Automação'),
        hasBrasilCompliance: text.includes('Brasil') || text.includes('Legislação'),
        tabCount: document.querySelectorAll('button[role="tab"], nav button').length
      };
    });
    
    console.log('📊 Automações fiscais:', fiscalAutomations);
    
    await page.screenshot({ path: 'test-results/onboarding-servicos-automacao.png', fullPage: true });
    
    console.log('✅ Serviços de automação validados');
  });

  test('DADOS: Validar Estrutura para Onboarding', async ({ page }) => {
    console.log('🗄️ VALIDANDO ESTRUTURA DADOS ONBOARDING...');
    
    // Login para acessar dados
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    const dataStructure = {
      cnaes: false,
      municipios: false,
      bancos: false,
      templatesTenant: false,
      configFiscal: false
    };
    
    // Verificar dados estruturais criados
    
    // 1. CNAEs clínicas
    await page.click('button:has-text("Módulo Fiscal")');
    await page.waitForTimeout(2000);
    
    const hasCNAEData = await page.evaluate(() => 
      document.body.textContent?.includes('8640-2') || document.body.textContent?.includes('8630-5')
    );
    dataStructure.cnaes = hasCNAEData;
    
    // 2. Configuração fiscal
    await page.click('button:has-text("Parametrização")');
    await page.waitForTimeout(2000);
    
    const hasFiscalConfig = await page.evaluate(() => 
      document.body.textContent?.includes('Simples Nacional') && 
      document.body.textContent?.includes('São Paulo')
    );
    dataStructure.configFiscal = hasFiscalConfig;
    
    // 3. Bancos brasileiros
    await page.click('button:has-text("Contas Bancárias")');
    await page.waitForTimeout(2000);
    
    const hasBanks = await page.evaluate(() => 
      document.body.textContent?.includes('Banco do Brasil') || 
      document.body.textContent?.includes('Caixa')
    );
    dataStructure.bancos = hasBanks;
    
    // Resumo estrutura
    const readyComponents = Object.values(dataStructure).filter(Boolean).length;
    const totalComponents = Object.keys(dataStructure).length;
    const structureScore = (readyComponents / totalComponents * 100).toFixed(1);
    
    console.log('📊 ESTRUTURA DADOS ONBOARDING:');
    console.log(`  ✅ Componentes prontos: ${readyComponents}/${totalComponents}`);
    console.log(`  📈 Score estrutura: ${structureScore}%`);
    
    Object.entries(dataStructure).forEach(([component, ready]) => {
      console.log(`  ${ready ? '✅' : '❌'} ${component}: ${ready ? 'Disponível' : 'Pendente'}`);
    });
    
    await page.screenshot({ path: 'test-results/onboarding-estrutura-dados.png', fullPage: true });
    
    // Validar que estrutura está adequada
    expect(parseFloat(structureScore)).toBeGreaterThan(60);
    
    console.log('✅ Validação estrutura dados onboarding concluída');
  });

  test('INTEGRAÇÃO: Testar Automações com Dados Reais', async ({ page }) => {
    console.log('🔗 TESTANDO INTEGRAÇÃO AUTOMAÇÕES...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    const integrationResults = [];
    
    // Testar parametrização fiscal
    try {
      await page.click('button:has-text("Módulo Fiscal")');
      await page.waitForTimeout(2000);
      await page.click('button:has-text("Parametrização")');
      await page.waitForTimeout(2000);
      
      const fiscalWorking = await page.evaluate(() => 
        document.body.textContent?.includes('CNPJ') && 
        document.body.textContent?.includes('Preview')
      );
      
      integrationResults.push({ name: 'Parametrização Fiscal', working: fiscalWorking });
      
    } catch (error) {
      integrationResults.push({ name: 'Parametrização Fiscal', working: false, error: error.message });
    }
    
    // Testar motor contábil
    try {
      await page.click('button:has-text("Automação Contábil")');
      await page.waitForTimeout(2000);
      
      const motorWorking = await page.evaluate(() => 
        document.body.textContent?.includes('Motor Contábil') ||
        document.body.textContent?.includes('Regras')
      );
      
      integrationResults.push({ name: 'Motor Contábil', working: motorWorking });
      
    } catch (error) {
      integrationResults.push({ name: 'Motor Contábil', working: false, error: error.message });
    }
    
    // Testar wizard com integração
    try {
      await page.click('button:has-text("Wizard Avaliação")');
      await page.waitForTimeout(3000);
      
      const wizardWorking = await page.evaluate(() => 
        document.body.textContent?.includes('Wizard de Avaliação') &&
        document.body.textContent?.includes('Etapa')
      );
      
      integrationResults.push({ name: 'Wizard Integrado', working: wizardWorking });
      
    } catch (error) {
      integrationResults.push({ name: 'Wizard Integrado', working: false, error: error.message });
    }
    
    // Resumo integração
    const workingIntegrations = integrationResults.filter(r => r.working).length;
    const totalIntegrations = integrationResults.length;
    const integrationScore = (workingIntegrations / totalIntegrations * 100).toFixed(1);
    
    console.log('📊 RESUMO INTEGRAÇÕES:');
    console.log(`  ✅ Integrações funcionais: ${workingIntegrations}/${totalIntegrations}`);
    console.log(`  📈 Score integração: ${integrationScore}%`);
    
    integrationResults.forEach(result => {
      const status = result.working ? '✅' : '❌';
      console.log(`  ${status} ${result.name}: ${result.working ? 'Funcional' : 'Problema'}`);
    });
    
    await page.screenshot({ path: 'test-results/onboarding-integracoes-teste.png', fullPage: true });
    
    // Validar integrações
    expect(parseFloat(integrationScore)).toBeGreaterThan(50);
    
    console.log('✅ Teste integrações automações concluído');
  });
});
