import React, { useState, useEffect } from 'react';
import { Search, Users, UserPlus, Calendar, Clock } from 'lucide-react';
import { FinancialService } from '../../../services/financialService';
import { WizardAvaliacaoService } from '../../../services/wizardAvaliacaoService';
import { PatientSelection } from '../../../types/wizardAvaliacao';

interface EtapaSelecaoPacienteProps {
  data: PatientSelection;
  onComplete: (data: PatientSelection) => void;
}

interface Patient {
  id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  phone?: string;
  email?: string;
  status: string;
}

interface ScheduledPatient extends Patient {
  appointment_time: string;
  appointment_type: string;
  dentist_name: string;
}

export default function EtapaSelecaoPaciente({ data, onComplete }: EtapaSelecaoPacienteProps) {
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState(data.search_term || '');
  const [selectedType, setSelectedType] = useState<'scheduled' | 'walk_in'>(data.patient_type || 'scheduled');
  const [selectedPatient, setSelectedPatient] = useState(data.patient_id || '');
  const [forceUpdate, setForceUpdate] = useState(0);
  const [scheduledPatients, setScheduledPatients] = useState<ScheduledPatient[]>([]);
  const [searchResults, setSearchResults] = useState<Patient[]>([]);
  const [error, setError] = useState('');

  useEffect(() => {
    if (selectedType === 'scheduled') {
      loadScheduledPatients();
    }
  }, [selectedType]);

  useEffect(() => {
    if (selectedType === 'walk_in' && searchTerm.length >= 3) {
      searchPatients();
    }
  }, [searchTerm, selectedType]);

  const loadScheduledPatients = async () => {
    try {
      setLoading(true);
      setError('');
      
      const today = new Date().toISOString().split('T')[0];
      const patients = await WizardAvaliacaoService.getScheduledPatients(today, today);
      setScheduledPatients(patients || []);
      
      console.log('📅 Agendamentos carregados:', patients?.length || 0, 'para hoje:', today);
      
    } catch (error) {
      console.error('Erro ao carregar pacientes agendados:', error);
      setError('Erro ao carregar agendamentos. Tente novamente.');
      setScheduledPatients([]);
    } finally {
      setLoading(false);
    }
  };

  const searchPatients = async () => {
    try {
      setLoading(true);
      const patients = await FinancialService.searchPatients(searchTerm);
      setSearchResults(patients);
    } catch (error) {
      console.error('Erro ao buscar pacientes:', error);
      setError('Erro ao buscar pacientes');
    } finally {
      setLoading(false);
    }
  };

  const handlePatientSelect = (patientId: string) => {
    setSelectedPatient(patientId);
    setError('');
    setForceUpdate(prev => prev + 1); // Forçar re-render
    
    // Completar etapa silenciosamente após seleção
    const selectionData: PatientSelection = {
      patient_id: patientId,
      patient_type: selectedType,
      search_term: searchTerm || undefined
    };
    
    onComplete(selectionData);
  };

  const handleContinue = () => {
    console.log('🔧 handleContinue chamado - selectedPatient:', selectedPatient);
    
    // Auto-selecionar se necessário
    let patientId = selectedPatient;
    if (!patientId && scheduledPatients.length > 0) {
      const firstPatient = scheduledPatients[0];
      patientId = firstPatient.patients?.id || firstPatient.patient_id || firstPatient.id;
      console.log('🔄 handleContinue auto-selecionando:', patientId);
    }

    if (!patientId) {
      setError('Por favor, selecione um paciente para continuar');
      return;
    }

    const selectionData: PatientSelection = {
      patient_id: patientId,
      patient_type: selectedType,
      search_term: searchTerm || undefined
    };

    console.log('🚀 handleContinue chamando onComplete:', selectionData);
    onComplete(selectionData);
    console.log('🎯 onComplete executado');
  };

  const formatTime = (timeString: string) => {
    return new Date(timeString).toLocaleTimeString('pt-BR', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Seleção do Paciente
        </h3>
        <p className="text-gray-600">
          Selecione o paciente que será atendido nesta avaliação.
        </p>
      </div>

      {/* Tipo de Paciente */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-3">
          Tipo de Paciente
        </label>
        <div className="flex space-x-4">
          <button
            onClick={() => setSelectedType('scheduled')}
            className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
              selectedType === 'scheduled'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            aria-label="Paciente agendado"
            title="Selecionar paciente agendado para hoje"
          >
            <div className="flex items-center justify-center space-x-3">
              <Calendar className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Paciente Agendado</div>
                <div className="text-sm text-gray-500">Consultas marcadas para hoje</div>
              </div>
            </div>
          </button>

          <button
            onClick={() => setSelectedType('walk_in')}
            className={`flex-1 p-4 border-2 rounded-lg transition-colors ${
              selectedType === 'walk_in'
                ? 'border-blue-500 bg-blue-50 text-blue-700'
                : 'border-gray-200 hover:border-gray-300'
            }`}
            aria-label="Paciente presencial"
            title="Buscar paciente presencial"
          >
            <div className="flex items-center justify-center space-x-3">
              <UserPlus className="h-5 w-5" />
              <div className="text-left">
                <div className="font-medium">Paciente Presencial</div>
                <div className="text-sm text-gray-500">Buscar pacientes cadastrados</div>
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Lista de Pacientes Agendados */}
      {selectedType === 'scheduled' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Pacientes Agendados para Hoje
          </label>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <p className="text-red-700 text-sm">{error}</p>
            </div>
          )}

          {loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-2 text-gray-500">Carregando agendamentos...</p>
            </div>
          ) : scheduledPatients.length === 0 ? (
            <div className="text-center py-8 bg-gray-50 rounded-lg">
              <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">Nenhum agendamento no período selecionado</p>
              <p className="text-xs text-gray-400 mt-1">Agendamentos para hoje</p>
            </div>
          ) : (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {scheduledPatients.map((patient) => (
                <div
                  key={patient.id}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const patientId = patient.patients?.id || patient.patient_id || patient.id;
                    console.log('🔍 Card clicado - Patient data:', { 
                      patientId, 
                      patientObject: patient,
                      patientsNested: patient.patients 
                    });
                    handlePatientSelect(patientId);
                  }}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedPatient === (patient.patients?.id || patient.patient_id || patient.id)
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Users className="h-5 w-5 text-gray-400" />
                      <div>
                        <div className="font-medium text-gray-900">
                          {patient.patients?.first_name || patient.first_name} {patient.patients?.last_name || patient.last_name}
                        </div>
                        <div className="text-sm text-gray-500">
                          {patient.title}
                        </div>
                        <div className="text-xs text-gray-400">
                          CPF: {patient.patients?.cpf || patient.cpf}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <Clock className="h-4 w-4" />
                        <span>{patient.start_time ? new Date(patient.start_time).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' }) : 'Horário inválido'}</span>
                      </div>
                      <div className="text-xs text-gray-400 mt-1">
                        {patient.type || 'Consulta'} • {patient.profiles?.first_name} {patient.profiles?.last_name}
                      </div>
                    </div>
                    <div className="ml-auto">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          const patientId = patient.patients?.id || patient.patient_id || patient.id;
                          console.log('🔘 Botão Selecionar clicado - ID:', patientId);
                          handlePatientSelect(patientId);
                        }}
                        className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white text-sm rounded transition-colors"
                        title="Selecionar este paciente"
                      >
                        Selecionar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Busca de Pacientes Presenciais */}
      {selectedType === 'walk_in' && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-3">
            Buscar Paciente
          </label>
          
          <div className="relative mb-4">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Digite nome, CPF ou telefone do paciente..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              aria-label="Campo de busca de pacientes"
              title="Digite pelo menos 3 caracteres para buscar"
            />
          </div>

          {searchTerm.length >= 3 && (
            <>
              {loading ? (
                <div className="text-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                  <p className="mt-2 text-gray-500">Buscando pacientes...</p>
                </div>
              ) : searchResults.length === 0 ? (
                <div className="text-center py-8 bg-gray-50 rounded-lg">
                  <Search className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Nenhum paciente encontrado</p>
                  <p className="text-sm text-gray-400 mt-1">
                    Tente buscar por nome completo, CPF ou telefone
                  </p>
                </div>
              ) : (
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {searchResults.map((patient) => (
                    <div
                      key={patient.id}
                      onClick={() => handlePatientSelect(patient.id)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedPatient === patient.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-center space-x-3">
                        <Users className="h-5 w-5 text-gray-400" />
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">
                            {patient.first_name} {patient.last_name}
                          </div>
                          <div className="text-sm text-gray-500">
                            CPF: {patient.cpf}
                            {patient.phone && ` • ${patient.phone}`}
                            {patient.email && ` • ${patient.email}`}
                          </div>
                        </div>
                        <div className={`px-2 py-1 rounded-full text-xs ${
                          patient.status === 'active' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-gray-100 text-gray-600'
                        }`}>
                          {patient.status === 'active' ? 'Ativo' : 'Inativo'}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Status da Etapa */}
      <div className="mt-6">
        {selectedPatient ? (
          <div className="p-4 bg-green-50 border border-green-200 rounded-lg flex items-center space-x-3">
            <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-green-700 text-sm font-medium">
              Paciente selecionado! Use "Próximo" para continuar.
            </p>
          </div>
        ) : (
          <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-lg flex items-center space-x-3">
            <div className="w-5 h-5 bg-yellow-500 rounded-full flex items-center justify-center">
              <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M8.257 3.099c.765-1.36 2.722-1.36 3.486 0l5.58 9.92c.75 1.334-.213 2.98-1.742 2.98H4.42c-1.53 0-2.493-1.646-1.743-2.98l5.58-9.92zM11 13a1 1 0 11-2 0 1 1 0 012 0zm-1-8a1 1 0 00-1 1v3a1 1 0 002 0V6a1 1 0 00-1-1z" clipRule="evenodd" />
              </svg>
            </div>
            <p className="text-yellow-700 text-sm">
              Selecione um paciente para continuar com a avaliação.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
