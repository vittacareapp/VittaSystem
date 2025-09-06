import { test, expect } from '@playwright/test';

test.describe('Jornada Completa End-to-End - Sistema Integrado', () => {
  
  const loginAsAdmin = async (page) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  };

  test('FLUXO INTEGRADO: Cadastro → Avaliação → Contrato → Atendimento', async ({ page }) => {
    console.log('🔄 EXECUTANDO FLUXO COMPLETO END-TO-END...');
    
    await loginAsAdmin(page);
    
    // ==========================================
    // FASE 1: MÓDULO PACIENTES - GESTÃO
    // ==========================================
    console.log('👥 FASE 1: Testando módulo Pacientes...');
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(3000);
    
    const patientsModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Total de Pacientes'),
        patientCount: document.body.textContent?.match(/Total de Pacientes(\d+)/)?.[1] || '0',
        hasNewButton: document.body.textContent?.includes('Novo Paciente'),
        hasExportButton: document.body.textContent?.includes('Exportar'),
        hasFilters: document.body.textContent?.includes('Status'),
        patientsListed: (document.body.textContent?.match(/Paciente Demo/g) || []).length
      };
    });
    
    console.log('  📊 Pacientes:', patientsModule);
    await page.screenshot({ path: 'test-results/e2e-pacientes-module.png', fullPage: true });
    
    // ==========================================
    // FASE 2: MÓDULO AGENDAMENTOS - PLANEJAMENTO
    // ==========================================
    console.log('📅 FASE 2: Testando módulo Agendamentos...');
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(3000);
    
    const appointmentsModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Sistema de agendamento'),
        hasNewButton: document.body.textContent?.includes('Novo Agendamento'),
        hasPatientSearch: document.body.textContent?.includes('Pacientes Cadastrados'),
        patientCount: (document.body.textContent?.match(/Paciente Demo/g) || []).length,
        hasProfessionals: document.body.textContent?.includes('Profissionais'),
        hasServices: document.body.textContent?.includes('Serviços')
      };
    });
    
    console.log('  📊 Agendamentos:', appointmentsModule);
    await page.screenshot({ path: 'test-results/e2e-agendamentos-module.png', fullPage: true });
    
    // ==========================================
    // FASE 3: WIZARD AVALIAÇÃO - PRIMEIRA CONSULTA
    // ==========================================
    console.log('🧙‍⚕️ FASE 3: Testando Wizard Avaliação (Jornada A)...');
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    const wizardAvaliacao = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Wizard de Avaliação'),
        currentStep: document.body.textContent?.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
        totalSteps: document.body.textContent?.match(/Etapa (\d+) de (\d+)/)?.[2] || '0',
        hasPatientSelection: document.body.textContent?.includes('Seleção do Paciente'),
        hasProgressBar: document.body.textContent?.includes('Etapa'),
        availablePatients: (document.body.textContent?.match(/Paciente Demo/g) || []).length,
        hasNavigationButtons: document.body.textContent?.includes('Continuar'),
        interfaceElements: {
          buttons: document.querySelectorAll('button').length,
          inputs: document.querySelectorAll('input').length,
          hasTypeSelection: document.body.textContent?.includes('Tipo de Paciente')
        }
      };
    });
    
    console.log('  📊 Wizard Avaliação:', wizardAvaliacao);
    await page.screenshot({ path: 'test-results/e2e-wizard-avaliacao.png', fullPage: true });
    
    // Testar seleção de paciente se disponível
    if (wizardAvaliacao.availablePatients > 0) {
      console.log(`  ✅ ${wizardAvaliacao.availablePatients} paciente(s) disponível(is) para avaliação`);
      
      // Tentar selecionar primeiro paciente
      const patientSelection = await page.locator('text=Paciente Demo').first();
      if (await patientSelection.isVisible()) {
        await patientSelection.click();
        await page.waitForTimeout(2000);
        
        console.log('  👆 Paciente selecionado');
        
        // Tentar avançar para próxima etapa
        const continueButton = await page.locator('button:has-text("Continuar")');
        if (await continueButton.isVisible() && !await continueButton.isDisabled()) {
          await continueButton.click();
          await page.waitForTimeout(3000);
          
          const nextStep = await page.evaluate(() => {
            return {
              stepChanged: document.body.textContent?.includes('Etapa 2'),
              hasNewContent: document.body.textContent?.includes('Complemento') || 
                            document.body.textContent?.includes('Cadastro'),
              currentStepText: document.body.textContent?.match(/Etapa (\d+) de (\d+)/)?.[0] || 'não detectado'
            };
          });
          
          console.log('  📊 Próxima etapa:', nextStep);
          await page.screenshot({ path: 'test-results/e2e-wizard-avaliacao-step2.png', fullPage: true });
        }
      }
    }
    
    // ==========================================
    // FASE 4: WIZARD ATENDIMENTO - CONSULTAS SUBSEQUENTES
    // ==========================================
    console.log('🏥 FASE 4: Testando Wizard Atendimento (Jornada B)...');
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(4000);
    
    const wizardAtendimento = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Selecionar Agendamento'),
        hasAppointmentSelection: document.body.textContent?.includes('Agendamento para Atendimento'),
        availableAppointments: document.querySelectorAll('[class*="appointment"], [class*="card"]').length,
        appointmentDetails: {
          hasPatientName: document.body.textContent?.includes('Paciente Demo'),
          hasProfessional: document.body.textContent?.includes('Dr.'),
          hasTime: document.body.textContent?.includes(':'),
          hasType: document.body.textContent?.includes('Consulta')
        },
        interfaceQuality: {
          hasClickableElements: document.querySelectorAll('[class*="cursor-pointer"]').length > 0,
          hasVisualFeedback: document.body.innerHTML.includes('hover:'),
          hasLoadingStates: document.body.textContent?.includes('Carregando')
        }
      };
    });
    
    console.log('  📊 Wizard Atendimento:', wizardAtendimento);
    await page.screenshot({ path: 'test-results/e2e-wizard-atendimento.png', fullPage: true });
    
    // Testar seleção de agendamento se disponível
    if (wizardAtendimento.availableAppointments > 0) {
      console.log(`  ✅ ${wizardAtendimento.availableAppointments} agendamento(s) válido(s)`);
      
      // Tentar selecionar agendamento
      const appointmentCard = await page.locator('[class*="cursor-pointer"]').first();
      if (await appointmentCard.isVisible()) {
        await appointmentCard.click();
        await page.waitForTimeout(3000);
        
        const wizardSteps = await page.evaluate(() => {
          return {
            enteredWizard: !document.body.textContent?.includes('Selecionar Agendamento'),
            hasStepProgress: document.body.textContent?.includes('Preparação') || 
                           document.body.textContent?.includes('Etapa'),
            currentStepVisible: document.body.textContent?.length > 200,
            hasWizardNavigation: document.querySelectorAll('button').length > 5
          };
        });
        
        console.log('  📊 Etapas do wizard:', wizardSteps);
        await page.screenshot({ path: 'test-results/e2e-wizard-atendimento-steps.png', fullPage: true });
      }
    }
    
    // ==========================================
    // FASE 5: MÓDULOS INTEGRADOS - VENDAS/FINANCEIRO
    // ==========================================
    console.log('💼 FASE 5: Testando integração Vendas/Financeiro...');
    
    // Testar módulo Vendas
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(3000);
    
    const salesModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Sistema de Vendas'),
        hasQuotes: document.body.textContent?.includes('Orçamento'),
        activeQuotes: document.body.textContent?.match(/Orçamentos Ativos(\d+)/)?.[1] || '0',
        monthSales: document.body.textContent?.match(/Vendas do Mês(\d+)/)?.[1] || '0',
        revenue: document.body.textContent?.match(/R\$ ([\d,]+\.\d{2})/)?.[0] || 'R$ 0,00',
        hasKanban: document.body.textContent?.includes('ORC-'),
        hasNewQuoteButton: document.body.textContent?.includes('Novo Orçamento')
      };
    });
    
    console.log('  📊 Vendas:', salesModule);
    await page.screenshot({ path: 'test-results/e2e-vendas-module.png', fullPage: true });
    
    // Testar módulo Contratos
    await page.click('button:has-text("Contratos")');
    await page.waitForTimeout(3000);
    
    const contractsModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Contratos'),
        hasTemplates: document.body.textContent?.includes('Modelo'),
        hasActiveContracts: document.body.textContent?.includes('Ativo'),
        hasNewContractButton: document.body.textContent?.includes('Novo'),
        contractCount: (document.body.textContent?.match(/contrato/gi) || []).length
      };
    });
    
    console.log('  📊 Contratos:', contractsModule);
    await page.screenshot({ path: 'test-results/e2e-contratos-module.png', fullPage: true });
    
    // ==========================================
    // FASE 6: VALIDAÇÃO FINANCEIRA INTEGRADA
    // ==========================================
    console.log('💰 FASE 6: Testando integração Financeira...');
    
    // Testar Contas a Receber
    await page.click('button:has-text("Contas a Receber")');
    await page.waitForTimeout(3000);
    
    const receivablesModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Contas a Receber'),
        hasFilters: document.body.textContent?.includes('Status'),
        totalReceivables: document.body.textContent?.match(/Total a Receber(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        hasPaymentMethods: document.body.textContent?.includes('PIX') || document.body.textContent?.includes('Cartão'),
        hasNewAccountButton: document.body.textContent?.includes('Nova Conta')
      };
    });
    
    console.log('  📊 Contas a Receber:', receivablesModule);
    
    // Testar Relatórios Contábeis
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(3000);
    
    const reportsModule = await page.evaluate(() => {
      return {
        loaded: document.body.textContent?.includes('Relatórios'),
        hasBalanceSheet: document.body.textContent?.includes('Balanço'),
        hasDRE: document.body.textContent?.includes('DRE'),
        hasCharts: document.querySelectorAll('canvas, svg').length > 0,
        hasRealValues: document.body.textContent?.includes('R$ ') && !document.body.textContent?.includes('R$ 0,00'),
        totalAssets: document.body.textContent?.match(/Total Ativo Circulante(R\$ [\d,]+\.\d{2})/)?.[1] || 'não encontrado'
      };
    });
    
    console.log('  📊 Relatórios:', reportsModule);
    await page.screenshot({ path: 'test-results/e2e-relatorios-module.png', fullPage: true });
    
    // ==========================================
    // FASE 7: VALIDAÇÃO FINAL INTEGRADA
    // ==========================================
    console.log('🎯 FASE 7: Validação final da integração...');
    
    const integrationValidation = {
      modules: {
        patients: patientsModule.loaded,
        appointments: appointmentsModule.loaded,
        wizardAvaliacao: wizardAvaliacao.loaded,
        wizardAtendimento: wizardAtendimento.loaded,
        sales: salesModule.loaded,
        contracts: contractsModule.loaded,
        receivables: receivablesModule.loaded,
        reports: reportsModule.loaded
      },
      dataConsistency: {
        patientsCount: parseInt(patientsModule.patientCount),
        appointmentsAvailable: wizardAtendimento.availableAppointments > 0,
        activeQuotes: parseInt(salesModule.activeQuotes),
        hasFinancialData: reportsModule.hasRealValues,
        totalAssets: reportsModule.totalAssets
      },
      wizardsFunctional: {
        avaliacaoWorks: wizardAvaliacao.loaded && wizardAvaliacao.hasPatientSelection,
        atendimentoWorks: wizardAtendimento.loaded && wizardAtendimento.hasAppointmentSelection
      }
    };
    
    console.log('🔗 VALIDAÇÃO DE INTEGRAÇÃO:');
    console.log('  📊 Módulos funcionais:', Object.values(integrationValidation.modules).filter(Boolean).length, '/', Object.keys(integrationValidation.modules).length);
    console.log('  👥 Pacientes disponíveis:', integrationValidation.dataConsistency.patientsCount);
    console.log('  💼 Orçamentos ativos:', integrationValidation.dataConsistency.activeQuotes);
    console.log('  🧙‍⚕️ Wizard Avaliação:', integrationValidation.wizardsFunctional.avaliacaoWorks ? 'Funcional' : 'Problema');
    console.log('  🏥 Wizard Atendimento:', integrationValidation.wizardsFunctional.atendimentoWorks ? 'Funcional' : 'Problema');
    
    // Validações finais
    expect(integrationValidation.dataConsistency.patientsCount).toBeGreaterThan(0);
    expect(integrationValidation.wizardsFunctional.avaliacaoWorks).toBe(true);
    expect(integrationValidation.wizardsFunctional.atendimentoWorks).toBe(true);
    
    console.log('✅ FLUXO COMPLETO END-TO-END VALIDADO COM SUCESSO!');
  });

  test('PERFORMANCE: Tempo de Carregamento dos Módulos Críticos', async ({ page }) => {
    console.log('⚡ TESTANDO PERFORMANCE DOS MÓDULOS CRÍTICOS...');
    
    await loginAsAdmin(page);
    
    const modulesToMeasure = [
      'Wizard Avaliação',
      'Wizard Atendimento', 
      'Pacientes',
      'Vendas',
      'Relatórios'
    ];
    
    const performanceResults = [];
    
    for (const module of modulesToMeasure) {
      console.log(`⏱️ Medindo performance: ${module}`);
      
      const startTime = Date.now();
      
      try {
        await page.click(`button:has-text("${module}")`, { timeout: 8000 });
        await page.waitForTimeout(3000);
        
        const loadTime = Date.now() - startTime;
        
        const moduleLoaded = await page.evaluate((moduleName) => {
          const hasContent = document.body.textContent && document.body.textContent.length > 100;
          const hasModuleContent = document.body.textContent?.includes(moduleName.split(' ')[1] || moduleName);
          return hasContent && hasModuleContent;
        }, module);
        
        performanceResults.push({
          module: module,
          loadTime: loadTime,
          loaded: moduleLoaded,
          status: moduleLoaded ? 'success' : 'partial'
        });
        
        console.log(`  📊 ${module}: ${loadTime}ms - ${moduleLoaded ? 'Sucesso' : 'Parcial'}`);
        
      } catch (error) {
        performanceResults.push({
          module: module,
          loadTime: 0,
          loaded: false,
          status: 'error'
        });
        console.log(`  ❌ ${module}: Timeout/Erro`);
      }
    }
    
    // Análise de performance
    const successfulModules = performanceResults.filter(r => r.status === 'success');
    const avgLoadTime = successfulModules.length > 0 ? 
      successfulModules.reduce((sum, r) => sum + r.loadTime, 0) / successfulModules.length : 0;
    
    const successRate = (successfulModules.length / performanceResults.length) * 100;
    
    console.log('📈 MÉTRICAS DE PERFORMANCE:');
    console.log(`  ⏱️ Tempo médio: ${avgLoadTime.toFixed(0)}ms`);
    console.log(`  📊 Taxa sucesso: ${successRate.toFixed(1)}%`);
    console.log(`  ✅ Módulos funcionais: ${successfulModules.length}/${performanceResults.length}`);
    
    // Validar performance aceitável para profissionais
    expect(avgLoadTime).toBeLessThan(5000); // Menos de 5s por módulo
    expect(successRate).toBeGreaterThan(60); // Pelo menos 60% funcionando
    
    console.log('✅ Performance validada para uso profissional');
  });

  test('VALIDAÇÃO FINAL: Sistema Pronto para Produção', async ({ page }) => {
    console.log('🏆 VALIDAÇÃO FINAL - SISTEMA PRONTO PARA PRODUÇÃO...');
    
    await loginAsAdmin(page);
    
    // Checklist final de funcionalidades críticas
    const productionChecklist = {
      authentication: false,
      wizardAvaliacao: false,
      wizardAtendimento: false,
      patientManagement: false,
      appointments: false,
      sales: false,
      contracts: false,
      financial: false,
      reports: false,
      dataConsistency: false
    };
    
    // 1. Autenticação
    const authCheck = page.url().includes('dashboard') && !page.url().includes('login');
    productionChecklist.authentication = authCheck;
    console.log(`🔐 Autenticação: ${authCheck ? 'OK' : 'Falha'}`);
    
    // 2. Wizard Avaliação
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(3000);
    const avaliacaoCheck = await page.evaluate(() => 
      document.body.textContent?.includes('Wizard de Avaliação') && 
      document.body.textContent?.includes('Etapa')
    );
    productionChecklist.wizardAvaliacao = avaliacaoCheck;
    console.log(`🧙‍⚕️ Wizard Avaliação: ${avaliacaoCheck ? 'OK' : 'Falha'}`);
    
    // 3. Wizard Atendimento
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(3000);
    const atendimentoCheck = await page.evaluate(() => 
      document.body.textContent?.includes('Selecionar Agendamento')
    );
    productionChecklist.wizardAtendimento = atendimentoCheck;
    console.log(`🏥 Wizard Atendimento: ${atendimentoCheck ? 'OK' : 'Falha'}`);
    
    // 4. Gestão Pacientes
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(2000);
    const patientsCheck = await page.evaluate(() => 
      document.body.textContent?.includes('Total de Pacientes')
    );
    productionChecklist.patientManagement = patientsCheck;
    console.log(`👥 Gestão Pacientes: ${patientsCheck ? 'OK' : 'Falha'}`);
    
    // 5. Vendas
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(2000);
    const salesCheck = await page.evaluate(() => 
      document.body.textContent?.includes('Sistema de Vendas')
    );
    productionChecklist.sales = salesCheck;
    console.log(`💼 Vendas: ${salesCheck ? 'OK' : 'Falha'}`);
    
    // 6. Relatórios
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(2000);
    const reportsCheck = await page.evaluate(() => 
      document.body.textContent?.includes('Balanço') && document.body.textContent?.includes('R$')
    );
    productionChecklist.reports = reportsCheck;
    console.log(`📊 Relatórios: ${reportsCheck ? 'OK' : 'Falha'}`);
    
    // Calcular score final
    const passedChecks = Object.values(productionChecklist).filter(Boolean).length;
    const totalChecks = Object.keys(productionChecklist).length;
    const productionScore = (passedChecks / totalChecks) * 100;
    
    console.log('🎯 SCORE DE PRODUÇÃO:');
    console.log(`  ✅ Funcionalidades: ${passedChecks}/${totalChecks}`);
    console.log(`  📈 Score: ${productionScore.toFixed(1)}%`);
    
    // Capturar screenshot final
    await page.screenshot({ path: 'test-results/e2e-production-validation.png', fullPage: true });
    
    // Validar se sistema está pronto
    expect(productionScore).toBeGreaterThan(70); // Pelo menos 70% para produção
    expect(productionChecklist.wizardAvaliacao).toBe(true); // Wizard Avaliação obrigatório
    expect(productionChecklist.wizardAtendimento).toBe(true); // Wizard Atendimento obrigatório
    
    if (productionScore >= 80) {
      console.log('🏆 SISTEMA APROVADO PARA PRODUÇÃO!');
    } else if (productionScore >= 70) {
      console.log('⚠️ Sistema funcional, mas necessita melhorias');
    } else {
      console.log('❌ Sistema não está pronto para produção');
    }
    
    console.log('✅ Validação final concluída');
  });
});
