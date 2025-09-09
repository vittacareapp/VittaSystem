import React, { useState, useEffect } from 'react';
import { 
  Upload, X, FileText, CheckCircle, AlertTriangle, Download,
  Database, Users, Activity, Stethoscope, Brain, Heart, 
  Camera, Microscope, Building2, RefreshCw, PlayCircle
} from 'lucide-react';
import type { TussService, TussImportTemplate, EnterpriseChartOfAccounts } from '../../types/accounting';
import type { ResultCenter } from '../../types/resultCenter';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface TussImportWizardProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (importedServices: TussService[]) => void;
  accounts: EnterpriseChartOfAccounts[];
  resultCenters: ResultCenter[];
}

export default function TussImportWizard({ 
  isOpen, 
  onClose, 
  onImportComplete, 
  accounts, 
  resultCenters 
}: TussImportWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedSpecialty, setSelectedSpecialty] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState<TussImportTemplate | null>(null);
  const [importProgress, setImportProgress] = useState(0);
  const [isImporting, setIsImporting] = useState(false);
  const [importResults, setImportResults] = useState<{
    total: number;
    imported: number;
    skipped: number;
    errors: number;
    preview: TussService[];
  } | null>(null);
  const [mappingRules, setMappingRules] = useState<{
    [specialty: string]: {
      default_result_center_id?: string;
      default_chart_account_id?: string;
      auto_pricing: boolean;
      price_multiplier: number;
    };
  }>({});

  // Templates disponíveis para importação
  const availableTemplates: TussImportTemplate[] = [
    {
      id: 'template-odonto',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Odontologia Completo 2024',
      specialty: 'ODONTOLOGIA',
      total_services: 1250,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-medicina',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Medicina Geral 2024',
      specialty: 'MEDICINA',
      total_services: 2800,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-fisio',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Fisioterapia 2024',
      specialty: 'FISIOTERAPIA',
      total_services: 450,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-fono',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Fonoaudiologia 2024',
      specialty: 'FONOAUDIOLOGIA',
      total_services: 320,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-psico',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Psicologia 2024',
      specialty: 'PSICOLOGIA',
      total_services: 180,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-radio',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Radiologia 2024',
      specialty: 'RADIOLOGIA',
      total_services: 680,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'template-lab',
      tenant_id: CURRENT_TENANT_ID,
      name: 'TUSS Laboratório 2024',
      specialty: 'LABORATORIO',
      total_services: 1200,
      imported_services: 0,
      status: 'PENDENTE',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ];

  const specialtyInfo = {
    ODONTOLOGIA: {
      icon: <Stethoscope className="h-8 w-8 text-blue-600" />,
      color: 'blue',
      description: 'Consultas, procedimentos, ortodontia, implantodontia, endodontia'
    },
    MEDICINA: {
      icon: <Heart className="h-8 w-8 text-red-600" />,
      color: 'red',
      description: 'Consultas médicas, exames, procedimentos clínicos'
    },
    FISIOTERAPIA: {
      icon: <Activity className="h-8 w-8 text-green-600" />,
      color: 'green',
      description: 'Avaliações, sessões de fisioterapia motora e respiratória'
    },
    FONOAUDIOLOGIA: {
      icon: <Users className="h-8 w-8 text-purple-600" />,
      color: 'purple',
      description: 'Terapias da fala, avaliações audiológicas'
    },
    PSICOLOGIA: {
      icon: <Brain className="h-8 w-8 text-indigo-600" />,
      color: 'indigo',
      description: 'Psicoterapia, avaliações psicológicas, neuropsicologia'
    },
    RADIOLOGIA: {
      icon: <Camera className="h-8 w-8 text-orange-600" />,
      color: 'orange',
      description: 'Radiografias, tomografias, ultrassonografias, ressonâncias'
    },
    LABORATORIO: {
      icon: <Microscope className="h-8 w-8 text-yellow-600" />,
      color: 'yellow',
      description: 'Análises clínicas, exames laboratoriais, bioquímica'
    }
  };

  useEffect(() => {
    if (selectedSpecialty && !mappingRules[selectedSpecialty]) {
      setMappingRules(prev => ({
        ...prev,
        [selectedSpecialty]: {
          auto_pricing: true,
          price_multiplier: 1.5
        }
      }));
    }
  }, [selectedSpecialty, mappingRules]);

  const handleSpecialtySelect = (specialty: string) => {
    setSelectedSpecialty(specialty);
    const template = availableTemplates.find(t => t.specialty === specialty);
    setSelectedTemplate(template || null);
  };

  const handleMappingChange = (specialty: string, field: string, value: any) => {
    setMappingRules(prev => ({
      ...prev,
      [specialty]: {
        ...prev[specialty],
        [field]: value
      }
    }));
  };

  const startImport = async () => {
    if (!selectedTemplate) return;

    setIsImporting(true);
    setImportProgress(0);
    setCurrentStep(3);

    // Simular importação com progresso
    const totalSteps = 10;
    for (let i = 0; i <= totalSteps; i++) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setImportProgress((i / totalSteps) * 100);
    }

    // Mock de resultados da importação
    const mockResults = {
      total: selectedTemplate.total_services,
      imported: Math.floor(selectedTemplate.total_services * 0.95),
      skipped: Math.floor(selectedTemplate.total_services * 0.03),
      errors: Math.floor(selectedTemplate.total_services * 0.02),
      preview: generatePreviewServices(selectedTemplate.specialty)
    };

    setImportResults(mockResults);
    setIsImporting(false);
    setCurrentStep(4);
  };

  const generatePreviewServices = (specialty: string): TussService[] => {
    const baseServices: Record<string, Partial<TussService>[]> = {
      ODONTOLOGIA: [
        { tuss_code: '31102030', name: 'Consulta odontológica inicial', procedure_type: 'CONSULTA', clinic_price: 120 },
        { tuss_code: '31401010', name: 'Instalação de aparelho ortodôntico', procedure_type: 'PROCEDIMENTO', clinic_price: 1800 },
        { tuss_code: '31601010', name: 'Implante dentário', procedure_type: 'CIRURGIA', clinic_price: 3500 }
      ],
      MEDICINA: [
        { tuss_code: '10101012', name: 'Consulta médica', procedure_type: 'CONSULTA', clinic_price: 180 },
        { tuss_code: '20104049', name: 'Eletrocardiograma', procedure_type: 'EXAME', clinic_price: 80 },
        { tuss_code: '30101010', name: 'Sutura simples', procedure_type: 'PROCEDIMENTO', clinic_price: 150 }
      ],
      FISIOTERAPIA: [
        { tuss_code: '50101010', name: 'Avaliação fisioterapêutica', procedure_type: 'CONSULTA', clinic_price: 140 },
        { tuss_code: '50102010', name: 'Sessão de fisioterapia motora', procedure_type: 'TERAPIA', clinic_price: 95 },
        { tuss_code: '50103010', name: 'Fisioterapia respiratória', procedure_type: 'TERAPIA', clinic_price: 105 }
      ]
    };

    const services = baseServices[specialty] || [];
    return services.map((service, index) => ({
      id: `preview-${index}`,
      tenant_id: CURRENT_TENANT_ID,
      tuss_code: service.tuss_code || '',
      name: service.name || '',
      description: `Serviço de ${specialty.toLowerCase()}`,
      category: 'Importado',
      specialty: specialty as TussService['specialty'],
      procedure_type: service.procedure_type as TussService['procedure_type'],
      complexity_level: 'MEDIA' as TussService['complexity_level'],
      clinic_price: service.clinic_price,
      duration_minutes: 60,
      requires_authorization: false,
      requires_anesthesia: false,
      is_official: true,
      active: true,
      result_center_mapping: mappingRules[specialty]?.default_result_center_id,
      chart_account_mapping: mappingRules[specialty]?.default_chart_account_id,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    } as TussService));
  };

  const completeImport = () => {
    if (importResults) {
      onImportComplete(importResults.preview);
    }
    onClose();
  };

  const resetWizard = () => {
    setCurrentStep(1);
    setSelectedSpecialty('');
    setSelectedTemplate(null);
    setImportProgress(0);
    setIsImporting(false);
    setImportResults(null);
    setMappingRules({});
  };

  const getStepIndicator = (step: number) => (
    <div className={`flex items-center justify-center w-8 h-8 rounded-full border-2 ${
      currentStep >= step 
        ? 'bg-blue-600 border-blue-600 text-white' 
        : 'border-gray-300 text-gray-400'
    }`}>
      {currentStep > step ? <CheckCircle className="h-5 w-5" /> : step}
    </div>
  );

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-green-600 to-blue-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Upload className="h-6 w-6 text-white" />
              <h2 className="text-xl font-semibold text-white">Assistente de Importação TUSS</h2>
            </div>
            <button 
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
          
          {/* Progress Steps */}
          <div className="flex items-center justify-center space-x-4 mt-6">
            <div className="flex items-center space-x-2">
              {getStepIndicator(1)}
              <span className="text-white text-sm font-medium">Especialidade</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30"></div>
            <div className="flex items-center space-x-2">
              {getStepIndicator(2)}
              <span className="text-white text-sm font-medium">Configuração</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30"></div>
            <div className="flex items-center space-x-2">
              {getStepIndicator(3)}
              <span className="text-white text-sm font-medium">Importação</span>
            </div>
            <div className="w-12 h-0.5 bg-white/30"></div>
            <div className="flex items-center space-x-2">
              {getStepIndicator(4)}
              <span className="text-white text-sm font-medium">Conclusão</span>
            </div>
          </div>
        </div>

        <div className="p-6 overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Step 1: Specialty Selection */}
          {currentStep === 1 && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Selecione a Especialidade</h3>
                <p className="text-gray-600">
                  Escolha a especialidade médica para importar o catálogo TUSS correspondente.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {Object.entries(specialtyInfo).map(([specialty, info]) => {
                  const template = availableTemplates.find(t => t.specialty === specialty);
                  
                  return (
                    <div
                      key={specialty}
                      onClick={() => handleSpecialtySelect(specialty)}
                      className={`p-6 border-2 rounded-xl cursor-pointer transition-all hover:shadow-lg ${
                        selectedSpecialty === specialty
                          ? `border-${info.color}-500 bg-${info.color}-50`
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center space-x-3 mb-3">
                        {info.icon}
                        <h4 className="font-semibold text-gray-900">{specialty}</h4>
                      </div>
                      
                      <p className="text-sm text-gray-600 mb-4">{info.description}</p>
                      
                      {template && (
                        <div className="space-y-2">
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Serviços:</span>
                            <span className="font-medium text-gray-900">{template.total_services}</span>
                          </div>
                          <div className="flex items-center justify-between text-sm">
                            <span className="text-gray-600">Versão:</span>
                            <span className="font-medium text-gray-900">2024</span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Configuration */}
          {currentStep === 2 && selectedTemplate && (
            <div>
              <div className="mb-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Configuração da Importação</h3>
                <p className="text-gray-600">
                  Configure os mapeamentos automáticos e regras de preço para a importação.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <div className="flex items-center space-x-3">
                  {specialtyInfo[selectedSpecialty as keyof typeof specialtyInfo]?.icon}
                  <div>
                    <h4 className="font-semibold text-blue-900">{selectedTemplate.name}</h4>
                    <p className="text-blue-700 text-sm">{selectedTemplate.total_services} serviços para importação</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Mapping Configuration */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Mapeamento Automático</h4>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Centro de Resultado Padrão
                      </label>
                      <select
                        value={mappingRules[selectedSpecialty]?.default_result_center_id || ''}
                        onChange={(e) => handleMappingChange(selectedSpecialty, 'default_result_center_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Selecione um centro de resultado</option>
                        {resultCenters.map(rc => (
                          <option key={rc.id} value={rc.id}>{rc.name}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Conta Contábil Padrão
                      </label>
                      <select
                        value={mappingRules[selectedSpecialty]?.default_chart_account_id || ''}
                        onChange={(e) => handleMappingChange(selectedSpecialty, 'default_chart_account_id', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="">Selecione uma conta contábil</option>
                        {accounts.filter(acc => acc.accepts_entry && acc.class === 'RECEITA').map(account => (
                          <option key={account.id} value={account.id}>
                            {account.code} - {account.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </div>

                {/* Pricing Configuration */}
                <div>
                  <h4 className="font-medium text-gray-900 mb-4">Configuração de Preços</h4>
                  
                  <div className="space-y-4">
                    <label className="flex items-center">
                      <input
                        type="checkbox"
                        checked={mappingRules[selectedSpecialty]?.auto_pricing || false}
                        onChange={(e) => handleMappingChange(selectedSpecialty, 'auto_pricing', e.target.checked)}
                        className="mr-3 h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                      />
                      <span className="text-sm text-gray-700">Aplicar preços automaticamente</span>
                    </label>

                    {mappingRules[selectedSpecialty]?.auto_pricing && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Multiplicador de Preço
                        </label>
                        <div className="flex items-center space-x-2">
                          <input
                            type="number"
                            step="0.1"
                            min="0.1"
                            max="10"
                            value={mappingRules[selectedSpecialty]?.price_multiplier || 1}
                            onChange={(e) => handleMappingChange(selectedSpecialty, 'price_multiplier', Number(e.target.value))}
                            className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                          />
                          <span className="text-sm text-gray-600">x preço referência</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          Exemplo: 1.5 = preço da clínica será 50% maior que o preço de referência
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Step 3: Import Progress */}
          {currentStep === 3 && (
            <div>
              <div className="mb-6 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Importando Serviços TUSS</h3>
                <p className="text-gray-600">
                  Aguarde enquanto importamos e configuramos os serviços...
                </p>
              </div>

              <div className="max-w-md mx-auto">
                <div className="flex items-center justify-center mb-6">
                  {isImporting ? (
                    <RefreshCw className="h-16 w-16 text-blue-600 animate-spin" />
                  ) : (
                    <CheckCircle className="h-16 w-16 text-green-600" />
                  )}
                </div>

                <div className="mb-6">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Progresso da importação</span>
                    <span>{importProgress.toFixed(0)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-blue-600 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${importProgress}%` }}
                    ></div>
                  </div>
                </div>

                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    {isImporting 
                      ? 'Processando serviços e aplicando configurações...'
                      : 'Importação concluída com sucesso!'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Step 4: Results */}
          {currentStep === 4 && importResults && (
            <div>
              <div className="mb-6 text-center">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Importação Concluída</h3>
                <p className="text-gray-600">
                  Revise os resultados da importação antes de finalizar.
                </p>
              </div>

              {/* Results Summary */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
                  <CheckCircle className="h-8 w-8 text-green-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-green-900">{importResults.imported}</p>
                  <p className="text-sm text-green-700">Importados</p>
                </div>
                
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-center">
                  <AlertTriangle className="h-8 w-8 text-yellow-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-yellow-900">{importResults.skipped}</p>
                  <p className="text-sm text-yellow-700">Ignorados</p>
                </div>
                
                <div className="bg-red-50 border border-red-200 rounded-lg p-4 text-center">
                  <X className="h-8 w-8 text-red-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-red-900">{importResults.errors}</p>
                  <p className="text-sm text-red-700">Erros</p>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 text-center">
                  <Database className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                  <p className="text-2xl font-bold text-blue-900">{importResults.total}</p>
                  <p className="text-sm text-blue-700">Total</p>
                </div>
              </div>

              {/* Preview of Imported Services */}
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Prévia dos Serviços Importados</h4>
                
                <div className="bg-gray-50 rounded-lg p-4 max-h-64 overflow-y-auto">
                  <div className="space-y-3">
                    {importResults.preview.map((service, index) => (
                      <div key={index} className="bg-white rounded-lg p-3 border border-gray-200">
                        <div className="flex items-center justify-between">
                          <div>
                            <div className="flex items-center space-x-2">
                              <span className="font-mono text-sm font-medium text-blue-600">
                                {service.tuss_code}
                              </span>
                              <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                                {service.procedure_type}
                              </span>
                            </div>
                            <p className="font-medium text-gray-900 mt-1">{service.name}</p>
                          </div>
                          <div className="text-right">
                            <p className="font-semibold text-gray-900">
                              {service.clinic_price ? new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                              }).format(service.clinic_price) : 'N/A'}
                            </p>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-200 bg-gray-50">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
              disabled={currentStep === 1 || isImporting}
              className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Anterior
            </button>
            
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                disabled={isImporting}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors disabled:opacity-50"
              >
                Cancelar
              </button>
              
              {currentStep < 3 ? (
                <button
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={currentStep === 1 && !selectedSpecialty}
                  className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Próximo
                </button>
              ) : currentStep === 3 && !isImporting && importProgress < 100 ? (
                <button
                  onClick={startImport}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>Iniciar Importação</span>
                </button>
              ) : currentStep === 4 ? (
                <button
                  onClick={completeImport}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Finalizar
                </button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
