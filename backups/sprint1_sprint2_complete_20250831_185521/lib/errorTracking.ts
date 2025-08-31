import * as Sentry from "@sentry/react";
import { logger } from './logger';

interface ErrorContext {
  userId?: string;
  tenantId?: string;
  component?: string;
  operation?: string;
  metadata?: Record<string, any>;
}

interface BusinessError {
  code: string;
  message: string;
  context?: ErrorContext;
}

/**
 * Inicializar error tracking
 * Deve ser chamado no startup da aplicação
 */
export function initializeErrorTracking() {
  // Inicializar Sentry React para browser
  if (import.meta.env.VITE_SENTRY_DSN) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN,
      environment: import.meta.env.MODE,
      release: import.meta.env.VITE_APP_VERSION || '2.1.0',
      
      // Performance monitoring
      tracesSampleRate: import.meta.env.PROD ? 0.1 : 1.0,
      
      // Session tracking (React specific)
      autoSessionTracking: true,
      
      // Filtros para evitar spam
      beforeSend(event, hint) {
        // Filtrar erros conhecidos que não são críticos
        const knownNonCriticalErrors = [
          'Network request failed',
          'User cancelled',
          'AbortError'
        ];
        
        if (knownNonCriticalErrors.some(msg => event.message?.includes(msg))) {
          return null;
        }
        
        return event;
      },
      
      // Tags padrão
      tags: {
        app: 'vittasystem',
        version: import.meta.env.VITE_APP_VERSION || '2.1.0'
      },
      
      // React specific integrations
      integrations: [
        // BrowserTracing e Replay serão configurados conforme docs oficiais
      ]
    });
    
    logger.info('Sentry React tracking initialized', {
      environment: import.meta.env.MODE,
      release: import.meta.env.VITE_APP_VERSION
    });
  } else {
    logger.info('Error tracking not initialized', {
      reason: !import.meta.env.VITE_SENTRY_DSN ? 'no Sentry DSN configured' : 'unknown'
    });
  }
}

/**
 * Capturar erro genérico
 */
export function captureError(error: Error, context?: ErrorContext) {
  logger.error('Error captured', error, context);
  
  if (import.meta.env.PROD) {
    Sentry.withScope((scope) => {
      if (context?.userId) {
        scope.setUser({ id: context.userId });
      }
      
      if (context?.tenantId) {
        scope.setTag('tenantId', context.tenantId);
      }
      
      if (context?.component) {
        scope.setTag('component', context.component);
      }
      
      if (context?.operation) {
        scope.setTag('operation', context.operation);
      }
      
      if (context?.metadata) {
        scope.setContext('metadata', context.metadata);
      }
      
      Sentry.captureException(error);
    });
  }
}

/**
 * Capturar erro de negócio (não técnico)
 */
export function captureBusinessError(businessError: BusinessError) {
  logger.warn(`Business Error: ${businessError.code}`, {
    code: businessError.code,
    message: businessError.message,
    ...businessError.context
  });
  
  if (import.meta.env.PROD) {
    Sentry.withScope((scope) => {
      scope.setLevel('warning');
      scope.setTag('errorType', 'business');
      scope.setTag('errorCode', businessError.code);
      
      if (businessError.context?.tenantId) {
        scope.setTag('tenantId', businessError.context.tenantId);
      }
      
      Sentry.captureMessage(`Business Error: ${businessError.code} - ${businessError.message}`);
    });
  }
}

/**
 * Capturar erro de performance
 */
export function capturePerformanceIssue(operation: string, duration: number, context?: ErrorContext) {
  logger.warn(`Performance Issue: ${operation}`, {
    operation,
    duration: `${duration}ms`,
    threshold: '1000ms',
    ...context
  });
  
  if (import.meta.env.PROD && duration > 5000) {
    Sentry.withScope((scope) => {
      scope.setLevel('warning');
      scope.setTag('errorType', 'performance');
      scope.setTag('operation', operation);
      scope.setExtra('duration', duration);
      
      if (context?.tenantId) {
        scope.setTag('tenantId', context.tenantId);
      }
      
      Sentry.captureMessage(`Performance Issue: ${operation} took ${duration}ms`);
    });
  }
}

/**
 * Hook para error tracking em componentes React
 */
export function useErrorTracking(component: string) {
  return {
    captureError: (error: Error, context?: Omit<ErrorContext, 'component'>) =>
      captureError(error, { ...context, component }),
      
    captureBusinessError: (businessError: Omit<BusinessError, 'context'>, context?: Omit<ErrorContext, 'component'>) =>
      captureBusinessError({ ...businessError, context: { ...context, component } }),
      
    capturePerformanceIssue: (operation: string, duration: number, context?: Omit<ErrorContext, 'component'>) =>
      capturePerformanceIssue(operation, duration, { ...context, component })
  };
}

/**
 * Wrapper para async operations com error tracking automático
 */
export async function withErrorTracking<T>(
  operation: string,
  fn: () => Promise<T>,
  context?: ErrorContext
): Promise<T> {
  const start = performance.now();
  
  try {
    const result = await fn();
    const duration = performance.now() - start;
    
    // Log performance se demorar muito
    if (duration > 1000) {
      capturePerformanceIssue(operation, duration, context);
    }
    
    return result;
  } catch (error) {
    const duration = performance.now() - start;
    
    captureError(error as Error, {
      ...context,
      operation,
      metadata: {
        duration: `${duration}ms`
      }
    });
    
    throw error;
  }
}

/**
 * Definições de erros de negócio comuns
 */
export const BusinessErrors = {
  // Autenticação
  INVALID_CREDENTIALS: 'INVALID_CREDENTIALS',
  TOKEN_EXPIRED: 'TOKEN_EXPIRED',
  INSUFFICIENT_PERMISSIONS: 'INSUFFICIENT_PERMISSIONS',
  
  // Tenant
  TENANT_NOT_FOUND: 'TENANT_NOT_FOUND',
  TENANT_INACTIVE: 'TENANT_INACTIVE',
  TENANT_LIMIT_EXCEEDED: 'TENANT_LIMIT_EXCEEDED',
  
  // Pagamentos
  PAYMENT_GATEWAY_ERROR: 'PAYMENT_GATEWAY_ERROR',
  PAYMENT_ALREADY_PROCESSED: 'PAYMENT_ALREADY_PROCESSED',
  INSUFFICIENT_FUNDS: 'INSUFFICIENT_FUNDS',
  
  // NFS-e
  NFSE_EMISSION_FAILED: 'NFSE_EMISSION_FAILED',
  CERTIFICATE_EXPIRED: 'CERTIFICATE_EXPIRED',
  MUNICIPALITY_NOT_SUPPORTED: 'MUNICIPALITY_NOT_SUPPORTED',
  
  // Contratos
  CONTRACT_ALREADY_SIGNED: 'CONTRACT_ALREADY_SIGNED',
  SIGNATURE_EXPIRED: 'SIGNATURE_EXPIRED',
  INVALID_SIGNER: 'INVALID_SIGNER',
  
  // Conciliação
  BANK_FILE_INVALID: 'BANK_FILE_INVALID',
  RECONCILIATION_MISMATCH: 'RECONCILIATION_MISMATCH',
  OFX_PARSE_ERROR: 'OFX_PARSE_ERROR'
} as const;

export type BusinessErrorCode = typeof BusinessErrors[keyof typeof BusinessErrors];
