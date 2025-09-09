import { test, expect } from '@playwright/test';

test.describe('Teste Simples - Aplicação Funcionando', () => {
  
  test('Deve carregar a aplicação e navegar para Agendar', async ({ page }) => {
    // Ir para a aplicação
    await page.goto('http://localhost:5173');
    
    // Aguardar carregamento
    await page.waitForTimeout(3000);
    
    // Verificar se carregou
    await expect(page).toHaveTitle(/VittaSystem/);
    
    // Procurar pelo botão "Agendar" (não "Agendamentos")
    await page.click('text=Agendar');
    
    // Aguardar carregar a tela
    await page.waitForTimeout(2000);
    
    // Verificar se está na tela de agendamentos
    await expect(page.locator('text=Novo Agendamento')).toBeVisible();
    
    console.log('✅ Navegação para Agendar funcionando!');
  });

  test('Deve mostrar dados reais do tenant', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);
    
    // Ir para pacientes
    await page.click('text=Pacientes');
    await page.waitForTimeout(2000);
    
    // Verificar se tem dados
    const patientCount = await page.locator('[data-testid="patient-card"]').count();
    console.log(`📊 Encontrados ${patientCount} pacientes`);
    
    expect(patientCount).toBeGreaterThan(0);
  });

  test('Deve mostrar profissionais com dados demo corretos', async ({ page }) => {
    await page.goto('http://localhost:5173');
    await page.waitForTimeout(2000);
    
    // Ir para profissionais
    await page.click('text=Profissionais');
    await page.waitForTimeout(2000);
    
    // Verificar se tem profissionais demo
    await expect(page.locator('text=Dr. Dentista')).toBeVisible();
    await expect(page.locator('text=@demo.local')).toBeVisible();
    
    console.log('✅ Profissionais demo LGPD funcionando!');
  });

});
