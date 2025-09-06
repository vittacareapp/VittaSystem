import React, { useState } from 'react';
import { Shield, BarChart3, Users, FileText } from 'lucide-react';
import { 
  UserManagement, 
  PermissionsDashboard, 
  UserAccessAudit 
} from './Permissions';

export default function PermissionsSettings() {
  const [activeSection, setActiveSection] = useState('dashboard');

  const permissionsSections = [
    {
      id: 'dashboard',
      name: 'Dashboard de Permissões',
      icon: BarChart3,
      component: PermissionsDashboard,
      description: 'Visão geral e métricas do sistema de permissões'
    },
    {
      id: 'users',
      name: 'Gestão de Usuários',
      icon: Users,
      component: UserManagement,
      description: 'Gerenciar usuários e perfis de acesso'
    },
    {
      id: 'audit',
      name: 'Auditoria de Acesso',
      icon: FileText,
      component: UserAccessAudit,
      description: 'Logs de auditoria e rastreamento de ações'
    }
  ];

  const CurrentComponent = permissionsSections.find(section => section.id === activeSection)?.component || PermissionsDashboard;

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center space-x-3 mb-2">
            <Shield className="w-8 h-8 text-blue-600" />
            <h1 className="text-3xl font-bold text-gray-900">Sistema de Permissões Enterprise</h1>
          </div>
          <p className="text-gray-600">
            Gerencie usuários, perfis de acesso e monitore atividades de segurança do sistema
          </p>
        </div>

        <div className="flex gap-6">
          {/* Sidebar */}
          <div className="w-80 bg-white rounded-lg border h-fit">
            <div className="p-6 border-b">
              <h2 className="text-lg font-semibold text-gray-900 mb-1">Seções</h2>
              <p className="text-sm text-gray-600">Navegue pelas funcionalidades de permissões</p>
            </div>
            
            <div className="p-6 space-y-2">
              {permissionsSections.map((section) => (
                <button
                  key={section.id}
                  onClick={() => setActiveSection(section.id)}
                  className={`flex items-center space-x-3 w-full text-left px-4 py-3 rounded-lg transition-colors ${
                    activeSection === section.id
                      ? 'bg-blue-50 text-blue-700 border border-blue-200'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <section.icon className="w-5 h-5" />
                  <div>
                    <div className="font-medium">{section.name}</div>
                    <div className="text-sm text-gray-500">{section.description}</div>
                  </div>
                </button>
              ))}
            </div>

            {/* Info Box */}
            <div className="mx-6 mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <div className="flex items-start space-x-3">
                <Shield className="w-5 h-5 text-blue-600 mt-0.5" />
                <div>
                  <h3 className="text-sm font-medium text-blue-900 mb-1">
                    Sistema Enterprise
                  </h3>
                  <p className="text-xs text-blue-700">
                    Controle granular de permissões com segregação automática de dados por profissional.
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            <div className="bg-white rounded-lg border min-h-[600px]">
              <div className="p-6">
                <CurrentComponent />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
