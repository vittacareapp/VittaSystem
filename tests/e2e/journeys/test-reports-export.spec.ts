import { test, expect } from '@playwright/test';

test.describe('Teste Exports Relatórios', () => {
  
  test('Testar Botões Export PDF/Excel/CSV', async ({ page }) => {
    console.log('📤 TESTANDO EXPORTS RELATÓRIOS...');
    
    const consoleLogs = [];
    page.on('console', msg => {
      consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    });
    
    // Preparar para capturar downloads
    const downloads = [];
    page.on('download', download => {
      downloads.push({
        filename: download.suggestedFilename(),
        url: download.url()
      });
    });
    
    // Login
    await page.goto('/login', { waitUntil: 'networkidle' });
    await page.fill('input[type="email"]', 'admin@demo.local');
    await page.fill('input[type="password"]', 'demo123');
    await page.click('button:has-text("Entrar")');
    await page.waitForTimeout(3000);
    
    // Ir para Relatórios
    await page.click('button:has-text("Relatórios")');
    await page.waitForTimeout(3000);
    
    // Testar cada botão de export
    const exportFormats = ['PDF', 'Excel', 'CSV'];
    const exportResults = [];
    
    for (const format of exportFormats) {
      console.log(`📤 Testando export: ${format}`);
      
      try {
        const downloadsBeforeClick = downloads.length;
        
        await page.click(`button:has-text("${format}")`);
        await page.waitForTimeout(2000);
        
        const downloadsAfterClick = downloads.length;
        const downloadTriggered = downloadsAfterClick > downloadsBeforeClick;
        
        // Verificar logs de export
        const exportLogs = consoleLogs.filter(log => 
          log.includes(`Exportando relatório em formato ${format.toUpperCase()}`) ||
          log.includes(`Export ${format.toUpperCase()} executado`)
        );
        
        const functionCalled = exportLogs.length > 0;
        
        exportResults.push({
          format: format,
          downloadTriggered: downloadTriggered,
          functionCalled: functionCalled,
          working: downloadTriggered || functionCalled,
          logs: exportLogs
        });
        
        console.log(`  ${downloadTriggered || functionCalled ? '✅' : '❌'} ${format}: ${
          downloadTriggered ? 'Download iniciado' : 
          functionCalled ? 'Função chamada' : 'Sem resposta'
        }`);
        
        if (exportLogs.length > 0) {
          console.log(`    📋 Logs: ${exportLogs.join(' | ')}`);
        }
        
      } catch (error) {
        exportResults.push({
          format: format,
          working: false,
          error: error.message.substring(0, 50)
        });
        console.log(`  ❌ ${format}: Erro - ${error.message.substring(0, 50)}`);
      }
    }
    
    // Resumo dos exports
    const workingExports = exportResults.filter(r => r.working).length;
    const totalExports = exportResults.length;
    const exportScore = (workingExports / totalExports * 100).toFixed(1);
    
    console.log('📊 RESUMO EXPORTS:');
    console.log(`  ✅ Exports funcionais: ${workingExports}/${totalExports}`);
    console.log(`  📈 Score: ${exportScore}%`);
    console.log(`  📁 Downloads capturados: ${downloads.length}`);
    
    if (downloads.length > 0) {
      console.log('  📁 Arquivos baixados:');
      downloads.forEach((download, index) => {
        console.log(`    ${index + 1}. ${download.filename}`);
      });
    }
    
    await page.screenshot({ path: 'test-results/relatorios-exports-teste.png', fullPage: true });
    
    // Validar que pelo menos 1 export funciona
    expect(workingExports).toBeGreaterThan(0);
    
    console.log('✅ Teste exports relatórios concluído');
  });
});
