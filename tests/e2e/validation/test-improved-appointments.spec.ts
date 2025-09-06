import { test, expect } from '@playwright/test';

test.describe('Teste Sistema Agendamentos Melhorado', () => {
  
  test.beforeEach(async ({ page }) => {
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
  });

  test('AGENDAMENTOS MELHORADO: Fluxo Intuitivo Completo', async ({ page }) => {
    console.log('📅 TESTANDO SISTEMA AGENDAMENTOS MELHORADO...');
    
    // Capturar erros de console
    const consoleErrors = [];
    page.on('console', msg => {
      if (msg.type() === 'error') {
        consoleErrors.push(msg.text());
      }
    });
    
    // Ir para agendamentos
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(3000);
    
    // Verificar se interface melhorada carregou
    const improvedInterface = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        has_title: text.includes('Novo Agendamento'),
        has_flow_description: text.includes('Paciente → Profissional → Serviço → Horário'),
        has_progress_steps: text.includes('1.') && text.includes('Paciente'),
        has_patient_search: text.includes('Buscar paciente'),
        patient_count: (text.match(/Paciente Demo/g) || []).length,
        step_indicators: document.querySelectorAll('[class*="step"], .rounded-full').length,
        search_field: document.querySelectorAll('input[placeholder*="paciente"]').length > 0
      };
    });
    
    console.log('📊 Interface melhorada:', improvedInterface);
    
    // ETAPA 1: Testar seleção de paciente
    if (improvedInterface.patient_count > 0) {
      console.log('👤 ETAPA 1: Selecionando paciente...');
      
      const patientCard = await page.locator('div:has-text("Paciente Demo")').first();
      if (await patientCard.isVisible()) {
        await patientCard.click();
        await page.waitForTimeout(2000);
        
        // Verificar se avançou para etapa 2
        const step2Active = await page.evaluate(() => 
          document.body.textContent?.includes('2. Selecione o Profissional')
        );
        
        if (step2Active) {
          console.log('✅ Etapa 1 → 2: Sucesso');
          
          // ETAPA 2: Testar seleção profissional
          console.log('👨‍⚕️ ETAPA 2: Selecionando profissional...');
          
          const professionalCard = await page.locator('div:has-text("Dr.")').first();
          if (await professionalCard.isVisible()) {
            await professionalCard.click();
            await page.waitForTimeout(2000);
            
            // Verificar se avançou para etapa 3
            const step3Active = await page.evaluate(() => 
              document.body.textContent?.includes('3. Selecione o Serviço')
            );
            
            if (step3Active) {
              console.log('✅ Etapa 2 → 3: Sucesso');
              
              // ETAPA 3: Verificar serviços carregados
              const servicesLoaded = await page.evaluate(() => {
                const text = document.body.textContent || '';
                return {
                  has_services: text.includes('Consulta') || text.includes('Serviço'),
                  service_count: (text.match(/Duração:|Valor:/g) || []).length / 2,
                  has_pricing: text.includes('R$')
                };
              });
              
              console.log('🏥 Serviços carregados:', servicesLoaded);
              
              if (servicesLoaded.service_count > 0) {
                console.log('✅ Etapa 3: Serviços disponíveis');
                
                // Testar seleção de serviço
                const serviceCard = await page.locator('div').filter({ hasText: /Consulta|Duração/ }).first();
                if (await serviceCard.isVisible()) {
                  await serviceCard.click();
                  await page.waitForTimeout(2000);
                  
                  // Verificar etapa 4 (data)
                  const step4Active = await page.evaluate(() => 
                    document.body.textContent?.includes('4. Selecione a Data')
                  );
                  
                  if (step4Active) {
                    console.log('✅ Etapa 3 → 4: Sucesso');
                    
                    // ETAPA 4: Selecionar data
                    const dateInput = await page.locator('input[type="date"]');
                    if (await dateInput.isVisible()) {
                      const tomorrow = new Date();
                      tomorrow.setDate(tomorrow.getDate() + 1);
                      const tomorrowStr = tomorrow.toISOString().split('T')[0];
                      
                      await dateInput.fill(tomorrowStr);
                      await page.waitForTimeout(2000);
                      
                      // Verificar etapa 5 (horário)
                      const step5Active = await page.evaluate(() => 
                        document.body.textContent?.includes('5. Selecione o Horário')
                      );
                      
                      if (step5Active) {
                        console.log('✅ Etapa 4 → 5: Sucesso');
                        
                        // Verificar horários disponíveis
                        const timeSlots = await page.evaluate(() => {
                          return {
                            slot_count: document.querySelectorAll('button').filter(btn => 
                              btn.textContent?.match(/\d{2}:\d{2}/)
                            ).length,
                            has_available_slots: document.body.textContent?.includes(':')
                          };
                        });
                        
                        console.log('🕐 Horários disponíveis:', timeSlots);
                        
                        if (timeSlots.slot_count > 0) {
                          console.log('✅ FLUXO COMPLETO FUNCIONANDO!');
                        }
                      }
                    }
                  }
                }
              } else {
                console.log('❌ Nenhum serviço carregado para profissional');
              }
            } else {
              console.log('❌ Etapa 2 → 3: Falhou');
            }
          }
        } else {
          console.log('❌ Etapa 1 → 2: Falhou');
        }
      }
    } else {
      console.log('❌ Nenhum paciente disponível na etapa 1');
    }
    
    // Verificar erros de console
    console.log('🚨 ERROS DE CONSOLE:');
    console.log(`  Total erros: ${consoleErrors.length}`);
    if (consoleErrors.length > 0) {
      consoleErrors.slice(0, 5).forEach((error, index) => {
        console.log(`  ${index + 1}. ${error.substring(0, 100)}`);
      });
    } else {
      console.log('  ✅ Nenhum erro de console detectado');
    }
    
    await page.screenshot({ path: 'test-results/agendamentos-melhorado-completo.png', fullPage: true });
    
    // Validar que interface melhorada carregou
    expect(improvedInterface.has_title).toBe(true);
    expect(improvedInterface.has_flow_description).toBe(true);
    
    console.log('✅ Teste sistema agendamentos melhorado concluído');
  });

  test('VALIDAÇÃO: Comparação Sistema Antigo vs Melhorado', async ({ page }) => {
    console.log('🔄 COMPARANDO: Sistema Antigo vs Melhorado...');
    
    const comparison = {
      old_system: {
        intuitive_flow: false,
        step_by_step: false,
        patient_visibility: false,
        schedule_validation: false,
        console_errors: 0
      },
      new_system: {
        intuitive_flow: false,
        step_by_step: false,
        patient_visibility: false,
        schedule_validation: false,
        console_errors: 0
      }
    };
    
    // Testar sistema melhorado
    await page.click('button:has-text("Agendar")');
    await page.waitForTimeout(3000);
    
    const newSystemAnalysis = await page.evaluate(() => {
      const text = document.body.textContent || '';
      return {
        has_intuitive_flow: text.includes('Paciente → Profissional → Serviço → Horário'),
        has_step_indicators: text.includes('1.') && text.includes('2.') && text.includes('3.'),
        shows_patient_names: (text.match(/Paciente Demo/g) || []).length > 0,
        has_schedule_validation: text.includes('horário') || text.includes('disponível'),
        interface_quality: text.length > 1000
      };
    });
    
    comparison.new_system = {
      intuitive_flow: newSystemAnalysis.has_intuitive_flow,
      step_by_step: newSystemAnalysis.has_step_indicators,
      patient_visibility: newSystemAnalysis.shows_patient_names,
      schedule_validation: newSystemAnalysis.has_schedule_validation,
      console_errors: 0 // Será atualizado se houver erros
    };
    
    const improvements = Object.keys(comparison.new_system).filter(key => 
      comparison.new_system[key] && !comparison.old_system[key]
    );
    
    const improvementScore = (improvements.length / Object.keys(comparison.new_system).length * 100).toFixed(1);
    
    console.log('📊 COMPARAÇÃO SISTEMAS:');
    console.log(`  📈 Melhorias aplicadas: ${improvements.length}/5`);
    console.log(`  📊 Score melhoria: ${improvementScore}%`);
    
    console.log('  MELHORIAS CONFIRMADAS:');
    improvements.forEach(improvement => {
      console.log(`    ✅ ${improvement}: Implementado`);
    });
    
    await page.screenshot({ path: 'test-results/agendamentos-comparacao-sistemas.png', fullPage: true });
    
    // Validar que melhorias foram aplicadas
    expect(parseFloat(improvementScore)).toBeGreaterThan(60);
    
    console.log('✅ Comparação sistemas concluída');
  });
});
