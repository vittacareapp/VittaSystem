import React, { useState, useEffect } from 'react';
import { Play, Pause, Clock, AlertTriangle, CheckCircle, Plus, X } from 'lucide-react';

interface ProcedureData {
  startTime: string;
  endTime: string;
  proceduresPerformed: string[];
  observations: string;
  complications: string;
}

interface EtapaProcedimentoProps {
  data: ProcedureData;
  appointmentId: string;
  patientId: string;
  onComplete: (data: ProcedureData) => void;
  onPrevious?: () => void;
}

export default function EtapaProcedimento({
  data,
  appointmentId,
  patientId,
  onComplete,
  onPrevious
}: EtapaProcedimentoProps) {
  const [procedureData, setProcedureData] = useState<ProcedureData>(data);
  const [isActive, setIsActive] = useState(false);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [newProcedure, setNewProcedure] = useState('');

  const commonProcedures = [
    'Limpeza e Profilaxia',
    'Aplicação de Flúor',
    'Restauração com Resina',
    'Restauração com Amálgama',
    'Extração Dentária',
    'Tratamento de Canal',
    'Instalação de Prótese',
    'Ajuste Ortodôntico',
    'Cirurgia Periodontal',
    'Implante Dentário'
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isActive && procedureData.startTime && !procedureData.endTime) {
      interval = setInterval(() => {
        const start = new Date(procedureData.startTime).getTime();
        const now = new Date().getTime();
        setElapsedTime(Math.floor((now - start) / 1000));
      }, 1000);
    }

    return () => clearInterval(interval);
  }, [isActive, procedureData.startTime, procedureData.endTime]);

  const startProcedure = () => {
    const now = new Date().toISOString();
    setProcedureData(prev => ({
      ...prev,
      startTime: now
    }));
    setIsActive(true);
  };

  const endProcedure = () => {
    const now = new Date().toISOString();
    setProcedureData(prev => ({
      ...prev,
      endTime: now
    }));
    setIsActive(false);
  };

  const addProcedure = (procedure: string) => {
    if (procedure && !procedureData.proceduresPerformed.includes(procedure)) {
      setProcedureData(prev => ({
        ...prev,
        proceduresPerformed: [...prev.proceduresPerformed, procedure]
      }));
    }
  };

  const removeProcedure = (index: number) => {
    setProcedureData(prev => ({
      ...prev,
      proceduresPerformed: prev.proceduresPerformed.filter((_, i) => i !== index)
    }));
  };

  const addCustomProcedure = () => {
    if (newProcedure.trim()) {
      addProcedure(newProcedure.trim());
      setNewProcedure('');
    }
  };

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    
    if (hours > 0) {
      return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    }
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const canProceed = () => {
    return procedureData.startTime && 
           procedureData.endTime && 
           procedureData.proceduresPerformed.length > 0;
  };

  const handleContinue = () => {
    if (canProceed()) {
      onComplete(procedureData);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Execução do Procedimento
        </h3>
        <p className="text-gray-600">
          Registre o tempo e os procedimentos realizados durante o atendimento
        </p>
      </div>

      {/* Timer do Procedimento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <Clock className="h-5 w-5 mr-2" />
          Controle de Tempo
        </h4>

        <div className="text-center">
          <div className="text-4xl font-mono font-bold text-gray-900 mb-4">
            {formatTime(elapsedTime)}
          </div>

          <div className="flex justify-center space-x-4">
            {!procedureData.startTime ? (
              <button
                onClick={startProcedure}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Play className="h-5 w-5" />
                <span>Iniciar Procedimento</span>
              </button>
            ) : !procedureData.endTime ? (
              <button
                onClick={endProcedure}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <Pause className="h-5 w-5" />
                <span>Finalizar Procedimento</span>
              </button>
            ) : (
              <div className="text-green-600 flex items-center space-x-2">
                <CheckCircle className="h-5 w-5" />
                <span>Procedimento Finalizado</span>
              </div>
            )}
          </div>

          {procedureData.startTime && (
            <div className="mt-4 text-sm text-gray-600">
              <p>
                <strong>Início:</strong> {new Date(procedureData.startTime).toLocaleTimeString('pt-BR')}
              </p>
              {procedureData.endTime && (
                <p>
                  <strong>Fim:</strong> {new Date(procedureData.endTime).toLocaleTimeString('pt-BR')}
                </p>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Procedimentos Realizados */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Procedimentos Realizados</h4>

        {/* Procedimentos Comuns */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Procedimentos Comuns</h5>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {commonProcedures.map((procedure) => (
              <button
                key={procedure}
                onClick={() => addProcedure(procedure)}
                disabled={procedureData.proceduresPerformed.includes(procedure)}
                className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-500 transition-colors text-left"
              >
                {procedure}
              </button>
            ))}
          </div>
        </div>

        {/* Adicionar Procedimento Personalizado */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Adicionar Procedimento Personalizado</h5>
          <div className="flex space-x-2">
            <input
              type="text"
              value={newProcedure}
              onChange={(e) => setNewProcedure(e.target.value)}
              placeholder="Digite o nome do procedimento..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && addCustomProcedure()}
            />
            <button
              onClick={addCustomProcedure}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-1"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>

        {/* Lista de Procedimentos Selecionados */}
        {procedureData.proceduresPerformed.length > 0 && (
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Procedimentos Selecionados</h5>
            <div className="space-y-2">
              {procedureData.proceduresPerformed.map((procedure, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between bg-blue-50 border border-blue-200 rounded-lg px-3 py-2"
                >
                  <span className="text-blue-800">{procedure}</span>
                  <button
                    onClick={() => removeProcedure(index)}
                    className="text-blue-600 hover:text-blue-800 transition-colors"
                    title="Remover procedimento"
                    aria-label="Remover procedimento"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Observações do Procedimento */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4">Observações do Procedimento</h4>
        <textarea
          value={procedureData.observations}
          onChange={(e) => setProcedureData(prev => ({ ...prev, observations: e.target.value }))}
          placeholder="Descreva detalhes importantes sobre como o procedimento foi realizado..."
          rows={4}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        />
      </div>

      {/* Complicações */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <AlertTriangle className="h-5 w-5 mr-2 text-yellow-600" />
          Complicações ou Intercorrências
        </h4>
        <textarea
          value={procedureData.complications}
          onChange={(e) => setProcedureData(prev => ({ ...prev, complications: e.target.value }))}
          placeholder="Registre qualquer complicação, intercorrência ou situação atípica que tenha ocorrido..."
          rows={3}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-yellow-500 focus:border-transparent"
        />
        <p className="text-xs text-gray-500 mt-2">
          Deixe em branco se não houve complicações
        </p>
      </div>

      {/* Status */}
      {!canProceed() && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2" />
            <span className="text-yellow-700 font-medium">
              Complete o tempo do procedimento e selecione pelo menos um procedimento realizado
            </span>
          </div>
        </div>
      )}

      {canProceed() && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-4">
          <div className="flex items-center">
            <CheckCircle className="h-5 w-5 text-green-600 mr-2" />
            <span className="text-green-700 font-medium">
              Procedimento registrado com sucesso!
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
