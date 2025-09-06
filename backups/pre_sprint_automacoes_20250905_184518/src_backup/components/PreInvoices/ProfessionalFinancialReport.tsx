import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar,
  User,
  DollarSign,
  TrendingUp,
  TrendingDown,
  FileText,
  Download,
  Filter,
  BarChart3,
  PieChart,
  Users,
  Receipt,
  Clock,
  Target,
  AlertCircle,
  Printer,
  Mail,
  Share2
} from 'lucide-react';
import { financialReportService } from '../../services/financialReportService';
import { preInvoiceService } from '../../services/preInvoiceService';
import type { 
  ProfessionalFinancialSummary,
  ExportOptions 
} from '../../types/preInvoices';

interface ProfessionalFinancialReportProps {
  userId: string;
  tenantId: string;
  professionalId?: string; // Se não especificado, mostra seletor
  className?: string;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  specialty_type: string;
}

interface ReportFilters {
  professionalId: string;
  periodStart: string;
  periodEnd: string;
  format: 'summary' | 'detailed';
  compareWithPrevious: boolean;
}

export const ProfessionalFinancialReport: React.FC<ProfessionalFinancialReportProps> = ({
  userId,
  tenantId,
  professionalId,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [reportData, setReportData] = useState<ProfessionalFinancialSummary | null>(null);
  const [comparisonData, setComparisonData] = useState<ProfessionalFinancialSummary | null>(null);
  const [showFilters, setShowFilters] = useState(false);
  const [showExportOptions, setShowExportOptions] = useState(false);
  const [exporting, setExporting] = useState(false);

  // Default to current month
  const currentDate = new Date();
  const defaultStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1).toISOString().split('T')[0];
  const defaultEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).toISOString().split('T')[0];

  const [filters, setFilters] = useState<ReportFilters>({
    professionalId: professionalId || '',
    periodStart: defaultStart,
    periodEnd: defaultEnd,
    format: 'detailed',
    compareWithPrevious: true
  });

  const [exportOptions, setExportOptions] = useState<ExportOptions>({
    format: 'pdf',
    include_items: true,
    include_history: true,
    date_range: {
      start: filters.periodStart,
      end: filters.periodEnd
    }
  });

  useEffect(() => {
    loadProfessionals();
  }, []);

  useEffect(() => {
    if (filters.professionalId) {
      loadReportData();
    }
  }, [filters]);

  const loadProfessionals = async () => {
    try {
      // Mock professionals for now
      const mockProfessionals = [
        { id: '1', first_name: 'Profissional', last_name: 'Odonto 1A', email: 'odonto1a@clinica.com', specialty_type: 'odontologia' },
        { id: '2', first_name: 'Profissional', last_name: 'Médico 1A', email: 'medico1a@clinica.com', specialty_type: 'medicina' }
      ];
      setProfessionals(mockProfessionals);
      
      // Auto-select first professional if not specified
      if (!professionalId && mockProfessionals.length > 0) {
        setFilters(prev => ({ ...prev, professionalId: mockProfessionals[0].id }));
      }
    } catch (err) {
      console.error('Erro ao carregar profissionais:', err);
      setError('Erro ao carregar lista de profissionais');
    }
  };

  const loadReportData = useCallback(async () => {
    if (!filters.professionalId) return;

    try {
      setLoading(true);
      setError(null);

      // Load main report data
      const report = await financialReportService.generateProfessionalReport(
        filters.professionalId,
        filters.periodStart,
        filters.periodEnd,
        filters.format,
        tenantId
      );
      setReportData(report);

      // Load comparison data if requested
      if (filters.compareWithPrevious) {
        const periodLength = new Date(filters.periodEnd).getTime() - new Date(filters.periodStart).getTime();
        const previousEnd = new Date(filters.periodStart);
        previousEnd.setTime(previousEnd.getTime() - 1);
        const previousStart = new Date(previousEnd);
        previousStart.setTime(previousStart.getTime() - periodLength);

        try {
          const comparison = await financialReportService.generateProfessionalReport(
            filters.professionalId,
            previousStart.toISOString().split('T')[0],
            previousEnd.toISOString().split('T')[0],
            'summary',
            tenantId
          );
          setComparisonData(comparison);
        } catch {
          // Ignore comparison errors
          setComparisonData(null);
        }
      } else {
        setComparisonData(null);
      }

    } catch (err) {
      console.error('Erro ao carregar relatório:', err);
      setError(err instanceof Error ? err.message : 'Erro ao gerar relatório');
    } finally {
      setLoading(false);
    }
  }, [filters, tenantId]);

  const handleExport = async (format: ExportOptions['format']) => {
    if (!reportData) return;

    try {
      setExporting(true);
      
      const options: ExportOptions = {
        ...exportOptions,
        format,
        date_range: {
          start: filters.periodStart,
          end: filters.periodEnd
        },
        professional_ids: [filters.professionalId]
      };

      switch (format) {
        case 'pdf':
          const pdfBlob = await financialReportService.exportToPDF(reportData, 'professional_report');
          downloadBlob(pdfBlob, `relatorio_${reportData.professional_name}_${filters.periodStart}_${filters.periodEnd}.pdf`);
          break;
        case 'excel':
          const excelBlob = await financialReportService.exportToExcel(reportData, 'professional_report');
          downloadBlob(excelBlob, `relatorio_${reportData.professional_name}_${filters.periodStart}_${filters.periodEnd}.xlsx`);
          break;
        case 'csv':
          const csvData = financialReportService.exportToCSV(
            [reportData],
            ['professional_name', 'period.start', 'period.end', 'financial.gross_revenue', 'financial.total_retained', 'financial.net_revenue']
          );
          downloadText(csvData, `relatorio_${reportData.professional_name}_${filters.periodStart}_${filters.periodEnd}.csv`);
          break;
      }
    } catch (err) {
      console.error('Erro ao exportar:', err);
      setError('Erro ao exportar relatório');
    } finally {
      setExporting(false);
      setShowExportOptions(false);
    }
  };

  const downloadBlob = (blob: Blob, filename: string) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.style.display = 'none';
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    window.URL.revokeObjectURL(url);
    document.body.removeChild(a);
  };

  const downloadText = (text: string, filename: string) => {
    const blob = new Blob([text], { type: 'text/plain' });
    downloadBlob(blob, filename);
  };

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string): string => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatPercentage = (value: number): string => {
    return `${value.toFixed(1)}%`;
  };

  const calculateGrowthRate = (current: number, previous: number): number => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return ((current - previous) / previous) * 100;
  };

  const selectedProfessional = professionals.find(p => p.id === filters.professionalId);

  if (loading) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-80 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-lg"></div>
            ))}
          </div>
          <div className="h-64 bg-gray-200 rounded-lg"></div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <h3 className="text-lg font-medium text-red-800">Erro ao gerar relatório</h3>
          </div>
          <p className="mt-2 text-red-700">{error}</p>
          <button
            onClick={loadReportData}
            className="mt-4 bg-red-100 hover:bg-red-200 text-red-800 px-4 py-2 rounded-lg transition-colors"
          >
            Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  if (!reportData) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="text-center py-12">
          <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">Selecione os parâmetros</h3>
          <p className="text-gray-500">Configure os filtros para gerar o relatório financeiro.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-8 ${className}`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Relatório Financeiro</h1>
          <p className="text-gray-600 mt-1">
            {selectedProfessional?.first_name} {selectedProfessional?.last_name}
            <span className="mx-2">•</span>
            {formatDate(filters.periodStart)} - {formatDate(filters.periodEnd)}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
              showFilters ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </button>
          <button
            onClick={() => setShowExportOptions(!showExportOptions)}
            className="border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors flex items-center"
          >
            <Download className="h-4 w-4 mr-2" />
            Exportar
          </button>
        </div>
      </div>

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Configurar Relatório</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {!professionalId && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Profissional
                </label>
                <select
                  value={filters.professionalId}
                  onChange={(e) => setFilters({ ...filters, professionalId: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-3 py-2"
                >
                  <option value="">Selecione...</option>
                  {professionals.map(prof => (
                    <option key={prof.id} value={prof.id}>
                      {prof.first_name} {prof.last_name}
                    </option>
                  ))}
                </select>
              </div>
            )}
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Início
              </label>
              <input
                type="date"
                value={filters.periodStart}
                onChange={(e) => setFilters({ ...filters, periodStart: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data Fim
              </label>
              <input
                type="date"
                value={filters.periodEnd}
                onChange={(e) => setFilters({ ...filters, periodEnd: e.target.value })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Formato
              </label>
              <select
                value={filters.format}
                onChange={(e) => setFilters({ ...filters, format: e.target.value as any })}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="summary">Resumo</option>
                <option value="detailed">Detalhado</option>
              </select>
            </div>
          </div>
          
          <div className="mt-4">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={filters.compareWithPrevious}
                onChange={(e) => setFilters({ ...filters, compareWithPrevious: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Comparar com período anterior</span>
            </label>
          </div>
        </div>
      )}

      {/* Export Options */}
      {showExportOptions && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Exportar Relatório</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <button
              onClick={() => handleExport('pdf')}
              disabled={exporting}
              className="flex items-center justify-center px-4 py-3 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
            >
              <FileText className="h-5 w-5 mr-2" />
              {exporting ? 'Exportando...' : 'PDF'}
            </button>
            <button
              onClick={() => handleExport('excel')}
              disabled={exporting}
              className="flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors disabled:opacity-50"
            >
              <BarChart3 className="h-5 w-5 mr-2" />
              {exporting ? 'Exportando...' : 'Excel'}
            </button>
            <button
              onClick={() => handleExport('csv')}
              disabled={exporting}
              className="flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50"
            >
              <Download className="h-5 w-5 mr-2" />
              {exporting ? 'Exportando...' : 'CSV'}
            </button>
          </div>
          
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={exportOptions.include_items}
                onChange={(e) => setExportOptions({ ...exportOptions, include_items: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Incluir detalhes dos serviços</span>
            </label>
            <label className="flex items-center">
              <input
                type="checkbox"
                checked={exportOptions.include_history}
                onChange={(e) => setExportOptions({ ...exportOptions, include_history: e.target.checked })}
                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              />
              <span className="ml-2 text-sm text-gray-700">Incluir histórico de aprovações</span>
            </label>
          </div>
        </div>
      )}

      {/* KPIs */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Bruta</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(reportData.financial.gross_revenue)}
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <DollarSign className="h-6 w-6 text-green-600" />
            </div>
          </div>
          {comparisonData && (
            <div className="flex items-center mt-4">
              {calculateGrowthRate(reportData.financial.gross_revenue, comparisonData.financial.gross_revenue) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                calculateGrowthRate(reportData.financial.gross_revenue, comparisonData.financial.gross_revenue) >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {formatPercentage(calculateGrowthRate(reportData.financial.gross_revenue, comparisonData.financial.gross_revenue))}
              </span>
              <span className="text-sm text-gray-500 ml-1">vs período anterior</span>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Retido</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(reportData.financial.total_retained)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Receipt className="h-6 w-6 text-blue-600" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              Média: {formatPercentage(reportData.financial.average_retention_percentage)}
            </p>
          </div>
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Receita Líquida</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {formatCurrency(reportData.financial.net_revenue)}
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <Target className="h-6 w-6 text-purple-600" />
            </div>
          </div>
          {comparisonData && (
            <div className="flex items-center mt-4">
              {calculateGrowthRate(reportData.financial.net_revenue, comparisonData.financial.net_revenue) >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500 mr-1" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500 mr-1" />
              )}
              <span className={`text-sm font-medium ${
                calculateGrowthRate(reportData.financial.net_revenue, comparisonData.financial.net_revenue) >= 0 ? 'text-green-500' : 'text-red-500'
              }`}>
                {formatPercentage(calculateGrowthRate(reportData.financial.net_revenue, comparisonData.financial.net_revenue))}
              </span>
              <span className="text-sm text-gray-500 ml-1">vs período anterior</span>
            </div>
          )}
        </div>

        <div className="bg-white p-6 rounded-lg shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Atendimentos</p>
              <p className="text-2xl font-bold text-gray-900 mt-1">
                {reportData.services.total_appointments}
              </p>
            </div>
            <div className="p-3 bg-orange-100 rounded-full">
              <Users className="h-6 w-6 text-orange-600" />
            </div>
          </div>
          <div className="mt-4">
            <p className="text-sm text-gray-600">
              {reportData.services.unique_patients} pacientes únicos
            </p>
          </div>
        </div>
      </div>

      {/* Charts and Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Pre-invoices Status */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Status das Pré-faturas</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-400 rounded-full mr-3"></div>
                <span className="text-sm font-medium text-gray-900">Rascunho</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900">{reportData.pre_invoices.draft_count}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-400 rounded-full mr-3"></div>
                <span className="text-sm font-medium text-gray-900">Pendente</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900">{reportData.pre_invoices.pending_count}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-400 rounded-full mr-3"></div>
                <span className="text-sm font-medium text-gray-900">Aprovada</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900">{reportData.pre_invoices.approved_count}</span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-purple-400 rounded-full mr-3"></div>
                <span className="text-sm font-medium text-gray-900">Paga</span>
              </div>
              <div className="text-right">
                <span className="text-lg font-bold text-gray-900">{reportData.pre_invoices.paid_count}</span>
              </div>
            </div>
            
            {reportData.pre_invoices.rejected_count > 0 && (
              <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                <div className="flex items-center">
                  <div className="w-3 h-3 bg-red-400 rounded-full mr-3"></div>
                  <span className="text-sm font-medium text-gray-900">Rejeitada</span>
                </div>
                <div className="text-right">
                  <span className="text-lg font-bold text-gray-900">{reportData.pre_invoices.rejected_count}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Payment Status */}
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Status de Pagamentos</h3>
          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">Total Pago</span>
                <span className="text-lg font-bold text-green-600">
                  {formatCurrency(reportData.payments.total_paid)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(100, (reportData.payments.total_paid / (reportData.payments.total_paid + reportData.payments.pending_payment + reportData.payments.overdue_payment)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-600">Pendente</span>
                <span className="text-lg font-bold text-yellow-600">
                  {formatCurrency(reportData.payments.pending_payment)}
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full" 
                  style={{ 
                    width: `${Math.min(100, (reportData.payments.pending_payment / (reportData.payments.total_paid + reportData.payments.pending_payment + reportData.payments.overdue_payment)) * 100)}%` 
                  }}
                ></div>
              </div>
            </div>

            {reportData.payments.overdue_payment > 0 && (
              <div>
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-gray-600">Em Atraso</span>
                  <span className="text-lg font-bold text-red-600">
                    {formatCurrency(reportData.payments.overdue_payment)}
                  </span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-2">
                  <div 
                    className="bg-red-500 h-2 rounded-full" 
                    style={{ 
                      width: `${Math.min(100, (reportData.payments.overdue_payment / (reportData.payments.total_paid + reportData.payments.pending_payment + reportData.payments.overdue_payment)) * 100)}%` 
                    }}
                  ></div>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-gray-200">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 text-gray-400 mr-2" />
                  <span className="text-sm text-gray-600">Tempo Médio de Pagamento</span>
                </div>
                <span className="text-lg font-medium text-gray-900">
                  {reportData.payments.average_payment_time_days.toFixed(1)} dias
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Additional Info */}
      <div className="bg-white rounded-lg shadow-sm border p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Resumo do Período</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 rounded-lg">
            <div className="text-2xl font-bold text-blue-600">
              {reportData.services.total_services}
            </div>
            <div className="text-sm text-blue-700 mt-1">Total de Serviços</div>
          </div>
          
          <div className="text-center p-4 bg-green-50 rounded-lg">
            <div className="text-2xl font-bold text-green-600">
              {reportData.services.unique_patients}
            </div>
            <div className="text-sm text-green-700 mt-1">Pacientes Únicos</div>
          </div>
          
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <div className="text-2xl font-bold text-purple-600">
              {reportData.pre_invoices.total_count}
            </div>
            <div className="text-sm text-purple-700 mt-1">Pré-faturas Geradas</div>
          </div>
        </div>
        
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <p className="text-sm text-gray-600">
            <strong>Período:</strong> {formatDate(reportData.period.start)} - {formatDate(reportData.period.end)}
          </p>
          <p className="text-sm text-gray-600 mt-1">
            <strong>Percentual médio de retenção:</strong> {formatPercentage(reportData.financial.average_retention_percentage)}
          </p>
        </div>
      </div>
    </div>
  );
};
