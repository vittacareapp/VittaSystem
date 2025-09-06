import React, { useState, useEffect } from 'react';
import { FileText, Download, Edit, Eye, PenTool, CheckCircle } from 'lucide-react';
import { ContractGeneration, SaleConversion } from '../../../types/wizardAvaliacao';
import { FinancialService } from '../../../services/financialService';
import DigitalSignatureModal from '../DigitalSignatureModal';

interface ContractTemplate {
  id: string;
  name: string;
  description?: string;
  template_type: string;
  content: string;
  variables: any;
}

interface EtapaGeracaoContratoProps {
  data: ContractGeneration;
  saleData: SaleConversion;
  patientId: string;
  onComplete: (data: ContractGeneration) => void;
}

export default function EtapaGeracaoContrato({ data, saleData, patientId, onComplete }: EtapaGeracaoContratoProps) {
  const [contractData, setContractData] = useState(data);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [contractContent, setContractContent] = useState('');
  const [showPreview, setShowPreview] = useState(false);
  const [showSignatureModal, setShowSignatureModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [contractGenerated, setContractGenerated] = useState(false);

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      // TODO: Implementar getContractTemplates no FinancialService
      const mockTemplates = [
        {
          id: '1',
          name: 'Contrato Padrão Odontológico',
          description: 'Template padrão para tratamentos odontológicos',
          template_type: 'general',
          content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: {{patient_name}}
CPF: {{patient_cpf}}
Endereço: {{patient_address}}

CONTRATADO: {{clinic_name}}
CNPJ: {{clinic_cnpj}}

OBJETO DO CONTRATO:
{{treatment_description}}

VALOR TOTAL: R$ {{total_amount}}
FORMA DE PAGAMENTO: {{payment_method}}

Data: {{contract_date}}

_______________________        _______________________
    CONTRATANTE                    CONTRATADO`,
          variables: {
            patient_name: 'Nome do Paciente',
            patient_cpf: 'CPF do Paciente',
            patient_address: 'Endereço do Paciente',
            clinic_name: 'Nome da Clínica',
            clinic_cnpj: 'CNPJ da Clínica',
            treatment_description: 'Descrição do Tratamento',
            total_amount: 'Valor Total',
            payment_method: 'Forma de Pagamento',
            contract_date: 'Data do Contrato'
          }
        },
        {
          id: '2',
          name: 'Contrato Ortodôntico',
          description: 'Template específico para tratamentos ortodônticos',
          template_type: 'orthodontic',
          content: `CONTRATO DE TRATAMENTO ORTODÔNTICO

PACIENTE: {{patient_name}}
RESPONSÁVEL: {{responsible_name}}

TRATAMENTO: {{treatment_type}}
DURAÇÃO ESTIMADA: {{estimated_duration}}
VALOR TOTAL: R$ {{total_amount}}
PARCELAS: {{installments}}

CLÁUSULAS ESPECÍFICAS:
- Uso obrigatório do aparelho conforme orientações
- Comparecimento às consultas mensais
- Higienização adequada

Data: {{contract_date}}`,
          variables: {
            patient_name: 'Nome do Paciente',
            responsible_name: 'Nome do Responsável',
            treatment_type: 'Tipo de Tratamento',
            estimated_duration: 'Duração Estimada',
            total_amount: 'Valor Total',
            installments: 'Número de Parcelas',
            contract_date: 'Data do Contrato'
          }
        }
      ];
      setTemplates(mockTemplates);
    } catch (error) {
      console.error('Erro ao carregar templates:', error);
    } finally {
      setLoading(false);
    }
  };

  const generateContract = () => {
    if (!selectedTemplate) return;

    let content = selectedTemplate.content;
    
    // Substituir variáveis com dados reais
    const variables = {
      patient_name: saleData.customerData?.name || 'Nome do Paciente',
      patient_cpf: saleData.customerData?.cpf || 'CPF do Paciente',
      patient_address: saleData.customerData?.address || 'Endereço do Paciente',
      clinic_name: 'VitaCare Clínica Odontológica',
      clinic_cnpj: '12.345.678/0001-90',
      treatment_description: saleData.treatments?.map(t => t.name).join(', ') || 'Tratamento Odontológico',
      total_amount: saleData.totalAmount?.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' }) || 'R$ 0,00',
      payment_method: saleData.paymentMethod || 'À vista',
      contract_date: new Date().toLocaleDateString('pt-BR'),
      treatment_type: saleData.treatments?.[0]?.category || 'Geral',
      estimated_duration: '12 meses',
      installments: saleData.installments || '1x',
      responsible_name: saleData.customerData?.name || 'Nome do Responsável'
    };

    Object.entries(variables).forEach(([key, value]) => {
      content = content.replace(new RegExp(`{{${key}}}`, 'g'), value);
    });

    setContractContent(content);
    setContractGenerated(true);
    setContractData({
      ...contractData,
      templateId: selectedTemplate.id,
      content: content,
      status: 'generated'
    });
  };

  const handleSignContract = (signatureData: any) => {
    setContractData({
      ...contractData,
      signatureData: signatureData,
      status: 'signed',
      signedAt: new Date().toISOString()
    });
    setShowSignatureModal(false);
  };

  const handleComplete = () => {
    onComplete({
      ...contractData,
      completedAt: new Date().toISOString()
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Geração do Contrato
        </h3>
        <p className="text-gray-600">
          Selecione um template e gere o contrato baseado na venda realizada.
        </p>
      </div>

      {/* Seleção de Template */}
      {!contractGenerated && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <h4 className="font-medium text-gray-900 mb-4">Selecionar Template</h4>
          <div className="grid gap-4">
            {templates.map((template) => (
              <div
                key={template.id}
                className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                  selectedTemplate?.id === template.id
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-gray-300'
                }`}
                onClick={() => setSelectedTemplate(template)}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <h5 className="font-medium text-gray-900">{template.name}</h5>
                    {template.description && (
                      <p className="text-sm text-gray-600 mt-1">{template.description}</p>
                    )}
                    <span className="inline-block px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded mt-2">
                      {template.template_type}
                    </span>
                  </div>
                  <FileText className="h-5 w-5 text-gray-400" />
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-end mt-6">
            <button
              onClick={generateContract}
              disabled={!selectedTemplate}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition-colors flex items-center space-x-2"
            >
              <FileText className="h-4 w-4" />
              <span>Gerar Contrato</span>
            </button>
          </div>
        </div>
      )}

      {/* Contrato Gerado */}
      {contractGenerated && (
        <div className="bg-white border border-gray-200 rounded-lg p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-medium text-gray-900">Contrato Gerado</h4>
            <div className="flex space-x-2">
              <button
                onClick={() => setShowPreview(true)}
                className="px-3 py-1 text-blue-600 hover:text-blue-700 border border-blue-600 rounded-lg transition-colors flex items-center space-x-1"
              >
                <Eye className="h-4 w-4" />
                <span>Visualizar</span>
              </button>
              <button
                onClick={() => {/* TODO: Implementar download PDF */}}
                className="px-3 py-1 text-green-600 hover:text-green-700 border border-green-600 rounded-lg transition-colors flex items-center space-x-1"
              >
                <Download className="h-4 w-4" />
                <span>Download</span>
              </button>
            </div>
          </div>

          {contractData.status === 'signed' ? (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <div className="flex items-center space-x-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
                <span className="text-green-700 font-medium">Contrato Assinado</span>
              </div>
              <p className="text-green-600 text-sm mt-1">
                Assinado em {new Date(contractData.signedAt!).toLocaleString('pt-BR')}
              </p>
            </div>
          ) : (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-blue-700 font-medium">Aguardando Assinatura</p>
                  <p className="text-blue-600 text-sm">Clique em "Assinar Contrato" para finalizar</p>
                </div>
                <button
                  onClick={() => setShowSignatureModal(true)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <PenTool className="h-4 w-4" />
                  <span>Assinar Contrato</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Preview Modal */}
      {showPreview && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-90vh overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Preview do Contrato</h3>
                <button
                  onClick={() => setShowPreview(false)}
                  className="text-gray-400 hover:text-gray-600"
                  title="Fechar preview"
                  aria-label="Fechar preview do contrato"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>
            </div>
            <div className="p-6">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 leading-relaxed">
                {contractContent}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* Digital Signature Modal */}
      {showSignatureModal && (
        <DigitalSignatureModal
          isOpen={showSignatureModal}
          onClose={() => setShowSignatureModal(false)}
          onSave={handleSignContract}
          documentTitle="Contrato de Prestação de Serviços"
          patientId={patientId}
        />
      )}

      {/* Ações */}
      <div className="flex justify-end">
        <button
          onClick={handleComplete}
          disabled={contractData.status !== 'signed'}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 text-white rounded-lg transition-colors"
        >
          Continuar
        </button>
      </div>
    </div>
  );
}
