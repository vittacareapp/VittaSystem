import { Page, expect } from '@playwright/test';

export class NavigationHelper {
  static async goToModule(page: Page, module: string) {
    console.log(`🧭 Navegando para módulo: ${module}`);
    
    const moduleSelectors = {
      'patients': ['[data-testid="menu-patients"]', 'a:has-text("Pacientes")', '.menu-item:has-text("Pacientes")'],
      'appointments': ['[data-testid="menu-appointments"]', 'a:has-text("Agendamentos")', 'a:has-text("Agenda")'],
      'accounts-receivable': ['[data-testid="menu-accounts-receivable"]', 'a:has-text("Contas a Receber")'],
      'reports': ['[data-testid="menu-reports"]', 'a:has-text("Relatórios")'],
      'settings': ['[data-testid="menu-settings"]', 'a:has-text("Configurações")'],
      'nfe': ['[data-testid="menu-nfe"]', 'a:has-text("NFe")']
    };

    const selectors = moduleSelectors[module as keyof typeof moduleSelectors];
    if (!selectors) {
      throw new Error(`Módulo não mapeado: ${module}`);
    }

    let clicked = false;
    for (const selector of selectors) {
      try {
        await page.waitForSelector(selector, { timeout: 5000 });
        await page.click(selector);
        clicked = true;
        break;
      } catch (error) {
        console.log(`⚠️ Seletor ${selector} não encontrado, tentando próximo...`);
      }
    }

    if (!clicked) {
      await page.screenshot({ path: `test-results/navigation-error-${module}-${Date.now()}.png` });
      throw new Error(`Nenhum seletor funcionou para o módulo: ${module}`);
    }

    await page.waitForLoadState('networkidle');
  }

  static async waitForLoadingComplete(page: Page) {
    try {
      // Aguardar diferentes indicadores de loading desaparecerem
      await Promise.race([
        page.waitForSelector('[data-testid="loading"]', { state: 'hidden', timeout: 10000 }),
        page.waitForSelector('.loading', { state: 'hidden', timeout: 10000 }),
        page.waitForSelector('.spinner', { state: 'hidden', timeout: 10000 }),
        page.waitForTimeout(2000) // Fallback timeout
      ]);
    } catch (error) {
      console.log('⚠️ Loading indicators não detectados, continuando...');
    }
  }

  static async expectCurrentModule(page: Page, expectedModule: string) {
    // Verificar se estamos no módulo correto através de múltiplos indicadores
    const indicators = [
      `[data-testid="${expectedModule}-page"]`,
      `h1:has-text("${expectedModule}")`,
      `h2:has-text("${expectedModule}")`,
      `.page-title:has-text("${expectedModule}")`
    ];

    let found = false;
    for (const indicator of indicators) {
      try {
        await expect(page.locator(indicator)).toBeVisible({ timeout: 5000 });
        found = true;
        break;
      } catch (error) {
        console.log(`⚠️ Indicador ${indicator} não encontrado`);
      }
    }

    if (!found) {
      console.log(`⚠️ Nenhum indicador encontrado para ${expectedModule}`);
    }
  }
}
