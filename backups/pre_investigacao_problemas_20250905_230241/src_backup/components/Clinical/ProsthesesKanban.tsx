import React, { useState, useEffect } from 'react';
import { Plus, Search, Package, Clock, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { FinancialService } from '../../services/financialService';

interface Prosthesis {
  id: string;
  patient_name: string;
  description: string;
  type: string;
  teeth_involved: string[];
  laboratory_name?: string;
  order_date: string;
  expected_delivery?: string;
  status: 'ordered' | 'in_production' | 'ready' | 'delivered' | 'installed' | 'adjustment_needed';
  cost?: number;
  price?: number;
}

const statusConfig = {
  ordered: { label: 'Solicitada', color: 'bg-blue-100 text-blue-800 border-blue-200', icon: Package },
  in_production: { label: 'Em Confecção', color: 'bg-yellow-100 text-yellow-800 border-yellow-200', icon: Clock },
  ready: { label: 'Produção', color: 'bg-purple-100 text-purple-800 border-purple-200', icon: CheckCircle },
  delivered: { label: 'Finalizada', color: 'bg-green-100 text-green-800 border-green-200', icon: CheckCircle },
  installed: { label: 'Instalada', color: 'bg-emerald-100 text-emerald-800 border-emerald-200', icon: CheckCircle },
  adjustment_needed: { label: 'Ajuste', color: 'bg-orange-100 text-orange-800 border-orange-200', icon: AlertTriangle }
};

export default function ProsthesesKanban() {
  const [prostheses, setProstheses] = useState<Prosthesis[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  // Mock data para demonstração
  const mockProstheses: Prosthesis[] = [
    {
      id: '1',
      patient_name: 'Maria Santos',
      description: 'Prótese Total Superior',
      type: 'total',
      teeth_involved: ['11', '12', '13', '14', '15', '16', '17', '18'],
      laboratory_name: 'Lab Dental Pro',
      order_date: '2024-01-15',
      expected_delivery: '2024-02-15',
      status: 'in_production',
      cost: 800.00,
      price: 1200.00
    },
    {
      id: '2',
      patient_name: 'Pedro Oliveira',
      description: 'Coroa em Porcelana',
      type: 'crown',
      teeth_involved: ['21'],
      laboratory_name: 'Lab Dental Pro',
      order_date: '2024-01-20',
      expected_delivery: '2024-02-05',
      status: 'ready',
      cost: 300.00,
      price: 450.00
    },
    {
      id: '3',
      patient_name: 'Ana Silva',
      description: 'Ponte Fixa 3 Elementos',
      type: 'bridge',
      teeth_involved: ['14', '15', '16'],
      laboratory_name: 'Lab Excellence',
      order_date: '2024-01-10',
      expected_delivery: '2024-01-30',
      status: 'ordered',
      cost: 600.00,
      price: 900.00
    },
    {
      id: '4',
      patient_name: 'João Costa',
      description: 'Prótese Parcial Removível',
      type: 'partial',
      teeth_involved: ['31', '32', '33'],
      laboratory_name: 'Lab Dental Pro',
      order_date: '2024-01-25',
      expected_delivery: '2024-02-20',
      status: 'delivered',
      cost: 400.00,
      price: 600.00
    }
  ];

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setProstheses(mockProstheses);
      setLoading(false);
    }, 500);
  }, []);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const moveToNextStatus = async (prosthesisId: string, currentStatus: string) => {
    const statusFlow = ['ordered', 'in_production', 'ready', 'delivered', 'installed'];
    const currentIndex = statusFlow.indexOf(currentStatus);
    
    if (currentIndex < statusFlow.length - 1) {
      const nextStatus = statusFlow[currentIndex + 1];
      
      setProstheses(prev => prev.map(p => 
        p.id === prosthesisId 
          ? { ...p, status: nextStatus as any }
          : p
      ));
    }
  };

  const groupedProstheses = Object.keys(statusConfig).reduce((acc, status) => {
    acc[status] = prostheses.filter(p => p.status === status);
    return acc;
  }, {} as Record<string, Prosthesis[]>);

  const filteredProstheses = prostheses.filter(prosthesis =>
    prosthesis.patient_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prosthesis.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
    prosthesis.laboratory_name?.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
            <h2 className="text-3xl font-bold text-gray-900">Controle de Próteses - Kanban</h2>
            <p className="text-gray-600">Acompanhamento visual do status de produção</p>
          </div>
          <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
            <Plus className="h-5 w-5" />
            <span>Nova Prótese</span>
          </button>
        </div>

        {/* Busca */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por paciente, descrição ou laboratório..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
      </div>

      {/* Kanban Board */}
      <div className="grid grid-cols-1 lg:grid-cols-6 gap-6">
        {Object.entries(statusConfig).map(([status, config]) => {
          const Icon = config.icon;
          const prosthesesInStatus = groupedProstheses[status] || [];
          
          return (
            <div key={status} className="bg-white rounded-xl shadow-sm border border-gray-200">
              <div className={`p-4 border-b border-gray-200 ${config.color} rounded-t-xl`}>
                <div className="flex items-center space-x-2">
                  <Icon className="h-5 w-5" />
                  <h3 className="font-semibold">{config.label}</h3>
                  <span className="bg-white bg-opacity-50 px-2 py-1 rounded-full text-xs font-medium">
                    {prosthesesInStatus.length}
                  </span>
                </div>
              </div>
              
              <div className="p-4 space-y-3 min-h-96">
                {prosthesesInStatus.map((prosthesis) => (
                  <div key={prosthesis.id} className="bg-gray-50 p-4 rounded-lg border border-gray-200 hover:shadow-md transition-shadow">
                    <div className="mb-3">
                      <h4 className="font-medium text-gray-900 text-sm">{prosthesis.patient_name}</h4>
                      <p className="text-xs text-gray-600">{prosthesis.description}</p>
                    </div>
                    
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex justify-between">
                        <span>Dentes:</span>
                        <span>{prosthesis.teeth_involved.join(', ')}</span>
                      </div>
                      
                      {prosthesis.laboratory_name && (
                        <div className="flex justify-between">
                          <span>Lab:</span>
                          <span>{prosthesis.laboratory_name}</span>
                        </div>
                      )}
                      
                      <div className="flex justify-between">
                        <span>Pedido:</span>
                        <span>{formatDate(prosthesis.order_date)}</span>
                      </div>
                      
                      {prosthesis.expected_delivery && (
                        <div className="flex justify-between">
                          <span>Entrega:</span>
                          <span>{formatDate(prosthesis.expected_delivery)}</span>
                        </div>
                      )}
                      
                      {prosthesis.price && (
                        <div className="flex justify-between font-semibold text-green-600">
                          <span>Valor:</span>
                          <span>{formatCurrency(prosthesis.price)}</span>
                        </div>
                      )}
                    </div>
                    
                    {status !== 'installed' && (
                      <button
                        onClick={() => moveToNextStatus(prosthesis.id, prosthesis.status)}
                        className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white px-3 py-2 rounded text-xs flex items-center justify-center space-x-1 transition-colors"
                      >
                        <span>Avançar</span>
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                ))}
                
                {prosthesesInStatus.length === 0 && (
                  <div className="text-center py-8">
                    <Icon className="h-8 w-8 text-gray-300 mx-auto mb-2" />
                    <p className="text-gray-400 text-sm">Nenhuma prótese</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Próteses</h3>
          <p className="text-2xl font-bold text-gray-900">{prostheses.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Em Produção</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {prostheses.filter(p => p.status === 'in_production').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Prontas</h3>
          <p className="text-2xl font-bold text-green-600">
            {prostheses.filter(p => p.status === 'ready').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Valor Total</h3>
          <p className="text-2xl font-bold text-purple-600">
            {formatCurrency(prostheses.reduce((acc, p) => acc + (p.price || 0), 0))}
          </p>
        </div>
      </div>

    </div>
  );
}