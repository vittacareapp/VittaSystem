import React, { useState } from 'react';
import { FileText, Calendar, User, TrendingUp, AlertCircle } from 'lucide-react';

interface EvolutionData {
  clinicalNotes: string;
  patientResponse: string;
  nextSteps: string;
  followUpDate: string;
}

interface EtapaEvolucaoProps {
  data: EvolutionData;
  appointmentId: string;
  patientId: string;
  onComplete: (data: EvolutionData) => void;
  onPrevious?: () => void;
}

export default function EtapaEvolucao({
  data,
  appointmentId,
  patientId,
  onComplete,
  onPrevious
}: EtapaEvolucaoProps) {
  const [evolutionData, setEvolutionData] = useState<EvolutionData>(data);

  const patientResponseOptions = [
    'Excelente - Paciente muito satisfeito e colaborativo',
    'Boa - Paciente satisfeito e colaborativo',
    'Regular - Paciente apresentou alguma dificuldade ou desconforto',
    'Ruim - Paciente apresentou resistência ou muito desconforto',
    'Crítica - Paciente teve reação adversa ou complicações'
  ];

  const commonNextSteps = [
    'Retorno em 7 dias para avaliação',
    'Retorno em 15 dias para remoção de sutura',
    'Retorno em 30 dias para controle',
    'Retorno em 6 meses para manutenção',
    'Aguardar cicatrização completa',
    'Continuar higienização conforme orientado',
    'Evitar alimentos duros por 48h',
    'Aplicar gelo nas primeiras 24h',
    'Tomar medicação conforme prescrito',
    'Procurar atendimento se houver complicações'
  ];

  const handleFieldChange = (field: keyof EvolutionData, value: string) => {
    setEvolutionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addNextStep = (step: string) => {
    const currentSteps = evolutionData.nextSteps;
    const newSteps = currentSteps ? `${currentSteps}\n• ${step}` : `• ${step}`;
    handleFieldChange('nextSteps', newSteps);
  };

  const getMinDate = () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  };

  const canProceed = () => {
    return evolutionData.clinicalNotes.trim().length > 0 &&
           evolutionData.patientResponse.trim().length > 0;
  };

  const handleContinue = () => {
    if (canProceed()) {
      onComplete(evolutionData);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Evolução e Anotações Clínicas
        </h3>
        <p className="text-gray-600">
          Registre a evolução do tratamento, resposta do paciente e próximos passos
        </p>
      </div>

      {/* Anotações Clínicas */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Anotações Clínicas *
        </h4>
        
        <textarea
          value={evolutionData.clinicalNotes}
          onChange={(e) => handleFieldChange('clinicalNotes', e.target.value)}
          placeholder="Descreva detalhadamente a evolução do tratamento, observações clínicas importantes, resultados obtidos, etc..."
          rows={6}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          required
        />
        
        <div className="mt-2 text-xs text-gray-500">
          Seja específico e detalhado. Esta informação será importante para consultas futuras.
        </div>
      </div>

      {/* Resposta do Paciente */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          Resposta do Paciente *
        </h4>

        {/* Opções Rápidas */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Opções Rápidas</h5>
          <div className="space-y-2">
            {patientResponseOptions.map((option, index) => (
              <button
                key={index}
                onClick={() => handleFieldChange('patientResponse', option)}
                className="w-full text-left px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                {option}
              </button>
            ))}
          </div>
        </div>

        {/* Campo Personalizado */}
        <div>
          <h5 className="text-sm font-medium text-gray-700 mb-2">Descrição Personalizada</h5>
          <textarea
            value={evolutionData.patientResponse}
            onChange={(e) => handleFieldChange('patientResponse', e.target.value)}
            placeholder="Descreva como o paciente respondeu ao tratamento, seu nível de colaboração, sintomas reportados, etc..."
            rows={4}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            required
          />
        </div>
      </div>

      {/* Próximos Passos */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <TrendingUp className="h-5 w-5 mr-2" />
          Próximos Passos
        </h4>

        {/* Sugestões Rápidas */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Sugestões Rápidas</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {commonNextSteps.map((step, index) => (
              <button
                key={index}
                onClick={() => addNextStep(step)}
                className="text-left px-3 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors text-sm"
              >
                {step}
              </button>
            ))}
          </div>
        </div>

        {/* Campo de Próximos Passos */}
        <div>
          <h5 className="text-sm font-medium text-gray-700 mb-2">Instruções Detalhadas</h5>
          <textarea
            value={evolutionData.nextSteps}
            onChange={(e) => handleFieldChange('nextSteps', e.target.value)}
            placeholder="Liste os próximos passos do tratamento, cuidados pós-procedimento, orientações para o paciente, etc..."
            rows={5}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <div className="mt-2 text-xs text-gray-500">
            Use • para criar uma lista organizada de instruções
          </div>
        </div>
      </div>

      {/* Data de Retorno */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Calendar className="h-5 w-5 mr-2" />
          Data de Retorno/Acompanhamento
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Data Sugerida para Retorno
            </label>
            <input
              type="date"
              value={evolutionData.followUpDate}
              onChange={(e) => handleFieldChange('followUpDate', e.target.value)}
              min={getMinDate()}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              title="Data sugerida para retorno"
              aria-label="Data de retorno"
            />
            <div className="mt-1 text-xs text-gray-500">
              Deixe em branco se não há necessidade de retorno programado
            </div>
          </div>

          <div className="flex items-center justify-center">
            {evolutionData.followUpDate && (
              <div className="text-center">
                <div className="text-sm text-gray-600">Retorno em</div>
                <div className="text-lg font-semibold text-blue-600">
                  {Math.ceil((new Date(evolutionData.followUpDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} dias
                </div>
                <div className="text-xs text-gray-500">
                  {new Date(evolutionData.followUpDate).toLocaleDateString('pt-BR', {
                    weekday: 'long',
                    day: 'numeric',
                    month: 'long'
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Validação */}
      {!canProceed() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-yellow-600 mr-2" />
            <span className="text-yellow-700 font-medium">
              Preencha as anotações clínicas e a resposta do paciente para continuar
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
          Continuar
        </button>
      </div>
    </div>
  );
}
