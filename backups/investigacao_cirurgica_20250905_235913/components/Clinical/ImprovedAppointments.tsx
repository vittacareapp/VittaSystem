import React, { useState, useEffect } from 'react';
import { Plus, Search, Calendar, Clock, User, Stethoscope, ChevronRight, CheckCircle, AlertTriangle, FileText } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  specialty_type: string;
  work_schedule: any;
}

interface Service {
  id: string;
  name: string;
  duration_minutes: number;
  clinic_price: number;
  specialty_category: string;
}

interface TimeSlot {
  time: string;
  available: boolean;
  reason?: string;
}

export default function ImprovedAppointments() {
  const { user } = useAuth();
  
  // Estados do fluxo sequencial
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedDate, setSelectedDate] = useState('');
  const [selectedTime, setSelectedTime] = useState('');
  
  // Dados carregados
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  
  // Estados de busca e filtros
  const [patientSearch, setPatientSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    loadInitialData();
  }, []);

  const loadInitialData = async () => {
    try {
      setLoading(true);
      
      // Carregar apenas dados básicos necessários
      const [patientsRes, professionalsRes] = await Promise.all([
        supabase
          .from('patients')
          .select('id, first_name, last_name, phone, email')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
          .eq('status', 'active')
          .order('first_name'),
          
        supabase
          .from('profiles')
          .select('id, first_name, last_name, specialty_type, work_schedule')
          .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
          .in('role', ['professional', 'dentist'])
          .eq('status', 'active')
          .order('first_name')
      ]);
      
      if (patientsRes.error) {
        console.error('Erro ao carregar pacientes:', patientsRes.error);
      } else {
        setPatients(patientsRes.data || []);
        console.log('✅ Pacientes carregados:', patientsRes.data?.length || 0);
      }
      
      if (professionalsRes.error) {
        console.error('Erro ao carregar profissionais:', professionalsRes.error);
      } else {
        setProfessionals(professionalsRes.data || []);
        console.log('✅ Profissionais carregados:', professionalsRes.data?.length || 0);
      }
      
    } catch (error) {
      console.error('Erro ao carregar dados iniciais:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadServicesByProfessional = async (professionalId: string) => {
    try {
      const professional = professionals.find(p => p.id === professionalId);
      if (!professional) return;
      
      const { data, error } = await supabase
        .from('services')
        .select('id, name, duration_minutes, clinic_price, specialty_category')
        .eq('tenant_id', user?.tenant_id || '00000000-0000-0000-0000-000000000001')
        .eq('specialty_category', professional.specialty_type || 'odontologia')
        .eq('active', true)
        .order('name');
      
      if (error) {
        console.error('Erro ao carregar serviços:', error);
        setServices([]);
      } else {
        setServices(data || []);
        console.log('✅ Serviços carregados:', data?.length || 0, 'para', professional.specialty_type);
      }
      
    } catch (error) {
      console.error('Erro ao carregar serviços:', error);
      setServices([]);
    }
  };

  const generateTimeSlots = (date: string, professionalId: string, serviceDuration: number) => {
    const professional = professionals.find(p => p.id === professionalId);
    if (!professional) return [];
    
    const dayOfWeek = new Date(date).toLocaleDateString('en', { weekday: 'lowercase' });
    const workSchedule = professional.work_schedule;
    
    // Verificar se profissional trabalha no dia
    if (!workSchedule || !workSchedule[dayOfWeek] || !workSchedule[dayOfWeek].active) {
      return [];
    }
    
    const { start, end } = workSchedule[dayOfWeek];
    const slots: TimeSlot[] = [];
    
    // Gerar slots de 30 em 30 minutos
    let currentTime = timeToMinutes(start);
    const endTime = timeToMinutes(end);
    
    while (currentTime + serviceDuration <= endTime) {
      const timeStr = minutesToTime(currentTime);
      
      slots.push({
        time: timeStr,
        available: true, // TODO: verificar conflitos com agendamentos existentes
        reason: undefined
      });
      
      currentTime += 30; // Slots de 30 minutos
    }
    
    return slots;
  };

  const timeToMinutes = (time: string): number => {
    const [hours, minutes] = time.split(':').map(Number);
    return hours * 60 + minutes;
  };

  const minutesToTime = (minutes: number): string => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    setCurrentStep(2);
    console.log('👤 Paciente selecionado:', patient.first_name, patient.last_name);
  };

  const handleProfessionalSelect = async (professional: Professional) => {
    setSelectedProfessional(professional);
    setCurrentStep(3);
    console.log('👨‍⚕️ Profissional selecionado:', professional.first_name, professional.last_name);
    
    // Carregar serviços da especialidade
    await loadServicesByProfessional(professional.id);
  };

  const handleServiceSelect = (service: Service) => {
    setSelectedService(service);
    setCurrentStep(4);
    console.log('🏥 Serviço selecionado:', service.name);
  };

  const handleDateSelect = (date: string) => {
    setSelectedDate(date);
    
    if (selectedProfessional && selectedService) {
      const slots = generateTimeSlots(date, selectedProfessional.id, selectedService.duration_minutes);
      setAvailableSlots(slots);
      setCurrentStep(5);
      console.log('📅 Data selecionada:', date, '- Slots disponíveis:', slots.length);
    }
  };

  const handleTimeSelect = (time: string) => {
    setSelectedTime(time);
    console.log('🕐 Horário selecionado:', time);
  };

  const handleConfirmAppointment = async () => {
    if (!selectedPatient || !selectedProfessional || !selectedService || !selectedDate || !selectedTime) {
      alert('Por favor, complete todas as seleções');
      return;
    }
    
    setSaving(true);
    
    try {
      const appointmentData = {
        tenant_id: user?.tenant_id || '00000000-0000-0000-0000-000000000001',
        patient_id: selectedPatient.id,
        dentist_id: selectedProfessional.id,
        title: `${selectedService.name} - ${selectedPatient.first_name}`,
        description: `Agendamento de ${selectedService.name} para ${selectedPatient.first_name} ${selectedPatient.last_name}`,
        start_time: `${selectedDate}T${selectedTime}:00`,
        end_time: `${selectedDate}T${minutesToTime(timeToMinutes(selectedTime) + selectedService.duration_minutes)}:00`,
        status: 'scheduled',
        type: 'consultation',
        price: selectedService.clinic_price
      };
      
      const { error } = await supabase
        .from('appointments')
        .insert(appointmentData);
      
      if (error) {
        console.error('Erro ao salvar agendamento:', error);
        alert('Erro ao salvar agendamento: ' + error.message);
      } else {
        console.log('✅ Agendamento criado com sucesso');
        alert('Agendamento criado com sucesso!');
        
        // Reset do fluxo
        resetFlow();
      }
      
    } catch (error) {
      console.error('Erro ao confirmar agendamento:', error);
      alert('Erro ao confirmar agendamento');
    } finally {
      setSaving(false);
    }
  };

  const resetFlow = () => {
    setCurrentStep(1);
    setSelectedPatient(null);
    setSelectedProfessional(null);
    setSelectedService(null);
    setSelectedDate('');
    setSelectedTime('');
    setAvailableSlots([]);
  };

  const filteredPatients = patients.filter(patient => 
    patient.first_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.last_name.toLowerCase().includes(patientSearch.toLowerCase()) ||
    patient.phone.includes(patientSearch)
  );

  const getStepStatus = (step: number) => {
    if (step < currentStep) return 'completed';
    if (step === currentStep) return 'active';
    return 'pending';
  };

  const getStepIcon = (step: number, status: string) => {
    if (status === 'completed') return <CheckCircle className="h-5 w-5 text-green-600" />;
    if (status === 'active') return <div className="h-5 w-5 bg-blue-600 rounded-full flex items-center justify-center text-white text-xs font-bold">{step}</div>;
    return <div className="h-5 w-5 bg-gray-300 rounded-full flex items-center justify-center text-gray-600 text-xs font-bold">{step}</div>;
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">
          Novo Agendamento
        </h2>
        <p className="text-gray-600">
          Fluxo intuitivo: Paciente → Profissional → Serviço → Horário
        </p>
      </div>

      {/* Progress Steps */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          {[
            { id: 1, title: 'Paciente', icon: User },
            { id: 2, title: 'Profissional', icon: Stethoscope },
            { id: 3, title: 'Serviço', icon: FileText },
            { id: 4, title: 'Data', icon: Calendar },
            { id: 5, title: 'Horário', icon: Clock }
          ].map((step, index) => {
            const status = getStepStatus(step.id);
            const Icon = step.icon;
            
            return (
              <div key={step.id} className="flex flex-col items-center">
                <div className={`w-12 h-12 rounded-full flex items-center justify-center border-2 ${
                  status === 'completed' ? 'bg-green-500 border-green-500' :
                  status === 'active' ? 'bg-blue-500 border-blue-500' :
                  'bg-gray-200 border-gray-300'
                }`}>
                  {status === 'completed' ? (
                    <CheckCircle className="h-6 w-6 text-white" />
                  ) : (
                    <Icon className={`h-6 w-6 ${
                      status === 'active' ? 'text-white' : 'text-gray-500'
                    }`} />
                  )}
                </div>
                
                <div className="mt-2 text-center">
                  <div className={`text-sm font-medium ${
                    status === 'active' ? 'text-blue-600' : 
                    status === 'completed' ? 'text-green-600' : 'text-gray-500'
                  }`}>
                    {step.title}
                  </div>
                </div>
                
                {index < 4 && (
                  <ChevronRight className={`h-4 w-4 mt-6 ${
                    status === 'completed' ? 'text-green-500' : 'text-gray-300'
                  }`} />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Conteúdo por Etapa */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        
        {/* ETAPA 1: Seleção Paciente */}
        {currentStep === 1 && (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900">
              1. Selecione o Paciente
            </h3>
            
            {/* Busca de Paciente */}
            <div className="relative">
              <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar paciente por nome ou telefone..."
                value={patientSearch}
                onChange={(e) => setPatientSearch(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            {/* Lista de Pacientes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {filteredPatients.slice(0, 10).map((patient) => (
                <div
                  key={patient.id}
                  onClick={() => handlePatientSelect(patient)}
                  className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <User className="h-10 w-10 text-blue-600 bg-blue-100 rounded-full p-2" />
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {patient.first_name} {patient.last_name}
                      </h4>
                      <p className="text-sm text-gray-600">{patient.phone}</p>
                      <p className="text-xs text-gray-500">{patient.email}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {filteredPatients.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Nenhum paciente encontrado</p>
                <p className="text-sm">Verifique o termo de busca</p>
              </div>
            )}
          </div>
        )}

        {/* ETAPA 2: Seleção Profissional */}
        {currentStep === 2 && selectedPatient && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                2. Selecione o Profissional
              </h3>
              <div className="text-sm text-gray-600">
                Paciente: <strong>{selectedPatient.first_name} {selectedPatient.last_name}</strong>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {professionals.map((professional) => (
                <div
                  key={professional.id}
                  onClick={() => handleProfessionalSelect(professional)}
                  className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div className="flex items-center space-x-3">
                    <Stethoscope className="h-10 w-10 text-green-600 bg-green-100 rounded-full p-2" />
                    <div>
                      <h4 className="font-semibold text-gray-900">
                        {professional.first_name} {professional.last_name}
                      </h4>
                      <p className="text-sm text-gray-600 capitalize">
                        {professional.specialty_type || 'Profissional'}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <button
              onClick={() => setCurrentStep(1)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← Voltar para seleção de paciente
            </button>
          </div>
        )}

        {/* ETAPA 3: Seleção Serviço */}
        {currentStep === 3 && selectedProfessional && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                3. Selecione o Serviço
              </h3>
              <div className="text-sm text-gray-600">
                Profissional: <strong>{selectedProfessional.first_name} {selectedProfessional.last_name}</strong>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {services.map((service) => (
                <div
                  key={service.id}
                  onClick={() => handleServiceSelect(service)}
                  className="p-4 border border-gray-200 rounded-lg cursor-pointer hover:border-blue-500 hover:bg-blue-50 transition-colors"
                >
                  <div>
                    <h4 className="font-semibold text-gray-900">{service.name}</h4>
                    <div className="mt-2 space-y-1 text-sm text-gray-600">
                      <p>Duração: {service.duration_minutes} minutos</p>
                      <p className="font-medium text-green-600">
                        Valor: {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(service.clinic_price)}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            {services.length === 0 && (
              <div className="text-center py-8 text-gray-500">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Nenhum serviço disponível</p>
                <p className="text-sm">Para a especialidade {selectedProfessional.specialty_type}</p>
              </div>
            )}
            
            <button
              onClick={() => setCurrentStep(2)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← Voltar para seleção de profissional
            </button>
          </div>
        )}

        {/* ETAPA 4: Seleção Data */}
        {currentStep === 4 && selectedService && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                4. Selecione a Data
              </h3>
              <div className="text-sm text-gray-600">
                Serviço: <strong>{selectedService.name}</strong> ({selectedService.duration_minutes} min)
              </div>
            </div>
            
            <div className="max-w-md">
              <input
                type="date"
                min={new Date().toISOString().split('T')[0]}
                max={new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]}
                onChange={(e) => handleDateSelect(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              onClick={() => setCurrentStep(3)}
              className="text-blue-600 hover:text-blue-800 text-sm"
            >
              ← Voltar para seleção de serviço
            </button>
          </div>
        )}

        {/* ETAPA 5: Seleção Horário */}
        {currentStep === 5 && selectedDate && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-gray-900">
                5. Selecione o Horário
              </h3>
              <div className="text-sm text-gray-600">
                Data: <strong>{new Date(selectedDate).toLocaleDateString('pt-BR')}</strong>
              </div>
            </div>
            
            {availableSlots.length > 0 ? (
              <div className="grid grid-cols-4 md:grid-cols-6 gap-3">
                {availableSlots.map((slot) => (
                  <button
                    key={slot.time}
                    onClick={() => handleTimeSelect(slot.time)}
                    disabled={!slot.available}
                    className={`p-3 rounded-lg text-sm font-medium transition-colors ${
                      selectedTime === slot.time
                        ? 'bg-blue-600 text-white'
                        : slot.available
                        ? 'bg-green-100 text-green-800 hover:bg-green-200'
                        : 'bg-red-100 text-red-800 cursor-not-allowed'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-gray-500">
                <Clock className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Nenhum horário disponível</p>
                <p className="text-sm">Profissional não atende nesta data</p>
              </div>
            )}
            
            <div className="flex justify-between">
              <button
                onClick={() => setCurrentStep(4)}
                className="text-blue-600 hover:text-blue-800 text-sm"
              >
                ← Voltar para seleção de data
              </button>
              
              {selectedTime && (
                <button
                  onClick={handleConfirmAppointment}
                  disabled={saving}
                  className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-6 py-2 rounded-lg flex items-center space-x-2"
                >
                  {saving ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <CheckCircle className="h-4 w-4" />
                  )}
                  <span>{saving ? 'Agendando...' : 'Confirmar Agendamento'}</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Resumo da Seleção */}
      {currentStep > 1 && (
        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
          <h4 className="font-medium text-blue-900 mb-3">Resumo do Agendamento</h4>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            {selectedPatient && (
              <div>
                <div className="text-blue-700 font-medium">Paciente</div>
                <div className="text-blue-900">{selectedPatient.first_name} {selectedPatient.last_name}</div>
              </div>
            )}
            
            {selectedProfessional && (
              <div>
                <div className="text-blue-700 font-medium">Profissional</div>
                <div className="text-blue-900">{selectedProfessional.first_name} {selectedProfessional.last_name}</div>
              </div>
            )}
            
            {selectedService && (
              <div>
                <div className="text-blue-700 font-medium">Serviço</div>
                <div className="text-blue-900">{selectedService.name}</div>
              </div>
            )}
            
            {selectedDate && selectedTime && (
              <div>
                <div className="text-blue-700 font-medium">Data/Hora</div>
                <div className="text-blue-900">
                  {new Date(selectedDate).toLocaleDateString('pt-BR')} às {selectedTime}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
