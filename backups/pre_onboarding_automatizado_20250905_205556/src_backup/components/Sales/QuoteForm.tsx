import React, { useState, useEffect } from 'react';
import { X, Save, Plus, Trash2, Calculator } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface QuoteFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  editingQuote?: any;
}

export default function QuoteForm({ isOpen, onClose, onSave, editingQuote }: QuoteFormProps) {
  const [loading, setLoading] = useState(false);
  const [services, setServices] = useState<any[]>([]);
  const [customers, setCustomers] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  
  const [formData, setFormData] = useState({
    template_id: '',
    customer_id: '',
    patient_name: '',
    patient_document: '',
    patient_phone: '',
    patient_email: '',
    payment_terms: 'À vista',
    installments_count: 1,
    validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    observations: '',
    items: [
      {
        service_id: '',
        service_name: '',
        quantity: 1,
        unit_price: 0,
        discount_percent: 0
      }
    ]
  });

  useEffect(() => {
    if (isOpen) {
      loadFormData();
      if (editingQuote) {
        populateForm(editingQuote);
      } else {
        resetForm();
      }
    }
  }, [isOpen, editingQuote]);

  const loadFormData = async () => {
    try {
      const [servicesData, customersData, templatesData] = await Promise.all([
        FinancialService.getServicesCatalog(),
        FinancialService.getCustomers(),
        FinancialService.getQuoteTemplates()
      ]);
      
      setServices(servicesData);
      setCustomers(customersData);
      setTemplates(templatesData);
    } catch (error) {
      console.error('Erro ao carregar dados do formulário:', error);
    }
  };

  const populateForm = (quote: any) => {
    setFormData({
      template_id: quote.template_id || '',
      customer_id: quote.customer_id || '',
      patient_name: quote.patient_name,
      patient_document: quote.patient_document,
      patient_phone: quote.patient_phone || '',
      patient_email: quote.patient_email || '',
      payment_terms: quote.payment_terms,
      installments_count: quote.installments_count,
      validity_date: quote.validity_date,
      observations: quote.observations || '',
      items: quote.quote_items?.map((item: any) => ({
        service_id: item.service_id || '',
        service_name: item.service_name,
        quantity: item.quantity,
        unit_price: item.unit_price,
        discount_percent: item.discount_percent || 0
      })) || [
        {
          service_id: '',
          service_name: '',
          quantity: 1,
          unit_price: 0,
          discount_percent: 0
        }
      ]
    });
  };

  const resetForm = () => {
    setFormData({
      template_id: '',
      customer_id: '',
      patient_name: '',
      patient_document: '',
      patient_phone: '',
      patient_email: '',
      payment_terms: 'À vista',
      installments_count: 1,
      validity_date: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      observations: '',
      items: [
        {
          service_id: '',
          service_name: '',
          quantity: 1,
          unit_price: 0,
          discount_percent: 0
        }
      ]
    });
  };

  const addItem = () => {
    setFormData(prev => ({
      ...prev,
      items: [
        ...prev.items,
        {
          service_id: '',
          service_name: '',
          quantity: 1,
          unit_price: 0,
          discount_percent: 0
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
      updateItem(index, 'service_id', serviceId);
      updateItem(index, 'service_name', service.name);
      updateItem(index, 'unit_price', service.clinic_price || service.unit_price || 0);
    }
  };

  const calculateItemTotal = (item: any) => {
    const subtotal = item.quantity * item.unit_price;
    const discount = subtotal * (item.discount_percent / 100);
    return subtotal - discount;
  };

  const calculateTotals = () => {
    const totalAmount = formData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price), 0);
    const discountAmount = formData.items.reduce((acc, item) => acc + (item.quantity * item.unit_price * item.discount_percent / 100), 0);
    const netAmount = totalAmount - discountAmount;
    
    return { totalAmount, discountAmount, netAmount };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);
      
      const { totalAmount, discountAmount, netAmount } = calculateTotals();
      
      const quoteData = {
        ...formData,
        quote_number: editingQuote?.quote_number || `ORC-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        total_amount: totalAmount,
        discount_amount: discountAmount,
        net_amount: netAmount,
        status: editingQuote?.status || 'RASCUNHO'
      };

      if (editingQuote) {
        await FinancialService.updateQuote(editingQuote.id, quoteData);
      } else {
        await FinancialService.createQuote(quoteData);
      }

      onSave();
    } catch (error) {
      console.error('Erro ao salvar orçamento:', error);
    } finally {
      setLoading(false);
    }
  };

  const { totalAmount, discountAmount, netAmount } = calculateTotals();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">
            {editingQuote ? 'Editar Orçamento' : 'Novo Orçamento'}
          </h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados do paciente */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Dados do Paciente</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Template (Opcional)
                </label>
                <select
                  value={formData.template_id}
                  onChange={(e) => setFormData(prev => ({ ...prev, template_id: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Modelo padrão</option>
                  {templates.map(template => (
                    <option key={template.id} value={template.id}>
                      {template.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Cliente Existente (Opcional)
                </label>
                <select
                  value={formData.customer_id}
                  onChange={(e) => {
                    const customer = customers.find(c => c.id === e.target.value);
                    setFormData(prev => ({
                      ...prev,
                      customer_id: e.target.value,
                      patient_name: customer?.name || prev.patient_name,
                      patient_document: customer?.document || prev.patient_document,
                      patient_email: customer?.email || prev.patient_email,
                      patient_phone: customer?.phone || prev.patient_phone
                    }));
                  }}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Novo cliente</option>
                  {customers.map(customer => (
                    <option key={customer.id} value={customer.id}>
                      {customer.name} - {customer.document}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Nome do Paciente *
                </label>
                <input
                  type="text"
                  value={formData.patient_name}
                  onChange={(e) => setFormData(prev => ({ ...prev, patient_name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  CPF/CNPJ *
                </label>
                <input
                  type="text"
                  value={formData.patient_document}
                  onChange={(e) => setFormData(prev => ({ ...prev, patient_document: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Telefone
                </label>
                <input
                  type="text"
                  value={formData.patient_phone}
                  onChange={(e) => setFormData(prev => ({ ...prev, patient_phone: e.target.value }))}
                  placeholder="(11) 99999-9999"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <input
                  type="email"
                  value={formData.patient_email}
                  onChange={(e) => setFormData(prev => ({ ...prev, patient_email: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Condições de Pagamento
                </label>
                <input
                  type="text"
                  value={formData.payment_terms}
                  onChange={(e) => setFormData(prev => ({ ...prev, payment_terms: e.target.value }))}
                  placeholder="Ex: À vista, 3x sem juros"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Validade do Orçamento
                </label>
                <input
                  type="date"
                  value={formData.validity_date}
                  onChange={(e) => setFormData(prev => ({ ...prev, validity_date: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {/* Itens do orçamento */}
          <div>
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">Itens do Orçamento</h4>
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
              {formData.items.map((item, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
                    <div className="md:col-span-2">
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Serviço
                      </label>
                      <select
                        value={item.service_id}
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
                      {!item.service_id && (
                        <input
                          type="text"
                          value={item.service_name}
                          onChange={(e) => updateItem(index, 'service_name', e.target.value)}
                          placeholder="Digite o nome do serviço"
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent mt-2"
                        />
                      )}
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Quantidade
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0.01"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, 'quantity', parseFloat(e.target.value) || 1)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Valor Unitário
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={item.unit_price}
                        onChange={(e) => updateItem(index, 'unit_price', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Desconto (%)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        max="100"
                        value={item.discount_percent}
                        onChange={(e) => updateItem(index, 'discount_percent', parseFloat(e.target.value) || 0)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      />
                    </div>

                    <div className="flex items-end">
                      <div className="flex-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Total
                        </label>
                        <input
                          type="text"
                          value={new Intl.NumberFormat('pt-BR', {
                            style: 'currency',
                            currency: 'BRL'
                          }).format(calculateItemTotal(item))}
                          readOnly
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                        />
                      </div>
                      {formData.items.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeItem(index)}
                          className="ml-2 text-red-600 hover:text-red-800 p-2"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Totais */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-4">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(totalAmount)}</span>
                </div>
                <div className="flex justify-between text-red-600">
                  <span>(-) Desconto:</span>
                  <span>-{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(discountAmount)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg border-t border-blue-300 pt-2">
                  <span>TOTAL:</span>
                  <span>{new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(netAmount)}</span>
                </div>
              </div>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Observações
            </label>
            <textarea
              value={formData.observations}
              onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              placeholder="Observações sobre o orçamento..."
            />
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
                  <span>{editingQuote ? 'Atualizar' : 'Salvar'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}