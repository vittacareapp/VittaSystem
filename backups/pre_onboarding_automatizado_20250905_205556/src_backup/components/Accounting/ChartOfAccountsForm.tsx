import React, { useState, useEffect } from 'react';
import { X, BookOpen, Save } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { ChartOfAccounts } from '../../types/accounting';

interface ChartOfAccountsFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingAccount?: ChartOfAccounts | null;
  parentAccount?: ChartOfAccounts | null;
}

export default function ChartOfAccountsForm({ 
  isOpen, 
  onClose, 
  onSave, 
  editingAccount, 
  parentAccount 
}: ChartOfAccountsFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    type: 'ANALITICA' as 'SINTETICA' | 'ANALITICA',
    nature: 'DEBITO' as 'DEBITO' | 'CREDITO',
    class: 'ATIVO' as 'ATIVO' | 'PASSIVO' | 'PATRIMONIO' | 'RECEITA' | 'DESPESA',
    group: '',
    subgroup: '',
    parent_id: '',
    level: 1,
    accepts_entry: true,
    cosif_code: '',
    rfb_code: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (isOpen) {
      if (editingAccount) {
        setFormData({
          code: editingAccount.code,
          name: editingAccount.name,
          type: editingAccount.type,
          nature: editingAccount.nature,
          class: editingAccount.class,
          group: editingAccount.group,
          subgroup: editingAccount.subgroup,
          parent_id: editingAccount.parent_id || '',
          level: editingAccount.level,
          accepts_entry: editingAccount.accepts_entry,
          cosif_code: editingAccount.cosif_code || '',
          rfb_code: editingAccount.rfb_code || ''
        });
      } else if (parentAccount) {
        // Criar conta filha
        setFormData({
          code: '',
          name: '',
          type: 'ANALITICA',
          nature: parentAccount.nature,
          class: parentAccount.class,
          group: parentAccount.group,
          subgroup: parentAccount.subgroup,
          parent_id: parentAccount.id,
          level: parentAccount.level + 1,
          accepts_entry: true,
          cosif_code: '',
          rfb_code: ''
        });
      } else {
        // Nova conta raiz
        resetForm();
      }
    }
  }, [isOpen, editingAccount, parentAccount]);

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      type: 'ANALITICA',
      nature: 'DEBITO',
      class: 'ATIVO',
      group: '',
      subgroup: '',
      parent_id: '',
      level: 1,
      accepts_entry: true,
      cosif_code: '',
      rfb_code: ''
    });
    setErrors({});
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = 'Código é obrigatório';
    }

    if (!formData.name.trim()) {
      newErrors.name = 'Nome é obrigatório';
    }

    if (!formData.group.trim()) {
      newErrors.group = 'Grupo é obrigatório';
    }

    // Validar se conta sintética não aceita lançamentos
    if (formData.type === 'SINTETICA' && formData.accepts_entry) {
      newErrors.accepts_entry = 'Contas sintéticas não podem aceitar lançamentos';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    try {
      setLoading(true);

      const accountData = {
        ...formData,
        cosif_code: formData.cosif_code || null,
        rfb_code: formData.rfb_code || null
      };

      if (editingAccount) {
        await FinancialService.updateChartOfAccount(editingAccount.id, accountData);
      } else {
        await FinancialService.createChartOfAccount(accountData);
      }

      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao salvar conta:', error);
      setErrors({ general: 'Erro ao salvar conta' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingAccount ? 'Editar Conta' : parentAccount ? 'Nova Conta Filha' : 'Nova Conta'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {parentAccount && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <p className="text-blue-800 text-sm">
              <strong>Conta Pai:</strong> {parentAccount.code} - {parentAccount.name}
            </p>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código *
              </label>
              <input
                type="text"
                value={formData.code}
                onChange={(e) => setFormData(prev => ({ ...prev, code: e.target.value }))}
                placeholder="Ex: 1.1.1.001"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.code ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.code && <p className="text-red-500 text-xs mt-1">{errors.code}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nome *
              </label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Ex: Caixa Geral"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.name ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo *
              </label>
              <select
                value={formData.type}
                onChange={(e) => setFormData(prev => ({ 
                  ...prev, 
                  type: e.target.value as any,
                  accepts_entry: e.target.value === 'ANALITICA'
                }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="SINTETICA">Sintética</option>
                <option value="ANALITICA">Analítica</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Natureza *
              </label>
              <select
                value={formData.nature}
                onChange={(e) => setFormData(prev => ({ ...prev, nature: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!!parentAccount}
              >
                <option value="DEBITO">Débito</option>
                <option value="CREDITO">Crédito</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Classe *
              </label>
              <select
                value={formData.class}
                onChange={(e) => setFormData(prev => ({ ...prev, class: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
                disabled={!!parentAccount}
              >
                <option value="ATIVO">Ativo</option>
                <option value="PASSIVO">Passivo</option>
                <option value="PATRIMONIO">Patrimônio Líquido</option>
                <option value="RECEITA">Receita</option>
                <option value="DESPESA">Despesa</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Grupo *
              </label>
              <input
                type="text"
                value={formData.group}
                onChange={(e) => setFormData(prev => ({ ...prev, group: e.target.value }))}
                placeholder="Ex: CIRCULANTE, OPERACIONAL"
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.group ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.group && <p className="text-red-500 text-xs mt-1">{errors.group}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Subgrupo
              </label>
              <input
                type="text"
                value={formData.subgroup}
                onChange={(e) => setFormData(prev => ({ ...prev, subgroup: e.target.value }))}
                placeholder="Ex: DISPONIVEL, CONSULTAS"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Nível
              </label>
              <input
                type="number"
                min="1"
                max="10"
                value={formData.level}
                onChange={(e) => setFormData(prev => ({ ...prev, level: parseInt(e.target.value) || 1 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                disabled
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código COSIF
              </label>
              <input
                type="text"
                value={formData.cosif_code}
                onChange={(e) => setFormData(prev => ({ ...prev, cosif_code: e.target.value }))}
                placeholder="Código COSIF (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Código RFB
              </label>
              <input
                type="text"
                value={formData.rfb_code}
                onChange={(e) => setFormData(prev => ({ ...prev, rfb_code: e.target.value }))}
                placeholder="Código RFB (opcional)"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Configurações */}
          <div className="border-t pt-4">
            <h4 className="font-medium text-gray-900 mb-3">Configurações</h4>
            <div className="space-y-3">
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={formData.accepts_entry}
                  onChange={(e) => setFormData(prev => ({ ...prev, accepts_entry: e.target.checked }))}
                  disabled={formData.type === 'SINTETICA'}
                  className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                />
                <span className="text-sm text-gray-700">
                  Aceita lançamentos contábeis
                  {formData.type === 'SINTETICA' && (
                    <span className="text-gray-500 ml-1">(Contas sintéticas não aceitam lançamentos)</span>
                  )}
                </span>
              </label>
            </div>
          </div>

          {/* Erro geral */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

          {/* Botões */}
          <div className="flex justify-end space-x-3 pt-4">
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
                  <span>{editingAccount ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}