import React, { useState, useEffect } from 'react';
import { Users, Calendar, Package, Smile, Stethoscope, TrendingUp, Clock, AlertTriangle, Heart } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import KPICard from './KPICard';

export default function ClinicalDashboard() {
  const [kpis, setKpis] = useState({
    totalPatients: 0,
    activePatients: 0,
    todayAppointments: 0,
    weekAppointments: 0,
    activeTreatments: 0,
    pendingProstheses: 0,
    orthodonticTreatments: 0,
    averageSessionDuration: 0
  });
  const [loading, setLoading] = useState(true);
  const [recentAppointments, setRecentAppointments] = useState([]);
  const [upcomingAppointments, setUpcomingAppointments] = useState([]);

  useEffect(() => {
    loadClinicalData();
  }, []);

  const loadClinicalData = async () => {
    try {
      setLoading(true);
      
      const [
        patients,
        appointments,
        prostheses,
        orthodonticTreatments
      ] = await Promise.all([
        FinancialService.getPatients(),
        FinancialService.getAppointments(),
        FinancialService.getProstheses(),
        FinancialService.getOrthodonticTreatments()
      ]);

      // Calcular KPIs
      const today = new Date().toISOString().split('T')[0];
      const weekStart = new Date();
      weekStart.setDate(weekStart.getDate() - weekStart.getDay());
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekStart.getDate() + 6);

      setKpis({
        totalPatients: patients.length,
        activePatients: patients.filter(p => p.status === 'active').length,
        todayAppointments: appointments.filter(a => a.start_time?.startsWith(today)).length,
        weekAppointments: appointments.filter(a => {
          const aptDate = new Date(a.start_time);
          return aptDate >= weekStart && aptDate <= weekEnd;
        }).length,
        activeTreatments: orthodonticTreatments.filter(t => t.status === 'active').length,
        pendingProstheses: prostheses.filter(p => ['ordered', 'in_production'].includes(p.status)).length,
        orthodonticTreatments: orthodonticTreatments.length,
        averageSessionDuration: 45 // Mock data
      });

      // Agendamentos recentes e próximos
      setRecentAppointments(appointments.slice(0, 5));
      setUpcomingAppointments(appointments.slice(0, 8));
      
    } catch (error) {
      console.error('Erro ao carregar dados clínicos:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center space-x-3 mb-4">
          <div className="bg-emerald-100 p-3 rounded-xl">
            <Heart className="h-8 w-8 text-emerald-600" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Dashboard Clínico</h2>
            <p className="text-gray-600">Visão operacional dos atendimentos e tratamentos</p>
          </div>
        </div>
      </div>

      {/* KPIs Clínicos */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Pacientes Ativos"
          value={kpis.activePatients.toString()}
          change={`Total: ${kpis.totalPatients}`}
          changeType="neutral"
          icon={Users}
          color="green"
        />
        
        <KPICard
          title="Agendamentos Hoje"
          value={kpis.todayAppointments.toString()}
          change={`Esta semana: ${kpis.weekAppointments}`}
          changeType="positive"
          icon={Calendar}
          color="blue"
        />
        
        <KPICard
          title="Tratamentos Ativos"
          value={kpis.activeTreatments.toString()}
          change="Ortodônticos em andamento"
          changeType="neutral"
          icon={Smile}
          color="purple"
        />
        
        <KPICard
          title="Próteses Pendentes"
          value={kpis.pendingProstheses.toString()}
          change="Em produção/pedido"
          changeType={kpis.pendingProstheses > 5 ? "negative" : "neutral"}
          icon={Package}
          color="yellow"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Agenda do Dia */}
        <div className="lg:col-span-2 bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Agenda de Hoje</h3>
            <button className="text-blue-600 hover:text-blue-800 text-sm font-medium">
              Ver agenda completa
            </button>
          </div>
          
          <div className="space-y-3">
            {upcomingAppointments.length > 0 ? (
              upcomingAppointments.map((appointment: any) => {
                const { date, time } = formatDateTime(appointment.start_time || new Date().toISOString());
                
                return (
                  <div key={appointment.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-100 p-2 rounded-lg">
                        <Calendar className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium text-gray-900">
                          {appointment.title || 'Consulta'}
                        </p>
                        <p className="text-sm text-gray-600">
                          {appointment.patient?.first_name} {appointment.patient?.last_name} • {time}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        appointment.status === 'confirmed' 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {appointment.status === 'confirmed' ? 'Confirmado' : 'Agendado'}
                      </span>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <p className="text-gray-500">Nenhum agendamento para hoje</p>
              </div>
            )}
          </div>
        </div>

        {/* Alertas e Pendências */}
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Alertas Clínicos</h3>
            
            <div className="space-y-3">
              {kpis.pendingProstheses > 0 && (
                <div className="flex items-center space-x-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <Package className="h-5 w-5 text-yellow-500" />
                  <div>
                    <p className="text-sm font-medium text-yellow-800">Próteses Pendentes</p>
                    <p className="text-xs text-yellow-600">
                      {kpis.pendingProstheses} próteses em produção
                    </p>
                  </div>
                </div>
              )}
              
              <div className="flex items-center space-x-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                <Clock className="h-5 w-5 text-blue-500" />
                <div>
                  <p className="text-sm font-medium text-blue-800">Duração Média</p>
                  <p className="text-xs text-blue-600">
                    {kpis.averageSessionDuration} min por consulta
                  </p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 p-3 bg-green-50 rounded-lg border border-green-200">
                <TrendingUp className="h-5 w-5 text-green-500" />
                <div>
                  <p className="text-sm font-medium text-green-800">Performance</p>
                  <p className="text-xs text-green-600">
                    {Math.round((kpis.activePatients / kpis.totalPatients) * 100)}% pacientes ativos
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Estatísticas Rápidas */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Estatísticas</h3>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Consultas/Semana</span>
                <span className="font-semibold text-gray-900">{kpis.weekAppointments}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Tratamentos Ortodônticos</span>
                <span className="font-semibold text-gray-900">{kpis.orthodonticTreatments}</span>
              </div>
              
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Taxa de Ocupação</span>
                <span className="font-semibold text-green-600">85%</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}