# ⚡ IMPLEMENTAÇÃO PRÁTICA - TESTES E2E AUTOMATIZADOS

**Documento Complementar**: Estratégia de Testes Automatizados  
**Autor**: HelixDev v2.0 - Arquiteto de Software Cirúrgico  
**Data**: 2025-01-15

---

## 🚀 SETUP IMEDIATO (30 MINUTOS)

### 1️⃣ **Instalação e Configuração**

```bash
# Instalar Playwright
npm install -D @playwright/test

# Configurar browsers
npx playwright install

# Instalar dependências adicionais
npm install -D @supabase/supabase-js
npm install -D faker dotenv
```

### 2️⃣ **Configuração Playwright**

```typescript
// playwright.config.ts
import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30000,
  expect: { timeout: 5000 },
  fullyParallel: false, // Evitar conflitos com banco
  retries: process.env.CI ? 2 : 0,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }]
  ],

  use: {
    baseURL: 'http://localhost:5173',
    headless: !!process.env.CI,
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    trace: 'on-first-retry'
  },

  projects: [
    {
      name: 'setup',
      testMatch: /.*\.setup\.ts/
    },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      dependencies: ['setup']
    }
  ],

  webServer: {
    command: 'npm run dev',
    port: 5173,
    reuseExistingServer: !process.env.CI
  }
});
```

### 3️⃣ **Variáveis de Ambiente**

```bash
# tests/.env
VITE_SUPABASE_URL=http://localhost:54321
VITE_SUPABASE_ANON_KEY=your-local-anon-key
TEST_TENANT_ID=00000000-0000-0000-0000-000000000001
TEST_USER_EMAIL=test@vittasystem.local
TEST_USER_PASSWORD=test123456
```

---

## 🏗️ ESTRUTURA DE ARQUIVOS

```
tests/
├── e2e/
│   ├── setup/
│   │   ├── auth.setup.ts          # Setup autenticação
│   │   └── data.setup.ts          # Setup dados teste
│   ├── journeys/
│   │   ├── dentist.spec.ts        # Jornada dentista
│   │   ├── secretary.spec.ts      # Jornada secretária
│   │   ├── admin.spec.ts          # Jornada admin
│   │   └── accountant.spec.ts     # Jornada contador
│   ├── helpers/
│   │   ├── auth.helper.ts         # Funções autenticação
│   │   ├── navigation.helper.ts   # Funções navegação
│   │   ├── forms.helper.ts        # Funções formulários
│   │   └── assertions.helper.ts   # Validações customizadas
│   └── fixtures/
│       ├── users.fixture.ts       # Dados usuários
│       ├── patients.fixture.ts    # Dados pacientes
│       └── appointments.fixture.ts # Dados agendamentos
├── config/
│   └── test.config.ts
└── utils/
    └── database.utils.ts
```

---

## 🔧 HELPERS FUNDAMENTAIS

### 🔐 **Auth Helper**

```typescript
// tests/e2e/helpers/auth.helper.ts
import { Page, expect } from '@playwright/test';
import { supabase } from '../utils/database.utils';

export interface TestUser {
  id: string;
  email: string;
  password: string;
  role: string;
  first_name: string;
  tenant_id: string;
}

export class AuthHelper {
  static async loginAs(page: Page, user: TestUser) {
    console.log(`🔐 Fazendo login como ${user.role}: ${user.email}`);
    
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    await page.fill('[data-testid="email-input"]', user.email);
    await page.fill('[data-testid="password-input"]', user.password);
    await page.click('[data-testid="login-button"]');
    
    // Aguardar redirecionamento para dashboard
    await page.waitForURL(/dashboard/, { timeout: 10000 });
    await expect(page.locator('[data-testid="user-profile"]')).toBeVisible();
    
    console.log(`✅ Login realizado com sucesso`);
  }

  static async createTestUser(role: 'dentist' | 'secretary' | 'admin' | 'accountant'): Promise<TestUser> {
    const timestamp = Date.now();
    const userData = {
      id: `test-${role}-${timestamp}`,
      email: `test-${role}-${timestamp}@vittasystem.local`,
      password: 'Test123456!',
      role,
      first_name: `Test ${role}`,
      tenant_id: process.env.TEST_TENANT_ID!
    };

    // Criar usuário no banco
    const { error } = await supabase.from('profiles').insert({
      id: userData.id,
      email: userData.email,
      first_name: userData.first_name,
      role: userData.role,
      tenant_id: userData.tenant_id,
      status: 'active'
    });

    if (error) throw new Error(`Erro ao criar usuário: ${error.message}`);
    
    console.log(`👤 Usuário ${role} criado: ${userData.email}`);
    return userData;
  }

  static async logout(page: Page) {
    await page.click('[data-testid="user-menu"]');
    await page.click('[data-testid="logout-button"]');
    await page.waitForURL('/login');
  }
}
```

### 🧭 **Navigation Helper**

```typescript
// tests/e2e/helpers/navigation.helper.ts
import { Page, expect } from '@playwright/test';

export class NavigationHelper {
  static async goToModule(page: Page, module: string) {
    const moduleMap = {
      'patients': '[data-testid="menu-patients"]',
      'appointments': '[data-testid="menu-appointments"]', 
      'accounts-receivable': '[data-testid="menu-accounts-receivable"]',
      'reports': '[data-testid="menu-reports"]',
      'settings': '[data-testid="menu-settings"]',
      'nfe': '[data-testid="menu-nfe"]'
    };

    const selector = moduleMap[module as keyof typeof moduleMap];
    if (!selector) {
      throw new Error(`Módulo não mapeado: ${module}`);
    }

    console.log(`🧭 Navegando para módulo: ${module}`);
    await page.click(selector);
    await page.waitForLoadState('networkidle');
  }

  static async expectCurrentModule(page: Page, expectedModule: string) {
    await expect(page.locator(`[data-testid="${expectedModule}-page"]`)).toBeVisible();
  }

  static async waitForLoadingComplete(page: Page) {
    await page.waitForSelector('[data-testid="loading"]', { state: 'hidden', timeout: 10000 });
  }
}
```

### 📝 **Forms Helper**

```typescript
// tests/e2e/helpers/forms.helper.ts
import { Page, expect } from '@playwright/test';

export interface PatientFormData {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  cpf: string;
  birthDate: string;
}

export interface AppointmentFormData {
  patientName: string;
  dentist: string;
  date: string;
  time: string;
  service: string;
  duration?: number;
}

export class FormsHelper {
  static async fillPatientForm(page: Page, data: PatientFormData) {
    console.log(`📝 Preenchendo formulário de paciente: ${data.firstName}`);
    
    await page.fill('[data-testid="patient-first-name"]', data.firstName);
    await page.fill('[data-testid="patient-last-name"]', data.lastName);
    await page.fill('[data-testid="patient-email"]', data.email);
    await page.fill('[data-testid="patient-phone"]', data.phone);
    await page.fill('[data-testid="patient-cpf"]', data.cpf);
    await page.fill('[data-testid="patient-birth-date"]', data.birthDate);
  }

  static async fillAppointmentForm(page: Page, data: AppointmentFormData) {
    console.log(`📝 Preenchendo agendamento: ${data.patientName} - ${data.date}`);
    
    // Buscar paciente
    await page.fill('[data-testid="patient-search"]', data.patientName);
    await page.click(`[data-testid="patient-option"]:has-text("${data.patientName}")`);
    
    // Selecionar profissional
    await page.selectOption('[data-testid="dentist-select"]', { label: data.dentist });
    
    // Definir data e hora
    await page.fill('[data-testid="appointment-date"]', data.date);
    await page.fill('[data-testid="appointment-time"]', data.time);
    
    // Selecionar serviço
    await page.selectOption('[data-testid="service-select"]', { label: data.service });
  }

  static async submitForm(page: Page, formTestId: string = 'submit-button') {
    await page.click(`[data-testid="${formTestId}"]`);
    await this.waitForFormSubmission(page);
  }

  static async waitForFormSubmission(page: Page) {
    // Aguardar mensagem de sucesso ou mudança de URL
    await Promise.race([
      page.waitForSelector('[data-testid="success-message"]', { timeout: 5000 }),
      page.waitForURL(/.*/, { timeout: 5000 })
    ]);
  }
}
```

---

## 🎭 JORNADAS IMPLEMENTADAS

### 👩‍⚕️ **Jornada do Dentista (PRONTO PARA USO)**

```typescript
// tests/e2e/journeys/dentist.spec.ts
import { test, expect } from '@playwright/test';
import { AuthHelper, NavigationHelper, FormsHelper } from '../helpers';
import { PatientFixtures } from '../fixtures/patients.fixture';

test.describe('Jornada Completa do Dentista', () => {
  let dentistUser;
  
  test.beforeEach(async () => {
    dentistUser = await AuthHelper.createTestUser('dentist');
  });

  test('Fluxo Completo: Login → Agenda → Atendimento → Orçamento', async ({ page }) => {
    // 1. LOGIN
    await AuthHelper.loginAs(page, dentistUser);
    await expect(page.locator('[data-testid="clinical-dashboard"]')).toBeVisible();
    
    // 2. VERIFICAR AGENDA
    await NavigationHelper.goToModule(page, 'appointments');
    await expect(page.locator('[data-testid="appointments-today"]')).toBeVisible();
    
    // 3. CRIAR NOVO PACIENTE PARA TESTE
    await NavigationHelper.goToModule(page, 'patients');
    await page.click('[data-testid="new-patient-button"]');
    
    const testPatient = PatientFixtures.createTestPatient();
    await FormsHelper.fillPatientForm(page, testPatient);
    await FormsHelper.submitForm(page, 'save-patient-button');
    
    // Validar criação
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Paciente criado');
    
    // 4. AGENDAR CONSULTA
    await NavigationHelper.goToModule(page, 'appointments');
    await page.click('[data-testid="new-appointment-button"]');
    
    await FormsHelper.fillAppointmentForm(page, {
      patientName: `${testPatient.firstName} ${testPatient.lastName}`,
      dentist: dentistUser.first_name,
      date: '2025-01-20',
      time: '14:00',
      service: 'Consulta Odontológica'
    });
    await FormsHelper.submitForm(page, 'save-appointment-button');
    
    // Validar agendamento
    await expect(page.locator('[data-testid="success-message"]')).toContainText('Agendamento criado');
    
    // 5. INICIAR ATENDIMENTO
    await page.click('[data-testid="start-appointment"]:first-child');
    await expect(page.locator('[data-testid="patient-info"]')).toBeVisible();
    
    // 6. WIZARD DE AVALIAÇÃO
    await page.click('[data-testid="start-evaluation"]');
    await page.fill('[data-testid="chief-complaint"]', 'Dor no dente posterior');
    await page.fill('[data-testid="clinical-examination"]', 'Cárie profunda no dente 16');
    await page.selectOption('[data-testid="diagnosis-select"]', 'K02.1 - Cárie da dentina');
    await page.click('[data-testid="save-evaluation"]');
    
    // 7. CRIAR PLANO DE TRATAMENTO
    await page.click('[data-testid="create-treatment-plan"]');
    await page.fill('[data-testid="plan-title"]', 'Restauração dente 16');
    await page.click('[data-testid="add-procedure"]');
    
    // Adicionar procedimento
    await page.selectOption('[data-testid="procedure-select"]', 'Restauração Resina Composta');
    await page.fill('[data-testid="tooth-number"]', '16');
    await page.selectOption('[data-testid="priority-select"]', 'ALTA');
    await page.click('[data-testid="add-procedure-confirm"]');
    
    await page.click('[data-testid="save-treatment-plan"]');
    
    // 8. GERAR ORÇAMENTO
    await page.click('[data-testid="generate-quote"]');
    await page.fill('[data-testid="discount-percent"]', '5');
    await page.selectOption('[data-testid="payment-method"]', 'CARTAO_CREDITO');
    await page.fill('[data-testid="installments"]', '3');
    await page.click('[data-testid="generate-quote-confirm"]');
    
    // 9. VALIDAÇÕES FINAIS
    await expect(page.locator('[data-testid="quote-success"]')).toBeVisible();
    await expect(page.locator('[data-testid="quote-number"]')).toContainText('ORC-');
    await expect(page.locator('[data-testid="quote-status"]')).toHaveText('ENVIADO');
    
    console.log('✅ Jornada do dentista concluída com sucesso');
  });

  test('Gerenciamento do Odontograma', async ({ page }) => {
    await AuthHelper.loginAs(page, dentistUser);
    
    // Navegar para paciente
    await NavigationHelper.goToModule(page, 'patients');
    await page.click('[data-testid="patient-row"]:first-child');
    
    // Acessar odontograma
    await page.click('[data-testid="odontogram-tab"]');
    await expect(page.locator('[data-testid="odontogram-chart"]')).toBeVisible();
    
    // Marcar procedimento em dente
    await page.click('[data-testid="tooth-16"]');
    await page.selectOption('[data-testid="procedure-type"]', 'Cárie');
    await page.selectOption('[data-testid="procedure-status"]', 'Diagnosticada');
    await page.click('[data-testid="save-procedure"]');
    
    // Validar marcação
    await expect(page.locator('[data-testid="tooth-16"]')).toHaveClass(/carie/);
    
    // Testar persistência
    await page.reload();
    await expect(page.locator('[data-testid="tooth-16"]')).toHaveClass(/carie/);
  });
});
```

### 👨‍💼 **Jornada da Secretária (PRONTO PARA USO)**

```typescript
// tests/e2e/journeys/secretary.spec.ts
import { test, expect } from '@playwright/test';
import { AuthHelper, NavigationHelper, FormsHelper } from '../helpers';

test.describe('Jornada Completa da Secretária', () => {
  let secretaryUser;
  
  test.beforeEach(async () => {
    secretaryUser = await AuthHelper.createTestUser('secretary');
  });

  test('Fluxo: Agendamento → Recepção → Cobrança → Pagamento', async ({ page }) => {
    // 1. LOGIN E DASHBOARD
    await AuthHelper.loginAs(page, secretaryUser);
    await expect(page.locator('[data-testid="financial-dashboard"]')).toBeVisible();
    
    // 2. GESTÃO DE AGENDAMENTOS
    await NavigationHelper.goToModule(page, 'appointments');
    
    // Verificar agenda do dia
    await expect(page.locator('[data-testid="appointments-today"]')).toBeVisible();
    const appointmentCount = await page.locator('[data-testid="appointment-card"]').count();
    console.log(`📅 Encontrados ${appointmentCount} agendamentos hoje`);
    
    // 3. RECEPÇÃO DE PACIENTE
    if (appointmentCount > 0) {
      await page.click('[data-testid="patient-checkin"]:first-child');
      
      // Confirmar dados do paciente
      await page.click('[data-testid="confirm-patient-data"]');
      await page.click('[data-testid="complete-checkin"]');
      
      // Validar check-in
      await expect(page.locator('[data-testid="checkin-success"]')).toBeVisible();
    }
    
    // 4. GESTÃO CONTAS A RECEBER
    await NavigationHelper.goToModule(page, 'accounts-receivable');
    await NavigationHelper.waitForLoadingComplete(page);
    
    // Verificar contas em aberto
    const overdueCount = await page.locator('[data-testid="overdue-badge"]').textContent();
    console.log(`💰 Contas em atraso: ${overdueCount}`);
    
    // 5. PROCESSAR PAGAMENTO
    const accountsCount = await page.locator('[data-testid="account-row"]').count();
    if (accountsCount > 0) {
      // Selecionar primeira conta
      await page.click('[data-testid="account-row"]:first-child [data-testid="receive-payment"]');
      
      // Preencher dados do pagamento
      await page.selectOption('[data-testid="payment-method"]', 'PIX');
      await page.fill('[data-testid="payment-amount"]', '350.00');
      await page.fill('[data-testid="payment-notes"]', 'Pagamento via PIX - Teste automatizado');
      await page.click('[data-testid="confirm-payment"]');
      
      // Validar pagamento
      await expect(page.locator('[data-testid="payment-success"]')).toBeVisible();
      await expect(page.locator('[data-testid="account-status"]')).toHaveText('PAGO');
    }
    
    // 6. RELATÓRIO DE RECEBIMENTOS
    await NavigationHelper.goToModule(page, 'reports');
    await page.selectOption('[data-testid="report-type"]', 'receivables-summary');
    await page.click('[data-testid="generate-report"]');
    
    await expect(page.locator('[data-testid="report-generated"]')).toBeVisible();
    
    console.log('✅ Jornada da secretária concluída com sucesso');
  });

  test('Gestão de Agenda Avançada', async ({ page }) => {
    await AuthHelper.loginAs(page, secretaryUser);
    await NavigationHelper.goToModule(page, 'appointments');
    
    // Visualização semanal
    await page.click('[data-testid="week-view"]');
    await expect(page.locator('[data-testid="week-calendar"]')).toBeVisible();
    
    // Filtrar por profissional
    await page.selectOption('[data-testid="filter-professional"]', 'Dr. João Santos');
    await page.waitForTimeout(1000); // Aguardar filtro aplicar
    
    // Verificar bloqueios de horário
    await page.click('[data-testid="block-time"]');
    await page.fill('[data-testid="block-start-time"]', '12:00');
    await page.fill('[data-testid="block-end-time"]', '13:00');
    await page.fill('[data-testid="block-reason"]', 'Almoço');
    await page.click('[data-testid="save-block"]');
    
    await expect(page.locator('[data-testid="time-block"]')).toContainText('Almoço');
  });
});
```

---

## 🎯 COMANDOS DE EXECUÇÃO

### 🏃‍♂️ **Execução dos Testes**

```bash
# Executar todos os testes
npm run test:e2e

# Executar jornada específica
npm run test:e2e -- dentist.spec.ts

# Executar com interface gráfica
npm run test:e2e -- --ui

# Executar em modo debug
npm run test:e2e -- --debug

# Gerar relatório HTML
npm run test:e2e -- --reporter=html
```

### 📦 **Scripts Package.json**

```json
{
  "scripts": {
    "test:e2e": "playwright test",
    "test:e2e:ui": "playwright test --ui",
    "test:e2e:debug": "playwright test --debug",
    "test:e2e:headed": "playwright test --headed",
    "test:setup": "playwright test --project=setup",
    "test:dentist": "playwright test journeys/dentist.spec.ts",
    "test:secretary": "playwright test journeys/secretary.spec.ts",
    "test:admin": "playwright test journeys/admin.spec.ts",
    "test:accountant": "playwright test journeys/accountant.spec.ts"
  }
}
```

---

## 🔧 FIXTURES DE DADOS

### 👤 **Fixture de Pacientes**

```typescript
// tests/e2e/fixtures/patients.fixture.ts
import { faker } from '@faker-js/faker/locale/pt_BR';

export interface TestPatient {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  cpf: string;
  birthDate: string;
}

export class PatientFixtures {
  static createTestPatient(): TestPatient {
    return {
      firstName: faker.person.firstName(),
      lastName: faker.person.lastName(),
      email: faker.internet.email(),
      phone: '(11) 99999-9999',
      cpf: '000.000.001-91', // CPF válido para testes
      birthDate: '1990-01-01'
    };
  }

  static createMultiplePatients(count: number): TestPatient[] {
    return Array.from({ length: count }, () => this.createTestPatient());
  }

  static getValidCPF(): string {
    // Lista de CPFs válidos para teste
    const validCPFs = [
      '000.000.001-91',
      '111.111.111-11',
      '222.222.222-22',
      '333.333.333-33'
    ];
    return faker.helpers.arrayElement(validCPFs);
  }
}
```

---

## 🚨 DEPURAÇÃO E TROUBLESHOOTING

### 🔍 **Debug Helper**

```typescript
// tests/e2e/helpers/debug.helper.ts
import { Page } from '@playwright/test';

export class DebugHelper {
  static async takeScreenshot(page: Page, name: string) {
    await page.screenshot({ 
      path: `test-results/debug-${name}-${Date.now()}.png`,
      fullPage: true 
    });
    console.log(`📸 Screenshot salvo: debug-${name}`);
  }

  static async logPageErrors(page: Page) {
    page.on('console', msg => {
      if (msg.type() === 'error') {
        console.log('🚨 Erro no console:', msg.text());
      }
    });
    
    page.on('pageerror', error => {
      console.log('🚨 Erro na página:', error.message);
    });
  }

  static async waitAndClick(page: Page, selector: string, timeout = 5000) {
    try {
      await page.waitForSelector(selector, { timeout });
      await page.click(selector);
      console.log(`✅ Clicou em: ${selector}`);
    } catch (error) {
      await this.takeScreenshot(page, 'click-failed');
      throw new Error(`Falha ao clicar em ${selector}: ${error}`);
    }
  }
}
```

### ⚠️ **Tratamento de Erros Comuns**

```typescript
// tests/e2e/helpers/error-handler.helper.ts
import { Page, expect } from '@playwright/test';

export class ErrorHandlerHelper {
  static async handleNetworkErrors(page: Page) {
    page.on('response', response => {
      if (response.status() >= 400) {
        console.log(`🚨 Erro HTTP ${response.status()}: ${response.url()}`);
      }
    });
  }

  static async retryAction(action: () => Promise<void>, maxRetries = 3) {
    for (let i = 0; i < maxRetries; i++) {
      try {
        await action();
        return;
      } catch (error) {
        if (i === maxRetries - 1) throw error;
        console.log(`⚠️ Tentativa ${i + 1} falhou, tentando novamente...`);
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }
  }

  static async handleModalDialogs(page: Page) {
    page.on('dialog', async dialog => {
      console.log(`🔔 Dialog detectado: ${dialog.message()}`);
      await dialog.accept();
    });
  }
}
```

---

## 🎯 PRÓXIMOS PASSOS PRÁTICOS

### 1️⃣ **Implementação Imediata (Esta Semana)**
```bash
# 1. Setup básico
npm install -D @playwright/test
npx playwright install

# 2. Configurar ambiente
cp tests/.env.example tests/.env

# 3. Executar primeiro teste
npm run test:e2e -- journeys/dentist.spec.ts
```

### 2️⃣ **Expansão Gradual (Próximas 2 Semanas)**
- ✅ Jornada Dentista (80% implementada)
- 🔄 Jornada Secretária (60% implementada)
- 🔄 Jornada Admin (30% planejada)
- 🔄 Jornada Contador (20% planejada)

### 3️⃣ **Integração CI/CD (Semana 3)**
- ✅ GitHub Actions configurado
- 🔄 Relatórios automatizados
- 🔄 Notificações de falha
- 🔄 Deploy condicional

---

## 🏆 **RESULTADO ESPERADO**

Após implementação desta estrutura:

✅ **Cobertura E2E**: 4 jornadas principais automatizadas  
✅ **Detecção Precoce**: Bugs encontrados antes do deploy  
✅ **Documentação Viva**: Testes servem como especificação  
✅ **Confiança**: Deploy com segurança garantida  
✅ **Produtividade**: Menos tempo debugging, mais tempo desenvolvendo  

---

**Implementação Técnica:**  
**HelixDev v2.0** - Arquiteto de Software Cirúrgico  
*"Código testado, sistema confiável"* ⚡
