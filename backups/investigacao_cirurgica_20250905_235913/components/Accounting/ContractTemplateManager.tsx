import React, { useState, useEffect } from 'react';
import { 
  Plus, Search, Edit, Trash2, Copy, Eye, Save, X, Settings,
  FileText, CheckCircle, AlertTriangle, Shield, Award, Code,
  Upload, Download, RefreshCw, Zap, Users, Calendar
} from 'lucide-react';
import type { ContractTemplate } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

interface ContractTemplateManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onTemplateSelect?: (template: ContractTemplate) => void;
}

export default function ContractTemplateManager({ 
  isOpen, 
  onClose, 
  onTemplateSelect 
}: ContractTemplateManagerProps) {
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [specialtyFilter, setSpecialtyFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [selectedTemplate, setSelectedTemplate] = useState<ContractTemplate | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Mock contract templates
  const mockTemplates: ContractTemplate[] = [
    {
      id: 'template-ortodontico',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Contrato Ortodôntico Padrão',
      specialty: 'ODONTOLOGIA',
      contract_type: 'ORTODONTICO',
      template_content: `
        <div class="contract-header">
          <h1>CONTRATO DE PRESTAÇÃO DE SERVIÇOS ORTODÔNTICOS</h1>
          <p>Contrato de prestação de serviços odontológicos especializados em ortodontia</p>
        </div>
        
        <div class="contract-body">
          <h2>1. DAS PARTES</h2>
          <p><strong>CONTRATADA:</strong> {{clinic_name}}, {{clinic_document}}</p>
          <p><strong>CONTRATANTE:</strong> {{patient_name}}, {{patient_document}}</p>
          
          <h2>2. DO OBJETO</h2>
          <p>O presente contrato tem por objeto a prestação de serviços ortodônticos, conforme especificado:</p>
          <ul>
            <li>Tratamento ortodôntico com aparelho fixo metálico</li>
            <li>Duração estimada: {{treatment_duration}} meses</li>
            <li>Sessões mensais de acompanhamento</li>
          </ul>
          
          <h2>3. DO VALOR E FORMA DE PAGAMENTO</h2>
          <p>O valor total do tratamento é de {{total_value}}, sendo pago da seguinte forma:</p>
          <p>{{payment_terms}}</p>
          
          <h2>4. DAS OBRIGAÇÕES DA CONTRATADA</h2>
          <ul>
            <li>Prestar os serviços com qualidade e segurança</li>
            <li>Utilizar materiais de primeira qualidade</li>
            <li>Fornecer garantia de {{warranty_period}} meses</li>
            <li>Manter sigilo profissional</li>
          </ul>
          
          <h2>5. DAS OBRIGAÇÕES DO CONTRATANTE</h2>
          <ul>
            <li>Comparecer às consultas agendadas</li>
            <li>Seguir as orientações profissionais</li>
            <li>Efetuar os pagamentos nas datas acordadas</li>
            <li>Informar alterações de saúde</li>
          </ul>
          
          <h2>6. DA GARANTIA</h2>
          <p>A CONTRATADA oferece garantia de {{warranty_period}} meses para os procedimentos realizados.</p>
          
          <h2>7. DO DIREITO DE ARREPENDIMENTO</h2>
          <p>Conforme CDC, o CONTRATANTE tem direito de arrependimento em 7 dias.</p>
          
          <h2>8. DA PROTEÇÃO DE DADOS (LGPD)</h2>
          <p>Os dados pessoais serão tratados conforme Lei 13.709/2018 (LGPD).</p>
          
          <h2>9. DAS DISPOSIÇÕES FINAIS</h2>
          <p>Este contrato é regido pelas leis brasileiras e pelo Código de Ética Odontológica.</p>
        </div>
        
        <div class="contract-footer">
          <div class="signatures">
            <div class="signature-block">
              <p>_________________________</p>
              <p>{{professional_name}}</p>
              <p>CRO: {{professional_license}}</p>
            </div>
            <div class="signature-block">
              <p>_________________________</p>
              <p>{{patient_name}}</p>
              <p>CPF: {{patient_document}}</p>
            </div>
          </div>
          <p class="contract-date">{{city}}, {{contract_date}}</p>
        </div>
      `,
      variables: [
        { name: 'clinic_name', type: 'TEXT', required: true },
        { name: 'clinic_document', type: 'TEXT', required: true },
        { name: 'patient_name', type: 'TEXT', required: true },
        { name: 'patient_document', type: 'TEXT', required: true },
        { name: 'treatment_duration', type: 'NUMBER', required: true, default_value: '24' },
        { name: 'total_value', type: 'CURRENCY', required: true },
        { name: 'payment_terms', type: 'TEXT', required: true },
        { name: 'warranty_period', type: 'NUMBER', required: true, default_value: '12' },
        { name: 'professional_name', type: 'TEXT', required: true },
        { name: 'professional_license', type: 'TEXT', required: true },
        { name: 'city', type: 'TEXT', required: true, default_value: 'São Paulo' },
        { name: 'contract_date', type: 'DATE', required: true }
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
      template_content: `
        <div class="contract-header">
          <h1>CONTRATO DE PRESTAÇÃO DE SERVIÇOS DE IMPLANTODONTIA</h1>
          <p>Contrato de prestação de serviços odontológicos especializados em implantes dentários</p>
        </div>
        
        <div class="contract-body">
          <h2>1. DAS PARTES</h2>
          <p><strong>CONTRATADA:</strong> {{clinic_name}}, {{clinic_document}}</p>
          <p><strong>CONTRATANTE:</strong> {{patient_name}}, {{patient_document}}</p>
          
          <h2>2. DO OBJETO</h2>
          <p>Prestação de serviços de implantodontia:</p>
          <ul>
            <li>Instalação de {{implant_quantity}} implante(s) dentário(s)</li>
            <li>Prótese sobre implante</li>
            <li>Acompanhamento pós-operatório</li>
          </ul>
          
          <h2>3. DOS RISCOS E CONTRAINDICAÇÕES</h2>
          <p>O paciente foi informado sobre todos os riscos inerentes ao procedimento.</p>
          
          <h2>4. DA GARANTIA ESTENDIDA</h2>
          <p>Garantia de {{warranty_period}} meses para implantes e próteses.</p>
          
          <h2>5. DO VALOR</h2>
          <p>Valor total: {{total_value}}</p>
          <p>Forma de pagamento: {{payment_terms}}</p>
        </div>
      `,
      variables: [
        { name: 'clinic_name', type: 'TEXT', required: true },
        { name: 'clinic_document', type: 'TEXT', required: true },
        { name: 'patient_name', type: 'TEXT', required: true },
        { name: 'patient_document', type: 'TEXT', required: true },
        { name: 'implant_quantity', type: 'NUMBER', required: true },
        { name: 'total_value', type: 'CURRENCY', required: true },
        { name: 'payment_terms', type: 'TEXT', required: true },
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
    },
    {
      id: 'template-medicina',
      tenant_id: CURRENT_TENANT_ID,
      name: 'Contrato Medicina Geral',
      specialty: 'MEDICINA',
      contract_type: 'TRATAMENTO',
      template_content: `
        <div class="contract-header">
          <h1>CONTRATO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS</h1>
        </div>
        
        <div class="contract-body">
          <h2>1. DAS PARTES</h2>
          <p><strong>CONTRATADA:</strong> {{clinic_name}}</p>
          <p><strong>CONTRATANTE:</strong> {{patient_name}}</p>
          
          <h2>2. DO OBJETO</h2>
          <p>Prestação de serviços médicos conforme especialidade.</p>
          
          <h2>3. DO ACOMPANHAMENTO</h2>
          <p>Acompanhamento médico por {{treatment_duration}} meses.</p>
          
          <h2>4. DA CONFIDENCIALIDADE</h2>
          <p>Todos os dados médicos são confidenciais conforme código de ética médica.</p>
        </div>
      `,
      variables: [
        { name: 'clinic_name', type: 'TEXT', required: true },
        { name: 'patient_name', type: 'TEXT', required: true },
        { name: 'treatment_duration', type: 'NUMBER', required: true, default_value: '6' }
      ],
      legal_compliance: {
        lgpd_compliant: true,
        cdc_compliant: true,
        anvisa_compliant: false,
        cfo_compliant: false
      },
      version: '1.2',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-05T00:00:00Z'
    }
  ];

  useEffect(() => {
    if (isOpen) {
      setLoading(true);
      setTimeout(() => {
        setTemplates(mockTemplates);
        setLoading(false);
      }, 500);
    }
  }, [isOpen]);

  const getComplianceScore = (template: ContractTemplate) => {
    const compliance = template.legal_compliance;
    const totalItems = Object.keys(compliance).length;
    const compliantItems = Object.values(compliance).filter(Boolean).length;
    return (compliantItems / totalItems) * 100;
  };

  const getComplianceBadge = (template: ContractTemplate) => {
    const score = getComplianceScore(template);
    if (score >= 90) return 'bg-green-100 text-green-800';
    if (score >= 70) return 'bg-yellow-100 text-yellow-800';
    return 'bg-red-100 text-red-800';
  };

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          template.specialty.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSpecialty = specialtyFilter === 'ALL' || template.specialty === specialtyFilter;
    const matchesType = typeFilter === 'ALL' || template.contract_type === typeFilter;
    
    return matchesSearch && matchesSpecialty && matchesType;
  });

  const handleTemplateAction = (template: ContractTemplate, action: string) => {
    setSelectedTemplate(template);
    
    switch (action) {
      case 'view':
        setShowEditor(true);
        setIsEditing(false);
        break;
      case 'edit':
        setShowEditor(true);
        setIsEditing(true);
        break;
      case 'clone':
        // TODO: Implementar clonagem
        alert('Funcionalidade de clonagem será implementada');
        break;
      case 'delete':
        if (window.confirm('Tem certeza que deseja excluir este template?')) {
          setTemplates(templates.filter(t => t.id !== template.id));
        }
        break;
      default:
        break;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-7xl w-full max-h-[95vh] overflow-hidden">
        {/* Header */}
        <div className="p-6 border-b border-gray-200 bg-gradient-to-r from-purple-600 to-blue-600">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <FileText className="h-6 w-6 text-white" />
              <h2 className="text-xl font-semibold text-white">Gerenciador de Templates de Contrato</h2>
            </div>
            <button 
              onClick={onClose}
              className="text-white hover:text-gray-200 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        <div className="flex h-[calc(95vh-100px)]">
          {/* Template List */}
          <div className="w-1/2 border-r border-gray-200 overflow-hidden">
            <div className="p-6 border-b border-gray-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Templates Disponíveis</h3>
                <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
                  <Plus className="h-4 w-4" />
                  <span>Novo</span>
                </button>
              </div>

              {/* Filters */}
              <div className="flex space-x-3 mb-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Buscar templates..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
                
                <select
                  value={specialtyFilter}
                  onChange={(e) => setSpecialtyFilter(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="ALL">Todas</option>
                  <option value="ODONTOLOGIA">Odontologia</option>
                  <option value="MEDICINA">Medicina</option>
                  <option value="FISIOTERAPIA">Fisioterapia</option>
                </select>
              </div>
            </div>

            {/* Template Cards */}
            <div className="p-6 overflow-y-auto max-h-[calc(95vh-300px)]">
              {loading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse bg-gray-200 rounded-lg h-32"></div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {filteredTemplates.map((template) => (
                    <div
                      key={template.id}
                      className={`p-4 border-2 rounded-lg cursor-pointer transition-all hover:shadow-lg ${
                        selectedTemplate?.id === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedTemplate(template)}
                    >
                      <div className="flex items-center justify-between mb-3">
                        <h4 className="font-semibold text-gray-900">{template.name}</h4>
                        <div className="flex space-x-1">
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceBadge(template)}`}>
                            {getComplianceScore(template).toFixed(0)}%
                          </span>
                          <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded-full text-xs font-medium">
                            v{template.version}
                          </span>
                        </div>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Tipo:</span>
                          <span className="font-medium">{template.contract_type}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Especialidade:</span>
                          <span className="font-medium">{template.specialty}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Variáveis:</span>
                          <span className="font-medium">{template.variables.length}</span>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between mt-3 pt-3 border-t border-gray-200">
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
                        
                        <div className="flex space-x-1">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTemplateAction(template, 'view');
                            }}
                            className="text-blue-600 hover:text-blue-800 transition-colors"
                            title="Visualizar"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTemplateAction(template, 'edit');
                            }}
                            className="text-green-600 hover:text-green-800 transition-colors"
                            title="Editar"
                          >
                            <Edit className="h-4 w-4" />
                          </button>
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleTemplateAction(template, 'clone');
                            }}
                            className="text-purple-600 hover:text-purple-800 transition-colors"
                            title="Clonar"
                          >
                            <Copy className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Template Preview/Editor */}
          <div className="w-1/2 overflow-hidden">
            {selectedTemplate ? (
              <>
                <div className="p-6 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">{selectedTemplate.name}</h3>
                      <p className="text-sm text-gray-600">
                        {selectedTemplate.specialty} • {selectedTemplate.contract_type} • v{selectedTemplate.version}
                      </p>
                    </div>
                    
                    <div className="flex space-x-3">
                      {onTemplateSelect && (
                        <button
                          onClick={() => {
                            onTemplateSelect(selectedTemplate);
                            onClose();
                          }}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                        >
                          <CheckCircle className="h-4 w-4" />
                          <span>Usar Template</span>
                        </button>
                      )}
                      
                      <button
                        onClick={() => handleTemplateAction(selectedTemplate, 'edit')}
                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
                      >
                        <Edit className="h-4 w-4" />
                        <span>Editar</span>
                      </button>
                    </div>
                  </div>
                </div>

                {/* Template Content */}
                <div className="p-6 overflow-y-auto max-h-[calc(95vh-400px)]">
                  {showEditor ? (
                    <div className="space-y-6">
                      {/* Editor Interface */}
                      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                        <div className="flex items-center space-x-2">
                          <Settings className="h-5 w-5 text-yellow-600" />
                          <h4 className="font-medium text-yellow-800">Editor de Template</h4>
                        </div>
                        <p className="text-yellow-700 text-sm mt-2">
                          Editor completo de templates será implementado com WYSIWYG, validação legal e preview em tempo real.
                        </p>
                      </div>
                      
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                          Conteúdo do Template
                        </label>
                        <textarea
                          value={selectedTemplate.template_content}
                          readOnly={!isEditing}
                          rows={20}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                        />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-6">
                      {/* Template Info */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Informações Gerais</h4>
                          <div className="space-y-2 text-sm">
                            <div className="flex justify-between">
                              <span className="text-gray-600">Nome:</span>
                              <span className="font-medium">{selectedTemplate.name}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Versão:</span>
                              <span className="font-medium">v{selectedTemplate.version}</span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Status:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                selectedTemplate.active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                              }`}>
                                {selectedTemplate.active ? 'Ativo' : 'Inativo'}
                              </span>
                            </div>
                            <div className="flex justify-between">
                              <span className="text-gray-600">Compliance:</span>
                              <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplianceBadge(selectedTemplate)}`}>
                                {getComplianceScore(selectedTemplate).toFixed(0)}%
                              </span>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium text-gray-900 mb-3">Compliance Legal</h4>
                          <div className="space-y-2">
                            {Object.entries(selectedTemplate.legal_compliance).map(([key, value]) => (
                              <div key={key} className="flex items-center justify-between">
                                <span className="text-sm text-gray-600 capitalize">
                                  {key.replace('_compliant', '').toUpperCase()}:
                                </span>
                                {value ? (
                                  <CheckCircle className="h-4 w-4 text-green-600" />
                                ) : (
                                  <XCircle className="h-4 w-4 text-red-600" />
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Variables */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Variáveis do Template</h4>
                        <div className="space-y-2">
                          {selectedTemplate.variables.map((variable, index) => (
                            <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                              <div className="flex items-center space-x-3">
                                <Code className="h-4 w-4 text-blue-600" />
                                <span className="font-mono text-sm font-medium">
                                  {`{{${variable.name}}}`}
                                </span>
                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                  variable.type === 'TEXT' ? 'bg-blue-100 text-blue-800' :
                                  variable.type === 'NUMBER' ? 'bg-green-100 text-green-800' :
                                  variable.type === 'DATE' ? 'bg-purple-100 text-purple-800' :
                                  'bg-orange-100 text-orange-800'
                                }`}>
                                  {variable.type}
                                </span>
                                {variable.required && (
                                  <span className="px-2 py-1 bg-red-100 text-red-800 rounded-full text-xs font-medium">
                                    Obrigatório
                                  </span>
                                )}
                              </div>
                              {variable.default_value && (
                                <span className="text-sm text-gray-600">
                                  Padrão: {variable.default_value}
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Preview */}
                      <div>
                        <h4 className="font-medium text-gray-900 mb-3">Preview do Contrato</h4>
                        <div className="bg-white border border-gray-300 rounded-lg p-6 max-h-96 overflow-y-auto">
                          <div 
                            className="prose prose-sm max-w-none"
                            dangerouslySetInnerHTML={{ __html: selectedTemplate.template_content }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center justify-center h-full">
                <div className="text-center">
                  <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Selecione um Template</h3>
                  <p className="text-gray-600">
                    Escolha um template à esquerda para visualizar ou editar
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
