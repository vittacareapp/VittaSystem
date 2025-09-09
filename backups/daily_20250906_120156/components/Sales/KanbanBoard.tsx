import React, { useState, useEffect, useCallback } from 'react';
import { DragDropContext, Droppable, Draggable } from 'react-beautiful-dnd';
import { createQuoteService } from '@/services/QuoteService';
import { createAsaasService } from '@/services/AsaasService';
import { useAuth } from '@/contexts/AuthContext';
import { useLogger } from '@/lib/logger';
import { useErrorTracking } from '@/lib/errorTracking';
import { Calendar, Clock, DollarSign, User, AlertTriangle, Eye, CreditCard } from 'lucide-react';

interface KanbanBoardProps {
  className?: string;
  onQuoteSelect?: (quoteId: string) => void;
}

interface QuoteCard {
  id: string;
  planNumber: string;
  patientName: string;
  totalValue: number;
  createdAt: Date;
  professionalName: string;
  lastActivity: string;
  status: string;
  daysInPipeline: number;
  isExpired: boolean;
  hasNotes: boolean;
}

interface KanbanColumn {
  id: string;
  title: string;
  status: string;
  color: string;
  cards: QuoteCard[];
  count: number;
  totalValue: number;
}

interface KanbanMetrics {
  totalValue: number;
  conversionRate: number;
  averageTimeToClose: number;
  totalQuotes: number;
}

const KanbanBoard: React.FC<KanbanBoardProps> = ({ className, onQuoteSelect }) => {
  const { user } = useAuth();
  const logger = useLogger('KanbanBoard');
  const { captureError } = useErrorTracking('KanbanBoard');
  
  const [columns, setColumns] = useState<KanbanColumn[]>([]);
  const [loading, setLoading] = useState(true);
  const [metrics, setMetrics] = useState<KanbanMetrics>({
    totalValue: 0,
    conversionRate: 0,
    averageTimeToClose: 0,
    totalQuotes: 0
  });
  const [selectedQuote, setSelectedQuote] = useState<string | null>(null);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  
  // Services
  const quoteService = createQuoteService(user?.user_metadata?.tenant_id || '00000000-0000-0000-0000-000000000001');
  const asaasService = createAsaasService(user?.user_metadata?.tenant_id || '00000000-0000-0000-0000-000000000001');
  
  /**
   * Carregar dados do kanban
   */
  const loadKanbanData = useCallback(async () => {
    try {
      setLoading(true);
      logger.info('Loading kanban data');
      
      const start = performance.now();
      const { columns: kanbanColumns, quotes, metrics: kanbanMetrics } = await quoteService.getKanbanData();
      const duration = performance.now() - start;
      
      logger.performance('loadKanbanData', duration);
      
      // Transformar dados para formato do componente
      const columnsWithCards: KanbanColumn[] = kanbanColumns.map(column => ({
        ...column,
        cards: quotes
          .filter(quote => quote.status === column.status)
          .map(quote => ({
            id: quote.id,
            planNumber: quote.planNumber,
            patientName: quote.patient?.fullName || 'Paciente não encontrado',
            totalValue: quote.totalValue,
            createdAt: new Date(quote.createdAt),
            professionalName: quote.dentist?.fullName || 'Profissional não encontrado',
            lastActivity: getLastActivity(quote),
            status: quote.status,
            daysInPipeline: quote.daysInPipeline,
            isExpired: quote.isExpired,
            hasNotes: !!quote.notes
          }))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime()) // Mais recentes primeiro
      }));
      
      setColumns(columnsWithCards);
      setMetrics(kanbanMetrics);
      
      logger.info('Kanban data loaded successfully', {
        totalQuotes: kanbanMetrics.totalQuotes,
        totalValue: kanbanMetrics.totalValue,
        conversionRate: kanbanMetrics.conversionRate
      });
      
    } catch (error) {
      logger.error('Error loading kanban data', error as Error);
      captureError(error as Error, { operation: 'loadKanbanData' });
    } finally {
      setLoading(false);
    }
  }, [quoteService, logger]);
  
  useEffect(() => {
    loadKanbanData();
  }, [loadKanbanData]);
  
  /**
   * Obter última atividade de um orçamento
   */
  const getLastActivity = (quote: any): string => {
    if (quote.respondedAt) {
      return `Respondido em ${new Date(quote.respondedAt).toLocaleDateString('pt-BR')}`;
    }
    if (quote.sentAt) {
      return `Enviado em ${new Date(quote.sentAt).toLocaleDateString('pt-BR')}`;
    }
    return `Criado em ${new Date(quote.createdAt).toLocaleDateString('pt-BR')}`;
  };
  
  /**
   * Lidar com drag and drop
   */
  const handleDragEnd = async (result: any) => {
    const { destination, source, draggableId } = result;
    
    // Validações básicas
    if (!destination) return;
    if (destination.droppableId === source.droppableId && destination.index === source.index) return;
    
    try {
      logger.info('Processing drag and drop', {
        quoteId: draggableId,
        fromStatus: source.droppableId,
        toStatus: destination.droppableId
      });
      
      // Atualizar estado local imediatamente para UX responsiva
      const newColumns = [...columns];
      const sourceColumn = newColumns.find(col => col.id === source.droppableId);
      const destColumn = newColumns.find(col => col.id === destination.droppableId);
      
      if (!sourceColumn || !destColumn) return;
      
      const draggedCard = sourceColumn.cards[source.index];
      
      // Remover da coluna origem
      sourceColumn.cards.splice(source.index, 1);
      
      // Adicionar na coluna destino
      destColumn.cards.splice(destination.index, 0, {
        ...draggedCard,
        status: destColumn.status
      });
      
      // Atualizar contadores
      sourceColumn.count = sourceColumn.cards.length;
      destColumn.count = destColumn.cards.length;
      
      // Recalcular valores
      sourceColumn.totalValue = sourceColumn.cards.reduce((sum, card) => sum + card.totalValue, 0);
      destColumn.totalValue = destColumn.cards.reduce((sum, card) => sum + card.totalValue, 0);
      
      setColumns(newColumns);
      
      // Atualizar no backend
      await quoteService.updateQuoteStatus(
        draggableId, 
        destColumn.status as any, 
        user?.id || undefined
      );
      
      logger.info('Drag and drop completed successfully', {
        quoteId: draggableId,
        newStatus: destColumn.status
      });
      
      // Recarregar dados para sincronizar métricas
      setTimeout(() => loadKanbanData(), 1000);
      
    } catch (error) {
      logger.error('Error in drag and drop', error as Error);
      captureError(error as Error, { 
        operation: 'handleDragEnd',
        metadata: { draggableId, source, destination }
      });
      
      // Reverter mudança em caso de erro
      await loadKanbanData();
      alert('Erro ao mover orçamento. Tente novamente.');
    }
  };
  
  /**
   * Abrir modal de cobrança
   */
  const handleGeneratePayment = (quoteId: string) => {
    setSelectedQuote(quoteId);
    setShowPaymentModal(true);
  };
  
  /**
   * Formatar valor em reais
   */
  const formatCurrency = (value: number): string => {
    return value.toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      minimumFractionDigits: 2
    });
  };
  
  /**
   * Loading state
   */
  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Carregando funil de vendas...</p>
        </div>
      </div>
    );
  }
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Métricas do Funil */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total em Negociação</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(metrics.totalValue)}
              </p>
            </div>
            <DollarSign className="h-8 w-8 text-blue-500" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Conversão</p>
              <p className="text-2xl font-bold text-green-600">
                {metrics.conversionRate.toFixed(1)}%
              </p>
            </div>
            <Calendar className="h-8 w-8 text-green-500" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Tempo Médio</p>
              <p className="text-2xl font-bold text-purple-600">
                {metrics.averageTimeToClose} dias
              </p>
            </div>
            <Clock className="h-8 w-8 text-purple-500" />
          </div>
        </div>
        
        <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Orçamentos</p>
              <p className="text-2xl font-bold text-gray-800">
                {metrics.totalQuotes}
              </p>
            </div>
            <User className="h-8 w-8 text-gray-500" />
          </div>
        </div>
      </div>
      
      {/* Kanban Board */}
      <div className="bg-gray-50 rounded-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">Funil de Vendas</h2>
          <button
            onClick={loadKanbanData}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
          >
            Atualizar
          </button>
        </div>
        
        <DragDropContext onDragEnd={handleDragEnd}>
          <div className="flex gap-6 overflow-x-auto pb-4" style={{ minHeight: '500px' }}>
            {columns.map(column => (
              <div key={column.id} className="min-w-80 flex-shrink-0">
                {/* Header da Coluna */}
                <div className={`${column.color} rounded-lg p-4 mb-4`}>
                  <div className="flex justify-between items-center">
                    <h3 className="font-semibold text-gray-800">{column.title}</h3>
                    <div className="flex flex-col items-end">
                      <span className="px-2 py-1 text-sm font-medium bg-white rounded-full text-gray-700">
                        {column.count}
                      </span>
                      {column.totalValue > 0 && (
                        <span className="text-xs text-gray-600 mt-1">
                          {formatCurrency(column.totalValue)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Cards da Coluna */}
                <Droppable droppableId={column.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`space-y-3 min-h-96 ${
                        snapshot.isDraggingOver ? 'bg-blue-50 rounded-lg' : ''
                      } transition-colors duration-200 p-2`}
                    >
                      {column.cards.map((card, index) => (
                        <Draggable key={card.id} draggableId={card.id} index={index}>
                          {(provided, snapshot) => (
                            <div
                              ref={provided.innerRef}
                              {...provided.draggableProps}
                              {...provided.dragHandleProps}
                              className={`bg-white rounded-lg shadow-sm border border-gray-200 cursor-move ${
                                snapshot.isDragging ? 'shadow-lg rotate-1 scale-105' : 'hover:shadow-md'
                              } transition-all duration-200`}
                            >
                              {/* Card Content */}
                              <div className="p-4">
                                {/* Header do Card */}
                                <div className="flex justify-between items-start mb-2">
                                  <h4 className="font-medium text-gray-800 text-sm leading-tight">
                                    {card.patientName}
                                  </h4>
                                  <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                    #{card.planNumber}
                                  </span>
                                </div>
                                
                                {/* Valor */}
                                <div className="flex justify-between items-center mb-3">
                                  <span className="text-lg font-bold text-green-600">
                                    {formatCurrency(card.totalValue)}
                                  </span>
                                  
                                  {/* Indicators */}
                                  <div className="flex gap-1">
                                    {card.isExpired && (
                                      <AlertTriangle className="h-4 w-4 text-red-500" title="Orçamento expirado" />
                                    )}
                                    {card.hasNotes && (
                                      <Eye className="h-4 w-4 text-blue-500" title="Tem observações" />
                                    )}
                                    {card.daysInPipeline > 7 && (
                                      <Clock className="h-4 w-4 text-yellow-500" title="Mais de 7 dias" />
                                    )}
                                  </div>
                                </div>
                                
                                {/* Detalhes */}
                                <div className="text-xs text-gray-500 space-y-1 mb-3">
                                  <div className="flex items-center gap-1">
                                    <User className="h-3 w-3" />
                                    Dr(a). {card.professionalName}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Clock className="h-3 w-3" />
                                    {card.lastActivity}
                                  </div>
                                  <div className="flex items-center gap-1">
                                    <Calendar className="h-3 w-3" />
                                    {card.daysInPipeline} dias no funil
                                  </div>
                                </div>
                                
                                {/* Action Buttons */}
                                <div className="flex gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      onQuoteSelect?.(card.id);
                                    }}
                                    className="flex-1 text-xs px-3 py-2 bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors"
                                  >
                                    Ver Detalhes
                                  </button>
                                  
                                  {card.status === 'approved' && (
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleGeneratePayment(card.id);
                                      }}
                                      className="flex-1 text-xs px-3 py-2 bg-green-100 text-green-700 rounded hover:bg-green-200 transition-colors flex items-center justify-center gap-1"
                                    >
                                      <CreditCard className="h-3 w-3" />
                                      Cobrar
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )}
                        </Draggable>
                      ))}
                      {provided.placeholder}
                      
                      {/* Empty state */}
                      {column.cards.length === 0 && (
                        <div className="bg-gray-100 border-2 border-dashed border-gray-300 rounded-lg p-8 text-center">
                          <p className="text-gray-500 text-sm">
                            Nenhum orçamento em {column.title.toLowerCase()}
                          </p>
                        </div>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
          </div>
        </DragDropContext>
      </div>
      
      {/* Modal de Cobrança (placeholder) */}
      {showPaymentModal && selectedQuote && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-lg font-semibold">Gerar Cobrança</h3>
              <button
                onClick={() => setShowPaymentModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
            
            <p className="text-gray-600 mb-4">
              Funcionalidade de cobrança será implementada na integração com ASAAS.
            </p>
            
            <div className="space-y-2">
              <button className="w-full bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700">
                💳 PIX
              </button>
              <button className="w-full bg-orange-600 text-white py-2 px-4 rounded-md hover:bg-orange-700">
                📄 Boleto
              </button>
              <button className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700">
                💳 Cartão de Crédito
              </button>
            </div>
            
            <button
              onClick={() => setShowPaymentModal(false)}
              className="w-full mt-4 bg-gray-300 text-gray-700 py-2 px-4 rounded-md hover:bg-gray-400"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}
      
      {/* Loading overlay durante atualizações */}
      {loading && (
        <div className="fixed inset-0 bg-black bg-opacity-25 flex items-center justify-center z-40">
          <div className="bg-white rounded-lg p-4 shadow-lg">
            <div className="flex items-center gap-3">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
              <span className="text-gray-700">Atualizando funil...</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default KanbanBoard;
