import React, { useState, useEffect } from 'react';
import { X, Calendar, Clock, User, DollarSign, FileText, Search, ChevronDown } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { validateCPF, formatCPF } from '../../utils/validators';
import { validateProfessionalService } from '../../data/tussCbhpmData';

interface AppointmentFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (appointment: any) => void;
  editingAppointment?: any;
  selectedPatient?: any;
  selectedProfessional?: any;
  selectedService?: any;
  prefilledData?: any;
}

export default function AppointmentForm({ 
  isOpen, 
  onClose, 
  onSave, 
  editingAppointment, 
  selectedPatient, 
  selectedProfessional, 
  selectedService, 
  prefilledData 
}: AppointmentFormProps) {
  const [patients, setPatients] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filteredServices, setFilteredServices] = useState<any[]>([]);
  const [filteredProfessionals, setFilteredProfessionals] = useState<any[]>([]);
  const [showNewPatient, setShowNewPatient] = useState(false);
  const [serviceSearch, setServiceSearch] = useState('');
  const [professionalSearch, setProfessionalSearch] = useState('');
  
  const [formData, setFormData] = useState({
    // Dados do agendamento
    title: '',
    description: '',
    start_time: '',
    end_time: '',
    type: 'consultation',
    room: '',
    
    // Paciente
    patient_id: '',
    patient_cpf: '',
    
    // Novo paciente (se necessário)
    new_patient: {
      first_name: '',
      last_name: '',
      cpf: '',
      phone: '',
      email: ''
    },
    
    // Profissional e serviço
    dentist_id: '',
    service_id: '',
    price: 0,
    
    // Observações
    observations: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (editingAppointment) {
        populateForm(editingAppointment);
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingAppointment]);

  // Pré-preencher dados quando props são fornecidos
  useEffect(() => {
    if (isOpen && !editingAppointment) {
      const updates: any = {};

      // Pré-preencher paciente selecionado
      if (selectedPatient) {
        updates.patient_id = selectedPatient.id;
        if (selectedPatient.cpf) {
          updates.patient_cpf = selectedPatient.cpf;
        }
      }

      // Pré-preencher profissional selecionado
      if (selectedProfessional) {
        updates.dentist_id = selectedProfessional.id;
      }

      // Pré-preencher serviço selecionado
      if (selectedService) {
        updates.service_id = selectedService.id;
        updates.title = selectedService.name;
        updates.price = selectedService.clinic_price || 0;
        updates.description = selectedService.description || '';
      }

      // Pré-preencher dados adicionais (horários, etc.)
      if (prefilledData) {
        Object.assign(updates, prefilledData);
      }

      if (Object.keys(updates).length > 0) {
        setFormData(prev => ({ ...prev, ...updates }));
      }
    }
  }, [isOpen, selectedPatient, selectedProfessional, selectedService, prefilledData, editingAppointment]);

  // Filtrar serviços baseado no profissional selecionado e busca
  useEffect(() => {
    let filtered = services;

    // Filtrar por profissional se selecionado
    if (formData.dentist_id && professionals.length > 0) {
      const selectedProfessional = professionals.find(p => p.id === formData.dentist_id);
      if (selectedProfessional) {
        filtered = services.filter(service => 
          validateProfessionalService(selectedProfessional.professional_type, service.specialty_category || 'odontologia')
        );
      }
    }

    // Filtrar por busca
    if (serviceSearch.trim()) {
      filtered = filtered.filter(service =>
        service.name.toLowerCase().includes(serviceSearch.toLowerCase()) ||
        service.category.toLowerCase().includes(serviceSearch.toLowerCase()) ||
        service.tuss_code?.includes(serviceSearch) ||
        service.cbhpm_code?.includes(serviceSearch)
      );
    }

    setFilteredServices(filtered);
  }, [formData.dentist_id, professionals, services, serviceSearch]);

  // Filtrar profissionais baseado na busca
  useEffect(() => {
    let filtered = professionals;

    if (professionalSearch.trim()) {
      filtered = professionals.filter(professional =>
        `${professional.first_name} ${professional.last_name}`.toLowerCase().includes(professionalSearch.toLowerCase()) ||
        professional.professional_type.toLowerCase().includes(professionalSearch.toLowerCase()) ||
        professional.specialty?.toLowerCase().includes(professionalSearch.toLowerCase())
      );
    }

    setFilteredProfessionals(filtered);
  }, [professionals, professionalSearch]);
  const loadFormData = async () => {
    try {
      const [patientsData, servicesData, professionalsData] = await Promise.all([
        FinancialService.getPatients(),
        FinancialService.getServicesCatalog(),
        FinancialService.getProfessionals()
      ]);
      
      setPatients(patientsData);
      setServices(servicesData);
      setProfessionals(professionalsData);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const populateForm = (appointment: any) => {
    setFormData({
      title: appointment.title || '',
      description: appointment.description || '',
      start_time: appointment.start_time ? appointment.start_time.slice(0, 16) : '',
      end_time: appointment.end_time ? appointment.end_time.slice(0, 16) : '',
      type: appointment.type || 'consultation',
      room: appointment.room || '',
      patient_id: appointment.patient_id || '',
      patient_cpf: '',
      new_patient: {
        first_name: '',
        last_name: '',
        cpf: '',
        phone: '',
        email: ''
      },
      dentist_id: appointment.dentist_id || '',
      service_id: appointment.service_id || '',
      price: appointment.price || 0,
      observations: appointment.observations || ''
    });
  };

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      start_time: '',
      end_time: '',
      type: 'consultation',
      room: '',
      patient_id: '',
      patient_cpf: '',
      new_patient: {
        first_name: '',
        last_name: '',
        cpf: '',
        phone: '',
        email: ''
      },
      dentist_id: '',
      service_id: '',
      price: 0,
      observations: ''
    });
    setShowNewPatient(false);
    setServiceSearch('');
    setProfessionalSearch('');
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.start_time) {
      newErrors.start_time = 'Data e hora são obrigatórias';
    }

    if (!formData.dentist_id) {
      newErrors.dentist_id = 'Profissional é obrigatório';
    }

    if (!formData.patient_id && !showNewPatient) {
      newErrors.patient_id = 'Paciente é obrigatório';
    }

    if (showNewPatient) {
      if (!formData.new_patient.first_name.trim()) {
        newErrors.new_patient_name = 'Nome do paciente é obrigatório';
      }
      if (!formData.new_patient.cpf.trim()) {
        newErrors.new_patient_cpf = 'CPF do paciente é obrigatório';
      } else if (!validateCPF(formData.new_patient.cpf)) {
        newErrors.new_patient_cpf = 'CPF inválido';
      }
    }

    if (!formData.service_id) {
      newErrors.service_id = 'Serviço é obrigatório';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      
      let patientId = formData.patient_id;
      
      // Criar novo paciente se necessário
      if (showNewPatient) {
        const newPatient = await FinancialService.createPatient({
          first_name: formData.new_patient.first_name,
          last_name: formData.new_patient.last_name,
          cpf: formData.new_patient.cpf,
          phone: formData.new_patient.phone,
          email: formData.new_patient.email,
          status: 'active'
        });
        
        if (newPatient) {
          patientId = newPatient.id;
        }
      }

      // Calcular horário de fim se não fornecido
      let endTime = formData.end_time;
      if (!endTime && formData.start_time) {
        const startDate = new Date(formData.start_time);
        const selectedService = services.find(s => s.id === formData.service_id);
        const duration = selectedService?.duration_minutes || 60;
        startDate.setMinutes(startDate.getMinutes() + duration);
        endTime = startDate.toISOString().slice(0, 16);
      }

      const appointmentData = {
        title: formData.title || `${services.find(s => s.id === formData.service_id)?.name || 'Consulta'}`,
        description: formData.description,
        start_time: new Date(formData.start_time).toISOString(),
        end_time: new Date(endTime).toISOString(),
        type: formData.type,
        room: formData.room,
        patient_id: patientId,
        dentist_id: formData.dentist_id,
        service_id: formData.service_id,
        price: formData.price,
        status: 'scheduled',
        observations: formData.observations
      };

      await onSave(appointmentData);
      onClose();
    } catch (error) {
      console.error('Erro ao salvar agendamento:', error);
      setErrors({ general: 'Erro ao salvar agendamento' });
    } finally {
      setLoading(false);
    }
  };

  const handlePatientCPFSearch = async (cpf: string) => {
    if (cpf.length === 11) {
      const patient = patients.find(p => p.cpf.replace(/\D/g, '') === cpf);
      if (patient) {
        setFormData(prev => ({ ...prev, patient_id: patient.id }));
        setShowNewPatient(false);
      } else {
        setShowNewPatient(true);
        setFormData(prev => ({
          ...prev,
          patient_id: '',
          new_patient: { ...prev.new_patient, cpf }
        }));
      }
    }
  };

  const handleServiceChange = (serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    setFormData(prev => ({
      ...prev,
      service_id: serviceId,
      price: service?.clinic_price || service?.unit_price || 0,
      title: service?.name || ''
    }));
    setServiceSearch(''); // Limpar busca após seleção
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingAppointment ? 'Editar Agendamento' : 'Novo Agendamento'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Data e Hora */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Data e Horário</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data e Hora de Início *
                </label>
                <input
                  type="datetime-local"
                  value={formData.start_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_time: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.start_time ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.start_time && <p className="text-red-500 text-xs mt-1">{errors.start_time}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data e Hora de Fim
                </label>
                <input
                  type="datetime-local"
                  value={formData.end_time}
                  onChange={(e) => setFormData(prev => ({ ...prev, end_time: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Sala/Consultório
                </label>
                <input
                  type="text"
                  value={formData.room}
                  onChange={(e) => setFormData(prev => ({ ...prev, room: e.target.value }))}
                  placeholder="Ex: Consultório 1"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Paciente */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Paciente</h4>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CPF do Paciente *
                </label>
                <input
                  type="text"
                  value={formData.patient_cpf}
                  onChange={(e) => {
                    const cpf = e.target.value.replace(/\D/g, '');
                    setFormData(prev => ({ ...prev, patient_cpf: cpf }));
                    handlePatientCPFSearch(cpf);
                  }}
                                      placeholder="Digite o nome do paciente para buscar"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                {formData.patient_cpf && (
                  <p className="text-xs text-gray-500 mt-1">
                    Formatado: {formatCPF(formData.patient_cpf)}
                  </p>
                )}
              </div>

              {formData.patient_id && !showNewPatient && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                  <p className="text-green-800 text-sm">
                    ✓ Paciente encontrado: {patients.find(p => p.id === formData.patient_id)?.first_name} {patients.find(p => p.id === formData.patient_id)?.last_name}
                  </p>
                </div>
              )}

              {showNewPatient && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h5 className="font-medium text-blue-900 mb-3">Cadastrar Novo Paciente</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Nome *
                      </label>
                      <input
                        type="text"
                        value={formData.new_patient.first_name}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          new_patient: { ...prev.new_patient, first_name: e.target.value }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                      {errors.new_patient_name && <p className="text-red-500 text-xs mt-1">{errors.new_patient_name}</p>}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Sobrenome *
                      </label>
                      <input
                        type="text"
                        value={formData.new_patient.last_name}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          new_patient: { ...prev.new_patient, last_name: e.target.value }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Telefone
                      </label>
                      <input
                        type="text"
                        value={formData.new_patient.phone}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          new_patient: { ...prev.new_patient, phone: e.target.value }
                        }))}
                        placeholder="(11) 99999-9999"
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.new_patient.email}
                        onChange={(e) => setFormData(prev => ({
                          ...prev,
                          new_patient: { ...prev.new_patient, email: e.target.value }
                        }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Profissional e Serviço */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Profissional e Serviço</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Profissional *
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar profissional por nome ou especialidade..."
                      value={professionalSearch}
                      onChange={(e) => setProfessionalSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  {professionalSearch && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredProfessionals.length > 0 ? (
                        filteredProfessionals.map(prof => (
                          <div
                            key={prof.id}
                            className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            onClick={() => {
                              setFormData(prev => ({ ...prev, dentist_id: prof.id }));
                              setProfessionalSearch(`Dr(a). ${prof.first_name} ${prof.last_name}`);
                            }}
                          >
                            <div className="font-medium text-gray-900">
                              Dr(a). {prof.first_name} {prof.last_name}
                            </div>
                            <div className="text-sm text-gray-600 capitalize">
                              {prof.professional_type}
                              {prof.specialty && ` • ${prof.specialty}`}
                            </div>
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-gray-500 text-sm">
                          Nenhum profissional encontrado
                        </div>
                      )}
                    </div>
                  )}
                  
                  {!professionalSearch && formData.dentist_id && (
                    <div className="mt-2 p-2 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="text-sm font-medium text-blue-900">
                        {(() => {
                          const selected = professionals.find(p => p.id === formData.dentist_id);
                          return selected ? `Dr(a). ${selected.first_name} ${selected.last_name}` : 'Profissional selecionado';
                        })()}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, dentist_id: '' }));
                          setProfessionalSearch('');
                        }}
                        className="text-xs text-blue-600 hover:text-blue-800 mt-1"
                      >
                        Alterar profissional
                      </button>
                    </div>
                  )}
                </div>
                {errors.dentist_id && <p className="text-red-500 text-xs mt-1">{errors.dentist_id}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Serviço *
                </label>
                <div className="relative">
                  <div className="relative">
                    <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <input
                      type="text"
                      placeholder="Buscar serviço por nome, categoria ou código..."
                      value={serviceSearch}
                      onChange={(e) => setServiceSearch(e.target.value)}
                      className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  {serviceSearch && (
                    <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-60 overflow-y-auto">
                      {filteredServices.length > 0 ? (
                        filteredServices.map(service => (
                          <div
                            key={service.id}
                            className="p-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0"
                            onClick={() => handleServiceChange(service.id)}
                          >
                            <div className="font-medium text-gray-900">
                              {service.tuss_code && (
                                <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded mr-2">
                                  {service.tuss_code}
                                </span>
                              )}
                              {service.name}
                            </div>
                            <div className="flex items-center justify-between mt-1">
                              <span className="text-sm text-gray-600">{service.category}</span>
                              <span className="text-sm font-medium text-green-600">
                                {new Intl.NumberFormat('pt-BR', {
                                  style: 'currency',
                                  currency: 'BRL'
                                }).format(service.clinic_price || service.unit_price || 0)}
                              </span>
                            </div>
                            {service.duration_minutes && (
                              <div className="text-xs text-gray-500 mt-1">
                                <Clock className="h-3 w-3 inline mr-1" />
                                {service.duration_minutes} minutos
                              </div>
                            )}
                          </div>
                        ))
                      ) : (
                        <div className="p-3 text-gray-500 text-sm">
                          {formData.dentist_id && filteredServices.length === 0 ? 
                            'Nenhum serviço disponível para este profissional' :
                            'Nenhum serviço encontrado'
                          }
                        </div>
                      )}
                    </div>
                  )}
                  
                  {!serviceSearch && formData.service_id && (
                    <div className="mt-2 p-2 bg-green-50 border border-green-200 rounded-lg">
                      <div className="text-sm font-medium text-green-900">
                        {(() => {
                          const selected = services.find(s => s.id === formData.service_id);
                          return selected ? selected.name : 'Serviço selecionado';
                        })()}
                      </div>
                      {(() => {
                        const selected = services.find(s => s.id === formData.service_id);
                        return selected && (
                          <div className="text-xs text-green-700 mt-1">
                            {selected.category} • {new Intl.NumberFormat('pt-BR', {
                              style: 'currency',
                              currency: 'BRL'
                            }).format(selected.clinic_price || selected.unit_price || 0)}
                          </div>
                        );
                      })()}
                      <button
                        type="button"
                        onClick={() => {
                          setFormData(prev => ({ ...prev, service_id: '', title: '', price: 0 }));
                          setServiceSearch('');
                        }}
                        className="text-xs text-green-600 hover:text-green-800 mt-1"
                      >
                        Alterar serviço
                      </button>
                    </div>
                  )}
                </div>
                {errors.service_id && <p className="text-red-500 text-xs mt-1">{errors.service_id}</p>}
                {formData.dentist_id && !serviceSearch && filteredServices.length === 0 && (
                  <p className="text-yellow-600 text-xs mt-1">
                    Nenhum serviço disponível para este tipo de profissional
                  </p>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor do Serviço
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.price}
                  onChange={(e) => setFormData(prev => ({ ...prev, price: parseFloat(e.target.value) || 0 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Atendimento
                </label>
                <select
                  value={formData.type}
                  onChange={(e) => setFormData(prev => ({ ...prev, type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="consultation">Consulta</option>
                  <option value="procedure">Procedimento</option>
                  <option value="followup">Retorno</option>
                  <option value="emergency">Emergência</option>
                </select>
              </div>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.observations}
              onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Observações sobre o agendamento..."
            />
          </div>

          {/* Erro geral */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-end space-x-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Calendar className="h-4 w-4" />
                  <span>{editingAppointment ? 'Atualizar' : 'Agendar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}