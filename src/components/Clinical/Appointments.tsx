import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Calendar, Clock, User, Phone, CheckCircle, X, Edit, Users, Stethoscope, FileText } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { supabase } from '../../lib/supabase';
import AppointmentForm from './AppointmentForm';

interface Appointment {
  id: string;
  tenant_id: string;
  patient_id: string;
  dentist_id: string;
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  status: string;
  type: string;
  room?: string;
  price?: number;
  patient?: any;
  dentist?: any;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  phone?: string;
  email?: string;
}

interface Professional {
  id: string;
  first_name: string;
  last_name: string;
  professional_type: string;
  specialty?: string;
}

interface Service {
  id: string;
  name: string;
  category: string;
  duration_minutes: number;
  clinic_price: number;
}

export default function Appointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [patients, setPatients] = useState<Patient[]>([]);
  const [professionals, setProfessionals] = useState<Professional[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [dateFilter, setDateFilter] = useState('today');
  const [searchType, setSearchType] = useState('patients'); // 'patients', 'professionals', 'services'
  const [showAppointmentForm, setShowAppointmentForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [selectedService, setSelectedService] = useState<Service | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      
             // Carregar dados REAIS do banco (sem mock) - QUERY PADRONIZADA
       const [appointmentsRes, patientsRes, professionalsRes, servicesRes] = await Promise.all([
         supabase.from('appointments').select(`
           *,
           patients!inner(id, first_name, last_name, cpf, phone, email),
           profiles!dentist_id(id, first_name, last_name, role, professional_type)
         `).eq('tenant_id', '00000000-0000-0000-0000-000000000001'),
        
        supabase.from('patients').select('*').eq('tenant_id', '00000000-0000-0000-0000-000000000001'),
        
        supabase.from('profiles').select('*')
          .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
          .in('role', ['professional', 'admin']),
          
        supabase.from('services').select('*')
          .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
          .eq('active', true)
      ]);

      // Usar dados reais do banco
      const appointmentsData = appointmentsRes.data || [];
      const patientsData = patientsRes.data || [];
      const professionalsData = professionalsRes.data || [];
      const servicesData = servicesRes.data || [];

      console.log('✅ Dados reais carregados:', {
        appointments: appointmentsData.length,
        patients: patientsData.length,
        professionals: professionalsData.length,
        services: servicesData.length
      });

      setAppointments(appointmentsData);
      setPatients(patientsData);
      setProfessionals(professionalsData);
      setServices(servicesData);
    } catch (error) {
      console.error('Erro ao carregar dados reais:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveAppointment = async (appointmentData: any) => {
    // Handle save logic here
    await loadData();
    setShowAppointmentForm(false);
    setEditingAppointment(null);
  };

  const handleNewAppointment = () => {
    setEditingAppointment(null);
    setShowAppointmentForm(true);
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setShowAppointmentForm(true);
  };

  const handleDeleteAppointment = async (appointmentId: string) => {
    if (window.confirm('Tem certeza que deseja cancelar este agendamento?')) {
      // Implementar lógica de cancelamento
      await loadData();
    }
  };

  const formatDateTime = (dateTimeString: string) => {
    const date = new Date(dateTimeString);
    const dateStr = date.toLocaleDateString('pt-BR');
    const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    return { date: dateStr, time: timeStr };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'no-show':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'scheduled':
        return 'Agendado';
      case 'completed':
        return 'Concluído';
      case 'cancelled':
        return 'Cancelado';
      case 'no-show':
        return 'Faltou';
      default:
        return status;
    }
  };

  // Filtros
  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = 
      appointment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patient?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.patient?.last_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.dentist?.first_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.dentist?.last_name?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'ALL' || appointment.status === statusFilter;

    const appointmentDate = new Date(appointment.start_time);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    let matchesDate = true;
    switch (dateFilter) {
      case 'today':
        matchesDate = appointmentDate >= today && appointmentDate < tomorrow;
        break;
      case 'week':
        const weekEnd = new Date(today);
        weekEnd.setDate(weekEnd.getDate() + 7);
        matchesDate = appointmentDate >= today && appointmentDate < weekEnd;
        break;
      case 'month':
        const monthEnd = new Date(today);
        monthEnd.setMonth(monthEnd.getMonth() + 1);
        matchesDate = appointmentDate >= today && appointmentDate < monthEnd;
        break;
    }

    return matchesSearch && matchesStatus && matchesDate;
  });

  // Filtros para busca de pacientes, profissionais e serviços
  const filteredPatients = patients.filter(patient => 
    `${patient.first_name} ${patient.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone?.includes(searchTerm) ||
    patient.email?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredProfessionals = professionals.filter(professional =>
    `${professional.first_name} ${professional.last_name}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    professional.professional_type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    professional.specialty?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const filteredServices = services.filter(service =>
    service.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    service.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <h2 className="text-3xl font-bold text-gray-900">Agendar</h2>
            <p className="text-gray-600">Sistema de agendamento com busca de pacientes, profissionais e serviços</p>
          </div>
          <button 
            onClick={handleNewAppointment}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Agendamento</span>
          </button>
        </div>

        {/* Abas de busca */}
        <div className="flex space-x-1 mb-6 bg-gray-100 p-1 rounded-lg">
          <button
            onClick={() => setSearchType('patients')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              searchType === 'patients' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Users className="h-5 w-5" />
            <span>Pacientes</span>
          </button>
          <button
            onClick={() => setSearchType('professionals')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              searchType === 'professionals' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Stethoscope className="h-5 w-5" />
            <span>Profissionais</span>
          </button>
          <button
            onClick={() => setSearchType('services')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              searchType === 'services' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <FileText className="h-5 w-5" />
            <span>Serviços</span>
          </button>
          <button
            onClick={() => setSearchType('appointments')}
            className={`flex-1 flex items-center justify-center space-x-2 py-2 px-4 rounded-md transition-colors ${
              searchType === 'appointments' 
                ? 'bg-white text-blue-600 shadow-sm' 
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Calendar className="h-5 w-5" />
            <span>Agendamentos</span>
          </button>
        </div>

        {/* Barra de busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder={
                searchType === 'patients' ? 'Buscar pacientes por nome, telefone ou email...' :
                searchType === 'professionals' ? 'Buscar profissionais por nome ou especialidade...' :
                searchType === 'services' ? 'Buscar serviços por nome ou categoria...' :
                'Buscar agendamentos por paciente ou procedimento...'
              }
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          {searchType === 'appointments' && (
            <div className="flex space-x-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ALL">Todos os status</option>
                <option value="scheduled">Agendado</option>
                <option value="completed">Concluído</option>
                <option value="cancelled">Cancelado</option>
                <option value="no-show">Faltou</option>
              </select>
              
              <select
                value={dateFilter}
                onChange={(e) => setDateFilter(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="today">Hoje</option>
                <option value="week">Esta semana</option>
                <option value="month">Este mês</option>
                <option value="all">Todos</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* Conteúdo baseado no tipo de busca */}
      {searchType === 'patients' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Pacientes Cadastrados ({filteredPatients.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredPatients.map((patient) => (
                <div 
                  key={patient.id} 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    selectedPatient?.id === patient.id 
                      ? 'border-blue-500 bg-blue-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedPatient(patient)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-2 rounded-full">
                      <User className="h-5 w-5 text-blue-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        {patient.first_name} {patient.last_name}
                      </h4>
                      {patient.phone && (
                        <p className="text-sm text-gray-600 flex items-center">
                          <Phone className="h-4 w-4 mr-1" />
                          {patient.phone}
                        </p>
                      )}
                      {patient.email && (
                        <p className="text-sm text-gray-600">{patient.email}</p>
                      )}
                    </div>
                  </div>
                  {selectedPatient?.id === patient.id && (
                    <div className="mt-3 pt-3 border-t border-blue-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNewAppointment();
                        }}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        Agendar Consulta
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {searchType === 'professionals' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Profissionais Cadastrados ({filteredProfessionals.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredProfessionals.map((professional) => (
                <div 
                  key={professional.id} 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    selectedProfessional?.id === professional.id 
                      ? 'border-green-500 bg-green-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedProfessional(professional)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 p-2 rounded-full">
                      <Stethoscope className="h-5 w-5 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">
                        Dr(a). {professional.first_name} {professional.last_name}
                      </h4>
                      <p className="text-sm text-gray-600 capitalize">
                        {professional.professional_type}
                      </p>
                      {professional.specialty && (
                        <p className="text-sm text-gray-500">{professional.specialty}</p>
                      )}
                    </div>
                  </div>
                  {selectedProfessional?.id === professional.id && (
                    <div className="mt-3 pt-3 border-t border-green-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          // Navegar para agenda do profissional
                          window.location.hash = `#professional-schedule-${professional.id}`;
                        }}
                        className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        Ver Agenda
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {searchType === 'services' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Serviços Disponíveis ({filteredServices.length})
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredServices.map((service) => (
                <div 
                  key={service.id} 
                  className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-md ${
                    selectedService?.id === service.id 
                      ? 'border-purple-500 bg-purple-50' 
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => setSelectedService(service)}
                >
                  <div className="flex items-center space-x-3">
                    <div className="bg-purple-100 p-2 rounded-full">
                      <FileText className="h-5 w-5 text-purple-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900">{service.name}</h4>
                      <p className="text-sm text-gray-600">{service.category}</p>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-gray-500">
                          <Clock className="h-4 w-4 inline mr-1" />
                          {service.duration_minutes} min
                        </span>
                        <span className="text-sm font-medium text-green-600">
                          R$ {service.clinic_price?.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  {selectedService?.id === service.id && (
                    <div className="mt-3 pt-3 border-t border-purple-200">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNewAppointment();
                        }}
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white py-2 px-4 rounded-lg text-sm transition-colors"
                      >
                        Agendar Serviço
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {searchType === 'appointments' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Agendamentos ({filteredAppointments.length})
            </h3>
            <div className="space-y-4">
              {filteredAppointments.map((appointment) => {
                const { date, time } = formatDateTime(appointment.start_time);
                const endTime = formatDateTime(appointment.end_time).time;
                
                return (
                  <div key={appointment.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="bg-blue-100 p-3 rounded-lg">
                          <Calendar className="h-6 w-6 text-blue-600" />
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900">{appointment.title}</h4>
                          <div className="flex items-center space-x-4 text-sm text-gray-600 mt-1">
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              {date} • {time} - {endTime}
                            </span>
                            {appointment.patient && (
                              <span className="flex items-center">
                                <User className="h-4 w-4 mr-1" />
                                {appointment.patient.first_name} {appointment.patient.last_name}
                              </span>
                            )}
                            {appointment.dentist && (
                              <span>
                                Dr(a). {appointment.dentist.first_name} {appointment.dentist.last_name}
                              </span>
                            )}
                            {appointment.room && (
                              <span>📍 {appointment.room}</span>
                            )}
                          </div>
                          {appointment.description && (
                            <p className="text-sm text-gray-500 mt-1">{appointment.description}</p>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-3">
                        {appointment.price && (
                          <span className="text-sm font-medium text-green-600">
                            R$ {appointment.price.toFixed(2)}
                          </span>
                        )}
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(appointment.status)}`}>
                          {getStatusText(appointment.status)}
                        </span>
                        
                        <div className="flex space-x-1">
                          <button 
                            onClick={() => handleEditAppointment(appointment)}
                            className="text-blue-600 hover:text-blue-800 p-2 rounded-lg hover:bg-blue-50 transition-colors"
                            title="Editar agendamento"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          {appointment.status === 'scheduled' && (
                            <>
                              <button 
                                className="text-green-600 hover:text-green-800 p-2 rounded-lg hover:bg-green-50 transition-colors"
                                title="Marcar como concluído"
                              >
                                <CheckCircle className="h-4 w-4" />
                              </button>
                              <button 
                                onClick={() => handleDeleteAppointment(appointment.id)}
                                className="text-red-600 hover:text-red-800 p-2 rounded-lg hover:bg-red-50 transition-colors"
                                title="Cancelar agendamento"
                              >
                                <X className="h-4 w-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {filteredAppointments.length === 0 && (
                <div className="text-center py-12">
                  <Calendar className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg">Nenhum agendamento encontrado</p>
                  <p className="text-gray-400 text-sm mt-2">
                    {searchTerm ? 'Tente ajustar sua busca' : 'Crie um novo agendamento para começar'}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal de formulário de agendamento */}
      {showAppointmentForm && (
        <AppointmentForm
          isOpen={showAppointmentForm}
          onClose={() => {
            setShowAppointmentForm(false);
            setEditingAppointment(null);
          }}
          onSave={handleSaveAppointment}
          editingAppointment={editingAppointment}
          selectedPatient={selectedPatient}
          selectedProfessional={selectedProfessional}
          selectedService={selectedService}
        />
      )}
    </div>
  );
}