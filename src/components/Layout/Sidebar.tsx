import React from 'react';
import { LayoutDashboard, CreditCard, Receipt, Building2, Contact as FileContract, ShoppingCart, BarChart3, Settings, Users, Banknote, BookOpen, Calculator, Target, TrendingUp, Calendar, Package, Smile, Stethoscope, Activity, DollarSign, PieChart, Heart, Zap, Brain, Shield, FileText, Edit, Wrench, UserCheck, ClipboardList } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const allMenuItems = [
  // Dashboard Principal
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, module: 'dashboard', action: 'view' },
  
  // CLÍNICO
  { id: 'clinical-dashboard', label: 'Dashboard Clínico', icon: Heart, module: 'clinical', action: 'dashboard' },
  { id: 'wizard-avaliacao', label: 'Wizard Avaliação', icon: UserCheck, module: 'clinical', action: 'wizard_avaliacao' },
  { id: 'wizard-atendimento', label: 'Wizard Atendimento', icon: ClipboardList, module: 'clinical', action: 'wizard_atendimento' },
  { id: 'patients', label: 'Pacientes', icon: Users, module: 'clinical', action: 'patients' },
  { id: 'professionals', label: 'Profissionais', icon: Stethoscope, module: 'clinical', action: 'professionals' },
  { id: 'appointments', label: 'Agendar', icon: Calendar, module: 'clinical', action: 'appointments' },
  { id: 'professional-schedule', label: 'Agenda por Profissional', icon: Activity, module: 'clinical', action: 'professional_schedule' },
  { id: 'prostheses', label: 'Próteses', icon: Package, module: 'clinical', action: 'prostheses' },
  { id: 'orthodontic', label: 'Ortodontia', icon: Smile, module: 'clinical', action: 'orthodontic' },
  { id: 'services-catalog', label: 'Catálogo TUSS', icon: Stethoscope, module: 'clinical', action: 'services_catalog' },
  
  // FINANCEIRO
  { id: 'financial-dashboard', label: 'Dashboard Financeiro', icon: Zap, module: 'financial', action: 'dashboard' },
  { id: 'contracts', label: 'Contratos', icon: FileContract, module: 'financial', action: 'contracts' },
  { id: 'quote-manager', label: 'Orçamentos', icon: FileText, module: 'financial', action: 'quotes' },
  { id: 'sales', label: 'Vendas', icon: TrendingUp, module: 'financial', action: 'sales' },
  { id: 'purchases', label: 'Compras', icon: ShoppingCart, module: 'financial', action: 'purchases' },
  { id: 'accounts-receivable', label: 'Contas a Receber', icon: Receipt, module: 'financial', action: 'accounts_receivable' },
  { id: 'accounts-payable', label: 'Contas a Pagar', icon: CreditCard, module: 'financial', action: 'accounts_payable' },
  { id: 'cash-flow', label: 'Fluxo de Caixa', icon: Banknote, module: 'financial', action: 'cash_flow' },
  { id: 'bank-accounts', label: 'Contas Bancárias', icon: Building2, module: 'financial', action: 'bank_accounts' },
  
  // GESTÃO
  { id: 'management-dashboard', label: 'Dashboard Gestão', icon: Brain, module: 'management', action: 'dashboard' },
  { id: 'suppliers', label: 'Fornecedores', icon: Building2, module: 'management', action: 'suppliers' },
  { id: 'products', label: 'Cadastro de Itens', icon: Package, module: 'management', action: 'products' },
  { id: 'contract-templates', label: 'Modelos de Contrato', icon: Edit, module: 'management', action: 'contract_templates' },
  { id: 'accounting-entries', label: 'Lançamentos', icon: Calculator, module: 'management', action: 'accounting_entries' },
  { id: 'budget', label: 'Orçamento', icon: Target, module: 'management', action: 'budget' },
  { id: 'reports', label: 'Relatórios', icon: BarChart3, module: 'management', action: 'reports' },
  { id: 'chart-of-accounts', label: 'Plano de Contas', icon: BookOpen, module: 'management', action: 'chart_of_accounts' },
  { id: 'result-centers', label: 'Centros de Resultado', icon: Target, module: 'management', action: 'result_centers' },
  { id: 'inventory', label: 'Estoque', icon: Package, module: 'management', action: 'inventory' },
  { id: 'fiscal-module', label: 'Módulo Fiscal', icon: Calculator, module: 'management', action: 'fiscal_module' },
  { id: 'settings', label: 'Configurações', icon: Settings, module: 'management', action: 'settings' },
];

export default function Sidebar({ activeTab, onTabChange }: SidebarProps) {
  const { profile, tenant, hasPermission, signOut } = useAuth();

  // Filtrar itens do menu baseado nas permissões
  const menuItems = allMenuItems.filter(item => {
    if (item.module === 'dashboard') return true;
    return hasPermission(item.module, item.action);
  });

  // Agrupar itens do menu por categoria
  const groupedMenuItems = {
    main: menuItems.filter(item => item.id === 'dashboard'),
    clinical: menuItems.filter(item => item.module === 'clinical'),
    financial: menuItems.filter(item => item.module === 'financial'),
    management: menuItems.filter(item => item.module === 'management')
  };

  return (
    <div className="bg-slate-900 text-white w-64 min-h-screen flex flex-col">
      <div className="p-6 border-b border-slate-700">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Building2 className="h-6 w-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold">VittaCare</h1>
            <p className="text-slate-400 text-sm">{tenant?.name || 'Carregando...'}</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-4">
        {/* Dashboard Principal */}
        <div className="mb-6">
          {groupedMenuItems.main.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            
            return (
              <div key={item.id}>
                <button
                  onClick={() => onTabChange(item.id)}
                  className={`w-full flex items-center space-x-3 p-3 rounded-lg transition-all duration-200 ${
                    isActive 
                      ? 'bg-blue-600 text-white shadow-lg' 
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              </div>
            );
          })}
        </div>

        {/* Módulos Clínicos */}
        {groupedMenuItems.clinical.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3 px-3 flex items-center space-x-2">
              <Heart className="h-3 w-3" />
              <span>Clínico</span>
            </h3>
            <ul className="space-y-1">
              {groupedMenuItems.clinical.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center space-x-3 p-2 rounded-lg transition-all duration-200 text-sm ${
                        isActive 
                          ? 'bg-emerald-600 text-white shadow-lg' 
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Módulos Financeiros */}
        {groupedMenuItems.financial.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-3 px-3 flex items-center space-x-2">
              <Zap className="h-3 w-3" />
              <span>Financeiro</span>
            </h3>
            <ul className="space-y-1">
              {groupedMenuItems.financial.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center space-x-3 p-2 rounded-lg transition-all duration-200 text-sm ${
                        isActive 
                          ? 'bg-blue-600 text-white shadow-lg' 
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}

        {/* Módulos de Gestão */}
        {groupedMenuItems.management.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-semibold text-purple-400 uppercase tracking-wider mb-3 px-3 flex items-center space-x-2">
              <Brain className="h-3 w-3" />
              <span>Gestão</span>
            </h3>
            <ul className="space-y-1">
              {groupedMenuItems.management.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                
                return (
                  <li key={item.id}>
                    <button
                      onClick={() => onTabChange(item.id)}
                      className={`w-full flex items-center space-x-3 p-2 rounded-lg transition-all duration-200 text-sm ${
                        isActive 
                          ? 'bg-purple-600 text-white shadow-lg' 
                          : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                      }`}
                    >
                      <Icon className="h-4 w-4" />
                      <span className="font-medium">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        )}
      </nav>

      <div className="p-4 border-t border-slate-700 space-y-4">
        {/* Informações do usuário */}
        <div className="text-slate-400 text-xs">
          <p className="font-medium text-slate-300">
            {profile?.first_name} {profile?.last_name}
          </p>
          <p>{profile?.professional_type && getProfessionalTypeText(profile.professional_type)}</p>
          <p className="text-slate-500">{profile?.role === 'admin' ? 'Administrador' : 'Profissional'}</p>
        </div>
        
        {/* Botão de logout */}
        <button
          onClick={signOut}
          className="w-full text-left text-slate-400 hover:text-white text-sm py-2 px-3 rounded-lg hover:bg-slate-800 transition-colors"
        >
          Sair
        </button>
        
        <div className="text-slate-500 text-xs">
          <p>VittaSystem v1.0.0-beta_branch</p>
          <p>© 2025 VittaCare</p>
        </div>
      </div>
    </div>
  );
}

function getProfessionalTypeText(type: string) {
  const typeMap: { [key: string]: string } = {
    dentist: 'Dentista',
    doctor: 'Médico',
    physiotherapist: 'Fisioterapeuta',
    speech_therapist: 'Fonoaudiólogo',
    radiologist: 'Radiologista',
    massage_therapist: 'Massoterapeuta'
  };
  return typeMap[type] || type;
}