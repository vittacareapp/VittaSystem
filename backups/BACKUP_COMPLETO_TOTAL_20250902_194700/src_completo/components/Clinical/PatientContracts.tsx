import React, { useState, useEffect } from 'react';
import { Plus, FileText, Edit, Eye, Send, Download, CheckCircle, Clock, X } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import DigitalSignatureModal from './DigitalSignatureModal';

interface PatientContractsProps {
  patientId: string;
}

interface Contract {
  id: string;
  contract_number: string;
  title: string;
  content: string;
  total_value: number;
  start_date: string;
  end_date: string;
  status: string;
  signature_status: string;
  template_id?: string;
  created_at: string;
}

export default function PatientContracts({ patientId }: PatientContractsProps) {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showNewContract, setShowNewContract] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [selectedContract, setSelectedContract] = useState<Contract | null>(null);
  const [contractForm, setContractForm] = useState({
    template_id: '',
    title: '',
    total_value: 0,
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    custom_content: '',
    payment_terms: '',
    installments_count: 1
  });

  useEffect(() => {
    loadData();
  }, [patientId]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [contractsData, templatesData] = await Promise.all([
        FinancialService.getPatientContracts(patientId),
        FinancialService.getContractTemplates()
      ]);
      
      setContracts(contractsData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateContract = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const contractData = {
        ...contractForm,
        customer_id: patientId,
        contract_number: `CONT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        status: 'RASCUNHO',
        signature_status: 'PENDENTE'
      };

      await FinancialService.createContract(contractData);
      await loadData();
      setShowNewContract(false);
      resetForm();
    } catch (error) {
      console.error('Erro ao criar contrato:', error);
    }
  };

  const handleSendForSignature = async (contract: Contract) => {
    setSelectedContract(contract);
    setShowSignatureModal(true);
  };

  const handleSignatureComplete = async (signatureData: any) => {
    try {
      await FinancialService.updateContractSignature(selectedContract!.id, signatureData);
      await loadData();
      setShowSignatureModal(false);
      setSelectedContract(null);
    } catch (error) {
      console.error('Erro ao processar assinatura:', error);
    }
  };

  const resetForm = () => {
    setContractForm({
      template_id: '',
      title: '',
      total_value: 0,
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      custom_content: '',
      payment_terms: '',
      installments_count: 1
    });
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ASSINADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'ATIVO':
        return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'ENCERRADO':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getSignatureStatusColor = (status: string) => {
    switch (status) {
      case 'PENDENTE':
        return 'bg-yellow-100 text-yellow-800';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800';
      case 'ASSINADO':
        return 'bg-green-100 text-green-800';
      case 'REJEITADO':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Contratos do Paciente</h3>
        <button 
          onClick={() => setShowNewContract(true)}
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
        >
          <Plus className="h-5 w-5" />
          <span>Novo Contrato</span>
        </button>
      </div>

      {/* Lista de contratos */}
      <div className="space-y-4">
        {contracts.map((contract) => (
          <div key={contract.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-2">
                  <span className="font-mono text-sm font-medium text-blue-600">
                    {contract.contract_number}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(contract.status)}`}>
                    {contract.status}
                  </span>
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSignatureStatusColor(contract.signature_status)}`}>
                    {contract.signature_status}
                  </span>
                </div>
                
                <h4 className="font-semibold text-gray-900 mb-1">{contract.title}</h4>
                
                <div className="flex items-center space-x-6 text-sm text-gray-600 mb-2">
                  <span>Valor: <strong>{formatCurrency(contract.total_value)}</strong></span>
                  <span>Período: {formatDate(contract.start_date)} - {formatDate(contract.end_date)}</span>
                  <span>Criado: {formatDate(contract.created_at)}</span>
                </div>
              </div>
              
              <div className="flex space-x-2 ml-4">
                <button 
                  onClick={() => {/* Ver contrato */}}
                  className="text-blue-600 hover:text-blue-800 p-2"
                  title="Visualizar"
                >
                  <Eye className="h-4 w-4" />
                </button>
                
                {contract.status === 'RASCUNHO' && (
                  <button 
                    onClick={() => {/* Editar */}}
                    className="text-green-600 hover:text-green-800 p-2"
                    title="Editar"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                )}
                
                {(contract.status === 'RASCUNHO' || contract.status === 'ENVIADO') && (
                  <button 
                    onClick={() => handleSendForSignature(contract)}
                    className="text-purple-600 hover:text-purple-800 p-2"
                    title="Enviar para Assinatura"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                )}
                
                <button 
                  onClick={() => {/* Download PDF */}}
                  className="text-orange-600 hover:text-orange-800 p-2"
                  title="Download PDF"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {contracts.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum contrato encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            Clique em "Novo Contrato" para criar o primeiro contrato para este paciente
          </p>
        </div>
      )}

      {/* Modal de novo contrato */}
      {showNewContract && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Novo Contrato</h3>
              <button
                onClick={() => setShowNewContract(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <form onSubmit={handleCreateContract} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Modelo de Contrato
                </label>
                <select
                  value={contractForm.template_id}
                  onChange={(e) => setContractForm(prev => ({ ...prev, template_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Selecione um modelo</option>
                  {templates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Título do Contrato *
                </label>
                <input
                  type="text"
                  value={contractForm.title}
                  onChange={(e) => setContractForm(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valor Total *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={contractForm.total_value}
                    onChange={(e) => setContractForm(prev => ({ ...prev, total_value: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Início *
                  </label>
                  <input
                    type="date"
                    value={contractForm.start_date}
                    onChange={(e) => setContractForm(prev => ({ ...prev, start_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowNewContract(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  Criar Contrato
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de assinatura digital */}
      {showSignatureModal && selectedContract && (
        <DigitalSignatureModal
          isOpen={showSignatureModal}
          onClose={() => {
            setShowSignatureModal(false);
            setSelectedContract(null);
          }}
          onComplete={handleSignatureComplete}
          contract={selectedContract}
        />
      )}
    </div>
  );
}