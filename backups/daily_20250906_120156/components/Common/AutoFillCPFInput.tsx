import React, { useState } from 'react';
import { User, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { cpf } from 'cpf-cnpj-validator';
import { BrasilAPIService } from '../../services/BrasilAPIService';

interface AutoFillCPFInputProps {
  value: string;
  onChange: (value: string) => void;
  onAutoFill?: (data: any) => void;
  placeholder?: string;
  required?: boolean;
  disabled?: boolean;
  className?: string;
}

export default function AutoFillCPFInput({
  value,
  onChange,
  onAutoFill,
  placeholder = "000.000.000-00",
  required = false,
  disabled = false,
  className = ""
}: AutoFillCPFInputProps) {
  
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<'idle' | 'valid' | 'invalid' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const inputValue = e.target.value;
    
    // Permitir apenas números e formatação
    const numericValue = inputValue.replace(/\D/g, '');
    
    if (numericValue.length <= 11) {
      const formattedValue = BrasilAPIService.formatarCPF(numericValue);
      onChange(formattedValue);
      
      // Reset status quando usuário digita
      if (status !== 'idle') {
        setStatus('idle');
        setMessage('');
      }
    }
  };

  const handleBlur = async () => {
    if (!value || value.length < 11) return;

    const cpfNumeros = value.replace(/\D/g, '');
    
    if (cpfNumeros.length === 11) {
      setLoading(true);
      setStatus('idle');
      
      try {
        // 1. Validar CPF
        const isValid = cpf.isValid(cpfNumeros);
        
        if (!isValid) {
          setStatus('invalid');
          setMessage('CPF inválido');
          setLoading(false);
          return;
        }

        // 2. CPF válido - tentar buscar dados (simulado)
        setStatus('valid');
        setMessage('CPF válido');
        
        // 3. Simular consulta de dados complementares
        // Em produção, aqui seria uma API real de consulta CPF
        const dadosComplementares = {
          cpf_valido: true,
          situacao: 'REGULAR',
          // Dados adicionais viriam de API paga como SerproAPI ou ReceitaWS
        };
        
        if (onAutoFill) {
          onAutoFill(dadosComplementares);
        }

      } catch (error) {
        console.error('Erro ao validar CPF:', error);
        setStatus('error');
        setMessage('Erro ao validar CPF');
      } finally {
        setLoading(false);
      }
    }
  };

  const getStatusIcon = () => {
    if (loading) return <Loader2 className="h-4 w-4 animate-spin text-blue-500" />;
    if (status === 'valid') return <CheckCircle className="h-4 w-4 text-green-500" />;
    if (status === 'invalid' || status === 'error') return <AlertCircle className="h-4 w-4 text-red-500" />;
    return <User className="h-4 w-4 text-gray-400" />;
  };

  const getStatusColor = () => {
    if (status === 'valid') return 'border-green-500 focus:ring-green-500';
    if (status === 'invalid' || status === 'error') return 'border-red-500 focus:ring-red-500';
    return 'border-gray-300 focus:ring-blue-500';
  };

  return (
    <div className="space-y-1">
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
          maxLength={14} // 000.000.000-00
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
      
      {/* Dica de uso */}
      {status === 'idle' && !loading && (
        <p className="text-xs text-gray-500">
          Digite o CPF para validação automática
        </p>
      )}
    </div>
  );
}
