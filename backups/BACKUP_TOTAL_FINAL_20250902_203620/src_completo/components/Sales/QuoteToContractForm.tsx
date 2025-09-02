import React, { useState } from 'react';
import { X, Contact as FileContract, Save, Calendar } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { Quote } from '../../types/accounting';

interface QuoteToContractFormProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  quote: Quote;
}

export default function QuoteToContractForm({ isOpen, onClose, onSave, quote }: QuoteToContractFormProps) {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    contract_number: '',
    title: '',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    payment_terms: quote.payment_terms || '',
    installments_count: quote.installments_count || 1,
    content: '',
    observations: ''
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  React.useEffect(() => {
    if (isOpen && quote) {
      // Gerar número do contrato
      const contractNumber = `CONT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      // Calcular data de fim (6 meses por padrão)
      const endDate = new Date();
      endDate.setMonth(endDate.getMonth() + 6);
      
      // Template básico do contrato
      const contractContent = `CONTRATO DE PRESTAÇÃO DE SERVIÇOS MÉDICOS

CONTRATANTE: ${quote.customer?.name || 'Cliente'}
DOCUMENTO: ${quote.customer?.document || 'Não informado'}

CONTRATADO: [NOME DA CLÍNICA]
CNPJ: [CNPJ DA CLÍNICA]

OBJETO: Prestação de serviços médicos conforme orçamento ${quote.quote_number}.

VALOR TOTAL: ${new Intl.NumberFormat('pt-BR', {
        style: 'currency',
        currency: 'BRL'
      }).format(quote.net_amount)}

FORMA DE PAGAMENTO: ${quote.payment_terms}
PARCELAS: ${quote.installments_count}x

PRAZO: ${Math.ceil((new Date(endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24 * 30))} meses

VIGÊNCIA: De ${new Date().toLocaleDateString('pt-BR')} até ${endDate.toLocaleDateString('pt-BR')}

SERVIÇOS INCLUSOS:
${quote.quote_items?.map(item => `- ${item.service?.name || 'Serviço'} (Qtd: ${item.quantity})`).join('\n') || '- Conforme orçamento anexo'}

São Paulo, ${new Date().toLocaleDateString('pt-BR')}

____________________        ____________________
     CONTRATANTE                 CONTRATADO`;

      setFormData({
        contract_number: contractNumber,
        title: `Contrato de Prestação de Serviços - ${quote.patient_name}`,
        start_date: new Date().toISOString().split('T')[0],
        end_date: endDate.toISOString().split('T')[0],
        payment_terms: quote.payment_terms || '',
        installments_count: quote.installments_count || 1,
        content: contractContent,
        observations: `Contrato gerado a partir do orçamento ${quote.quote_number}`
      });
    }
  }, [isOpen, quote]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.title.trim()) {
      newErrors.title = 'Título é obrigatório';
    }

    if (!formData.start_date) {
      newErrors.start_date = 'Data de início é obrigatória';
    }

    if (!formData.end_date) {
      newErrors.end_date = 'Data de fim é obrigatória';
    }

    if (new Date(formData.end_date) <= new Date(formData.start_date)) {
      newErrors.end_date = 'Data de fim deve ser posterior à data de início';
    }

    if (!formData.content.trim()) {
      newErrors.content = 'Conteúdo do contrato é obrigatório';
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

      // Criar contrato
      const contractData = {
        ...formData,
        customer_id: quote.customer_id,
        quote_id: quote.id,
        total_value: quote.net_amount,
        status: 'RASCUNHO',
        variables_data: JSON.stringify({
          quote_number: quote.quote_number,
          patient_name: quote.patient_name,
          total_value: quote.net_amount,
          installments: quote.installments_count
        })
      };

      await FinancialService.createContract(contractData);

      // Atualizar status do orçamento
      await FinancialService.updateQuote(quote.id, {
        status: 'CONVERTIDO'
      });

      onSave();
      onClose();
    } catch (error) {
      console.error('Erro ao converter orçamento em contrato:', error);
      setErrors({ general: 'Erro ao criar contrato' });
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Converter Orçamento em Contrato</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Dados do orçamento */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-blue-900 mb-2">Dados do Orçamento</h4>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="text-blue-700">Número:</span>
              <p className="font-medium">{quote.quote_number}</p>
            </div>
            <div>
              <span className="text-blue-700">Paciente:</span>
              <p className="font-medium">{quote.patient_name}</p>
            </div>
            <div>
              <span className="text-blue-700">Valor:</span>
              <p className="font-medium">{new Intl.NumberFormat('pt-BR', {
                style: 'currency',
                currency: 'BRL'
              }).format(quote.net_amount)}</p>
            </div>
            <div>
              <span className="text-blue-700">Parcelas:</span>
              <p className="font-medium">{quote.installments_count}x</p>
            </div>
          </div>
        </div>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número do Contrato *
              </label>
              <input
                type="text"
                value={formData.contract_number}
                onChange={(e) => setFormData(prev => ({ ...prev, contract_number: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.contract_number ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.contract_number && <p className="text-red-500 text-xs mt-1">{errors.contract_number}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Título do Contrato *
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.title ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.title && <p className="text-red-500 text-xs mt-1">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Início *
              </label>
              <input
                type="date"
                value={formData.start_date}
                onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.start_date ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.start_date && <p className="text-red-500 text-xs mt-1">{errors.start_date}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Data de Fim *
              </label>
              <input
                type="date"
                value={formData.end_date}
                onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                  errors.end_date ? 'border-red-500' : 'border-gray-300'
                }`}
                required
              />
              {errors.end_date && <p className="text-red-500 text-xs mt-1">{errors.end_date}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Condições de Pagamento
              </label>
              <input
                type="text"
                value={formData.payment_terms}
                onChange={(e) => setFormData(prev => ({ ...prev, payment_terms: e.target.value }))}
                placeholder="Ex: 30 dias, À vista"
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Número de Parcelas
              </label>
              <input
                type="number"
                min="1"
                value={formData.installments_count}
                onChange={(e) => setFormData(prev => ({ ...prev, installments_count: parseInt(e.target.value) || 1 }))}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Conteúdo do Contrato *
            </label>
            <textarea
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              rows={12}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent font-mono text-sm ${
                errors.content ? 'border-red-500' : 'border-gray-300'
              }`}
              required
            />
            {errors.content && <p className="text-red-500 text-xs mt-1">{errors.content}</p>}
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
              placeholder="Observações sobre o contrato..."
            />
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
                  <FileContract className="h-4 w-4" />
                  <span>Criar Contrato</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}