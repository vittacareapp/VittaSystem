import React, { useState, useEffect } from 'react';
import { Calendar, Clock, Plus, Edit, Trash2, CheckCircle, X, User, ArrowLeft, ArrowRight } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { supabase } from '../../lib/supabase';
import AppointmentForm from './AppointmentForm';

interface ProfessionalScheduleProps {
  professionalId?: string;
}

interface TimeSlot {
  id: string;
  start_time: string;
  end_time: string;
  status: 'available' | 'booked' | 'blocked';
  appointment?: any;
  patient_name?: string;
  service_name?: string;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  professional_type: string;
  specialty?: string;
}

export default function ProfessionalSchedule({ professionalId }: ProfessionalScheduleProps) {
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [scheduleData, setScheduleData] = useState<TimeSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [selectedSlot, setSelectedSlot] = useState<TimeSlot | null>(null);

  useEffect(() => {
    loadProfessionals();
  }, []);

  useEffect(() => {
    if (selectedProfessional) {
      loadSchedule();
    }
  }, [selectedProfessional, selectedDate, viewMode]);

  const loadProfessionals = async () => {
    try {
      // Carregar profissionais reais do banco
      const { data: professionalsData } = await supabase
        .from('profiles')
        .select('*')
        .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
        .in('role', ['professional', 'admin']);
        
      setProfessionals(professionalsData || []);
      
      if (professionalId) {
        const professional = professionalsData?.find(p => p.id === professionalId);
        setSelectedProfessional(professional || null);
      } else if (professionalsData && professionalsData.length > 0) {
        setSelectedProfessional(professionalsData[0]);
      }
    } catch (error) {
      console.error('Erro ao carregar profissionais reais:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadSchedule = async () => {
    if (!selectedProfessional) return;

    try {
      setLoading(true);
      
      // Carregar agendamentos reais do banco
      const { data: appointments } = await supabase
        .from('appointments')
        .select('*, patients(first_name, last_name)')
        .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
        .eq('professional_id', selectedProfessional.id);
        
      const professionalAppointments = appointments || [];

      // Gerar slots de horário baseados na data selecionada
      const slots = generateTimeSlots(selectedDate, professionalAppointments);
      setScheduleData(slots);
    } catch (error) {
      console.error('Erro ao carregar agenda:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateTimeSlots = (date: Date, appointments: any[]): TimeSlot[] => {
    const slots: TimeSlot[] = [];
    const startHour = 8; // 8h
    const endHour = 18; // 18h
    const slotDuration = 30; // 30 minutos

    for (let hour = startHour; hour < endHour; hour++) {
      for (let minute = 0; minute < 60; minute += slotDuration) {
        const slotStart = new Date(date);
        slotStart.setHours(hour, minute, 0, 0);
        
        const slotEnd = new Date(slotStart);
        slotEnd.setMinutes(slotEnd.getMinutes() + slotDuration);

        // Verificar se há agendamento neste horário
        const appointment = appointments.find(app => {
          const appStart = new Date(app.start_time);
          const appEnd = new Date(app.end_time);
          return slotStart >= appStart && slotStart < appEnd;
        });

        const slot: TimeSlot = {
          id: `${hour}-${minute}`,
          start_time: slotStart.toISOString(),
          end_time: slotEnd.toISOString(),
          status: appointment ? 'booked' : 'available',
          appointment: appointment,
          patient_name: appointment ? getPatientName(appointment.patient_id) : undefined,
          service_name: appointment ? appointment.title : undefined
        };

        slots.push(slot);
      }
    }

    return slots;
  };

  const getPatientName = (patientId: string): string => {
    const patient = mockData.patients?.find(p => p.id === patientId);
    return patient ? `${patient.first_name} ${patient.last_name}` : 'Paciente não encontrado';
  };

  const formatTime = (timeString: string): string => {
    const date = new Date(timeString);
    return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (date: Date): string => {
    return date.toLocaleDateString('pt-BR', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  };

  const getSlotColor = (status: string): string => {
    switch (status) {
      case 'available':
        return 'border-green-200 bg-green-50 hover:bg-green-100 text-green-800';
      case 'booked':
        return 'border-blue-200 bg-blue-50 text-blue-800 cursor-default';
      case 'blocked':
        return 'border-gray-200 bg-gray-50 text-gray-500 cursor-not-allowed';
      default:
        return 'border-gray-200 bg-gray-50 text-gray-500';
    }
  };

  const getStatusText = (status: string): string => {
    switch (status) {
      case 'available':
        return 'Disponível';
      case 'booked':
        return 'Ocupado';
      case 'blocked':
        return 'Bloqueado';
      default:
        return status;
    }
  };

  const handleSlotClick = (slot: TimeSlot) => {
    if (slot.status === 'available') {
      setSelectedSlot(slot);
      setShowAppointmentForm(true);
    }
  };

  const handleSaveAppointment = async (appointmentData: any) => {
    try {
      if (selectedSlot) {
        const dataWithSlot = {
          ...appointmentData,
          dentist_id: selectedProfessional?.id,
          start_time: selectedSlot.start_time,
          end_time: selectedSlot.end_time
        };
        
        await FinancialService.createAppointment(dataWithSlot);
        await loadSchedule(); // Recarregar agenda
      }
      setShowAppointmentForm(false);
      setSelectedSlot(null);
    } catch (error) {
      console.error('Erro ao salvar agendamento:', error);
    }
  };

  const navigateDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    if (viewMode === 'day') {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    } else {
      newDate.setDate(newDate.getDate() + (direction === 'next' ? 7 : -7));
    }
    setSelectedDate(newDate);
  };

  const goToToday = () => {
    setSelectedDate(new Date());
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Agenda por Profissional</h2>
            <p className="text-gray-600">Visualize e gerencie a agenda dos profissionais</p>
          </div>
        </div>

        {/* Seleção de profissional */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Selecionar Profissional
              </label>
              <select
                value={selectedProfessional?.id || ''}
                onChange={(e) => {
                  const professional = professionals.find(p => p.id === e.target.value);
                  setSelectedProfessional(professional || null);
                }}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="">Selecione um profissional</option>
                {professionals.map((professional) => (
                  <option key={professional.id} value={professional.id}>
                    Dr(a). {professional.first_name} {professional.last_name} - {professional.professional_type}
                  </option>
                ))}
              </select>
            </div>

            {/* Controles de visualização */}
            <div className="flex items-center space-x-3">
              <div className="flex bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('day')}
                  className={`px-3 py-1 rounded-md text-sm transition-colors ${
                    viewMode === 'day' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Dia
                </button>
                <button
                  onClick={() => setViewMode('week')}
                  className={`px-3 py-1 rounded-md text-sm transition-colors ${
                    viewMode === 'week' 
                      ? 'bg-white text-blue-600 shadow-sm' 
                      : 'text-gray-600 hover:text-gray-900'
                  }`}
                >
                  Semana
                </button>
              </div>
            </div>
          </div>
        </div>

        {selectedProfessional && (
          <div className="bg-white rounded-xl shadow-sm border border-gray-200">
            {/* Cabeçalho da agenda */}
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xl font-semibold text-gray-900">
                    Dr(a). {selectedProfessional.first_name} {selectedProfessional.last_name}
                  </h3>
                  <p className="text-gray-600 capitalize">{selectedProfessional.professional_type}</p>
                </div>
                
                {/* Navegação de data */}
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => navigateDate('prev')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowLeft className="h-5 w-5" />
                  </button>
                  
                  <div className="text-center">
                    <p className="font-medium text-gray-900">
                      {formatDate(selectedDate)}
                    </p>
                    <button
                      onClick={goToToday}
                      className="text-sm text-blue-600 hover:text-blue-800 transition-colors"
                    >
                      Hoje
                    </button>
                  </div>
                  
                  <button
                    onClick={() => navigateDate('next')}
                    className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                  >
                    <ArrowRight className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>

            {/* Grade de horários */}
            <div className="p-6">
              {scheduleData.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                  {scheduleData.map((slot) => (
                    <div
                      key={slot.id}
                      className={`p-3 rounded-lg border-2 transition-all ${getSlotColor(slot.status)} ${
                        slot.status === 'available' ? 'cursor-pointer hover:shadow-md' : ''
                      }`}
                      onClick={() => handleSlotClick(slot)}
                    >
                      <div className="text-center">
                        <p className="font-medium text-sm">
                          {formatTime(slot.start_time)}
                        </p>
                        <p className="text-xs mt-1 opacity-80">
                          {getStatusText(slot.status)}
                        </p>
                        {slot.patient_name && (
                          <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                            <p className="text-xs font-medium truncate">
                              {slot.patient_name}
                            </p>
                            {slot.service_name && (
                              <p className="text-xs opacity-80 truncate">
                                {slot.service_name}
                              </p>
                            )}
                          </div>
                        )}
                        {slot.status === 'available' && (
                          <div className="mt-2 pt-2 border-t border-current border-opacity-20">
                            <Plus className="h-3 w-3 mx-auto opacity-60" />
                            <p className="text-xs opacity-80">Clique para agendar</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">Profissional não trabalha neste dia</p>
                  <p className="text-gray-400 text-sm mt-2">
                    Verifique o horário de trabalho configurado para este profissional
                  </p>
                </div>
              )}
            </div>

            {/* Legenda */}
            <div className="px-6 pb-6">
              <div className="bg-gray-50 rounded-lg p-4">
                <h4 className="text-sm font-medium text-gray-900 mb-3">Legenda:</h4>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-green-100 border-2 border-green-200 rounded"></div>
                    <span className="text-sm text-gray-700">Disponível</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-blue-100 border-2 border-blue-200 rounded"></div>
                    <span className="text-sm text-gray-700">Ocupado</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-4 h-4 bg-gray-100 border-2 border-gray-200 rounded"></div>
                    <span className="text-sm text-gray-700">Bloqueado</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modal de agendamento */}
      {showAppointmentForm && selectedSlot && (
        <AppointmentForm
          isOpen={showAppointmentForm}
          onClose={() => {
            setShowAppointmentForm(false);
            setSelectedSlot(null);
          }}
          onSave={handleSaveAppointment}
          editingAppointment={null}
          selectedProfessional={selectedProfessional}
          prefilledData={{
            start_time: selectedSlot.start_time,
            end_time: selectedSlot.end_time,
            dentist_id: selectedProfessional?.id
          }}
        />
      )}
    </div>
  );
}