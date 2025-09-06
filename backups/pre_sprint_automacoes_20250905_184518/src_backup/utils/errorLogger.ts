/**
 * Sistema de Logging de Erros - VittaSystem MVP
 * Captura e documenta erros do console para análise
 * Baseado em melhores práticas de debugging 2025
 */

interface ErrorLog {
  timestamp: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  stack?: string;
  component?: string;
  url: string;
  userAgent: string;
  tenantId?: string;
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private isCapturing = false;

  /**
   * Inicia captura de erros do console
   */
  startCapture(tenantId?: string) {
    if (this.isCapturing) return;
    
    this.isCapturing = true;
    console.log('🔍 ErrorLogger: Iniciando captura de erros...');

    // Capturar erros console.error
    const originalError = console.error;
    console.error = (...args: any[]) => {
      this.logError('error', args.join(' '), undefined, tenantId);
      originalError.apply(console, args);
    };

    // Capturar warnings console.warn  
    const originalWarn = console.warn;
    console.warn = (...args: any[]) => {
      this.logError('warning', args.join(' '), undefined, tenantId);
      originalWarn.apply(console, args);
    };

    // Capturar erros não tratados
    window.addEventListener('error', (event) => {
      this.logError('error', event.message, event.error?.stack, tenantId, event.filename);
    });

    // Capturar promises rejeitadas
    window.addEventListener('unhandledrejection', (event) => {
      this.logError('error', `Promise rejected: ${event.reason}`, undefined, tenantId);
    });
  }

  /**
   * Para captura de erros
   */
  stopCapture() {
    this.isCapturing = false;
    console.log('⏹️ ErrorLogger: Captura parada');
  }

  /**
   * Registra erro no log
   */
  private logError(type: 'error' | 'warning' | 'info', message: string, stack?: string, tenantId?: string, component?: string) {
    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      type,
      message,
      stack,
      component,
      url: window.location.href,
      userAgent: navigator.userAgent,
      tenantId
    };

    this.logs.push(errorLog);

    // Manter apenas últimos 100 erros
    if (this.logs.length > 100) {
      this.logs = this.logs.slice(-100);
    }
  }

  /**
   * Exporta logs para análise
   */
  exportLogs(): ErrorLog[] {
    return [...this.logs];
  }

  /**
   * Exporta logs como CSV para análise
   */
  exportCSV(): string {
    const headers = ['timestamp', 'type', 'message', 'component', 'url', 'tenantId'];
    const rows = this.logs.map(log => [
      log.timestamp,
      log.type,
      `"${log.message.replace(/"/g, '""')}"`,
      log.component || '',
      log.url,
      log.tenantId || ''
    ]);

    return [headers.join(','), ...rows.map(row => row.join(','))].join('\n');
  }

  /**
   * Salva logs em arquivo para download
   */
  downloadLogs(filename = 'vittasystem_errors.csv') {
    const csv = this.exportCSV();
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    window.URL.revokeObjectURL(url);
  }

  /**
   * Gera relatório resumido de erros
   */
  generateReport(): {
    total: number;
    byType: Record<string, number>;
    byComponent: Record<string, number>;
    recent: ErrorLog[];
    critical: ErrorLog[];
  } {
    const byType: Record<string, number> = {};
    const byComponent: Record<string, number> = {};
    const critical: ErrorLog[] = [];

    this.logs.forEach(log => {
      // Contar por tipo
      byType[log.type] = (byType[log.type] || 0) + 1;

      // Contar por componente
      if (log.component) {
        byComponent[log.component] = (byComponent[log.component] || 0) + 1;
      }

      // Identificar erros críticos
      if (log.type === 'error' && (
        log.message.includes('TypeError') ||
        log.message.includes('ReferenceError') ||
        log.message.includes('Cannot read') ||
        log.message.includes('is not a function')
      )) {
        critical.push(log);
      }
    });

    return {
      total: this.logs.length,
      byType,
      byComponent,
      recent: this.logs.slice(-10),
      critical
    };
  }

  /**
   * Limpa logs acumulados
   */
  clearLogs() {
    this.logs = [];
    console.log('🗑️ ErrorLogger: Logs limpos');
  }
}

// Instância singleton
export const errorLogger = new ErrorLogger();

// Auto-iniciar em desenvolvimento
if (import.meta.env.DEV) {
  errorLogger.startCapture('00000000-0000-0000-0000-000000000001');
}

export default ErrorLogger;
