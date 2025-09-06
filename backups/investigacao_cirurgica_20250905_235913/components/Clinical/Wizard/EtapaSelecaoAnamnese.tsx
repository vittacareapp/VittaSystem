import React, { useState } from 'react';
import { FileText, Stethoscope, Smile, Scissors, Baby, Heart } from 'lucide-react';
import { WizardAvaliacaoService } from '../../../services/wizardAvaliacaoService';
import { AnamnesisType } from '../../../types/wizardAvaliacao';

interface EtapaSelecaoAnamneseProps {
  data: AnamnesisType;
  onComplete: (data: AnamnesisType) => void;
}

export default function EtapaSelecaoAnamnese({ data, onComplete }: EtapaSelecaoAnamneseProps) {
  const [selectedType, setSelectedType] = useState<string>(data.type || '');
  const [error, setError] = useState('');

  const anamnesisTypes = WizardAvaliacaoService.getAnamnesisTypes();

  const typeConfigs = {
    general: {
      icon: Stethoscope,
      title: 'Odontologia Geral',
      description: 'Anamnese padrão para consultas gerais e procedimentos básicos',
      color: 'blue',
      fields: ['Queixa principal', 'Histórico médico', 'Alergias', 'Medicamentos', 'Tratamentos anteriores']
    },
    orthodontic: {
      icon: Smile,
      title: 'Ortodontia',
      description: 'Anamnese específica para tratamentos ortodônticos e aparelhos',
      color: 'green',
      fields: ['Padrão respiratório', 'Hábitos orais', 'Perfil facial', 'Desenvolvimento dental']
    },
    aesthetic: {
      icon: Heart,
      title: 'Estética',
      description: 'Anamnese para procedimentos estéticos e harmonização facial',
      color: 'pink',
      fields: ['Preocupações estéticas', 'Expectativas', 'Procedimentos anteriores', 'Fatores de estilo de vida']
    },
    surgical: {
      icon: Scissors,
      title: 'Cirúrgica',
      description: 'Anamnese para procedimentos cirúrgicos e extrações',
      color: 'red',
      fields: ['Cirurgias anteriores', 'Distúrbios de coagulação', 'Capacidade de cicatrização', 'Nível de ansiedade']
    },
    pediatric: {
      icon: Baby,
      title: 'Odontopediatria',
      description: 'Anamnese específica para atendimento infantil',
      color: 'yellow',
      fields: ['Avaliação comportamental', 'Histórico de desenvolvimento', 'Hábitos alimentares', 'Preocupações dos pais']
    },
    periodontic: {
      icon: FileText,
      title: 'Periodontia',
      description: 'Anamnese para tratamentos periodontais e gengivais',
      color: 'purple',
      fields: ['Histórico periodontal', 'Hábitos de higiene', 'Histórico de tabagismo', 'Doenças sistêmicas']
    }
  };

  const getColorClasses = (color: string, isSelected: boolean) => {
    const colors = {
      blue: isSelected ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-gray-200 hover:border-blue-300',
      green: isSelected ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 hover:border-green-300',
      pink: isSelected ? 'border-pink-500 bg-pink-50 text-pink-700' : 'border-gray-200 hover:border-pink-300',
      red: isSelected ? 'border-red-500 bg-red-50 text-red-700' : 'border-gray-200 hover:border-red-300',
      yellow: isSelected ? 'border-yellow-500 bg-yellow-50 text-yellow-700' : 'border-gray-200 hover:border-yellow-300',
      purple: isSelected ? 'border-purple-500 bg-purple-50 text-purple-700' : 'border-gray-200 hover:border-purple-300'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const getIconColor = (color: string) => {
    const colors = {
      blue: 'text-blue-500',
      green: 'text-green-500',
      pink: 'text-pink-500',
      red: 'text-red-500',
      yellow: 'text-yellow-500',
      purple: 'text-purple-500'
    };
    return colors[color as keyof typeof colors] || colors.blue;
  };

  const handleTypeSelect = (type: string) => {
    setSelectedType(type);
    setError('');
  };

  const handleContinue = () => {
    if (!selectedType) {
      setError('Por favor, selecione um tipo de anamnese para continuar');
      return;
    }

    const selectedAnamnesisType = anamnesisTypes.find(t => t.type === selectedType);
    if (!selectedAnamnesisType) {
      setError('Tipo de anamnese inválido');
      return;
    }

    onComplete(selectedAnamnesisType);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Seleção do Tipo de Anamnese
        </h3>
        <p className="text-gray-600">
          Escolha o tipo de anamnese mais adequado para o atendimento que será realizado.
        </p>
      </div>

      {/* Tipos de Anamnese */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {Object.entries(typeConfigs).map(([type, config]) => {
          const Icon = config.icon;
          const isSelected = selectedType === type;
          
          return (
            <div
              key={type}
              onClick={() => handleTypeSelect(type)}
              className={`p-6 border-2 rounded-lg cursor-pointer transition-all duration-200 ${
                getColorClasses(config.color, isSelected)
              }`}
            >
              <div className="flex items-center space-x-3 mb-4">
                <Icon className={`h-6 w-6 ${getIconColor(config.color)}`} />
                <h4 className="font-semibold text-gray-900">{config.title}</h4>
              </div>
              
              <p className="text-sm text-gray-600 mb-4">
                {config.description}
              </p>
              
              <div className="space-y-2">
                <div className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                  Campos Específicos:
                </div>
                <div className="space-y-1">
                  {config.fields.slice(0, 3).map((field, index) => (
                    <div key={index} className="text-xs text-gray-500 flex items-center">
                      <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                      {field}
                    </div>
                  ))}
                  {config.fields.length > 3 && (
                    <div className="text-xs text-gray-400 italic">
                      +{config.fields.length - 3} outros campos
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Detalhes do Tipo Selecionado */}
      {selectedType && (
        <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="h-5 w-5 text-gray-600" />
            <h4 className="font-medium text-gray-900">
              Campos da Anamnese: {typeConfigs[selectedType as keyof typeof typeConfigs].title}
            </h4>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {anamnesisTypes
              .find(t => t.type === selectedType)
              ?.fields.map((field, index) => (
                <div key={index} className="flex items-center space-x-2 text-sm text-gray-700">
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="capitalize">
                    {field.replace(/_/g, ' ').replace(/([A-Z])/g, ' $1').toLowerCase()}
                  </span>
                </div>
              ))}
          </div>
          
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-lg">
            <p className="text-sm text-blue-700">
              <strong>Dica:</strong> Todos os campos básicos (queixa principal, histórico médico, 
              alergias e medicamentos) são incluídos automaticamente em todos os tipos de anamnese.
            </p>
          </div>
        </div>
      )}

      {/* Error Display */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm">{error}</p>
        </div>
      )}

      {/* Continue Button */}
      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          disabled={!selectedType}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg transition-colors"
          aria-label="Continuar para próxima etapa"
          title="Continuar com tipo de anamnese selecionado"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
