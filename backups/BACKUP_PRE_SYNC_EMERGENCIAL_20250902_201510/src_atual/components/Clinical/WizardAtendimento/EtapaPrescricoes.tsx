import React, { useState } from 'react';
import { Pill, Plus, X, AlertTriangle, FileText } from 'lucide-react';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

interface PrescriptionsData {
  medications: Medication[];
  recommendations: string[];
}

interface EtapaPrescricoesProps {
  data: PrescriptionsData;
  appointmentId: string;
  patientId: string;
  onComplete: (data: PrescriptionsData) => void;
  onPrevious?: () => void;
}

export default function EtapaPrescricoes({
  data,
  appointmentId,
  patientId,
  onComplete,
  onPrevious
}: EtapaPrescricoesProps) {
  const [prescriptionsData, setPrescriptionsData] = useState<PrescriptionsData>(data);
  const [showMedicationForm, setShowMedicationForm] = useState(false);
  const [newRecommendation, setNewRecommendation] = useState('');

  const [medicationForm, setMedicationForm] = useState({
    name: '',
    dosage: '',
    frequency: '',
    duration: '',
    instructions: ''
  });

  const commonMedications = [
    { name: 'Ibuprofeno', dosage: '600mg', frequency: '8 em 8 horas', duration: '3 dias', instructions: 'Tomar após as refeições' },
    { name: 'Paracetamol', dosage: '750mg', frequency: '6 em 6 horas', duration: '3 dias', instructions: 'Tomar se necessário para dor' },
    { name: 'Amoxicilina', dosage: '500mg', frequency: '8 em 8 horas', duration: '7 dias', instructions: 'Tomar até o final do tratamento' },
    { name: 'Nimesulida', dosage: '100mg', frequency: '12 em 12 horas', duration: '5 dias', instructions: 'Tomar após as refeições' },
    { name: 'Dipirona', dosage: '500mg', frequency: '6 em 6 horas', duration: '3 dias', instructions: 'Tomar se necessário para dor ou febre' },
    { name: 'Azitromicina', dosage: '500mg', frequency: '24 em 24 horas', duration: '3 dias', instructions: 'Tomar 1 hora antes ou 2 horas após as refeições' }
  ];

  const commonRecommendations = [
    'Aplicar gelo na região por 15 minutos, 3x ao dia nas primeiras 24h',
    'Evitar alimentos muito quentes ou gelados por 48h',
    'Não fazer bochechos vigorosos por 24h',
    'Manter higiene oral adequada com escova macia',
    'Evitar alimentos duros ou pegajosos por 3 dias',
    'Não fumar por pelo menos 48h',
    'Retornar imediatamente se houver sangramento excessivo',
    'Fazer repouso nas primeiras 24h',
    'Usar fio dental com cuidado na região',
    'Enxaguar com água morna e sal após 24h'
  ];

  const addMedication = (medication?: any) => {
    const newMedication: Medication = {
      id: Date.now().toString(),
      name: medication?.name || medicationForm.name,
      dosage: medication?.dosage || medicationForm.dosage,
      frequency: medication?.frequency || medicationForm.frequency,
      duration: medication?.duration || medicationForm.duration,
      instructions: medication?.instructions || medicationForm.instructions
    };

    setPrescriptionsData(prev => ({
      ...prev,
      medications: [...prev.medications, newMedication]
    }));

    setMedicationForm({
      name: '',
      dosage: '',
      frequency: '',
      duration: '',
      instructions: ''
    });
    setShowMedicationForm(false);
  };

  const removeMedication = (id: string) => {
    setPrescriptionsData(prev => ({
      ...prev,
      medications: prev.medications.filter(med => med.id !== id)
    }));
  };

  const addRecommendation = (recommendation: string) => {
    if (recommendation && !prescriptionsData.recommendations.includes(recommendation)) {
      setPrescriptionsData(prev => ({
        ...prev,
        recommendations: [...prev.recommendations, recommendation]
      }));
    }
  };

  const addCustomRecommendation = () => {
    if (newRecommendation.trim()) {
      addRecommendation(newRecommendation.trim());
      setNewRecommendation('');
    }
  };

  const removeRecommendation = (index: number) => {
    setPrescriptionsData(prev => ({
      ...prev,
      recommendations: prev.recommendations.filter((_, i) => i !== index)
    }));
  };

  const handleContinue = () => {
    onComplete(prescriptionsData);
  };

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Prescrições e Orientações
        </h3>
        <p className="text-gray-600">
          Prescreva medicamentos e forneça orientações pós-procedimento para o paciente
        </p>
      </div>

      {/* Medicamentos */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="font-medium text-gray-900 flex items-center">
            <Pill className="h-5 w-5 mr-2" />
            Medicamentos Prescritos
          </h4>
          <button
            onClick={() => setShowMedicationForm(true)}
            className="px-3 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-1"
          >
            <Plus className="h-4 w-4" />
            <span>Adicionar</span>
          </button>
        </div>

        {/* Medicamentos Comuns */}
        {!showMedicationForm && (
          <div className="mb-4">
            <h5 className="text-sm font-medium text-gray-700 mb-2">Medicamentos Comuns</h5>
            <div className="grid gap-2">
              {commonMedications.map((med, index) => (
                <button
                  key={index}
                  onClick={() => addMedication(med)}
                  className="text-left p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <div className="font-medium text-gray-900">{med.name} {med.dosage}</div>
                  <div className="text-sm text-gray-600">
                    {med.frequency} por {med.duration} - {med.instructions}
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Formulário de Medicamento */}
        {showMedicationForm && (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-4">
            <h5 className="font-medium text-gray-900 mb-3">Adicionar Medicamento Personalizado</h5>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Medicamento *
                </label>
                <input
                  type="text"
                  value={medicationForm.name}
                  onChange={(e) => setMedicationForm(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Ex: Ibuprofeno"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dosagem *
                </label>
                <input
                  type="text"
                  value={medicationForm.dosage}
                  onChange={(e) => setMedicationForm(prev => ({ ...prev, dosage: e.target.value }))}
                  placeholder="Ex: 600mg"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Frequência *
                </label>
                <input
                  type="text"
                  value={medicationForm.frequency}
                  onChange={(e) => setMedicationForm(prev => ({ ...prev, frequency: e.target.value }))}
                  placeholder="Ex: 8 em 8 horas"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duração *
                </label>
                <input
                  type="text"
                  value={medicationForm.duration}
                  onChange={(e) => setMedicationForm(prev => ({ ...prev, duration: e.target.value }))}
                  placeholder="Ex: 3 dias"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Instruções Especiais
              </label>
              <input
                type="text"
                value={medicationForm.instructions}
                onChange={(e) => setMedicationForm(prev => ({ ...prev, instructions: e.target.value }))}
                placeholder="Ex: Tomar após as refeições"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            <div className="flex justify-end space-x-2 mt-4">
              <button
                onClick={() => setShowMedicationForm(false)}
                className="px-3 py-1 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => addMedication()}
                disabled={!medicationForm.name || !medicationForm.dosage || !medicationForm.frequency || !medicationForm.duration}
                className="px-4 py-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded transition-colors"
              >
                Adicionar
              </button>
            </div>
          </div>
        )}

        {/* Lista de Medicamentos Prescritos */}
        {prescriptionsData.medications.length > 0 && (
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Medicamentos Prescritos</h5>
            <div className="space-y-3">
              {prescriptionsData.medications.map((medication) => (
                <div
                  key={medication.id}
                  className="bg-blue-50 border border-blue-200 rounded-lg p-3"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h6 className="font-medium text-blue-900">
                        {medication.name} {medication.dosage}
                      </h6>
                      <p className="text-sm text-blue-700">
                        {medication.frequency} por {medication.duration}
                      </p>
                      {medication.instructions && (
                        <p className="text-sm text-blue-600 mt-1">
                          {medication.instructions}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => removeMedication(medication.id)}
                      className="text-blue-600 hover:text-blue-800 transition-colors"
                      title="Remover medicamento"
                      aria-label="Remover medicamento"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {prescriptionsData.medications.length === 0 && !showMedicationForm && (
          <div className="text-center py-6 text-gray-500">
            <Pill className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p>Nenhum medicamento prescrito</p>
          </div>
        )}
      </div>

      {/* Orientações e Recomendações */}
      <div className="bg-white border border-gray-200 rounded-lg p-6">
        <h4 className="font-medium text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          Orientações Pós-Procedimento
        </h4>

        {/* Recomendações Comuns */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Orientações Comuns</h5>
          <div className="grid gap-2">
            {commonRecommendations.map((recommendation, index) => (
              <button
                key={index}
                onClick={() => addRecommendation(recommendation)}
                disabled={prescriptionsData.recommendations.includes(recommendation)}
                className="text-left p-2 border border-gray-200 rounded hover:bg-gray-50 disabled:bg-gray-100 disabled:text-gray-500 transition-colors text-sm"
              >
                {recommendation}
              </button>
            ))}
          </div>
        </div>

        {/* Adicionar Recomendação Personalizada */}
        <div className="mb-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">Orientação Personalizada</h5>
          <div className="flex space-x-2">
            <input
              type="text"
              value={newRecommendation}
              onChange={(e) => setNewRecommendation(e.target.value)}
              placeholder="Digite uma orientação personalizada..."
              className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              onKeyPress={(e) => e.key === 'Enter' && addCustomRecommendation()}
            />
            <button
              onClick={addCustomRecommendation}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-1"
            >
              <Plus className="h-4 w-4" />
              <span>Adicionar</span>
            </button>
          </div>
        </div>

        {/* Lista de Recomendações Selecionadas */}
        {prescriptionsData.recommendations.length > 0 && (
          <div>
            <h5 className="text-sm font-medium text-gray-700 mb-2">Orientações Selecionadas</h5>
            <div className="space-y-2">
              {prescriptionsData.recommendations.map((recommendation, index) => (
                <div
                  key={index}
                  className="flex items-start justify-between bg-green-50 border border-green-200 rounded-lg p-3"
                >
                  <span className="text-green-800 text-sm flex-1">• {recommendation}</span>
                  <button
                    onClick={() => removeRecommendation(index)}
                    className="text-green-600 hover:text-green-800 transition-colors ml-2"
                    title="Remover orientação"
                    aria-label="Remover orientação"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {prescriptionsData.recommendations.length === 0 && (
          <div className="text-center py-6 text-gray-500">
            <FileText className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p>Nenhuma orientação selecionada</p>
          </div>
        )}
      </div>

      {/* Alerta sobre Prescrições */}
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
        <div className="flex items-start">
          <AlertTriangle className="h-5 w-5 text-yellow-600 mr-2 mt-0.5" />
          <div className="text-yellow-700 text-sm">
            <p className="font-medium mb-1">Importante sobre Prescrições</p>
            <ul className="list-disc list-inside space-y-1">
              <li>Verifique sempre alergias do paciente antes de prescrever</li>
              <li>Certifique-se de que as dosagens estão corretas</li>
              <li>Oriente sobre possíveis efeitos colaterais</li>
              <li>Enfatize a importância de completar o tratamento</li>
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
          onClick={handleContinue}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors ml-auto"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
