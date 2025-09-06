import React, { useState, useEffect } from 'react';
import { X, Smile, Calendar, DollarSign, Save } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface OrthodonticContractFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  patient?: any;
}

export default function OrthodonticContractForm({ isOpen, onClose, onSave, patient }: OrthodonticContractFormProps) {
  const [loading, setLoading] = useState(false);
  const [patients, setPatients] = useState<any[]>([]);
  const [professionals, setProfessionals] = useState<any[]>([]);
  const [contractTemplates, setContractTemplates] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    patient_id: '',
    dentist_id: '',
    template_id: '',
    treatment_type: 'fixed',
    appliance_type: '',
    total_sessions: 24,
    session_duration: 60,
    monthly_fee: 300.00,
    total_treatment_value: 7200.00,
    start_date: new Date().toISOString().split('T')[0],
    payment_day: 5,
    treatment_notes: '',
    contract_title: '',
    generate_contract_document: true
  });

  const treatmentTypes = [
    { value: 'fixed', label: 'Aparelho Fixo' },
    { value: 'removable', label: 'Aparelho Removível' },
    { value: 'invisible', label: 'Alinhadores Invisíveis' },
    { value: 'functional', label: 'Aparelho Funcional' },
    { value: 'mixed', label: 'Tratamento Misto' }
  ];

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (patient) {
        setFormData(prev => ({ 
          ...prev, 
          patient_id: patient.id,
          contract_title: `Contrato de Tratamento Ortodôntico - ${patient.first_name} ${patient.last_name}`
        }));
      }
    }
  }, [isOpen, patient]);

  const loadFormData = async () => {
    try {
      const [patientsData, professionalsData, templatesData] = await Promise.all([
        FinancialService.getPatients(),
        FinancialService.getProfessionals(),
        FinancialService.getContractTemplates()
      ]);
      
      setPatients(patientsData);
      setProfessionals(professionalsData.filter(p => p.professional_type === 'dentist'));
      setContractTemplates(templatesData.filter(t => t.template_type === 'orthodontic' || t.template_type === 'general'));
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const calculateTotalValue = () => {
    return formData.monthly_fee * Math.ceil(formData.total_sessions / 1); // 1 sessão por mês
  };

  const calculateExpectedEndDate = () => {
    const startDate = new Date(formData.start_date);
    const monthsTotal = Math.ceil(formData.total_sessions / 1);
    startDate.setMonth(startDate.getMonth() + monthsTotal);
    return startDate.toISOString().split('T')[0];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);

      // Calcular valores
      const totalValue = calculateTotalValue();
      const expectedEndDate = calculateExpectedEndDate();

      // Criar contrato principal
      const contractData = {
        customer_id: formData.patient_id,
        template_id: formData.template_id || null,
        contract_number: `ORTO-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        title: formData.contract_title,
        total_value: totalValue,
        start_date: formData.start_date,
        end_date: expectedEndDate,
        status: 'ATIVO',
        contract_type: 'orthodontic'
      };

      const contract = await FinancialService.createContract(contractData);

      if (contract) {
        // Criar contrato ortodôntico específico
        const orthodonticData = {
          contract_id: contract.id,
          patient_id: formData.patient_id,
          dentist_id: formData.dentist_id,
          treatment_type: formData.treatment_type,
          appliance_type: formData.appliance_type,
          total_sessions: formData.total_sessions,
          session_duration: formData.session_duration,
          monthly_fee: formData.monthly_fee,
          total_treatment_value: totalValue,
          start_date: formData.start_date,
          expected_end_date: expectedEndDate,
          payment_day: formData.payment_day,
          treatment_notes: formData.treatment_notes
        };

        const orthodonticContract = await FinancialService.createOrthodonticContract(orthodonticData);

        if (orthodonticContract) {
          // Gerar parcelas automáticas
          await FinancialService.generateOrthodonticInstallments(
            orthodonticContract.id,
            formData.start_date,
            formData.monthly_fee,
            formData.total_sessions,
            formData.payment_day
          );
        }
      }

      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao criar contrato ortodôntico:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Novo Contrato Ortodôntico</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados do paciente e profissional */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados Básicos</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Paciente *
                </label>
                <select
                  value={formData.patient_id}
                  onChange={(e) => {
                    const selectedPatient = patients.find(p => p.id === e.target.value);
                    setFormData(prev => ({ 
                      ...prev, 
                      patient_id: e.target.value,
                      contract_title: selectedPatient ? 
                        `Contrato de Tratamento Ortodôntico - ${selectedPatient.first_name} ${selectedPatient.last_name}` :
                        ''
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                  disabled={!!patient}
                >
                  <option value="">Selecione o paciente</option>
                  {patients.map(p => (
                    <option key={p.id} value={p.id}>
                      {p.first_name} {p.last_name} - {p.cpf}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Ortodontista *
                </label>
                <select
                  value={formData.dentist_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, dentist_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  <option value="">Selecione o ortodontista</option>
                  {professionals.map(prof => (
                    <option key={prof.id} value={prof.id}>
                      {prof.first_name} {prof.last_name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modelo de Contrato
                </label>
                <select
                  value={formData.template_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, template_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Modelo padrão</option>
                  {contractTemplates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título do Contrato
                </label>
                <input
                  type="text"
                  value={formData.contract_title}
                  onChange={(e) => setFormData(prev => ({ ...prev, contract_title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Dados do tratamento */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados do Tratamento</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Tratamento *
                </label>
                <select
                  value={formData.treatment_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, treatment_type: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {treatmentTypes.map(type => (
                    <option key={type.value} value={type.value}>{type.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Aparelho
                </label>
                <input
                  type="text"
                  value={formData.appliance_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, appliance_type: e.target.value }))}
                  placeholder="Ex: Metálico, Estético, Autoligado"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Total de Sessões *
                </label>
                <input
                  type="number"
                  min="1"
                  value={formData.total_sessions}
                  onChange={(e) => {
                    const sessions = parseInt(e.target.value) || 24;
                    setFormData(prev => ({ 
                      ...prev, 
                      total_sessions: sessions,
                      total_treatment_value: prev.monthly_fee * Math.ceil(sessions / 1)
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Duração da Sessão (min)
                </label>
                <input
                  type="number"
                  min="30"
                  max="120"
                  value={formData.session_duration}
                  onChange={(e) => setFormData(prev => ({ ...prev, session_duration: parseInt(e.target.value) || 60 }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Dados financeiros */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados Financeiros</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Mensalidade *
                </label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={formData.monthly_fee}
                  onChange={(e) => {
                    const fee = parseFloat(e.target.value) || 0;
                    setFormData(prev => ({ 
                      ...prev, 
                      monthly_fee: fee,
                      total_treatment_value: fee * Math.ceil(prev.total_sessions / 1)
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Dia do Vencimento
                </label>
                <select
                  value={formData.payment_day}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_day: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {Array.from({ length: 28 }, (_, i) => i + 1).map(day => (
                    <option key={day} value={day}>Dia {day}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor Total (Calculado)
                </label>
                <input
                  type="text"
                  value={new Intl.NumberFormat('pt-BR', {
                    style: 'currency',
                    currency: 'BRL'
                  }).format(calculateTotalValue())}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Data de Início *
                </label>
                <input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Previsão de Término
                </label>
                <input
                  type="date"
                  value={calculateExpectedEndDate()}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Parcelas Mensais
                </label>
                <input
                  type="text"
                  value={`${Math.ceil(formData.total_sessions / 1)} parcelas`}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                />
              </div>
            </div>
          </div>

          {/* Observações */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações do Tratamento
            </label>
            <textarea
              value={formData.treatment_notes}
              onChange={(e) => setFormData(prev => ({ ...prev, treatment_notes: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Diagnóstico, plano de tratamento, observações especiais..."
            />
          </div>

          {/* Opções de contrato */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-3">Opções do Contrato</h4>
            <div className="space-y-2">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.generate_contract_document}
                  onChange={(e) => setFormData(prev => ({ ...prev, generate_contract_document: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-blue-800">
                  Gerar minuta do contrato para assinatura
                </span>
              </label>
              
              <div className="text-xs text-blue-600 ml-6">
                • Parcelas serão geradas automaticamente todo dia {formData.payment_day} de cada mês
                • Total de {Math.ceil(formData.total_sessions / 1)} parcelas de {new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(formData.monthly_fee)}
                • Contas a receber criadas automaticamente
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <>
                  <Smile className="h-4 w-4" />
                  <span>Criar Contrato</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}