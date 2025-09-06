import React, { useState } from 'react';
import { X, Save, Users, Shield, Clock, CheckCircle } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { ApprovalWorkflow, ApprovalStep } from '../../types/enterprise';

interface BudgetApprovalWorkflowProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
}

export default function BudgetApprovalWorkflow({ isOpen, onClose, onSave }: BudgetApprovalWorkflowProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    workflow_type: 'BUDGET' as const,
    steps: [
      {
        step_order: 1,
        approver_role: 'supervisor',
        approval_limit: 10000,
        is_required: true,
        can_delegate: false,
        timeout_hours: 48
      }
    ] as ApprovalStep[]
  });

  const roles = [
    { value: 'supervisor', label: 'Supervisor' },
    { value: 'manager', label: 'Gerente' },
    { value: 'director', label: 'Diretor' },
    { value: 'cfo', label: 'CFO' },
    { value: 'ceo', label: 'CEO' }
  ];

  const addStep = () => {
    setFormData(prev => ({
      ...prev,
      steps: [
        ...prev.steps,
        {
          step_order: prev.steps.length + 1,
          approver_role: 'manager',
          approval_limit: 50000,
          is_required: true,
          can_delegate: false,
          timeout_hours: 72
        }
      ]
    }));
  };

  const removeStep = (index: number) => {
    if (formData.steps.length > 1) {
      setFormData(prev => ({
        ...prev,
        steps: prev.steps.filter((_, i) => i !== index).map((step, i) => ({
          ...step,
          step_order: i + 1
        }))
      }));
    }
  };

  const updateStep = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      steps: prev.steps.map((step, i) => 
        i === index ? { ...step, [field]: value } : step
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      await FinancialService.createApprovalWorkflow(formData);
      onSave();
    } catch (error) {
      console.error('Erro ao salvar workflow:', error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Configurar Workflow de Aprovação</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome do Workflow *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: Aprovação de Despesas Administrativas"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Workflow
              </label>
              <select
                value={formData.workflow_type}
                onChange={(e) => setFormData(prev => ({ ...prev, workflow_type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="BUDGET">Orçamento</option>
                <option value="EXPENSE">Despesas</option>
                <option value="PURCHASE">Compras</option>
                <option value="CONTRACT">Contratos</option>
                <option value="PAYMENT">Pagamentos</option>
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
              placeholder="Descreva quando este workflow deve ser aplicado..."
            />
          </div>

          {/* Etapas de aprovação */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Etapas de Aprovação</h4>
              <button
                type="button"
                onClick={addStep}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Etapa</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.steps.map((step, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h5 className="font-medium text-gray-900">Etapa {step.step_order}</h5>
                    {formData.steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(index)}
                        className="text-red-600 hover:text-red-800 p-1"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Cargo do Aprovador *
                      </label>
                      <select
                        value={step.approver_role}
                        onChange={(e) => updateStep(index, 'approver_role', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        required
                      >
                        {roles.map(role => (
                          <option key={role.value} value={role.value}>
                            {role.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Limite de Aprovação
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={step.approval_limit || ''}
                        onChange={(e) => updateStep(index, 'approval_limit', parseFloat(e.target.value) || null)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Valor máximo"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Timeout (horas)
                      </label>
                      <input
                        type="number"
                        value={step.timeout_hours || ''}
                        onChange={(e) => updateStep(index, 'timeout_hours', parseInt(e.target.value) || null)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        placeholder="Ex: 48"
                      />
                    </div>
                  </div>

                  <div className="mt-3 flex items-center space-x-4">
                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={step.is_required}
                        onChange={(e) => updateStep(index, 'is_required', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Aprovação obrigatória</span>
                    </label>

                    <label className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={step.can_delegate}
                        onChange={(e) => updateStep(index, 'can_delegate', e.target.checked)}
                        className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700">Pode delegar aprovação</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Preview do workflow */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-3">Preview do Workflow</h4>
            <div className="flex items-center space-x-4">
              {formData.steps.map((step, index) => (
                <React.Fragment key={index}>
                  <div className="flex items-center space-x-2">
                    <div className="bg-blue-600 text-white p-2 rounded-full">
                      <Users className="h-4 w-4" />
                    </div>
                    <div className="text-sm">
                      <p className="font-medium text-blue-900">
                        {roles.find(r => r.value === step.approver_role)?.label}
                      </p>
                      {step.approval_limit && (
                        <p className="text-blue-700">
                          Até {new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(step.approval_limit)}
                        </p>
                      )}
                    </div>
                  </div>
                  {index < formData.steps.length - 1 && (
                    <div className="flex-1 border-t-2 border-blue-300 border-dashed"></div>
                  )}
                </React.Fragment>
              ))}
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
                  <Save className="h-4 w-4" />
                  <span>Salvar Workflow</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}