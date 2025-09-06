import { Page, expect } from '@playwright/test';
import { writeFileSync, existsSync, mkdirSync } from 'fs';
import { join } from 'path';

/**
 * Framework de Testes Robusto - VittaSystem
 * Registra issues, investiga problemas e planeja correções automaticamente
 */

export interface TestIssue {
  id: string;
  title: string;
  description: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  category: 'UI' | 'FUNCTIONALITY' | 'PERFORMANCE' | 'DATA' | 'INTEGRATION';
  module: string;
  evidence: {
    screenshot?: string;
    console_logs: string[];
    error_message?: string;
    expected_behavior: string;
    actual_behavior: string;
  };
  investigation: {
    root_cause?: string;
    related_components: string[];
    affected_workflows: string[];
    technical_details: string;
  };
  correction_plan: {
    priority: number;
    estimated_time: string;
    steps: string[];
    files_to_modify: string[];
    testing_approach: string;
  };
  status: 'OPEN' | 'INVESTIGATING' | 'FIXING' | 'TESTING' | 'RESOLVED';
  created_at: string;
  updated_at: string;
}

export class TestFramework {
  private page: Page;
  private testName: string;
  private issues: TestIssue[] = [];
  private consoleLogs: string[] = [];
  private testStartTime: number;

  constructor(page: Page, testName: string) {
    this.page = page;
    this.testName = testName;
    this.testStartTime = Date.now();
    
    // Capturar console logs
    this.page.on('console', msg => {
      this.consoleLogs.push(`[${msg.type()}] ${msg.text()}`);
    });
    
    // Capturar erros de página
    this.page.on('pageerror', error => {
      this.consoleLogs.push(`[PAGE ERROR] ${error.message}`);
    });
  }

  /**
   * Testar funcionalidade com registro automático de issues
   */
  async testFeature(
    featureName: string,
    testFunction: () => Promise<any>,
    expectedBehavior: string,
    module: string = 'UNKNOWN'
  ): Promise<{
    success: boolean;
    result?: any;
    issue?: TestIssue;
  }> {
    
    console.log(`🧪 Testando: ${featureName}`);
    const startTime = Date.now();
    
    try {
      const result = await testFunction();
      const duration = Date.now() - startTime;
      
      console.log(`✅ ${featureName}: Sucesso (${duration}ms)`);
      return { success: true, result };
      
    } catch (error) {
      const duration = Date.now() - startTime;
      console.log(`❌ ${featureName}: Falhou (${duration}ms)`);
      
      // Registrar issue automaticamente
      const issue = await this.registerIssue({
        title: `${featureName} - Falha Funcional`,
        description: `Funcionalidade ${featureName} não está funcionando conforme esperado`,
        severity: this.determineSeverity(featureName, error),
        category: this.determineCategory(featureName),
        module: module,
        expectedBehavior: expectedBehavior,
        actualBehavior: error.message,
        errorDetails: error
      });
      
      return { success: false, issue };
    }
  }

  /**
   * Testar navegação com retry automático
   */
  async testNavigation(
    buttonText: string,
    expectedContent: string,
    timeout: number = 5000
  ): Promise<boolean> {
    
    const maxRetries = 3;
    
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`🧭 Navegação ${buttonText} (tentativa ${attempt}/${maxRetries})`);
        
        await this.page.click(`button:has-text("${buttonText}")`, { timeout });
        await this.page.waitForTimeout(2000);
        
        const hasExpectedContent = await this.page.evaluate((expected) => {
          return document.body.textContent?.includes(expected) || false;
        }, expectedContent);
        
        if (hasExpectedContent) {
          console.log(`✅ Navegação ${buttonText}: Sucesso`);
          return true;
        } else if (attempt === maxRetries) {
          throw new Error(`Conteúdo esperado "${expectedContent}" não encontrado`);
        }
        
      } catch (error) {
        if (attempt === maxRetries) {
          console.log(`❌ Navegação ${buttonText}: Falhou após ${maxRetries} tentativas`);
          
          await this.registerIssue({
            title: `Navegação ${buttonText} - Falha`,
            description: `Botão ${buttonText} não navega ou não carrega conteúdo esperado`,
            severity: 'HIGH',
            category: 'UI',
            module: 'NAVIGATION',
            expectedBehavior: `Clicar em ${buttonText} deve mostrar ${expectedContent}`,
            actualBehavior: error.message,
            errorDetails: error
          });
          
          return false;
        }
        
        // Aguardar antes de tentar novamente
        await this.page.waitForTimeout(1000);
      }
    }
    
    return false;
  }

  /**
   * Testar funcionalidade de botão específico
   */
  async testButton(
    selector: string,
    expectedOutcome: 'NAVIGATION' | 'MODAL' | 'FORM' | 'ACTION',
    description: string
  ): Promise<boolean> {
    
    try {
      const button = await this.page.locator(selector);
      const isVisible = await button.isVisible();
      
      if (!isVisible) {
        throw new Error(`Botão não encontrado: ${selector}`);
      }
      
      const beforeState = await this.capturePageState();
      
      await button.click();
      await this.page.waitForTimeout(2000);
      
      const afterState = await this.capturePageState();
      const outcome = this.analyzeButtonOutcome(beforeState, afterState, expectedOutcome);
      
      if (outcome.success) {
        console.log(`✅ Botão ${description}: ${outcome.result}`);
        return true;
      } else {
        throw new Error(outcome.error || 'Botão não produziu resultado esperado');
      }
      
    } catch (error) {
      await this.registerIssue({
        title: `Botão ${description} - Não Funcional`,
        description: `Botão ${selector} não executa ação esperada`,
        severity: 'MEDIUM',
        category: 'UI',
        module: 'BUTTONS',
        expectedBehavior: `Botão deve executar ${expectedOutcome}`,
        actualBehavior: error.message,
        errorDetails: error
      });
      
      return false;
    }
  }

  /**
   * Capturar estado da página para comparação
   */
  private async capturePageState(): Promise<any> {
    return await this.page.evaluate(() => {
      return {
        url: window.location.href,
        title: document.title,
        bodyTextHash: document.body.textContent?.substring(0, 500),
        modalExists: document.querySelector('.fixed, [role="dialog"]') !== null,
        formExists: document.querySelectorAll('form').length > 0,
        inputCount: document.querySelectorAll('input').length,
        buttonCount: document.querySelectorAll('button').length
      };
    });
  }

  /**
   * Analisar resultado do clique no botão
   */
  private analyzeButtonOutcome(
    beforeState: any,
    afterState: any,
    expectedOutcome: string
  ): { success: boolean; result?: string; error?: string } {
    
    const urlChanged = beforeState.url !== afterState.url;
    const modalOpened = !beforeState.modalExists && afterState.modalExists;
    const formAppeared = beforeState.formExists < afterState.formExists;
    const contentChanged = beforeState.bodyTextHash !== afterState.bodyTextHash;
    
    switch (expectedOutcome) {
      case 'NAVIGATION':
        if (urlChanged) return { success: true, result: 'URL mudou' };
        if (contentChanged) return { success: true, result: 'Conteúdo mudou' };
        return { success: false, error: 'Navegação não ocorreu' };
        
      case 'MODAL':
        if (modalOpened) return { success: true, result: 'Modal abriu' };
        return { success: false, error: 'Modal não abriu' };
        
      case 'FORM':
        if (formAppeared) return { success: true, result: 'Formulário apareceu' };
        return { success: false, error: 'Formulário não apareceu' };
        
      case 'ACTION':
        if (contentChanged || modalOpened || urlChanged) {
          return { success: true, result: 'Ação executada' };
        }
        return { success: false, error: 'Nenhuma ação detectada' };
        
      default:
        return { success: false, error: 'Tipo de outcome não reconhecido' };
    }
  }

  /**
   * Registrar issue automaticamente
   */
  private async registerIssue(issueData: {
    title: string;
    description: string;
    severity: TestIssue['severity'];
    category: TestIssue['category'];
    module: string;
    expectedBehavior: string;
    actualBehavior: string;
    errorDetails?: any;
  }): Promise<TestIssue> {
    
    const issueId = `${this.testName}-${Date.now()}`;
    const timestamp = new Date().toISOString();
    
    // Capturar screenshot da issue
    const screenshotPath = `test-results/issues/${issueId}.png`;
    try {
      await this.page.screenshot({ 
        path: screenshotPath, 
        fullPage: true 
      });
    } catch (error) {
      console.warn('Erro ao capturar screenshot:', error.message);
    }
    
    // Investigar automaticamente
    const investigation = await this.autoInvestigate(issueData);
    
    // Criar plano de correção
    const correctionPlan = this.createCorrectionPlan(issueData, investigation);
    
    const issue: TestIssue = {
      id: issueId,
      title: issueData.title,
      description: issueData.description,
      severity: issueData.severity,
      category: issueData.category,
      module: issueData.module,
      evidence: {
        screenshot: screenshotPath,
        console_logs: this.consoleLogs.slice(-10), // Últimos 10 logs
        error_message: issueData.errorDetails?.message,
        expected_behavior: issueData.expectedBehavior,
        actual_behavior: issueData.actualBehavior
      },
      investigation: investigation,
      correction_plan: correctionPlan,
      status: 'OPEN',
      created_at: timestamp,
      updated_at: timestamp
    };
    
    this.issues.push(issue);
    
    console.log(`📝 Issue registrada: ${issue.id} - ${issue.severity}`);
    return issue;
  }

  /**
   * Investigação automática da issue
   */
  private async autoInvestigate(issueData: any): Promise<TestIssue['investigation']> {
    const relatedComponents = [];
    const affectedWorkflows = [];
    let rootCause = 'Investigação automática em andamento';
    
    // Análise baseada na categoria
    if (issueData.category === 'UI') {
      relatedComponents.push('React Components', 'CSS Styles', 'Event Handlers');
      
      if (issueData.actualBehavior.includes('Timeout')) {
        rootCause = 'Elemento não encontrado ou não responsivo';
        relatedComponents.push('DOM Selectors', 'Page Loading');
      } else if (issueData.actualBehavior.includes('click')) {
        rootCause = 'Event handler não configurado ou bloqueado';
        relatedComponents.push('onClick Events', 'State Management');
      }
    } else if (issueData.category === 'FUNCTIONALITY') {
      relatedComponents.push('Business Logic', 'State Management', 'API Calls');
      
      if (issueData.actualBehavior.includes('undefined') || issueData.actualBehavior.includes('null')) {
        rootCause = 'Dados não carregados ou estrutura incorreta';
        relatedComponents.push('Data Loading', 'API Response Structure');
      }
    }
    
    // Workflows afetados baseados no módulo
    const workflowMap: Record<string, string[]> = {
      'WIZARD': ['Jornada Paciente Novo', 'Jornada Paciente Retorno'],
      'DASHBOARD': ['Visualização Métricas', 'Análise Gestão'],
      'NAVIGATION': ['Fluxo Entre Módulos', 'Experiência Usuário'],
      'FISCAL': ['Compliance Automático', 'Cálculo Tributos'],
      'ONBOARDING': ['Cadastro Nova Clínica', 'Configuração Automática']
    };
    
    affectedWorkflows.push(...(workflowMap[issueData.module] || ['Fluxo Geral']));
    
    return {
      root_cause: rootCause,
      related_components: relatedComponents,
      affected_workflows: affectedWorkflows,
      technical_details: `Erro em ${issueData.module}: ${issueData.actualBehavior}`
    };
  }

  /**
   * Criar plano de correção automático
   */
  private createCorrectionPlan(issueData: any, investigation: any): TestIssue['correction_plan'] {
    const steps = [];
    const filesToModify = [];
    let estimatedTime = '30 minutos';
    let priority = 3;
    
    // Plano baseado na severidade
    if (issueData.severity === 'CRITICAL') {
      priority = 1;
      estimatedTime = '1-2 horas';
      steps.push('Investigar código fonte', 'Aplicar correção cirúrgica', 'Testar correção');
    } else if (issueData.severity === 'HIGH') {
      priority = 2;
      estimatedTime = '30-60 minutos';
      steps.push('Analisar problema', 'Implementar correção', 'Validar funcionamento');
    } else {
      priority = 3;
      estimatedTime = '15-30 minutos';
      steps.push('Revisar implementação', 'Ajustar conforme necessário');
    }
    
    // Arquivos baseados na categoria
    if (issueData.category === 'UI') {
      filesToModify.push(`src/components/**/${issueData.module}*.tsx`);
      steps.unshift('Verificar seletores CSS', 'Validar event handlers');
    } else if (issueData.category === 'FUNCTIONALITY') {
      filesToModify.push(`src/services/**/*Service.ts`);
      steps.unshift('Debugar lógica de negócio', 'Verificar APIs');
    }
    
    return {
      priority,
      estimated_time: estimatedTime,
      steps,
      files_to_modify: filesToModify,
      testing_approach: 'Teste manual + automático após correção'
    };
  }

  /**
   * Determinar severidade automaticamente
   */
  private determineSeverity(featureName: string, error: any): TestIssue['severity'] {
    const criticalKeywords = ['wizard', 'login', 'dashboard', 'onboarding'];
    const highKeywords = ['navigation', 'button', 'form'];
    
    const featureLower = featureName.toLowerCase();
    
    if (criticalKeywords.some(keyword => featureLower.includes(keyword))) {
      return 'CRITICAL';
    } else if (highKeywords.some(keyword => featureLower.includes(keyword))) {
      return 'HIGH';
    } else if (error.message.includes('Timeout')) {
      return 'MEDIUM';
    } else {
      return 'LOW';
    }
  }

  /**
   * Determinar categoria automaticamente
   */
  private determineCategory(featureName: string): TestIssue['category'] {
    const featureLower = featureName.toLowerCase();
    
    if (featureLower.includes('button') || featureLower.includes('click') || featureLower.includes('navigation')) {
      return 'UI';
    } else if (featureLower.includes('data') || featureLower.includes('load')) {
      return 'DATA';
    } else if (featureLower.includes('performance') || featureLower.includes('timeout')) {
      return 'PERFORMANCE';
    } else if (featureLower.includes('integration') || featureLower.includes('api')) {
      return 'INTEGRATION';
    } else {
      return 'FUNCTIONALITY';
    }
  }

  /**
   * Gerar relatório completo de issues
   */
  async generateIssuesReport(): Promise<string> {
    const reportData = {
      test_name: this.testName,
      execution_time: Date.now() - this.testStartTime,
      total_issues: this.issues.length,
      issues_by_severity: {
        CRITICAL: this.issues.filter(i => i.severity === 'CRITICAL').length,
        HIGH: this.issues.filter(i => i.severity === 'HIGH').length,
        MEDIUM: this.issues.filter(i => i.severity === 'MEDIUM').length,
        LOW: this.issues.filter(i => i.severity === 'LOW').length
      },
      issues_by_category: {
        UI: this.issues.filter(i => i.category === 'UI').length,
        FUNCTIONALITY: this.issues.filter(i => i.category === 'FUNCTIONALITY').length,
        PERFORMANCE: this.issues.filter(i => i.category === 'PERFORMANCE').length,
        DATA: this.issues.filter(i => i.category === 'DATA').length,
        INTEGRATION: this.issues.filter(i => i.category === 'INTEGRATION').length
      },
      issues: this.issues,
      console_logs: this.consoleLogs,
      generated_at: new Date().toISOString()
    };
    
    // Salvar relatório
    const reportDir = 'test-results/reports';
    if (!existsSync(reportDir)) {
      mkdirSync(reportDir, { recursive: true });
    }
    
    const reportPath = join(reportDir, `${this.testName}-${Date.now()}.json`);
    writeFileSync(reportPath, JSON.stringify(reportData, null, 2));
    
    console.log(`📊 Relatório salvo: ${reportPath}`);
    return reportPath;
  }

  /**
   * Gerar plano de correção consolidado
   */
  generateCorrectionPlan(): string {
    const criticalIssues = this.issues.filter(i => i.severity === 'CRITICAL');
    const highIssues = this.issues.filter(i => i.severity === 'HIGH');
    const mediumIssues = this.issues.filter(i => i.severity === 'MEDIUM');
    
    let plan = `# 🔧 PLANO DE CORREÇÃO AUTOMÁTICO - ${this.testName}\n\n`;
    plan += `**Gerado**: ${new Date().toLocaleString('pt-BR')}\n`;
    plan += `**Issues Encontradas**: ${this.issues.length}\n\n`;
    
    if (criticalIssues.length > 0) {
      plan += `## 🔴 ISSUES CRÍTICAS (${criticalIssues.length})\n\n`;
      criticalIssues.forEach((issue, index) => {
        plan += `### ${index + 1}. ${issue.title}\n`;
        plan += `- **Módulo**: ${issue.module}\n`;
        plan += `- **Problema**: ${issue.evidence.actual_behavior}\n`;
        plan += `- **Correção**: ${issue.correction_plan.steps.join(' → ')}\n`;
        plan += `- **Tempo**: ${issue.correction_plan.estimated_time}\n`;
        plan += `- **Arquivos**: ${issue.correction_plan.files_to_modify.join(', ')}\n\n`;
      });
    }
    
    if (highIssues.length > 0) {
      plan += `## 🟡 ISSUES ALTAS (${highIssues.length})\n\n`;
      highIssues.forEach((issue, index) => {
        plan += `### ${index + 1}. ${issue.title}\n`;
        plan += `- **Correção**: ${issue.correction_plan.steps[0]}\n`;
        plan += `- **Tempo**: ${issue.correction_plan.estimated_time}\n\n`;
      });
    }
    
    // Cronograma de correções
    plan += `## 📅 CRONOGRAMA SUGERIDO\n\n`;
    plan += `### Hoje (${criticalIssues.length * 1.5} horas)\n`;
    criticalIssues.forEach(issue => {
      plan += `- [ ] ${issue.title} (${issue.correction_plan.estimated_time})\n`;
    });
    
    plan += `\n### Amanhã (${highIssues.length * 0.75} horas)\n`;
    highIssues.forEach(issue => {
      plan += `- [ ] ${issue.title} (${issue.correction_plan.estimated_time})\n`;
    });
    
    return plan;
  }

  /**
   * Salvar plano de correção
   */
  async saveCorrectionPlan(): Promise<string> {
    const plan = this.generateCorrectionPlan();
    const planDir = 'test-results/correction-plans';
    
    if (!existsSync(planDir)) {
      mkdirSync(planDir, { recursive: true });
    }
    
    const planPath = join(planDir, `${this.testName}-correction-plan.md`);
    writeFileSync(planPath, plan);
    
    console.log(`📋 Plano de correção salvo: ${planPath}`);
    return planPath;
  }

  /**
   * Finalizar teste e gerar relatórios
   */
  async finalize(): Promise<{
    issues_count: number;
    critical_issues: number;
    report_path: string;
    correction_plan_path: string;
  }> {
    
    const reportPath = await this.generateIssuesReport();
    const correctionPlanPath = await this.saveCorrectionPlan();
    
    const summary = {
      issues_count: this.issues.length,
      critical_issues: this.issues.filter(i => i.severity === 'CRITICAL').length,
      report_path: reportPath,
      correction_plan_path: correctionPlanPath
    };
    
    console.log(`📊 RESUMO TESTE ${this.testName}:`);
    console.log(`  📝 Issues encontradas: ${summary.issues_count}`);
    console.log(`  🔴 Issues críticas: ${summary.critical_issues}`);
    console.log(`  📄 Relatório: ${reportPath}`);
    console.log(`  📋 Plano correção: ${correctionPlanPath}`);
    
    return summary;
  }
}
