// Result Center Manager - Multi-tenant Enterprise
// Complete CRUD management for result centers and cost centers
// Created for VittaCare Sprint Estrutura Financeira - Fase 1

import React, { useState, useEffect, useCallback } from 'react';
import {
  Plus,
  Search,
  Filter,
  Edit,
  Trash2,
  Building2,
  TrendingUp,
  DollarSign,
  Users,
  Target,
  AlertCircle,
  MoreHorizontal,
  Eye,
  Settings,
  BarChart3
} from 'lucide-react';
import { resultCenterService } from '../../services/resultCenterService';
import type {
  ResultCenter,
  ResultCenterFilters,
  ResultCenterSpecialty
} from '../../types/resultCenter';

interface ResultCenterManagerProps {
  userId: string;
  tenantId: string;
  className?: string;
}

export const ResultCenterManager: React.FC<ResultCenterManagerProps> = ({
  userId,
  tenantId,
  className = ''
}) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [resultCenters, setResultCenters] = useState<ResultCenter[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  
  // UI States
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState<ResultCenterFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedCenter, setSelectedCenter] = useState<ResultCenter | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<string | null>(null);
  
  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    loadResultCenters();
  }, [filters, searchTerm, currentPage]);

  const loadResultCenters = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const searchFilters = {
        ...filters,
        search_term: searchTerm || undefined
      };

      const { data, count } = await resultCenterService.getResultCenters(
        searchFilters,
        userId,
        tenantId,
        itemsPerPage,
        (currentPage - 1) * itemsPerPage
      );

      setResultCenters(data);
      setTotalCount(count);
    } catch (err) {
      console.error('Error loading result centers:', err);
      setError(err instanceof Error ? err.message : 'Erro ao carregar centros de resultado');
    } finally {
      setLoading(false);
    }
  }, [userId, tenantId, filters, searchTerm, currentPage]);

  const handleDelete = async (id: string) => {
    try {
      await resultCenterService.deleteResultCenter(id, userId, tenantId);
      await loadResultCenters();
      setShowDeleteConfirm(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir centro de resultado');
    }
  };

  const getSpecialtyColor = (specialty: ResultCenterSpecialty): string => {
    const colors = {
      odontologia: 'bg-blue-100 text-blue-800',
      medicina: 'bg-green-100 text-green-800',
      fisioterapia: 'bg-purple-100 text-purple-800',
      fonoaudiologia: 'bg-yellow-100 text-yellow-800',
      radiologia: 'bg-red-100 text-red-800'
    };
    return colors[specialty] || 'bg-gray-100 text-gray-800';
  };

  const getSpecialtyLabel = (specialty: ResultCenterSpecialty): string => {
    const labels = {
      odontologia: 'Odontologia',
      medicina: 'Medicina',
      fisioterapia: 'Fisioterapia',
      fonoaudiologia: 'Fonoaudiologia',
      radiologia: 'Radiologia'
    };
    return labels[specialty] || specialty;
  };

  const formatCurrency = (value?: number): string => {
    if (!value) return 'N/A';
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  const totalPages = Math.ceil(totalCount / itemsPerPage);

  if (loading && resultCenters.length === 0) {
    return (
      <div className={`p-6 ${className}`}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={`p-6 space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Centros de Resultado</h1>
          <p className="text-gray-600 mt-1">
            Gerencie centros de custo e resultado para análise financeira detalhada
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`px-4 py-2 rounded-lg transition-colors flex items-center ${
              showFilters ? 'bg-blue-100 text-blue-700' : 'border border-gray-300 hover:bg-gray-50'
            }`}
          >
            <Filter className="h-4 w-4 mr-2" />
            Filtros
          </button>
          
          <button
            onClick={() => {
              setSelectedCenter(null);
              setShowForm(true);
            }}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors flex items-center"
          >
            <Plus className="h-4 w-4 mr-2" />
            Novo Centro
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4">
          <div className="flex items-center">
            <AlertCircle className="h-5 w-5 text-red-400 mr-2" />
            <span className="text-red-800">{error}</span>
          </div>
        </div>
      )}

      {/* Filters Panel */}
      {showFilters && (
        <div className="bg-white rounded-lg shadow-sm border p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Filtros</h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Especialidade
              </label>
              <select
                value={filters.specialty || ''}
                onChange={(e) => setFilters({...filters, specialty: e.target.value || undefined})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Todas</option>
                <option value="odontologia">Odontologia</option>
                <option value="medicina">Medicina</option>
                <option value="fisioterapia">Fisioterapia</option>
                <option value="fonoaudiologia">Fonoaudiologia</option>
                <option value="radiologia">Radiologia</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Status
              </label>
              <select
                value={filters.active !== undefined ? filters.active.toString() : ''}
                onChange={(e) => setFilters({...filters, active: e.target.value ? e.target.value === 'true' : undefined})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Todos</option>
                <option value="true">Ativo</option>
                <option value="false">Inativo</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Centro de Custo
              </label>
              <select
                value={filters.is_cost_center !== undefined ? filters.is_cost_center.toString() : ''}
                onChange={(e) => setFilters({...filters, is_cost_center: e.target.value ? e.target.value === 'true' : undefined})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Todos</option>
                <option value="true">Sim</option>
                <option value="false">Não</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Centro de Lucro
              </label>
              <select
                value={filters.is_profit_center !== undefined ? filters.is_profit_center.toString() : ''}
                onChange={(e) => setFilters({...filters, is_profit_center: e.target.value ? e.target.value === 'true' : undefined})}
                className="w-full border border-gray-300 rounded-lg px-3 py-2"
              >
                <option value="">Todos</option>
                <option value="true">Sim</option>
                <option value="false">Não</option>
              </select>
            </div>
            
            <div className="flex items-end">
              <button
                onClick={() => {
                  setFilters({});
                  setCurrentPage(1);
                }}
                className="w-full border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg transition-colors"
              >
                Limpar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
        <input
          type="text"
          placeholder="Buscar por nome, código ou descrição..."
          value={searchTerm}
          onChange={(e) => {
            setSearchTerm(e.target.value);
            setCurrentPage(1);
          }}
          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {/* Results Count */}
      <div className="flex justify-between items-center text-sm text-gray-600">
        <span>
          {totalCount > 0 ? (
            <>Exibindo {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, totalCount)} de {totalCount} centros</>
          ) : (
            'Nenhum centro encontrado'
          )}
        </span>
        {totalPages > 1 && (
          <span>
            Página {currentPage} de {totalPages}
          </span>
        )}
      </div>

      {/* Result Centers Grid */}
      {resultCenters.length === 0 ? (
        <div className="text-center py-12">
          <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            {searchTerm || Object.keys(filters).length > 0 
              ? 'Nenhum centro encontrado' 
              : 'Nenhum centro cadastrado'
            }
          </h3>
          <p className="text-gray-500 mb-4">
            {searchTerm || Object.keys(filters).length > 0
              ? 'Tente ajustar os filtros de busca'
              : 'Comece criando seu primeiro centro de resultado'
            }
          </p>
          {(!searchTerm && Object.keys(filters).length === 0) && (
            <button
              onClick={() => {
                setSelectedCenter(null);
                setShowForm(true);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors inline-flex items-center"
            >
              <Plus className="h-5 w-5 mr-2" />
              Criar Primeiro Centro
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {resultCenters.map((center) => (
            <div
              key={center.id}
              className="bg-white rounded-lg shadow-sm border hover:shadow-md transition-shadow p-6"
            >
              {/* Header */}
              <div className="flex justify-between items-start mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-lg font-semibold text-gray-900 truncate">
                      {center.name}
                    </h3>
                    {!center.active && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded">
                        Inativo
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-mono text-gray-500">
                      {center.code}
                    </span>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSpecialtyColor(center.specialty)}`}>
                      {getSpecialtyLabel(center.specialty)}
                    </span>
                  </div>
                </div>
                
                <div className="relative ml-2">
                  <button className="p-2 hover:bg-gray-100 rounded-lg">
                    <MoreHorizontal className="h-4 w-4 text-gray-500" />
                  </button>
                </div>
              </div>

              {/* Description */}
              {center.description && (
                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {center.description}
                </p>
              )}

              {/* Metrics */}
              <div className="space-y-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-600">
                    <Target className="h-4 w-4 mr-2" />
                    Meta Margem
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {center.profit_margin_target ? `${center.profit_margin_target}%` : 'N/A'}
                  </span>
                </div>
                
                <div className="flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-600">
                    <Users className="h-4 w-4 mr-2" />
                    Responsável
                  </div>
                  <span className="text-sm font-medium text-gray-900">
                    {center.manager?.first_name && center.manager?.last_name 
                      ? `${center.manager.first_name} ${center.manager.last_name}`
                      : 'Não definido'
                    }
                  </span>
                </div>
              </div>

              {/* Center Types */}
              <div className="flex gap-2 mb-4">
                {center.is_cost_center && (
                  <span className="px-2 py-1 bg-red-100 text-red-700 text-xs rounded">
                    Centro Custo
                  </span>
                )}
                {center.is_profit_center && (
                  <span className="px-2 py-1 bg-green-100 text-green-700 text-xs rounded">
                    Centro Lucro
                  </span>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-4 border-t border-gray-100">
                <button
                  onClick={() => {
                    setSelectedCenter(center);
                    // Open metrics view
                  }}
                  className="flex-1 flex items-center justify-center px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Métricas
                </button>
                
                <button
                  onClick={() => {
                    setSelectedCenter(center);
                    setShowForm(true);
                  }}
                  className="flex-1 flex items-center justify-center px-3 py-2 text-sm text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Editar
                </button>
                
                <button
                  onClick={() => setShowDeleteConfirm(center.id)}
                  className="flex items-center justify-center px-3 py-2 text-sm text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center items-center space-x-4 pt-6">
          <button
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Anterior
          </button>
          
          <div className="flex items-center space-x-2">
            {[...Array(Math.min(5, totalPages))].map((_, index) => {
              const pageNumber = currentPage - 2 + index;
              if (pageNumber < 1 || pageNumber > totalPages) return null;
              
              return (
                <button
                  key={pageNumber}
                  onClick={() => setCurrentPage(pageNumber)}
                  className={`px-3 py-2 rounded-lg ${
                    currentPage === pageNumber
                      ? 'bg-blue-600 text-white'
                      : 'border border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  {pageNumber}
                </button>
              );
            })}
          </div>
          
          <button
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Próximo
          </button>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full p-6">
            <div className="flex items-center mb-4">
              <AlertCircle className="h-6 w-6 text-red-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">
                Confirmar Exclusão
              </h3>
            </div>
            
            <p className="text-gray-600 mb-6">
              Tem certeza que deseja excluir este centro de resultado? Esta ação não pode ser desfeita.
            </p>
            
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={() => handleDelete(showDeleteConfirm)}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
