import { test, expect } from '@playwright/test';

test.describe('Investigação Completa - Todos os 16 Bugs Identificados', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('BUG #1: Wizard Avaliação - Botão Continuar Não Avança', async ({ page }) => {
    console.log('🐛 BUG #1: Wizard Avaliação - Botão Continuar...');
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    // Tentar selecionar paciente e continuar
    const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
    if (await patientCard.isVisible()) {
      await patientCard.click();
      await page.waitForTimeout(2000);
      
      const continueButton = await page.locator('button:has-text("Continuar")');
      const isEnabled = await continueButton.isEnabled();
      
      if (isEnabled) {
        const beforeStep = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
        await continueButton.click();
        await page.waitForTimeout(3000);
        const afterStep = await page.evaluate(() => document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0');
        
        const advanced = beforeStep !== afterStep;
        console.log(`  📊 ${beforeStep} → ${afterStep}: ${advanced ? 'FUNCIONOU' : 'FALHOU'}`);
      } else {
        console.log('  ❌ Botão permanece desabilitado após seleção');
      }
    }
    
    await page.screenshot({ path: 'test-results/bug1-wizard-avaliacao-continuar.png', fullPage: true });
  });

  test('BUG #2: Dashboard Executivo - Dados Reais Não Exibidos', async ({ page }) => {
    console.log('🐛 BUG #2: Dashboard Executivo - Dados Reais...');
    
    await page.click('button:has-text("Dashboard Gestão")');
    await page.waitForTimeout(3000);
    
    const dashboardData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasKPIs: text.includes('R$'),
        realValues: (text.match(/R\$ (?!0,00)[\d,]+\.\d{2}/g) || []),
        zeroValues: (text.match(/R\$ 0,00/g) || []).length,
        hasPatientCount: text.includes('Pacientes') && text.includes('11'),
        hasProfessionalCount: text.includes('Profissionais'),
        hasProviderCount: text.includes('Fornecedores'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log(`  📊 Valores reais encontrados: ${dashboardData.realValues.length}`);
    console.log(`  📊 Valores zerados: ${dashboardData.zeroValues}`);
    console.log(`  👥 Tem contagem pacientes: ${dashboardData.hasPatientCount}`);
    
    await page.screenshot({ path: 'test-results/bug2-dashboard-dados-reais.png', fullPage: true });
  });

  test('BUG #3: Profissionais - Botões Ações Não Funcionam', async ({ page }) => {
    console.log('🐛 BUG #3: Profissionais - Botões Ações...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    const actionButtons = await page.evaluate(() => {
      return Array.from(document.querySelectorAll('button')).map(btn => ({
        text: btn.textContent?.trim() || '',
        disabled: btn.disabled,
        visible: btn.offsetParent !== null,
        hasAction: btn.textContent?.includes('Agenda') || btn.textContent?.includes('Ver') || btn.textContent?.includes('Editar')
      })).filter(btn => btn.hasAction && btn.visible);
    });
    
    console.log(`  🔘 Botões de ação encontrados: ${actionButtons.length}`);
    
    // Testar primeiro botão de ação
    if (actionButtons.length > 0) {
      const firstActionButton = await page.locator('button').filter({ hasText: /Agenda|Ver|Editar/ }).first();
      if (await firstActionButton.isVisible()) {
        try {
          await firstActionButton.click({ timeout: 3000 });
          console.log('  ✅ Clique em botão ação funcionou');
        } catch (error) {
          console.log('  ❌ Clique em botão ação falhou:', error.message.substring(0, 50));
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/bug3-profissionais-botoes.png', fullPage: true });
  });

  test('BUG #4: Agenda por Profissional - Atendimentos Não Exibidos', async ({ page }) => {
    console.log('🐛 BUG #4: Agenda por Profissional...');
    
    await page.click('button:has-text("Agenda por Profissional")');
    await page.waitForTimeout(3000);
    
    const scheduleData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasScheduleView: text.includes('Agenda'),
        appointmentCount: (text.match(/\d{2}:\d{2}/g) || []).length,
        hasEmptyState: text.includes('Nenhum') || text.includes('vazio'),
        hasProfessionalFilter: text.includes('Profissional') || text.includes('Filtro'),
        hasTimeSlots: text.includes(':'),
        expectedAppointments: 12 // Sabemos que há 12 no banco
      };
    });
    
    console.log(`  📅 Agendamentos exibidos: ${scheduleData.appointmentCount}/12 esperados`);
    console.log(`  📊 Tem filtro profissional: ${scheduleData.hasProfessionalFilter}`);
    
    await page.screenshot({ path: 'test-results/bug4-agenda-profissional.png', fullPage: true });
  });

  test('BUG #5: Agendamento - Busca Paciente Não Funciona', async ({ page }) => {
    console.log('🐛 BUG #5: Agendamento - Busca Paciente...');
    
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(3000);
    
    const searchFields = await page.locator('input[type="text"], input[type="search"]').all();
    let searchWorking = false;
    
    for (let i = 0; i < searchFields.length; i++) {
      const placeholder = await searchFields[i].getAttribute('placeholder');
      if (placeholder && placeholder.toLowerCase().includes('paciente')) {
        console.log(`  🔍 Testando busca: "${placeholder}"`);
        
        try {
          await searchFields[i].fill('Paciente Demo');
          await page.waitForTimeout(2000);
          
          const hasResults = await page.evaluate(() => 
            (document.body.textContent?.match(/Paciente Demo/g) || []).length > 1
          );
          
          if (hasResults) {
            searchWorking = true;
            console.log('  ✅ Busca funcionou');
          } else {
            console.log('  ❌ Busca não retornou resultados');
          }
          
        } catch (error) {
          console.log(`  ❌ Erro na busca: ${error.message}`);
        }
        break;
      }
    }
    
    console.log(`  📊 Busca funcionando: ${searchWorking}`);
    await page.screenshot({ path: 'test-results/bug5-busca-paciente.png', fullPage: true });
  });

  test('BUG #6: Serviços - Segregação por Especialidade', async ({ page }) => {
    console.log('🐛 BUG #6: Serviços - Segregação Especialidade...');
    
    await page.click('button:has-text("Catálogo TUSS")');
    await page.waitForTimeout(3000);
    
    const servicesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        totalServices: document.querySelectorAll('tr, [class*="service"]').length,
        hasSpecialtyFilter: text.includes('Especialidade') || text.includes('Filtro'),
        hasOdontologyServices: text.includes('Odont') || text.includes('Dent'),
        hasMedicalServices: text.includes('Médic'),
        hasAllSpecialties: text.includes('Odont') && text.includes('Médic'),
        servicesSample: (text.match(/\d+\.\d+\.\d+\.\d+/g) || []).slice(0, 5)
      };
    });
    
    console.log(`  🏥 Total serviços: ${servicesData.totalServices}`);
    console.log(`  🔍 Tem filtro especialidade: ${servicesData.hasSpecialtyFilter}`);
    console.log(`  📊 Mostra todas especialidades: ${servicesData.hasAllSpecialties}`);
    
    await page.screenshot({ path: 'test-results/bug6-servicos-segregacao.png', fullPage: true });
  });

  test('BUG #7: Profissionais - Credenciais Incorretas', async ({ page }) => {
    console.log('🐛 BUG #7: Profissionais - Credenciais...');
    
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(3000);
    
    const credentialsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasPsychologist: text.includes('Psicóloga') || text.includes('Psico'),
        hasDoctor: text.includes('Médico'),
        hasDentist: text.includes('Dentista'),
        hasIncorrectCRO: text.includes('CRO') && (text.includes('Médico') || text.includes('Psico')),
        credentialsFound: (text.match(/CRO|CRM|CRP|CREFITO/g) || []),
        allHaveCRO: (text.match(/CRO/g) || []).length > 3
      };
    });
    
    console.log(`  📋 Credenciais encontradas: ${credentialsData.credentialsFound}`);
    console.log(`  ❌ Todos têm CRO: ${credentialsData.allHaveCRO}`);
    console.log(`  ⚠️ CRO incorreto: ${credentialsData.hasIncorrectCRO}`);
    
    await page.screenshot({ path: 'test-results/bug7-credenciais-profissionais.png', fullPage: true });
  });

  test('BUG #8: Botão Agenda Semana - Não Funciona', async ({ page }) => {
    console.log('🐛 BUG #8: Botão Agenda Semana...');
    
    await page.click('button:has-text("Agenda por Profissional")');
    await page.waitForTimeout(3000);
    
    const weekButton = await page.locator('button').filter({ hasText: /Semana|Week/ }).first();
    let weekViewWorks = false;
    
    if (await weekButton.isVisible()) {
      console.log('  📅 Botão semana encontrado');
      try {
        const beforeClick = await page.evaluate(() => document.body.textContent?.substring(0, 200));
        await weekButton.click();
        await page.waitForTimeout(2000);
        const afterClick = await page.evaluate(() => document.body.textContent?.substring(0, 200));
        
        weekViewWorks = beforeClick !== afterClick;
        console.log(`  📊 View mudou: ${weekViewWorks}`);
      } catch (error) {
        console.log(`  ❌ Erro ao clicar: ${error.message}`);
      }
    } else {
      console.log('  ❌ Botão semana não encontrado');
    }
    
    await page.screenshot({ path: 'test-results/bug8-botao-semana.png', fullPage: true });
  });

  test('BUG #9: Modelos de Contrato - Não Exibidos', async ({ page }) => {
    console.log('🐛 BUG #9: Modelos de Contrato...');
    
    await page.click('button:has-text("Modelos de Contrato")');
    await page.waitForTimeout(3000);
    
    const templatesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasTemplatesList: text.includes('Modelo') || text.includes('Template'),
        hasEmptyState: text.includes('Nenhum') || text.includes('encontrado'),
        templateCount: (text.match(/Modelo|Template/g) || []).length,
        hasCreateButton: text.includes('Novo Modelo'),
        hasSpecialties: text.includes('Odontológico') || text.includes('Médico'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log(`  📄 Templates exibidos: ${templatesData.templateCount}`);
    console.log(`  📊 Estado vazio: ${templatesData.hasEmptyState}`);
    console.log(`  🔘 Botão criar: ${templatesData.hasCreateButton}`);
    
    await page.screenshot({ path: 'test-results/bug9-modelos-contrato.png', fullPage: true });
  });

  test('BUG #10: Contratos com Nomes de Pessoas', async ({ page }) => {
    console.log('🐛 BUG #10: Contratos com Nomes Pessoas...');
    
    await page.click('button:has-text("Contratos")');
    await page.waitForTimeout(3000);
    
    const contractsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      const realNames = ['Maria', 'João', 'Pedro', 'Ana', 'Carlos', 'Lucas', 'Fernanda'];
      
      const foundNames = [];
      realNames.forEach(name => {
        if (text.includes(name) && !text.includes('Demo')) {
          foundNames.push(name);
        }
      });
      
      return {
        hasContracts: text.includes('Contrato'),
        contractCount: (text.match(/contrato/gi) || []).length,
        foundRealNames: foundNames,
        hasRealNames: foundNames.length > 0,
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log(`  📄 Contratos encontrados: ${contractsData.contractCount}`);
    console.log(`  ❌ Nomes reais: ${contractsData.foundRealNames}`);
    
    await page.screenshot({ path: 'test-results/bug10-contratos-nomes.png', fullPage: true });
  });

  test('BUG #11: Vendas com Nomes de Pessoas', async ({ page }) => {
    console.log('🐛 BUG #11: Vendas com Nomes Pessoas...');
    
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(3000);
    
    const salesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      const realNames = ['Maria', 'João', 'Pedro', 'Ana', 'Carlos', 'Lucas'];
      
      const foundNames = [];
      realNames.forEach(name => {
        if (text.includes(name) && !text.includes('Demo')) {
          foundNames.push(name);
        }
      });
      
      return {
        hasQuotes: text.includes('Orçamento'),
        quoteCount: (text.match(/ORC-/g) || []).length,
        foundRealNames: foundNames,
        hasRealNames: foundNames.length > 0,
        activeQuotes: text.match(/Orçamentos Ativos(\d+)/)?.[1] || '0'
      };
    });
    
    console.log(`  💼 Orçamentos ativos: ${salesData.activeQuotes}`);
    console.log(`  ❌ Nomes reais em vendas: ${salesData.foundRealNames}`);
    
    await page.screenshot({ path: 'test-results/bug11-vendas-nomes.png', fullPage: true });
  });

  test('BUG #12: Fluxo de Caixa - Movimentações com Nomes Pessoas', async ({ page }) => {
    console.log('🐛 BUG #12: Fluxo de Caixa - Nomes Pessoas...');
    
    await page.click('button:has-text("Fluxo de Caixa")');
    await page.waitForTimeout(3000);
    
    const cashFlowData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      const realNames = ['Maria', 'João', 'Pedro', 'Ana', 'Carlos', 'Lucas'];
      
      const foundNames = [];
      realNames.forEach(name => {
        if (text.includes(name) && !text.includes('Demo')) {
          foundNames.push(name);
        }
      });
      
      return {
        hasMovements: text.includes('Movimento') || text.includes('Entrada') || text.includes('Saída'),
        movementCount: (text.match(/R\$ [\d,]+\.\d{2}/g) || []).length,
        foundRealNames: foundNames,
        hasRealNames: foundNames.length > 0
      };
    });
    
    console.log(`  💰 Movimentações: ${cashFlowData.movementCount}`);
    console.log(`  ❌ Nomes reais: ${cashFlowData.foundRealNames}`);
    
    await page.screenshot({ path: 'test-results/bug12-fluxo-caixa-nomes.png', fullPage: true });
  });

  test('BUG #13: Contas Bancárias - Faltam Fictícias', async ({ page }) => {
    console.log('🐛 BUG #13: Contas Bancárias Fictícias...');
    
    await page.click('button:has-text("Contas Bancárias")');
    await page.waitForTimeout(3000);
    
    const bankAccountsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasBankAccounts: text.includes('Banco') || text.includes('Conta'),
        accountCount: (text.match(/Banco|Conta Corrente|Poupança/gi) || []).length,
        hasEmptyState: text.includes('Nenhuma conta') || text.includes('encontrada'),
        hasCreateButton: text.includes('Nova Conta') || text.includes('Adicionar')
      };
    });
    
    console.log(`  🏦 Contas bancárias: ${bankAccountsData.accountCount}`);
    console.log(`  📊 Estado vazio: ${bankAccountsData.hasEmptyState}`);
    
    await page.screenshot({ path: 'test-results/bug13-contas-bancarias.png', fullPage: true });
  });

  test('BUG #14: Fornecedores - Poucos Fictícios', async ({ page }) => {
    console.log('🐛 BUG #14: Fornecedores Fictícios...');
    
    await page.click('button:has-text("Fornecedores")');
    await page.waitForTimeout(3000);
    
    const suppliersData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        supplierCount: (text.match(/Fornecedor/gi) || []).length,
        hasCategories: text.includes('Categoria') || text.includes('Tipo'),
        hasMaterials: text.includes('Materiais'),
        hasEquipment: text.includes('Equipamentos'),
        hasMedications: text.includes('Medicamentos'),
        totalSuppliers: text.match(/Total.*(\d+)/)?.[1] || '0'
      };
    });
    
    console.log(`  🏪 Total fornecedores: ${suppliersData.totalSuppliers}`);
    console.log(`  📊 Tem categorias: ${suppliersData.hasCategories}`);
    
    await page.screenshot({ path: 'test-results/bug14-fornecedores.png', fullPage: true });
  });

  test('BUG #15: Catálogo Itens - Lista Nacional Limitada', async ({ page }) => {
    console.log('🐛 BUG #15: Catálogo Itens Nacional...');
    
    await page.click('button:has-text("Cadastro de Itens")');
    await page.waitForTimeout(3000);
    
    const itemsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        itemCount: (text.match(/Item|Material|Produto/gi) || []).length,
        hasOdontologyItems: text.includes('Resina') || text.includes('Anestésico'),
        hasMedicalItems: text.includes('Medicamento') || text.includes('Seringa'),
        hasPhysioItems: text.includes('Faixa') || text.includes('Gel'),
        totalItemsVisible: document.querySelectorAll('tr, [class*="item"]').length,
        hasEmptyState: text.includes('Nenhum item') || text.includes('encontrado')
      };
    });
    
    console.log(`  📦 Itens cadastrados: ${itemsData.itemCount}`);
    console.log(`  🦷 Itens odonto: ${itemsData.hasOdontologyItems}`);
    console.log(`  💊 Itens médicos: ${itemsData.hasMedicalItems}`);
    
    await page.screenshot({ path: 'test-results/bug15-catalogo-itens.png', fullPage: true });
  });

  test('BUG #16: Controle Orçamentário - Não Permite Edição', async ({ page }) => {
    console.log('🐛 BUG #16: Controle Orçamentário...');
    
    await page.click('button:has-text("Orçamento")');
    await page.waitForTimeout(3000);
    
    const budgetData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasBudgetControl: text.includes('Orçamento') || text.includes('Budget'),
        hasEditableFields: document.querySelectorAll('input:not([readonly]), select:not([disabled])').length,
        hasAccounts: text.includes('Conta') || text.includes('Account'),
        hasCostCenters: text.includes('Centro') || text.includes('Custo'),
        hasReadOnlyFields: document.querySelectorAll('input[readonly], select[disabled]').length,
        hasEditButton: text.includes('Editar') || text.includes('Edit')
      };
    });
    
    console.log(`  📊 Campos editáveis: ${budgetData.hasEditableFields}`);
    console.log(`  🔒 Campos readonly: ${budgetData.hasReadOnlyFields}`);
    console.log(`  ✏️ Botão editar: ${budgetData.hasEditButton}`);
    
    await page.screenshot({ path: 'test-results/bug16-controle-orcamentario.png', fullPage: true });
  });

  test('INVESTIGAÇÃO: Wizard Atendimento - Botões Duplicados', async ({ page }) => {
    console.log('🔍 INVESTIGANDO: Botões duplicados Wizard Atendimento...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(4000);
    
    // Se há agendamentos, selecionar um para entrar no wizard
    const appointmentCard = await page.locator('[class*="cursor-pointer"]').first();
    if (await appointmentCard.isVisible()) {
      await appointmentCard.click();
      await page.waitForTimeout(3000);
      
      const buttonsAnalysis = await page.evaluate(() => {
        const allButtons = Array.from(document.querySelectorAll('button'));
        
        const navigationButtons = allButtons.filter(btn => 
          btn.textContent?.includes('Continuar') || 
          btn.textContent?.includes('Próximo') || 
          btn.textContent?.includes('Seguinte') || 
          btn.textContent?.includes('Anterior')
        );
        
        return {
          totalButtons: allButtons.length,
          navigationButtons: navigationButtons.map(btn => ({
            text: btn.textContent?.trim(),
            className: btn.className.substring(0, 50),
            disabled: btn.disabled,
            visible: btn.offsetParent !== null
          })),
          hasDuplicateNavigation: navigationButtons.length > 2,
          currentStep: document.body.textContent?.match(/Etapa (\d+)/)?.[1] || '0'
        };
      });
      
      console.log(`  🔘 Total botões: ${buttonsAnalysis.totalButtons}`);
      console.log(`  🧭 Botões navegação: ${buttonsAnalysis.navigationButtons.length}`);
      console.log(`  ⚠️ Navegação duplicada: ${buttonsAnalysis.hasDuplicateNavigation}`);
      console.log(`  📊 Botões navegação:`, buttonsAnalysis.navigationButtons);
    }
    
    await page.screenshot({ path: 'test-results/investigacao-botoes-duplicados.png', fullPage: true });
  });

  test('RESUMO: Compilação de Todos os Bugs', async ({ page }) => {
    console.log('📋 COMPILANDO RESUMO DE TODOS OS BUGS...');
    
    const bugSummary = {
      critical: [],
      medium: [],
      low: []
    };
    
    // Testar cada módulo rapidamente para classificar bugs
    const modulesToTest = [
      'Wizard Avaliação', 'Wizard Atendimento', 'Dashboard Gestão', 
      'Profissionais', 'Agenda por Profissional', 'Agendar',
      'Vendas', 'Contratos', 'Modelos de Contrato', 'Catálogo TUSS'
    ];
    
    for (const module of modulesToTest) {
      console.log(`📊 Testando: ${module}`);
      
      try {
        await page.click(`button:has-text("${module}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const moduleState = await page.evaluate((moduleName) => {
          const text = document.body.textContent || '';
          return {
            loaded: text.length > 100,
            hasData: text.includes('Total') || text.includes('Demo') || !text.includes('Nenhum'),
            hasInteractiveElements: document.querySelectorAll('button, input, select').length > 5,
            hasErrors: text.includes('Erro') || text.includes('erro'),
            functionalScore: text.length > 100 && document.querySelectorAll('button').length > 5 ? 1 : 0
          };
        }, module);
        
        const severity = moduleState.loaded && moduleState.hasInteractiveElements ? 
          (moduleState.hasData ? 'working' : 'medium') : 'critical';
        
        if (severity === 'critical') {
          bugSummary.critical.push(module);
        } else if (severity === 'medium') {
          bugSummary.medium.push(module);
        }
        
        console.log(`  ${severity === 'working' ? '✅' : severity === 'medium' ? '⚠️' : '❌'} ${module}: ${severity}`);
        
      } catch (error) {
        bugSummary.critical.push(module);
        console.log(`  ❌ ${module}: Erro crítico`);
      }
    }
    
    console.log('📊 RESUMO FINAL DOS BUGS:');
    console.log(`  🔴 Críticos: ${bugSummary.critical.length} - ${bugSummary.critical.join(', ')}`);
    console.log(`  🟡 Médios: ${bugSummary.medium.length} - ${bugSummary.medium.join(', ')}`);
    console.log(`  ✅ Funcionais: ${modulesToTest.length - bugSummary.critical.length - bugSummary.medium.length}`);
    
    const totalBugs = bugSummary.critical.length + bugSummary.medium.length;
    console.log(`🎯 TOTAL DE BUGS CONFIRMADOS: ${totalBugs}`);
    
    await page.screenshot({ path: 'test-results/resumo-todos-bugs.png', fullPage: true });
    
    console.log('✅ Compilação completa de bugs finalizada');
  });
});
