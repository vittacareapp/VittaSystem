import React, { useState, useEffect } from 'react';
import { Upload, FileKey, Shield, MapPin, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { createNFSeServiceEnterprise } from '@/services/NFSeService';
import { logger } from '@/lib/logger';

interface CertificateInfo {
  id: string;
  type: 'A1' | 'A3';
  serial: string;
  validUntil: Date;
  ownerCnpj: string;
  status: 'active' | 'expired' | 'revoked';
  daysUntilExpiry: number;
}

interface SystemCoverage {
  totalMunicipios: number;
  coberturaMei: number;
  coberturaAbrasf: number;
  autorizadores: any[];
}

export default function NFSeConfiguration() {
  const [certificates, setCertificates] = useState<CertificateInfo[]>([]);
  const [systemCoverage, setSystemCoverage] = useState<SystemCoverage | null>(null);
  const [uploadingCertificate, setUploadingCertificate] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [certificatePassword, setCertificatePassword] = useState('');
  const [certificateType, setCertificateType] = useState<'A1' | 'A3'>('A1');
  const [testingEngine, setTestingEngine] = useState(false);
  const [engineTestResult, setEngineTestResult] = useState<any>(null);

  const tenantId = '00000000-0000-0000-0000-000000000001'; // Tenant modelo
  const nfseService = createNFSeServiceEnterprise(tenantId);

  useEffect(() => {
    loadCertificates();
    loadSystemCoverage();
  }, []);

  const loadCertificates = async () => {
    try {
      const certs = await nfseService.listCertificates();
      setCertificates(certs);
    } catch (error) {
      logger.error('Error loading certificates', error as Error);
    }
  };

  const loadSystemCoverage = async () => {
    try {
      // Mock data para demonstração (getSystemCoverage será implementado)
      const coverage = {
        totalMunicipios: 5568,
        coberturaMei: 5568,
        coberturaAbrasf: 1500,
        autorizadores: [
          { autorizador_nome: 'ginfes', total_municipios: 800 },
          { autorizador_nome: 'betha', total_municipios: 400 },
          { autorizador_nome: 'issnet', total_municipios: 200 },
          { autorizador_nome: 'webiss', total_municipios: 100 }
        ]
      };
      setSystemCoverage(coverage);
    } catch (error) {
      logger.error('Error loading system coverage', error as Error);
    }
  };

  const handleCertificateUpload = async () => {
    if (!selectedFile || !certificatePassword) {
      alert('Selecione um arquivo .pfx e informe a senha');
      return;
    }

    setUploadingCertificate(true);

    try {
      const result = await nfseService.uploadCertificate(selectedFile, certificatePassword, certificateType);
      
      if (result.success) {
        alert('Certificado enviado com sucesso!');
        setSelectedFile(null);
        setCertificatePassword('');
        await loadCertificates();
      } else {
        alert(`Erro no upload: ${result.error}`);
      }
    } catch (error) {
      alert(`Erro no upload: ${(error as Error).message}`);
    } finally {
      setUploadingCertificate(false);
    }
  };

  const testEngineSelection = async () => {
    setTestingEngine(true);
    
    try {
      // Testar com dados do tenant modelo
      const result = await fetch('http://localhost:8001/api/nfse-enterprise/test-engine-selection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          tenant_id: tenantId,
          cnpj: '11111111000111',
          municipio_codigo: '3550308',
          valor_servico: '5000.00'
        })
      });

      if (result.ok) {
        const data = await result.json();
        setEngineTestResult(data);
      } else {
        alert('Erro no teste de engine');
      }
    } catch (error) {
      alert(`Erro no teste: ${(error as Error).message}`);
    } finally {
      setTestingEngine(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Cobertura do Sistema */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <MapPin className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Cobertura Nacional do Sistema</h2>
        </div>
        <p className="text-gray-600 mb-6">Sistema híbrido com cobertura completa do território brasileiro</p>
        
        {systemCoverage ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{systemCoverage.coberturaMei}</div>
              <div className="text-sm text-blue-800">Municípios MEI Federal</div>
              <div className="text-xs text-blue-600">100% território nacional</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{systemCoverage.coberturaAbrasf}+</div>
              <div className="text-sm text-green-800">Municípios ABRASF</div>
              <div className="text-xs text-green-600">Via PyNFe 0.6.0 automático</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{systemCoverage.autorizadores.length}</div>
              <div className="text-sm text-purple-800">Autorizadores ABRASF</div>
              <div className="text-xs text-purple-600">Ginfes, Betha, ISS.net, WebISS</div>
            </div>
          </div>
        ) : (
          <div className="text-center py-4">Carregando cobertura...</div>
        )}
      </div>

      {/* Upload de Certificados */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <FileKey className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Certificados Digitais A1/A3</h2>
        </div>
        <p className="text-gray-600 mb-6">Upload seguro com criptografia AES-256 enterprise</p>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Tipo de Certificado</label>
            <select 
              value={certificateType} 
              onChange={(e) => setCertificateType(e.target.value as 'A1' | 'A3')}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="A1">A1 - Arquivo (.pfx)</option>
              <option value="A3">A3 - Token/Smartcard</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Arquivo .pfx</label>
            <input
              type="file"
              accept=".pfx,.p12"
              onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Senha do Certificado</label>
            <input
              type="password"
              value={certificatePassword}
              onChange={(e) => setCertificatePassword(e.target.value)}
              placeholder="Senha do certificado"
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
        </div>
        
        <button 
          onClick={handleCertificateUpload}
          disabled={!selectedFile || !certificatePassword || uploadingCertificate}
          className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
        >
          {uploadingCertificate ? (
            'Processando certificado...'
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Upload Certificado {certificateType}
            </>
          )}
        </button>
      </div>

      {/* Lista de Certificados */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-6">
          <Shield className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Certificados Cadastrados</h2>
        </div>
        
        {certificates.length > 0 ? (
          <div className="space-y-3">
            {certificates.map((cert) => (
              <div key={cert.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs font-medium">{cert.type}</span>
                    <span className="font-medium">Serial: {cert.serial}</span>
                  </div>
                  <div className="text-sm text-gray-600">
                    CNPJ: {cert.ownerCnpj} | Válido até: {cert.validUntil.toLocaleDateString('pt-BR')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-1 rounded text-xs font-medium ${
                    cert.status === 'active' && cert.daysUntilExpiry > 30 ? 'bg-green-100 text-green-800' :
                    cert.status === 'active' && cert.daysUntilExpiry > 7 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {cert.daysUntilExpiry > 0 ? `${cert.daysUntilExpiry} dias` : 'Expirado'}
                  </span>
                  {cert.status === 'active' && cert.daysUntilExpiry > 0 ? (
                    <CheckCircle className="h-5 w-5 text-green-600" />
                  ) : (
                    <AlertTriangle className="h-5 w-5 text-red-600" />
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-gray-500">
            <FileKey className="h-12 w-12 mx-auto mb-2 text-gray-300" />
            <p>Nenhum certificado cadastrado</p>
            <p className="text-sm">Faça upload de um certificado A1 ou A3 para começar</p>
          </div>
        )}
      </div>

      {/* Teste de Engine */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-2 mb-4">
          <Users className="h-5 w-5" />
          <h2 className="text-xl font-semibold">Teste de Roteamento</h2>
        </div>
        <p className="text-gray-600 mb-6">Testar qual engine será usado para diferentes cenários</p>
        
        <button 
          onClick={testEngineSelection}
          disabled={testingEngine}
          className="w-full px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 disabled:opacity-50 mb-4"
        >
          {testingEngine ? 'Testando...' : 'Testar Seleção de Engine'}
        </button>
        
        {engineTestResult && (
          <div className="p-4 bg-gray-50 rounded-lg">
            <h4 className="font-medium mb-2">Resultado do Teste:</h4>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div><strong>Engine:</strong> {engineTestResult.engine_selected}</div>
              <div><strong>Cobertura:</strong> {engineTestResult.municipios_covered} municípios</div>
              <div><strong>Razão:</strong> {engineTestResult.reason}</div>
              <div><strong>Certificado:</strong> {engineTestResult.requires_certificate ? 'Obrigatório' : 'Opcional'}</div>
            </div>
          </div>
        )}
      </div>

      {/* Status dos Autorizadores */}
      {systemCoverage && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h2 className="text-xl font-semibold mb-6">Autorizadores ABRASF Ativos</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {systemCoverage.autorizadores.map((auth, index) => (
              <div key={index} className="p-3 border rounded-lg">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="font-medium capitalize">{auth.autorizador_nome}</div>
                    <div className="text-sm text-gray-600">{auth.total_municipios} municípios</div>
                  </div>
                  <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-xs font-medium">
                    Ativo
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
