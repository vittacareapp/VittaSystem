import React, { useState } from 'react';
import { Calendar, DollarSign, Star, CheckCircle, FileText, Clock } from 'lucide-react';
import { WizardAtendimentoData } from '../WizardAtendimento';

interface FinalizationData {
  nextAppointment: {
    date: string;
    time: string;
    type: string;
  };
  paymentStatus: string;
  patientSatisfaction: number;
  finalNotes: string;
}

interface EtapaFinalizacaoProps {
  data: FinalizationData;
  appointmentId: string;
  patientId: string;
  wizardData: WizardAtendimentoData;
  onComplete: (data: FinalizationData) => void;
  onPrevious?: () => void;
}

export default function EtapaFinalizacao({
  data,
  appointmentId,
  patientId,
  wizardData,
  onComplete,
  onPrevious
}: EtapaFinalizacaoProps) {
  const [finalizationData, setFinalizationData] = useState<FinalizationData>(data);

  const appointmentTypes = [
    'Consulta de Retorno',
    'Remoção de Sutura',
    'Controle Pós-Operatório',
    'Continuação do Tratamento',
    'Manutenção Preventiva',
    'Avaliação de Cicatrização',
    'Ajuste de Prótese',
    'Limpeza e Profilaxia'
  ];

  const paymentOptions = [
    'Pago à vista',
    'Pago no cartão',
    'Pago no PIX',
    'Pendente - boleto enviado',
    'Pendente - aguardando pagamento',
    'Parcelado - primeira parcela paga',
    'Convênio - autorizado',
    'Não se aplica'
  ];

  const handleFieldChange = (field: string, value: any) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setFinalizationData(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent as keyof FinalizationData],
          [child]: value
        }
      }));
    } else {
      setFinalizationData(prev => ({
        ...prev,
        [field]: value
      }));
    }
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const renderSatisfactionStars = () => {
    return (
      <div className="flex space-x-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => handleFieldChange('patientSatisfaction', star)}
            className={`transition-colors ${
              star <= finalizationData.patientSatisfaction
                ? 'text-yellow-400'
                : 'text-gray-300'
            }`}
            title={`Avaliar com ${star} estrela${star > 1 ? 's' : ''}`}
            aria-label={`${star} estrela${star > 1 ? 's' : ''}`}
          >
            <Star className="h-6 w-6 fill-current" />
          </button>
        ))}
      </div>
    );
  };

  const getSatisfactionText = (rating: number) => {
    switch (rating) {
      case 1: return 'Muito Insatisfeito';
      case 2: return 'Insatisfeito';
      case 3: return 'Neutro';
      case 4: return 'Satisfeito';
      case 5: return 'Muito Satisfeito';
      default: return 'Não avaliado';
    }
  };

  const calculateTotalTime = () => {
    if (wizardData.procedure.startTime && wizardData.procedure.endTime) {
      const start = new Date(wizardData.procedure.startTime);
      const end = new Date(wizardData.procedure.endTime);
      const diffMs = end.getTime() - start.getTime();
      const diffMins = Math.floor(diffMs / (1000 * 60));
      const hours = Math.floor(diffMins / 60);
      const minutes = diffMins % 60;
      
      if (hours > 0) {
        return `${hours}h ${minutes}min`;
      }
      return `${minutes}min`;
    }
    return 'Não registrado';
  };

  const handleComplete = () => {
    onComplete(finalizationData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Finalização do Atendimento
        </h3>
        <p className="text-gray-600">
          Finalize o atendimento com informações sobre próximos passos, pagamento e avaliação
        </p>
      </div>

      {/* Resumo do Atendimento */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h4 className="font-medium text-blue-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Resumo do Atendimento
        </h4>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Duração Total:</strong> {calculateTotalTime()}</p>
            <p><strong>Procedimentos:</strong> {wizardData.procedure.proceduresPerformed.length}</p>
            <p><strong>Materiais Utilizados:</strong> {wizardData.materials.materialsUsed.length} itens</p>
          </div>
          <div>
            <p><strong>Custo dos Materiais:</strong> R$ {wizardData.materials.totalCost.toFixed(2)}</p>
            <p><strong>Medicamentos Prescritos:</strong> {wizardData.prescriptions.medications.length}</p>
            <p><strong>Orientações Dadas:</strong> {wizardData.prescriptions.recommendations.length}</p>
          </div>
        </div>

        {wizardData.procedure.complications && (
          <div className="mt-3 p-3 bg-yellow-50 border border-yellow-200 rounded">
            <p className="text-yellow-800 text-sm">
              <strong>Complicações registradas:</strong> {wizardData.procedure.complications}
            </p>
          </div>
        )}
      </div>

      {/* Próximo Agendamento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Calendar className="h-5 w-5 mr-2" />
          Próximo Agendamento
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data do Próximo Atendimento
            </label>
            <input
              type="date"
              value={finalizationData.nextAppointment.date}
              onChange={(e) => handleFieldChange('nextAppointment.date', e.target.value)}
              min={getMinDate()}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              title="Data do próximo agendamento"
              aria-label="Data do próximo agendamento"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Horário Sugerido
            </label>
            <input
              type="time"
              value={finalizationData.nextAppointment.time}
              onChange={(e) => handleFieldChange('nextAppointment.time', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              title="Horário sugerido"
              aria-label="Horário do próximo agendamento"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Tipo de Consulta
            </label>
            <select
              value={finalizationData.nextAppointment.type}
              onChange={(e) => handleFieldChange('nextAppointment.type', e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              title="Tipo de consulta"
              aria-label="Tipo de consulta"
            >
              <option value="">Selecione o tipo</option>
              {appointmentTypes.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 text-sm text-gray-600">
          <p>
            <strong>Nota:</strong> Deixe em branco se não há necessidade de retorno programado.
            O agendamento será criado automaticamente se preenchido.
          </p>
        </div>
      </div>

      {/* Status do Pagamento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <DollarSign className="h-5 w-5 mr-2" />
          Status do Pagamento
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {paymentOptions.map((option) => (
            <label
              key={option}
              className={`flex items-center p-3 border rounded-lg cursor-pointer transition-colors ${
                finalizationData.paymentStatus === option
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:bg-gray-50'
              }`}
            >
              <input
                type="radio"
                name="paymentStatus"
                value={option}
                checked={finalizationData.paymentStatus === option}
                onChange={(e) => handleFieldChange('paymentStatus', e.target.value)}
                className="sr-only"
              />
              <span className={`text-sm ${
                finalizationData.paymentStatus === option
                  ? 'text-blue-900 font-medium'
                  : 'text-gray-700'
              }`}>
                {option}
              </span>
            </label>
          ))}
        </div>
      </div>

      {/* Avaliação de Satisfação */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Star className="h-5 w-5 mr-2" />
          Avaliação de Satisfação do Paciente
        </h4>

        <div className="text-center">
          <p className="text-sm text-gray-600 mb-3">
            Como o paciente avaliou o atendimento?
          </p>
          
          <div className="flex justify-center mb-3">
            {renderSatisfactionStars()}
          </div>
          
          <p className="text-lg font-medium text-gray-900">
            {getSatisfactionText(finalizationData.patientSatisfaction)}
          </p>
          
          <p className="text-sm text-gray-500 mt-2">
            Clique nas estrelas para avaliar (1 = Muito Insatisfeito, 5 = Muito Satisfeito)
          </p>
        </div>
      </div>

      {/* Observações Finais */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Observações Finais</h4>
        
        <textarea
          value={finalizationData.finalNotes}
          onChange={(e) => handleFieldChange('finalNotes', e.target.value)}
          placeholder="Registre observações importantes sobre o atendimento, feedback do paciente, pontos de atenção para próximas consultas, etc..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Confirmação de Finalização */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start">
          <CheckCircle className="h-6 w-6 text-green-600 mr-3 mt-0.5" />
          <div>
            <h4 className="font-medium text-green-900 mb-2">
              Pronto para Finalizar
            </h4>
            <p className="text-green-700 text-sm mb-3">
              Ao finalizar, todas as informações serão salvas e o atendimento será marcado como concluído.
              Os seguintes registros serão criados:
            </p>
            <ul className="text-green-700 text-sm space-y-1">
              <li>• Prontuário eletrônico atualizado</li>
              <li>• Prescrições médicas geradas</li>
              <li>• Controle de estoque atualizado</li>
              <li>• Faturamento processado</li>
              {finalizationData.nextAppointment.date && (
                <li>• Próximo agendamento criado</li>
              )}
            </ul>
          </div>
        </div>
      </div>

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
          onClick={handleComplete}
          className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors font-medium flex items-center space-x-2"
        >
          <CheckCircle className="h-5 w-5" />
          <span>Finalizar Atendimento</span>
        </button>
      </div>
    </div>
  );
}
