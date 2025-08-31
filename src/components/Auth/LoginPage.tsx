import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Building2, Mail, Lock, Eye, EyeOff, AlertCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { SecurityUtils } from '../../utils/securityUtils';

export default function LoginPage() {
  const navigate = useNavigate();
  const { signIn, loading } = useAuth();
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loginAttempts, setLoginAttempts] = useState(0);
  const [isBlocked, setIsBlocked] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Verificar se está bloqueado por muitas tentativas
    if (isBlocked) {
      setError('Muitas tentativas de login. Tente novamente em 15 minutos.');
      return;
    }
    
    setError('');
    setIsLoading(true);

    try {
      // Sanitizar entrada
      const sanitizedEmail = SecurityUtils.sanitizeInput(formData.email);
      
      const result = await signIn(formData.email, formData.password);
      
      if (result.success) {
        // Reset tentativas em caso de sucesso
        setLoginAttempts(0);
        setIsBlocked(false);
        navigate('/dashboard');
      } else {
        // Incrementar tentativas de login
        const newAttempts = loginAttempts + 1;
        setLoginAttempts(newAttempts);
        
        // Bloquear após 5 tentativas
        if (newAttempts >= 5) {
          setIsBlocked(true);
          SecurityUtils.logSuspiciousActivity(
            'unknown',
            'MULTIPLE_LOGIN_ATTEMPTS',
            { email: formData.email, attempts: newAttempts },
            'HIGH'
          );
          
          // Desbloquear após 15 minutos
          setTimeout(() => {
            setIsBlocked(false);
            setLoginAttempts(0);
          }, 15 * 60 * 1000);
        }
        
        setError(result.error || 'Credenciais inválidas. Use admin@demo.local / admin123 para a conta demo.');
      }
    } catch (error) {
      setError('Erro inesperado. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDemoLogin = async () => {
    setFormData({ email: 'admin@demo.local', password: 'admin123' });
    // Simular o submit do formulário
    const fakeEvent = { preventDefault: () => {} } as React.FormEvent;
    await handleSubmit(fakeEvent);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo e título */}
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">VittaCare</h1>
          <p className="text-gray-600">Sistema de Gestão para Clínicas</p>
        </div>

        {/* Formulário de login */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email
              </label>
              <div className="relative">
                <Mail className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="seu@email.com"
                  disabled={isBlocked}
                  required
                />
              </div>
            </div>

            {/* Senha */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Senha
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={formData.password}
                  onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                  className="w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors"
                  placeholder="••••••••"
                  disabled={isBlocked}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-3 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="h-5 w-5" /> : <Eye className="h-5 w-5" />}
                </button>
              </div>
            </div>

            {/* Erro */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}
            
            {/* Aviso de tentativas */}
            {loginAttempts > 0 && loginAttempts < 5 && (
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-center space-x-3">
                <AlertCircle className="h-5 w-5 text-yellow-500 flex-shrink-0" />
                <p className="text-yellow-700 text-sm">
                  Tentativa {loginAttempts}/5. Após 5 tentativas, o acesso será bloqueado por 15 minutos.
                </p>
              </div>
            )}

            {/* Botão de login */}
            <button
              type="submit"
              disabled={isLoading || loading || isBlocked}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center"
            >
              {isLoading || loading ? (
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                isBlocked ? 'Bloqueado' : 'Entrar'
              )}
            </button>

            {/* Divisor */}
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-300" />
              </div>
              <div className="relative flex justify-center text-sm">
                <span className="px-2 bg-white text-gray-500">ou</span>
              </div>
            </div>

            {/* Botão demo */}
            <button
              type="button"
              onClick={handleDemoLogin}
              disabled={isLoading || loading}
              className="w-full bg-green-100 hover:bg-green-200 disabled:bg-gray-50 text-green-700 font-medium py-3 px-4 rounded-lg transition-colors duration-200 flex items-center justify-center gap-2"
            >
              <Building2 className="h-4 w-4" />
              Acessar Demo - Clínica São João
            </button>
          </form>

          {/* Links */}
          <div className="mt-6 text-center space-y-2">
            <button
              onClick={() => navigate('/forgot-password')}
              className="text-blue-600 hover:text-blue-800 text-sm font-medium"
            >
              Esqueceu sua senha?
            </button>
            <div className="text-gray-500 text-sm">
              Não tem uma conta?{' '}
              <button
                onClick={() => navigate('/signup')}
                className="text-blue-600 hover:text-blue-800 font-medium"
              >
                Criar conta
              </button>
            </div>
          </div>
        </div>

        {/* Informações demo */}
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h3 className="font-medium text-blue-900 mb-2">🏥 Conta Demo - Tenant Modelo</h3>
          <div className="text-sm text-blue-800 space-y-1">
            <p><strong>Email:</strong> admin@demo.local</p>
            <p><strong>Senha:</strong> admin123</p>
            <p className="text-xs text-blue-600 mt-2">
              Tenant: Clínica São João - Modelo | CNPJ: 11.111.111/0001-11
            </p>
            <p className="text-xs text-blue-600">
              🚀 Sistema completo: ASAAS + Kanban + NFS-e Nacional (5.568 municípios)
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}