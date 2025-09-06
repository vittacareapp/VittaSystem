import React, { useState, useEffect } from 'react';
import { X, FileText, Send, DollarSign } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface InvoiceRequestFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  payment: any;
  account: any;
}

export default function InvoiceRequestForm({ isOpen, onClose, onSave, payment, account }: InvoiceRequestFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    invoice_type: 'service',
    description: '',
    service_items: [] as any[],
    observations: '',
    tax_calculation: 'automatic'
  });

  useEffect(() => {
    if (isOpen && account) {
      setFormData({
        invoice_type: 'service',
        description: account.description || 'Prestação de serviços médicos',
        service_items: [
          {
            description: account.description || 'Serviços médicos',
            quantity: 1,
            unit_price: payment?.net_amount || account.total_amount,
            total_price: payment?.net_amount || account.total_amount
          }
        ],
        observations: `Referente ao pagamento do documento ${account.document_number}`,
        tax_calculation: 'automatic'
      });
    }
  }, [isOpen, account, payment]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      setLoading(true);

      const invoiceData = {
        payment_id: payment.id,
        account_receivable_id: account.id,
        customer_id: account.customer_id,
        invoice_type: formData.invoice_type,
        total_amount: payment.net_amount,
        description: formData.description,
        service_items: formData.service_items,
        observations: formData.observations
      };

      await FinancialService.createInvoiceRequest(invoiceData);
      
      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao solicitar nota fiscal:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const calculateTaxes = (amount: number) => {
    // Simulação de cálculo de impostos (Simples Nacional)
    const taxRate = 0.06; // 6%
    return amount * taxRate;
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Solicitar Nota Fiscal</h3>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Dados do pagamento */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Dados do Pagamento</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-gray-600">Cliente:</span>
              <p className="font-medium">{account.customer?.name}</p>
            </div>
            <div>
              <span className="text-gray-600">Documento:</span>
              <p className="font-medium">{account.document_number}</p>
            </div>
            <div>
              <span className="text-gray-600">Valor Pago:</span>
              <p className="font-medium">{formatCurrency(payment?.net_amount || 0)}</p>
            </div>
            <div>
              <span className="text-gray-600">Data:</span>
              <p className="font-medium">{new Date(payment?.payment_date || new Date()).toLocaleDateString('pt-BR')}</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Tipo de Nota *
              </label>
              <select
                value={formData.invoice_type}
                onChange={(e) => setFormData(prev => ({ ...prev, invoice_type: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                required
              >
                <option value="service">Prestação de Serviços</option>
                <option value="product">Venda de Produtos</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Cálculo de Impostos
              </label>
              <select
                value={formData.tax_calculation}
                onChange={(e) => setFormData(prev => ({ ...prev, tax_calculation: e.target.value }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="automatic">Automático (Simples Nacional)</option>
                <option value="manual">Manual</option>
                <option value="exempt">Isento</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descrição dos Serviços *
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              required
            />
          </div>

          {/* Itens da nota */}
          <div>
            <h4 className="font-medium text-gray-900 mb-3">Itens da Nota Fiscal</h4>
            {formData.service_items.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 mb-3">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Descrição
                    </label>
                    <input
                      type="text"
                      value={item.description}
                      onChange={(e) => {
                        const newItems = [...formData.service_items];
                        newItems[index].description = e.target.value;
                        setFormData(prev => ({ ...prev, service_items: newItems }));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantidade
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.quantity}
                      onChange={(e) => {
                        const newItems = [...formData.service_items];
                        newItems[index].quantity = parseFloat(e.target.value) || 1;
                        newItems[index].total_price = newItems[index].quantity * newItems[index].unit_price;
                        setFormData(prev => ({ ...prev, service_items: newItems }));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Valor Total
                    </label>
                    <input
                      type="text"
                      value={formatCurrency(item.total_price)}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Resumo fiscal */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <h4 className="font-medium text-blue-900 mb-2">Resumo Fiscal</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Valor dos Serviços:</span>
                <span>{formatCurrency(payment?.net_amount || 0)}</span>
              </div>
              {formData.tax_calculation === 'automatic' && (
                <div className="flex justify-between text-red-600">
                  <span>Impostos (Simples Nacional 6%):</span>
                  <span>{formatCurrency(calculateTaxes(payment?.net_amount || 0))}</span>
                </div>
              )}
              <div className="flex justify-between font-bold text-blue-900 border-t border-blue-300 pt-2">
                <span>Total da Nota:</span>
                <span>{formatCurrency(payment?.net_amount || 0)}</span>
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
              placeholder="Observações adicionais para a nota fiscal..."
            />
          </div>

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
                  <Send className="h-4 w-4" />
                  <span>Solicitar NF</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}