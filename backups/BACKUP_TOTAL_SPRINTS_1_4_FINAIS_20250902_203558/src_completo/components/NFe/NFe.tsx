import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Send, FileText, CheckCircle, X, AlertTriangle } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import NFe_Form from './NFe_Form';
import NFe_Preview from './NFe_Preview';
import type { NFe, NFe_Item } from '../../types/enterprise';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function NFe_Management() {
  const [nfes, setNfes] = useState<NFe[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [editingNFe, setEditingNFe] = useState<NFe | null>(null);
  const [selectedNFe, setSelectedNFe] = useState<NFe | null>(null);

  // Mock data para demonstração
  const mockNFes: NFe[] = [
    {
      id: '1',
      tenant_id: CURRENT_TENANT_ID,
      nfe_number: 1,
      nfe_series: 1,
      nfe_key: '35240112345678000190550010000000011123456789',
      issue_date: '2024-01-15',
      operation_type: 'VENDA',
      customer_id: 'customer-1',
      total_products: 0,
      total_services: 350.00,
      total_discount: 0,
      total_freight: 0,
      total_insurance: 0,
      total_other_expenses: 0,
      total_ipi: 0,
      total_icms: 0,
      total_pis: 10.50,
      total_cofins: 48.30,
      total_iss: 17.50,
      total_nfe: 350.00,
      status: 'AUTORIZADA',
      authorization_protocol: 'SP123456789012345',
      authorization_date: '2024-01-15T14:30:00Z',
      operation_nature: 'Prestação de serviços médicos',
      payment_method: 'PIX',
      payment_condition: 'À vista',
      additional_info: 'Consulta médica especializada',
      account_receivable_id: 'ar-001',
      xml_content: null,
      pdf_path: '/nfe/2024/01/nfe-000001.pdf',
      email_sent: true,
      email_sent_at: '2024-01-15T14:35:00Z',
      created_by: 'user-1',
      created_at: '2024-01-15T14:00:00Z',
      updated_at: '2024-01-15T14:35:00Z',
      nfe_items: [
        {
          id: 'item-1',
          tenant_id: CURRENT_TENANT_ID,
          nfe_id: '1',
          item_sequence: 1,
          service_code: 'CONS-001',
          description: 'Consulta médica especializada',
          cfop_code: '5933',
          unit: 'UN',
          quantity: 1,
          unit_value: 350.00,
          total_value: 350.00,
          discount_value: 0,
          icms_origin: '0',
          icms_cst: '41',
          icms_rate: 0,
          icms_value: 0,
          pis_cst: '01',
          pis_rate: 3.0,
          pis_value: 10.50,
          cofins_cst: '01',
          cofins_rate: 13.8,
          cofins_value: 48.30,
          iss_rate: 5.0,
          iss_value: 17.50,
          service_list_code: '04.01',
          created_at: '2024-01-15T14:00:00Z'
        }
      ]
    },
    {
      id: '2',
      tenant_id: CURRENT_TENANT_ID,
      nfe_number: 2,
      nfe_series: 1,
      nfe_key: '35240112345678000190550010000000021123456790',
      issue_date: '2024-01-20',
      operation_type: 'VENDA',
      customer_id: 'customer-2',
      total_products: 0,
      total_services: 1200.00,
      total_discount: 100.00,
      total_freight: 0,
      total_insurance: 0,
      total_other_expenses: 0,
      total_ipi: 0,
      total_icms: 0,
      total_pis: 33.00,
      total_cofins: 151.80,
      total_iss: 55.00,
      total_nfe: 1100.00,
      status: 'ENVIADA',
      operation_nature: 'Prestação de serviços odontológicos',
      payment_method: 'CARTAO_CREDITO',
      payment_condition: '3x sem juros',
      additional_info: 'Tratamento ortodôntico - primeira parcela',
      account_receivable_id: 'ar-002',
      xml_content: null,
      pdf_path: null,
      email_sent: false,
      created_by: 'user-1',
      created_at: '2024-01-20T10:00:00Z',
      updated_at: '2024-01-20T10:00:00Z'
    }
  ];

  useEffect(() => {
    loadNFes();
  }, []);

  const loadNFes = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getNFes();
      setNfes(data.length > 0 ? data : mockNFes);
    } catch (error) {
      console.error('Erro ao carregar NFes:', error);
      setNfes(mockNFes);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (nfe: NFe) => {
    setEditingNFe(nfe);
    setShowForm(true);
  };

  const handlePreview = (nfe: NFe) => {
    setSelectedNFe(nfe);
    setShowPreview(true);
  };

  const handleSendToSEFAZ = async (nfeId: string) => {
    try {
      await FinancialService.sendNFeToSEFAZ(nfeId);
      await loadNFes();
      alert('NFe enviada para SEFAZ com sucesso!');
    } catch (error) {
      console.error('Erro ao enviar NFe:', error);
      alert('Erro ao enviar NFe para SEFAZ');
    }
  };

  const handleCancelNFe = async (nfeId: string) => {
    const reason = prompt('Motivo do cancelamento:');
    if (reason) {
      try {
        await FinancialService.cancelNFe(nfeId, reason);
        await loadNFes();
        alert('NFe cancelada com sucesso!');
      } catch (error) {
        console.error('Erro ao cancelar NFe:', error);
        alert('Erro ao cancelar NFe');
      }
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ASSINADA':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ENVIADA':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'AUTORIZADA':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELADA':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'INUTILIZADA':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getOperationTypeColor = (type: string) => {
    switch (type) {
      case 'VENDA':
        return 'bg-green-100 text-green-800';
      case 'DEVOLUCAO':
        return 'bg-red-100 text-red-800';
      case 'REMESSA':
        return 'bg-blue-100 text-blue-800';
      case 'RETORNO':
        return 'bg-purple-100 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredNFes = nfes.filter(nfe => {
    const matchesSearch = nfe.nfe_number.toString().includes(searchTerm) ||
                         nfe.nfe_key.includes(searchTerm) ||
                         nfe.operation_nature.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || nfe.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Notas Fiscais Eletrônicas</h2>
            <p className="text-gray-600">Emissão e gestão de NFe integrada ao financeiro</p>
          </div>
          <button 
            onClick={() => setShowForm(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Nova NFe</span>
          </button>
        </div>

        {/* Filtros */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por número, chave ou natureza da operação..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="RASCUNHO">Rascunho</option>
              <option value="ASSINADA">Assinada</option>
              <option value="ENVIADA">Enviada</option>
              <option value="AUTORIZADA">Autorizada</option>
              <option value="CANCELADA">Cancelada</option>
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de NFes</h3>
          <p className="text-2xl font-bold text-gray-900">{nfes.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Autorizadas</h3>
          <p className="text-2xl font-bold text-green-600">
            {nfes.filter(n => n.status === 'AUTORIZADA').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Pendentes</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {nfes.filter(n => ['RASCUNHO', 'ASSINADA', 'ENVIADA'].includes(n.status)).length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Canceladas</h3>
          <p className="text-2xl font-bold text-red-600">
            {nfes.filter(n => n.status === 'CANCELADA').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Faturamento</h3>
          <p className="text-2xl font-bold text-blue-600">
            {formatCurrency(nfes.reduce((acc, n) => acc + n.total_nfe, 0))}
          </p>
        </div>
      </div>

      {/* Lista de NFes */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Notas Fiscais Emitidas</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">NFe</th>
                <th className="text-left p-4 font-semibold text-gray-900">Cliente</th>
                <th className="text-left p-4 font-semibold text-gray-900">Operação</th>
                <th className="text-left p-4 font-semibold text-gray-900">Valor Total</th>
                <th className="text-left p-4 font-semibold text-gray-900">Impostos</th>
                <th className="text-left p-4 font-semibold text-gray-900">Data</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredNFes.map((nfe) => (
                <tr key={nfe.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div>
                      <p className="font-mono text-sm font-medium text-blue-600">
                        {String(nfe.nfe_number).padStart(6, '0')}/{nfe.nfe_series}
                      </p>
                      <p className="text-xs text-gray-500">
                        Chave: {nfe.nfe_key.slice(-8)}...
                      </p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">Cliente #{nfe.customer_id.slice(-4)}</span>
                  </td>
                  <td className="p-4">
                    <div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getOperationTypeColor(nfe.operation_type)}`}>
                        {nfe.operation_type}
                      </span>
                      <p className="text-xs text-gray-600 mt-1">{nfe.operation_nature}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <div>
                      <p className="font-semibold text-gray-900">{formatCurrency(nfe.total_nfe)}</p>
                      {nfe.total_discount > 0 && (
                        <p className="text-xs text-green-600">
                          Desc: {formatCurrency(nfe.total_discount)}
                        </p>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <div className="text-xs space-y-1">
                      {nfe.total_iss > 0 && (
                        <div className="flex justify-between">
                          <span>ISS:</span>
                          <span>{formatCurrency(nfe.total_iss)}</span>
                        </div>
                      )}
                      {nfe.total_pis > 0 && (
                        <div className="flex justify-between">
                          <span>PIS:</span>
                          <span>{formatCurrency(nfe.total_pis)}</span>
                        </div>
                      )}
                      {nfe.total_cofins > 0 && (
                        <div className="flex justify-between">
                          <span>COFINS:</span>
                          <span>{formatCurrency(nfe.total_cofins)}</span>
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-600">{formatDate(nfe.issue_date)}</span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(nfe.status)}`}>
                      {nfe.status}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => handlePreview(nfe)}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Visualizar"
                      >
                        <Eye className="h-4 w-4" />
                      </button>
                      
                      {nfe.status === 'RASCUNHO' && (
                        <button 
                          onClick={() => handleEdit(nfe)}
                          className="text-green-600 hover:text-green-800 p-1"
                          title="Editar"
                        >
                          <Edit className="h-4 w-4" />
                        </button>
                      )}
                      
                      {nfe.status === 'ASSINADA' && (
                        <button 
                          onClick={() => handleSendToSEFAZ(nfe.id)}
                          className="text-purple-600 hover:text-purple-800 p-1"
                          title="Enviar para SEFAZ"
                        >
                          <Send className="h-4 w-4" />
                        </button>
                      )}
                      
                      {nfe.status === 'AUTORIZADA' && (
                        <>
                          <button 
                            onClick={() => {/* Download PDF */}}
                            className="text-orange-600 hover:text-orange-800 p-1"
                            title="Download PDF"
                          >
                            <Download className="h-4 w-4" />
                          </button>
                          <button 
                            onClick={() => handleCancelNFe(nfe.id)}
                            className="text-red-600 hover:text-red-800 p-1"
                            title="Cancelar NFe"
                          >
                            <X className="h-4 w-4" />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modais */}
      {showForm && (
        <NFe_Form
          isOpen={showForm}
          onClose={() => {
            setShowForm(false);
            setEditingNFe(null);
          }}
          onSave={async () => {
            await loadNFes();
            setShowForm(false);
            setEditingNFe(null);
          }}
          editingNFe={editingNFe}
        />
      )}

      {showPreview && selectedNFe && (
        <NFe_Preview
          isOpen={showPreview}
          onClose={() => {
            setShowPreview(false);
            setSelectedNFe(null);
          }}
          nfe={selectedNFe}
        />
      )}

      {filteredNFes.length === 0 && !loading && (
        <div className="text-center py-12">
          <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhuma NFe encontrada</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL'
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Nova NFe" para emitir a primeira nota fiscal'
            }
          </p>
        </div>
      )}
    </div>
  );
}