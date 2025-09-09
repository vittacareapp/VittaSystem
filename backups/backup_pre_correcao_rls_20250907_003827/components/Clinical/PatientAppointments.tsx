import React, { useState, useEffect } from 'react';
import { Plus, Calendar, Clock, User, CheckCircle, X, Edit } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import AppointmentForm from './AppointmentForm';

interface PatientAppointmentsProps {
  patientId: string;
}

export default function PatientAppointments({ patientId }: PatientAppointmentsProps) {
  const [appointments, setAppointments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<'all' | 'upcoming' | 'past'>('all');
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);

  useEffect(() => {
    loadAppointments();
  }, [patientId]);

  const loadAppointments = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getPatientAppointments(patientId);
      setAppointments(data);
    } catch (error) {
      console.error('Erro ao carregar agendamentos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAppointment = async (appointmentData: any) => {
    try {
      // Adicionar patientId aos dados do agendamento
      const dataWithPatient = {
        ...appointmentData,
        patient_id: patientId
      };
      
      await FinancialService.createAppointment(dataWithPatient);
      await loadAppointments(); // Recarregar lista
      setShowAppointmentForm(false);
    } catch (error) {
      console.error('Erro ao salvar agendamento:', error);
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return {
      date: date.toLocaleDateString('pt-BR'),
      time: date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
    };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'confirmed':
        return 'bg-green-100 text-green-800';
      case 'completed':
        return 'bg-purple-100 text-purple-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    const appointmentDate = new Date(appointment.start_time);
    const today = new Date();
    
    switch (filter) {
      case 'upcoming':
        return appointmentDate >= today;
      case 'past':
        return appointmentDate < today;
      default:
        return true;
    }
  });

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Agendamentos</h3>
        <div className="flex items-center space-x-3">
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value as any)}
            className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="all">Todos</option>
            <option value="upcoming">Próximos</option>
            <option value="past">Passados</option>
          </select>
          <button 
            onClick={() => setShowAppointmentForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Agendamento</span>
          </button>
        </div>
      </div>

      <div className="space-y-4">
        {filteredAppointments.map((appointment) => {
          const { date, time } = formatDateTime(appointment.start_time);
          
          return (
            <div key={appointment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <Calendar className="h-5 w-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900">{appointment.title}</h4>
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      <span>{date} às {time}</span>
                      {appointment.professional && (
                        <span>Dr(a). {appointment.professional.first_name}</span>
                      )}
                      {appointment.room && (
                        <span>Sala: {appointment.room}</span>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                    {appointment.status}
                  </span>
                  
                  <div className="flex space-x-1">
                    <button className="text-blue-600 hover:text-blue-800 p-1">
                      <Edit className="h-4 w-4" />
                    </button>
                    {appointment.status === 'scheduled' && (
                      <button className="text-green-600 hover:text-green-800 p-1">
                        <CheckCircle className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredAppointments.length === 0 && (
        <div className="text-center py-12">
          <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum agendamento encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {filter === 'upcoming' ? 'Nenhum agendamento futuro' :
             filter === 'past' ? 'Nenhum agendamento passado' :
             'Nenhum agendamento registrado'}
          </p>
        </div>
      )}
      
      {/* Modal de formulário de agendamento */}
      {showAppointmentForm && (
        <AppointmentForm
          isOpen={showAppointmentForm}
          onClose={() => setShowAppointmentForm(false)}
          onSave={handleSaveAppointment}
          editingAppointment={null}
          selectedPatient={{ id: patientId }}
        />
      )}
    </div>
  );
}