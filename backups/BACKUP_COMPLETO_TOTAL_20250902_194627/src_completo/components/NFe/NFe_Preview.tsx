import React from 'react';
import { X, Download, Send, FileText, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import type { NFe } from '../../types/enterprise';

interface NFe_PreviewProps {
  isOpen: boolean;
  onClose: () => void;
  nfe: NFe;
}

export default function NFe_Preview({ isOpen, onClose, nfe }: NFe_PreviewProps) {
  const { tenant } = useAuth();

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">
            Nota Fiscal Eletrônica Nº {String(nfe.nfe_number).padStart(6, '0')}
          </h3>
          <div className="flex items-center space-x-3">
            <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Download XML</span>
            </button>
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Download PDF</span>
            </button>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Conteúdo da NFe */}
        <div className="p-6" id="nfe-content">
          {/* Cabeçalho */}
          <div className="text-center mb-8 border-b border-gray-300 pb-6">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="bg-blue-600 p-3 rounded-xl">
                <Building2 className="h-8 w-8 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">{tenant?.name || 'Empresa'}</h1>
                <p className="text-gray-600">CNPJ: {tenant?.cnpj || 'Não informado'}</p>
              </div>
            </div>
            <h2 className="text-xl font-semibold text-gray-800">NOTA FISCAL ELETRÔNICA DE SERVIÇOS</h2>
            <p className="text-gray-600">Série {nfe.nfe_series} - Número {String(nfe.nfe_number).padStart(6, '0')}</p>
          </div>

          {/* Dados da NFe */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Dados da Nota</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Chave de Acesso:</span>
                  <span className="font-mono text-xs">{nfe.nfe_key}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Data de Emissão:</span>
                  <span>{formatDate(nfe.issue_date)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Natureza da Operação:</span>
                  <span>{nfe.operation_nature}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Forma de Pagamento:</span>
                  <span>{nfe.payment_method.replace('_', ' ')}</span>
                </div>
                {nfe.authorization_protocol && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Protocolo de Autorização:</span>
                    <span className="font-mono text-xs">{nfe.authorization_protocol}</span>
                  </div>
                )}
                {nfe.authorization_date && (
                  <div className="flex justify-between">
                    <span className="text-gray-600">Data de Autorização:</span>
                    <span>{formatDateTime(nfe.authorization_date)}</span>
                  </div>
                )}
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Status da NFe</h3>
              <div className="space-y-3">
                <div className={`p-3 rounded-lg border ${
                  nfe.status === 'AUTORIZADA' ? 'border-green-200 bg-green-50' :
                  nfe.status === 'CANCELADA' ? 'border-red-200 bg-red-50' :
                  nfe.status === 'ENVIADA' ? 'border-yellow-200 bg-yellow-50' :
                  'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-center space-x-2">
                    {nfe.status === 'AUTORIZADA' ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : nfe.status === 'CANCELADA' ? (
                      <X className="h-5 w-5 text-red-600" />
                    ) : (
                      <FileText className="h-5 w-5 text-gray-600" />
                    )}
                    <span className={`font-medium ${
                      nfe.status === 'AUTORIZADA' ? 'text-green-800' :
                      nfe.status === 'CANCELADA' ? 'text-red-800' :
                      'text-gray-800'
                    }`}>
                      {nfe.status}
                    </span>
                  </div>
                </div>
                
                <div className="text-sm text-gray-600">
                  <p>Email enviado: {nfe.email_sent ? 'Sim' : 'Não'}</p>
                  {nfe.email_sent_at && (
                    <p>Enviado em: {formatDateTime(nfe.email_sent_at)}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Itens da NFe */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-900 mb-3">Discriminação dos Serviços</h3>
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">Item</th>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">Descrição</th>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">Qtd</th>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">Valor Unit.</th>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">Total</th>
                    <th className="text-left p-3 border-b border-gray-300 font-semibold text-gray-900">CFOP</th>
                  </tr>
                </thead>
                <tbody>
                  {nfe.nfe_items?.map((item, index) => (
                    <tr key={item.id}>
                      <td className="p-3 border-b border-gray-200">{item.item_sequence}</td>
                      <td className="p-3 border-b border-gray-200">{item.description}</td>
                      <td className="p-3 border-b border-gray-200">{item.quantity} {item.unit}</td>
                      <td className="p-3 border-b border-gray-200">{formatCurrency(item.unit_value)}</td>
                      <td className="p-3 border-b border-gray-200 font-semibold">{formatCurrency(item.total_value)}</td>
                      <td className="p-3 border-b border-gray-200">{item.cfop_code}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Resumo de impostos */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Resumo de Valores</h3>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Total dos Serviços:</span>
                  <span className="font-semibold">{formatCurrency(nfe.total_services)}</span>
                </div>
                {nfe.total_discount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>(-) Desconto:</span>
                    <span className="font-semibold">-{formatCurrency(nfe.total_discount)}</span>
                  </div>
                )}
                <div className="border-t border-gray-300 pt-2 mt-2">
                  <div className="flex justify-between text-lg font-bold">
                    <span>VALOR TOTAL DA NOTA:</span>
                    <span>{formatCurrency(nfe.total_nfe)}</span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h3 className="font-semibold text-gray-900 mb-3">Impostos Incidentes</h3>
              <div className="space-y-2 text-sm">
                {nfe.total_iss > 0 && (
                  <div className="flex justify-between">
                    <span>ISS:</span>
                    <span className="font-semibold">{formatCurrency(nfe.total_iss)}</span>
                  </div>
                )}
                {nfe.total_pis > 0 && (
                  <div className="flex justify-between">
                    <span>PIS:</span>
                    <span className="font-semibold">{formatCurrency(nfe.total_pis)}</span>
                  </div>
                )}
                {nfe.total_cofins > 0 && (
                  <div className="flex justify-between">
                    <span>COFINS:</span>
                    <span className="font-semibold">{formatCurrency(nfe.total_cofins)}</span>
                  </div>
                )}
                <div className="border-t border-gray-300 pt-2 mt-2">
                  <div className="flex justify-between font-bold">
                    <span>TOTAL DE IMPOSTOS:</span>
                    <span>{formatCurrency(nfe.total_iss + nfe.total_pis + nfe.total_cofins)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Informações adicionais */}
          {nfe.additional_info && (
            <div className="mb-8">
              <h3 className="font-semibold text-gray-900 mb-3">Informações Adicionais</h3>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-800">{nfe.additional_info}</p>
              </div>
            </div>
          )}

          {/* Rodapé */}
          <div className="text-center mt-12 pt-8 border-t border-gray-300">
            <div className="text-xs text-gray-500 space-y-1">
              <p>Nota Fiscal Eletrônica gerada pelo sistema VittaCare</p>
              <p>Consulte a autenticidade desta NFe no site da SEFAZ</p>
              {nfe.authorization_protocol && (
                <p>Protocolo de Autorização: {nfe.authorization_protocol}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}