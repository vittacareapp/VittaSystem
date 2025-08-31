import React, { useState } from 'react';
import { TrendingUp, DollarSign, FileText, BarChart3 } from 'lucide-react';
import KanbanBoard from './KanbanBoard';
import NFSePage from '../NFSe/NFSePage';
import Sales from './Sales'; // Componente original de vendas

export default function SalesPage() {
  const [activeTab, setActiveTab] = useState('kanban');

  const tabClass = (tabId: string) => `
    px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
      activeTab === tabId
        ? 'bg-blue-600 text-white shadow-lg'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }
  `;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Vendas & NFS-e</h1>
          <p className="text-gray-600">Gestão comercial completa com emissão fiscal automática</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            ASAAS Ativo
          </span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            NFS-e Nacional
          </span>
        </div>
      </div>

      {/* Tabs customizadas */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('kanban')}
            className={tabClass('kanban')}
          >
            <BarChart3 className="h-4 w-4 inline mr-2" />
            Funil de Vendas
          </button>
          <button
            onClick={() => setActiveTab('nfse')}
            className={tabClass('nfse')}
          >
            <FileText className="h-4 w-4 inline mr-2" />
            NFS-e Enterprise
          </button>
          <button
            onClick={() => setActiveTab('sales')}
            className={tabClass('sales')}
          >
            <DollarSign className="h-4 w-4 inline mr-2" />
            Vendas
          </button>
          <button
            onClick={() => setActiveTab('analytics')}
            className={tabClass('analytics')}
          >
            <TrendingUp className="h-4 w-4 inline mr-2" />
            Analytics
          </button>
        </div>
      </div>

      {/* Conteúdo das tabs */}
      <div className="min-h-[600px]">
        {activeTab === 'kanban' && <KanbanBoard />}
        {activeTab === 'nfse' && <NFSePage />}
        {activeTab === 'sales' && <Sales />}
        {activeTab === 'analytics' && (
          <div className="text-center py-12 text-gray-500 bg-white rounded-lg border border-gray-200">
            <TrendingUp className="h-16 w-16 mx-auto mb-4 text-gray-300" />
            <h3 className="text-lg font-medium mb-2">Analytics em Desenvolvimento</h3>
            <p>Métricas avançadas de vendas e NFS-e serão implementadas na Sprint 3</p>
          </div>
        )}
      </div>
    </div>
  );
}
