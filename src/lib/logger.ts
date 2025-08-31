import { createLogger, format, transports } from 'winston';

interface LogContext {
  userId?: string;
  tenantId?: string;
  requestId?: string;
  component?: string;
  operation?: string;
  metadata?: Record<string, any>;
}

class Logger {
  private logger;
  
  constructor() {
    this.logger = createLogger({
      level: process.env.LOG_LEVEL || 'info',
      format: format.combine(
        format.timestamp({
          format: 'YYYY-MM-DD HH:mm:ss'
        }),
        format.errors({ stack: true }),
        format.splat(),
        format.json()
      ),
      defaultMeta: {
        service: 'vittasystem',
        version: process.env.VITE_APP_VERSION || '2.1.0'
      },
      transports: [
        // Console transport com formatação diferente para desenvolvimento
        new transports.Console({
          format: process.env.NODE_ENV === 'development' 
            ? format.combine(
                format.colorize(),
                format.simple(),
                format.printf(({ timestamp, level, message, ...meta }) => {
                  const metaStr = Object.keys(meta).length ? JSON.stringify(meta, null, 2) : '';
                  return `${timestamp} [${level}]: ${message} ${metaStr}`;
                })
              )
            : format.json()
        }),
        
        // File transports para produção
        ...(process.env.NODE_ENV === 'production' ? [
          new transports.File({ 
            filename: 'logs/error.log', 
            level: 'error',
            maxsize: 5242880, // 5MB
            maxFiles: 5
          }),
          new transports.File({ 
            filename: 'logs/combined.log',
            maxsize: 5242880,
            maxFiles: 5
          })
        ] : [])
      ],
      
      // Não logar em produção se não houver transports configurados
      silent: process.env.NODE_ENV === 'test'
    });
  }
  
  /**
   * Log informativo para operações normais
   */
  info(message: string, context?: LogContext) {
    this.logger.info(message, this.formatContext(context));
  }
  
  /**
   * Log de erro com stack trace
   */
  error(message: string, error?: Error, context?: LogContext) {
    this.logger.error(message, {
      error: error?.message,
      stack: error?.stack,
      ...this.formatContext(context)
    });
  }
  
  /**
   * Log de warning para situações que precisam atenção
   */
  warn(message: string, context?: LogContext) {
    this.logger.warn(message, this.formatContext(context));
  }
  
  /**
   * Log de debug para desenvolvimento
   */
  debug(message: string, context?: LogContext) {
    this.logger.debug(message, this.formatContext(context));
  }
  
  /**
   * Log de performance para operações críticas
   */
  performance(operation: string, duration: number, context?: LogContext) {
    const level = duration > 1000 ? 'warn' : 'info';
    this.logger.log(level, `Performance: ${operation}`, {
      duration: `${duration}ms`,
      performance: true,
      ...this.formatContext(context)
    });
  }
  
  /**
   * Log de auditoria para ações sensíveis
   */
  audit(action: string, context?: LogContext & { 
    entityType?: string; 
    entityId?: string; 
    changes?: Record<string, any>;
  }) {
    this.logger.info(`Audit: ${action}`, {
      audit: true,
      action,
      ...this.formatContext(context)
    });
  }
  
  /**
   * Log de segurança para eventos de autenticação e autorização
   */
  security(event: string, context?: LogContext & {
    ipAddress?: string;
    userAgent?: string;
    success?: boolean;
  }) {
    this.logger.info(`Security: ${event}`, {
      security: true,
      event,
      ...this.formatContext(context)
    });
  }
  
  private formatContext(context?: LogContext): Record<string, any> {
    if (!context) return {};
    
    return {
      userId: context.userId,
      tenantId: context.tenantId,
      requestId: context.requestId,
      component: context.component,
      operation: context.operation,
      ...context.metadata
    };
  }
}

// Singleton instance
export const logger = new Logger();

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
          duration: `${duration}ms`
        });
        
        throw error;
      }
    };
    
    return descriptor;
  };
}
