import { test, expect } from '@playwright/test';

test.describe('Teste de Navegação Admin - Jornadas por Persona', () => {
  
  test.beforeEach(async ({ page }) => {
    // Login como admin antes de cada teste
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('JORNADA ADMIN: Testar navegação Dashboard Gestão', async ({ page }) => {
    console.log('🎯 TESTANDO JORNADA ADMIN: Dashboard Gestão');
    
    // Clicar no Dashboard Gestão
    await page.click('button:has-text("Dashboard Gestão")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Dashboard Gestão: ${page.url()}`);
    await page.screenshot({ path: 'test-results/admin-dashboard-gestao.png', fullPage: true });
    
    // Mapear elementos disponíveis
    const dashboardElements = await page.evaluate(() => {
      return {
        title: document.title,
        url: window.location.href,
        visibleButtons: document.querySelectorAll('button:not([style*="display: none"])').length,
        visibleCards: document.querySelectorAll('[class*="card"], .card').length,
        visibleCharts: document.querySelectorAll('[class*="chart"], canvas, svg').length,
        bodyText: document.body.textContent?.substring(0, 1000) || '',
        hasKPIs: document.body.textContent?.includes('R$') || document.body.textContent?.includes('%'),
        hasReports: document.body.textContent?.toLowerCase().includes('relatório')
      };
    });
    
    console.log('📊 Dashboard Gestão elementos:', dashboardElements);
  });

  test('JORNADA PROFISSIONAL: Testar Wizard Avaliação', async ({ page }) => {
    console.log('👨‍⚕️ TESTANDO JORNADA PROFISSIONAL: Wizard Avaliação');
    
    // Clicar no Wizard Avaliação
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Wizard Avaliação: ${page.url()}`);
    await page.screenshot({ path: 'test-results/profissional-wizard-avaliacao.png', fullPage: true });
    
    // Verificar elementos do wizard
    const wizardElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasPatientSelection: document.body.textContent?.toLowerCase().includes('paciente'),
        hasSpecialtySelection: document.body.textContent?.toLowerCase().includes('especialidade'),
        hasAnamnesis: document.body.textContent?.toLowerCase().includes('anamnese'),
        hasOdontogram: document.body.textContent?.toLowerCase().includes('odontograma'),
        visibleForms: document.querySelectorAll('form').length,
        visibleInputs: document.querySelectorAll('input:not([type="hidden"])').length,
        visibleSelects: document.querySelectorAll('select').length,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('🧙‍⚕️ Wizard Avaliação elementos:', wizardElements);
  });

  test('JORNADA PROFISSIONAL: Testar Wizard Atendimento', async ({ page }) => {
    console.log('👨‍⚕️ TESTANDO JORNADA PROFISSIONAL: Wizard Atendimento');
    
    // Clicar no Wizard Atendimento
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Wizard Atendimento: ${page.url()}`);
    await page.screenshot({ path: 'test-results/profissional-wizard-atendimento.png', fullPage: true });
    
    const wizardElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasPatientInfo: document.body.textContent?.toLowerCase().includes('paciente'),
        hasProcedures: document.body.textContent?.toLowerCase().includes('procedimento'),
        hasMaterials: document.body.textContent?.toLowerCase().includes('material'),
        hasEvolution: document.body.textContent?.toLowerCase().includes('evolução'),
        hasPrescription: document.body.textContent?.toLowerCase().includes('prescrição'),
        visibleButtons: document.querySelectorAll('button').length,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('🏥 Wizard Atendimento elementos:', wizardElements);
  });

  test('JORNADA SECRETÁRIA: Testar Pacientes', async ({ page }) => {
    console.log('👩‍💼 TESTANDO JORNADA SECRETÁRIA: Pacientes');
    
    // Clicar em Pacientes
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Pacientes: ${page.url()}`);
    await page.screenshot({ path: 'test-results/secretaria-pacientes.png', fullPage: true });
    
    const patientsElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasPatientList: document.querySelectorAll('table, [class*="list"], [class*="grid"]').length > 0,
        hasSearchField: document.querySelectorAll('input[type="search"], input[placeholder*="buscar"], input[placeholder*="pesquisar"]').length > 0,
        hasNewPatientButton: document.body.textContent?.toLowerCase().includes('novo paciente') || document.body.textContent?.toLowerCase().includes('adicionar'),
        patientCount: (document.body.textContent?.match(/paciente/gi) || []).length,
        visibleRows: document.querySelectorAll('tr, [class*="row"]').length,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('👥 Pacientes elementos:', patientsElements);
  });

  test('JORNADA SECRETÁRIA: Testar Agendamentos', async ({ page }) => {
    console.log('👩‍💼 TESTANDO JORNADA SECRETÁRIA: Agendamentos');
    
    // Clicar em Agendar
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Agendar: ${page.url()}`);
    await page.screenshot({ path: 'test-results/secretaria-agendamentos.png', fullPage: true });
    
    const scheduleElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasCalendar: document.querySelectorAll('table, [class*="calendar"], [class*="schedule"]').length > 0,
        hasTimeSlots: document.body.textContent?.includes(':') && document.body.textContent?.includes('h'),
        hasProfessionalSelection: document.querySelectorAll('select, [class*="dropdown"]').length > 0,
        hasNewAppointmentButton: document.body.textContent?.toLowerCase().includes('novo') || document.body.textContent?.toLowerCase().includes('agendar'),
        appointmentCount: (document.body.textContent?.match(/consulta|agendamento/gi) || []).length,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('📅 Agendamentos elementos:', scheduleElements);
  });

  test('JORNADA FINANCEIRO: Testar Contas a Receber', async ({ page }) => {
    console.log('💰 TESTANDO JORNADA FINANCEIRO: Contas a Receber');
    
    // Clicar em Contas a Receber
    await page.click('button:has-text("Contas a Receber")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Contas a Receber: ${page.url()}`);
    await page.screenshot({ path: 'test-results/financeiro-contas-receber.png', fullPage: true });
    
    const receivablesElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasAccountsList: document.querySelectorAll('table, [class*="list"]').length > 0,
        hasPaymentButtons: document.body.textContent?.toLowerCase().includes('receber') || document.body.textContent?.toLowerCase().includes('pagar'),
        hasAmountValues: document.body.textContent?.includes('R$'),
        hasDueDates: document.body.textContent?.includes('/') || document.body.textContent?.includes('-'),
        hasStatusFilters: document.querySelectorAll('select, button[class*="filter"]').length > 0,
        accountCount: (document.body.textContent?.match(/conta|receber/gi) || []).length,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('💳 Contas a Receber elementos:', receivablesElements);
  });

  test('JORNADA VENDAS: Testar Vendas/Orçamentos', async ({ page }) => {
    console.log('💼 TESTANDO JORNADA VENDAS: Vendas');
    
    // Clicar em Vendas
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Vendas: ${page.url()}`);
    await page.screenshot({ path: 'test-results/vendas-dashboard.png', fullPage: true });
    
    const salesElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasKanban: document.querySelectorAll('[class*="kanban"], [class*="board"]').length > 0,
        hasQuotes: document.body.textContent?.toLowerCase().includes('orçamento'),
        hasContracts: document.body.textContent?.toLowerCase().includes('contrato'),
        hasLeads: document.body.textContent?.toLowerCase().includes('lead'),
        hasPipeline: document.body.textContent?.toLowerCase().includes('pipeline'),
        hasNewSaleButton: document.body.textContent?.toLowerCase().includes('novo'),
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('📊 Vendas elementos:', salesElements);
  });

  test('JORNADA COMPRAS: Testar Compras/Fornecedores', async ({ page }) => {
    console.log('🛒 TESTANDO JORNADA COMPRAS: Compras');
    
    // Clicar em Compras
    await page.click('button:has-text("Compras")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Compras: ${page.url()}`);
    await page.screenshot({ path: 'test-results/compras-dashboard.png', fullPage: true });
    
    const purchasesElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasPurchaseOrders: document.body.textContent?.toLowerCase().includes('pedido'),
        hasSuppliers: document.body.textContent?.toLowerCase().includes('fornecedor'),
        hasNFe: document.body.textContent?.toLowerCase().includes('nf'),
        hasInventory: document.body.textContent?.toLowerCase().includes('estoque'),
        hasNewPurchaseButton: document.body.textContent?.toLowerCase().includes('novo'),
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('🏪 Compras elementos:', purchasesElements);
  });

  test('JORNADA CONTÁBIL: Testar Relatórios', async ({ page }) => {
    console.log('📊 TESTANDO JORNADA CONTÁBIL: Relatórios');
    
    // Clicar em Relatórios
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(2000);
    
    console.log(`📍 URL após Relatórios: ${page.url()}`);
    await page.screenshot({ path: 'test-results/contabil-relatorios.png', fullPage: true });
    
    const reportsElements = await page.evaluate(() => {
      return {
        url: window.location.href,
        hasDRE: document.body.textContent?.toLowerCase().includes('dre'),
        hasBalanceSheet: document.body.textContent?.toLowerCase().includes('balanço'),
        hasSPED: document.body.textContent?.toLowerCase().includes('sped'),
        hasCharts: document.querySelectorAll('canvas, svg, [class*="chart"]').length > 0,
        hasExportButtons: document.body.textContent?.toLowerCase().includes('exportar') || document.body.textContent?.toLowerCase().includes('download'),
        hasDateFilters: document.querySelectorAll('input[type="date"], select').length > 0,
        bodyText: document.body.textContent?.substring(0, 1000) || ''
      };
    });
    
    console.log('📈 Relatórios elementos:', reportsElements);
  });

  test('TESTE MICROSERVIÇOS: Verificar APIs e Integrações', async ({ page }) => {
    console.log('🔧 TESTANDO MICROSERVIÇOS: APIs e Integrações');
    
    // Monitorar requests de rede durante navegação
    const networkRequests = [];
    page.on('request', request => {
      networkRequests.push({
        url: request.url(),
        method: request.method(),
        resourceType: request.resourceType()
      });
    });
    
    const networkResponses = [];
    page.on('response', response => {
      networkResponses.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText()
      });
    });
    
    // Navegar por alguns módulos para capturar requests
    await page.click('button:has-text("Dashboard Financeiro")');
    await page.waitForTimeout(2000);
    
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(2000);
    
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(2000);
    
    // Filtrar apenas requests relevantes (APIs)
    const apiRequests = networkRequests.filter(req => 
      req.url.includes('/api/') || 
      req.url.includes('supabase') ||
      req.resourceType === 'xhr' ||
      req.resourceType === 'fetch'
    );
    
    const apiResponses = networkResponses.filter(resp => 
      resp.url.includes('/api/') || 
      resp.url.includes('supabase') ||
      resp.status >= 400
    );
    
    console.log(`🌐 API Requests capturados: ${apiRequests.length}`);
    apiRequests.slice(0, 10).forEach((req, index) => {
      console.log(`  ${index + 1}. [${req.method}] ${req.url.substring(0, 80)}`);
    });
    
    console.log(`📡 API Responses capturados: ${apiResponses.length}`);
    apiResponses.slice(0, 10).forEach((resp, index) => {
      console.log(`  ${index + 1}. [${resp.status}] ${resp.url.substring(0, 80)}`);
    });
    
    // Verificar erros de console
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    console.log(`🚨 Erros de console detectados: ${consoleErrors.length}`);
    consoleErrors.slice(0, 5).forEach((error, index) => {
      console.log(`  ${index + 1}. ${error.substring(0, 100)}`);
    });
  });
});
