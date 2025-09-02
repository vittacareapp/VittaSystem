import React, { useState, useEffect } from 'react';
import { Shield, Key, Eye, AlertTriangle, CheckCircle, Lock, Users, Database } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { SecurityUtils } from '../../utils/securityUtils';
import { DataProtectionUtils, useDataProtection } from '../../utils/dataProtection';

export default function SecuritySettings() {
  const { profile, tenant } = useAuth();
  const { complianceStatus, checkCompliance, generateReport } = useDataProtection();
  const [securityConfig, setSecurityConfig] = useState({
    password_policy: {
      min_length: 8,
      require_uppercase: true,
      require_lowercase: true,
      require_numbers: true,
      require_special_chars: true,
      max_age_days: 90
    },
    session_policy: {
      max_inactive_minutes: 30,
      force_logout_hours: 8,
      concurrent_sessions: 3
    },
    access_control: {
      enable_2fa: false,
      ip_whitelist: [],
      failed_attempts_limit: 5,
      lockout_duration_minutes: 15
    },
    data_protection: {
      enable_data_masking: true,
      auto_anonymize_days: 2555, // 7 anos
      backup_encryption: true,
      audit_all_access: true
    }
  });
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (tenant?.id) {
      checkCompliance(tenant.id);
      loadAuditLogs();
    }
  }, [tenant]);

  const loadAuditLogs = async () => {
    try {
      setLoading(true);
      // Simular carregamento de logs de auditoria
      const mockLogs = [
        {
          id: '1',
          user_name: 'Dr. João Silva',
          action: 'LOGIN',
          timestamp: new Date().toISOString(),
          ip_address: '192.168.1.100',
          risk_score: 0,
          details: 'Login bem-sucedido'
        },
        {
          id: '2',
          user_name: 'Dra. Maria Santos',
          action: 'UPDATE',
          table_name: 'patients',
          timestamp: new Date(Date.now() - 3600000).toISOString(),
          ip_address: '192.168.1.101',
          risk_score: 0,
          details: 'Atualização de dados do paciente'
        },
        {
          id: '3',
          user_name: 'Sistema',
          action: 'FAILED_LOGIN_ATTEMPT',
          timestamp: new Date(Date.now() - 7200000).toISOString(),
          ip_address: '203.0.113.1',
          risk_score: 50,
          details: 'Tentativa de login falhada'
        }
      ];
      setAuditLogs(mockLogs);
    } catch (error) {
      console.error('Erro ao carregar logs:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSecurityConfig = async () => {
    try {
      setLoading(true);
      // Em produção, salvar configurações no banco
      console.log('💾 Configurações de segurança salvas:', securityConfig);
      alert('Configurações de segurança atualizadas com sucesso!');
    } catch (error) {
      console.error('Erro ao salvar configurações:', error);
      alert('Erro ao salvar configurações de segurança');
    } finally {
      setLoading(false);
    }
  };

  const generateComplianceReport = async () => {
    try {
      setLoading(true);
      const report = DataProtectionUtils.generateComplianceReport(tenant?.id || '');
      
      // Simular download do relatório
      const reportData = JSON.stringify(report, null, 2);
      const blob = new Blob([reportData], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `compliance-report-${new Date().toISOString().split('T')[0]}.json`;
      a.click();
      URL.revokeObjectURL(url);
      
      alert('Relatório de compliance gerado com sucesso!');
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
      alert('Erro ao gerar relatório de compliance');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (score: number) => {
    if (score >= 80) return 'text-red-600';
    if (score >= 50) return 'text-yellow-600';
    if (score >= 20) return 'text-blue-600';
    return 'text-green-600';
  };

  const getRiskText = (score: number) => {
    if (score >= 80) return 'CRÍTICO';
    if (score >= 50) return 'ALTO';
    if (score >= 20) return 'MÉDIO';
    return 'BAIXO';
  };

  if (profile?.role !== 'admin' && profile?.role !== 'owner') {
    return (
      <div className="p-6">
        <div className="text-center">
          <Shield className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Acesso Restrito</h2>
          <p className="text-gray-600">Apenas administradores podem acessar configurações de segurança.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Configurações de Segurança</h2>
            <p className="text-gray-600">Gerenciamento de segurança e compliance LGPD</p>
          </div>
          <div className="flex space-x-3">
            <button 
              onClick={generateComplianceReport}
              disabled={loading}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Database className="h-5 w-5" />
              <span>Relatório LGPD</span>
            </button>
            <button 
              onClick={handleSaveSecurityConfig}
              disabled={loading}
              className="bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Shield className="h-5 w-5" />
              <span>Salvar Configurações</span>
            </button>
          </div>
        </div>
      </div>

      {/* Status de Compliance */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            {complianceStatus.lgpd_compliant ? (
              <CheckCircle className="h-8 w-8 text-green-500" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-red-500" />
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-600">LGPD</h3>
              <p className={`text-lg font-bold ${complianceStatus.lgpd_compliant ? 'text-green-600' : 'text-red-600'}`}>
                {complianceStatus.lgpd_compliant ? 'Conforme' : 'Não Conforme'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            {complianceStatus.data_encrypted ? (
              <Lock className="h-8 w-8 text-green-500" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-red-500" />
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-600">Criptografia</h3>
              <p className={`text-lg font-bold ${complianceStatus.data_encrypted ? 'text-green-600' : 'text-red-600'}`}>
                {complianceStatus.data_encrypted ? 'Ativa' : 'Inativa'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            {complianceStatus.consent_valid ? (
              <Users className="h-8 w-8 text-green-500" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-red-500" />
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-600">Consentimento</h3>
              <p className={`text-lg font-bold ${complianceStatus.consent_valid ? 'text-green-600' : 'text-red-600'}`}>
                {complianceStatus.consent_valid ? 'Válido' : 'Inválido'}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center space-x-3">
            {complianceStatus.retention_compliant ? (
              <Database className="h-8 w-8 text-green-500" />
            ) : (
              <AlertTriangle className="h-8 w-8 text-red-500" />
            )}
            <div>
              <h3 className="text-sm font-medium text-gray-600">Retenção</h3>
              <p className={`text-lg font-bold ${complianceStatus.retention_compliant ? 'text-green-600' : 'text-red-600'}`}>
                {complianceStatus.retention_compliant ? 'Conforme' : 'Não Conforme'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Configurações de Política de Senha */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Política de Senhas</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Comprimento Mínimo
            </label>
            <input
              type="number"
              min="6"
              max="20"
              value={securityConfig.password_policy.min_length}
              onChange={(e) => setSecurityConfig(prev => ({
                ...prev,
                password_policy: {
                  ...prev.password_policy,
                  min_length: parseInt(e.target.value) || 8
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Expiração (dias)
            </label>
            <input
              type="number"
              min="30"
              max="365"
              value={securityConfig.password_policy.max_age_days}
              onChange={(e) => setSecurityConfig(prev => ({
                ...prev,
                password_policy: {
                  ...prev.password_policy,
                  max_age_days: parseInt(e.target.value) || 90
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {[
            { key: 'require_uppercase', label: 'Exigir letras maiúsculas' },
            { key: 'require_lowercase', label: 'Exigir letras minúsculas' },
            { key: 'require_numbers', label: 'Exigir números' },
            { key: 'require_special_chars', label: 'Exigir caracteres especiais' }
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={securityConfig.password_policy[key as keyof typeof securityConfig.password_policy] as boolean}
                onChange={(e) => setSecurityConfig(prev => ({
                  ...prev,
                  password_policy: {
                    ...prev.password_policy,
                    [key]: e.target.checked
                  }
                }))}
                className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Configurações de Sessão */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Política de Sessão</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Inatividade Máxima (minutos)
            </label>
            <input
              type="number"
              min="5"
              max="120"
              value={securityConfig.session_policy.max_inactive_minutes}
              onChange={(e) => setSecurityConfig(prev => ({
                ...prev,
                session_policy: {
                  ...prev.session_policy,
                  max_inactive_minutes: parseInt(e.target.value) || 30
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Logout Forçado (horas)
            </label>
            <input
              type="number"
              min="1"
              max="24"
              value={securityConfig.session_policy.force_logout_hours}
              onChange={(e) => setSecurityConfig(prev => ({
                ...prev,
                session_policy: {
                  ...prev.session_policy,
                  force_logout_hours: parseInt(e.target.value) || 8
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Sessões Simultâneas
            </label>
            <input
              type="number"
              min="1"
              max="10"
              value={securityConfig.session_policy.concurrent_sessions}
              onChange={(e) => setSecurityConfig(prev => ({
                ...prev,
                session_policy: {
                  ...prev.session_policy,
                  concurrent_sessions: parseInt(e.target.value) || 3
                }
              }))}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Logs de Auditoria Recentes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Atividade Recente</h3>
          <button 
            onClick={loadAuditLogs}
            className="text-blue-600 hover:text-blue-800 text-sm font-medium"
          >
            Atualizar
          </button>
        </div>
        
        <div className="space-y-3">
          {auditLogs.slice(0, 10).map((log) => (
            <div key={log.id} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
              <div className="flex items-center space-x-3">
                <div className={`p-2 rounded-full ${
                  log.risk_score >= 50 ? 'bg-red-100' : 'bg-green-100'
                }`}>
                  {log.risk_score >= 50 ? (
                    <AlertTriangle className={`h-4 w-4 ${getRiskColor(log.risk_score)}`} />
                  ) : (
                    <CheckCircle className="h-4 w-4 text-green-600" />
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{log.user_name}</p>
                  <p className="text-sm text-gray-600">
                    {log.action} • {new Date(log.timestamp).toLocaleString('pt-BR')}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  log.risk_score >= 50 ? 'bg-red-100 text-red-800' : 'bg-green-100 text-green-800'
                }`}>
                  {getRiskText(log.risk_score)}
                </span>
                <p className="text-xs text-gray-500 mt-1">{log.ip_address}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}