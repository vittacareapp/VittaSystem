import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/Auth/ProtectedRoute';
import LoginPage from './components/Auth/LoginPage';
import SignUpPage from './components/Auth/SignUpPage';
import OnboardingWizard from './components/Auth/OnboardingWizard';
import Sidebar from './components/Layout/Sidebar';
import Dashboard from './components/Dashboard/Dashboard';
import AccountsReceivable from './components/AccountsReceivable/AccountsReceivable';
import AccountsPayable from './components/AccountsPayable/AccountsPayable';
import CashFlow from './components/CashFlow/CashFlow';
import Contracts from './components/Contracts/Contracts';
import Suppliers from './components/Suppliers/Suppliers';
import Purchases from './components/Purchases/Purchases';
import Settings from './components/Settings/Settings';
import Reports from './components/Reports/Reports';
import ChartOfAccounts from './components/Accounting/ChartOfAccounts';
import AccountingEntries from './components/Accounting/AccountingEntries';
import Budget from './components/Budget/Budget';
import Sales from './components/Sales/Sales';
import Patients from './components/Clinical/Patients';
import Appointments from './components/Clinical/Appointments';
import ImprovedAppointments from './components/Clinical/ImprovedAppointments';
import Prostheses from './components/Clinical/Prostheses';
import OrthodonticTreatments from './components/Clinical/OrthodonticTreatments';
import ServicesCatalog from './components/Clinical/ServicesCatalog';
import ProfessionalManagement from './components/Clinical/ProfessionalManagement';
import ProfessionalSchedule from './components/Clinical/ProfessionalSchedule';
import ProfessionalAgendaWithCalendar from './components/Clinical/ProfessionalAgendaWithCalendar';
import UserManagement from './components/Settings/UserManagement';
import PatientDetailView from './components/Clinical/PatientDetailView';
import BankAccounts from './components/Banking/BankAccounts';
import ContractTemplateManager from './components/Contracts/ContractTemplateManager';
import QuoteManager from './components/Sales/QuoteManager';
import ClinicalDashboard from './components/Dashboard/ClinicalDashboard';
import ModernClinicalDashboard from './components/Dashboard/ModernClinicalDashboard';
import FinancialDashboard from './components/Dashboard/FinancialDashboard';
import ManagementDashboard from './components/Dashboard/ManagementDashboard';
import ProfessionalOnboarding from './components/Auth/ProfessionalOnboarding';
import CommissionReports from './components/Reports/CommissionReports';
import AuditLogs from './components/Settings/AuditLogs';
import ProsthesesKanban from './components/Clinical/ProsthesesKanban';
import OrganizationalBudget from './components/Budget/OrganizationalBudget';
import AssetManagement from './components/Assets/AssetManagement';
import NFe_Management from './components/NFe/NFe';
import EnterpriseReports from './components/Reports/EnterpriseReports';
import WizardAvaliacao from './components/Clinical/WizardAvaliacao';
import WizardAtendimento from './components/Clinical/WizardAtendimento';
import { ResultCenterManager } from './components/ResultCenters';
import InventoryManagement from './components/Inventory/InventoryManagement';
import CostCenterManagement from './components/CostCenters/CostCenterManagement';
import ProductCatalog from './components/Products/ProductCatalog';
import ContractMacroManager from './components/Contracts/ContractMacroManager';
import FiscalModule from './components/Fiscal/FiscalModule';
import DemoIndicator from './components/Layout/DemoIndicator';

function MainApp() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'clinical-dashboard':
        return <ModernClinicalDashboard />;
      case 'wizard-avaliacao':
        return <WizardAvaliacao />;
      case 'wizard-atendimento':
        return <WizardAtendimento appointmentId="" patientId="" />;
      case 'financial-dashboard':
        return <FinancialDashboard />;
      case 'management-dashboard':
        return <ManagementDashboard />;
      case 'accounts-receivable':
        return <AccountsReceivable />;
      case 'accounts-payable':
        return <AccountsPayable />;
      case 'cash-flow':
        return <CashFlow />;
      case 'contracts':
        return <Contracts />;
      case 'bank-accounts':
        return <BankAccounts />;
      case 'quote-manager':
        return <QuoteManager />;
      case 'contract-templates':
        return (
          <ProtectedRoute requireAdmin={true}>
            <ContractTemplateManager />
          </ProtectedRoute>
        );
      case 'purchases':
        return <Purchases />;
      case 'reports':
        return <Reports />;
      case 'customers':
        return <div className="p-6"><h2 className="text-2xl font-bold">Gestão de Clientes</h2><p className="text-gray-600 mt-2">Em desenvolvimento...</p></div>;
      case 'suppliers':
        return <Suppliers />;
      case 'products':
        return <ProductCatalog />;
      case 'fiscal-module':
        return <FiscalModule />;
      case 'settings':
        return <Settings />;
      case 'chart-of-accounts':
        return <ChartOfAccounts />;
      case 'result-centers':
        return <CostCenterManagement />;
      case 'inventory':
        return <InventoryManagement />;
      case 'accounting-entries':
        return <AccountingEntries />;
      case 'budget':
        return <Budget />;
      case 'sales':
        return <Sales />;
      case 'patients':
        return <Patients />;
      case 'professionals':
        return <ProfessionalManagement />;
      case 'appointments':
        return <ImprovedAppointments />;
      case 'professional-schedule':
        return <ProfessionalAgendaWithCalendar />;
      case 'prostheses':
        return <Prostheses />;
      case 'orthodontic':
        return <OrthodonticTreatments />;
      case 'services-catalog':
        return <ServicesCatalog />;
      case 'prostheses-kanban':
        return <ProsthesesKanban />;
      case 'user-management':
        return (
          <ProtectedRoute requireAdmin={true}>
            <UserManagement />
          </ProtectedRoute>
        );
      case 'commission-reports':
        return <CommissionReports />;
      case 'audit-logs':
        return (
          <ProtectedRoute requireAdmin={true}>
            <AuditLogs />
          </ProtectedRoute>
        );
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <ProtectedRoute>
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 overflow-auto">
          <DemoIndicator />
          {renderContent()}
        </main>
      </ProtectedRoute>
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/signup" element={<SignUpPage />} />
          <Route path="/accept-invite/:token" element={<ProfessionalOnboarding />} />
          <Route path="/onboarding" element={<OnboardingWizard />} />
          <Route path="/patients/:patientId" element={
            <ProtectedRoute>
              <PatientDetailView />
            </ProtectedRoute>
          } />
          <Route path="/*" element={<MainApp />} />
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;