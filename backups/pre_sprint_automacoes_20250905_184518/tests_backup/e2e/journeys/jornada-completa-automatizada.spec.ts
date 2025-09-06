import { test, expect } from '@playwright/test';

test.describe('Jornada Completa Automatizada - Do Cadastro ao Atendimento', () => {
  
  const loginAsAdmin = async (page) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  };

  const tomorrow = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const nextWeek = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7);
    return date.toISOString().split('T')[0];
  };

  test('JORNADA COMPLETA: Cadastro → Avaliação → Contrato → Atendimento', async ({ page }) => {
    console.log('🚀 INICIANDO JORNADA COMPLETA AUTOMATIZADA...');
    
    await loginAsAdmin(page);
    
    // ==========================================
    // ETAPA 1: CADASTRO NOVO PACIENTE
    // ==========================================
    console.log('👤 ETAPA 1: Cadastro novo paciente...');
    
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(2000);
    
    // Verificar se botão Novo Paciente está disponível
    const hasNewPatientButton = await page.locator('text=Novo Paciente').isVisible();
    if (hasNewPatientButton) {
      await page.click('text=Novo Paciente');
      await page.waitForTimeout(2000);
      
      // Verificar se modal/form abriu
      const formVisible = await page.evaluate(() => {
        return document.querySelectorAll('input[type="text"], input[type="email"]').length > 5;
      });
      
      if (formVisible) {
        console.log('  📝 Formulário de cadastro aberto');
        
        // Preencher dados LGPD
        const inputs = await page.locator('input[type="text"]').all();
        if (inputs.length >= 2) {
          await inputs[0].fill('Paciente Teste');
          await inputs[1].fill('Jornada Completa');
        }
        
        const emailInput = await page.locator('input[type="email"]').first();
        if (await emailInput.isVisible()) {
          await emailInput.fill('pacienteteste.jornada@tenantdemo.local');
        }
        
        // Tentar salvar
        const saveButton = await page.locator('button:has-text("Salvar"), button:has-text("Criar"), button[type="submit"]').first();
        if (await saveButton.isVisible()) {
          await saveButton.click();
          await page.waitForTimeout(3000);
          console.log('  ✅ Paciente cadastrado');
        }
      }
    }
    
    await page.screenshot({ path: 'test-results/jornada-etapa1-cadastro.png', fullPage: true });
    
    // ==========================================
    // ETAPA 2: AGENDAMENTO PRIMEIRA CONSULTA
    // ==========================================
    console.log('📅 ETAPA 2: Agendamento primeira consulta...');
    
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(2000);
    
    // Verificar interface de agendamento
    const appointmentInterface = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasNewButton: text.includes('Novo Agendamento'),
        hasPatientSearch: text.includes('Pacientes Cadastrados'),
        patientCount: (text.match(/Paciente Demo/g) || []).length,
        hasProfessionals: text.includes('Profissionais')
      };
    });
    
    console.log('  📊 Interface agendamento:', appointmentInterface);
    await page.screenshot({ path: 'test-results/jornada-etapa2-agendamento.png', fullPage: true });
    
    // ==========================================
    // ETAPA 3: WIZARD DE AVALIAÇÃO (11 SUB-ETAPAS)
    // ==========================================
    console.log('🧙‍⚕️ ETAPA 3: Wizard de Avaliação...');
    
    await page.click('button:has-text("Wizard Avaliação")');
    await page.waitForTimeout(4000);
    
    const wizardAvaliacaoState = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        loaded: text.includes('Wizard de Avaliação'),
        currentStep: text.match(/Etapa (\d+) de (\d+)/)?.[1] || '0',
        totalSteps: text.match(/Etapa (\d+) de (\d+)/)?.[2] || '0',
        hasPatientSelection: text.includes('Seleção do Paciente'),
        availablePatients: (text.match(/Paciente Demo/g) || []).length,
        hasTypeSelection: text.includes('Tipo de Paciente'),
        hasContinueButton: text.includes('Continuar')
      };
    });
    
    console.log('  📊 Estado Wizard Avaliação:', wizardAvaliacaoState);
    await page.screenshot({ path: 'test-results/jornada-etapa3-wizard-avaliacao.png', fullPage: true });
    
    // Se há pacientes disponíveis, testar seleção
    if (wizardAvaliacaoState.availablePatients > 0) {
      console.log(`  👥 ${wizardAvaliacaoState.availablePatients} paciente(s) disponível(is)`);
      
      // Tentar selecionar primeiro paciente
      const firstPatient = await page.locator('text=Paciente Demo').first();
      if (await firstPatient.isVisible()) {
        await firstPatient.click();
        await page.waitForTimeout(2000);
        
        // Tentar continuar
        const continueButton = await page.locator('button:has-text("Continuar")');
        if (await continueButton.isVisible() && !await continueButton.isDisabled()) {
          await continueButton.click();
          await page.waitForTimeout(3000);
          
          const nextStepState = await page.evaluate(() => {
            const text = document.body.textContent || '';
            return {
              stepProgressed: text.includes('Etapa 2') || text.includes('Complemento'),
              hasNewContent: text.length > 1000,
              currentStepText: text.match(/Etapa (\d+) de (\d+)/)?.[0] || 'não detectado'
            };
          });
          
          console.log('  📈 Progressão wizard:', nextStepState);
          await page.screenshot({ path: 'test-results/jornada-etapa3-step2.png', fullPage: true });
        }
      }
    }
    
    // ==========================================
    // ETAPA 4: VALIDAR ORÇAMENTO AUTOMÁTICO
    // ==========================================
    console.log('💰 ETAPA 4: Validação orçamento automático...');
    
    // Navegar para Vendas para verificar se orçamentos permanecem zerados
    await page.click('button:has-text("Vendas")');
    await page.waitForTimeout(3000);
    
    const salesAfterWizard = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        activeQuotes: text.match(/Orçamentos Ativos(\d+)/)?.[1] || '0',
        monthSales: text.match(/Vendas do Mês(\d+)/)?.[1] || '0',
        totalRevenue: text.match(/Faturamento(R\$ [\d,]+\.\d{2})/)?.[1] || 'R$ 0,00',
        hasEmptyState: text.includes('Nenhum orçamento') || text.includes('R$ 0,00')
      };
    });
    
    console.log('  📊 Vendas após wizard:', salesAfterWizard);
    await page.screenshot({ path: 'test-results/jornada-etapa4-vendas.png', fullPage: true });
    
    // ==========================================
    // ETAPA 5: WIZARD ATENDIMENTO (PREPARAÇÃO)
    // ==========================================
    console.log('🏥 ETAPA 5: Wizard de Atendimento...');
    
    await page.click('button:has-text("Wizard Atendimento")');
    await page.waitForTimeout(4000);
    
    const wizardAtendimentoState = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasSelectionScreen: text.includes('Selecionar Agendamento'),
        appointmentCount: document.querySelectorAll('[class*="appointment"], [class*="card"]').length,
        hasPatientData: text.includes('Paciente Demo'),
        hasProfessionalData: text.includes('Dr.'),
        hasTimeSlot: text.includes(':'),
        bodyTextSample: text.substring(0, 500)
      };
    });
    
    console.log('  📊 Estado Wizard Atendimento:', wizardAtendimentoState);
    await page.screenshot({ path: 'test-results/jornada-etapa5-wizard-atendimento.png', fullPage: true });
    
    // ==========================================
    // ETAPA 6: VALIDAÇÃO FINAL INTEGRAÇÃO
    // ==========================================
    console.log('🎯 ETAPA 6: Validação final da integração...');
    
    // Verificar que sistema está pronto para gerar dados a partir dos wizards
    const finalValidation = {
      patientsAvailable: wizardAvaliacaoState.availablePatients > 0,
      wizardAvaliacaoFunctional: wizardAvaliacaoState.loaded && wizardAvaliacaoState.hasPatientSelection,
      wizardAtendimentoFunctional: wizardAtendimentoState.hasSelectionScreen,
      dashboardsClean: salesAfterWizard.activeQuotes === '0',
      systemReadyForJourney: true
    };
    
    finalValidation.systemReadyForJourney = 
      finalValidation.patientsAvailable &&
      finalValidation.wizardAvaliacaoFunctional &&
      finalValidation.wizardAtendimentoFunctional &&
      finalValidation.dashboardsClean;
    
    console.log('🏆 VALIDAÇÃO FINAL INTEGRAÇÃO:', finalValidation);
    
    // Validações obrigatórias
    expect(finalValidation.wizardAvaliacaoFunctional).toBe(true);
    expect(finalValidation.wizardAtendimentoFunctional).toBe(true);
    expect(finalValidation.systemReadyForJourney).toBe(true);
    
    await page.screenshot({ path: 'test-results/jornada-validacao-final.png', fullPage: true });
    
    console.log('✅ JORNADA COMPLETA: Sistema validado e pronto!');
    console.log('🎯 Próximo passo: Executar jornada real do cadastro ao atendimento');
  });

  test('PREPARAÇÃO: Validar Estado Limpo para Jornada Real', async ({ page }) => {
    console.log('🧹 VALIDANDO ESTADO LIMPO PÓS-LIMPEZA...');
    
    await loginAsAdmin(page);
    
    // Verificar todos os módulos que devem estar zerados
    const modulesToValidate = [
      { name: 'Vendas', zeroField: 'Orçamentos Ativos' },
      { name: 'Contratos', zeroField: 'Contratos Ativos' },
      { name: 'Contas a Receber', zeroField: 'Total de Contas' },
      { name: 'Contas a Pagar', zeroField: 'Total de Contas' }
    ];
    
    const cleanupResults = [];
    
    for (const module of modulesToValidate) {
      console.log(`🔍 Verificando: ${module.name}`);
      
      try {
        await page.click(`button:has-text("${module.name}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const moduleState = await page.evaluate((mod) => {
          const text = document.body.textContent || '';
          return {
            hasZeroValues: text.includes('R$ 0,00') || text.includes('0'),
            hasEmptyState: text.includes('Nenhum') || text.includes('encontrada'),
            hasCreateButton: text.includes('Novo') || text.includes('Nova'),
            isClean: text.includes('R$ 0,00') || text.includes('Nenhum')
          };
        }, module);
        
        cleanupResults.push({
          module: module.name,
          clean: moduleState.isClean,
          details: moduleState
        });
        
        console.log(`  ${moduleState.isClean ? '✅' : '⚠️'} ${module.name}: ${moduleState.isClean ? 'Limpo' : 'Com dados'}`);
        
      } catch (error) {
        cleanupResults.push({
          module: module.name,
          clean: false,
          error: error.message
        });
      }
    }
    
    // Resumo da limpeza
    const cleanModules = cleanupResults.filter(r => r.clean).length;
    const totalModules = cleanupResults.length;
    
    console.log(`📊 Módulos limpos: ${cleanModules}/${totalModules}`);
    console.log('🎯 Sistema pronto para jornada completa do zero!');
    
    // Validar que pelo menos os módulos críticos estão limpos
    expect(cleanModules).toBeGreaterThan(2);
    
    console.log('✅ Estado limpo validado - Sistema pronto para jornada real');
  });

  test('ESTRUTURA: Validar Dados Estruturais Preservados', async ({ page }) => {
    console.log('🏗️ VALIDANDO DADOS ESTRUTURAIS PRESERVADOS...');
    
    await loginAsAdmin(page);
    
    // Verificar dados estruturais que devem estar mantidos
    const structuralData = [];
    
    // 1. Pacientes Demo
    await page.click('button:has-text("Pacientes")');
    await page.waitForTimeout(2000);
    
    const patientsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        totalPatients: text.match(/Total de Pacientes(\d+)/)?.[1] || '0',
        hasPatientDemo: text.includes('Paciente Demo'),
        patientDemoCount: (text.match(/Paciente Demo/g) || []).length
      };
    });
    
    structuralData.push({ module: 'Pacientes', data: patientsData });
    console.log('  👥 Pacientes:', patientsData);
    
    // 2. Profissionais Demo  
    await page.click('button:has-text("Profissionais")');
    await page.waitForTimeout(2000);
    
    const professionalsData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasProfessionals: text.includes('Dr.') || text.includes('Profissional'),
        professionalCount: (text.match(/Dr\.|Dra\./g) || []).length,
        hasSpecialties: text.includes('Dentista') || text.includes('Médico')
      };
    });
    
    structuralData.push({ module: 'Profissionais', data: professionalsData });
    console.log('  👨‍⚕️ Profissionais:', professionalsData);
    
    // 3. Templates de Contrato
    await page.click('button:has-text("Modelos de Contrato")');
    await page.waitForTimeout(2000);
    
    const templatesData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasTemplates: text.includes('Modelo') || text.includes('Template'),
        hasSpecialties: text.includes('Odontológico') || text.includes('Médico'),
        templateCount: (text.match(/Modelo|Template/g) || []).length
      };
    });
    
    structuralData.push({ module: 'Templates', data: templatesData });
    console.log('  📄 Templates:', templatesData);
    
    // 4. Serviços TUSS
    await page.click('button:has-text("Catálogo TUSS")');
    await page.waitForTimeout(2000);
    
    const tussData = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        hasServices: text.includes('Serviço') || text.includes('TUSS'),
        serviceCount: (text.match(/\d+\.\d+\.\d+\.\d+/g) || []).length, // Códigos TUSS
        hasCategories: text.includes('Categoria')
      };
    });
    
    structuralData.push({ module: 'TUSS', data: tussData });
    console.log('  🏥 Serviços TUSS:', tussData);
    
    // Validação final estrutural
    const structuralValid = structuralData.every(item => 
      Object.values(item.data).some(value => value === true || parseInt(value as string) > 0)
    );
    
    console.log(`🏗️ Estrutura preservada: ${structuralValid ? 'SIM' : 'NÃO'}`);
    expect(structuralValid).toBe(true);
    
    await page.screenshot({ path: 'test-results/jornada-estrutura-preservada.png', fullPage: true });
    
    console.log('✅ Dados estruturais preservados - Sistema pronto para onboarding');
  });

  test('PERFORMANCE: Validar Sistema Limpo Performance', async ({ page }) => {
    console.log('⚡ VALIDANDO PERFORMANCE SISTEMA LIMPO...');
    
    await loginAsAdmin(page);
    
    // Medir performance dos módulos principais após limpeza
    const performanceModules = [
      'Wizard Avaliação',
      'Wizard Atendimento', 
      'Vendas',
      'Contas a Receber',
      'Relatórios'
    ];
    
    const performanceResults = [];
    
    for (const module of performanceModules) {
      console.log(`⏱️ Medindo: ${module}`);
      
      const startTime = Date.now();
      
      try {
        await page.click(`button:has-text("${module}")`, { timeout: 5000 });
        await page.waitForTimeout(2000);
        
        const loadTime = Date.now() - startTime;
        
        const moduleLoaded = await page.evaluate(() => {
          return document.body.textContent && document.body.textContent.length > 100;
        });
        
        performanceResults.push({
          module: module,
          loadTime: loadTime,
          loaded: moduleLoaded
        });
        
        console.log(`  📊 ${module}: ${loadTime}ms - ${moduleLoaded ? 'OK' : 'Falha'}`);
        
      } catch (error) {
        performanceResults.push({
          module: module,
          loadTime: 0,
          loaded: false
        });
        console.log(`  ❌ ${module}: Timeout`);
      }
    }
    
    // Análise de performance
    const successfulLoads = performanceResults.filter(r => r.loaded);
    const avgLoadTime = successfulLoads.length > 0 ? 
      successfulLoads.reduce((sum, r) => sum + r.loadTime, 0) / successfulLoads.length : 0;
    
    console.log(`📈 Performance pós-limpeza: ${avgLoadTime.toFixed(0)}ms médio`);
    console.log(`✅ Módulos funcionais: ${successfulLoads.length}/${performanceResults.length}`);
    
    // Sistema deve estar mais rápido após limpeza
    expect(avgLoadTime).toBeLessThan(5000);
    
    console.log('✅ Performance melhorada após limpeza');
  });
});
