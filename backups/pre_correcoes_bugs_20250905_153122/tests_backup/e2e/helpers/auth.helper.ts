import { Page, expect } from '@playwright/test';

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
    
    try {
      await page.goto('/login', { waitUntil: 'networkidle' });
      
      // Aguardar elementos de login aparecerem
      await page.waitForSelector('input[type="email"]', { timeout: 10000 });
      
      await page.fill('input[type="email"]', user.email);
      await page.fill('input[type="password"]', user.password);
      
      // Procurar botão de login por diferentes seletores
      const loginButton = await page.locator('button:has-text("Entrar"), button:has-text("Login"), button[type="submit"]').first();
      await loginButton.click();
      
      // Aguardar redirecionamento
      await page.waitForURL('**/dashboard**', { timeout: 15000 });
      
      console.log(`✅ Login realizado com sucesso`);
    } catch (error) {
      console.error(`❌ Erro no login: ${error}`);
      await page.screenshot({ path: `test-results/login-error-${Date.now()}.png` });
      throw error;
    }
  }

  static createMockUser(role: 'dentist' | 'secretary' | 'admin' | 'accountant'): TestUser {
    const timestamp = Date.now();
    return {
      id: `test-${role}-${timestamp}`,
      email: `test-${role}-${timestamp}@vittasystem.local`,
      password: 'Test123456!',
      role,
      first_name: `Test ${role}`,
      tenant_id: process.env.TEST_TENANT_ID || '00000000-0000-0000-0000-000000000001'
    };
  }

  static async logout(page: Page) {
    try {
      // Procurar menu do usuário por diferentes seletores
      await page.click('button:has-text("Sair"), [data-testid="logout"], .user-menu');
      await page.waitForURL('**/login**');
    } catch (error) {
      console.log('⚠️ Logout automático pode não ter funcionado');
    }
  }
}
