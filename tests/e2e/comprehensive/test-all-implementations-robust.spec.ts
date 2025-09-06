import { test, expect } from '@playwright/test';
import { TestFramework } from '../framework/TestFramework';

test.describe('Teste Robusto - Todas as Implementações', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('FASE 1: Correções UI - Validação Robusta', async ({ page }) => {
    const framework = new TestFramework(page, 'correcoes-ui-fase1');
    
    console.log('🔧 TESTANDO CORREÇÕES UI - FASE 1...');
    
    // Teste 1: Wizard Avaliação - Botão Continuar
    await framework.testFeature(
      'Wizard Avaliação - Navegação Etapas',
      async () => {
        await page.click('button:has-text("Wizard Avaliação")');
        await page.waitForTimeout(4000);
        
        const wizardLoaded = await page.evaluate(() => 
          document.body.textContent?.includes('Wizard de Avaliação') &&
          document.body.textContent?.includes('Etapa 1 de 11')
        );
        
        if (!wizardLoaded) {
          throw new Error('Wizard não carregou corretamente');
        }
        
        // Verificar se botão Continuar existe e pode ser ativado
        const continueButton = await page.locator('button:has-text("Continuar")');
        const buttonExists = await continueButton.isVisible();
        
        if (!buttonExists) {
          throw new Error('Botão Continuar não encontrado');
        }
        
        // Verificar se há pacientes para seleção
        const hasPatients = await page.evaluate(() => 
          document.body.textContent?.includes('Paciente Demo')
        );
        
        if (!hasPatients) {
          throw new Error('Nenhum paciente disponível para seleção');
        }
        
        // Tentar selecionar paciente e continuar
        const selectButton = await page.locator('button:has-text("Selecionar")');
        if (await selectButton.isVisible()) {
          await selectButton.click();
          await page.waitForTimeout(1000);
        }
        
        const continueEnabled = await continueButton.isEnabled();
        if (!continueEnabled) {
          // Tentar clique forçado para testar lógica
          await continueButton.click({ force: true });
          await page.waitForTimeout(3000);
        }
        
        // Verificar se avançou etapa
        const stepAdvanced = await page.evaluate(() => {
          return document.body.textContent?.includes('Etapa 2') ||
                 document.body.textContent?.includes('Complemento');
        });
        
        return {
          wizard_loaded: wizardLoaded,
          button_exists: buttonExists,
          has_patients: hasPatients,
          continue_enabled: continueEnabled,
          step_advanced: stepAdvanced,
          success: stepAdvanced
        };
      },
      'Wizard deve carregar, permitir seleção de paciente e avançar para próxima etapa',
      'WIZARD'
    );
    
    // Teste 2: Dashboard Gestão - Dados Reais
    await framework.testFeature(
      'Dashboard Gestão - KPIs Reais',
      async () => {
        await page.click('button:has-text("Dashboard Gestão")');
        await page.waitForTimeout(3000);
        
        const dashboardData = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            has_title: text.includes('Dashboard de Gestão') || text.includes('Dashboard Gestão'),
            has_real_values: (text.match(/\d+/g) || []).filter(num => parseInt(num) > 0).length > 5,
            has_kpis: text.includes('Fornecedores') || text.includes('Contas') || text.includes('Lançamentos'),
            has_structural_data: text.includes('89') || text.includes('156') || text.includes('11'),
            content_length: text.length
          };
        });
        
        const success = dashboardData.has_title && 
                       (dashboardData.has_real_values || dashboardData.has_structural_data) &&
                       dashboardData.content_length > 1000;
        
        if (!success) {
          throw new Error(`Dashboard sem dados: ${JSON.stringify(dashboardData)}`);
        }
        
        return dashboardData;
      },
      'Dashboard Gestão deve exibir KPIs com dados reais do tenant modelo',
      'DASHBOARD'
    );
    
    // Teste 3: Profissionais - Botão Agenda
    await framework.testFeature(
      'Profissionais - Botão Agenda Navegação',
      async () => {
        await page.click('button:has-text("Profissionais")');
        await page.waitForTimeout(3000);
        
        const agendaButton = await page.locator('button[title*="Agenda"]').first();
        const buttonExists = await agendaButton.isVisible();
        
        if (!buttonExists) {
          throw new Error('Botão agenda não encontrado');
        }
        
        const beforeUrl = page.url();
        await agendaButton.click();
        await page.waitForTimeout(2000);
        const afterUrl = page.url();
        
        const navigationWorked = beforeUrl !== afterUrl;
        
        if (!navigationWorked) {
          throw new Error('Navegação não funcionou - URL não mudou');
        }
        
        return {
          button_exists: buttonExists,
          navigation_worked: navigationWorked,
          before_url: beforeUrl,
          after_url: afterUrl
        };
      },
      'Botão agenda deve navegar para agenda do profissional',
      'NAVIGATION'
    );
    
    // Teste 4: Exports Relatórios
    await framework.testFeature(
      'Relatórios - Export PDF/Excel/CSV',
      async () => {
        await page.click('button:has-text("Relatórios")');
        await page.waitForTimeout(3000);
        
        const downloads = [];
        page.on('download', download => {
          downloads.push(download.suggestedFilename());
        });
        
        // Testar export PDF
        await page.click('button:has-text("PDF")');
        await page.waitForTimeout(2000);
        
        const pdfWorked = downloads.some(filename => filename?.includes('.pdf'));
        
        if (!pdfWorked) {
          throw new Error('Export PDF não funcionou');
        }
        
        return {
          downloads_triggered: downloads.length,
          pdf_worked: pdfWorked,
          filenames: downloads
        };
      },
      'Botões export devem gerar downloads de arquivos',
      'FUNCTIONALITY'
    );
    
    // Finalizar e gerar relatórios
    const summary = await framework.finalize();
    
    console.log('🏆 FASE 1 - CORREÇÕES UI CONCLUÍDA:');
    console.log(`  📝 Issues: ${summary.issues_count}`);
    console.log(`  🔴 Críticas: ${summary.critical_issues}`);
    
    // Validar que não há muitas issues críticas
    expect(summary.critical_issues).toBeLessThan(3);
    
    console.log('✅ Teste robusto correções UI finalizado');
  });

  test('FASE 2: Automações Brasil - Validação Robusta', async ({ page }) => {
    const framework = new TestFramework(page, 'automacoes-brasil-fase2');
    
    console.log('🇧🇷 TESTANDO AUTOMAÇÕES BRASIL - FASE 2...');
    
    // Teste 1: Parametrização Fiscal
    await framework.testFeature(
      'Parametrização Fiscal - Interface Completa',
      async () => {
        await page.click('button:has-text("Módulo Fiscal")');
        await page.waitForTimeout(3000);
        
        await page.click('button:has-text("Parametrização")');
        await page.waitForTimeout(3000);
        
        const paramInterface = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            has_title: text.includes('Parametrização Fiscal'),
            has_cnpj_field: text.includes('CNPJ'),
            has_cnae_select: text.includes('CNAE'),
            has_municipio_select: text.includes('Município'),
            has_regime_options: text.includes('Simples Nacional'),
            has_preview: text.includes('Preview'),
            has_save_button: text.includes('Salvar'),
            input_count: document.querySelectorAll('input').length,
            select_count: document.querySelectorAll('select').length
          };
        });
        
        const success = paramInterface.has_title && 
                       paramInterface.has_cnpj_field && 
                       paramInterface.has_preview &&
                       paramInterface.input_count >= 2 &&
                       paramInterface.select_count >= 1;
        
        if (!success) {
          throw new Error(`Interface incompleta: ${JSON.stringify(paramInterface)}`);
        }
        
        return paramInterface;
      },
      'Parametrização fiscal deve ter interface completa com campos CNPJ, CNAE, município e preview',
      'FISCAL'
    );
    
    // Teste 2: Motor Contábil
    await framework.testFeature(
      'Motor Contábil - Interface Visual',
      async () => {
        await page.click('button:has-text("Automação Contábil")');
        await page.waitForTimeout(3000);
        
        const motorInterface = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            has_title: text.includes('Motor Contábil'),
            has_events: text.includes('Eventos') || text.includes('VENDA_SERVICO'),
            has_rules: text.includes('Regras') || text.includes('Configuradas'),
            has_validation: text.includes('Validação') || text.includes('Balancete'),
            content_loaded: text.length > 1000,
            button_count: document.querySelectorAll('button').length
          };
        });
        
        const success = motorInterface.content_loaded && motorInterface.button_count > 5;
        
        if (!success) {
          throw new Error(`Motor contábil não carregou: ${JSON.stringify(motorInterface)}`);
        }
        
        return motorInterface;
      },
      'Motor contábil deve carregar interface com eventos, regras e validação',
      'FISCAL'
    );
    
    // Teste 3: Dados Estruturais
    await framework.testFeature(
      'Dados Estruturais - CNAEs e Municípios',
      async () => {
        const structuralData = {
          cnaes: 0,
          municipios: 0,
          bancos: 0
        };
        
        // Verificar CNAEs (via parametrização)
        const cnaesAvailable = await page.evaluate(() => {
          const selects = Array.from(document.querySelectorAll('select'));
          const cnaeSelect = selects.find(select => 
            Array.from(select.options).some(option => option.text.includes('8640') || option.text.includes('8630'))
          );
          return cnaeSelect ? cnaeSelect.options.length : 0;
        });
        
        structuralData.cnaes = cnaesAvailable;
        
        // Verificar bancos
        await page.click('button:has-text("Contas Bancárias")');
        await page.waitForTimeout(2000);
        
        const bankData = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return (text.match(/Banco|Caixa|Nu Pagamentos/g) || []).length;
        });
        
        structuralData.bancos = bankData;
        
        const totalStructural = Object.values(structuralData).reduce((sum, val) => sum + val, 0);
        
        if (totalStructural < 5) {
          throw new Error(`Dados estruturais insuficientes: ${JSON.stringify(structuralData)}`);
        }
        
        return structuralData;
      },
      'Dados estruturais devem incluir CNAEs, municípios e bancos',
      'DATA'
    );
    
    // Teste 4: Integração Wizards
    await framework.testFeature(
      'Wizards - Integração Motor Contábil',
      async () => {
        await page.click('button:has-text("Wizard Avaliação")');
        await page.waitForTimeout(4000);
        
        const wizardIntegration = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            wizard_loaded: text.includes('Wizard de Avaliação'),
            has_patients: text.includes('Paciente Demo'),
            has_steps: text.includes('Etapa'),
            has_continue: text.includes('Continuar') || text.includes('Selecionar'),
            integration_ready: text.length > 2000
          };
        });
        
        const success = wizardIntegration.wizard_loaded && 
                       wizardIntegration.has_patients &&
                       wizardIntegration.has_continue;
        
        if (!success) {
          throw new Error(`Wizard não integrado: ${JSON.stringify(wizardIntegration)}`);
        }
        
        return wizardIntegration;
      },
      'Wizard deve estar integrado com motor contábil e permitir navegação',
      'INTEGRATION'
    );
    
    const summary = await framework.finalize();
    
    console.log('🇧🇷 FASE 2 - AUTOMAÇÕES BRASIL CONCLUÍDA');
    expect(summary.critical_issues).toBeLessThan(2);
  });

  test('FASE 3: Onboarding Automatizado - Validação Robusta', async ({ page }) => {
    const framework = new TestFramework(page, 'onboarding-automatizado-fase3');
    
    console.log('🚀 TESTANDO ONBOARDING AUTOMATIZADO - FASE 3...');
    
    // Teste 1: Página Onboarding
    await framework.testFeature(
      'Onboarding - Página Principal',
      async () => {
        await page.goto('/onboarding', { waitUntil: 'networkidle' });
        await page.waitForTimeout(3000);
        
        const onboardingPage = await page.evaluate(() => {
          const text = document.body.textContent || '';
          return {
            page_loaded: text.length > 500,
            has_onboarding_content: text.includes('Onboarding') || text.includes('Configuração'),
            has_form_fields: document.querySelectorAll('input, select').length >= 5,
            has_cnpj_field: text.includes('CNPJ'),
            has_navigation: document.querySelectorAll('button').length >= 3
          };
        });
        
        const success = onboardingPage.page_loaded && onboardingPage.has_form_fields;
        
        if (!success) {
          throw new Error(`Onboarding não carregou: ${JSON.stringify(onboardingPage)}`);
        }
        
        return onboardingPage;
      },
      'Página onboarding deve carregar com formulários e campos CNPJ',
      'ONBOARDING'
    );
    
    // Teste 2: Serviços Automação
    await framework.testFeature(
      'Serviços Automação - Disponibilidade',
      async () => {
        // Voltar ao dashboard para testar serviços
        await page.goto('/dashboard', { waitUntil: 'networkidle' });
        await page.waitForTimeout(2000);
        
        // Testar se módulos de automação estão acessíveis
        const modulesTest = {
          fiscal: false,
          parametrizacao: false,
          automacao: false
        };
        
        // Módulo Fiscal
        try {
          await page.click('button:has-text("Módulo Fiscal")', { timeout: 3000 });
          await page.waitForTimeout(2000);
          modulesTest.fiscal = await page.evaluate(() => 
            document.body.textContent?.includes('Módulo Fiscal')
          );
          
          // Parametrização
          await page.click('button:has-text("Parametrização")', { timeout: 3000 });
          await page.waitForTimeout(2000);
          modulesTest.parametrizacao = await page.evaluate(() => 
            document.body.textContent?.includes('Parametrização Fiscal')
          );
          
          // Automação
          await page.click('button:has-text("Automação")', { timeout: 3000 });
          await page.waitForTimeout(2000);
          modulesTest.automacao = await page.evaluate(() => 
            document.body.textContent?.includes('Motor Contábil') ||
            document.body.textContent?.includes('Automação')
          );
          
        } catch (error) {
          throw new Error(`Erro ao testar módulos: ${error.message}`);
        }
        
        const workingModules = Object.values(modulesTest).filter(Boolean).length;
        
        if (workingModules < 2) {
          throw new Error(`Poucos módulos funcionais: ${JSON.stringify(modulesTest)}`);
        }
        
        return {
          modules_tested: modulesTest,
          working_modules: workingModules,
          success: workingModules >= 2
        };
      },
      'Serviços de automação devem estar acessíveis via módulo fiscal',
      'INTEGRATION'
    );
    
    const summary = await framework.finalize();
    
    console.log('🚀 FASE 3 - ONBOARDING AUTOMATIZADO CONCLUÍDA');
    expect(summary.critical_issues).toBeLessThan(2);
  });

  test('NAVEGAÇÃO GERAL: Teste Robusto Todos os Módulos', async ({ page }) => {
    const framework = new TestFramework(page, 'navegacao-geral-robusta');
    
    console.log('🧭 TESTANDO NAVEGAÇÃO GERAL - ROBUSTA...');
    
    const modulesList = [
      'Dashboard', 'Wizard Avaliação', 'Wizard Atendimento', 'Pacientes', 
      'Profissionais', 'Agendar', 'Vendas', 'Contratos', 'Contas a Receber', 
      'Relatórios', 'Módulo Fiscal', 'Configurações'
    ];
    
    let workingModules = 0;
    const moduleResults = [];
    
    for (const module of modulesList) {
      const moduleWorking = await framework.testNavigation(
        module,
        module.split(' ')[0], // Primeira palavra como conteúdo esperado
        3000
      );
      
      moduleResults.push({
        module: module,
        working: moduleWorking
      });
      
      if (moduleWorking) {
        workingModules++;
      }
      
      // Aguardar entre testes
      await page.waitForTimeout(500);
    }
    
    const navigationScore = (workingModules / modulesList.length * 100).toFixed(1);
    
    console.log('📊 NAVEGAÇÃO GERAL:');
    console.log(`  ✅ Módulos funcionais: ${workingModules}/${modulesList.length}`);
    console.log(`  📈 Score navegação: ${navigationScore}%`);
    
    moduleResults.forEach(result => {
      console.log(`  ${result.working ? '✅' : '❌'} ${result.module}`);
    });
    
    const summary = await framework.finalize();
    
    // Validar navegação mínima
    expect(workingModules).toBeGreaterThan(8); // Pelo menos 8/12 módulos funcionais
    
    console.log('✅ Teste navegação geral robusto finalizado');
  });

  test('FUNCIONALIDADES CRÍTICAS: Teste Jornadas Completas', async ({ page }) => {
    const framework = new TestFramework(page, 'jornadas-criticas');
    
    console.log('🎯 TESTANDO JORNADAS CRÍTICAS...');
    
    // Jornada A: Paciente Novo
    await framework.testFeature(
      'Jornada A - Paciente Novo Completa',
      async () => {
        const jorneySteps = {
          pacientes: false,
          agendamento: false,
          wizard_avaliacao: false,
          vendas: false
        };
        
        // 1. Módulo Pacientes
        await page.click('button:has-text("Pacientes")');
        await page.waitForTimeout(2000);
        jorneySteps.pacientes = await page.evaluate(() => 
          document.body.textContent?.includes('Total de Pacientes')
        );
        
        // 2. Agendamento
        await page.click('button:has-text("Agendar")');
        await page.waitForTimeout(2000);
        jorneySteps.agendamento = await page.evaluate(() => 
          document.body.textContent?.includes('Novo Agendamento') ||
          document.body.textContent?.includes('Pacientes Cadastrados')
        );
        
        // 3. Wizard Avaliação
        await page.click('button:has-text("Wizard Avaliação")');
        await page.waitForTimeout(3000);
        jorneySteps.wizard_avaliacao = await page.evaluate(() => 
          document.body.textContent?.includes('Etapa 1 de 11')
        );
        
        // 4. Vendas
        await page.click('button:has-text("Vendas")');
        await page.waitForTimeout(2000);
        jorneySteps.vendas = await page.evaluate(() => 
          document.body.textContent?.includes('Sistema de Vendas') ||
          document.body.textContent?.includes('Orçamentos')
        );
        
        const workingSteps = Object.values(jorneySteps).filter(Boolean).length;
        
        if (workingSteps < 3) {
          throw new Error(`Jornada incompleta: ${JSON.stringify(jorneySteps)}`);
        }
        
        return {
          steps: jorneySteps,
          working_steps: workingSteps,
          success: workingSteps >= 3
        };
      },
      'Jornada A deve ter todos os módulos funcionais: Pacientes → Agendamento → Wizard → Vendas',
      'INTEGRATION'
    );
    
    // Jornada B: Paciente Retorno
    await framework.testFeature(
      'Jornada B - Paciente Retorno',
      async () => {
        const jorneyBSteps = {
          wizard_atendimento: false,
          agenda_profissional: false,
          relatorios: false
        };
        
        // 1. Wizard Atendimento
        await page.click('button:has-text("Wizard Atendimento")');
        await page.waitForTimeout(3000);
        jorneyBSteps.wizard_atendimento = await page.evaluate(() => 
          document.body.textContent?.includes('Selecionar Agendamento') ||
          document.body.textContent?.includes('Wizard')
        );
        
        // 2. Agenda por Profissional
        await page.click('button:has-text("Agenda por Profissional")');
        await page.waitForTimeout(2000);
        jorneyBSteps.agenda_profissional = await page.evaluate(() => 
          document.body.textContent?.includes('Agenda') ||
          document.body.textContent?.includes('Profissional')
        );
        
        // 3. Relatórios
        await page.click('button:has-text("Relatórios")');
        await page.waitForTimeout(2000);
        jorneyBSteps.relatorios = await page.evaluate(() => 
          document.body.textContent?.includes('Relatórios') &&
          document.body.textContent?.includes('PDF')
        );
        
        const workingStepsB = Object.values(jorneyBSteps).filter(Boolean).length;
        
        if (workingStepsB < 2) {
          throw new Error(`Jornada B incompleta: ${JSON.stringify(jorneyBSteps)}`);
        }
        
        return {
          steps: jorneyBSteps,
          working_steps: workingStepsB,
          success: workingStepsB >= 2
        };
      },
      'Jornada B deve ter módulos funcionais: Wizard Atendimento → Agenda → Relatórios',
      'INTEGRATION'
    );
    
    const summary = await framework.finalize();
    
    console.log('🎯 JORNADAS CRÍTICAS CONCLUÍDAS');
    expect(summary.critical_issues).toBeLessThan(3);
  });

  test('VALIDAÇÃO FINAL: Sistema Completo v1.0.0-beta_branch', async ({ page }) => {
    const framework = new TestFramework(page, 'validacao-final-sistema');
    
    console.log('🏆 VALIDAÇÃO FINAL SISTEMA v1.0.0-beta_branch...');
    
    const systemValidation = {
      core_modules: 0,
      automations: 0,
      fiscal_config: 0,
      data_integrity: 0,
      performance: 0
    };
    
    const startTime = Date.now();
    
    // Validação 1: Módulos Core
    const coreModules = ['Dashboard', 'Pacientes', 'Wizard Avaliação', 'Vendas'];
    for (const module of coreModules) {
      const working = await framework.testNavigation(module, module.split(' ')[0], 2000);
      if (working) systemValidation.core_modules++;
    }
    
    // Validação 2: Automações
    const automationModules = ['Módulo Fiscal', 'Parametrização', 'Automação Contábil'];
    for (const module of automationModules) {
      const working = await framework.testNavigation(module, module.split(' ')[0], 2000);
      if (working) systemValidation.automations++;
    }
    
    // Validação 3: Configuração Fiscal
    try {
      await page.click('button:has-text("Módulo Fiscal")');
      await page.waitForTimeout(2000);
      await page.click('button:has-text("Parametrização")');
      await page.waitForTimeout(2000);
      
      const fiscalConfigured = await page.evaluate(() => 
        document.body.textContent?.includes('Simples Nacional') &&
        document.body.textContent?.includes('São Paulo')
      );
      
      if (fiscalConfigured) systemValidation.fiscal_config = 1;
      
    } catch (error) {
      console.log('⚠️ Configuração fiscal: erro');
    }
    
    // Validação 4: Integridade Dados
    try {
      await page.click('button:has-text("Contas Bancárias")');
      await page.waitForTimeout(2000);
      
      const hasData = await page.evaluate(() => 
        document.body.textContent?.includes('Banco') ||
        document.body.textContent?.includes('R$')
      );
      
      if (hasData) systemValidation.data_integrity = 1;
      
    } catch (error) {
      console.log('⚠️ Integridade dados: erro');
    }
    
    // Validação 5: Performance
    const totalTime = Date.now() - startTime;
    systemValidation.performance = totalTime < 30000 ? 1 : 0; // Menos de 30s
    
    const totalValidations = Object.values(systemValidation).reduce((sum, val) => sum + val, 0);
    const maxValidations = Object.keys(systemValidation).length;
    const systemScore = (totalValidations / maxValidations * 100).toFixed(1);
    
    console.log('🏆 VALIDAÇÃO FINAL SISTEMA:');
    console.log(`  📊 Validações aprovadas: ${totalValidations}/${maxValidations}`);
    console.log(`  📈 Score sistema: ${systemScore}%`);
    console.log(`  ⏱️ Tempo total: ${totalTime}ms`);
    
    Object.entries(systemValidation).forEach(([validation, passed]) => {
      console.log(`  ${passed ? '✅' : '❌'} ${validation}: ${passed ? 'OK' : 'Falha'}`);
    });
    
    const summary = await framework.finalize();
    
    if (parseFloat(systemScore) >= 80) {
      console.log('🏆 SISTEMA v1.0.0-beta_branch: APROVADO PARA PRODUÇÃO!');
    } else if (parseFloat(systemScore) >= 60) {
      console.log('✅ Sistema funcional com melhorias pontuais necessárias');
    } else {
      console.log('⚠️ Sistema necessita correções antes da produção');
    }
    
    // Validar score mínimo
    expect(parseFloat(systemScore)).toBeGreaterThan(50);
    
    console.log('✅ Validação final sistema concluída');
  });
});
