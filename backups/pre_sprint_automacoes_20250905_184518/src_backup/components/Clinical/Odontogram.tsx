import React, { useState, useEffect } from 'react';
import { Edit, Trash2, Plus, Calendar, Activity, Filter } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { OdontogramEntry } from '../../types/clinical';
import './Odontogram.css';

interface Service {
  id: string;
  name: string;
  category: string;
  subcategory: string;
  specialty_category: string;
  reference_price: number;
  clinic_price: number;
}
import { useAuth } from '../../contexts/AuthContext';
import AnatomicalTooth, { ToothCondition } from './AnatomicalTooth';

interface OdontogramProps {
  patientId: string;
}

// Componente para renderizar dente anatômico (agora usando o componente externo)

// Componente para seletor de superfícies
const SurfaceSelector = ({ 
  toothNumber, 
  selectedSurfaces, 
  onSurfaceChange 
}: {
  toothNumber: number;
  selectedSurfaces: string[];
  onSurfaceChange: (surfaces: string[]) => void;
}) => {
  const position = toothNumber % 10;
  const isAnterior = position <= 3;
  
  const availableSurfaces = isAnterior 
    ? [
        { code: 'M', name: 'Mesial', color: 'bg-blue-100 text-blue-800' },
        { code: 'D', name: 'Distal', color: 'bg-green-100 text-green-800' },
        { code: 'V', name: 'Vestibular', color: 'bg-purple-100 text-purple-800' },
        { code: 'L', name: 'Lingual', color: 'bg-orange-100 text-orange-800' },
        { code: 'I', name: 'Incisal', color: 'bg-red-100 text-red-800' }
      ]
    : [
        { code: 'M', name: 'Mesial', color: 'bg-blue-100 text-blue-800' },
        { code: 'D', name: 'Distal', color: 'bg-green-100 text-green-800' },
        { code: 'V', name: 'Vestibular', color: 'bg-purple-100 text-purple-800' },
        { code: 'L', name: 'Lingual', color: 'bg-orange-100 text-orange-800' },
        { code: 'O', name: 'Oclusal', color: 'bg-red-100 text-red-800' }
      ];

  const toggleSurface = (surfaceCode: string) => {
    const newSurfaces = selectedSurfaces.includes(surfaceCode)
      ? selectedSurfaces.filter(s => s !== surfaceCode)
      : [...selectedSurfaces, surfaceCode];
    onSurfaceChange(newSurfaces);
  };

  return (
    <div className="grid grid-cols-5 gap-2">
      {availableSurfaces.map(surface => (
        <button
          key={surface.code}
          type="button"
          onClick={() => toggleSurface(surface.code)}
          className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
            selectedSurfaces.includes(surface.code)
              ? surface.color + ' ring-2 ring-blue-500'
              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
          }`}
        >
          {surface.code}
        </button>
      ))}
    </div>
  );
};

export default function Odontogram({ patientId }: OdontogramProps) {
  const { user } = useAuth();
  const [odontogramData, setOdontogramData] = useState<OdontogramEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTooth, setSelectedTooth] = useState<number | null>(null);
  const [selectedEntry, setSelectedEntry] = useState<OdontogramEntry | null>(null);
  const [showTreatmentModal, setShowTreatmentModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [showPermanent, setShowPermanent] = useState(true);
  const [selectedSurfaces, setSelectedSurfaces] = useState<string[]>([]);
  const [viewFilter, setViewFilter] = useState<'face' | 'maxila' | 'mandibula' | 'arcada_superior' | 'arcada_inferior' | 'arcadas'>('face');
  const [treatmentForm, setTreatmentForm] = useState({
    condition: 'Saudável',
    surfaces: [] as string[],
    treatment_description: '',
    notes: '',
    service_id: ''
  });
  const [services, setServices] = useState<Service[]>([]);

  useEffect(() => {
    const loadOdontogramData = async () => {
      setLoading(true);
      try {
        const [data, servicesData] = await Promise.all([
          FinancialService.getOdontogramEntries(patientId),
          FinancialService.getServicesCatalog()
        ]);
        setOdontogramData(data);
        setServices(servicesData.filter((s: Service) => s.specialty_category === 'odontologia'));
      } catch (error) {
        console.error('Erro ao carregar odontograma:', error);
      } finally {
        setLoading(false);
      }
    };

    if (patientId) {
      loadOdontogramData();
    }
  }, [patientId]);

  const handleToothClick = (toothNumber: number, surface?: string) => {
    setSelectedTooth(toothNumber);
    setSelectedEntry(null);
    setIsEditing(false);
    setSelectedSurfaces(surface ? [surface] : []);
    setTreatmentForm({
      condition: 'Saudável',
      surfaces: surface ? [surface] : [],
      treatment_description: '',
      notes: '',
      service_id: ''
    });
    setShowTreatmentModal(true);
  };

  const handleSurfaceClick = (toothNumber: number, surface: string) => {
    setSelectedTooth(toothNumber);
    setSelectedEntry(null);
    setIsEditing(false);
    setSelectedSurfaces([surface]);
    setTreatmentForm({
      condition: 'Saudável',
      surfaces: [surface],
      treatment_description: '',
      notes: '',
      service_id: ''
    });
    setShowTreatmentModal(true);
  };

  const handleEditEntry = (entry: OdontogramEntry) => {
    setSelectedTooth(entry.tooth_number);
    setSelectedEntry(entry);
    setIsEditing(true);
    const entrySurfaces = entry.surface ? entry.surface.split(',') : [];
    setSelectedSurfaces(entrySurfaces);
    setTreatmentForm({
      condition: entry.condition,
      surfaces: entrySurfaces,
      treatment_description: entry.treatment_description || '',
      notes: entry.notes || '',
      service_id: entry.service_id || ''
    });
    setShowTreatmentModal(true);
  };

  const handleDeleteEntry = async (entryId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este registro?')) {
      try {
        await FinancialService.deleteOdontogramEntry(entryId);
        setOdontogramData(prev => prev.filter(entry => entry.id !== entryId));
      } catch (error) {
        console.error('Erro ao excluir registro:', error);
      }
    }
  };

  const handleSaveTreatment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTooth || !patientId || !user?.id) return;

    try {
      setLoading(true);
      
      if (isEditing && selectedEntry) {
        const updatedData = {
          condition: treatmentForm.condition,
          surface: selectedSurfaces.length > 0 ? selectedSurfaces.join(',') : null,
          treatment_description: treatmentForm.treatment_description || null,
          notes: treatmentForm.notes || null,
          service_id: treatmentForm.service_id || null
        };
        
        const result = await FinancialService.updateOdontogramEntry(selectedEntry.id, updatedData);
        if (result) {
          setOdontogramData(prev => prev.map(entry => 
            entry.id === selectedEntry.id ? { ...entry, ...updatedData } : entry
          ));
        }
      } else {
        const newEntry: Partial<OdontogramEntry> = {
          patient_id: patientId,
          dentist_id: user.id,
          tooth_number: selectedTooth,
          condition: treatmentForm.condition,
          surface: selectedSurfaces.length > 0 ? selectedSurfaces.join(',') : null,
          treatment_description: treatmentForm.treatment_description || null,
          notes: treatmentForm.notes || null,
          service_id: treatmentForm.service_id || null,
          date_recorded: new Date().toISOString().split('T')[0],
        };

        const result = await FinancialService.createOdontogramEntry(newEntry);
        if (result) {
          setOdontogramData(prev => [...prev, result]);
        }
      }
      
      setShowTreatmentModal(false);
      setSelectedTooth(null);
      setSelectedEntry(null);
      setIsEditing(false);
      setSelectedSurfaces([]);
    } catch (error) {
      console.error('Erro ao salvar tratamento:', error);
    } finally {
      setLoading(false);
    }
  };

  const getConditionColor = (condition: string) => {
    if (condition === 'Saudável') return 'bg-green-100 text-green-800';
    if (condition === 'Cárie') return 'bg-red-100 text-red-800';
    if (condition === 'Restauração') return 'bg-blue-100 text-blue-800';
    return 'bg-gray-100 text-gray-800';
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  // Processar dados do odontograma para o novo componente
  const processedToothData: { [key: number]: ToothCondition[] } = {};
  
  odontogramData.forEach(entry => {
    if (!processedToothData[entry.tooth_number]) {
      processedToothData[entry.tooth_number] = [];
    }
    
    processedToothData[entry.tooth_number].push({
      id: entry.id,
      tooth_number: entry.tooth_number,
      surface: entry.surface || undefined,
      condition: entry.condition.toLowerCase() as 'healthy' | 'caries' | 'missing' | 'crown' | 'implant' | 'restoration' | 'endodontic',
      procedure: entry.treatment_description || undefined,
      date_recorded: entry.date_recorded || entry.created_at,
      notes: entry.notes || undefined
    });
  });

  // Função para determinar tipo de dente
  const getToothType = (toothNumber: number): 'incisor' | 'canine' | 'premolar' | 'molar' => {
    const position = toothNumber % 10;
    if (position === 1 || position === 2) return 'incisor';
    if (position === 3) return 'canine';
    if (position === 4 || position === 5) return 'premolar';
    if (position === 6 || position === 7 || position === 8) return 'molar';
    return 'incisor';
  };

  // Função para determinar posição (superior/inferior)
  const getToothPosition = (toothNumber: number): 'upper' | 'lower' => {
    const quadrant = Math.floor(toothNumber / 10);
    return (quadrant === 1 || quadrant === 2) ? 'upper' : 'lower';
  };

  // Dentes permanentes organizados por quadrante
  const permanentTeeth = {
    upperRight: [18, 17, 16, 15, 14, 13, 12, 11],
    upperLeft: [21, 22, 23, 24, 25, 26, 27, 28],
    lowerLeft: [31, 32, 33, 34, 35, 36, 37, 38],
    lowerRight: [41, 42, 43, 44, 45, 46, 47, 48]
  };

  // Dentes decíduos
  const deciduousTeeth = {
    upperRight: [55, 54, 53, 52, 51],
    upperLeft: [61, 62, 63, 64, 65],
    lowerLeft: [71, 72, 73, 74, 75],
    lowerRight: [81, 82, 83, 84, 85]
  };

  const currentTeeth = showPermanent ? permanentTeeth : deciduousTeeth;

  // Aplicar filtros de visualização
  const getVisibleSections = () => {
    switch (viewFilter) {
      case 'maxila':
        return ['upperRight', 'upperLeft'];
      case 'mandibula':
        return ['lowerLeft', 'lowerRight'];
      case 'arcada_superior':
        return ['upperRight', 'upperLeft'];
      case 'arcada_inferior':
        return ['lowerLeft', 'lowerRight'];
      case 'arcadas':
      case 'face':
      default:
        return ['upperRight', 'upperLeft', 'lowerLeft', 'lowerRight'];
    }
  };

  const visibleSections = getVisibleSections();

  const conditionsOptions = [
    'Saudável', 'Cárie', 'Restauração', 'Extração', 'Ausente', 
    'Tratamento de Canal', 'Coroa', 'Implante', 'Ponte', 'Fratura', 'Mobilidade'
  ];

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Odontograma</h3>
        <div className="flex items-center space-x-4">
          {/* Filtros de visualização conforme especificação */}
          <div className="flex items-center space-x-2">
            <Filter className="h-4 w-4 text-gray-500" />
            <div className="flex space-x-1">
              {[
                { key: 'face', label: 'Face' },
                { key: 'maxila', label: 'Maxila' },
                { key: 'mandibula', label: 'Mandíbula' },
                { key: 'arcada_superior', label: 'Arcada superior' },
                { key: 'arcada_inferior', label: 'Arcada inferior' },
                { key: 'arcadas', label: 'Arcadas' }
              ].map(filter => (
                <button
                  key={filter.key}
                  onClick={() => setViewFilter(filter.key as 'face' | 'maxila' | 'mandibula' | 'arcada_superior' | 'arcada_inferior' | 'arcadas')}
                  className={`px-2 py-1 rounded text-xs font-medium transition-colors ${
                    viewFilter === filter.key
                      ? 'bg-blue-600 text-white' 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>
          </div>

          {/* Toggle Permanentes/Decíduos */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setShowPermanent(true)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                showPermanent 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Permanentes
            </button>
            <button
              onClick={() => setShowPermanent(false)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                !showPermanent 
                  ? 'bg-green-600 text-white' 
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Decíduos
            </button>
          </div>
        </div>
      </div>
      
      {/* Odontograma principal */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-8">
        <div className="space-y-8">
          {/* Superiores */}
          {(visibleSections.includes('upperRight') || visibleSections.includes('upperLeft')) && (
            <div className="space-y-4">
              {/* Superior Direito */}
              {visibleSections.includes('upperRight') && (
                <div className="text-center">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">Superior Direito</h4>
                  <div className="flex justify-center space-x-2">
                    {currentTeeth.upperRight.map(toothNumber => (
                      <AnatomicalTooth
                        key={toothNumber}
                        number={toothNumber}
                        type={getToothType(toothNumber)}
                        position={getToothPosition(toothNumber)}
                        conditions={processedToothData[toothNumber] || []}
                        isSelected={selectedTooth === toothNumber}
                        onToothClick={handleToothClick}
                        onSurfaceClick={handleSurfaceClick}
                        size="medium"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Linha central */}
              {visibleSections.includes('upperRight') && visibleSections.includes('upperLeft') && (
                <div className="border-t border-gray-300"></div>
              )}

              {/* Superior Esquerdo */}
              {visibleSections.includes('upperLeft') && (
                <div className="text-center">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">Superior Esquerdo</h4>
                  <div className="flex justify-center space-x-2">
                    {currentTeeth.upperLeft.map(toothNumber => (
                      <AnatomicalTooth
                        key={toothNumber}
                        number={toothNumber}
                        type={getToothType(toothNumber)}
                        position={getToothPosition(toothNumber)}
                        conditions={processedToothData[toothNumber] || []}
                        isSelected={selectedTooth === toothNumber}
                        onToothClick={handleToothClick}
                        onSurfaceClick={handleSurfaceClick}
                        size="medium"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Linha horizontal central */}
          {visibleSections.length === 4 && (
            <div className="border-t-2 border-gray-400"></div>
          )}

          {/* Inferiores */}
          {(visibleSections.includes('lowerLeft') || visibleSections.includes('lowerRight')) && (
            <div className="space-y-4">
              {/* Inferior Esquerdo */}
              {visibleSections.includes('lowerLeft') && (
                <div className="text-center">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">Inferior Esquerdo</h4>
                  <div className="flex justify-center space-x-2">
                    {currentTeeth.lowerLeft.map(toothNumber => (
                      <AnatomicalTooth
                        key={toothNumber}
                        number={toothNumber}
                        type={getToothType(toothNumber)}
                        position={getToothPosition(toothNumber)}
                        conditions={processedToothData[toothNumber] || []}
                        isSelected={selectedTooth === toothNumber}
                        onToothClick={handleToothClick}
                        onSurfaceClick={handleSurfaceClick}
                        size="medium"
                      />
                    ))}
                  </div>
                </div>
              )}

              {/* Linha central */}
              {visibleSections.includes('lowerLeft') && visibleSections.includes('lowerRight') && (
                <div className="border-t border-gray-300"></div>
              )}

              {/* Inferior Direito */}
              {visibleSections.includes('lowerRight') && (
                <div className="text-center">
                  <h4 className="text-sm font-medium text-gray-600 mb-4">Inferior Direito</h4>
                  <div className="flex justify-center space-x-2">
                    {currentTeeth.lowerRight.map(toothNumber => (
                      <AnatomicalTooth
                        key={toothNumber}
                        number={toothNumber}
                        type={getToothType(toothNumber)}
                        position={getToothPosition(toothNumber)}
                        conditions={processedToothData[toothNumber] || []}
                        isSelected={selectedTooth === toothNumber}
                        onToothClick={handleToothClick}
                        onSurfaceClick={handleSurfaceClick}
                        size="medium"
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Legenda */}
      <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <h4 className="font-medium text-gray-900 mb-4">Legenda de Condições</h4>
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          {conditionsOptions.map(condition => {
            // Função para obter classe CSS baseada na condição
            const getConditionClass = (condition: string) => {
              const normalizedCondition = condition.toLowerCase().replace(/\s+/g, '-');
              return `condition-color-${normalizedCondition}`;
            };
            
            return (
              <div key={condition} className="flex items-center space-x-2">
                <div 
                  className={`w-4 h-4 rounded border border-gray-300 shadow-sm ${getConditionClass(condition) || 'condition-color-default'}`}
                ></div>
                <span className="text-sm text-gray-700">{condition}</span>
              </div>
            );
          })}
        </div>
        
        <div className="mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center space-x-6 text-xs text-gray-500">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-red-600 rounded-full"></div>
              <span>Múltiplos registros</span>
            </div>
            <div className="flex items-center space-x-2">
              <Activity className="h-3 w-3" />
              <span>Clique no dente para registrar tratamento</span>
            </div>
          </div>
        </div>
      </div>

      {/* Histórico do dente selecionado */}
      {selectedTooth && (
        <div className="mt-6 bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <h4 className="font-medium text-gray-900 mb-4">Histórico do Dente {selectedTooth}</h4>
          
          <div className="space-y-3">
            {odontogramData
              .filter(entry => entry.tooth_number === selectedTooth)
              .sort((a, b) => new Date(b.date_recorded || b.created_at).getTime() - new Date(a.date_recorded || a.created_at).getTime())
              .map((entry) => (
                <div key={entry.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-3 mb-2">
                        <Calendar className="h-4 w-4 text-gray-400" />
                        <span className="text-sm font-medium text-gray-800">
                          {new Date(entry.date_recorded || entry.created_at).toLocaleDateString('pt-BR')}
                        </span>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getConditionColor(entry.condition)}`}>
                          {entry.condition}
                        </span>
                        {entry.surface && (
                          <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                            Superfícies: {entry.surface}
                          </span>
                        )}
                      </div>
                      
                      {entry.treatment_description && (
                        <p className="text-sm text-gray-600 mb-1">
                          <strong>Tratamento:</strong> {entry.treatment_description}
                        </p>
                      )}
                      
                      {entry.notes && (
                        <p className="text-sm text-gray-500">
                          <strong>Observações:</strong> {entry.notes}
                        </p>
                      )}
                    </div>
                    
                    <div className="flex space-x-1 ml-3">
                      <button
                        onClick={() => handleEditEntry(entry)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Editar"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteEntry(entry.id)}
                        className="text-red-600 hover:text-red-800 p-1"
                        title="Excluir"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
          </div>
          
          {odontogramData.filter(entry => entry.tooth_number === selectedTooth).length === 0 && (
            <div className="text-center py-8">
              <div className="bg-gray-100 rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3">
                <Plus className="h-6 w-6 text-gray-400" />
              </div>
              <p className="text-sm text-gray-500">Nenhum registro para este dente</p>
              <p className="text-xs text-gray-400">Clique no dente para adicionar um tratamento</p>
            </div>
          )}
        </div>
      )}

      {/* Modal de tratamento */}
      {showTreatmentModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-xl w-full max-w-lg">
            <h4 className="text-xl font-bold mb-4">
              {isEditing ? 'Editar' : 'Registrar'} Tratamento para Dente {selectedTooth}
            </h4>
            <form onSubmit={handleSaveTreatment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condição *
                </label>
                <select
                  value={treatmentForm.condition}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, condition: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  aria-label="Selecione a condição do dente"
                  title="Selecione a condição do dente"
                >
                  {conditionsOptions.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Superfícies Afetadas
                </label>
                <div className="border border-gray-300 rounded-lg p-3">
                  {selectedTooth && (
                    <SurfaceSelector
                      toothNumber={selectedTooth}
                      selectedSurfaces={selectedSurfaces}
                      onSurfaceChange={setSelectedSurfaces}
                    />
                  )}
                  {selectedSurfaces.length > 0 && (
                    <p className="text-xs text-gray-500 mt-2">
                      Selecionadas: {selectedSurfaces.join(', ')}
                    </p>
                  )}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Serviço Relacionado
                </label>
                <select
                  value={treatmentForm.service_id}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, service_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  aria-label="Selecione um serviço relacionado"
                  title="Selecione um serviço relacionado"
                >
                  <option value="">Nenhum serviço específico</option>
                  {services.map(service => (
                    <option key={service.id} value={service.id}>
                      {service.name}
                    </option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição do Tratamento
                </label>
                <textarea
                  value={treatmentForm.treatment_description}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, treatment_description: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Descreva o procedimento realizado..."
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações
                </label>
                <textarea
                  value={treatmentForm.notes}
                  onChange={(e) => setTreatmentForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Observações adicionais..."
                />
              </div>
              
              <div className="flex justify-end space-x-3 pt-4">
                <button 
                  type="button" 
                  onClick={() => {
                    setShowTreatmentModal(false);
                    setSelectedEntry(null);
                    setIsEditing(false);
                    setSelectedSurfaces([]);
                  }} 
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button 
                  type="submit" 
                  disabled={loading} 
                  className="px-4 py-2 bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-400 rounded-lg transition-colors flex items-center space-x-2"
                >
                  {loading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Plus className="h-4 w-4" />
                  )}
                  <span>{loading ? 'Salvando...' : isEditing ? 'Atualizar' : 'Salvar'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}