import React, { useState } from 'react';
import { X, Download, Printer, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

interface ReceiptGeneratorProps {
  isOpen: boolean;
  onClose: () => void;
  payment: any;
  account: any;
}

export default function ReceiptGenerator({ isOpen, onClose, payment, account }: ReceiptGeneratorProps) {
  const { tenant } = useAuth();
  const [loading, setLoading] = useState(false);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    // Implementar download como PDF
    alert('Funcionalidade de download será implementada');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header do modal */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Recibo de Pagamento</h3>
          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Printer className="h-4 w-4" />
              <span>Imprimir</span>
            </button>
            <button
              onClick={handleDownload}
              className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Conteúdo do recibo */}
        <div className="p-8" id="receipt-content">
          {/* Cabeçalho da clínica */}
          <div className="text-center mb-8 border-b border-gray-300 pb-6">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="bg-blue-600 p-3 rounded-xl">
                <Building2 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{tenant?.name || 'Clínica'}</h1>
                <p className="text-gray-600">CNPJ: {tenant?.cnpj || 'Não informado'}</p>
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">RECIBO DE PAGAMENTO</h2>
          </div>

          {/* Dados do recibo */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Dados do Pagador</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Nome:</strong> {account?.customer?.name || 'Não informado'}</p>
                <p><strong>Documento:</strong> {account?.customer?.document || 'Não informado'}</p>
                <p><strong>Email:</strong> {account?.customer?.email || 'Não informado'}</p>
                <p><strong>Telefone:</strong> {account?.customer?.phone || 'Não informado'}</p>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Dados do Recibo</h3>
              <div className="space-y-2 text-sm">
                <p><strong>Número:</strong> REC-{payment?.id?.slice(-8) || '00000000'}</p>
                <p><strong>Data:</strong> {formatDate(payment?.payment_date || new Date().toISOString())}</p>
                <p><strong>Referente a:</strong> {account?.document_number || 'Não informado'}</p>
                <p><strong>Forma de Pagamento:</strong> {payment?.payment_method?.replace('_', ' ') || 'Não informado'}</p>
              </div>
            </div>
          </div>

          {/* Descrição do serviço */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Descrição dos Serviços</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-800">{account?.description || 'Serviços médicos prestados'}</p>
            </div>
          </div>

          {/* Valores */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Discriminação dos Valores</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span>Valor do Pagamento:</span>
                  <span className="font-semibold">{formatCurrency(payment?.payment_amount || 0)}</span>
                </div>
                {payment?.discount_amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>(-) Desconto Concedido:</span>
                    <span className="font-semibold">-{formatCurrency(payment?.discount_amount)}</span>
                  </div>
                )}
                {payment?.interest_amount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>(+) Juros/Multa:</span>
                    <span className="font-semibold">+{formatCurrency(payment?.interest_amount)}</span>
                  </div>
                )}
                <div className="border-t border-gray-300 pt-2 mt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span>VALOR TOTAL RECEBIDO:</span>
                    <span>{formatCurrency(payment?.net_amount || payment?.payment_amount || 0)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Observações */}
          {payment?.observations && (
            <div className="mb-8">
              <h3 className="font-semibold text-gray-900 mb-3">Observações</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-800">{payment.observations}</p>
              </div>
            </div>
          )}

          {/* Assinatura */}
          <div className="text-center mt-12 pt-8 border-t border-gray-300">
            <div className="mb-8">
              <div className="border-t border-gray-400 w-64 mx-auto mb-2"></div>
              <p className="text-sm text-gray-600">Assinatura do Responsável</p>
            </div>
            
            <div className="text-xs text-gray-500 space-y-1">
              <p>Recibo gerado automaticamente pelo sistema VittaCare</p>
              <p>Data de emissão: {new Date().toLocaleDateString('pt-BR')} às {new Date().toLocaleTimeString('pt-BR')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}