import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, Loader2, Shield } from 'lucide-react';
import { OnboardingAutomationService } from '../../services/OnboardingAutomationService';

interface CertificateUploadProps {
  onCertificateValidated: (certificateData: any) => void;
  onError: (error: string) => void;
}

export default function CertificateUpload({ onCertificateValidated, onError }: CertificateUploadProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [validating, setValidating] = useState(false);
  const [validationResult, setValidationResult] = useState<any>(null);
  const [dragOver, setDragOver] = useState(false);

  const handleFileSelect = (file: File) => {
    if (!file.name.endsWith('.p12') && !file.name.endsWith('.pfx')) {
      onError('Arquivo deve ser um certificado digital (.p12 ou .pfx)');
      return;
    }
    
    if (file.size > 10 * 1024 * 1024) { // 10MB máximo
      onError('Arquivo muito grande. Máximo 10MB.');
      return;
    }
    
    setSelectedFile(file);
    setValidationResult(null);
    console.log('📄 Certificado selecionado:', file.name);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const files = Array.from(e.dataTransfer.files);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const validateCertificate = async () => {
    if (!selectedFile || !password) {
      onError('Selecione o certificado e informe a senha');
      return;
    }
    
    setValidating(true);
    
    try {
      console.log('🔍 Validando certificado digital...');
      
      const validation = await OnboardingAutomationService.validateDigitalCertificate(
        selectedFile,
        password
      );
      
      setValidationResult(validation);
      
      if (validation.valid) {
        console.log('✅ Certificado válido:', validation.cn_name);
        onCertificateValidated({
          file: selectedFile,
          password: password,
          validation: validation
        });
      } else {
        onError(validation.error || 'Certificado inválido');
      }
      
    } catch (error) {
      console.error('❌ Erro ao validar certificado:', error);
      onError('Erro ao validar certificado. Verifique o arquivo e senha.');
    } finally {
      setValidating(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-gray-900 mb-2 flex items-center">
          <Shield className="h-5 w-5 mr-2 text-blue-600" />
          Certificado Digital A1/A3
        </h3>
        <p className="text-gray-600 text-sm">
          Necessário para emissão de NFS-e, consulta SEFAZ e assinatura digital de contratos
        </p>
      </div>

      {/* Área de Upload */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        className={`
          border-2 border-dashed rounded-lg p-8 text-center transition-colors
          ${dragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'}
          ${selectedFile ? 'bg-green-50 border-green-300' : ''}
        `}
      >
        {selectedFile ? (
          <div className="space-y-3">
            <FileText className="h-12 w-12 text-green-600 mx-auto" />
            <div>
              <p className="font-medium text-green-900">{selectedFile.name}</p>
              <p className="text-sm text-green-600">
                {(selectedFile.size / 1024).toFixed(1)} KB
              </p>
            </div>
            <button
              onClick={() => {
                setSelectedFile(null);
                setValidationResult(null);
              }}
              className="text-sm text-red-600 hover:text-red-800"
            >
              Remover arquivo
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <Upload className="h-12 w-12 text-gray-400 mx-auto" />
            <div>
              <p className="text-lg font-medium text-gray-900">
                Arraste o certificado aqui
              </p>
              <p className="text-gray-600">
                ou clique para selecionar
              </p>
            </div>
            <input
              type="file"
              accept=".p12,.pfx"
              onChange={handleFileInput}
              className="hidden"
              id="certificate-upload"
            />
            <label
              htmlFor="certificate-upload"
              className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg cursor-pointer transition-colors"
            >
              Selecionar Certificado
            </label>
          </div>
        )}
      </div>

      {/* Campo Senha */}
      {selectedFile && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Senha do Certificado *
          </label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Digite a senha do certificado"
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <p className="text-xs text-gray-500 mt-1">
            Senha definida na criação do certificado digital
          </p>
        </div>
      )}

      {/* Botão Validar */}
      {selectedFile && password && !validationResult && (
        <button
          onClick={validateCertificate}
          disabled={validating}
          className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white py-3 rounded-lg flex items-center justify-center space-x-2 transition-colors"
        >
          {validating ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <Shield className="h-5 w-5" />
          )}
          <span>{validating ? 'Validando certificado...' : 'Validar Certificado'}</span>
        </button>
      )}

      {/* Resultado Validação */}
      {validationResult && (
        <div className={`p-4 rounded-lg border ${
          validationResult.valid 
            ? 'bg-green-50 border-green-200' 
            : 'bg-red-50 border-red-200'
        }`}>
          <div className="flex items-start space-x-3">
            {validationResult.valid ? (
              <CheckCircle className="h-6 w-6 text-green-600 mt-0.5" />
            ) : (
              <AlertTriangle className="h-6 w-6 text-red-600 mt-0.5" />
            )}
            
            <div className="flex-1">
              <h4 className={`font-medium ${
                validationResult.valid ? 'text-green-900' : 'text-red-900'
              }`}>
                {validationResult.valid ? 'Certificado Válido' : 'Certificado Inválido'}
              </h4>
              
              {validationResult.valid && (
                <div className="mt-2 text-sm text-green-700 space-y-1">
                  <p><strong>Nome:</strong> {validationResult.cn_name}</p>
                  <p><strong>Emissor:</strong> {validationResult.issuer}</p>
                  <p><strong>Válido até:</strong> {new Date(validationResult.valid_until).toLocaleDateString('pt-BR')}</p>
                  <div className="flex items-center space-x-4 mt-3">
                    <div className="flex items-center">
                      {validationResult.can_nfe ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-orange-600 mr-1" />
                      )}
                      <span className="text-xs">NFe/NFS-e</span>
                    </div>
                    <div className="flex items-center">
                      {validationResult.can_sign ? (
                        <CheckCircle className="h-4 w-4 text-green-600 mr-1" />
                      ) : (
                        <AlertTriangle className="h-4 w-4 text-orange-600 mr-1" />
                      )}
                      <span className="text-xs">Assinatura Digital</span>
                    </div>
                  </div>
                </div>
              )}
              
              {!validationResult.valid && validationResult.error && (
                <p className="mt-2 text-sm text-red-700">
                  {validationResult.error}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Info Certificado Digital */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <h4 className="font-medium text-blue-900 mb-2">Sobre Certificados Digitais</h4>
        <div className="text-sm text-blue-700 space-y-1">
          <p>• <strong>A1:</strong> Armazenado no computador (arquivo .p12/.pfx)</p>
          <p>• <strong>A3:</strong> Armazenado em token/cartão (requer driver)</p>
          <p>• <strong>Validade:</strong> 1 a 3 anos dependendo do tipo</p>
          <p>• <strong>Uso:</strong> NFS-e, consulta SEFAZ, assinatura contratos</p>
          <p>• <strong>Emissão:</strong> Autoridades certificadoras (SERASA, AC SOLUTI, etc.)</p>
        </div>
      </div>
    </div>
  );
}
