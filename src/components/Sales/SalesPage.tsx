import React, { useState } from 'react';
import KanbanBoard from './KanbanBoard';
import { useLogger } from '@/lib/logger';
import { BarChart3, Filter, Plus, Download, Settings } from 'lucide-react';

const SalesPage: React.FC = () => {
  const logger = useLogger('SalesPage');
  const [selectedView, setSelectedView] = useState<'kanban' | 'list' | 'analytics'>('kanban');
  const [selectedQuote, setSelectedQuote] = useState<string | null>(null);
  
  React.useEffect(() => {
    logger.info('Sales page loaded', { view: selectedView });
  }, [selectedView, logger]);
  
  const handleQuoteSelect = (quoteId: string) => {
    setSelectedQuote(quoteId);
    logger.info('Quote selected', { quoteId });
    // TODO: Abrir modal de detalhes do orçamento
  };
  
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header da Página */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Vendas & Orçamentos</h1>
              <p className="text-gray-600 mt-1">Gerencie seu funil de vendas e orçamentos</p>
            </div>
            
            {/* Ações do Header */}
            <div className="flex items-center gap-3">
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Filter className="h-4 w-4 mr-2" />
                Filtros
              </button>
              
              <button className="inline-flex items-center px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </button>
              
              <button className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Novo Orçamento
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Tabs de Visualização */}
      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            <button
              onClick={() => setSelectedView('kanban')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                selectedView === 'kanban'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📋 Kanban Board
            </button>
            
            <button
              onClick={() => setSelectedView('list')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                selectedView === 'list'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📄 Lista
            </button>
            
            <button
              onClick={() => setSelectedView('analytics')}
              className={`py-4 px-1 border-b-2 font-medium text-sm ${
                selectedView === 'analytics'
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              📊 Analytics
            </button>
          </nav>
        </div>
      </div>
      
      {/* Conteúdo Principal */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {selectedView === 'kanban' && (
          <KanbanBoard 
            onQuoteSelect={handleQuoteSelect}
            className="w-full"
          />
        )}
        
        {selectedView === 'list' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Visualização em Lista</h3>
            <p className="text-gray-600">
              A visualização em lista será implementada na Sprint 6 (refinamentos).
            </p>
          </div>
        )}
        
        {selectedView === 'analytics' && (
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Analytics Avançados</h3>
            <p className="text-gray-600">
              Relatórios detalhados serão implementados na Sprint 5 (SPED + Relatórios).
            </p>
          </div>
        )}
      </div>
      
      {/* Modal de Detalhes do Orçamento (placeholder) */}
      {selectedQuote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold">Detalhes do Orçamento</h3>
              <button
                onClick={() => setSelectedQuote(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800">
                  <Settings className="h-4 w-4 inline mr-2" />
                  <strong>Sprint 1 - Placeholder:</strong> Detalhes completos do orçamento serão implementados na Sprint 2 junto com geração de contratos.
                </p>
              </div>
              
              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setSelectedQuote(null)}
                  className="px-4 py-2 border border-gray-300 text-gray-700 rounded-md hover:bg-gray-50"
                >
                  Fechar
                </button>
                <button
                  onClick={() => {
                    // TODO: Implementar ações do orçamento
                    logger.info('Quote action triggered', { quoteId: selectedQuote });
                  }}
                  className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                >
                  Gerar Contrato
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SalesPage;
