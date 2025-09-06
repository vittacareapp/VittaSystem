import { test, expect } from '@playwright/test';

test.describe('Debug: Estrutura de Dados Wizard Avaliação', () => {
  
  test('Investigar Estrutura de Dados dos Pacientes Agendados', async ({ page }) => {
    console.log('🔍 INVESTIGANDO ESTRUTURA DE DADOS...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para wizard
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Interceptar requests de rede para ver dados
    const networkData = [];
    page.on('response', async response => {
      if (response.url().includes('appointments') && response.status() === 200) {
        try {
          const data = await response.json();
          networkData.push({
            url: response.url(),
            data: data,
            timestamp: Date.now()
          });
        } catch (e) {
          console.log('Erro ao capturar response:', e.message);
        }
      }
    });
    
    // Aguardar carregamento e capturar dados
    await page.waitForTimeout(5000);
    
    // Analisar estrutura de dados via JavaScript
    const dataStructure = await page.evaluate(() => {
      // Tentar acessar dados diretamente do React
      const patientCards = Array.from(document.querySelectorAll('div[class*="cursor-pointer"]'));
      
      return {
        patientCardsFound: patientCards.length,
        cardData: patientCards.slice(0, 3).map((card, index) => ({
          index: index,
          innerHTML: card.innerHTML.substring(0, 200),
          textContent: card.textContent?.trim().substring(0, 100),
          hasClickHandler: card.onclick !== null,
          className: card.className,
          hasPatientDemo: card.textContent?.includes('Paciente Demo')
        })),
        consoleErrors: [], // Será preenchido se houver
        hasReactDevTools: window.__REACT_DEVTOOLS_GLOBAL_HOOK__ !== undefined
      };
    });
    
    console.log('📊 ESTRUTURA DE DADOS:');
    console.log(`  📋 Cards de paciente encontrados: ${dataStructure.patientCardsFound}`);
    console.log(`  🔍 Dados dos cards:`, dataStructure.cardData);
    console.log(`  🌐 Responses capturadas: ${networkData.length}`);
    
    if (networkData.length > 0) {
      console.log('  📡 Dados da API:');
      networkData.forEach((item, index) => {
        console.log(`    ${index + 1}. ${item.url}`);
        console.log(`       Dados: ${JSON.stringify(item.data).substring(0, 200)}`);
      });
    }
    
    // Tentar clicar manualmente no card e debugar
    if (dataStructure.patientCardsFound > 0) {
      console.log('🧪 TESTANDO CLIQUE MANUAL NO CARD...');
      
      // Usar seletor mais específico
      const specificCard = await page.locator('div:has-text("Paciente Demo")').first();
      
      if (await specificCard.isVisible()) {
        console.log('  👁️ Card específico visível');
        
        // Verificar estado antes do clique
        const beforeClick = await page.evaluate(() => {
          return {
            selectedPatientState: 'não detectado', // Tentaremos acessar estado React se possível
            continueButtonDisabled: document.querySelector('button:has-text("Continuar")')?.disabled || true
          };
        });
        
        console.log('  📊 Antes do clique:', beforeClick);
        
        // Clicar no card
        await specificCard.click();
        await page.waitForTimeout(2000);
        
        // Verificar estado após clique
        const afterClick = await page.evaluate(() => {
          return {
            cardVisuallySelected: document.querySelector('[class*="border-blue-500"]') !== null,
            continueButtonDisabled: document.querySelector('button:has-text("Continuar")')?.disabled || true,
            cardClasses: Array.from(document.querySelectorAll('div[class*="cursor-pointer"]')).map(card => 
              card.className
            ).slice(0, 3)
          };
        });
        
        console.log('  📊 Após clique:', afterClick);
        
        if (afterClick.cardVisuallySelected && !afterClick.continueButtonDisabled) {
          console.log('  ✅ Seleção funcionou - botão habilitado');
        } else if (afterClick.cardVisuallySelected && afterClick.continueButtonDisabled) {
          console.log('  ⚠️ Card selecionado visualmente mas botão ainda desabilitado');
        } else {
          console.log('  ❌ Seleção não funcionou - card não selecionado visualmente');
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/wizard-data-structure-debug.png', fullPage: true });
    
    console.log('✅ Debug estrutura de dados concluído');
  });
});
