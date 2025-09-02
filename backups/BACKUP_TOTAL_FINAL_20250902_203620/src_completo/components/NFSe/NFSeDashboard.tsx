import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  ExternalLink,
  Filter,
  Download
} from 'lucide-react';
import { createNFSeServiceEnterprise } from '@/services/NFSeService';
import { logger } from '@/lib/logger';

interface NFSeEmission {
  id: string;
  numeroNfse: string;
  dataEmissao: Date;
  valorServico: number;
  status: 'pending' | 'emitted' | 'error' | 'cancelled';
  engineUsado: string;
  municipiosCovered: number;
  autorizador?: string;
  linkVisualizacao?: string;
  patientName: string;
  errorMessage?: string;
}

interface DashboardMetrics {
  totalEmissions: number;
  emissionsThisMonth: number;
  successRate: number;
  avgResponseTime: number;
  meiEmissions: number;
  abrasfEmissions: number;
}

export default function NFSeDashboard() {
  const [emissions, setEmissions] = useState<NFSeEmission[]>([]);
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [engineFilter, setEngineFilter] = useState<string>('all');

  const tenantId = '00000000-0000-0000-0000-000000000001'; // Tenant modelo
  const nfseService = createNFSeServiceEnterprise(tenantId);

  useEffect(() => {
    loadDashboardData();
  }, [statusFilter, engineFilter]);

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      
      // Carregar emissões (mock data para demonstração)
      const mockEmissions: NFSeEmission[] = [
        {
          id: '1',
          numeroNfse: 'MEI20250131001',
          dataEmissao: new Date(),
          valorServico: 2500.00,
          status: 'emitted',
          engineUsado: 'MEI Federal',
          municipiosCovered: 5568,
          linkVisualizacao: 'https://mei.receita.fazenda.gov.br/nfse/view/MEI20250131001',
          patientName: 'João Silva',
        },
        {
          id: '2', 
          numeroNfse: 'ABRASF20250131002',
          dataEmissao: new Date(),
          valorServico: 15000.00,
          status: 'emitted',
          engineUsado: 'ABRASF',
          municipiosCovered: 800,
          autorizador: 'ginfes',
          linkVisualizacao: 'https://ginfes.com.br/nfse/view/ABRASF20250131002',
          patientName: 'Maria Santos',
        },
        {
          id: '3',
          numeroNfse: 'PEND20250131003',
          dataEmissao: new Date(),
          valorServico: 800.00,
          status: 'pending',
          engineUsado: 'MEI Federal',
          municipiosCovered: 5568,
          patientName: 'Pedro Costa',
        }
      ];

      // Aplicar filtros
      let filteredEmissions = mockEmissions;
      
      if (statusFilter !== 'all') {
        filteredEmissions = filteredEmissions.filter(e => e.status === statusFilter);
      }
      
      if (engineFilter !== 'all') {
        filteredEmissions = filteredEmissions.filter(e => 
          e.engineUsado.toLowerCase().includes(engineFilter.toLowerCase())
        );
      }

      setEmissions(filteredEmissions);

      // Mock metrics
      setMetrics({
        totalEmissions: 156,
        emissionsThisMonth: 23,
        successRate: 98.5,
        avgResponseTime: 2100,
        meiEmissions: 89,
        abrasfEmissions: 67
      });

    } catch (error) {
      logger.error('Error loading dashboard data', error as Error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'emitted':
        return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">Emitida</span>;
      case 'pending':
        return <span className="px-2 py-1 bg-yellow-100 text-yellow-800 rounded text-xs font-medium">Pendente</span>;
      case 'error':
        return <span className="px-2 py-1 bg-red-100 text-red-800 rounded text-xs font-medium">Erro</span>;
      case 'cancelled':
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">Cancelada</span>;
      default:
        return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">{status}</span>;
    }
  };

  const getEngineIcon = (engineUsado: string) => {
    if (engineUsado.includes('MEI')) {
      return <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">MEI Federal</span>;
    } else if (engineUsado.includes('ABRASF')) {
      return <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">ABRASF</span>;
    } else {
      return <span className="px-2 py-1 bg-gray-100 text-gray-800 rounded text-xs font-medium">Municipal</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Métricas */}
      {metrics && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Emissões</p>
                <p className="text-2xl font-bold">{metrics.totalEmissions}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Este Mês</p>
                <p className="text-2xl font-bold">{metrics.emissionsThisMonth}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Taxa Sucesso</p>
                <p className="text-2xl font-bold">{metrics.successRate}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Tempo Médio</p>
                <p className="text-2xl font-bold">{metrics.avgResponseTime}ms</p>
              </div>
              <Clock className="h-8 w-8 text-purple-600" />
            </div>
          </div>
        </div>
      )}

      {/* Filtros */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Filter className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Filtros</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Status</label>
            <select 
              value={statusFilter} 
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todos</option>
              <option value="emitted">Emitidas</option>
              <option value="pending">Pendentes</option>
              <option value="error">Com Erro</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Engine</label>
            <select 
              value={engineFilter} 
              onChange={(e) => setEngineFilter(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="all">Todos</option>
              <option value="mei">MEI Federal</option>
              <option value="abrasf">ABRASF</option>
              <option value="municipal">Municipal</option>
            </select>
          </div>
          
          <div className="flex items-end">
            <button 
              onClick={loadDashboardData} 
              className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50"
            >
              Atualizar Dados
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Emissões */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl font-semibold">Emissões Recentes</h2>
            <p className="text-gray-600">Histórico de emissões via sistema híbrido (MEI + ABRASF)</p>
          </div>
          <button className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 flex items-center gap-2">
            <Download className="h-4 w-4" />
            Exportar Relatório
          </button>
        </div>
        
        {loading ? (
          <div className="text-center py-8">Carregando emissões...</div>
        ) : emissions.length > 0 ? (
          <div className="space-y-3">
            {emissions.map((emission) => (
              <div key={emission.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="font-medium">{emission.numeroNfse}</span>
                    {getStatusBadge(emission.status)}
                    {getEngineIcon(emission.engineUsado)}
                  </div>
                  <div className="text-sm text-gray-600">
                    <span>{emission.patientName}</span>
                    <span className="mx-2">•</span>
                    <span>R$ {emission.valorServico.toFixed(2)}</span>
                    <span className="mx-2">•</span>
                    <span>{emission.dataEmissao.toLocaleDateString('pt-BR')}</span>
                  </div>
                  <div className="text-xs text-gray-500 mt-1">
                    Cobertura: {emission.municipiosCovered.toLocaleString()} municípios
                    {emission.autorizador && ` via ${emission.autorizador}`}
                  </div>
                </div>
                
                <div className="flex items-center gap-2">
                  {emission.linkVisualizacao && (
                    <button
                      onClick={() => window.open(emission.linkVisualizacao, '_blank')}
                      className="px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 flex items-center gap-1"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FileText className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>Nenhuma emissão encontrada</p>
            <p className="text-sm">As emissões aparecerão aqui conforme os pagamentos forem confirmados</p>
          </div>
        )}
      </div>
    </div>
  );
}
