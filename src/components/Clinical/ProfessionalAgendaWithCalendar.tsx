import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, ChevronLeft, ChevronRight, User, Grid3x3, List } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import ImprovedAppointments from './ImprovedAppointments';

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  professional_type: string;
  specialty_type: string;
}

interface Appointment {
  id: string;
  title: string;
  start_time: string;
  end_time: string;
  status: string;
  patient_name: string;
  service_name: string;
  professional_id: string;
}

const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
  '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
  '16:00', '16:30', '17:00', '17:30', '18:00', '18:30'
];

const COLORS = [
  'bg-blue-100 border-blue-300 text-blue-800',
  'bg-green-100 border-green-300 text-green-800', 
  'bg-purple-100 border-purple-300 text-purple-800',
  'bg-orange-100 border-orange-300 text-orange-800',
  'bg-pink-100 border-pink-300 text-pink-800'
];

export default function ProfessionalAgendaWithCalendar() {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentMonth, setCurrentMonth] = useState(new Date());
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [activeProfessional, setActiveProfessional] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [showCalendar, setShowCalendar] = useState(false);
  const [monthlyAppointments, setMonthlyAppointments] = useState<Record<string, number>>({});
  const [showNewAppointmentWizard, setShowNewAppointmentWizard] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (activeProfessional) {
      loadAppointments();
    }
  }, [selectedDate, activeProfessional]);

  useEffect(() => {
    if (showCalendar) {
      loadMonthlyAppointments();
    }
  }, [currentMonth, showCalendar]);

  const loadData = async () => {
    try {
      // Usar mesma consulta do FinancialService para consistência
      const { data, error } = await supabase
        .from('profiles')
        .select('id, first_name, last_name, professional_type, specialty_type')
        .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
        .in('role', ['professional', 'dentist'])
        .eq('status', 'active')
        .order('first_name');

      if (!error && data) {
        setProfessionals(data);
        if (data.length > 0) {
          setActiveProfessional(data[0].id);
        }
        console.log('✅ Profissionais carregados:', data.length);
      }
    } catch (error) {
      console.error('Erro:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadAppointments = async () => {
    if (!activeProfessional) return;
    
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      
      // Usar mesma consulta do Dashboard para consistência
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:patients(*),
          professional:profiles(*),
          service:services(*)
        `)
        .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
        .eq('dentist_id', activeProfessional)
        .gte('start_time', `${dateStr}T00:00:00`)
        .lt('start_time', `${dateStr}T23:59:59`)
        .in('status', ['scheduled', 'confirmed', 'in_progress', 'completed'])
        .order('start_time');

      if (!error && data) {
        const formatted = data.map(apt => ({
          id: apt.id,
          title: apt.title,
          start_time: apt.start_time,
          end_time: apt.end_time,
          status: apt.status,
          patient_name: `${apt.patient?.first_name || ''} ${apt.patient?.last_name || ''}`.trim(),
          service_name: apt.service?.name || 'Consulta',
          professional_id: apt.dentist_id
        }));
        setAppointments(formatted);
        console.log('✅ Agendamentos carregados:', formatted.length, 'para', dateStr);
      }
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    }
  };

  const loadMonthlyAppointments = async () => {
    try {
      const year = currentMonth.getFullYear();
      const month = currentMonth.getMonth();
      const firstDay = new Date(year, month, 1).toISOString().split('T')[0];
      const lastDay = new Date(year, month + 1, 0).toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('appointments')
        .select('start_time')
        .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
        .gte('start_time', `${firstDay}T00:00:00`)
        .lte('start_time', `${lastDay}T23:59:59`)
        .in('status', ['scheduled', 'confirmed', 'in_progress']);

      if (!error && data) {
        const counts: Record<string, number> = {};
        data.forEach(apt => {
          const date = apt.start_time.split('T')[0];
          counts[date] = (counts[date] || 0) + 1;
        });
        setMonthlyAppointments(counts);
      }
    } catch (error) {
      console.error('Erro ao carregar agendamentos do mês:', error);
    }
  };

  const getDaysInMonth = (date: Date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days = [];
    
    // Adicionar dias vazios do mês anterior
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Adicionar dias do mês atual
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(selectedDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  const navigateMonth = (direction: 'prev' | 'next') => {
    const newMonth = new Date(currentMonth);
    newMonth.setMonth(currentMonth.getMonth() + (direction === 'next' ? 1 : -1));
    setCurrentMonth(newMonth);
  };

  const selectDate = (date: Date) => {
    setSelectedDate(date);
    setShowCalendar(false);
  };

  const getAppointmentAtTime = (timeSlot: string) => {
    const slotTime = new Date(`${selectedDate.toISOString().split('T')[0]}T${timeSlot}:00`);
    return appointments.find(apt => {
      const startTime = new Date(apt.start_time);
      const endTime = new Date(apt.end_time);
      return slotTime >= startTime && slotTime < endTime;
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-blue-100 text-blue-800 border-blue-200';
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      day: '2-digit',
      month: 'long',
      year: 'numeric'
    });
  };

  const isToday = (date: Date) => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isSelectedDate = (date: Date) => {
    return date.toDateString() === selectedDate.toDateString();
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-2 text-gray-600">Carregando agenda...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Agenda dos Profissionais
        </h1>
        <p className="text-gray-600">
          Navegação rápida por calendário - Experiência otimizada para secretária
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar - Calendário Visual */}
        <div className="w-80 space-y-4">
          {/* Calendário Compacto */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-gray-900">
                {currentMonth.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })}
              </h3>
              <div className="flex items-center space-x-1">
                <button
                  onClick={() => navigateMonth('prev')}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => navigateMonth('next')}
                  className="p-1 hover:bg-gray-100 rounded"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Grid do Calendário */}
            <div className="grid grid-cols-7 gap-1 mb-2">
              {['D', 'S', 'T', 'Q', 'Q', 'S', 'S'].map(day => (
                <div key={day} className="text-center text-xs font-medium text-gray-500 p-1">
                  {day}
                </div>
              ))}
            </div>

            <div className="grid grid-cols-7 gap-1">
              {getDaysInMonth(currentMonth).map((date, index) => {
                if (!date) {
                  return <div key={index} className="h-8"></div>;
                }

                const appointmentCount = monthlyAppointments[date.toISOString().split('T')[0]] || 0;
                const isCurrentDate = isToday(date);
                const isSelected = isSelectedDate(date);

                return (
                  <button
                    key={index}
                    onClick={() => selectDate(date)}
                    className={`h-8 text-xs rounded transition-colors relative ${
                      isSelected
                        ? 'bg-blue-600 text-white'
                        : isCurrentDate
                        ? 'bg-blue-100 text-blue-800 border border-blue-300'
                        : appointmentCount > 0
                        ? 'bg-green-50 text-green-800 hover:bg-green-100'
                        : 'hover:bg-gray-100 text-gray-700'
                    }`}
                  >
                    {date.getDate()}
                    {appointmentCount > 0 && (
                      <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs font-bold">{appointmentCount}</span>
                      </div>
                    )}
                  </button>
                );
              })}
            </div>

            <button
              onClick={() => {
                const today = new Date();
                setSelectedDate(today);
                setCurrentMonth(today);
              }}
              className="w-full mt-3 text-sm text-blue-600 hover:text-blue-800 py-2"
            >
              Ir para hoje
            </button>
          </div>

          {/* Abas dos Profissionais */}
          <div className="bg-white rounded-lg shadow-sm border p-4">
            <h3 className="font-semibold text-gray-900 mb-3">
              Profissionais ({professionals.length})
            </h3>

            <div className="space-y-2">
              {professionals.map((prof, index) => {
                const isActive = activeProfessional === prof.id;
                const profAppointments = appointments.filter(apt => apt.professional_id === prof.id);
                const colorClass = COLORS[index % COLORS.length];
                
                return (
                  <button
                    key={prof.id}
                    onClick={() => setActiveProfessional(prof.id)}
                    className={`w-full p-3 rounded-lg text-left transition-colors border ${
                      isActive 
                        ? `${colorClass} border` 
                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium ${
                        isActive ? 'bg-blue-600' : 'bg-gray-400'
                      }`}>
                        {prof.first_name.charAt(0)}
                      </div>
                      <div className="flex-1">
                        <div className="font-medium">
                          {prof.first_name} {prof.last_name}
                        </div>
                        <div className="text-xs opacity-75 capitalize">
                          {prof.professional_type} • {profAppointments.length} agendamentos
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Conteúdo Principal */}
        <div className="flex-1">
          {/* Controles de Data */}
          <div className="bg-white rounded-lg shadow-sm border p-4 mb-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => navigateDate('prev')}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                
                <div className="text-center cursor-pointer" onClick={() => setShowCalendar(!showCalendar)}>
                  <div className="text-lg font-semibold text-gray-900 capitalize">
                    {formatDate(selectedDate)}
                  </div>
                  <div className="text-sm text-gray-500">
                    {appointments.length} agendamentos • Clique para calendário
                  </div>
                </div>
                
                <button
                  onClick={() => navigateDate('next')}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowCalendar(!showCalendar)}
                  className={`p-2 rounded-lg transition-colors ${
                    showCalendar ? 'bg-blue-100 text-blue-600' : 'hover:bg-gray-100'
                  }`}
                  title="Alternar calendário"
                >
                  <Grid3x3 className="h-5 w-5" />
                </button>
                
                <button 
                  onClick={() => setShowNewAppointmentWizard(true)}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2"
                >
                  <Plus className="h-4 w-4" />
                  <span>Novo Agendamento</span>
                </button>
              </div>
            </div>
          </div>

          {/* Grade de Horários */}
          {activeProfessional && (
            <div className="bg-white rounded-lg shadow-sm border">
              <div className="p-4 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-gray-900">
                    Agenda - {professionals.find(p => p.id === activeProfessional)?.first_name}
                  </h3>
                  
                  {/* Legenda */}
                  <div className="flex items-center space-x-4 text-xs">
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-blue-100 border border-blue-200 rounded"></div>
                      <span>Agendado</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-green-100 border border-green-200 rounded"></div>
                      <span>Confirmado</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <div className="w-3 h-3 bg-gray-200 rounded"></div>
                      <span>Livre</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="p-4">
                <div className="space-y-2">
                  {TIME_SLOTS.map((timeSlot) => {
                    const appointment = getAppointmentAtTime(timeSlot);
                    
                    return (
                      <div
                        key={timeSlot}
                        className={`flex items-center p-3 rounded-lg border min-h-[60px] transition-colors ${
                          appointment 
                            ? `${getStatusColor(appointment.status)} border` 
                            : 'bg-gray-50 border-gray-200 hover:bg-blue-50 cursor-pointer'
                        }`}
                      >
                        {/* Horário */}
                        <div className="w-16 text-sm font-medium text-gray-600">
                          {timeSlot}
                        </div>
                        
                        {/* Conteúdo */}
                        <div className="flex-1 ml-4">
                          {appointment ? (
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-gray-900">
                                  {appointment.patient_name}
                                </div>
                                <div className="text-sm text-gray-600">
                                  {appointment.service_name}
                                </div>
                                <div className="text-xs text-gray-500">
                                  {new Date(appointment.start_time).toLocaleTimeString('pt-BR', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })} - {new Date(appointment.end_time).toLocaleTimeString('pt-BR', { 
                                    hour: '2-digit', 
                                    minute: '2-digit' 
                                  })}
                                </div>
                              </div>
                              
                              <div className="text-xs px-2 py-1 rounded bg-white border">
                                {appointment.status === 'scheduled' && 'Agendado'}
                                {appointment.status === 'confirmed' && 'Confirmado'}
                                {appointment.status === 'in_progress' && 'Em Andamento'}
                                {appointment.status === 'completed' && 'Concluído'}
                              </div>
                            </div>
                          ) : (
                            <div className="text-gray-400 text-sm">
                              Horário disponível - Clique para agendar
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {professionals.length === 0 && (
            <div className="bg-white rounded-lg shadow-sm border p-12 text-center">
              <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">Nenhum profissional encontrado</h3>
              <p className="text-gray-600">Adicione profissionais para começar a gerenciar as agendas</p>
            </div>
          )}
        </div>
      </div>

      {/* Modal do Wizard de Agendamento */}
      {showNewAppointmentWizard && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden">
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-xl font-semibold text-gray-900">
                Novo Agendamento
              </h3>
              <button
                onClick={() => setShowNewAppointmentWizard(false)}
                className="text-gray-400 hover:text-gray-600 p-2"
              >
                ✕
              </button>
            </div>
            
            <div className="overflow-y-auto max-h-[calc(90vh-80px)]">
              <ImprovedAppointments 
                onAppointmentCreated={() => {
                  setShowNewAppointmentWizard(false);
                  loadAppointments(); // Recarregar agendamentos
                  loadMonthlyAppointments(); // Recarregar indicadores do calendário
                }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
