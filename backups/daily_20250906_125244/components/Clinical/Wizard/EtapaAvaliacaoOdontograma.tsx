import React, { useState, useEffect } from 'react';
import { CheckCircle, AlertTriangle, FileText, Calendar } from 'lucide-react';
import Odontogram from '../Odontogram';
import { FinancialService } from '../../../services/financialService';

interface OdontogramFinding {
  id: string;
  tooth_number: number;
  condition: string;
  surface?: string;
  treatment_description?: string;
  notes?: string;
  service_id?: string;
  date_recorded: string;
}

interface EtapaAvaliacaoOdontogramaProps {
  data: OdontogramFinding[];
  patientId: string;
  onComplete: (data: OdontogramFinding[]) => void;
}

export default function EtapaAvaliacaoOdontograma({ data, patientId, onComplete }: EtapaAvaliacaoOdontogramaProps) {
  const [findings, setFindings] = useState<OdontogramFinding[]>(data);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  useEffect(() => {
    const loadOdontogramData = async () => {
      if (!patientId) {
        setError('ID do paciente não fornecido');
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);
        
        // Carregar dados existentes do odontograma
        const odontogramData = await FinancialService.getOdontogramEntries(patientId);
        
        if (odontogramData && odontogramData.length > 0) {
          const formattedFindings: OdontogramFinding[] = odontogramData.map(entry => ({
            id: entry.id,
            tooth_number: entry.tooth_number,
            condition: entry.condition,
            surface: entry.surface || undefined,
            treatment_description: entry.treatment_description || undefined,
            notes: entry.notes || undefined,
            service_id: entry.service_id || undefined,
            date_recorded: entry.date_recorded || entry.created_at
          }));
          
          setFindings(formattedFindings);
          setIsDataLoaded(true);
        } else {
          // Se não há dados, inicializar com array vazio
          setFindings([]);
          setIsDataLoaded(true);
        }
      } catch (err) {
        console.error('Erro ao carregar dados do odontograma:', err);
        setError('Erro ao carregar dados do odontograma. Você pode prosseguir sem dados existentes.');
        setFindings([]);
        setIsDataLoaded(true);
      } finally {
        setLoading(false);
      }
    };

    loadOdontogramData();
  }, [patientId]);

  const handleContinue = () => {
    // Recarregar dados atualizados antes de prosseguir
    const reloadAndContinue = async () => {
      try {
        const updatedData = await FinancialService.getOdontogramEntries(patientId);
        const formattedFindings: OdontogramFinding[] = updatedData.map(entry => ({
          id: entry.id,
          tooth_number: entry.tooth_number,
          condition: entry.condition,
          surface: entry.surface || undefined,
          treatment_description: entry.treatment_description || undefined,
          notes: entry.notes || undefined,
          service_id: entry.service_id || undefined,
          date_recorded: entry.date_recorded || entry.created_at
        }));
        
        onComplete(formattedFindings);
      } catch (err) {
        console.error('Erro ao recarregar dados:', err);
        // Prosseguir com os dados atuais se houver erro
        onComplete(findings);
      }
    };

    reloadAndContinue();
  };

  const getFindingsSummary = () => {
    if (findings.length === 0) return null;

    const conditionCounts = findings.reduce((acc, finding) => {
      acc[finding.condition] = (acc[finding.condition] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return Object.entries(conditionCounts).map(([condition, count]) => ({
      condition,
      count
    }));
  };

  const summary = getFindingsSummary();

  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Avaliação Clínica via Odontograma
          </h3>
          <p className="text-gray-600">
            Carregando dados do odontograma...
          </p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-8">
          <div className="animate-pulse">
            <div className="h-8 bg-gray-200 rounded w-1/3 mb-4"></div>
            <div className="h-64 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2">
          Avaliação Clínica via Odontograma
        </h3>
        <p className="text-gray-600">
          Registre as condições encontradas no odontograma do paciente.
        </p>
      </div>

      {error && (
        <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
          <div className="flex items-start space-x-3">
            <AlertTriangle className="h-5 w-5 text-yellow-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-yellow-700 text-sm font-medium">Aviso</p>
              <p className="text-yellow-600 text-sm mt-1">{error}</p>
            </div>
          </div>
        </div>
      )}

      {isDataLoaded && (
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-md font-semibold text-gray-900">Odontograma Interativo</h4>
            <div className="flex items-center space-x-2 text-sm text-gray-600">
              <FileText className="h-4 w-4" />
              <span>{findings.length} registro(s) encontrado(s)</span>
            </div>
          </div>

          {/* Integração do componente Odontogram */}
          <Odontogram patientId={patientId} />
        </div>
      )}

      {/* Resumo dos achados */}
      {summary && summary.length > 0 && (
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
          <div className="flex items-start space-x-3">
            <CheckCircle className="h-5 w-5 text-blue-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-blue-900 font-medium mb-3">Resumo dos Achados Clínicos</h4>
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {summary.map(({ condition, count }) => (
                  <div key={condition} className="bg-white rounded-lg p-3 border border-blue-200">
                    <div className="text-sm font-medium text-gray-900">{condition}</div>
                    <div className="text-lg font-bold text-blue-600">{count} dente(s)</div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center space-x-2 text-sm text-blue-700">
                <Calendar className="h-4 w-4" />
                <span>Última atualização: {new Date().toLocaleDateString('pt-BR')}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Instruções para o usuário */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
        <h5 className="font-medium text-gray-900 mb-2">Instruções:</h5>
        <ul className="text-sm text-gray-600 space-y-1">
          <li>• Clique em qualquer dente para registrar ou editar condições</li>
          <li>• Use as superfícies específicas para registros detalhados</li>
          <li>• Associe procedimentos TUSS/CBHPM quando disponível</li>
          <li>• Todos os registros serão salvos automaticamente</li>
        </ul>
      </div>

      <div className="flex justify-between">
        <div className="text-sm text-gray-500">
          {findings.length > 0 ? (
            <span>✅ {findings.length} achado(s) registrado(s)</span>
          ) : (
            <span>ℹ️ Nenhum achado registrado ainda</span>
          )}
        </div>
        <button
          onClick={handleContinue}
          className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
        >
          <CheckCircle className="h-4 w-4" />
          <span>Continuar para Tratamentos</span>
        </button>
      </div>
    </div>
  );
}
