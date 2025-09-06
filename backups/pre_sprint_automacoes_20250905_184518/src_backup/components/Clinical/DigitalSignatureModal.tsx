import React, { useState } from 'react';
import { X, FileText, Shield, CheckCircle, ExternalLink, Smartphone } from 'lucide-react';

interface DigitalSignatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (signatureData: any) => void;
  contract: any;
}

export default function DigitalSignatureModal({ 
  isOpen, 
  onClose, 
  onComplete, 
  contract 
}: DigitalSignatureModalProps) {
  const [signatureMethod, setSignatureMethod] = useState<'govbr' | 'd4sign'>('govbr');
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1); // 1: Método, 2: Processando, 3: Concluído

  const handleStartSignature = async () => {
    try {
      setLoading(true);
      setStep(2);

      if (signatureMethod === 'govbr') {
        // Integração com gov.br
        await initiateGovBrSignature();
      } else {
        // Integração com D4Sign
        await initiateD4SignSignature();
      }
      
      setStep(3);
    } catch (error) {
      console.error('Erro ao iniciar assinatura:', error);
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const initiateGovBrSignature = async () => {
    // Simulação da integração com gov.br
    return new Promise((resolve) => {
      setTimeout(() => {
        const signatureData = {
          method: 'govbr',
          signature_id: `govbr-${Date.now()}`,
          signed_at: new Date().toISOString(),
          certificate_info: {
            issuer: 'ICP-Brasil',
            subject: 'Paciente via gov.br',
            valid_from: new Date().toISOString(),
            valid_until: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString()
          }
        };
        
        onComplete(signatureData);
        resolve(signatureData);
      }, 3000);
    });
  };

  const initiateD4SignSignature = async () => {
    // Simulação da integração com D4Sign
    return new Promise((resolve) => {
      setTimeout(() => {
        const signatureData = {
          method: 'd4sign',
          signature_id: `d4sign-${Date.now()}`,
          signed_at: new Date().toISOString(),
          document_key: `doc-${Date.now()}`,
          signature_url: `https://secure.d4sign.com.br/sign/${Date.now()}`
        };
        
        onComplete(signatureData);
        resolve(signatureData);
      }, 2500);
    });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-gray-900">Assinatura Digital</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Informações do contrato */}
        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <h4 className="font-medium text-gray-900 mb-2">Contrato a ser Assinado</h4>
          <div className="text-sm text-gray-600 space-y-1">
            <p><strong>Número:</strong> {contract.contract_number}</p>
            <p><strong>Título:</strong> {contract.title}</p>
            <p><strong>Valor:</strong> {new Intl.NumberFormat('pt-BR', {
              style: 'currency',
              currency: 'BRL'
            }).format(contract.total_value)}</p>
          </div>
        </div>

        {/* Passo 1: Seleção do método */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-4">Escolha o Método de Assinatura</h4>
              
              <div className="space-y-3">
                <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="signature_method"
                    value="govbr"
                    checked={signatureMethod === 'govbr'}
                    onChange={(e) => setSignatureMethod(e.target.value as any)}
                    className="mr-3"
                  />
                  <div className="flex items-center space-x-3">
                    <div className="bg-green-100 p-2 rounded-lg">
                      <Shield className="h-6 w-6 text-green-600" />
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">gov.br</h5>
                      <p className="text-sm text-gray-600">
                        Assinatura com certificado digital gov.br (ICP-Brasil)
                      </p>
                    </div>
                  </div>
                </label>

                <label className="flex items-center p-4 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors">
                  <input
                    type="radio"
                    name="signature_method"
                    value="d4sign"
                    checked={signatureMethod === 'd4sign'}
                    onChange={(e) => setSignatureMethod(e.target.value as any)}
                    className="mr-3"
                  />
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 p-2 rounded-lg">
                      <Smartphone className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h5 className="font-medium text-gray-900">D4Sign</h5>
                      <p className="text-sm text-gray-600">
                        Assinatura eletrônica via D4Sign (SMS + Email)
                      </p>
                    </div>
                  </div>
                </label>
              </div>
            </div>

            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <h5 className="font-medium text-blue-900 mb-2">Informações Importantes</h5>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• A assinatura digital tem validade jurídica equivalente à assinatura manuscrita</li>
                <li>• O processo é seguro e criptografado</li>
                <li>• Você receberá uma cópia do documento assinado por email</li>
                <li>• O contrato será automaticamente ativado após a assinatura</li>
              </ul>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleStartSignature}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                <FileText className="h-4 w-4" />
                <span>Iniciar Assinatura</span>
              </button>
            </div>
          </div>
        )}

        {/* Passo 2: Processando */}
        {step === 2 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Processando Assinatura</h4>
            <p className="text-gray-600">
              {signatureMethod === 'govbr' 
                ? 'Redirecionando para o portal gov.br...'
                : 'Enviando documento para D4Sign...'
              }
            </p>
          </div>
        )}

        {/* Passo 3: Concluído */}
        {step === 3 && (
          <div className="text-center py-12">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <h4 className="text-lg font-semibold text-gray-900 mb-2">Assinatura Concluída!</h4>
            <p className="text-gray-600 mb-4">
              O contrato foi assinado digitalmente com sucesso.
            </p>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors"
            >
              Fechar
            </button>
          </div>
        )}
      </div>
    </div>
  );
}