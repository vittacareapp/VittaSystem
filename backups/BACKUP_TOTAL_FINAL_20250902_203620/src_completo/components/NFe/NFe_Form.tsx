import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, Calculator, FileText } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { NFe, NFe_Item } from '../../types/enterprise';

interface NFe_FormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingNFe?: NFe | null;
}

export default function NFe_Form({ isOpen, onClose, onSave, editingNFe }: NFe_FormProps) {
  const [loading, setLoading] = useState(false);
  const [customers, setCustomers] = useState<any[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [taxConfig, setTaxConfig] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    operation_type: 'VENDA' as const,
    customer_id: '',
    operation_nature: 'Prestação de serviços médicos',
    payment_method: 'PIX',
    payment_condition: 'À vista',
    additional_info: '',
    account_receivable_id: '',
    items: [
      {
        service_code: '',
        description: '',
        cfop_code: '5933',
        unit: 'UN',
        quantity: 1,
        unit_value: 0,
        discount_value: 0,
        service_list_code: '04.01'
      }
    ] as Partial<NFe_Item>[]
  });
  
  const [errors, setErrors] = useState<Record<string, string>>({});

  const operationTypes = [
    { value: 'VENDA', label: 'Venda' },
    { value: 'DEVOLUCAO', label: 'Devolução' },
    { value: 'REMESSA', label: 'Remessa' },
    { value: 'RETORNO', label: 'Retorno' }
  ];

  const paymentMethods = [
    { value: 'DINHEIRO', label: 'Dinheiro' },
    { value: 'PIX', label: 'PIX' },
    { value: 'CARTAO_CREDITO', label: 'Cartão de Crédito' },
    { value: 'CARTAO_DEBITO', label: 'Cartão de Débito' },
    { value: 'TRANSFERENCIA', label: 'Transferência' },
    { value: 'BOLETO', label: 'Boleto' }
  ];

  const cfopCodes = [
    { value: '5933', label: '5933 - Prestação de serviço sujeito ao ISSQN' },
    { value: '6933', label: '6933 - Prestação de serviço sujeito ao ISSQN (interestadual)' },
    { value: '5101', label: '5101 - Venda de produção do estabelecimento' },
    { value: '6101', label: '6101 - Venda de produção do estabelecimento (interestadual)' }
  ];

  const serviceListCodes = [
    { value: '04.01', label: '04.01 - Análises clínicas, patologia, eletricidade médica' },
    { value: '04.02', label: '04.02 - Hospitais, clínicas, laboratórios, sanatórios' },
    { value: '04.03', label: '04.03 - Medicina e biomedicina' },
    { value: '04.06', label: '04.06 - Enfermagem, inclusive serviços auxiliares' },
    { value: '04.07', label: '04.07 - Serviços farmacêuticos' },
    { value: '04.14', label: '04.14 - Fisioterapia' },
    { value: '04.15', label: '04.15 - Terapia ocupacional, fonoaudiologia e terapia da fala' }
  ];

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (editingNFe) {
        populateForm(editingNFe);
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingNFe]);

  const loadFormData = async () => {
    try {
      const [customersData, servicesData, taxConfigData] = await Promise.all([
        FinancialService.getCustomers(),
        FinancialService.getServicesCatalog(),
        FinancialService.getTaxConfiguration()
      ]);
      
      setCustomers(customersData);
      setServices(servicesData);
      setTaxConfig(taxConfigData);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const populateForm = (nfe: NFe) => {
    setFormData({
      operation_type: nfe.operation_type,
      customer_id: nfe.customer_id,
      operation_nature: nfe.operation_nature,
      payment_method: nfe.payment_method,
      payment_condition: nfe.payment_condition,
      additional_info: nfe.additional_info || '',
      account_receivable_id: nfe.account_receivable_id || '',
      items: nfe.nfe_items?.map(item => ({
        service_code: item.service_code || '',
        description: item.description,
        cfop_code: item.cfop_code,
        unit: item.unit,
        quantity: item.quantity,
        unit_value: item.unit_value,
        discount_value: item.discount_value,
        service_list_code: item.service_list_code || ''
      })) || [
        {
          service_code: '',
          description: '',
          cfop_code: '5933',
          unit: 'UN',
          quantity: 1,
          unit_value: 0,
          discount_value: 0,
          service_list_code: '04.01'
        }
      ]
    });
  };

  const resetForm = () => {
    setFormData({
      operation_type: 'VENDA',
      customer_id: '',
      operation_nature: 'Prestação de serviços médicos',
      payment_method: 'PIX',
      payment_condition: 'À vista',
      additional_info: '',
      account_receivable_id: '',
      items: [
        {
          service_code: '',
          description: '',
          cfop_code: '5933',
          unit: 'UN',
          quantity: 1,
          unit_value: 0,
          discount_value: 0,
          service_list_code: '04.01'
        }
      ]
    });
    setErrors({});
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          service_code: '',
          description: '',
          cfop_code: '5933',
          unit: 'UN',
          quantity: 1,
          unit_value: 0,
          discount_value: 0,
          service_list_code: '04.01'
        }
      ]
    }));
  };

  const removeItem = (index: number) => {
    if (formData.items.length > 1) {
      setFormData(prev => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index)
      }));
    }
  };

  const updateItem = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      items: prev.items.map((item, i) => 
        i === index ? { ...item, [field]: value } : item
      )
    }));
  };

  const handleServiceChange = (index: number, serviceId: string) => {
    const service = services.find(s => s.id === serviceId);
    if (service) {
      updateItem(index, 'service_code', service.code || serviceId);
      updateItem(index, 'description', service.name);
      updateItem(index, 'unit_value', service.clinic_price || service.unit_price || 0);
    }
  };

  const calculateItemTotals = (item: Partial<NFe_Item>) => {
    const subtotal = (item.quantity || 0) * (item.unit_value || 0);
    const total = subtotal - (item.discount_value || 0);
    
    // Calcular impostos baseado na configuração
    const issRate = taxConfig?.iss_rate || 5.0;
    const pisRate = taxConfig?.pis_rate || 3.0;
    const cofinsRate = taxConfig?.cofins_rate || 13.8;
    
    const iss = total * (issRate / 100);
    const pis = total * (pisRate / 100);
    const cofins = total * (cofinsRate / 100);
    
    return {
      subtotal,
      total,
      iss,
      pis,
      cofins,
      totalTaxes: iss + pis + cofins
    };
  };

  const calculateNFeTotals = () => {
    let totalServices = 0;
    let totalDiscount = 0;
    let totalISS = 0;
    let totalPIS = 0;
    let totalCOFINS = 0;
    
    formData.items.forEach(item => {
      const itemTotals = calculateItemTotals(item);
      totalServices += itemTotals.subtotal;
      totalDiscount += item.discount_value || 0;
      totalISS += itemTotals.iss;
      totalPIS += itemTotals.pis;
      totalCOFINS += itemTotals.cofins;
    });
    
    const totalNFe = totalServices - totalDiscount;
    
    return {
      totalServices,
      totalDiscount,
      totalISS,
      totalPIS,
      totalCOFINS,
      totalNFe,
      totalTaxes: totalISS + totalPIS + totalCOFINS
    };
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.customer_id) {
      newErrors.customer_id = 'Cliente é obrigatório';
    }

    if (!formData.operation_nature.trim()) {
      newErrors.operation_nature = 'Natureza da operação é obrigatória';
    }

    if (formData.items.length === 0) {
      newErrors.items = 'Pelo menos um item é obrigatório';
    }

    formData.items.forEach((item, index) => {
      if (!item.description?.trim()) {
        newErrors[`item_${index}_description`] = 'Descrição é obrigatória';
      }
      if (!item.quantity || item.quantity <= 0) {
        newErrors[`item_${index}_quantity`] = 'Quantidade deve ser maior que zero';
      }
      if (!item.unit_value || item.unit_value <= 0) {
        newErrors[`item_${index}_unit_value`] = 'Valor unitário deve ser maior que zero';
      }
    });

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

      const totals = calculateNFeTotals();
      
      const nfeData = {
        ...formData,
        nfe_series: 1,
        issue_date: new Date().toISOString().split('T')[0],
        total_products: 0,
        total_services: totals.totalServices,
        total_discount: totals.totalDiscount,
        total_freight: 0,
        total_insurance: 0,
        total_other_expenses: 0,
        total_ipi: 0,
        total_icms: 0,
        total_pis: totals.totalPIS,
        total_cofins: totals.totalCOFINS,
        total_iss: totals.totalISS,
        total_nfe: totals.totalNFe,
        status: 'RASCUNHO' as const,
        email_sent: false
      };

      if (editingNFe) {
        await FinancialService.updateNFe(editingNFe.id, nfeData);
      } else {
        await FinancialService.createNFe(nfeData);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao salvar NFe:', error);
      setErrors({ general: 'Erro ao salvar NFe' });
    } finally {
      setLoading(false);
    }
  };

  const totals = calculateNFeTotals();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-6xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingNFe ? 'Editar NFe' : 'Nova Nota Fiscal Eletrônica'}
          </h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados básicos */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados da Operação</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Tipo de Operação *
                </label>
                <select
                  value={formData.operation_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, operation_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                >
                  {operationTypes.map(type => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente *
                </label>
                <select
                  value={formData.customer_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, customer_id: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.customer_id ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                >
                  <option value="">Selecione o cliente</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.document}
                    </option>
                  ))}
                </select>
                {errors.customer_id && <p className="text-red-500 text-xs mt-1">{errors.customer_id}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Natureza da Operação *
                </label>
                <input
                  type="text"
                  value={formData.operation_nature}
                  onChange={(e) => setFormData(prev => ({ ...prev, operation_nature: e.target.value }))}
                  className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    errors.operation_nature ? 'border-red-500' : 'border-gray-300'
                  }`}
                  required
                />
                {errors.operation_nature && <p className="text-red-500 text-xs mt-1">{errors.operation_nature}</p>}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Forma de Pagamento
                </label>
                <select
                  value={formData.payment_method}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_method: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {paymentMethods.map(method => (
                    <option key={method.value} value={method.value}>
                      {method.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condição de Pagamento
                </label>
                <input
                  type="text"
                  value={formData.payment_condition}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_condition: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Ex: À vista, 30 dias"
                />
              </div>
            </div>
          </div>

          {/* Itens da NFe */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Itens da Nota Fiscal</h4>
              <button
                type="button"
                onClick={addItem}
                className="bg-green-600 hover:bg-green-700 text-white px-3 py-1 rounded text-sm flex items-center space-x-1"
              >
                <Plus className="h-4 w-4" />
                <span>Adicionar Item</span>
              </button>
            </div>

            <div className="space-y-4">
              {formData.items.map((item, index) => {
                const itemTotals = calculateItemTotals(item);
                
                return (
                  <div key={index} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-gray-900">Item {index + 1}</h5>
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="text-red-600 hover:text-red-800 p-1"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                      <div className="md:col-span-2">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Serviço
                        </label>
                        <select
                          value={item.service_code || ''}
                          onChange={(e) => handleServiceChange(index, e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          <option value="">Selecione ou digite manualmente</option>
                          {services.map(service => (
                            <option key={service.id} value={service.id}>
                              {service.name} - {new Intl.NumberFormat('pt-BR', {
                                style: 'currency',
                                currency: 'BRL'
                              }).format(service.clinic_price || service.unit_price || 0)}
                            </option>
                          ))}
                        </select>
                        {!item.service_code && (
                          <input
                            type="text"
                            value={item.description || ''}
                            onChange={(e) => updateItem(index, 'description', e.target.value)}
                            placeholder="Digite a descrição do serviço"
                            className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2 ${
                              errors[`item_${index}_description`] ? 'border-red-500' : 'border-gray-300'
                            }`}
                          />
                        )}
                        {errors[`item_${index}_description`] && (
                          <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_description`]}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          CFOP
                        </label>
                        <select
                          value={item.cfop_code || '5933'}
                          onChange={(e) => updateItem(index, 'cfop_code', e.target.value)}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                        >
                          {cfopCodes.map(cfop => (
                            <option key={cfop.value} value={cfop.value}>
                              {cfop.label}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Quantidade
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0.01"
                          value={item.quantity || 1}
                          onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 1)}
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors[`item_${index}_quantity`] ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors[`item_${index}_quantity`] && (
                          <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_quantity`]}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Valor Unitário
                        </label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={item.unit_value || 0}
                          onChange={(e) => updateItem(index, 'unit_value', parseFloat(e.target.value) || 0)}
                          className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                            errors[`item_${index}_unit_value`] ? 'border-red-500' : 'border-gray-300'
                          }`}
                        />
                        {errors[`item_${index}_unit_value`] && (
                          <p className="text-red-500 text-xs mt-1">{errors[`item_${index}_unit_value`]}</p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Total
                        </label>
                        <input
                          type="text"
                          value={new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(itemTotals.total)}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        />
                      </div>
                    </div>

                    {/* Lista de serviços para ISS */}
                    <div className="mt-3">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Código da Lista de Serviços (ISS)
                      </label>
                      <select
                        value={item.service_list_code || '04.01'}
                        onChange={(e) => updateItem(index, 'service_list_code', e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        {serviceListCodes.map(code => (
                          <option key={code.value} value={code.value}>
                            {code.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Preview dos impostos */}
                    <div className="mt-3 bg-gray-50 p-3 rounded">
                      <div className="grid grid-cols-3 gap-4 text-xs">
                        <div>
                          <span className="text-gray-600">ISS ({taxConfig?.iss_rate || 5}%):</span>
                          <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(itemTotals.iss)}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">PIS ({taxConfig?.pis_rate || 3}%):</span>
                          <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(itemTotals.pis)}</p>
                        </div>
                        <div>
                          <span className="text-gray-600">COFINS ({taxConfig?.cofins_rate || 13.8}%):</span>
                          <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(itemTotals.cofins)}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Totais da NFe */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-3">Totais da Nota Fiscal</h4>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="text-blue-700">Total Serviços:</span>
                <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totals.totalServices)}</p>
              </div>
              <div>
                <span className="text-blue-700">Total Impostos:</span>
                <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totals.totalTaxes)}</p>
              </div>
              <div>
                <span className="text-blue-700">Desconto:</span>
                <p className="font-semibold">{new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totals.totalDiscount)}</p>
              </div>
              <div>
                <span className="text-blue-700">TOTAL NFe:</span>
                <p className="font-bold text-lg">{new Intl.NumberFormat('pt-BR', {
                  style: 'currency',
                  currency: 'BRL'
                }).format(totals.totalNFe)}</p>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Informações Adicionais
            </label>
            <textarea
              value={formData.additional_info}
              onChange={(e) => setFormData(prev => ({ ...prev, additional_info: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Informações complementares para a NFe..."
            />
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
                  <FileText className="h-4 w-4" />
                  <span>{editingNFe ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}