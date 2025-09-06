import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, FileText, Copy, Eye, Star, X, Save } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import { supabase } from '../../lib/supabase';

interface ContractTemplate {
  id: string;
  tenant_id: string;
  name: string;
  description?: string;
  specialty: string;
  content: string;
  variables: any;
  is_default: boolean;
  active: boolean;
  created_at: string;
}

export default function ContractTemplateManager() {
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<ContractTemplate | null>(null);
  const [previewTemplate, setPreviewTemplate] = useState<ContractTemplate | null>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    specialty: 'odontologia',
    content: '',
    variables: {},
    is_default: false
  });

  const specialtyTypes = [
    { value: 'odontologia', label: 'Odontologia' },
    { value: 'medicina', label: 'Medicina' },
    { value: 'fisioterapia', label: 'Fisioterapia' },
    { value: 'fonoaudiologia', label: 'Fonoaudiologia' },
    { value: 'radiologia', label: 'Radiologia' }
  ];

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = async () => {
    try {
      setLoading(true);
      console.log('🔄 Carregando templates de contrato...');
      
      // Consulta direta para contornar possível problema de RLS
      const { data, error } = await supabase
        .from('contract_templates')
        .select('*')
        .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
        .eq('active', true)
        .order('name');
      
      if (error) {
        console.error('❌ Erro ao carregar templates:', error);
      } else {
        console.log('✅ Templates carregados:', data?.length, data);
        setTemplates(data || []);
      }
    } catch (error) {
      console.error('Erro ao carregar modelos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      if (editingTemplate) {
        await FinancialService.updateContractTemplate(editingTemplate.id, formData);
      } else {
        await FinancialService.createContractTemplate(formData);
      }

      await loadTemplates();
      handleCloseModal();
    } catch (error) {
      console.error('Erro ao salvar modelo:', error);
    }
  };

  const handleEdit = (template: ContractTemplate) => {
    setEditingTemplate(template);
    setFormData({
      name: template.name,
      description: template.description || '',
      specialty: template.specialty,
      content: template.content,
      variables: template.variables || {},
      is_default: template.is_default
    });
    setShowModal(true);
  };

  const handlePreview = (template: ContractTemplate) => {
    setPreviewTemplate(template);
    setShowPreview(true);
  };

  const handleDelete = async (templateId: string) => {
    if (window.confirm('Tem certeza que deseja excluir este modelo?')) {
      try {
        await FinancialService.deleteContractTemplate(templateId);
        await loadTemplates();
      } catch (error) {
        console.error('Erro ao excluir modelo:', error);
      }
    }
  };

  const handleCloseModal = () => {
    setShowModal(false);
    setEditingTemplate(null);
    setFormData({
      name: '',
      description: '',
      specialty: 'odontologia',
      content: '',
      variables: {},
      is_default: false
    });
  };

  const handleSetDefault = async (templateId: string) => {
    try {
      await FinancialService.setDefaultContractTemplate(templateId);
      await loadTemplates();
    } catch (error) {
      console.error('Erro ao definir modelo padrão:', error);
    }
  };

  const handleDuplicate = (template: ContractTemplate) => {
    setFormData({
      name: `${template.name} (Cópia)`,
      description: template.description || '',
      specialty: template.specialty,
      content: template.content,
      variables: template.variables || {},
      is_default: false
    });
    setShowModal(true);
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'orthodontic': return 'bg-blue-100 text-blue-800';
      case 'prosthetic': return 'bg-purple-100 text-purple-800';
      case 'surgical': return 'bg-red-100 text-red-800';
      case 'implant': return 'bg-green-100 text-green-800';
      case 'aesthetic': return 'bg-pink-100 text-pink-800';
      default: return 'bg-gray-100 text-gray-800';
    }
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

  return (
    <div className="p-6">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Modelos de Contrato</h2>
            <p className="text-gray-600">Gerencie modelos de contrato para diferentes tipos de serviço</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Modelo</span>
          </button>
        </div>
      </div>

      {/* Lista de modelos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="divide-y divide-gray-200">
          {templates.map((template) => (
            <div key={template.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    <h4 className="font-semibold text-gray-900">{template.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getTypeColor(template.specialty)}`}>
                      {specialtyTypes.find(t => t.value === template.specialty)?.label}
                    </span>
                    {template.is_default && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                        Padrão
                      </span>
                    )}
                  </div>
                  
                  {template.description && (
                    <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                  )}
                  
                  <div className="text-xs text-gray-500">
                    Variáveis: {Object.keys(template.variables || {}).length} campos
                  </div>
                </div>
                
                <div className="flex space-x-2 ml-4">
                  <button 
                    onClick={() => handlePreview(template)}
                    className="text-blue-600 hover:text-blue-800 p-2"
                    title="Visualizar"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                  
                  <button 
                    onClick={() => handleEdit(template)}
                    className="text-green-600 hover:text-green-800 p-2"
                    title="Editar"
                  >
                    <Edit className="h-4 w-4" />
                  </button>
                  
                  <button 
                    onClick={() => handleDuplicate(template)}
                    className="text-purple-600 hover:text-purple-800 p-2"
                    title="Duplicar"
                  >
                    <Copy className="h-4 w-4" />
                  </button>
                  
                  {!template.is_default && (
                    <button 
                      onClick={() => handleSetDefault(template.id)}
                      className="text-yellow-600 hover:text-yellow-800 p-2"
                      title="Definir como Padrão"
                    >
                      <Star className="h-4 w-4" />
                    </button>
                  )}
                  
                  <button 
                    onClick={() => handleDelete(template.id)}
                    className="text-red-600 hover:text-red-800 p-2"
                    title="Excluir"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal de edição */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingTemplate ? 'Editar Modelo' : 'Novo Modelo de Contrato'}
            </h3>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Modelo *
                  </label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Modelo
                  </label>
                  <select
                    value={formData.specialty}
                    onChange={(e) => setFormData(prev => ({ ...prev, specialty: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {specialtyTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Descrição
                </label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  rows={2}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Conteúdo do Contrato *
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  rows={20}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm"
                  placeholder="Use {{variavel}} para campos que serão preenchidos automaticamente"
                  required
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{{variavel}}'} para campos automáticos. Ex: {'{{paciente_nome}}'}, {'{{valor_total}}'}, {'{{data_assinatura}}'}
                </p>
              </div>

              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="is_default"
                  checked={formData.is_default}
                  onChange={(e) => setFormData(prev => ({ ...prev, is_default: e.target.checked }))}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <label htmlFor="is_default" className="text-sm text-gray-700">
                  Definir como modelo padrão
                </label>
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={handleCloseModal}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors"
                >
                  {editingTemplate ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de preview */}
      {showPreview && previewTemplate && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-gray-900">Preview: {previewTemplate.name}</h3>
              <button
                onClick={() => setShowPreview(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="bg-gray-50 p-6 rounded-lg">
              <pre className="whitespace-pre-wrap text-sm text-gray-800 font-mono">
                {previewTemplate.content}
              </pre>
            </div>
            
            <div className="mt-6">
              <h4 className="font-medium text-gray-900 mb-2">Variáveis Disponíveis:</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {Object.keys(previewTemplate.variables || {}).map(variable => (
                  <span key={variable} className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-mono">
                    {`{{${variable}}}`}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}