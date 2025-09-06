# 🧪 ESTRATÉGIA DE TESTES AUTOMATIZADOS - JORNADAS DE USUÁRIO

**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15  
**Objetivo**: Automatizar testes das jornadas completas dos diversos perfis de usuário no VittaSystem

---

## 🎯 PERFIS DE USUÁRIO IDENTIFICADOS

### 👩‍⚕️ **1. DENTISTA/PROFISSIONAL**
- **Dashboard**: ClinicalDashboard
- **Módulos principais**: Pacientes, Agendamentos, Avaliação, Atendimento
- **Jornada**: Agenda → Atendimento → Plano Tratamento → Orçamento

### 👨‍💼 **2. SECRETÁRIA/ATENDIMENTO**  
- **Dashboard**: FinancialDashboard
- **Módulos principais**: Agendamentos, Contas Receber, Pacientes, Contratos
- **Jornada**: Agendamento → Recepção → Cobrança → Pagamento

### 👨‍💻 **3. ADMINISTRADOR/GESTOR**
- **Dashboard**: ManagementDashboard  
- **Módulos principais**: Relatórios, Configurações, Usuários, Budget
- **Jornada**: Analytics → Configurações → Approval Workflow

### 🏢 **4. CONTADOR/FINANCEIRO**
- **Dashboard**: FinancialDashboard + EnterpriseReports
- **Módulos principais**: Contabilidade, NFe, Relatórios, Fornecedores  
- **Jornada**: Lançamentos → Conciliação → Relatórios → Compliance

---

## 🛠️ FRAMEWORK DE TESTES PROPOSTO

### 📋 **Stack Tecnológico Recomendada**

```json
{
  "e2e_framework": "Playwright",
  "api_testing": "Supertest + Jest",
  "database_testing": "pg-test + Supabase Local",
  "visual_testing": "Percy/Chromatic",
  "performance": "Lighthouse CI",
  "ci_cd": "GitHub Actions"
}
```

### 🏗️ **Arquitetura de Testes**

```
tests/
├── e2e/
│   ├── journeys/
│   │   ├── dentist.spec.ts
│   │   ├── secretary.spec.ts  
│   │   ├── admin.spec.ts
│   │   └── accountant.spec.ts
│   ├── pages/
│   │   ├── LoginPage.ts
│   │   ├── DashboardPage.ts
│   │   ├── PatientsPage.ts
│   │   └── AppointmentsPage.ts
│   └── fixtures/
│       ├── users.json
│       ├── patients.json
│       └── appointments.json
├── integration/
├── unit/
└── performance/
```

---

## 🎭 JORNADAS DE TESTE DETALHADAS

### 👩‍⚕️ **JORNADA DO DENTISTA** 

```typescript
// tests/e2e/journeys/dentist.spec.ts
describe('Jornada Completa do Dentista', () => {
  let dentistUser: User;

  beforeEach(async () => {
    dentistUser = await createTestUser('dentist');
    await seedPatientData();
  });

  test('Fluxo Completo: Agenda → Atendimento → Plano → Orçamento', async ({ page }) => {
    // 1. LOGIN E DASHBOARD
    await loginAs(page, dentistUser);
    await expect(page.locator('[data-testid=clinical-dashboard]')).toBeVisible();
    
    // 2. VERIFICAR AGENDA DO DIA
    await page.click('[data-testid=menu-appointments]');
    await expect(page.locator('[data-testid=appointments-today]')).toContainText('5 consultas');
    
    // 3. INICIAR ATENDIMENTO
    await page.click('[data-testid=appointment-start]:first-child');
    await expect(page.locator('[data-testid=patient-info]')).toBeVisible();
    
    // 4. WIZARD DE AVALIAÇÃO
    await page.click('[data-testid=start-evaluation]');
    await fillEvaluationWizard(page, {
      complaint: 'Dor no dente 16',
      examination: 'Cárie profunda',
      diagnosis: 'K02.1 - Cárie da dentina'
    });
    
    // 5. CRIAR PLANO DE TRATAMENTO  
    await page.click('[data-testid=create-treatment-plan]');
    await addTreatmentItem(page, {
      tooth: '16',
      service: 'Restauração Resina Composta',
      priority: 'ALTA'
    });
    
    // 6. GERAR ORÇAMENTO
    await page.click('[data-testid=generate-quote]');
    await fillQuoteDetails(page, {
      discount: 10,
      installments: 3,
      paymentMethod: 'CARTAO_CREDITO'
    });
    
    // 7. VALIDAR FLUXO COMPLETO
    await expect(page.locator('[data-testid=quote-success]')).toContainText('Orçamento ORC-');
    await expect(page.locator('[data-testid=quote-status]')).toHaveText('ENVIADO');
  });

  test('Odontograma Digital Funcional', async ({ page }) => {
    await loginAs(page, dentistUser);
    await navigateToPatient(page, 'patient-01');
    
    await page.click('[data-testid=odontogram-tab]');
    await expect(page.locator('[data-testid=odontogram-chart]')).toBeVisible();
    
    // Marcar procedimento no dente
    await page.click('[data-testid=tooth-16]');
    await selectProcedure(page, 'Cárie');
    await saveProcedure(page);
    
    // Validar salvamento
    await expect(page.locator('[data-testid=tooth-16]')).toHaveClass(/carie/);
    await page.reload();
    await expect(page.locator('[data-testid=tooth-16]')).toHaveClass(/carie/);
  });
});
```

### 👨‍💼 **JORNADA DA SECRETÁRIA**

```typescript
// tests/e2e/journeys/secretary.spec.ts  
describe('Jornada Completa da Secretária', () => {
  test('Fluxo: Agendamento → Recepção → Cobrança → Pagamento', async ({ page }) => {
    const secretary = await createTestUser('secretary');
    await loginAs(page, secretary);
    
    // 1. NOVO AGENDAMENTO
    await page.click('[data-testid=menu-appointments]');
    await page.click('[data-testid=new-appointment]');
    
    await fillAppointmentForm(page, {
      patient: 'Maria Silva',
      dentist: 'Dr. João Santos',
      date: '2025-01-20',
      time: '14:00',
      service: 'Consulta'
    });
    
    // 2. RECEPÇÃO DE PACIENTE  
    await page.click('[data-testid=patient-checkin]');
    await confirmPatientData(page);
    await page.click('[data-testid=confirm-checkin]');
    
    // 3. GESTÃO CONTAS A RECEBER
    await page.click('[data-testid=menu-accounts-receivable]');
    await expect(page.locator('[data-testid=overdue-count]')).toContainText('3');
    
    // 4. PROCESSAR PAGAMENTO
    await page.click('[data-testid=account-pay]:first-child');
    await selectPaymentMethod(page, 'PIX');
    await page.fill('[data-testid=payment-amount]', '350.00');
    await page.click('[data-testid=confirm-payment]');
    
    // 5. VALIDAR BAIXA AUTOMÁTICA
    await expect(page.locator('[data-testid=payment-success]')).toBeVisible();
    await expect(page.locator('[data-testid=account-status]')).toHaveText('PAGO');
  });
});
```

### 👨‍💻 **JORNADA DO ADMINISTRADOR**

```typescript
// tests/e2e/journeys/admin.spec.ts
describe('Jornada Completa do Administrador', () => {
  test('Gestão Completa: Usuários → Configurações → Relatórios', async ({ page }) => {
    const admin = await createTestUser('admin');
    await loginAs(page, admin);
    
    // 1. DASHBOARD DE GESTÃO
    await expect(page.locator('[data-testid=management-dashboard]')).toBeVisible();
    await expect(page.locator('[data-testid=kpi-revenue]')).toContainText('R$');
    
    // 2. GESTÃO DE USUÁRIOS
    await page.click('[data-testid=menu-users]');
    await page.click('[data-testid=invite-user]');
    
    await fillUserInvitation(page, {
      email: 'novo.dentista@clinica.com',
      role: 'dentist',
      name: 'Dr. Novo Dentista'
    });
    
    // 3. CONFIGURAÇÕES DO SISTEMA
    await page.click('[data-testid=menu-settings]');
    await configureTenantSettings(page, {
      businessHours: '08:00-18:00',
      appointmentBuffer: 15,
      autoQuotes: true
    });
    
    // 4. RELATÓRIOS GERENCIAIS
    await page.click('[data-testid=menu-reports]');
    await generateReport(page, 'financial-summary', {
      period: 'last-month',
      format: 'PDF'
    });
    
    await expect(page.locator('[data-testid=report-success]')).toBeVisible();
  });
});
```

### 🏢 **JORNADA DO CONTADOR**

```typescript
// tests/e2e/journeys/accountant.spec.ts
describe('Jornada Completa do Contador', () => {
  test('Contabilidade: Lançamentos → NFe → Relatórios → SPED', async ({ page }) => {
    const accountant = await createTestUser('accountant');
    await loginAs(page, accountant);
    
    // 1. LANÇAMENTOS CONTÁBEIS
    await page.click('[data-testid=menu-accounting]');
    await page.click('[data-testid=new-entry]');
    
    await createAccountingEntry(page, {
      description: 'Pagamento fornecedor',
      debitAccount: '2.1.1.01 - Fornecedores',
      creditAccount: '1.1.1.01 - Caixa',
      amount: 1500.00
    });
    
    // 2. EMISSÃO DE NFE
    await page.click('[data-testid=menu-nfe]');
    await page.click('[data-testid=new-nfe]');
    
    await fillNFeForm(page, {
      customer: 'Cliente Teste',
      services: [{ 
        code: 'CONS-001',
        description: 'Consulta Odontológica',  
        value: 120.00
      }]
    });
    
    // 3. ENVIO SEFAZ
    await page.click('[data-testid=send-sefaz]');
    await expect(page.locator('[data-testid=sefaz-status]')).toHaveText('AUTORIZADA');
    
    // 4. RELATÓRIOS FISCAIS
    await generateFiscalReport(page, 'balanço-patrimonial');
    await validateReportData(page, {
      totalAssets: 'R$ 288.800,00',
      totalLiabilities: 'R$ 100.900,00',
      totalEquity: 'R$ 187.900,00'
    });
  });
});
```

---

## 🎯 CENÁRIOS DE TESTE CRÍTICOS

### 🔒 **Testes de Segurança Multi-tenant**

```typescript
describe('Isolamento Multi-tenant', () => {
  test('Usuário Tenant A não acessa dados Tenant B', async ({ page }) => {
    // Setup dois tenants
    const tenantA = await createTenant('Clínica A');
    const tenantB = await createTenant('Clínica B'); 
    
    const userA = await createUser(tenantA.id, 'dentist');
    const userB = await createUser(tenantB.id, 'dentist');
    
    // Criar dados no Tenant B
    await createPatient(tenantB.id, 'Paciente Tenant B');
    
    // Login Tenant A
    await loginAs(page, userA);
    await page.goto('/patients');
    
    // Verificar isolamento
    await expect(page.locator('[data-testid=patients-list]'))
      .not.toContainText('Paciente Tenant B');
  });
});
```

### 🚀 **Testes de Performance**

```typescript
describe('Performance das Jornadas', () => {
  test('Dashboard carrega em menos de 2 segundos', async ({ page }) => {
    await loginAs(page, testUser);
    
    const startTime = Date.now();
    await page.goto('/dashboard');
    await page.waitForSelector('[data-testid=dashboard-loaded]');
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(2000);
  });
  
  test('Lista de pacientes suporta 1000+ registros', async ({ page }) => {
    await seedLargePatientDataset(1000);
    await loginAs(page, testUser);
    
    await page.goto('/patients');
    await expect(page.locator('[data-testid=patients-count]'))
      .toContainText('1000');
    
    // Teste virtual scrolling
    await page.evaluate(() => window.scrollTo(0, 10000));
    await expect(page.locator('[data-testid=patient-row]')).toHaveCount(50); // Windowed
  });
});
```

---

## 🏗️ IMPLEMENTAÇÃO DA INFRAESTRUTURA

### 📦 **Setup Inicial**

```bash
# Instalar dependências
npm install -D @playwright/test
npm install -D supertest jest
npm install -D @supabase/supabase-js

# Configurar Playwright
npx playwright install
npx playwright install-deps
```

### ⚙️ **Configuração Playwright**

```typescript
// playwright.config.ts
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 60000,
  retries: 2,
  
  use: {
    baseURL: 'http://localhost:5173',
    headless: true,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry'
  },

  projects: [
    { name: 'chrome', use: { ...devices['Desktop Chrome'] } },
    { name: 'safari', use: { ...devices['Desktop Safari'] } },
    { name: 'mobile', use: { ...devices['iPhone 13'] } }
  ],

  webServer: {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: true
  }
});
```

### 🗄️ **Helpers de Teste**

```typescript
// tests/helpers/test-utils.ts
export async function createTestUser(role: string) {
  const user = await supabase.from('profiles').insert({
    email: `test-${role}@test.com`,
    role: role,
    first_name: `Test ${role}`,
    tenant_id: TEST_TENANT_ID
  }).select().single();
  
  return user.data;
}

export async function loginAs(page: Page, user: User) {
  await page.goto('/login');
  await page.fill('[data-testid=email]', user.email);
  await page.fill('[data-testid=password]', 'test123');
  await page.click('[data-testid=login-button]');
  await page.waitForURL('/dashboard');
}

export async function seedPatientData(count = 10) {
  const patients = Array.from({ length: count }, (_, i) => ({
    first_name: `Paciente ${i + 1}`,
    last_name: 'Teste',
    email: `paciente${i + 1}@test.com`,
    tenant_id: TEST_TENANT_ID
  }));
  
  return await supabase.from('patients').insert(patients);
}
```

---

## 🚀 **CI/CD Pipeline**

### ⚡ **GitHub Actions**

```yaml
# .github/workflows/e2e-tests.yml
name: E2E Tests

on:
  pull_request:
  push:
    branches: [main]

jobs:
  e2e-tests:
    runs-on: ubuntu-latest
    
    services:
      postgres:
        image: postgres:15
        env:
          POSTGRES_PASSWORD: postgres
        options: >-
          --health-cmd pg_isready
          --health-interval 10s
          --health-timeout 5s
          --health-retries 5
    
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: 18
          
      - name: Install dependencies
        run: npm ci
        
      - name: Start Supabase
        run: npx supabase start
        
      - name: Run migrations  
        run: npx supabase db push
        
      - name: Seed test data
        run: npm run seed:test
        
      - name: Install Playwright
        run: npx playwright install --with-deps
        
      - name: Run E2E tests
        run: npm run test:e2e
        
      - name: Upload test results
        uses: actions/upload-artifact@v3
        if: always()
        with:
          name: playwright-report
          path: playwright-report/
```

---

## 📊 **MÉTRICAS E MONITORAMENTO**

### 📈 **KPIs dos Testes**

```typescript
// Métricas coletadas automaticamente:
const testMetrics = {
  coverage: {
    journeys: '95%',      // Cobertura das jornadas principais
    components: '87%',    // Cobertura de componentes  
    apis: '92%'          // Cobertura das APIs
  },
  
  performance: {
    dashboardLoad: '1.2s',  // Tempo médio carregamento
    patientSearch: '0.8s',  // Busca de pacientes
    appointmentBook: '1.5s' // Criação agendamento
  },
  
  reliability: {
    passRate: '97%',        // Taxa de sucesso
    flakeRate: '1.2%',      // Taxa de testes instáveis
    avgExecutionTime: '12m'  // Tempo médio execução suite
  }
};
```

### 🔍 **Relatórios Automatizados**

```typescript
// Relatório enviado após cada execução
const testReport = {
  timestamp: Date.now(),
  environment: 'staging',
  
  results: {
    totalTests: 156,
    passed: 151,
    failed: 3,
    skipped: 2,
    
    journeyResults: {
      dentist: 'PASSED',
      secretary: 'PASSED', 
      admin: 'FAILED',     // 2 cenários falharam
      accountant: 'PASSED'
    }
  },
  
  screenshots: ['dashboard-failure.png'],
  videos: ['admin-journey-failed.webm']
};
```

---

## 🎖️ **CRONOGRAMA DE IMPLEMENTAÇÃO**

### 📅 **Fase 1: Setup (1 semana)**
- ✅ Configurar Playwright + CI/CD
- ✅ Criar helpers e fixtures de teste
- ✅ Implementar login/logout automatizado
- ✅ Setup banco de dados de teste

### 📅 **Fase 2: Jornadas Básicas (2 semanas)**
- 🔄 Jornada Dentista (agenda → atendimento)
- 🔄 Jornada Secretária (agendamento → pagamento)  
- 🔄 Testes de isolamento multi-tenant
- 🔄 Validações de segurança básicas

### 📅 **Fase 3: Jornadas Avançadas (2 semanas)**  
- 🔄 Jornada Administrador (gestão completa)
- 🔄 Jornada Contador (contabilidade → NFe)
- 🔄 Testes de performance
- 🔄 Testes de integração com APIs externas

### 📅 **Fase 4: Monitoramento (1 semana)**
- 🔄 Dashboard de métricas de teste
- 🔄 Alertas automáticos para falhas
- 🔄 Relatórios executivos
- 🔄 Documentação completa

---

## 🏆 **RESULTADO ESPERADO**

Após implementação completa, o VittaSystem terá:

✅ **Cobertura 95%+** das jornadas críticas  
✅ **Testes executados** a cada PR automaticamente  
✅ **Detecção precoce** de regressões  
✅ **Validação contínua** de performance  
✅ **Garantia de isolamento** multi-tenant  
✅ **Documentação viva** das funcionalidades  

---

**Assinatura Técnica:**  
**HelixDev v2.0** - Arquiteto de Software Cirúrgico  
*"Testes automatizados: a garantia da excelência contínua"*
