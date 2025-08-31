// Browser-compatible logger (substitui Winston que é Node.js-only)

interface LogContext {
  userId?: string;
  tenantId?: string;
  requestId?: string;
  component?: string;
  operation?: string;
  metadata?: Record<string, any>;
}

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

class BrowserLogger {
  private level: LogLevel;
  private service: string;
  private version: string;
  
  constructor() {
    this.level = (import.meta.env.VITE_LOG_LEVEL as LogLevel) || 'info';
    this.service = 'vittasystem';
    this.version = import.meta.env.VITE_APP_VERSION || '2.1.0';
  }
  
  /**
   * Verificar se deve logar baseado no nível
   */
  private shouldLog(messageLevel: LogLevel): boolean {
    const levels: Record<LogLevel, number> = {
      debug: 0,
      info: 1,
      warn: 2,
      error: 3
    };
    
    return levels[messageLevel] >= levels[this.level];
  }
  
  /**
   * Formatar contexto para logging
   */
  private formatContext(context?: LogContext): Record<string, any> {
    const baseContext = {
      service: this.service,
      version: this.version,
      timestamp: new Date().toISOString()
    };
    
    if (!context) return baseContext;
    
    return {
      ...baseContext,
      userId: context.userId,
      tenantId: context.tenantId,
      requestId: context.requestId,
      component: context.component,
      operation: context.operation,
      ...context.metadata
    };
  }
  
  /**
   * Log informativo para operações normais
   */
  info(message: string, context?: LogContext) {
    if (!this.shouldLog('info')) return;
    
    const logData = this.formatContext(context);
    
    if (import.meta.env.DEV) {
      console.log(`📋 [INFO] ${message}`, logData);
    } else {
      console.info(message, logData);
    }
  }
  
  /**
   * Log de erro com stack trace
   */
  error(message: string, error?: Error, context?: LogContext) {
    if (!this.shouldLog('error')) return;
    
    const logData = {
      ...this.formatContext(context),
      error: error?.message,
      stack: error?.stack
    };
    
    if (import.meta.env.DEV) {
      console.error(`🚨 [ERROR] ${message}`, logData);
      if (error?.stack) {
        console.error('Stack trace:', error.stack);
      }
    } else {
      console.error(message, logData);
    }
    
    // Em produção, enviar para Sentry se disponível
    if (import.meta.env.PROD && error) {
      try {
        const Sentry = (window as any).Sentry;
        if (Sentry) {
          Sentry.captureException(error, {
            tags: { component: context?.component },
            extra: context
          });
        }
      } catch (sentryError) {
        console.warn('Failed to send error to Sentry:', sentryError);
      }
    }
  }
  
  /**
   * Log de warning para situações que precisam atenção
   */
  warn(message: string, context?: LogContext) {
    if (!this.shouldLog('warn')) return;
    
    const logData = this.formatContext(context);
    
    if (import.meta.env.DEV) {
      console.warn(`⚠️ [WARN] ${message}`, logData);
    } else {
      console.warn(message, logData);
    }
  }
  
  /**
   * Log de debug para desenvolvimento
   */
  debug(message: string, context?: LogContext) {
    if (!this.shouldLog('debug')) return;
    
    const logData = this.formatContext(context);
    
    if (import.meta.env.DEV) {
      console.debug(`🔍 [DEBUG] ${message}`, logData);
    } else {
      console.debug(message, logData);
    }
  }
  
  /**
   * Log de performance para operações críticas
   */
  performance(operation: string, duration: number, context?: LogContext) {
    const level = duration > 1000 ? 'warn' : 'info';
    const emoji = duration > 1000 ? '🐌' : '⚡';
    
    const message = `Performance: ${operation}`;
    const logData = {
      ...this.formatContext(context),
      duration: `${duration}ms`,
      performance: true
    };
    
    if (level === 'warn') {
      this.warn(`${emoji} ${message} (SLOW)`, { ...context, metadata: { duration } });
    } else {
      this.info(`${emoji} ${message}`, { ...context, metadata: { duration } });
    }
  }
  
  /**
   * Log de auditoria para ações sensíveis
   */
  audit(action: string, context?: LogContext & { 
    entityType?: string; 
    entityId?: string; 
    changes?: Record<string, any>;
  }) {
    const message = `Audit: ${action}`;
    const logData = {
      ...this.formatContext(context),
      audit: true,
      action,
      entityType: context?.entityType,
      entityId: context?.entityId,
      changes: context?.changes
    };
    
    if (import.meta.env.DEV) {
      console.log(`📊 [AUDIT] ${action}`, logData);
    } else {
      console.info(message, logData);
    }
  }
  
  /**
   * Log de segurança para eventos de autenticação e autorização
   */
  security(event: string, context?: LogContext & {
    ipAddress?: string;
    userAgent?: string;
    success?: boolean;
  }) {
    const message = `Security: ${event}`;
    const emoji = context?.success ? '🔒' : '🚨';
    const logData = {
      ...this.formatContext(context),
      security: true,
      event,
      success: context?.success,
      ipAddress: context?.ipAddress,
      userAgent: context?.userAgent
    };
    
    if (import.meta.env.DEV) {
      console.log(`${emoji} [SECURITY] ${event}`, logData);
    } else {
      console.info(message, logData);
    }
  }
}

// Singleton instance
export const logger = new BrowserLogger();

/**
 * Hook para usar logging em componentes React
 */
export function useLogger(component: string) {
  return {
    info: (message: string, context?: Omit<LogContext, 'component'>) => 
      logger.info(message, { ...context, component }),
      
    error: (message: string, error?: Error, context?: Omit<LogContext, 'component'>) => 
      logger.error(message, error, { ...context, component }),
      
    warn: (message: string, context?: Omit<LogContext, 'component'>) => 
      logger.warn(message, { ...context, component }),
      
    debug: (message: string, context?: Omit<LogContext, 'component'>) => 
      logger.debug(message, { ...context, component }),
      
    performance: (operation: string, duration: number, context?: Omit<LogContext, 'component'>) => 
      logger.performance(operation, duration, { ...context, component }),
      
    audit: (action: string, context?: Omit<LogContext, 'component'> & { 
      entityType?: string; 
      entityId?: string; 
      changes?: Record<string, any>;
    }) => logger.audit(action, { ...context, component }),
    
    security: (event: string, context?: Omit<LogContext, 'component'> & {
      ipAddress?: string;
      userAgent?: string;
      success?: boolean;
    }) => logger.security(event, { ...context, component })
  };
}

/**
 * Decorator para logging automático de performance
 */
export function logPerformance(operationName?: string) {
  return function (target: any, propertyName: string, descriptor: PropertyDescriptor) {
    const method = descriptor.value;
    
    descriptor.value = async function (...args: any[]) {
      const operation = operationName || `${target.constructor.name}.${propertyName}`;
      const start = performance.now();
      
      try {
        const result = await method.apply(this, args);
        const duration = performance.now() - start;
        
        logger.performance(operation, duration, {
          component: target.constructor.name
        });
        
        return result;
      } catch (error) {
        const duration = performance.now() - start;
        
        logger.error(`Error in ${operation}`, error as Error, {
          component: target.constructor.name,
          metadata: { duration: `${duration}ms` }
        });
        
        throw error;
      }
    };
    
    return descriptor;
  };
}
