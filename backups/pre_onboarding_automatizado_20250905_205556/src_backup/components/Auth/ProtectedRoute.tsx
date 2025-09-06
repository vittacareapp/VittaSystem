import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requireAdmin?: boolean;
  requiredModule?: string;
  requiredAction?: string;
}

export default function ProtectedRoute({ 
  children, 
  requireAdmin = false,
  requiredModule,
  requiredAction
}: ProtectedRouteProps) {
  const { user, profile, tenant, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  // Não autenticado
  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Usuário sem perfil (precisa fazer onboarding)
  if (!profile) {
    return <Navigate to="/onboarding" replace />;
  }

  // Tenant sem onboarding completo
  if (tenant && !tenant.onboarding_completed) {
    return <Navigate to="/onboarding" replace />;
  }

  // Verificar se requer admin
  if (requireAdmin && profile.role !== 'admin' && profile.role !== 'ADMIN') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600">Você não tem permissão para acessar esta página.</p>
        </div>
      </div>
    );
  }

  // Verificar permissões específicas
  if (requiredModule && requiredAction) {
    const hasPermission = profile.role === 'admin' || profile.role === 'ADMIN' || 
      profile.module_permissions[requiredModule as keyof typeof profile.module_permissions]?.includes(requiredAction);

    if (!hasPermission) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Acesso Restrito</h2>
            <p className="text-gray-600">Você não tem permissão para acessar este módulo.</p>
          </div>
        </div>
      );
    }
  }

  return <>{children}</>;
}