import React, { useState } from 'react';
import { Building2, Loader2, CheckCircle, AlertCircle, MapPin } from 'lucide-react';
import { cnpj } from 'cpf-cnpj-validator';
import { BrasilAPIService } from '../../services/BrasilAPIService';

interface AutoFillCNPJInputProps {
  value: string;
  onChange: (value: string) => void;
  onAutoFill?: (data: any) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function AutoFillCNPJInput({
  value,
  onChange,
  onAutoFill,
  placeholder = "00.000.000/0000-00",
  required = false,
  disabled = false,
  className = ""
}: AutoFillCNPJInputProps) {
  
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'valid' | 'invalid' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [companyData, setCompanyData] = useState<any>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Permitir apenas números e formatação
    const numericValue = inputValue.replace(/\D/g, '');
    
    if (numericValue.length <= 14) {
      const formattedValue = BrasilAPIService.formatarCNPJ(numericValue);
      onChange(formattedValue);
      
      // Reset status quando usuário digita
      if (status !== 'idle') {
        setStatus('idle');
        setMessage('');
        setCompanyData(null);
      }
    }
  };

  const handleBlur = async () => {
    if (!value || value.length < 14) return;

    const cnpjNumeros = value.replace(/\D/g, '');
    
    if (cnpjNumeros.length === 14) {
      setLoading(true);
      setStatus('idle');
      
      try {
        // 1. Validar CNPJ
        const isValid = cnpj.isValid(cnpjNumeros);
        
        if (!isValid) {
          setStatus('invalid');
          setMessage('CNPJ inválido');
          setLoading(false);
          return;
        }

        // 2. Consultar dados na Receita Federal (BrasilAPI)
        console.log('🔍 Consultando CNPJ na Receita Federal...');
        const dadosCNPJ = await BrasilAPIService.consultaCNPJ(cnpjNumeros);
        
        setStatus('valid');
        setMessage(`${dadosCNPJ.razao_social} - ${dadosCNPJ.situacao}`);
        setCompanyData(dadosCNPJ);
        
        // 3. Callback com dados para preenchimento automático
        if (onAutoFill) {
          onAutoFill({
            razao_social: dadosCNPJ.razao_social,
            nome_fantasia: dadosCNPJ.nome_fantasia,
            cnae_principal: dadosCNPJ.cnae_principal,
            cnae_descricao: dadosCNPJ.cnae_descricao,
            endereco: dadosCNPJ.endereco,
            telefone: dadosCNPJ.telefone,
            email: dadosCNPJ.email,
            situacao: dadosCNPJ.situacao,
            porte_empresa: dadosCNPJ.porte_empresa
          });
        }

        console.log('✅ CNPJ consultado com sucesso:', dadosCNPJ.razao_social);

      } catch (error) {
        console.error('Erro ao consultar CNPJ:', error);
        setStatus('error');
        setMessage('Erro ao consultar CNPJ - verifique conexão');
      } finally {
        setLoading(false);
      }
    }
  };

  const getStatusIcon = () => {
    if (loading) return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    if (status === 'valid') return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === 'invalid' || status === 'error') return <AlertCircle className="h-4 w-4 text-red-500" />;
    return <Building2 className="h-4 w-4 text-gray-400" />;
  };

  const getStatusColor = () => {
    if (status === 'valid') return 'border-green-500 focus:ring-green-500';
    if (status === 'invalid' || status === 'error') return 'border-red-500 focus:ring-red-500';
    return 'border-gray-300 focus:ring-blue-500';
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          disabled={disabled || loading}
          className={`
            w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:border-transparent transition-colors
            ${getStatusColor()}
            ${disabled ? 'bg-gray-100 cursor-not-allowed' : ''}
            ${className}
          `}
          maxLength={18} // 00.000.000/0000-00
        />
        
        {/* Ícone de status */}
        <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
          {getStatusIcon()}
        </div>
      </div>
      
      {/* Mensagem de status */}
      {message && (
        <p className={`text-xs ${
          status === 'valid' ? 'text-green-600' : 
          status === 'invalid' || status === 'error' ? 'text-red-600' : 
          'text-gray-500'
        }`}>
          {message}
        </p>
      )}
      
      {/* Dados da empresa (quando consultado com sucesso) */}
      {companyData && status === 'valid' && (
        <div className="mt-2 p-3 bg-green-50 border border-green-200 rounded-lg">
          <div className="flex items-start space-x-2">
            <Building2 className="h-4 w-4 text-green-600 mt-0.5" />
            <div className="flex-1 text-xs space-y-1">
              <div className="font-medium text-green-900">
                {companyData.razao_social}
              </div>
              {companyData.nome_fantasia && (
                <div className="text-green-700">
                  Nome Fantasia: {companyData.nome_fantasia}
                </div>
              )}
              <div className="text-green-700">
                CNAE: {companyData.cnae_principal} - {companyData.cnae_descricao?.substring(0, 50)}...
              </div>
              {companyData.endereco && (
                <div className="flex items-center text-green-700">
                  <MapPin className="h-3 w-3 mr-1" />
                  {companyData.endereco.cidade}/{companyData.endereco.uf}
                </div>
              )}
              <div className="text-green-600 font-medium">
                Situação: {companyData.situacao}
              </div>
            </div>
          </div>
        </div>
      )}
      
      {/* Dica de uso */}
      {status === 'idle' && !loading && (
        <p className="text-xs text-gray-500">
          Digite o CNPJ para consulta automática na Receita Federal
        </p>
      )}
      
      {loading && (
        <p className="text-xs text-blue-600">
          Consultando CNPJ na Receita Federal...
        </p>
      )}
    </div>
  );
}
