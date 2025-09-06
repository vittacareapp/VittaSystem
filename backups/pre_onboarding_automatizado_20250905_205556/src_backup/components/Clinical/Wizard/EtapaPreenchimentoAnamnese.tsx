import React, { useState, useEffect } from 'react';
import { Stethoscope, AlertTriangle, Pill, Activity, Heart, User, Baby, Clock } from 'lucide-react';
import { AnamnesisData, AnamnesisType } from '../../../types/wizardAvaliacao';

interface EtapaPreenchimentoAnamneseProps {
  data: AnamnesisData;
  anamnesisType: AnamnesisType;
  onComplete: (data: AnamnesisData) => void;
}

interface FieldConfig {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'radio' | 'checkbox';
  required?: boolean;
  options?: string[];
  placeholder?: string;
  icon?: React.ComponentType;
  rows?: number;
  min?: number;
  max?: number;
}

export default function EtapaPreenchimentoAnamnese({ 
  data, 
  anamnesisType, 
  onComplete 
}: EtapaPreenchimentoAnamneseProps) {
  const [formData, setFormData] = useState<AnamnesisData>({
    chief_complaint: data.chief_complaint || '',
    medical_history: data.medical_history || '',
    allergies: data.allergies || '',
    medications: data.medications || '',
    previous_treatments: data.previous_treatments || '',
    family_history: data.family_history || '',
    social_history: data.social_history || '',
    pain_level: data.pain_level || 0,
    behavioral_notes: data.behavioral_notes || '',
    ...data
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);

  // Configuração dinâmica de campos por tipo de anamnese
  const getFieldsConfig = (): FieldConfig[] => {
    const baseFields: FieldConfig[] = [
      {
        key: 'chief_complaint',
        label: 'Queixa Principal',
        type: 'textarea',
        required: true,
        placeholder: 'Descreva o motivo da consulta e principais sintomas...',
        icon: Stethoscope,
        rows: 3
      },
      {
        key: 'medical_history',
        label: 'Histórico Médico',
        type: 'textarea',
        required: true,
        placeholder: 'Doenças prévias, cirurgias, internações...',
        icon: Heart,
        rows: 4
      },
      {
        key: 'allergies',
        label: 'Alergias',
        type: 'textarea',
        required: true,
        placeholder: 'Medicamentos, alimentos, materiais odontológicos...',
        icon: AlertTriangle,
        rows: 2
      },
      {
        key: 'medications',
        label: 'Medicamentos em Uso',
        type: 'textarea',
        required: true,
        placeholder: 'Liste todos os medicamentos, dosagens e frequência...',
        icon: Pill,
        rows: 3
      }
    ];

    // Campos específicos por tipo
    switch (anamnesisType.type) {
      case 'orthodontic':
        return [
          ...baseFields,
          {
            key: 'previous_orthodontic_treatment',
            label: 'Tratamento Ortodôntico Anterior',
            type: 'textarea',
            placeholder: 'Descreva tratamentos ortodônticos anteriores...',
            rows: 2
          },
          {
            key: 'breathing_pattern',
            label: 'Padrão Respiratório',
            type: 'select',
            options: ['Nasal', 'Bucal', 'Misto', 'Não informado'],
            required: true
          },
          {
            key: 'oral_habits',
            label: 'Hábitos Orais',
            type: 'textarea',
            placeholder: 'Sucção digital, chupeta, roer unhas, bruxismo...',
            rows: 2
          },
          {
            key: 'facial_profile',
            label: 'Perfil Facial',
            type: 'select',
            options: ['Reto', 'Convexo', 'Côncavo', 'A avaliar'],
            required: true
          },
          {
            key: 'dental_development',
            label: 'Desenvolvimento Dental',
            type: 'textarea',
            placeholder: 'Cronologia de erupção, dentes ausentes...',
            rows: 2
          }
        ];

      case 'aesthetic':
        return [
          ...baseFields,
          {
            key: 'aesthetic_concerns',
            label: 'Preocupações Estéticas',
            type: 'textarea',
            required: true,
            placeholder: 'O que o paciente gostaria de melhorar...',
            rows: 3
          },
          {
            key: 'previous_aesthetic_procedures',
            label: 'Procedimentos Estéticos Anteriores',
            type: 'textarea',
            placeholder: 'Clareamentos, facetas, botox, preenchimentos...',
            rows: 2
          },
          {
            key: 'expectations',
            label: 'Expectativas do Tratamento',
            type: 'textarea',
            required: true,
            placeholder: 'Resultados esperados pelo paciente...',
            rows: 3
          },
          {
            key: 'lifestyle_factors',
            label: 'Fatores de Estilo de Vida',
            type: 'textarea',
            placeholder: 'Tabagismo, consumo de café/vinho, exposição solar...',
            rows: 2
          }
        ];

      case 'surgical':
        return [
          ...baseFields,
          {
            key: 'previous_surgeries',
            label: 'Cirurgias Anteriores',
            type: 'textarea',
            required: true,
            placeholder: 'Cirurgias prévias, complicações, anestesias...',
            rows: 3
          },
          {
            key: 'bleeding_disorders',
            label: 'Distúrbios de Coagulação',
            type: 'select',
            options: ['Não', 'Sim - Especificar nos comentários', 'Não informado'],
            required: true
          },
          {
            key: 'healing_capacity',
            label: 'Capacidade de Cicatrização',
            type: 'select',
            options: ['Normal', 'Lenta', 'Rápida', 'Complicações anteriores', 'A avaliar'],
            required: true
          },
          {
            key: 'anxiety_level',
            label: 'Nível de Ansiedade',
            type: 'select',
            options: ['Baixo', 'Médio', 'Alto', 'Muito Alto'],
            required: true
          },
          {
            key: 'post_surgical_care',
            label: 'Cuidados Pós-Cirúrgicos',
            type: 'textarea',
            placeholder: 'Capacidade de seguir instruções, suporte familiar...',
            rows: 2
          }
        ];

      case 'pediatric':
        return [
          ...baseFields,
          {
            key: 'behavioral_assessment',
            label: 'Avaliação Comportamental',
            type: 'select',
            options: ['Cooperativo', 'Pouco cooperativo', 'Não cooperativo', 'Ansioso', 'Calmo'],
            required: true,
            icon: Baby
          },
          {
            key: 'developmental_history',
            label: 'Histórico de Desenvolvimento',
            type: 'textarea',
            placeholder: 'Marcos do desenvolvimento, problemas de fala...',
            rows: 3
          },
          {
            key: 'feeding_habits',
            label: 'Hábitos Alimentares',
            type: 'textarea',
            placeholder: 'Mamadeira, amamentação, preferências alimentares...',
            rows: 2
          },
          {
            key: 'oral_hygiene_habits',
            label: 'Hábitos de Higiene Oral',
            type: 'textarea',
            placeholder: 'Escovação, supervisão dos pais, frequência...',
            rows: 2
          },
          {
            key: 'parental_concerns',
            label: 'Preocupações dos Pais',
            type: 'textarea',
            required: true,
            placeholder: 'Principais preocupações e expectativas dos responsáveis...',
            rows: 3
          }
        ];

      case 'periodontic':
        return [
          ...baseFields,
          {
            key: 'periodontal_history',
            label: 'Histórico Periodontal',
            type: 'textarea',
            required: true,
            placeholder: 'Tratamentos periodontais anteriores, cirurgias gengivais...',
            rows: 3
          },
          {
            key: 'oral_hygiene_habits',
            label: 'Hábitos de Higiene Oral',
            type: 'textarea',
            required: true,
            placeholder: 'Frequência de escovação, uso de fio dental, enxaguatórios...',
            rows: 2
          },
          {
            key: 'smoking_history',
            label: 'Histórico de Tabagismo',
            type: 'select',
            options: ['Nunca fumou', 'Ex-fumante', 'Fumante atual', 'Fumante passivo'],
            required: true
          },
          {
            key: 'systemic_diseases',
            label: 'Doenças Sistêmicas',
            type: 'textarea',
            placeholder: 'Diabetes, hipertensão, doenças cardiovasculares...',
            rows: 2
          },
          {
            key: 'previous_periodontal_treatment',
            label: 'Tratamentos Periodontais Anteriores',
            type: 'textarea',
            placeholder: 'RAR, cirurgias, manutenção periodontal...',
            rows: 2
          }
        ];

      default: // general
        return [
          ...baseFields,
          {
            key: 'previous_treatments',
            label: 'Tratamentos Odontológicos Anteriores',
            type: 'textarea',
            placeholder: 'Restaurações, extrações, tratamentos de canal...',
            rows: 3
          },
          {
            key: 'family_history',
            label: 'Histórico Familiar',
            type: 'textarea',
            placeholder: 'Doenças hereditárias, problemas odontológicos na família...',
            rows: 2
          },
          {
            key: 'social_history',
            label: 'Histórico Social',
            type: 'textarea',
            placeholder: 'Tabagismo, etilismo, atividade física, estresse...',
            rows: 2
          }
        ];
    }
  };

  const fieldsConfig = getFieldsConfig();

  // Adicionar campo de dor se relevante
  useEffect(() => {
    if (['general', 'surgical', 'pediatric'].includes(anamnesisType.type)) {
      if (!fieldsConfig.find(f => f.key === 'pain_level')) {
        fieldsConfig.push({
          key: 'pain_level',
          label: 'Nível de Dor (0-10)',
          type: 'number',
          min: 0,
          max: 10,
          icon: Activity
        });
      }
    }
  }, [anamnesisType.type]);

  const handleInputChange = (key: string, value: any) => {
    setFormData(prev => ({ ...prev, [key]: value }));
    
    // Limpar erro do campo
    if (errors[key]) {
      setErrors(prev => ({ ...prev, [key]: '' }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    fieldsConfig.forEach(field => {
      if (field.required && !formData[field.key as keyof AnamnesisData]) {
        newErrors[field.key] = `${field.label} é obrigatório`;
      }
    });

    // Validações específicas
    if (formData.pain_level && (formData.pain_level < 0 || formData.pain_level > 10)) {
      newErrors.pain_level = 'Nível de dor deve estar entre 0 e 10';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleContinue = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);
      onComplete(formData);
    } catch (error) {
      console.error('Erro ao salvar anamnese:', error);
      setErrors({ general: 'Erro ao salvar anamnese. Tente novamente.' });
    } finally {
      setLoading(false);
    }
  };

  const renderField = (field: FieldConfig) => {
    const Icon = field.icon;
    const value = formData[field.key as keyof AnamnesisData] || '';

    return (
      <div key={field.key} className="space-y-2">
        <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
          {Icon && <Icon className="h-4 w-4 text-gray-500" />}
          <span>
            {field.label}
            {field.required && <span className="text-red-500 ml-1">*</span>}
          </span>
        </label>

        {field.type === 'textarea' && (
          <textarea
            value={value as string}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            rows={field.rows || 3}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none ${
              errors[field.key] ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder={field.placeholder}
            aria-label={field.label}
            title={field.placeholder}
          />
        )}

        {field.type === 'select' && (
          <select
            value={value as string}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors[field.key] ? 'border-red-300' : 'border-gray-300'
            }`}
            aria-label={field.label}
            title={`Selecione ${field.label.toLowerCase()}`}
          >
            <option value="">Selecione...</option>
            {field.options?.map(option => (
              <option key={option} value={option}>{option}</option>
            ))}
          </select>
        )}

        {field.type === 'number' && (
          <div className="flex items-center space-x-3">
            <input
              type="number"
              value={value as number}
              onChange={(e) => handleInputChange(field.key, parseInt(e.target.value) || 0)}
              min={field.min}
              max={field.max}
              className={`w-20 px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors[field.key] ? 'border-red-300' : 'border-gray-300'
              }`}
              aria-label={field.label}
              title={`${field.label} (${field.min}-${field.max})`}
            />
            {field.key === 'pain_level' && (
              <div className="flex-1">
                <div className="flex justify-between text-xs text-gray-500 mb-1">
                  <span>Sem dor</span>
                  <span>Dor insuportável</span>
                </div>
                <input
                  type="range"
                  value={value as number}
                  title="Escala de dor de 0 a 10"
                  onChange={(e) => handleInputChange(field.key, parseInt(e.target.value))}
                  min={0}
                  max={10}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
              </div>
            )}
          </div>
        )}

        {field.type === 'text' && (
          <input
            type="text"
            value={value as string}
            onChange={(e) => handleInputChange(field.key, e.target.value)}
            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
              errors[field.key] ? 'border-red-300' : 'border-gray-300'
            }`}
            placeholder={field.placeholder}
            aria-label={field.label}
            title={field.placeholder}
          />
        )}

        {errors[field.key] && (
          <p className="text-red-600 text-sm flex items-center space-x-1">
            <AlertTriangle className="h-4 w-4" />
            <span>{errors[field.key]}</span>
          </p>
        )}
      </div>
    );
  };

  const getTypeTitle = () => {
    const titles = {
      general: 'Odontologia Geral',
      orthodontic: 'Ortodontia',
      aesthetic: 'Estética',
      surgical: 'Cirúrgica',
      pediatric: 'Odontopediatria',
      periodontic: 'Periodontia'
    };
    return titles[anamnesisType.type as keyof typeof titles] || 'Geral';
  };

  const getTypeIcon = () => {
    const icons = {
      general: Stethoscope,
      orthodontic: User,
      aesthetic: Heart,
      surgical: Activity,
      pediatric: Baby,
      periodontic: Clock
    };
    const Icon = icons[anamnesisType.type as keyof typeof icons] || Stethoscope;
    return <Icon className="h-5 w-5 text-blue-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <div className="flex items-center space-x-3 mb-2">
          {getTypeIcon()}
          <h3 className="text-lg font-semibold text-gray-900">
            Preenchimento da Anamnese - {getTypeTitle()}
          </h3>
        </div>
        <p className="text-gray-600">
          Preencha todos os campos da anamnese específica para este tipo de atendimento.
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-600 text-white rounded-full w-8 h-8 flex items-center justify-center text-sm font-medium">
            4
          </div>
          <div>
            <div className="font-medium text-blue-900">Etapa 4 de 11</div>
            <div className="text-sm text-blue-700">
              {fieldsConfig.filter(f => f.required).length} campos obrigatórios • 
              {fieldsConfig.length} campos total
            </div>
          </div>
        </div>
      </div>

      {/* Formulário */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {fieldsConfig.map(field => (
          <div key={field.key} className={field.type === 'textarea' ? 'md:col-span-2' : ''}>
            {renderField(field)}
          </div>
        ))}
      </div>

      {/* Error Display */}
      {errors.general && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <p className="text-red-700 text-sm flex items-center space-x-2">
            <AlertTriangle className="h-4 w-4" />
            <span>{errors.general}</span>
          </p>
        </div>
      )}

      {/* Summary */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h4 className="font-medium text-gray-900 mb-2">Resumo da Anamnese</h4>
        <div className="text-sm text-gray-600 space-y-1">
          <div>• Campos preenchidos: {Object.values(formData).filter(v => v && v !== '').length}</div>
          <div>• Campos obrigatórios: {fieldsConfig.filter(f => f.required).length}</div>
          <div>• Tipo de anamnese: {getTypeTitle()}</div>
        </div>
      </div>

      {/* Continue Button */}
      <div className="flex justify-end">
        <button
          onClick={handleContinue}
          disabled={loading}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white rounded-lg transition-colors flex items-center space-x-2"
          aria-label="Continuar para próxima etapa"
          title="Salvar anamnese e continuar"
        >
          {loading ? (
            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <span>Continuar</span>
          )}
        </button>
      </div>

      <style jsx>{`
        .slider::-webkit-slider-thumb {
          appearance: none;
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #2563eb;
          cursor: pointer;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
        
        .slider::-moz-range-thumb {
          height: 20px;
          width: 20px;
          border-radius: 50%;
          background: #2563eb;
          cursor: pointer;
          border: none;
          box-shadow: 0 2px 4px rgba(0,0,0,0.2);
        }
      `}</style>
    </div>
  );
}
