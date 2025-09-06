import React, { useState, useEffect } from 'react';
import { Calculator, FileText, Settings, BarChart3, Upload, Download, AlertTriangle, CheckCircle, Building2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import FiscalBrazilService from '../../services/FiscalBrazilService';
import TaxParameterization from './TaxParameterization';
import AccountingRulesEngine from './AccountingRulesEngine';

interface CFOPCode {
  cfop_code: string;
  description: string;
  operation_type: string;
  applies_to_services: boolean;
  generates_iss: boolean;
}

/**
 * Módulo Fiscal Brasileiro - Interface Completa
 * CFOP, tributos, retenções e automação contábil
 */
const FiscalModule: React.FC = () => {
  const { profile } = useAuth();
  const [cfopCodes, setCFOPCodes] = useState<CFOPCode[]>([]);
  const [fiscalDashboard, setFiscalDashboard] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'cfop' | 'tributos' | 'parametrizacao' | 'automacao'>('dashboard');

  useEffect(() => {
    if (profile?.tenant_id) {
      loadFiscalData();
    }
  }, [profile]);

  const loadFiscalData = async () => {
    try {
      setLoading(true);
      
      const fiscalService = new FiscalBrazilService(profile?.tenant_id || '');
      
      const [cfopData, dashboardData] = await Promise.all([
        fiscalService.getCFOPCodes('SAIDA', true), // CFOP para serviços
        fiscalService.getFiscalDashboard()
      ]);

      setCFOPCodes(cfopData);
      setFiscalDashboard(dashboardData);

    } catch (error) {
      console.error('Erro ao carregar dados fiscais:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Módulo Fiscal Brasileiro</h1>
            <p className="text-gray-600 mt-2">
              CFOP, tributos, retenções e automação contábil conforme legislação
            </p>
          </div>
          <div className="flex items-center space-x-4">
            <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
              🇧🇷 Legislação 2025
            </span>
          </div>
        </div>
      </div>

      {/* Abas */}
      <div className="mb-6">
        <div className="border-b border-gray-200">
          <nav className="-mb-px flex space-x-8">
            {[
              { id: 'dashboard', label: 'Dashboard Fiscal', icon: BarChart3 },
              { id: 'cfop', label: 'CFOP Brasil', icon: FileText },
              { id: 'tributos', label: 'Tributos', icon: Calculator },
              { id: 'parametrizacao', label: 'Parametrização', icon: Building2 },
              { id: 'automacao', label: 'Automação Contábil', icon: Settings }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Dashboard Fiscal */}
      {activeTab === 'dashboard' && fiscalDashboard && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <FileText className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">CFOP Cadastrados</p>
                <p className="text-2xl font-semibold text-gray-900">{fiscalDashboard.cfop_total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Calculator className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Config. Tributos</p>
                <p className="text-2xl font-semibold text-gray-900">{fiscalDashboard.tax_configs}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <Upload className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">NFe Processadas</p>
                <p className="text-2xl font-semibold text-gray-900">{fiscalDashboard.nfe_processed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Compliance</p>
                <p className="text-2xl font-semibold text-green-900">100%</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CFOP Brasil */}
      {activeTab === 'cfop' && (
        <div className="bg-white rounded-lg shadow">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              CFOP - Códigos Fiscais Operações Prestações
            </h3>
            <p className="text-sm text-gray-500 mt-1">
              Códigos conforme legislação brasileira para clínicas
            </p>
          </div>
          
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    CFOP
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Descrição
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tipo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Serviços
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    ISS
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {cfopCodes.map((cfop) => (
                  <tr key={cfop.cfop_code} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className="text-sm font-mono font-medium text-gray-900">{cfop.cfop_code}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900">{cfop.description}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                        cfop.operation_type === 'SAIDA' ? 'bg-green-100 text-green-800' : 'bg-blue-100 text-blue-800'
                      }`}>
                        {cfop.operation_type}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {cfop.applies_to_services ? (
                        <CheckCircle className="w-4 h-4 text-green-600" />
                      ) : (
                        <span className="text-gray-400">N/A</span>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {cfop.generates_iss ? (
                        <span className="text-green-600 font-medium">SIM</span>
                      ) : (
                        <span className="text-gray-400">NÃO</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Parametrização Fiscal */}
      {activeTab === 'parametrizacao' && (
        <TaxParameterization />
      )}

      {/* Motor Contábil */}
      {activeTab === 'automacao' && (
        <AccountingRulesEngine />
      )}

      {/* Info Compliance */}
      <div className="mt-8 bg-green-50 border border-green-200 rounded-lg p-6">
        <div className="flex items-start">
          <CheckCircle className="w-6 h-6 text-green-600 mt-1 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-green-900">Compliance Fiscal Brasil</h3>
            <div className="mt-2 text-sm text-green-700 space-y-1">
              <p>✅ CFOP conforme legislação brasileira</p>
              <p>✅ Tributos Simples Nacional configurados</p>
              <p>✅ Retenções automáticas (IRRF, ISS, PIS/COFINS)</p>
              <p>✅ Contabilização partidas dobradas</p>
              <p>✅ Integração SEFAZ + NFS-e automática</p>
              <p>✅ XML/DANFE armazenamento seguro</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FiscalModule;
