import { z } from 'zod';
import { logger } from './logger';

/**
 * Schema de validação para environment variables
 */
const envSchema = z.object({
  // Environment basics
  NODE_ENV: z.enum(['development', 'staging', 'production']).default('development'),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Supabase configuration
  VITE_SUPABASE_URL: z.string().url('Supabase URL deve ser uma URL válida'),
  VITE_SUPABASE_ANON_KEY: z.string().min(1, 'Supabase anon key é obrigatória'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1).optional(),
  
  // App configuration
  VITE_APP_NAME: z.string().default('VittaSystem'),
  VITE_APP_VERSION: z.string().default('2.1.0'),
  VITE_API_BASE_URL: z.string().url().optional(),
  
  // ASAAS (Sprint 1)
  ASAAS_API_KEY: z.string().min(1).optional(),
  ASAAS_ENVIRONMENT: z.enum(['sandbox', 'production']).default('sandbox'),
  ASAAS_WEBHOOK_URL: z.string().url().optional(),
  
  // NFS-e Microservice (Sprint 2)
  NFSE_SERVICE_URL: z.string().url().optional(),
  NFSE_SERVICE_API_KEY: z.string().optional(),
  
  // Digital Signature (Sprint 2)
  CLICKSIGN_API_KEY: z.string().optional(),
  CLICKSIGN_ENVIRONMENT: z.enum(['sandbox', 'production']).default('sandbox'),
  CLICKSIGN_WEBHOOK_URL: z.string().url().optional(),
  
  // Monitoring
  SENTRY_DSN: z.string().url().optional(),
  SENTRY_ENVIRONMENT: z.string().optional(),
  
  // Security
  JWT_SECRET: z.string().min(32, 'JWT secret deve ter no mínimo 32 caracteres').optional(),
  ENCRYPTION_KEY: z.string().min(32, 'Encryption key deve ter no mínimo 32 caracteres').optional(),
  
  // Development
  VITE_DEV_TOOLS: z.string().transform(val => val === 'true').default('false'),
  VITE_MOCK_MODE: z.string().transform(val => val === 'true').default('false'),
  DEBUG_MODE: z.string().transform(val => val === 'true').default('false'),
  
  // Tenant Modelo
  TENANT_MODELO_ID: z.string().uuid().optional(),
  TENANT_MODELO_ADMIN_EMAIL: z.string().email().optional()
});

/**
 * Tipo inferido do schema
 */
export type EnvironmentConfig = z.infer<typeof envSchema>;

/**
 * Configuração validada e tipada
 */
let validatedConfig: EnvironmentConfig | null = null;

/**
 * Validar e carregar configuração de environment
 */
export function loadAndValidateConfig(): EnvironmentConfig {
  if (validatedConfig) {
    return validatedConfig;
  }
  
  try {
    // Parse e validação das variáveis de ambiente
    validatedConfig = envSchema.parse(process.env);
    
    logger.info('Environment configuration validated successfully', {
      nodeEnv: validatedConfig.NODE_ENV,
      logLevel: validatedConfig.LOG_LEVEL,
      appName: validatedConfig.VITE_APP_NAME,
      appVersion: validatedConfig.VITE_APP_VERSION
    });
    
    // Validações específicas por ambiente
    validateEnvironmentSpecificConfig(validatedConfig);
    
    return validatedConfig;
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      const errorMessages = error.errors.map(err => 
        `${err.path.join('.')}: ${err.message}`
      ).join('\n');
      
      logger.error('Invalid environment configuration', new Error(errorMessages));
      
      console.error('❌ Environment Configuration Errors:');
      error.errors.forEach(err => {
        console.error(`  • ${err.path.join('.')}: ${err.message}`);
      });
      
      process.exit(1);
    }
    
    logger.error('Unexpected error validating environment', error as Error);
    process.exit(1);
  }
}

/**
 * Validações específicas por ambiente
 */
function validateEnvironmentSpecificConfig(config: EnvironmentConfig) {
  // Validações para produção
  if (config.NODE_ENV === 'production') {
    const requiredProdVars = [
      'SUPABASE_SERVICE_ROLE_KEY',
      'SENTRY_DSN',
      'JWT_SECRET',
      'ENCRYPTION_KEY'
    ];
    
    const missingVars = requiredProdVars.filter(varName => {
      const value = process.env[varName];
      return !value || value.trim() === '';
    });
    
    if (missingVars.length > 0) {
      logger.error('Missing required production environment variables', new Error(
        `Required variables: ${missingVars.join(', ')}`
      ));
      
      console.error('❌ Missing required production variables:');
      missingVars.forEach(varName => {
        console.error(`  • ${varName}`);
      });
      
      process.exit(1);
    }
  }
  
  // Validações para desenvolvimento
  if (config.NODE_ENV === 'development') {
    if (!config.VITE_SUPABASE_URL.includes('localhost') && !config.VITE_SUPABASE_URL.includes('127.0.0.1')) {
      logger.warn('Development environment using external Supabase URL', {
        supabaseUrl: config.VITE_SUPABASE_URL
      });
    }
  }
  
  // Validar configuração do tenant modelo
  if (config.TENANT_MODELO_ID && !isValidUUID(config.TENANT_MODELO_ID)) {
    logger.error('Invalid tenant modelo ID format', new Error(
      `TENANT_MODELO_ID must be a valid UUID, got: ${config.TENANT_MODELO_ID}`
    ));
    process.exit(1);
  }
}

/**
 * Verificar se uma string é um UUID válido
 */
function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Obter configuração validada
 */
export function getConfig(): EnvironmentConfig {
  if (!validatedConfig) {
    validatedConfig = loadAndValidateConfig();
  }
  return validatedConfig;
}

/**
 * Verificar se estamos em modo de desenvolvimento
 */
export function isDevelopment(): boolean {
  return getConfig().NODE_ENV === 'development';
}

/**
 * Verificar se estamos em produção
 */
export function isProduction(): boolean {
  return getConfig().NODE_ENV === 'production';
}

/**
 * Verificar se mock mode está ativo
 */
export function isMockMode(): boolean {
  return getConfig().VITE_MOCK_MODE;
}

/**
 * Obter configuração específica do ASAAS
 */
export function getAsaasConfig() {
  const config = getConfig();
  return {
    apiKey: config.ASAAS_API_KEY,
    environment: config.ASAAS_ENVIRONMENT,
    webhookUrl: config.ASAAS_WEBHOOK_URL,
    baseUrl: config.ASAAS_ENVIRONMENT === 'production' 
      ? 'https://api.asaas.com/v3'
      : 'https://sandbox.asaas.com/api/v3'
  };
}

/**
 * Obter configuração do Supabase
 */
export function getSupabaseConfig() {
  const config = getConfig();
  return {
    url: config.VITE_SUPABASE_URL,
    anonKey: config.VITE_SUPABASE_ANON_KEY,
    serviceRoleKey: config.SUPABASE_SERVICE_ROLE_KEY
  };
}

/**
 * Obter configuração do tenant modelo
 */
export function getTenantModeloConfig() {
  const config = getConfig();
  return {
    tenantId: config.TENANT_MODELO_ID || '00000000-0000-0000-0000-000000000001',
    adminEmail: config.TENANT_MODELO_ADMIN_EMAIL || 'admin@demo.local'
  };
}

/**
 * Verificar se todas as dependências estão configuradas
 */
export function checkDependencies(): { ready: boolean; missing: string[] } {
  const config = getConfig();
  const missing: string[] = [];
  
  // Verificar Supabase
  if (!config.VITE_SUPABASE_URL || !config.VITE_SUPABASE_ANON_KEY) {
    missing.push('Supabase configuration');
  }
  
  // Verificar configurações de produção se necessário
  if (config.NODE_ENV === 'production') {
    if (!config.SENTRY_DSN) missing.push('Sentry DSN');
    if (!config.JWT_SECRET) missing.push('JWT Secret');
    if (!config.ENCRYPTION_KEY) missing.push('Encryption Key');
  }
  
  return {
    ready: missing.length === 0,
    missing
  };
}

// Inicializar configuração no import
if (typeof window === 'undefined') {
  // Só carregar no servidor/Node.js, não no cliente
  try {
    loadAndValidateConfig();
  } catch (error) {
    // Error já foi logado na função
  }
}
