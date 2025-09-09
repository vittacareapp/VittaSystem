import React, { useState, useEffect } from 'react';
import { 
  Users, Calendar, TrendingUp, TrendingDown, Package, Smile, Stethoscope, 
  Heart, DollarSign, Clock, AlertTriangle, CheckCircle, Award, Target,
  UserCheck, UserX, FileText, BarChart3
} from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface ClinicalMetrics {
  // Pacientes
  totalPatients: number;
  activePatients: number;
  newPatientsThisMonth: number;
  patientsGrowthRate: number;
  
  // Agendamentos
  todayAppointments: number;
  weekAppointments: number;
  monthAppointments: number;
  appointmentGrowthRate: number;
  cancelledAppointments: number;
  
  // Performance Profissionais
  professionalPerformance: Array<{
    id: string;
    name: string;
    appointmentsCount: number;
    revenue: number;
    averageRating: number;
    cancellationRate: number;
  }>;
  
  // Serviços
  topServices: Array<{
    name: string;
    count: number;
    revenue: number;
  }>;
  
  // Clientes Top
  topClients: Array<{
    name: string;
    totalSpent: number;
    appointmentsCount: number;
  }>;
  
  // Onboarding
  incompleteOnboarding: number;
  patientsWithoutContracts: number;
  
  // Próteses e Ortodontia
  prosthesesRequested: number;
  prosthesesDelivered: number;
  orthodonticPatients: number;
  
  // Orçamentos
  quotesWon: number;
  quotesLost: number;
  quotesWonValue: number;
  quotesLostValue: number;
}

export default function ModernClinicalDashboard() {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<ClinicalMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('current_month');

  useEffect(() => {
    loadClinicalMetrics();
  }, [selectedPeriod]);

  const loadClinicalMetrics = async () => {
    try {
      setLoading(true);
      
      const today = new Date();
      const thisMonth = today.toISOString().slice(0, 7); // YYYY-MM
      const lastMonth = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().slice(0, 7);
      const todayStr = today.toISOString().split('T')[0];
      
      // Buscar dados em paralelo
      const [
        patientsData,
        appointmentsData,
        prosthesesData,
        orthodonticData,
        quotesData,
        servicesData
      ] = await Promise.all([
        // Pacientes
        supabase
          .from('patients')
          .select('id, created_at, status')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001'),
        
        // Agendamentos
        supabase
          .from('appointments')
          .select(`
            id, start_time, status, price, dentist_id,
            patients!inner(first_name, last_name),
            services(name, clinic_price)
          `)
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001'),
        
        // Próteses
        supabase
          .from('prostheses')
          .select('id, status, created_at')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001'),
        
        // Ortodontia
        supabase
          .from('orthodontic_treatments')
          .select('id, status, created_at')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001'),
        
        // Orçamentos (quotes)
        supabase
          .from('quotes')
          .select('id, status, total_amount, created_at')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001'),
        
        // Serviços mais vendidos
        supabase
          .from('appointments')
          .select(`
            services!inner(name, clinic_price),
            status
          `)
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
          .eq('status', 'completed')
      ]);

      const patients = patientsData.data || [];
      const appointments = appointmentsData.data || [];
      const prostheses = prosthesesData.data || [];
      const orthodontic = orthodonticData.data || [];
      const quotes = quotesData.data || [];
      const serviceAppointments = servicesData.data || [];

      // Calcular métricas
      const totalPatients = patients.length;
      const activePatients = patients.filter(p => p.status === 'active').length;
      const newPatientsThisMonth = patients.filter(p => 
        p.created_at.startsWith(thisMonth)
      ).length;
      const newPatientsLastMonth = patients.filter(p => 
        p.created_at.startsWith(lastMonth)
      ).length;
      const patientsGrowthRate = newPatientsLastMonth > 0 
        ? ((newPatientsThisMonth - newPatientsLastMonth) / newPatientsLastMonth) * 100 
        : 0;

      // Agendamentos
      const todayAppointments = appointments.filter(a => 
        a.start_time?.startsWith(todayStr)
      ).length;
      
      const weekStart = new Date(today);
      weekStart.setDate(today.getDate() - today.getDay());
      const weekAppointments = appointments.filter(a => {
        const aptDate = new Date(a.start_time);
        return aptDate >= weekStart;
      }).length;

      const monthAppointments = appointments.filter(a => 
        a.start_time?.startsWith(thisMonth)
      ).length;
      const lastMonthAppointments = appointments.filter(a => 
        a.start_time?.startsWith(lastMonth)
      ).length;
      const appointmentGrowthRate = lastMonthAppointments > 0 
        ? ((monthAppointments - lastMonthAppointments) / lastMonthAppointments) * 100 
        : 0;

      const cancelledAppointments = appointments.filter(a => a.status === 'cancelled').length;

      // Top 10 serviços mais vendidos
      const serviceStats = {};
      serviceAppointments.forEach(apt => {
        const serviceName = apt.services?.name || 'Serviço não especificado';
        const price = apt.services?.clinic_price || 0;
        
        if (!serviceStats[serviceName]) {
          serviceStats[serviceName] = { count: 0, revenue: 0 };
        }
        serviceStats[serviceName].count++;
        serviceStats[serviceName].revenue += price;
      });

      const topServices = Object.entries(serviceStats)
        .map(([name, stats]: [string, any]) => ({
          name,
          count: stats.count,
          revenue: stats.revenue
        }))
        .sort((a, b) => b.count - a.count)
        .slice(0, 10);

      // Clientes que mais gastaram
      const clientStats = {};
      appointments
        .filter(apt => apt.status === 'completed' && apt.price)
        .forEach(apt => {
          const clientName = `${apt.patients?.first_name} ${apt.patients?.last_name}`;
          if (!clientStats[clientName]) {
            clientStats[clientName] = { totalSpent: 0, appointmentsCount: 0 };
          }
          clientStats[clientName].totalSpent += apt.price || 0;
          clientStats[clientName].appointmentsCount++;
        });

      const topClients = Object.entries(clientStats)
        .map(([name, stats]: [string, any]) => ({
          name,
          totalSpent: stats.totalSpent,
          appointmentsCount: stats.appointmentsCount
        }))
        .sort((a, b) => b.totalSpent - a.totalSpent)
        .slice(0, 10);

      // Performance dos profissionais
      const professionalStats = {};
      appointments.forEach(apt => {
        const profId = apt.dentist_id;
        if (!professionalStats[profId]) {
          professionalStats[profId] = {
            appointmentsCount: 0,
            revenue: 0,
            cancelled: 0
          };
        }
        professionalStats[profId].appointmentsCount++;
        if (apt.status === 'completed') {
          professionalStats[profId].revenue += apt.price || 0;
        }
        if (apt.status === 'cancelled') {
          professionalStats[profId].cancelled++;
        }
      });

      // Buscar nomes dos profissionais
      const professionalIds = Object.keys(professionalStats);
      const { data: professionalsData } = await supabase
        .from('profiles')
        .select('id, first_name, last_name')
        .in('id', professionalIds);

      const professionalPerformance = professionalIds.map(id => {
        const stats = professionalStats[id];
        const professional = professionalsData?.find(p => p.id === id);
        const cancellationRate = stats.appointmentsCount > 0 
          ? (stats.cancelled / stats.appointmentsCount) * 100 
          : 0;

        return {
          id,
          name: professional ? `${professional.first_name} ${professional.last_name}` : 'N/A',
          appointmentsCount: stats.appointmentsCount,
          revenue: stats.revenue,
          averageRating: 4.5, // Mock - implementar sistema de avaliação
          cancellationRate
        };
      }).sort((a, b) => b.revenue - a.revenue);

      // Orçamentos
      const quotesWon = quotes.filter(q => q.status === 'accepted').length;
      const quotesLost = quotes.filter(q => q.status === 'rejected').length;
      const quotesWonValue = quotes
        .filter(q => q.status === 'accepted')
        .reduce((sum, q) => sum + (q.total_amount || 0), 0);
      const quotesLostValue = quotes
        .filter(q => q.status === 'rejected')
        .reduce((sum, q) => sum + (q.total_amount || 0), 0);

      // Próteses
      const prosthesesRequested = prostheses.filter(p => 
        ['ordered', 'in_production', 'delivered'].includes(p.status)
      ).length;
      const prosthesesDelivered = prostheses.filter(p => p.status === 'delivered').length;

      // Ortodontia
      const orthodonticPatients = orthodontic.filter(t => t.status === 'active').length;

      // Onboarding incompleto (mock - implementar wizard tracking)
      const incompleteOnboarding = Math.floor(totalPatients * 0.15); // 15% estimado
      const patientsWithoutContracts = Math.floor(totalPatients * 0.08); // 8% estimado

      setMetrics({
        totalPatients,
        activePatients,
        newPatientsThisMonth,
        patientsGrowthRate,
        todayAppointments,
        weekAppointments,
        monthAppointments,
        appointmentGrowthRate,
        cancelledAppointments,
        professionalPerformance,
        topServices,
        topClients,
        incompleteOnboarding,
        patientsWithoutContracts,
        prosthesesRequested,
        prosthesesDelivered,
        orthodonticPatients,
        quotesWon,
        quotesLost,
        quotesWonValue,
        quotesLostValue
      });

      console.log('✅ Métricas clínicas calculadas:', {
        totalPatients,
        todayAppointments,
        topServices: topServices.length,
        topClients: topClients.length,
        professionalPerformance: professionalPerformance.length
      });

    } catch (error) {
      console.error('Erro ao carregar métricas clínicas:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatPercentage = (value: number) => {
    return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!metrics) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="text-center py-12">
          <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-300" />
          <p className="text-gray-600">Erro ao carregar métricas clínicas</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-emerald-100 p-3 rounded-xl">
            <BarChart3 className="h-8 w-8 text-emerald-600" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Dashboard de Gestão Clínica</h1>
            <p className="text-gray-600">Performance, crescimento e métricas operacionais</p>
          </div>
        </div>
      </div>

      {/* KPIs Principais */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Pacientes Ativos</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.activePatients}</p>
              <p className="text-xs text-gray-500">Total: {metrics.totalPatients}</p>
            </div>
            <Users className="h-8 w-8 text-blue-600" />
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="ml-1 text-sm text-green-600">
              {formatPercentage(metrics.patientsGrowthRate)} este mês
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Agendamentos Hoje</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.todayAppointments}</p>
              <p className="text-xs text-gray-500">Esta semana: {metrics.weekAppointments}</p>
            </div>
            <Calendar className="h-8 w-8 text-green-600" />
          </div>
          <div className="mt-4 flex items-center">
            <TrendingUp className="h-4 w-4 text-green-500" />
            <span className="ml-1 text-sm text-green-600">
              {formatPercentage(metrics.appointmentGrowthRate)} vs mês anterior
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Próteses</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.prosthesesDelivered}</p>
              <p className="text-xs text-gray-500">Solicitadas: {metrics.prosthesesRequested}</p>
            </div>
            <Package className="h-8 w-8 text-purple-600" />
          </div>
          <div className="mt-4 flex items-center">
            <CheckCircle className="h-4 w-4 text-green-500" />
            <span className="ml-1 text-sm text-green-600">
              {metrics.prosthesesRequested > 0 
                ? Math.round((metrics.prosthesesDelivered / metrics.prosthesesRequested) * 100)
                : 0}% entregues
            </span>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Ortodontia</p>
              <p className="text-2xl font-bold text-gray-900">{metrics.orthodonticPatients}</p>
              <p className="text-xs text-gray-500">Pacientes ativos</p>
            </div>
            <Smile className="h-8 w-8 text-orange-600" />
          </div>
        </div>
      </div>

      {/* Performance dos Profissionais */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Performance dos Profissionais</h3>
            <p className="text-sm text-gray-600">Ranking por faturamento</p>
          </div>
          <div className="p-6">
            <div className="space-y-4">
              {metrics.professionalPerformance.slice(0, 5).map((prof, index) => (
                <div key={prof.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                      index === 0 ? 'bg-yellow-500' : 
                      index === 1 ? 'bg-gray-400' : 
                      index === 2 ? 'bg-orange-500' : 'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{prof.name}</p>
                      <p className="text-xs text-gray-600">{prof.appointmentsCount} consultas</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">{formatCurrency(prof.revenue)}</p>
                    <p className="text-xs text-gray-600">
                      {prof.cancellationRate.toFixed(1)}% cancelamento
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Top 10 Serviços</h3>
            <p className="text-sm text-gray-600">Mais vendidos este mês</p>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {metrics.topServices.map((service, index) => (
                <div key={service.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-blue-100 rounded text-blue-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{service.name}</p>
                      <p className="text-xs text-gray-600">{service.count} vendas</p>
                    </div>
                  </div>
                  <p className="font-semibold text-gray-900">{formatCurrency(service.revenue)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Alertas e Ações Necessárias */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Alertas de Gestão</h3>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center space-x-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertTriangle className="h-5 w-5 text-yellow-600" />
              <div>
                <p className="font-medium text-yellow-800">Onboarding Incompleto</p>
                <p className="text-sm text-yellow-700">{metrics.incompleteOnboarding} pacientes</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-red-50 border border-red-200 rounded-lg">
              <UserX className="h-5 w-5 text-red-600" />
              <div>
                <p className="font-medium text-red-800">Sem Contratos</p>
                <p className="text-sm text-red-700">{metrics.patientsWithoutContracts} pacientes</p>
              </div>
            </div>

            <div className="flex items-center space-x-3 p-3 bg-orange-50 border border-orange-200 rounded-lg">
              <Calendar className="h-5 w-5 text-orange-600" />
              <div>
                <p className="font-medium text-orange-800">Cancelamentos</p>
                <p className="text-sm text-orange-700">{metrics.cancelledAppointments} este mês</p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Clientes VIP</h3>
            <p className="text-sm text-gray-600">Maiores gastos</p>
          </div>
          <div className="p-6">
            <div className="space-y-3">
              {metrics.topClients.slice(0, 5).map((client, index) => (
                <div key={client.name} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-green-100 rounded text-green-600 text-xs font-bold flex items-center justify-center">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{client.name}</p>
                      <p className="text-xs text-gray-600">{client.appointmentsCount} consultas</p>
                    </div>
                  </div>
                  <p className="font-semibold text-green-600">{formatCurrency(client.totalSpent)}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Orçamentos</h3>
            <p className="text-sm text-gray-600">Conversão de vendas</p>
          </div>
          <div className="p-6 space-y-4">
            <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="font-medium text-green-800">Ganhos</span>
              </div>
              <div className="text-right">
                <p className="font-semibold text-green-800">{metrics.quotesWon}</p>
                <p className="text-xs text-green-700">{formatCurrency(metrics.quotesWonValue)}</p>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
              <div className="flex items-center space-x-2">
                <UserX className="h-5 w-5 text-red-600" />
                <span className="font-medium text-red-800">Perdidos</span>
              </div>
              <div className="text-right">
                <p className="font-semibold text-red-800">{metrics.quotesLost}</p>
                <p className="text-xs text-red-700">{formatCurrency(metrics.quotesLostValue)}</p>
              </div>
            </div>

            <div className="text-center pt-2 border-t">
              <p className="text-sm text-gray-600">Taxa de Conversão</p>
              <p className="text-lg font-bold text-gray-900">
                {metrics.quotesWon + metrics.quotesLost > 0 
                  ? Math.round((metrics.quotesWon / (metrics.quotesWon + metrics.quotesLost)) * 100)
                  : 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Estatísticas Mensais */}
      <div className="bg-white rounded-xl shadow-sm border mb-6">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Estatísticas do Mês</h3>
          <p className="text-sm text-gray-600">Resumo operacional detalhado</p>
        </div>
        <div className="p-6">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-600">{metrics.monthAppointments}</p>
              <p className="text-sm text-gray-600">Consultas/Mês</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-green-600">{metrics.newPatientsThisMonth}</p>
              <p className="text-sm text-gray-600">Novos Pacientes</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-600">{metrics.prosthesesRequested}</p>
              <p className="text-sm text-gray-600">Próteses Solicitadas</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-orange-600">{metrics.orthodonticPatients}</p>
              <p className="text-sm text-gray-600">Pacientes Ortodontia</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
