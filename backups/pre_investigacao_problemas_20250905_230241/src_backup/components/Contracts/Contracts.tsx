import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Download, Eye, Edit, Contact as FileContract, Send } from 'lucide-react';
import { FinancialService } from '../../services/financialService';
import type { Contract } from '../../types/financial';

export default function Contracts() {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showModal, setShowModal] = useState(false);
  const [editingContract, setEditingContract] = useState<Contract | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    customer_name: '',
    customer_document: '',
    total_value: 0,
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    payment_terms: '',
    installments_count: 1,
    content: '',
    observations: ''
  });

  useEffect(() => {
    loadContracts();
  }, []);

  const loadContracts = async () => {
    try {
      setLoading(true);
      const data = await FinancialService.getContracts();
      setContracts(data);
    } catch (error) {
      console.error('Erro ao carregar contratos:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNewContract = () => {
    setEditingContract(null);
    setFormData({
      title: '',
      customer_name: '',
      customer_document: '',
      total_value: 0,
      start_date: new Date().toISOString().split('T')[0],
      end_date: '',
      payment_terms: '',
      installments_count: 1,
      content: '',
      observations: ''
    });
    setShowModal(true);
  };

  const handleContractSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      const contractData = {
        ...formData,
        contract_number: `CONT-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`,
        status: 'RASCUNHO'
      };

      if (editingContract) {
        await FinancialService.updateContract(editingContract.id, contractData);
      } else {
        await FinancialService.createContract(contractData);
      }

      await loadContracts();
      setShowModal(false);
    } catch (error) {
      console.error('Erro ao salvar contrato:', error);
    }
  };

  const formatCurrency = (value: number | undefined) => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string | undefined) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'RASCUNHO':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'ENVIADO':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'ASSINADO':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'CANCELADO':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'ENCERRADO':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getStatusText = (status: string) => {
    switch (status) {
      case 'RASCUNHO': return 'Rascunho';
      case 'ENVIADO': return 'Enviado';
      case 'ASSINADO': return 'Assinado';
      case 'CANCELADO': return 'Cancelado';
      case 'ENCERRADO': return 'Encerrado';
      default: return status;
    }
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = (contract.title || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (contract.contract_number || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (contract.customer?.name || '').toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || contract.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Dados simulados para demonstração (como não temos contratos reais)
  const mockContracts = [
    {
      id: '1',
      contract_number: 'CONT-2024-001',
      title: 'Contrato de Prestação de Serviços Médicos - Maria Santos',
      customer: { name: 'Maria Santos' },
      total_value: 5000.00,
      start_date: '2024-01-15',
      end_date: '2024-12-15',
      status: 'ASSINADO',
      created_at: '2024-01-10'
    },
    {
      id: '2',
      contract_number: 'CONT-2024-002',
      title: 'Contrato de Convênio Médico - Unimed SP',
      customer: { name: 'Unimed São Paulo' },
      total_value: 120000.00,
      start_date: '2024-01-01',
      end_date: '2024-12-31',
      status: 'ENVIADO',
      created_at: '2024-01-05'
    },
    {
      id: '3',
      contract_number: 'CONT-2024-003',
      title: 'Contrato de Prestação de Serviços - Pedro Oliveira',
      customer: { name: 'Pedro Oliveira' },
      total_value: 3200.00,
      start_date: '2024-02-01',
      end_date: '2024-07-31',
      status: 'RASCUNHO',
      created_at: '2024-01-20'
    }
  ];

  const displayContracts = contracts.length > 0 ? filteredContracts : mockContracts;

  if (loading && contracts.length === 0) {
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
            <h2 className="text-3xl font-bold text-gray-900">Contratos</h2>
            <p className="text-gray-600">Gestão de contratos e assinaturas digitais</p>
          </div>
          <button 
            onClick={handleNewContract}
            className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Novo Contrato</span>
          </button>
        </div>

        {/* Filtros e busca */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por título, número ou cliente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex space-x-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="ALL">Todos os Status</option>
              <option value="RASCUNHO">Rascunho</option>
              <option value="ENVIADO">Enviado</option>
              <option value="ASSINADO">Assinado</option>
              <option value="CANCELADO">Cancelado</option>
              <option value="ENCERRADO">Encerrado</option>
            </select>
            
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Filter className="h-5 w-5" />
              <span>Filtrar</span>
            </button>
            
            <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-5 w-5" />
              <span>Exportar</span>
            </button>
          </div>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Contratos</h3>
          <p className="text-2xl font-bold text-gray-900">{displayContracts.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Contratos Assinados</h3>
          <p className="text-2xl font-bold text-green-600">
            {displayContracts.filter(c => c.status === 'ASSINADO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Aguardando Assinatura</h3>
          <p className="text-2xl font-bold text-blue-600">
            {displayContracts.filter(c => c.status === 'ENVIADO').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Total</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(displayContracts.reduce((acc, c) => acc + (c.total_value || 0), 0))}
          </p>
        </div>
      </div>

      {/* Lista de contratos */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Lista de Contratos</h3>
        </div>
        
        <div className="divide-y divide-gray-200">
          {displayContracts.map((contract) => (
            <div key={contract.id} className="p-6 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <div className="bg-purple-100 p-2 rounded-lg">
                      <FileContract className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{contract.title}</h4>
                      <p className="text-sm text-gray-600">
                        {contract.contract_number} • {contract.customer?.name}
                      </p>
                    </div>
                  </div>
                  
                  <div className="mt-3 flex items-center space-x-6 text-sm text-gray-600">
                    <span>Valor: <strong>{formatCurrency(contract.total_value)}</strong></span>
                    <span>Período: {formatDate(contract.start_date)} - {formatDate(contract.end_date)}</span>
                    <span>Criado em: {formatDate(contract.created_at)}</span>
                  </div>
                </div>
                
                <div className="flex items-center space-x-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(contract.status)}`}>
                    {getStatusText(contract.status)}
                  </span>
                  
                  <div className="flex space-x-2">
                    <button className="text-blue-600 hover:text-blue-800 p-2" title="Visualizar">
                      <Eye className="h-4 w-4" />
                    </button>
                    <button className="text-green-600 hover:text-green-800 p-2" title="Editar">
                      <Edit className="h-4 w-4" />
                    </button>
                    {contract.status === 'RASCUNHO' && (
                      <button className="text-purple-600 hover:text-purple-800 p-2" title="Enviar para Assinatura">
                        <Send className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {displayContracts.length === 0 && (
        <div className="text-center py-12">
          <FileContract className="h-16 w-16 text-gray-300 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">Nenhum contrato encontrado</p>
          <p className="text-gray-400 text-sm mt-2">
            {searchTerm || statusFilter !== 'ALL' 
              ? 'Tente ajustar os filtros de busca'
              : 'Clique em "Novo Contrato" para criar seu primeiro contrato'
            }
          </p>
        </div>
      )}

      {/* Modal de contrato */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">
              {editingContract ? 'Editar Contrato' : 'Novo Contrato'}
            </h3>
            
            <form onSubmit={handleContractSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Título do Contrato *
                  </label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nome do Cliente *
                  </label>
                  <input
                    type="text"
                    value={formData.customer_name}
                    onChange={(e) => setFormData(prev => ({ ...prev, customer_name: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    CPF/CNPJ do Cliente *
                  </label>
                  <input
                    type="text"
                    value={formData.customer_document}
                    onChange={(e) => setFormData(prev => ({ ...prev, customer_document: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Valor Total *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={formData.total_value}
                    onChange={(e) => setFormData(prev => ({ ...prev, total_value: parseFloat(e.target.value) || 0 }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Início *
                  </label>
                  <input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, start_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Data de Fim
                  </label>
                  <input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData(prev => ({ ...prev, end_date: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                    placeholder="Ex: 30 dias, À vista"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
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
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm"
                  placeholder="Digite o conteúdo do contrato..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Observações
                </label>
                <textarea
                  value={formData.observations}
                  onChange={(e) => setFormData(prev => ({ ...prev, observations: e.target.value }))}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                />
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                >
                  {editingContract ? 'Atualizar' : 'Salvar'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}