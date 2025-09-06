import React, { useState } from 'react';
import { Settings, BarChart3, FileKey, FileText } from 'lucide-react';
import NFSeConfiguration from './NFSeConfiguration';
import NFSeDashboard from './NFSeDashboard';

export default function NFSePage() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabClass = (tabId: string) => `
    px-4 py-2 rounded-lg font-medium transition-all duration-200 ${
      activeTab === tabId
        ? 'bg-blue-600 text-white shadow-lg'
        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
    }
  `;

  return (
    <div className="space-y-6">
      {/* Header com status sistema */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">NFS-e Enterprise</h1>
          <p className="text-gray-600">Sistema híbrido nacional - MEI Federal + ABRASF</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
            PyNFe 0.6.0
          </span>
          <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
            5.568 Municípios
          </span>
          <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-sm font-medium">
            100% Brasil
          </span>
        </div>
      </div>

      {/* Tabs customizadas */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-1">
        <div className="flex space-x-1">
          <button
            onClick={() => setActiveTab('dashboard')}
            className={tabClass('dashboard')}
          >
            <BarChart3 className="h-4 w-4 inline mr-2" />
            Dashboard
          </button>
          <button
            onClick={() => setActiveTab('configuration')}
            className={tabClass('configuration')}
          >
            <Settings className="h-4 w-4 inline mr-2" />
            Configuração
          </button>
          <button
            onClick={() => setActiveTab('certificates')}
            className={tabClass('certificates')}
          >
            <FileKey className="h-4 w-4 inline mr-2" />
            Certificados
          </button>
          <button
            onClick={() => setActiveTab('emissions')}
            className={tabClass('emissions')}
          >
            <FileText className="h-4 w-4 inline mr-2" />
            Emissões
          </button>
        </div>
      </div>

      {/* Conteúdo das tabs */}
      <div className="min-h-[600px]">
        {activeTab === 'dashboard' && <NFSeDashboard />}
        {activeTab === 'configuration' && <NFSeConfiguration />}
        {activeTab === 'certificates' && <NFSeConfiguration />}
        {activeTab === 'emissions' && <NFSeDashboard />}
      </div>
    </div>
  );
}
