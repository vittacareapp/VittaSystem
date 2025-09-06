// Utilitários de segurança para proteção de dados sensíveis

export class SecurityUtils {
  
  // Mascarar CPF para exibição (LGPD compliance)
  static maskCPF(cpf: string): string {
    if (!cpf || cpf.length < 11) return cpf;
    
    // Remove formatação
    const cleanCPF = cpf.replace(/\D/g, '');
    
    // Mascarar: 12345678900 -> 123.***.**0-00
    return `${cleanCPF.slice(0, 3)}.***.**${cleanCPF.slice(9, 10)}-${cleanCPF.slice(10)}`;
  }

  // Mascarar email para exibição
  static maskEmail(email: string): string {
    if (!email || !email.includes('@')) return email;
    
    const [username, domain] = email.split('@');
    if (username.length <= 2) return email;
    
    const maskedUsername = username.slice(0, 2) + '*'.repeat(username.length - 2);
    return `${maskedUsername}@${domain}`;
  }

  // Mascarar telefone para exibição
  static maskPhone(phone: string): string {
    if (!phone) return phone;
    
    const cleanPhone = phone.replace(/\D/g, '');
    if (cleanPhone.length < 10) return phone;
    
    // (11) 9****-****
    return `(${cleanPhone.slice(0, 2)}) ${cleanPhone.slice(2, 3)}****-****`;
  }

  // Validar força da senha
  static validatePasswordStrength(password: string): {
    isValid: boolean;
    score: number;
    feedback: string[];
  } {
    const feedback: string[] = [];
    let score = 0;

    // Comprimento mínimo
    if (password.length >= 8) {
      score += 20;
    } else {
      feedback.push('Senha deve ter pelo menos 8 caracteres');
    }

    // Letra maiúscula
    if (/[A-Z]/.test(password)) {
      score += 20;
    } else {
      feedback.push('Adicione pelo menos uma letra maiúscula');
    }

    // Letra minúscula
    if (/[a-z]/.test(password)) {
      score += 20;
    } else {
      feedback.push('Adicione pelo menos uma letra minúscula');
    }

    // Número
    if (/[0-9]/.test(password)) {
      score += 20;
    } else {
      feedback.push('Adicione pelo menos um número');
    }

    // Caractere especial
    if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
      score += 20;
    } else {
      feedback.push('Adicione pelo menos um caractere especial');
    }

    return {
      isValid: score >= 80,
      score,
      feedback
    };
  }

  // Sanitizar entrada do usuário
  static sanitizeInput(input: string): string {
    if (!input) return '';
    
    return input
      .trim()
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // Remove scripts
      .replace(/javascript:/gi, '') // Remove javascript:
      .replace(/on\w+\s*=/gi, ''); // Remove event handlers
  }

  // Validar se o usuário tem permissão para acessar dados
  static hasDataAccess(
    userTenantId: string, 
    dataTenantId: string, 
    userRole: string,
    requiredPermission?: string
  ): boolean {
    // Verificar isolamento de tenant
    if (userTenantId !== dataTenantId) {
      return false;
    }

    // Admins têm acesso total
    if (userRole === 'admin' || userRole === 'owner') {
      return true;
    }

    // Verificar permissão específica se fornecida
    if (requiredPermission) {
      // Implementar lógica de verificação de permissão específica
      return true; // Placeholder - implementar baseado no sistema de permissões
    }

    return true;
  }

  // Gerar token seguro para convites
  static generateSecureToken(): string {
    const array = new Uint8Array(32);
    crypto.getRandomValues(array);
    return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
  }

  // Validar formato de email
  static isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  // Validar se IP está em lista de bloqueio (exemplo)
  static isBlockedIP(ip: string): boolean {
    const blockedIPs = [
      // Lista de IPs bloqueados - implementar conforme necessário
    ];
    
    return blockedIPs.includes(ip);
  }

  // Log de atividade suspeita
  static logSuspiciousActivity(
    userId: string,
    activity: string,
    details: any,
    riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
  ): void {
    console.warn(`🚨 Atividade Suspeita [${riskLevel}]:`, {
      userId,
      activity,
      details,
      timestamp: new Date().toISOString(),
      userAgent: navigator.userAgent,
      url: window.location.href
    });

    // Em produção, enviar para sistema de monitoramento
    // Ex: Sentry, LogRocket, etc.
  }

  // Verificar se sessão é válida
  static isSessionValid(lastActivity: Date, maxInactiveMinutes: number = 30): boolean {
    const now = new Date();
    const diffMinutes = (now.getTime() - lastActivity.getTime()) / (1000 * 60);
    return diffMinutes <= maxInactiveMinutes;
  }

  // Criptografar dados sensíveis (exemplo básico)
  static async encryptSensitiveData(data: string, key?: string): Promise<string> {
    // Em produção, usar uma biblioteca de criptografia robusta
    // Este é apenas um exemplo básico
    try {
      const encoder = new TextEncoder();
      const dataBuffer = encoder.encode(data);
      
      // Usar Web Crypto API para criptografia real
      const cryptoKey = await crypto.subtle.generateKey(
        { name: 'AES-GCM', length: 256 },
        false,
        ['encrypt']
      );
      
      const iv = crypto.getRandomValues(new Uint8Array(12));
      const encrypted = await crypto.subtle.encrypt(
        { name: 'AES-GCM', iv },
        cryptoKey,
        dataBuffer
      );
      
      // Retornar dados criptografados em base64
      return btoa(String.fromCharCode(...new Uint8Array(encrypted)));
    } catch (error) {
      console.error('Erro ao criptografar dados:', error);
      return data; // Fallback - em produção, deve falhar
    }
  }
}

// Hook para monitorar atividade do usuário
export const useSecurityMonitoring = () => {
  const [lastActivity, setLastActivity] = React.useState(new Date());
  const [sessionValid, setSessionValid] = React.useState(true);

  React.useEffect(() => {
    const updateActivity = () => {
      setLastActivity(new Date());
      setSessionValid(true);
    };

    const checkSession = () => {
      const isValid = SecurityUtils.isSessionValid(lastActivity);
      setSessionValid(isValid);
      
      if (!isValid) {
        SecurityUtils.logSuspiciousActivity(
          'current-user',
          'SESSION_TIMEOUT',
          { lastActivity },
          'MEDIUM'
        );
      }
    };

    // Monitorar atividade do usuário
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart'];
    events.forEach(event => {
      document.addEventListener(event, updateActivity, true);
    });

    // Verificar sessão a cada minuto
    const sessionInterval = setInterval(checkSession, 60000);

    return () => {
      events.forEach(event => {
        document.removeEventListener(event, updateActivity, true);
      });
      clearInterval(sessionInterval);
    };
  }, [lastActivity]);

  return { sessionValid, lastActivity };
};