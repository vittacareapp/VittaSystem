import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Eye, Edit, FileText, CheckCircle, Clock, XCircle, 
  PenTool, Shield, AlertTriangle, Calendar, Users, DollarSign,
  Filter, Download, ArrowRight, RefreshCw, Settings, Award
} from 'lucide-react';
import type { 
  EnterpriseContract, 
  EnterpriseContractItem, 
  ContractTemplate,
  DigitalSignature,
  EnterpriseQuote,
  TussService,
  PaymentMethod
} from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface EnterpriseContractManagerProps {
  quotes: EnterpriseQuote[];
  tussServices: TussService[];
  paymentMethods: PaymentMethod[];
}

export default function EnterpriseContractManager({ 
  quotes, 
  tussServices, 
  paymentMethods 
}: EnterpriseContractManagerProps) {
  const [contracts, setContracts] = useState<EnterpriseContract[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [signatures, setSignatures] = useState<DigitalSignature[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [contractTypeFilter, setContractTypeFilter] = useState('ALL');
  const [signatureStatusFilter, setSignatureStatusFilter] = useState('ALL');
  const [selectedContract, setSelectedContract] = useState<EnterpriseContract | null>(null);
  const [showContractModal, setShowContractModal] = useState(false);
  const [showTemplateManager, setShowTemplateManager] = useState(false);

  // Mock contracts data
  const mockContracts: EnterpriseContract[] = [
    {
      id: 'contract-1',
      tenant_id: CURRENT_TENANT_ID,
      contract_number: 'CONT-2024-001',
      contract_type: 'ORTODONTICO',
      quote_id: 'quote-1',
      customer_id: 'customer-1',
      patient_name: 'Ana Silva Santos',
      patient_document: '123.456.789-00',
      patient_birth_date: '1985-03-15',
      legal_representative: {
        name: 'João Silva Santos',
        document: '987.654.321-00',
        relationship: 'Esposo'
      },
      professional_id: 'prof-1',
      specialty: 'ODONTOLOGIA',
      result_center_id: 'rc-ortodontia',
      total_value: 5200.00,
      discount_value: 200.00,
      net_value: 5000.00,
      start_date: '2024-02-01',
      end_date: '2025-02-01',
      payment_method_id: 'pm-3',
      payment_terms: 'Parcelado em 10x de R$ 500,00',
      installments_count: 10,
      sessions_total: 24,
      sessions_used: 8,
      status: 'ATIVO',
      contract_template_id: 'template-ortodontico',
      contract_content: '<html>Contrato de tratamento ortodôntico...</html>',
      digital_signature_status: 'COMPLETO',
      signed_at: '2024-01-20T14:30:00Z',
      compliance_checklist: {
        lgpd_consent: true,
        cdc_clauses: true,
        right_of_withdrawal: true,
        warranty_terms: true,
        risk_disclosure: true
      },
      automatic_billing: true,
      warranty_period_months: 12,
      observations: 'Tratamento ortodôntico completo com aparelho fixo metálico',
      created_by: 'user-1',
      created_at: '2024-01-20T10:00:00Z',
      updated_at: '2024-01-20T14:30:00Z',
      contract_items: [
        {
          id: 'ci-1',
          tenant_id: CURRENT_TENANT_ID,
          contract_id: 'contract-1',
          tuss_service_id: 'tuss-2',
          quantity: 1,
          unit_price: 1800.00,
          total_price: 1800.00,
          sessions_total: 24,
          sessions_used: 8,
          completion_percentage: 33.3,
          warranty_months: 12,
          created_at: '2024-01-20T10:00:00Z'
        }
      ]
    },
    {
      id: 'contract-2',
      tenant_id: CURRENT_TENANT_ID,
      contract_number: 'CONT-2024-002',
      contract_type: 'IMPLANTE',
      customer_id: 'customer-2',
      patient_name: 'Carlos Oliveira',
      patient_document: '987.654.321-00',
      patient_birth_date: '1975-08-22',
      professional_id: 'prof-2',
      specialty: 'IMPLANTODONTIA',
      result_center_id: 'rc-implantodontia',
      total_value: 12500.00,
      discount_value: 500.00,
      net_value: 12000.00,
      start_date: '2024-02-15',
      end_date: '2024-08-15',
      payment_method_id: 'pm-3',
      payment_terms: 'Parcelado em 12x de R$ 1.000,00',
      installments_count: 12,
      sessions_total: 8,
      sessions_used: 3,
      status: 'ATIVO',
      contract_template_id: 'template-implante',
      contract_content: '<html>Contrato de implante dentário...</html>',
      digital_signature_status: 'ASSINADO_PACIENTE',
      compliance_checklist: {
        lgpd_consent: true,
        cdc_clauses: true,
        right_of_withdrawal: true,
        warranty_terms: true,
        risk_disclosure: true
      },
      automatic_billing: true,
      warranty_period_months: 24,
      observations: 'Implante completo com prótese sobre implante',
      created_by: 'user-2',
      created_at: '2024-02-15T09:00:00Z',
      updated_at: '2024-02-15T16:00:00Z',
      contract_items: [
        {
          id: 'ci-2',
          tenant_id: CURRENT_TENANT_ID,
          contract_id: 'contract-2',
          tuss_service_id: 'tuss-3',
          quantity: 2,
          unit_price: 3500.00,
          total_price: 7000.00,
          sessions_total: 8,
          sessions_used: 3,
          completion_percentage: 37.5,
          warranty_months: 24,
          created_at: '2024-02-15T09:00:00Z'
        }
      ]
    },
    {
      id: 'contract-3',
      tenant_id: CURRENT_TENANT_ID,
      contract_number: 'CONT-2024-003',
      contract_type: 'TRATAMENTO',
      customer_id: 'customer-3',
      patient_name: 'Maria Fernanda Costa',
      patient_document: '456.789.123-00',
      patient_birth_date: '1990-12-05',
      professional_id: 'prof-3',
      specialty: 'MEDICINA',
      result_center_id: 'rc-medicina',
      total_value: 2400.00,
      discount_value: 0.00,
      net_value: 2400.00,
      start_date: '2024-03-01',
      end_date: '2024-09-01',
      payment_method_id: 'pm-3',
      payment_terms: 'Parcelado em 6x de R$ 400,00',
      installments_count: 6,
      sessions_total: 12,
      sessions_used: 0,
      status: 'RASCUNHO',
      contract_template_id: 'template-medicina',
      contract_content: '<html>Contrato de tratamento médico...</html>',
      digital_signature_status: 'PENDENTE',
      compliance_checklist: {
        lgpd_consent: false,
        cdc_clauses: true,
        right_of_withdrawal: true,
        warranty_terms: false,
        risk_disclosure: false
      },
      automatic_billing: false,
      warranty_period_months: 6,
      observations: 'Tratamento médico com acompanhamento',
      created_by: 'user-3',
      created_at: '2024-02-28T14:00:00Z',
      updated_at: '2024-02-28T14:00:00Z',
      contract_items: [
        {
          id: 'ci-3',
          tenant_id: CURRENT_TENANT_ID,
          contract_id: 'contract-3',
          tuss_service_id: 'tuss-4',
          quantity: 12,
          unit_price: 180.00,
          total_price: 2160.00,
          sessions_total: 12,
          sessions_used: 0,
          completion_percentage: 0,
          warranty_months: 6,
          created_at: '2024-02-28T14:00:00Z'
        }
      ]
    }
  ];

  // Mock contract templates
  const mockTemplates: ContractTemplate[] = [
    {
      id: 'template-ortodontico',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Contrato Ortodôntico Padrão',
      specialty: 'ODONTOLOGIA',
      contract_type: 'ORTODONTICO',
      template_content: '<html>Template ortodôntico...</html>',
      variables: [
        { name: 'patient_name', type: 'TEXT', required: true },
        { name: 'treatment_duration', type: 'NUMBER', required: true },
        { name: 'warranty_period', type: 'NUMBER', required: true, default_value: '12' }
      ],
      legal_compliance: {
        lgpd_compliant: true,
        cdc_compliant: true,
        anvisa_compliant: true,
        cfo_compliant: true
      },
      version: '2.1',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    },
    {
      id: 'template-implante',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Contrato Implantodontia',
      specialty: 'IMPLANTODONTIA',
      contract_type: 'IMPLANTE',
      template_content: '<html>Template implante...</html>',
      variables: [
        { name: 'patient_name', type: 'TEXT', required: true },
        { name: 'implant_quantity', type: 'NUMBER', required: true },
        { name: 'warranty_period', type: 'NUMBER', required: true, default_value: '24' }
      ],
      legal_compliance: {
        lgpd_compliant: true,
        cdc_compliant: true,
        anvisa_compliant: true,
        cfo_compliant: true
      },
      version: '1.8',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    }
  ];

  // Mock digital signatures
  const mockSignatures: DigitalSignature[] = [
    {
      id: 'sig-1',
      tenant_id: CURRENT_TENANT_ID,
      contract_id: 'contract-1',
      signer_type: 'PACIENTE',
      signer_name: 'Ana Silva Santos',
      signer_document: '123.456.789-00',
      signer_email: 'ana.silva@email.com',
      signature_method: 'ELETRONICA',
      signature_data: 'base64_signature_data',
      ip_address: '192.168.1.100',
      user_agent: 'Mozilla/5.0...',
      geolocation: '-23.5505,-46.6333',
      signature_timestamp: '2024-01-20T14:30:00Z',
      verification_status: 'VALIDA',
      created_at: '2024-01-20T14:30:00Z'
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setContracts(mockContracts);
      setTemplates(mockTemplates);
      setSignatures(mockSignatures);
      setLoading(false);
    }, 800);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      RASCUNHO: 'bg-gray-100 text-gray-800',
      ATIVO: 'bg-green-100 text-green-800',
      SUSPENSO: 'bg-yellow-100 text-yellow-800',
      ENCERRADO: 'bg-blue-100 text-blue-800',
      CANCELADO: 'bg-red-100 text-red-800',
      RESCINDIDO: 'bg-orange-100 text-orange-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const getSignatureStatusBadge = (status: string) => {
    const styles = {
      PENDENTE: 'bg-yellow-100 text-yellow-800',
      ASSINADO_PACIENTE: 'bg-blue-100 text-blue-800',
      ASSINADO_RESPONSAVEL: 'bg-indigo-100 text-indigo-800',
      ASSINADO_PROFISSIONAL: 'bg-purple-100 text-purple-800',
      COMPLETO: 'bg-green-100 text-green-800',
      REJEITADO: 'bg-red-100 text-red-800'
    };
    return styles[status as keyof typeof styles] || 'bg-gray-100 text-gray-800';
  };

  const getSignatureStatusIcon = (status: string) => {
    switch (status) {
      case 'PENDENTE':
        return <Clock className="h-4 w-4" />;
      case 'COMPLETO':
        return <CheckCircle className="h-4 w-4" />;
      case 'REJEITADO':
        return <XCircle className="h-4 w-4" />;
      default:
        return <PenTool className="h-4 w-4" />;
    }
  };

  const getComplianceScore = (contract: EnterpriseContract) => {
    const checklist = contract.compliance_checklist;
    const totalItems = Object.keys(checklist).length;
    const completedItems = Object.values(checklist).filter(Boolean).length;
    return (completedItems / totalItems) * 100;
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = contract.contract_number.includes(searchTerm) ||
                          contract.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          contract.patient_document.includes(searchTerm);
    const matchesStatus = statusFilter === 'ALL' || contract.status === statusFilter;
    const matchesType = contractTypeFilter === 'ALL' || contract.contract_type === contractTypeFilter;
    const matchesSignature = signatureStatusFilter === 'ALL' || contract.digital_signature_status === signatureStatusFilter;
    
    return matchesSearch && matchesStatus && matchesType && matchesSignature;
  });

  const contractMetrics = {
    total: contracts.length,
    active: contracts.filter(c => c.status === 'ATIVO').length,
    pending_signature: contracts.filter(c => c.digital_signature_status === 'PENDENTE').length,
    completed_signatures: contracts.filter(c => c.digital_signature_status === 'COMPLETO').length,
    total_value: contracts.reduce((sum, c) => sum + c.net_value, 0),
    avg_compliance: contracts.reduce((sum, c) => sum + getComplianceScore(c), 0) / contracts.length
  };

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Contratos Enterprise</h2>
            <p className="text-gray-600 mt-1">
              Gestão completa de contratos com assinatura digital e compliance automático
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button 
              onClick={() => setShowTemplateManager(true)}
              className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Settings className="h-4 w-4" />
              <span>Templates</span>
            </button>
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Plus className="h-4 w-4" />
              <span>Novo Contrato</span>
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por número, paciente ou documento..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todos os Status</option>
            <option value="RASCUNHO">Rascunho</option>
            <option value="ATIVO">Ativo</option>
            <option value="SUSPENSO">Suspenso</option>
            <option value="ENCERRADO">Encerrado</option>
            <option value="CANCELADO">Cancelado</option>
          </select>
          
          <select
            value={contractTypeFilter}
            onChange={(e) => setContractTypeFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todos os Tipos</option>
            <option value="TRATAMENTO">Tratamento</option>
            <option value="ORTODONTICO">Ortodôntico</option>
            <option value="IMPLANTE">Implante</option>
            <option value="PROTESE">Prótese</option>
            <option value="ESTETICO">Estético</option>
          </select>
          
          <select
            value={signatureStatusFilter}
            onChange={(e) => setSignatureStatusFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Assinaturas</option>
            <option value="PENDENTE">Pendente</option>
            <option value="ASSINADO_PACIENTE">Assinado Paciente</option>
            <option value="COMPLETO">Completo</option>
            <option value="REJEITADO">Rejeitado</option>
          </select>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Total</h3>
            <FileText className="h-5 w-5 text-blue-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{contractMetrics.total}</p>
          <p className="text-sm text-gray-500">Contratos</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Ativos</h3>
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <p className="text-2xl font-bold text-green-600">{contractMetrics.active}</p>
          <p className="text-sm text-gray-500">Em andamento</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Pendentes</h3>
            <Clock className="h-5 w-5 text-yellow-600" />
          </div>
          <p className="text-2xl font-bold text-yellow-600">{contractMetrics.pending_signature}</p>
          <p className="text-sm text-gray-500">Aguardando assinatura</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Assinados</h3>
            <PenTool className="h-5 w-5 text-purple-600" />
          </div>
          <p className="text-2xl font-bold text-purple-600">{contractMetrics.completed_signatures}</p>
          <p className="text-sm text-gray-500">Completos</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Valor Total</h3>
            <DollarSign className="h-5 w-5 text-orange-600" />
          </div>
          <p className="text-2xl font-bold text-gray-900">{formatCurrency(contractMetrics.total_value)}</p>
          <p className="text-sm text-gray-500">Contratado</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-sm font-medium text-gray-600">Compliance</h3>
            <Shield className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="text-2xl font-bold text-indigo-600">{contractMetrics.avg_compliance.toFixed(1)}%</p>
          <p className="text-sm text-gray-500">Média</p>
        </div>
      </div>

      {/* Contracts Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-gray-900">Contratos</h3>
            <span className="text-sm text-gray-500">
              {filteredContracts.length} de {contracts.length} contratos
            </span>
          </div>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contrato / Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo / Especialidade
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor / Progresso
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status / Assinatura
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Compliance / Garantia
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredContracts.map((contract) => {
                const complianceScore = getComplianceScore(contract);
                const completionPercentage = contract.sessions_total ? 
                  (contract.sessions_used! / contract.sessions_total) * 100 : 0;
                
                return (
                  <tr key={contract.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2">
                          <span className="font-mono text-sm font-medium text-blue-600">
                            {contract.contract_number}
                          </span>
                          {contract.quote_id && (
                            <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                              Do orçamento
                            </span>
                          )}
                        </div>
                        <p className="font-medium text-gray-900 mt-1">{contract.patient_name}</p>
                        <p className="text-sm text-gray-500">{contract.patient_document}</p>
                        {contract.legal_representative && (
                          <p className="text-xs text-gray-500">
                            Resp.: {contract.legal_representative.name}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div>
                        <span className="text-sm font-medium text-gray-900">{contract.contract_type}</span>
                        <p className="text-sm text-gray-500">{contract.specialty}</p>
                        <p className="text-xs text-gray-500">
                          {formatDate(contract.start_date)} - {formatDate(contract.end_date)}
                        </p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="text-lg font-bold text-gray-900">
                          {formatCurrency(contract.net_value)}
                        </p>
                        {contract.discount_value > 0 && (
                          <p className="text-sm text-red-600">
                            Desc: {formatCurrency(contract.discount_value)}
                          </p>
                        )}
                        {contract.sessions_total && (
                          <div className="mt-2">
                            <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                              <span>Sessões: {contract.sessions_used}/{contract.sessions_total}</span>
                              <span>{completionPercentage.toFixed(0)}%</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-1.5">
                              <div 
                                className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                                style={{ width: `${completionPercentage}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="space-y-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusBadge(contract.status)}`}>
                          {contract.status}
                        </span>
                        <div className="flex items-center space-x-1">
                          {getSignatureStatusIcon(contract.digital_signature_status)}
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSignatureStatusBadge(contract.digital_signature_status)}`}>
                            {contract.digital_signature_status}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div>
                        <div className="flex items-center space-x-2 mb-2">
                          <Shield className={`h-4 w-4 ${
                            complianceScore >= 90 ? 'text-green-600' :
                            complianceScore >= 70 ? 'text-yellow-600' : 'text-red-600'
                          }`} />
                          <span className={`text-sm font-medium ${
                            complianceScore >= 90 ? 'text-green-600' :
                            complianceScore >= 70 ? 'text-yellow-600' : 'text-red-600'
                          }`}>
                            {complianceScore.toFixed(0)}%
                          </span>
                        </div>
                        {contract.warranty_period_months && (
                          <div className="flex items-center space-x-1">
                            <Award className="h-3 w-3 text-blue-600" />
                            <span className="text-xs text-gray-600">
                              {contract.warranty_period_months} meses garantia
                            </span>
                          </div>
                        )}
                        {contract.automatic_billing && (
                          <p className="text-xs text-green-600 mt-1">Cobrança automática</p>
                        )}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => {
                            setSelectedContract(contract);
                            setShowContractModal(true);
                          }}
                          className="text-blue-600 hover:text-blue-800 transition-colors"
                          title="Visualizar"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        
                        {contract.digital_signature_status === 'PENDENTE' && (
                          <button
                            className="text-purple-600 hover:text-purple-800 transition-colors"
                            title="Assinar"
                          >
                            <PenTool className="h-4 w-4" />
                          </button>
                        )}
                        
                        <button
                          className="text-green-600 hover:text-green-800 transition-colors"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                        
                        {contract.status === 'ATIVO' && (
                          <button
                            className="text-orange-600 hover:text-orange-800 transition-colors"
                            title="Renovar"
                          >
                            <RefreshCw className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Contract Templates Summary */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Templates de Contrato</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {templates.map((template) => (
            <div key={template.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="font-semibold text-gray-900">{template.name}</h4>
                <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                  template.active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  v{template.version}
                </span>
              </div>
              
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tipo:</span>
                  <span className="font-medium text-gray-900">{template.contract_type}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Especialidade:</span>
                  <span className="font-medium text-gray-900">{template.specialty}</span>
                </div>
                
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Variáveis:</span>
                  <span className="font-medium text-gray-900">{template.variables.length}</span>
                </div>
                
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Compliance:</span>
                    <div className="flex space-x-1">
                      {template.legal_compliance.lgpd_compliant && (
                        <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs">LGPD</span>
                      )}
                      {template.legal_compliance.cdc_compliant && (
                        <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">CDC</span>
                      )}
                      {template.legal_compliance.cfo_compliant && (
                        <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded text-xs">CFO</span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Digital Signature Summary */}
      <div className="mt-12">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Assinaturas Digitais</h3>
        
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mx-auto mb-3">
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
              <p className="text-2xl font-bold text-green-600">{signatures.length}</p>
              <p className="text-sm text-gray-600">Assinaturas Válidas</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mx-auto mb-3">
                <Shield className="h-8 w-8 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-600">100%</p>
              <p className="text-sm text-gray-600">Taxa de Verificação</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mx-auto mb-3">
                <PenTool className="h-8 w-8 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-purple-600">0.8s</p>
              <p className="text-sm text-gray-600">Tempo Médio</p>
            </div>
            
            <div className="text-center">
              <div className="flex items-center justify-center w-16 h-16 bg-orange-100 rounded-full mx-auto mb-3">
                <Calendar className="h-8 w-8 text-orange-600" />
              </div>
              <p className="text-2xl font-bold text-orange-600">5 anos</p>
              <p className="text-sm text-gray-600">Validade Legal</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
