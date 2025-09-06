import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, User, MapPin, Package, Clock } from 'lucide-react';

interface PreparationData {
  roomChecked: boolean;
  materialsReady: boolean;
  patientConfirmed: boolean;
  notes: string;
}

interface EtapaPreparacaoProps {
  data: PreparationData;
  appointmentId: string;
  patientId: string;
  onComplete: (data: PreparationData) => void;
  onPrevious?: () => void;
}

export default function EtapaPreparacao({
  data,
  appointmentId,
  patientId,
  onComplete,
  onPrevious
}: EtapaPreparacaoProps) {
  const [preparationData, setPreparationData] = useState<PreparationData>(data);
  const [patientInfo, setPatientInfo] = useState<any>(null);
  const [appointmentInfo, setAppointmentInfo] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadAppointmentInfo();
  }, [appointmentId, patientId]);

  const loadAppointmentInfo = async () => {
    try {
      setLoading(true);
      // TODO: Carregar informações do agendamento e paciente
      const mockPatient = {
        id: patientId,
        name: 'João Silva',
        phone: '(11) 99999-9999',
        email: 'joao@email.com',
        birthDate: '1985-05-15',
        allergies: ['Penicilina'],
        medicalHistory: ['Hipertensão']
      };

      const mockAppointment = {
        id: appointmentId,
        date: new Date().toISOString().split('T')[0],
        time: '14:00',
        type: 'Limpeza e Avaliação',
        room: 'Sala 1',
        professional: 'Dr. João Silva',
        estimatedDuration: 60
      };

      setPatientInfo(mockPatient);
      setAppointmentInfo(mockAppointment);
    } catch (error) {
      console.error('Erro ao carregar informações:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleChecklistChange = (field: keyof PreparationData, value: boolean) => {
    setPreparationData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleNotesChange = (notes: string) => {
    setPreparationData(prev => ({
      ...prev,
      notes
    }));
  };

  const canProceed = () => {
    return preparationData.roomChecked && 
           preparationData.materialsReady && 
           preparationData.patientConfirmed;
  };

  const handleContinue = () => {
    if (canProceed()) {
      onComplete(preparationData);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Preparação para Atendimento
        </h3>
        <p className="text-gray-600">
          Verifique se tudo está pronto para iniciar o atendimento
        </p>
      </div>

      {/* Informações do Agendamento */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-3 flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Informações do Agendamento
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Data:</strong> {new Date(appointmentInfo.date).toLocaleDateString('pt-BR')}</p>
            <p><strong>Horário:</strong> {appointmentInfo.time}</p>
            <p><strong>Tipo:</strong> {appointmentInfo.type}</p>
          </div>
          <div>
            <p><strong>Sala:</strong> {appointmentInfo.room}</p>
            <p><strong>Profissional:</strong> {appointmentInfo.professional}</p>
            <p><strong>Duração estimada:</strong> {appointmentInfo.estimatedDuration} min</p>
          </div>
        </div>
      </div>

      {/* Informações do Paciente */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-3 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Informações do Paciente
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Nome:</strong> {patientInfo.name}</p>
            <p><strong>Telefone:</strong> {patientInfo.phone}</p>
            <p><strong>Email:</strong> {patientInfo.email}</p>
          </div>
          <div>
            <p><strong>Data de Nascimento:</strong> {new Date(patientInfo.birthDate).toLocaleDateString('pt-BR')}</p>
            <p><strong>Alergias:</strong> {patientInfo.allergies.join(', ') || 'Nenhuma'}</p>
            <p><strong>Histórico:</strong> {patientInfo.medicalHistory.join(', ') || 'Nenhum'}</p>
          </div>
        </div>

        {patientInfo.allergies.length > 0 && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
            <div className="flex items-center">
              <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
              <span className="text-yellow-700 font-medium">Atenção: Paciente possui alergias</span>
            </div>
            <p className="text-yellow-600 text-sm mt-1">
              Verifique os medicamentos e materiais antes do uso
            </p>
          </div>
        )}
      </div>

      {/* Checklist de Preparação */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Checklist de Preparação</h4>
        
        <div className="space-y-4">
          {/* Verificação da Sala */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="roomChecked"
              checked={preparationData.roomChecked}
              onChange={(e) => handleChecklistChange('roomChecked', e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div className="flex-1">
              <label htmlFor="roomChecked" className="text-sm font-medium text-gray-700 cursor-pointer">
                <div className="flex items-center">
                  <MapPin className="h-4 w-4 mr-2 text-gray-500" />
                  Sala preparada e higienizada
                </div>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Verificar limpeza, organização e funcionamento dos equipamentos
              </p>
            </div>
          </div>

          {/* Verificação dos Materiais */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="materialsReady"
              checked={preparationData.materialsReady}
              onChange={(e) => handleChecklistChange('materialsReady', e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div className="flex-1">
              <label htmlFor="materialsReady" className="text-sm font-medium text-gray-700 cursor-pointer">
                <div className="flex items-center">
                  <Package className="h-4 w-4 mr-2 text-gray-500" />
                  Materiais e instrumentos preparados
                </div>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Conferir disponibilidade e esterilização dos instrumentos necessários
              </p>
            </div>
          </div>

          {/* Confirmação do Paciente */}
          <div className="flex items-start space-x-3">
            <input
              type="checkbox"
              id="patientConfirmed"
              checked={preparationData.patientConfirmed}
              onChange={(e) => handleChecklistChange('patientConfirmed', e.target.checked)}
              className="mt-1 h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
            />
            <div className="flex-1">
              <label htmlFor="patientConfirmed" className="text-sm font-medium text-gray-700 cursor-pointer">
                <div className="flex items-center">
                  <User className="h-4 w-4 mr-2 text-gray-500" />
                  Paciente confirmado e presente
                </div>
              </label>
              <p className="text-xs text-gray-500 mt-1">
                Confirmar presença e verificar documentação necessária
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Observações */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Observações da Preparação</h4>
        <textarea
          value={preparationData.notes}
          onChange={(e) => handleNotesChange(e.target.value)}
          placeholder="Anote qualquer observação importante sobre a preparação..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Status da Preparação */}
      {!canProceed() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
            <span className="text-yellow-700 font-medium">
              Complete todos os itens do checklist para prosseguir
            </span>
          </div>
        </div>
      )}

      {canProceed() && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-700 font-medium">
              Preparação concluída! Pronto para iniciar o atendimento.
            </span>
          </div>
        </div>
      )}

      {/* Ações */}
      <div className="flex justify-between">
        {onPrevious && (
          <button
            onClick={onPrevious}
            className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
          >
            Voltar
          </button>
        )}
        <button
          onClick={handleContinue}
          disabled={!canProceed()}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition-colors ml-auto"
        >
          Iniciar Atendimento
        </button>
      </div>
    </div>
  );
}
