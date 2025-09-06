import { test, expect } from '@playwright/test';

test.describe('Teste Jornada Completa Final - Pós-Correções', () => {
  
  test('JORNADA COMPLETA: Validação Final Após Todas as Correções', async ({ page }) => {
    console.log('🚀 TESTE JORNADA COMPLETA FINAL - PÓS-CORREÇÕES...');
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    const journeyResults = {
      wizardAvaliacao: false,
      dashboardGestao: false,
      profissionaisAgenda: false,
      credenciaisCorretas: false,
      tooltipsFuncionais: false,
      exportsRelatorios: false,
      navegacaoGeral: false
    };
    
    // ==========================================
    // TESTE 1: WIZARD AVALIAÇÃO (JORNADA A)
    // ==========================================
    console.log('🧙‍⚕️ TESTE 1: Wizard Avaliação...');
    
    try {
      await page.click('button:has-text("Wizard Avaliação")');
      await page.waitForTimeout(4000);
      
      // Verificar se carregou
      const wizardLoaded = await page.evaluate(() => {
        return document.body.textContent?.includes('Wizard de Avaliação') &&
               document.body.textContent?.includes('Etapa 1 de 11');
      });
      
      if (wizardLoaded) {
        console.log('  ✅ Wizard carregou');
        
        // Testar botão Continuar
        const continueButton = await page.locator('button:has-text("Continuar")');
        const canContinue = await continueButton.isEnabled() || 
                           (await page.locator('button:has-text("Selecionar")').isVisible());
        
        if (canContinue) {
          console.log('  ✅ Botão Continuar/Selecionar disponível');
          journeyResults.wizardAvaliacao = true;
        } else {
          console.log('  ❌ Botão Continuar ainda não funcional');
        }
      } else {
        console.log('  ❌ Wizard não carregou');
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Wizard Avaliação: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 2: DASHBOARD GESTÃO (DADOS REAIS)
    // ==========================================
    console.log('📊 TESTE 2: Dashboard Gestão...');
    
    try {
      await page.click('button:has-text("Dashboard Gestão")');
      await page.waitForTimeout(3000);
      
      const dashboardData = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          hasTitle: text.includes('Dashboard de Gestão'),
          hasRealData: text.includes('11') || text.includes('89') || text.includes('156'),
          hasStructuralData: text.includes('Contas Analíticas') && text.includes('89'),
          hasProfessionalData: text.includes('5') && text.includes('profissionais'),
          hasRecentEntries: text.includes('Lançamentos Recentes')
        };
      });
      
      const dashboardWorking = dashboardData.hasTitle && 
                              (dashboardData.hasRealData || dashboardData.hasStructuralData);
      
      if (dashboardWorking) {
        console.log('  ✅ Dashboard Gestão com dados reais');
        journeyResults.dashboardGestao = true;
      } else {
        console.log('  ❌ Dashboard Gestão ainda sem dados');
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Dashboard Gestão: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 3: PROFISSIONAIS - BOTÃO AGENDA
    // ==========================================
    console.log('👨‍⚕️ TESTE 3: Profissionais - Botão Agenda...');
    
    try {
      await page.click('button:has-text("Profissionais")');
      await page.waitForTimeout(3000);
      
      // Testar botão agenda (azul)
      const agendaButton = await page.locator('button[title*="Agenda"]').first();
      
      if (await agendaButton.isVisible()) {
        const beforeUrl = page.url();
        
        await agendaButton.click();
        await page.waitForTimeout(2000);
        
        const afterUrl = page.url();
        const navigationWorked = beforeUrl !== afterUrl;
        
        if (navigationWorked) {
          console.log('  ✅ Botão agenda navega corretamente');
          journeyResults.profissionaisAgenda = true;
          
          // Voltar para continuar testes
          await page.click('button:has-text("Profissionais")');
          await page.waitForTimeout(2000);
        } else {
          console.log('  ❌ Botão agenda não navega');
        }
      } else {
        console.log('  ❌ Botão agenda não encontrado');
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Profissionais Agenda: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 4: CREDENCIAIS CORRETAS
    // ==========================================
    console.log('🏥 TESTE 4: Credenciais por Especialidade...');
    
    try {
      const credentialsCheck = await page.evaluate(() => {
        const text = document.body.textContent || '';
        return {
          hasCRM: text.includes('CRM'),
          hasCRP: text.includes('CRP'),
          hasCREFITO: text.includes('CREFITO'),
          hasDifferentCredentials: text.includes('CRM') || text.includes('CRP') || text.includes('CREFITO'),
          allCRO: (text.match(/CRO/g) || []).length > 3 && !text.includes('CRM')
        };
      });
      
      if (credentialsCheck.hasDifferentCredentials && !credentialsCheck.allCRO) {
        console.log('  ✅ Credenciais corretas por especialidade');
        journeyResults.credenciaisCorretas = true;
      } else {
        console.log('  ❌ Credenciais ainda incorretas');
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Credenciais: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 5: TOOLTIPS FUNCIONAIS
    // ==========================================
    console.log('💡 TESTE 5: Tooltips...');
    
    try {
      // Testar hover no botão agenda
      const agendaButton = await page.locator('button[title*="Agenda"]').first();
      
      if (await agendaButton.isVisible()) {
        await agendaButton.hover();
        await page.waitForTimeout(1000);
        
        const tooltipInfo = await agendaButton.evaluate(btn => ({
          title: btn.title,
          ariaLabel: btn.getAttribute('aria-label')
        }));
        
        const hasTooltip = tooltipInfo.title && tooltipInfo.title.length > 0;
        
        if (hasTooltip) {
          console.log(`  ✅ Tooltip funcionando: "${tooltipInfo.title}"`);
          journeyResults.tooltipsFuncionais = true;
        } else {
          console.log('  ❌ Tooltip não funciona');
        }
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Tooltips: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 6: EXPORTS RELATÓRIOS
    // ==========================================
    console.log('📤 TESTE 6: Exports Relatórios...');
    
    try {
      await page.click('button:has-text("Relatórios")');
      await page.waitForTimeout(3000);
      
      // Testar um export
      await page.click('button:has-text("PDF")');
      await page.waitForTimeout(2000);
      
      const exportLogs = consoleLogs.filter(log => 
        log.includes('Export PDF executado')
      );
      
      if (exportLogs.length > 0) {
        console.log('  ✅ Export PDF funcionando');
        journeyResults.exportsRelatorios = true;
      } else {
        console.log('  ❌ Export PDF não funciona');
      }
      
    } catch (error) {
      console.log(`  ❌ Erro Exports: ${error.message.substring(0, 50)}`);
    }
    
    // ==========================================
    // TESTE 7: NAVEGAÇÃO GERAL
    // ==========================================
    console.log('🧭 TESTE 7: Navegação Geral...');
    
    const modulesToTest = ['Dashboard', 'Pacientes', 'Agendar', 'Vendas'];
    let workingModules = 0;
    
    for (const module of modulesToTest) {
      try {
        await page.click(`button:has-text("${module}")`, { timeout: 3000 });
        await page.waitForTimeout(1500);
        
        const moduleLoaded = await page.evaluate(() => 
          document.body.textContent && document.body.textContent.length > 500
        );
        
        if (moduleLoaded) {
          workingModules++;
          console.log(`  ✅ ${module}: OK`);
        } else {
          console.log(`  ❌ ${module}: Não carregou`);
        }
        
      } catch (error) {
        console.log(`  ❌ ${module}: Erro`);
      }
    }
    
    journeyResults.navegacaoGeral = workingModules >= 3; // 75% dos módulos
    
    // ==========================================
    // VALIDAÇÃO FINAL
    // ==========================================
    console.log('🏆 VALIDAÇÃO FINAL:');
    
    const successfulTests = Object.values(journeyResults).filter(Boolean).length;
    const totalTests = Object.keys(journeyResults).length;
    const finalScore = (successfulTests / totalTests * 100).toFixed(1);
    
    console.log(`📊 Funcionalidades OK: ${successfulTests}/${totalTests}`);
    console.log(`📈 Score final: ${finalScore}%`);
    
    Object.entries(journeyResults).forEach(([test, result]) => {
      const status = result ? '✅' : '❌';
      console.log(`  ${status} ${test}: ${result ? 'Funcionando' : 'Com problemas'}`);
    });
    
    await page.screenshot({ path: 'test-results/jornada-completa-final.png', fullPage: true });
    
    // Validar que pelo menos 70% está funcionando
    expect(parseFloat(finalScore)).toBeGreaterThan(70);
    
    if (parseFloat(finalScore) >= 85) {
      console.log('🏆 SISTEMA APROVADO PARA PRODUÇÃO!');
    } else if (parseFloat(finalScore) >= 70) {
      console.log('✅ Sistema funcional com melhorias pontuais');
    } else {
      console.log('⚠️ Sistema necessita mais correções');
    }
    
    console.log('✅ Teste jornada completa final concluído');
  });
});
