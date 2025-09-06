import { test, expect } from '@playwright/test';
import { TestFramework } from '../framework/TestFramework';

test.describe('Testes Detalhados - Automações Brasil', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('AUTOMAÇÃO #1: Parametrização Fiscal - Teste Completo', async ({ page }) => {
    const framework = new TestFramework(page, 'parametrizacao-fiscal');
    
    console.log('🏛️ TESTE DETALHADO: Parametrização Fiscal...');
    
    await framework.testFeature(
      'Parametrização Fiscal - Interface e Funcionalidade',
      async () => {
        await page.click('button:has-text("Módulo Fiscal")');
        await page.waitForTimeout(3000);
        
        // Verificar se aba Parametrização existe
        const paramTab = await page.locator('button:has-text("Parametrização")');
        const tabExists = await paramTab.isVisible();
        
        if (!tabExists) {
          throw new Error('Aba Parametrização não encontrada no Módulo Fiscal');
        }
        
        await paramTab.click();
        await page.waitForTimeout(3000);
        
        // Análise detalhada da interface
        const paramAnalysis = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            title: text.includes('Parametrização Fiscal da Clínica'),
            cnpj_field: text.includes('CNPJ'),
            cnae_select: text.includes('CNAE Principal'),
            municipio_select: text.includes('Município'),
            regime_options: text.includes('Regime Tributário'),
            simples_nacional: text.includes('Simples Nacional'),
            mei_option: text.includes('MEI'),
            preview_section: text.includes('Preview Cálculo'),
            save_button: text.includes('Salvar Configuração'),
            status_section: text.includes('Status da Configuração'),
            
            // Contadores de elementos
            input_count: document.querySelectorAll('input').length,
            select_count: document.querySelectorAll('select').length,
            button_count: document.querySelectorAll('button').length,
            
            // Dados pré-carregados
            sao_paulo_selected: text.includes('São Paulo'),
            iss_configured: text.includes('5,00') || text.includes('5%'),
            cnae_odonto: text.includes('8640-2')
          };
        });
        
        // Validações específicas
        const requiredFields = [
          'title', 'cnpj_field', 'cnae_select', 'municipio_select', 
          'regime_options', 'preview_section', 'save_button'
        ];
        
        const missingFields = requiredFields.filter(field => !paramAnalysis[field]);
        
        if (missingFields.length > 0) {
          throw new Error(`Campos obrigatórios ausentes: ${missingFields.join(', ')}`);
        }
        
        if (paramAnalysis.input_count < 2) {
          throw new Error(`Poucos campos input: ${paramAnalysis.input_count}`);
        }
        
        if (paramAnalysis.select_count < 1) {
          throw new Error(`Poucos campos select: ${paramAnalysis.select_count}`);
        }
        
        return paramAnalysis;
      },
      'Parametrização fiscal deve ter interface completa com todos os campos necessários',
      'FISCAL'
    );
    
    // Teste funcionalidade CNPJ
    await framework.testFeature(
      'Parametrização - Funcionalidade CNPJ',
      async () => {
        const cnpjInput = await page.locator('input[placeholder*="CNPJ"]').first();
        
        if (!(await cnpjInput.isVisible())) {
          throw new Error('Campo CNPJ não encontrado');
        }
        
        // Testar preenchimento
        await cnpjInput.fill('11222333000181');
        await page.waitForTimeout(2000);
        
        const cnpjResult = await page.evaluate(() => {
          const input = document.querySelector('input[placeholder*="CNPJ"]') as HTMLInputElement;
          return {
            value: input?.value || '',
            has_formatting: input?.value?.includes('.') || input?.value?.includes('/'),
            has_validation: document.body.textContent?.includes('válido') || document.body.textContent?.includes('inválido')
          };
        });
        
        return cnpjResult;
      },
      'Campo CNPJ deve aceitar digitação e aplicar validação/formatação',
      'FISCAL'
    );
    
    const summary = await framework.finalize();
    console.log(`🏛️ Parametrização Fiscal: ${summary.critical_issues} issues críticas`);
  });

  test('AUTOMAÇÃO #2: Motor Contábil - Teste Completo', async ({ page }) => {
    const framework = new TestFramework(page, 'motor-contabil');
    
    console.log('⚙️ TESTE DETALHADO: Motor Contábil...');
    
    await framework.testFeature(
      'Motor Contábil - Interface e Regras',
      async () => {
        await page.click('button:has-text("Módulo Fiscal")');
        await page.waitForTimeout(3000);
        
        await page.click('button:has-text("Automação Contábil")');
        await page.waitForTimeout(3000);
        
        const motorAnalysis = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            title: text.includes('Motor Contábil'),
            has_events: text.includes('Eventos') || text.includes('Sistema'),
            has_rules: text.includes('Regras') || text.includes('Configuradas'),
            has_validation: text.includes('Validação') || text.includes('Balancete'),
            has_compliance: text.includes('Partidas dobradas') || text.includes('automáticas'),
            
            // Eventos específicos
            venda_servico: text.includes('VENDA_SERVICO'),
            compra_material: text.includes('COMPRA_MATERIAL'),
            recebimento: text.includes('RECEBIMENTO'),
            
            // Interface elementos
            preview_buttons: document.querySelectorAll('button[title*="Preview"]').length,
            event_cards: document.querySelectorAll('[class*="card"], [class*="event"]').length,
            content_loaded: text.length > 1000
          };
        });
        
        const success = motorAnalysis.content_loaded && 
                       (motorAnalysis.has_events || motorAnalysis.has_rules);
        
        if (!success) {
          throw new Error(`Motor contábil não carregou adequadamente: ${JSON.stringify(motorAnalysis)}`);
        }
        
        return motorAnalysis;
      },
      'Motor contábil deve carregar com eventos, regras e validação',
      'FISCAL'
    );
    
    const summary = await framework.finalize();
    console.log(`⚙️ Motor Contábil: ${summary.critical_issues} issues críticas`);
  });

  test('AUTOMAÇÃO #3: BrasilAPI - Validação Serviços', async ({ page }) => {
    const framework = new TestFramework(page, 'brasilapi-services');
    
    console.log('🇧🇷 TESTE DETALHADO: BrasilAPI Services...');
    
    await framework.testFeature(
      'BrasilAPI - Dados Estruturais Disponíveis',
      async () => {
        // Testar dados CNAEs
        await page.click('button:has-text("Módulo Fiscal")');
        await page.waitForTimeout(2000);
        await page.click('button:has-text("Parametrização")');
        await page.waitForTimeout(2000);
        
        const brasilApiData = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            has_cnae_options: text.includes('8640-2') || text.includes('8630-5'),
            has_municipio_options: text.includes('São Paulo') || text.includes('Rio de Janeiro'),
            has_regime_options: text.includes('Simples Nacional') && text.includes('MEI'),
            
            // Verificar selects com dados
            cnae_select_options: (() => {
              const select = Array.from(document.querySelectorAll('select')).find(s => 
                Array.from(s.options).some(opt => opt.text.includes('8640') || opt.text.includes('8630'))
              );
              return select ? select.options.length : 0;
            })(),
            
            municipio_select_options: (() => {
              const select = Array.from(document.querySelectorAll('select')).find(s => 
                Array.from(s.options).some(opt => opt.text.includes('São Paulo'))
              );
              return select ? select.options.length : 0;
            })()
          };
        });
        
        if (brasilApiData.cnae_select_options === 0) {
          throw new Error('CNAEs não carregados');
        }
        
        if (!brasilApiData.has_regime_options) {
          throw new Error('Opções de regime tributário não encontradas');
        }
        
        return brasilApiData;
      },
      'BrasilAPI deve fornecer dados de CNAEs, municípios e regimes tributários',
      'DATA'
    );
    
    const summary = await framework.finalize();
    console.log(`🇧🇷 BrasilAPI: ${summary.critical_issues} issues críticas`);
  });
});
