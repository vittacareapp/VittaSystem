import React, { useState, useEffect } from 'react';
import { Calendar, Clock, User, MapPin, CheckCircle, AlertCircle, Bell } from 'lucide-react';
import { ProcedureScheduling, SelectedTreatment } from '../../../types/wizardAvaliacao';
import { FinancialService } from '../../../services/financialService';

interface Professional {
  id: string;
  name: string;
  specialty: string;
  available_hours: string[];
}

interface EtapaAgendamentoProcedimentoProps {
  data: ProcedureScheduling;
  treatments: SelectedTreatment[];
  patientId: string;
  onComplete: (data: ProcedureScheduling) => void;
}

export default function EtapaAgendamentoProcedimento({ 
  data, 
  treatments, 
  patientId, 
  onComplete 
}: EtapaAgendamentoProcedimentoProps) {
  const [schedulingData, setSchedulingData] = useState(data);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  const [selectedRoom, setSelectedRoom] = useState('');
  const [availableSlots, setAvailableSlots] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [appointmentCreated, setAppointmentCreated] = useState(false);
  const [appointmentId, setAppointmentId] = useState<string | null>(null);

  const rooms = [
    { id: 'sala-1', name: 'Sala 1 - Clínica Geral' },
    { id: 'sala-2', name: 'Sala 2 - Ortodontia' },
    { id: 'sala-3', name: 'Sala 3 - Cirurgia' },
    { id: 'sala-4', name: 'Sala 4 - Endodontia' }
  ];

  useEffect(() => {
    loadProfessionals();
  }, []);

  useEffect(() => {
    if (selectedProfessional && selectedDate) {
      generateAvailableSlots();
    }
  }, [selectedProfessional, selectedDate]);

  const loadProfessionals = async () => {
    try {
      setLoading(true);
      // TODO: Implementar getProfessionals no FinancialService
      const mockProfessionals = [
        {
          id: '1',
          name: 'Dr. João Silva',
          specialty: 'Clínica Geral',
          available_hours: ['08:00', '09:00', '10:00', '14:00', '15:00', '16:00']
        },
        {
          id: '2',
          name: 'Dra. Maria Santos',
          specialty: 'Ortodontia',
          available_hours: ['08:30', '09:30', '10:30', '14:30', '15:30', '16:30']
        },
        {
          id: '3',
          name: 'Dr. Pedro Costa',
          specialty: 'Endodontia',
          available_hours: ['09:00', '10:00', '11:00', '14:00', '15:00']
        },
        {
          id: '4',
          name: 'Dra. Ana Oliveira',
          specialty: 'Cirurgia',
          available_hours: ['08:00', '10:00', '14:00', '16:00']
        }
      ];
      setProfessionals(mockProfessionals);
    } catch (error) {
      console.error('Erro ao carregar profissionais:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateAvailableSlots = () => {
    if (!selectedProfessional || !selectedDate) return;

    // Simular verificação de disponibilidade
    const baseSlots = selectedProfessional.available_hours;
    // TODO: Verificar agendamentos existentes e remover horários ocupados
    const availableSlots = baseSlots.filter(() => Math.random() > 0.3); // Simular alguns horários ocupados
    setAvailableSlots(availableSlots);
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const getMaxDate = () => {
    const maxDate = new Date();
    maxDate.setDate(maxDate.getDate() + 90); // 3 meses à frente
    return maxDate.toISOString().split('T')[0];
  };

  const createAppointment = async () => {
    if (!selectedProfessional || !selectedDate || !selectedTime || !selectedRoom) return;

    try {
      const appointmentData = {
        patient_id: patientId,
        dentist_id: selectedProfessional.id,
        title: `${treatments[0]?.name || 'Procedimento'} - 1ª Consulta`,
        description: `Primeiro procedimento do tratamento: ${treatments.map(t => t.name).join(', ')}`,
        start_time: `${selectedDate}T${selectedTime}:00`,
        end_time: `${selectedDate}T${addMinutes(selectedTime, 60)}:00`,
        status: 'scheduled',
        type: 'treatment',
        room: selectedRoom,
        price: treatments[0]?.price || 0
      };

      // TODO: Implementar createAppointment no FinancialService
      const mockAppointmentId = `apt_${Date.now()}`;
      setAppointmentId(mockAppointmentId);
      setAppointmentCreated(true);

      setSchedulingData({
        ...schedulingData,
        professionalId: selectedProfessional.id,
        professionalName: selectedProfessional.name,
        appointmentDate: selectedDate,
        appointmentTime: selectedTime,
        room: selectedRoom,
        appointmentId: mockAppointmentId,
        status: 'scheduled',
        notifications: {
          patient: true,
          professional: true,
          sms: true,
          email: true
        }
      });

    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
    }
  };

  const addMinutes = (time: string, minutes: number) => {
    const [hours, mins] = time.split(':').map(Number);
    const totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60);
    const newMins = totalMinutes % 60;
    return `${newHours.toString().padStart(2, '0')}:${newMins.toString().padStart(2, '0')}`;
  };

  const handleComplete = () => {
    onComplete({
      ...schedulingData,
      completedAt: new Date().toISOString()
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Agendamento do 1º Procedimento
        </h3>
        <p className="text-gray-600">
          Agende o primeiro procedimento do tratamento aprovado.
        </p>
      </div>

      {/* Resumo dos Tratamentos */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">Tratamentos a Realizar</h4>
        <div className="space-y-2">
          {treatments.map((treatment, index) => (
            <div key={index} className="flex items-center justify-between text-sm">
              <span className="text-blue-700">{treatment.name}</span>
              <span className="text-blue-600 font-medium">
                {treatment.price?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
              </span>
            </div>
          ))}
        </div>
      </div>

      {!appointmentCreated ? (
        <>
          {/* Seleção de Profissional */}
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <h4 className="font-medium text-gray-900 mb-4 flex items-center">
              <User className="h-5 w-5 mr-2 text-gray-600" />
              Selecionar Profissional
            </h4>
            <div className="grid gap-3">
              {professionals.map((professional) => (
                <div
                  key={professional.id}
                  className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                    selectedProfessional?.id === professional.id
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedProfessional(professional)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-medium text-gray-900">{professional.name}</h5>
                      <p className="text-sm text-gray-600">{professional.specialty}</p>
                    </div>
                    <div className="text-xs text-gray-500">
                      {professional.available_hours.length} horários disponíveis
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Seleção de Data e Hora */}
          {selectedProfessional && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <Calendar className="h-5 w-5 mr-2 text-gray-600" />
                Selecionar Data e Horário
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Data do Agendamento
                  </label>
                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(e) => setSelectedDate(e.target.value)}
                    min={getMinDate()}
                    max={getMaxDate()}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    title="Selecione a data do agendamento"
                    aria-label="Data do agendamento"
                  />
                </div>

                {selectedDate && availableSlots.length > 0 && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Horário Disponível
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {availableSlots.map((time) => (
                        <button
                          key={time}
                          onClick={() => setSelectedTime(time)}
                          className={`px-3 py-2 text-sm rounded-lg border transition-colors ${
                            selectedTime === time
                              ? 'border-green-500 bg-green-50 text-green-700'
                              : 'border-gray-200 hover:border-gray-300'
                          }`}
                        >
                          {time}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {selectedDate && availableSlots.length === 0 && (
                <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <div className="flex items-center">
                    <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
                    <span className="text-yellow-700 text-sm">
                      Nenhum horário disponível para esta data. Tente outra data.
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Seleção de Sala */}
          {selectedTime && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <h4 className="font-medium text-gray-900 mb-4 flex items-center">
                <MapPin className="h-5 w-5 mr-2 text-gray-600" />
                Selecionar Sala
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {rooms.map((room) => (
                  <div
                    key={room.id}
                    className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                      selectedRoom === room.id
                        ? 'border-green-500 bg-green-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedRoom(room.id)}
                  >
                    <span className="font-medium text-gray-900">{room.name}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Botão de Agendamento */}
          {selectedProfessional && selectedDate && selectedTime && selectedRoom && (
            <div className="bg-white border border-gray-200 rounded-lg p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900">Confirmar Agendamento</h4>
                  <div className="text-sm text-gray-600 mt-1">
                    <p><strong>Profissional:</strong> {selectedProfessional.name}</p>
                    <p><strong>Data:</strong> {new Date(selectedDate).toLocaleDateString('pt-BR')}</p>
                    <p><strong>Horário:</strong> {selectedTime}</p>
                    <p><strong>Sala:</strong> {rooms.find(r => r.id === selectedRoom)?.name}</p>
                  </div>
                </div>
                <button
                  onClick={createAppointment}
                  className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Calendar className="h-5 w-5" />
                  <span>Confirmar Agendamento</span>
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        /* Agendamento Criado */
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
            <h4 className="text-xl font-semibold text-gray-900 mb-2">
              Agendamento Confirmado!
            </h4>
            <p className="text-gray-600 mb-6">
              O primeiro procedimento foi agendado com sucesso.
            </p>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
              <h5 className="font-medium text-green-900 mb-2">Detalhes do Agendamento</h5>
              <div className="text-sm text-green-700 space-y-1">
                <p><strong>ID:</strong> {appointmentId}</p>
                <p><strong>Profissional:</strong> {schedulingData.professionalName}</p>
                <p><strong>Data:</strong> {new Date(schedulingData.appointmentDate!).toLocaleDateString('pt-BR')}</p>
                <p><strong>Horário:</strong> {schedulingData.appointmentTime}</p>
                <p><strong>Sala:</strong> {rooms.find(r => r.id === schedulingData.room)?.name}</p>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center justify-center mb-2">
                <Bell className="h-5 w-5 text-blue-600 mr-2" />
                <span className="font-medium text-blue-900">Notificações Enviadas</span>
              </div>
              <div className="text-sm text-blue-700">
                <p>✓ Email enviado para o paciente</p>
                <p>✓ SMS de confirmação enviado</p>
                <p>✓ Profissional notificado</p>
                <p>✓ Agendamento adicionado ao calendário</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Ações */}
      <div className="flex justify-end">
        <button
          onClick={handleComplete}
          disabled={!appointmentCreated}
          className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-lg transition-colors"
        >
          Finalizar Avaliação
        </button>
      </div>
    </div>
  );
}
