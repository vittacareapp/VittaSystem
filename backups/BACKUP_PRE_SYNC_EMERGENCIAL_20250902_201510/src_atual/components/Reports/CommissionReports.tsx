import React, { useState, useEffect } from 'react';
import { Search, Download, DollarSign, Calendar, User, TrendingUp, FileText } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface CommissionReport {
  id: string;
  professional_id: string;
  professional_name: string;
  report_month: number;
  report_year: number;
  total_services: number;
  total_revenue: number;
  total_commission: number;
  commission_rate: number;
  payment_status: string;
  payment_date?: string;
}

export default function CommissionReports() {
  const [reports, setReports] = useState<CommissionReport[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProfessional, setSelectedProfessional] = useState('ALL');
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (professionals.length > 0) {
      loadReports();
    }
  }, [selectedProfessional, selectedMonth, selectedYear, professionals]);

  const loadData = async () => {
    try {
      setLoading(true);
      const professionalsData = await FinancialService.getProfessionals();
      setProfessionals(professionalsData);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadReports = async () => {
    try {
      const data = await FinancialService.getCommissionReports(
        selectedProfessional === 'ALL' ? undefined : selectedProfessional,
        selectedMonth,
        selectedYear
      );
      setReports(data);
    } catch (error) {
      console.error('Erro ao carregar relatórios:', error);
    }
  };

  const generateReport = async (professionalId: string) => {
    try {
      await FinancialService.generateCommissionReport(
        professionalId,
        selectedMonth,
        selectedYear
      );
      await loadReports();
    } catch (error) {
      console.error('Erro ao gerar relatório:', error);
    }
  };

  const markAsPaid = async (reportId: string) => {
    try {
      await FinancialService.markCommissionAsPaid(reportId);
      await loadReports();
    } catch (error) {
      console.error('Erro ao marcar como pago:', error);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'paid':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'cancelled':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'pending': return 'Pendente';
      case 'paid': return 'Pago';
      case 'cancelled': return 'Cancelado';
      default: return status;
    }
  };

  const months = [
    'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
    'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'
  ];

  const years = Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i);

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Relatórios de Comissão</h2>
            <p className="text-gray-600">Controle de comissões por profissional e período</p>
          </div>
          <button 
            onClick={() => {
              if (selectedProfessional !== 'ALL') {
                generateReport(selectedProfessional);
              } else {
                alert('Selecione um profissional específico para gerar o relatório');
              }
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <FileText className="h-5 w-5" />
            <span>Gerar Relatório</span>
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Profissional
            </label>
            <select
              value={selectedProfessional}
              onChange={(e) => setSelectedProfessional(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Profissionais</option>
              {professionals.map(prof => (
                <option key={prof.id} value={prof.id}>
                  {prof.first_name} {prof.last_name}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Mês
            </label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {months.map((month, index) => (
                <option key={index} value={index + 1}>{month}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Ano
            </label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Relatórios</h3>
          <p className="text-2xl font-bold text-gray-900">{reports.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Comissões Pendentes</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {formatCurrency(reports.filter(r => r.payment_status === 'pending').reduce((acc, r) => acc + r.total_commission, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Comissões Pagas</h3>
          <p className="text-2xl font-bold text-green-600">
            {formatCurrency(reports.filter(r => r.payment_status === 'paid').reduce((acc, r) => acc + r.total_commission, 0))}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Receita Total</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(reports.reduce((acc, r) => acc + r.total_revenue, 0))}
          </p>
        </div>
      </div>

      {/* Tabela de relatórios */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Profissional</th>
                <th className="text-left p-4 font-semibold text-gray-900">Período</th>
                <th className="text-left p-4 font-semibold text-gray-900">Serviços</th>
                <th className="text-left p-4 font-semibold text-gray-900">Receita</th>
                <th className="text-left p-4 font-semibold text-gray-900">Taxa Média</th>
                <th className="text-left p-4 font-semibold text-gray-900">Comissão</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {reports.map((report) => (
                <tr key={report.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div className="flex items-center space-x-3">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <User className="h-5 w-5 text-blue-600" />
                      </div>
                      <span className="font-medium text-gray-900">{report.professional_name}</span>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">
                      {months[report.report_month - 1]} {report.report_year}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-gray-900">{report.total_services}</span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-blue-600">
                      {formatCurrency(report.total_revenue)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">{report.commission_rate.toFixed(1)}%</span>
                  </td>
                  <td className="p-4">
                    <span className="font-semibold text-green-600">
                      {formatCurrency(report.total_commission)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(report.payment_status)}`}>
                      {getStatusText(report.payment_status)}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {/* Ver detalhes */}}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Ver Detalhes"
                      >
                        <FileText className="h-4 w-4" />
                      </button>
                      
                      {report.payment_status === 'pending' && (
                        <button 
                          onClick={() => markAsPaid(report.id)}
                          className="text-green-600 hover:text-green-800 p-1"
                          title="Marcar como Pago"
                        >
                          <DollarSign className="h-4 w-4" />
                        </button>
                      )}
                      
                      <button 
                        onClick={() => {/* Exportar */}}
                        className="text-purple-600 hover:text-purple-800 p-1"
                        title="Exportar"
                      >
                        <Download className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {reports.length === 0 && !loading && (
        <div className="text-center py-12">
          <DollarSign className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum relatório encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            Selecione um profissional e período para gerar relatórios de comissão
          </p>
        </div>
      )}
    </div>
  );
}