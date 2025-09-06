import React, { useState, useEffect } from 'react';
import { Stethoscope, Smile, Activity, Headphones, Brain, CheckCircle, Info } from 'lucide-react';

interface SpecialtySelectorProps {
  cnae: string;
  onSpecialtiesSelected: (especialidades: string[]) => void;
  onServicesPreview: (preview: any) => void;
}

export default function SpecialtySelector({ 
  cnae, 
  onSpecialtiesSelected, 
  onServicesPreview 
}: SpecialtySelectorProps) {
  
  const [selectedSpecialties, setSelectedSpecialties] = useState<string[]>([]);
  const [servicesPreview, setServicesPreview] = useState<any>({});

  // Especialidades disponíveis com ícones e dados
  const availableSpecialties = [
    {
      id: 'ODONTOLOGIA',
      name: 'Odontologia',
      icon: Smile,
      color: 'blue',
      cnaes: ['8640-2/01', '8640-2/02'],
      services_count: 190,
      description: 'Consultas, procedimentos e tratamentos odontológicos',
      avg_service_value: 150.00,
      typical_services: ['Consulta', 'Limpeza', 'Restauração', 'Canal', 'Extração']
    },
    {
      id: 'MEDICINA',
      name: 'Medicina',
      icon: Stethoscope,
      color: 'green',
      cnaes: ['8630-5/01', '8630-5/02', '8630-5/03'],
      services_count: 150,
      description: 'Consultas médicas, exames e procedimentos',
      avg_service_value: 200.00,
      typical_services: ['Consulta', 'Exame Clínico', 'Procedimento', 'Retorno']
    },
    {
      id: 'FISIOTERAPIA',
      name: 'Fisioterapia',
      icon: Activity,
      color: 'purple',
      cnaes: ['8650-0/02'],
      services_count: 80,
      description: 'Sessões de fisioterapia e reabilitação',
      avg_service_value: 80.00,
      typical_services: ['Sessão Fisio', 'Avaliação', 'RPG', 'Pilates']
    },
    {
      id: 'FONOAUDIOLOGIA',
      name: 'Fonoaudiologia',
      icon: Headphones,
      color: 'orange',
      cnaes: ['8650-0/04'],
      services_count: 60,
      description: 'Terapia da fala, audição e deglutição',
      avg_service_value: 100.00,
      typical_services: ['Sessão Fono', 'Avaliação', 'Terapia Fala']
    },
    {
      id: 'PSICOLOGIA',
      name: 'Psicologia',
      icon: Brain,
      color: 'indigo',
      cnaes: ['8650-0/01'],
      services_count: 40,
      description: 'Atendimento psicológico e psicanálise',
      avg_service_value: 120.00,
      typical_services: ['Sessão Individual', 'Avaliação Psico', 'Terapia Grupo']
    }
  ];

  // Sugerir especialidades baseado no CNAE
  const suggestedSpecialties = availableSpecialties.filter(specialty => 
    specialty.cnaes.some(specialtyCnae => 
      cnae.startsWith(specialtyCnae.substring(0, 7))
    )
  );

  useEffect(() => {
    // Auto-selecionar especialidades sugeridas
    if (suggestedSpecialties.length > 0 && selectedSpecialties.length === 0) {
      const autoSelected = suggestedSpecialties.map(s => s.id);
      setSelectedSpecialties(autoSelected);
      onSpecialtiesSelected(autoSelected);
      calculateServicesPreview(autoSelected);
    }
  }, [cnae]);

  const handleSpecialtyToggle = (specialtyId: string) => {
    const newSelection = selectedSpecialties.includes(specialtyId)
      ? selectedSpecialties.filter(id => id !== specialtyId)
      : [...selectedSpecialties, specialtyId];
    
    setSelectedSpecialties(newSelection);
    onSpecialtiesSelected(newSelection);
    calculateServicesPreview(newSelection);
  };

  const calculateServicesPreview = (specialties: string[]) => {
    const preview = {
      total_specialties: specialties.length,
      total_services: 0,
      estimated_revenue: 0,
      result_centers: 0,
      accounting_rules: 0,
      breakdown: [] as any[]
    };
    
    specialties.forEach(specialtyId => {
      const specialty = availableSpecialties.find(s => s.id === specialtyId);
      if (specialty) {
        preview.total_services += specialty.services_count;
        preview.estimated_revenue += specialty.avg_service_value * 10; // 10 serviços/mês estimado
        preview.result_centers += 1;
        preview.accounting_rules += 1;
        
        preview.breakdown.push({
          name: specialty.name,
          services: specialty.services_count,
          avg_value: specialty.avg_service_value,
          typical_services: specialty.typical_services
        });
      }
    });
    
    setServicesPreview(preview);
    onServicesPreview(preview);
  };

  const getColorClasses = (color: string, selected: boolean) => {
    const colorMap: Record<string, any> = {
      blue: {
        border: selected ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300',
        icon: 'text-blue-600',
        text: selected ? 'text-blue-900' : 'text-gray-700'
      },
      green: {
        border: selected ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300',
        icon: 'text-green-600',
        text: selected ? 'text-green-900' : 'text-gray-700'
      },
      purple: {
        border: selected ? 'border-purple-500 bg-purple-50' : 'border-gray-200 hover:border-purple-300',
        icon: 'text-purple-600',
        text: selected ? 'text-purple-900' : 'text-gray-700'
      },
      orange: {
        border: selected ? 'border-orange-500 bg-orange-50' : 'border-gray-200 hover:border-orange-300',
        icon: 'text-orange-600',
        text: selected ? 'text-orange-900' : 'text-gray-700'
      },
      indigo: {
        border: selected ? 'border-indigo-500 bg-indigo-50' : 'border-gray-200 hover:border-indigo-300',
        icon: 'text-indigo-600',
        text: selected ? 'text-indigo-900' : 'text-gray-700'
      }
    };
    
    return colorMap[color] || colorMap.blue;
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Especialidades da Clínica
        </h3>
        <p className="text-gray-600 text-sm">
          Selecione as especialidades que a clínica irá atender. 
          Serviços TUSS serão importados automaticamente.
        </p>
      </div>

      {/* Sugestões baseadas no CNAE */}
      {suggestedSpecialties.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-start space-x-2">
            <Info className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-blue-900">Sugestões baseadas no CNAE</h4>
              <p className="text-sm text-blue-700 mt-1">
                CNAE {cnae}: {suggestedSpecialties.map(s => s.name).join(', ')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid de Especialidades */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {availableSpecialties.map((specialty) => {
          const Icon = specialty.icon;
          const selected = selectedSpecialties.includes(specialty.id);
          const suggested = suggestedSpecialties.some(s => s.id === specialty.id);
          const colors = getColorClasses(specialty.color, selected);
          
          return (
            <div
              key={specialty.id}
              onClick={() => handleSpecialtyToggle(specialty.id)}
              className={`
                relative p-4 border-2 rounded-lg cursor-pointer transition-all duration-200
                ${colors.border}
                ${suggested ? 'ring-2 ring-yellow-200' : ''}
              `}
            >
              {/* Badge sugerido */}
              {suggested && (
                <div className="absolute -top-2 -right-2 bg-yellow-400 text-yellow-900 text-xs px-2 py-1 rounded-full font-medium">
                  Sugerido
                </div>
              )}
              
              {/* Checkbox visual */}
              <div className="absolute top-2 right-2">
                {selected && <CheckCircle className="h-5 w-5 text-green-600" />}
              </div>
              
              {/* Conteúdo */}
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <Icon className={`h-8 w-8 ${colors.icon}`} />
                  <div>
                    <h4 className={`font-semibold ${colors.text}`}>
                      {specialty.name}
                    </h4>
                    <p className="text-xs text-gray-500">
                      {specialty.services_count} serviços TUSS
                    </p>
                  </div>
                </div>
                
                <p className="text-sm text-gray-600">
                  {specialty.description}
                </p>
                
                <div className="text-xs text-gray-500 space-y-1">
                  <div>Valor médio: {formatCurrency(specialty.avg_service_value)}</div>
                  <div>Serviços: {specialty.typical_services.slice(0, 3).join(', ')}...</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Preview dos Serviços */}
      {selectedSpecialties.length > 0 && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-semibold text-gray-900 mb-4">
            Preview Configuração Automática
          </h4>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {servicesPreview.total_specialties}
              </div>
              <div className="text-sm text-gray-600">Especialidades</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {servicesPreview.total_services}
              </div>
              <div className="text-sm text-gray-600">Serviços TUSS</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">
                {servicesPreview.result_centers}
              </div>
              <div className="text-sm text-gray-600">Centros Resultado</div>
            </div>
            
            <div className="text-center">
              <div className="text-2xl font-bold text-orange-600">
                {formatCurrency(servicesPreview.estimated_revenue)}
              </div>
              <div className="text-sm text-gray-600">Receita Estimada/Mês</div>
            </div>
          </div>
          
          {/* Breakdown por especialidade */}
          <div className="space-y-3">
            <h5 className="font-medium text-gray-900">Detalhamento por Especialidade:</h5>
            {servicesPreview.breakdown?.map((item: any, index: number) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded">
                <div>
                  <div className="font-medium text-gray-900">{item.name}</div>
                  <div className="text-sm text-gray-600">
                    {item.services} serviços • Valor médio: {formatCurrency(item.avg_value)}
                  </div>
                  <div className="text-xs text-gray-500">
                    {item.typical_services.join(', ')}
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-bold text-green-600">
                    {formatCurrency(item.avg_value * 10)}
                  </div>
                  <div className="text-xs text-gray-500">Estimado/mês</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Info Automações */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <h4 className="font-medium text-green-900 mb-2">Configurações Automáticas</h4>
        <div className="text-sm text-green-700 space-y-1">
          <p>✅ Serviços TUSS importados por especialidade</p>
          <p>✅ Centros de resultado criados automaticamente</p>
          <p>✅ Regras contábeis configuradas por tipo serviço</p>
          <p>✅ Preços sugeridos baseados em tabela referência</p>
          <p>✅ Categorização fiscal automática (CFOP + ISS)</p>
          <p>✅ Motor contábil configurado por especialidade</p>
        </div>
      </div>
    </div>
  );
}
