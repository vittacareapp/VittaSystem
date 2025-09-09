import React, { useState, useEffect } from 'react';
import { Calendar, Clock, AlertTriangle, CheckCircle, Bell, FileText } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import FiscalComplianceService from '../../services/FiscalComplianceService';

interface FiscalCalendarData {
  month: string;
  obligations: Array<{
    name: string;
    type: string;
    due_date: string;
    status: 'pending' | 'completed' | 'overdue';
    auto_generate: boolean;
  }>;
}

interface ComplianceDashboard {
  upcoming_obligations: number;
  open_periods: number;
  compliance_score: number;
  critical_issues: number;
  calendar_summary: {
    current_month_obligations: number;
    next_due_date?: string;
    annual_obligations: number;
  };
}

/**
 * Sprint 5: Calendário Fiscal - Layout Executivo
 * Calendário fiscal brasileiro automático
 * Usa fiscal_obligations + integra com accounting_entries existentes
 */
const FiscalCalendar: React.FC = () => {
  const { profile } = useAuth();
  const [fiscalCalendar, setFiscalCalendar] = useState<FiscalCalendarData[]>([]);
  const [complianceDashboard, setComplianceDashboard] = useState<ComplianceDashboard | null>(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (profile?.tenant_id) {
      loadFiscalCalendar();
      loadComplianceDashboard();
    }
  }, [profile, selectedYear]);

  /**
   * Carrega calendário fiscal para ano selecionado
   */
  const loadFiscalCalendar = async () => {
    if (!profile?.tenant_id) return;

    setIsLoading(true);
    try {
      const complianceService = new FiscalComplianceService(profile.tenant_id);
      const calendar = await complianceService.generateFiscalCalendar(selectedYear);
      setFiscalCalendar(calendar);
    } catch (error) {
      console.error('Erro ao carregar calendário fiscal:', error);
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Carrega dashboard de compliance
   */
  const loadComplianceDashboard = async () => {
    if (!profile?.tenant_id) return;

    try {
      const complianceService = new FiscalComplianceService(profile.tenant_id);
      const dashboard = await complianceService.getComplianceDashboard();
      setComplianceDashboard(dashboard);
    } catch (error) {
      console.error('Erro ao carregar dashboard compliance:', error);
    }
  };

  /**
   * Executa validação de compliance
   */
  const handleRunValidation = async () => {
    if (!profile?.tenant_id) return;

    try {
      const complianceService = new FiscalComplianceService(profile.tenant_id);
      const currentDate = new Date();
      
      await complianceService.runComplianceValidation(
        currentDate.getFullYear(),
        currentDate.getMonth() + 1
      );
      
      await loadComplianceDashboard();
    } catch (error) {
      console.error('Erro na validação de compliance:', error);
    }
  };

  const getObligationStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      default: return 'bg-yellow-100 text-yellow-800';
    }
  };

  const isOverdue = (dueDate: string) => {
    return new Date(dueDate) < new Date();
  };

  const monthNames = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header Executivo */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Calendário Fiscal Brasileiro</h1>
            <p className="text-gray-600 mt-2">
              Obrigações acessórias automáticas e compliance
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              {[2023, 2024, 2025, 2026].map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
            <button
              onClick={handleRunValidation}
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
            >
              Executar Validação
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard de Compliance */}
      {complianceDashboard && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Bell className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Próximas Obrigações</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {complianceDashboard.upcoming_obligations}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Períodos Abertos</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {complianceDashboard.open_periods}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CheckCircle className={`h-8 w-8 ${complianceDashboard.compliance_score >= 90 ? 'text-green-600' : 'text-yellow-600'}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Score Compliance</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {complianceDashboard.compliance_score}%
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <AlertTriangle className={`h-8 w-8 ${complianceDashboard.critical_issues > 0 ? 'text-red-600' : 'text-green-600'}`} />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Issues Críticos</p>
                <p className="text-2xl font-semibold text-gray-900">
                  {complianceDashboard.critical_issues}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Calendário Mensal */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {fiscalCalendar.map((monthData, index) => {
          const monthName = monthNames[index];
          const hasObligations = monthData.obligations.length > 0;
          
          return (
            <div key={monthData.month} className="bg-white rounded-lg shadow">
              <div className="px-6 py-4 border-b border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900">{monthName} {selectedYear}</h3>
                <p className="text-sm text-gray-600">
                  {monthData.obligations.length} obrigação(ões)
                </p>
              </div>
              
              <div className="p-6">
                {hasObligations ? (
                  <div className="space-y-3">
                    {monthData.obligations.map((obligation, obligationIndex) => {
                      const isObligationOverdue = isOverdue(obligation.due_date);
                      
                      return (
                        <div 
                          key={obligationIndex}
                          className={`p-3 rounded-lg border ${
                            isObligationOverdue 
                              ? 'border-red-200 bg-red-50' 
                              : 'border-gray-200 bg-gray-50'
                          }`}
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <h4 className="text-sm font-medium text-gray-900">
                                {obligation.name}
                              </h4>
                              <p className="text-xs text-gray-500 mt-1">
                                Vencimento: {new Date(obligation.due_date).toLocaleDateString('pt-BR')}
                              </p>
                              {obligation.auto_generate && (
                                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 mt-2">
                                  <FileText className="w-3 h-3 mr-1" />
                                  Auto-geração
                                </span>
                              )}
                            </div>
                            <div className="ml-2">
                              {isObligationOverdue ? (
                                <AlertTriangle className="w-4 h-4 text-red-600" />
                              ) : (
                                <Clock className="w-4 h-4 text-yellow-600" />
                              )}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="text-center py-6">
                    <Calendar className="mx-auto h-8 w-8 text-gray-400" />
                    <p className="mt-2 text-sm text-gray-500">
                      Nenhuma obrigação neste mês
                    </p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default FiscalCalendar;
