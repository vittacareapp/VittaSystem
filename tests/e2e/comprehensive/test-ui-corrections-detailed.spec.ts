import { test, expect } from '@playwright/test';
import { TestFramework } from '../framework/TestFramework';

test.describe('Testes Detalhados - Correções UI Aplicadas', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('CORREÇÃO UI #1: Wizard Avaliação - Botão Continuar Detalhado', async ({ page }) => {
    const framework = new TestFramework(page, 'wizard-avaliacao-continuar');
    
    console.log('🧙‍⚕️ TESTE DETALHADO: Wizard Avaliação - Botão Continuar...');
    
    // Teste detalhado do wizard
    const wizardResult = await framework.testFeature(
      'Wizard Avaliação - Carregamento Completo',
      async () => {
        await page.click('button:has-text("Wizard Avaliação")');
        await page.waitForTimeout(4000);
        
        // Análise detalhada do wizard
        const wizardAnalysis = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            wizard_title: text.includes('Wizard de Avaliação'),
            progress_indicator: text.includes('Etapa 1 de 11'),
            patient_selection: text.includes('Seleção do Paciente'),
            available_patients: (text.match(/Paciente Demo/g) || []).length,
            continue_button: text.includes('Continuar'),
            select_button: text.includes('Selecionar'),
            step_navigation: text.includes('Anterior') || text.includes('Próximo'),
            form_elements: document.querySelectorAll('input, select, button').length
          };
        });
        
        // Validações específicas
        if (!wizardAnalysis.wizard_title) {
          throw new Error('Título do wizard não encontrado');
        }
        
        if (!wizardAnalysis.progress_indicator) {
          throw new Error('Indicador de progresso não encontrado');
        }
        
        if (wizardAnalysis.available_patients === 0) {
          throw new Error('Nenhum paciente disponível para seleção');
        }
        
        if (!wizardAnalysis.continue_button && !wizardAnalysis.select_button) {
          throw new Error('Botão de navegação não encontrado');
        }
        
        return wizardAnalysis;
      },
      'Wizard deve carregar com título, progresso, pacientes e botão navegação',
      'WIZARD'
    );
    
    // Teste específico do botão Continuar
    if (wizardResult.success) {
      await framework.testFeature(
        'Wizard Avaliação - Navegação Entre Etapas',
        async () => {
          // Tentar selecionar paciente primeiro
          const selectButton = await page.locator('button:has-text("Selecionar")');
          if (await selectButton.isVisible()) {
            await selectButton.click();
            await page.waitForTimeout(1000);
          }
          
          // Capturar etapa atual
          const beforeStep = await page.evaluate(() => 
            document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
          );
          
          // Tentar continuar
          const continueButton = await page.locator('button:has-text("Continuar")');
          await continueButton.click({ force: true }); // Forçar clique para testar lógica
          await page.waitForTimeout(3000);
          
          // Verificar se avançou
          const afterStep = await page.evaluate(() => 
            document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
          );
          
          const stepAdvanced = beforeStep !== afterStep;
          const hasNextStepContent = await page.evaluate(() => 
            document.body.textContent?.includes('Complemento') ||
            document.body.textContent?.includes('Etapa 2')
          );
          
          if (!stepAdvanced && !hasNextStepContent) {
            throw new Error(`Etapa não avançou: ${beforeStep} → ${afterStep}`);
          }
          
          return {
            before_step: beforeStep,
            after_step: afterStep,
            step_advanced: stepAdvanced,
            has_next_content: hasNextStepContent,
            success: stepAdvanced || hasNextStepContent
          };
        },
        'Wizard deve permitir navegação entre etapas após seleção de paciente',
        'WIZARD'
      );
    }
    
    const summary = await framework.finalize();
    console.log(`🧙‍⚕️ Wizard Avaliação: ${summary.critical_issues} issues críticas`);
  });

  test('CORREÇÃO UI #2: Dashboard Gestão - Dados Reais Detalhado', async ({ page }) => {
    const framework = new TestFramework(page, 'dashboard-gestao-dados');
    
    console.log('📊 TESTE DETALHADO: Dashboard Gestão - Dados Reais...');
    
    await framework.testFeature(
      'Dashboard Gestão - KPIs Funcionais',
      async () => {
        await page.click('button:has-text("Dashboard Gestão")');
        await page.waitForTimeout(3000);
        
        const dashboardAnalysis = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            title_present: text.includes('Dashboard de Gestão') || text.includes('Dashboard Gestão'),
            has_kpi_sections: text.includes('Fornecedores') || text.includes('Contas') || text.includes('Lançamentos'),
            has_numbers: (text.match(/\d+/g) || []).filter(num => parseInt(num) > 0),
            has_real_data: text.includes('11') || text.includes('89') || text.includes('156'),
            has_recent_entries: text.includes('Recentes') || text.includes('Histórico'),
            has_alerts: text.includes('Alertas') || text.includes('Orçamentários'),
            content_rich: text.length > 1500,
            kpi_cards: document.querySelectorAll('[class*="kpi"], [class*="card"]').length
          };
        });
        
        // Validações específicas
        if (!dashboardAnalysis.title_present) {
          throw new Error('Título do Dashboard Gestão não encontrado');
        }
        
        if (!dashboardAnalysis.has_kpi_sections) {
          throw new Error('Seções de KPI não encontradas');
        }
        
        if (dashboardAnalysis.has_numbers.length < 5) {
          throw new Error(`Poucos dados numéricos: ${dashboardAnalysis.has_numbers.length}`);
        }
        
        if (!dashboardAnalysis.content_rich) {
          throw new Error(`Conteúdo insuficiente: ${dashboardAnalysis.content_rich} chars`);
        }
        
        return dashboardAnalysis;
      },
      'Dashboard Gestão deve exibir KPIs, dados numéricos e conteúdo rico',
      'DASHBOARD'
    );
    
    const summary = await framework.finalize();
    console.log(`📊 Dashboard Gestão: ${summary.critical_issues} issues críticas`);
  });

  test('CORREÇÃO UI #3: Profissionais - Botões Ações Detalhado', async ({ page }) => {
    const framework = new TestFramework(page, 'profissionais-botoes-acoes');
    
    console.log('👨‍⚕️ TESTE DETALHADO: Profissionais - Botões Ações...');
    
    await framework.testFeature(
      'Profissionais - Lista e Ações',
      async () => {
        await page.click('button:has-text("Profissionais")');
        await page.waitForTimeout(3000);
        
        const professionalsAnalysis = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            has_professionals_list: text.includes('Dr.') || text.includes('Profissional'),
            professional_count: (text.match(/Dr\.|Dra\./g) || []).length,
            has_action_buttons: document.querySelectorAll('button[title*="Agenda"], button[title*="Editar"]').length,
            has_tooltips: Array.from(document.querySelectorAll('button')).some(btn => 
              btn.title && btn.title.length > 0
            ),
            button_details: Array.from(document.querySelectorAll('button[title]')).slice(0, 5).map(btn => ({
              title: btn.title,
              visible: btn.offsetParent !== null,
              disabled: btn.disabled
            }))
          };
        });
        
        if (professionalsAnalysis.professional_count === 0) {
          throw new Error('Nenhum profissional encontrado na lista');
        }
        
        if (professionalsAnalysis.has_action_buttons === 0) {
          throw new Error('Botões de ação não encontrados');
        }
        
        return professionalsAnalysis;
      },
      'Lista profissionais deve ter profissionais e botões de ação funcionais',
      'UI'
    );
    
    // Teste específico botão agenda
    await framework.testButton(
      'button[title*="Agenda"]',
      'NAVIGATION',
      'Agenda Profissional'
    );
    
    const summary = await framework.finalize();
    console.log(`👨‍⚕️ Profissionais: ${summary.critical_issues} issues críticas`);
  });

  test('CORREÇÃO UI #4: Exports Relatórios Detalhado', async ({ page }) => {
    const framework = new TestFramework(page, 'exports-relatorios');
    
    console.log('📤 TESTE DETALHADO: Exports Relatórios...');
    
    await framework.testFeature(
      'Relatórios - Exports Funcionais',
      async () => {
        await page.click('button:has-text("Relatórios")');
        await page.waitForTimeout(3000);
        
        const downloads = [];
        page.on('download', download => {
          downloads.push({
            filename: download.suggestedFilename(),
            timestamp: Date.now()
          });
        });
        
        const exportButtons = await page.evaluate(() => {
          return Array.from(document.querySelectorAll('button')).filter(btn => 
            btn.textContent?.includes('PDF') || 
            btn.textContent?.includes('Excel') || 
            btn.textContent?.includes('CSV')
          ).map(btn => ({
            text: btn.textContent?.trim(),
            visible: btn.offsetParent !== null,
            disabled: btn.disabled
          }));
        });
        
        if (exportButtons.length === 0) {
          throw new Error('Botões de export não encontrados');
        }
        
        // Testar export PDF
        await page.click('button:has-text("PDF")');
        await page.waitForTimeout(3000);
        
        const pdfDownloaded = downloads.some(d => d.filename?.includes('.pdf'));
        
        if (!pdfDownloaded) {
          throw new Error('Download PDF não funcionou');
        }
        
        return {
          export_buttons: exportButtons,
          downloads_triggered: downloads.length,
          pdf_success: pdfDownloaded,
          success: pdfDownloaded
        };
      },
      'Botões export devem gerar downloads funcionais de PDF, Excel e CSV',
      'FUNCTIONALITY'
    );
    
    const summary = await framework.finalize();
    console.log(`📤 Exports: ${summary.critical_issues} issues críticas`);
  });

  test('RESUMO CORREÇÕES UI: Consolidação de Issues', async ({ page }) => {
    const framework = new TestFramework(page, 'resumo-correcoes-ui');
    
    console.log('📋 RESUMO CONSOLIDADO: Correções UI...');
    
    const correctionsSummary = {
      wizard_avaliacao: false,
      dashboard_gestao: false,
      profissionais_acoes: false,
      exports_relatorios: false,
      navegacao_geral: false
    };
    
    // Teste rápido de cada correção
    const corrections = [
      { name: 'Wizard Avaliação', button: 'Wizard Avaliação', content: 'Etapa 1 de 11' },
      { name: 'Dashboard Gestão', button: 'Dashboard Gestão', content: 'Dashboard' },
      { name: 'Profissionais', button: 'Profissionais', content: 'Dr.' },
      { name: 'Relatórios', button: 'Relatórios', content: 'PDF' }
    ];
    
    for (const correction of corrections) {
      try {
        const working = await framework.testNavigation(correction.button, correction.content, 3000);
        correctionsSummary[correction.name.toLowerCase().replace(' ', '_')] = working;
        
      } catch (error) {
        console.log(`❌ ${correction.name}: ${error.message}`);
      }
    }
    
    // Teste navegação geral
    const moduleCount = Object.values(correctionsSummary).filter(Boolean).length;
    correctionsSummary.navegacao_geral = moduleCount >= 3;
    
    const summary = await framework.finalize();
    
    const workingCorrections = Object.values(correctionsSummary).filter(Boolean).length;
    const totalCorrections = Object.keys(correctionsSummary).length;
    const correctionsScore = (workingCorrections / totalCorrections * 100).toFixed(1);
    
    console.log('📊 RESUMO CORREÇÕES UI:');
    console.log(`  ✅ Correções funcionais: ${workingCorrections}/${totalCorrections}`);
    console.log(`  📈 Score correções: ${correctionsScore}%`);
    console.log(`  📝 Issues registradas: ${summary.issues_count}`);
    console.log(`  🔴 Issues críticas: ${summary.critical_issues}`);
    
    Object.entries(correctionsSummary).forEach(([correction, working]) => {
      console.log(`  ${working ? '✅' : '❌'} ${correction}: ${working ? 'Funcional' : 'Problema'}`);
    });
    
    // Validar que correções foram efetivas
    expect(parseFloat(correctionsScore)).toBeGreaterThan(60);
    
    console.log('✅ Resumo correções UI concluído');
  });
});
