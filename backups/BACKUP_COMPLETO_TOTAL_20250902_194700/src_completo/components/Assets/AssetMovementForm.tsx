import React, { useState } from 'react';
import { X, Save, TrendingDown, MapPin, User, Calendar } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { Asset, AssetMovement } from '../../types/enterprise';

interface AssetMovementFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  asset: Asset;
  locations: any[];
}

export default function AssetMovementForm({ 
  isOpen, 
  onClose, 
  onSave, 
  asset, 
  locations 
}: AssetMovementFormProps) {
  const [loading, setLoading] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    movement_type: 'TRANSFERENCIA' as const,
    movement_date: new Date().toISOString().split('T')[0],
    from_location_id: asset.location_id || '',
    to_location_id: '',
    from_responsible_id: asset.responsible_user_id || '',
    to_responsible_id: '',
    value: 0,
    reason: '',
    document_reference: '',
    authorized_by: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const movementTypes = [
    { value: 'AQUISICAO', label: 'Aquisição' },
    { value: 'TRANSFERENCIA', label: 'Transferência' },
    { value: 'BAIXA', label: 'Baixa' },
    { value: 'VENDA', label: 'Venda' },
    { value: 'MANUTENCAO', label: 'Manutenção' },
    { value: 'INVENTARIO', label: 'Inventário' }
  ];

  React.useEffect(() => {
    if (isOpen) {
      loadUsers();
    }
  }, [isOpen]);

  const loadUsers = async () => {
    try {
      const usersData = await FinancialService.getUsers();
      setUsers(usersData);
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.reason.trim()) {
      newErrors.reason = 'Motivo é obrigatório';
    }

    if (!formData.authorized_by) {
      newErrors.authorized_by = 'Autorização é obrigatória';
    }

    if (formData.movement_type === 'TRANSFERENCIA') {
      if (!formData.to_location_id) {
        newErrors.to_location_id = 'Localização de destino é obrigatória';
      }
      if (formData.from_location_id === formData.to_location_id) {
        newErrors.to_location_id = 'Localização de destino deve ser diferente da origem';
      }
    }

    if (['VENDA', 'BAIXA'].includes(formData.movement_type) && formData.value <= 0) {
      newErrors.value = 'Valor é obrigatório para este tipo de movimentação';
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

      const movementData = {
        asset_id: asset.id,
        ...formData,
        from_location_id: formData.from_location_id || null,
        to_location_id: formData.to_location_id || null,
        from_responsible_id: formData.from_responsible_id || null,
        to_responsible_id: formData.to_responsible_id || null,
        value: formData.value || null
      };

      await FinancialService.createAssetMovement(movementData);

      // Atualizar o ativo conforme o tipo de movimentação
      const assetUpdates: any = {};
      
      if (formData.movement_type === 'TRANSFERENCIA') {
        assetUpdates.location_id = formData.to_location_id;
        assetUpdates.responsible_user_id = formData.to_responsible_id;
      } else if (formData.movement_type === 'BAIXA') {
        assetUpdates.status = 'BAIXADO';
        assetUpdates.current_value = 0;
      } else if (formData.movement_type === 'VENDA') {
        assetUpdates.status = 'VENDIDO';
        assetUpdates.current_value = formData.value;
      } else if (formData.movement_type === 'MANUTENCAO') {
        assetUpdates.status = 'MANUTENCAO';
        assetUpdates.last_maintenance_date = formData.movement_date;
        assetUpdates.maintenance_cost_ytd = asset.maintenance_cost_ytd + (formData.value || 0);
      }

      if (Object.keys(assetUpdates).length > 0) {
        await FinancialService.updateAsset(asset.id, assetUpdates);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao registrar movimentação:', error);
      setErrors({ general: 'Erro ao registrar movimentação' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Registrar Movimentação</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Dados do ativo */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Ativo Selecionado</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Código:</strong> {asset.asset_code}</p>
            <p><strong>Nome:</strong> {asset.name}</p>
            <p><strong>Localização Atual:</strong> {locations.find(l => l.id === asset.location_id)?.name || 'N/A'}</p>
            <p><strong>Valor Atual:</strong> {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            }).format(asset.current_value)}</p>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Movimentação *
              </label>
              <select
                value={formData.movement_type}
                onChange={(e) => setFormData(prev => ({ ...prev, movement_type: e.target.value as any }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                {movementTypes.map(type => (
                  <option key={type.value} value={type.value}>
                    {type.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data da Movimentação *
              </label>
              <input
                type="date"
                value={formData.movement_date}
                onChange={(e) => setFormData(prev => ({ ...prev, movement_date: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              />
            </div>

            {formData.movement_type === 'TRANSFERENCIA' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Para Localização *
                  </label>
                  <select
                    value={formData.to_location_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, to_location_id: e.target.value }))}
                    className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                      errors.to_location_id ? 'border-red-500' : 'border-gray-300'
                    }`}
                    required
                  >
                    <option value="">Selecione a localização</option>
                    {locations
                      .filter(loc => loc.id !== formData.from_location_id)
                      .map(location => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      ))}
                  </select>
                  {errors.to_location_id && <p className="text-red-500 text-xs mt-1">{errors.to_location_id}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Novo Responsável
                  </label>
                  <select
                    value={formData.to_responsible_id}
                    onChange={(e) => setFormData(prev => ({ ...prev, to_responsible_id: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Selecione o responsável</option>
                    {users.map(user => (
                      <option key={user.id} value={user.id}>
                        {user.first_name} {user.last_name}
                      </option>
                    ))}
                  </select>
                </div>
              </>
            )}

            {(['VENDA', 'BAIXA', 'MANUTENCAO'].includes(formData.movement_type)) && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Valor {formData.movement_type === 'MANUTENCAO' ? 'da Manutenção' : 'da Operação'} *
                </label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.value}
                  onChange={(e) => setFormData(prev => ({ ...prev, value: parseFloat(e.target.value) || 0 }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.value ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.value && <p className="text-red-500 text-xs mt-1">{errors.value}</p>}
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Autorizado por *
              </label>
              <select
                value={formData.authorized_by}
                onChange={(e) => setFormData(prev => ({ ...prev, authorized_by: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.authorized_by ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              >
                <option value="">Selecione quem autorizou</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.first_name} {user.last_name}
                  </option>
                ))}
              </select>
              {errors.authorized_by && <p className="text-red-500 text-xs mt-1">{errors.authorized_by}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Documento de Referência
              </label>
              <input
                type="text"
                value={formData.document_reference}
                onChange={(e) => setFormData(prev => ({ ...prev, document_reference: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                placeholder="Ex: OF-001, NF-123456"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Motivo da Movimentação *
            </label>
            <textarea
              value={formData.reason}
              onChange={(e) => setFormData(prev => ({ ...prev, reason: e.target.value }))}
              rows={3}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                errors.reason ? 'border-red-500' : 'border-gray-300'
              }`}
              placeholder="Descreva o motivo da movimentação..."
              required
            />
            {errors.reason && <p className="text-red-500 text-xs mt-1">{errors.reason}</p>}
          </div>

          {/* Erro geral */}
          {errors.general && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <p className="text-red-700 text-sm">{errors.general}</p>
            </div>
          )}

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
                  <TrendingDown className="h-4 w-4" />
                  <span>Registrar Movimentação</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}