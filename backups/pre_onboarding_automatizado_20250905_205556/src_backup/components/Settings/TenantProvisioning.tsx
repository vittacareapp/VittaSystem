// =====================================================
// COMPONENTE: TENANT PROVISIONING
// Data: 09/01/2025
// Objetivo: Interface para provisionar novos tenants
// =====================================================

import React, { useState } from 'react';
import { TenantProvisioningService, ProvisionTenantRequest } from '../../services/tenantProvisioningService';

export const TenantProvisioning: React.FC = () => {
  const [formData, setFormData] = useState<ProvisionTenantRequest>({
    companyName: '',
    cnpj: '',
    adminEmail: '',
    adminPassword: '',
    adminFirstName: '',
    adminLastName: ''
  });

  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errors, setErrors] = useState<string[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setResult(null);
    setErrors([]);

    try {
      // Validar dados
      const validation = TenantProvisioningService.validateProvisionRequest(formData);
      if (!validation.valid) {
        setErrors(validation.errors);
        return;
      }

      // Verificar duplicatas
      const cnpjExists = await TenantProvisioningService.checkCnpjExists(formData.cnpj);
      if (cnpjExists) {
        setErrors(['CNPJ já cadastrado no sistema']);
        return;
      }

      const emailExists = await TenantProvisioningService.checkEmailExists(formData.adminEmail);
      if (emailExists) {
        setErrors(['Email já cadastrado no sistema']);
        return;
      }

      // Provisionar tenant
      const response = await TenantProvisioningService.provisionNewTenant(formData);
      
      if (response.success) {
        setResult({
          type: 'success',
          message: 'Tenant provisionado com sucesso!',
          data: response.data
        });
        
        // Limpar formulário
        setFormData({
          companyName: '',
          cnpj: '',
          adminEmail: '',
          adminPassword: '',
          adminFirstName: '',
          adminLastName: ''
        });
      } else {
        setResult({
          type: 'error',
          message: response.error || 'Erro desconhecido'
        });
      }

    } catch (error) {
      console.error('Erro no provisioning:', error);
      setResult({
        type: 'error',
        message: error instanceof Error ? error.message : 'Erro desconhecido'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatCnpj = (value: string) => {
    const digits = value.replace(/[^\d]/g, '');
    return digits.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">
          🏗️ Provisionar Novo Tenant
        </h2>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Dados da Empresa */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">📊 Dados da Empresa</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="companyName" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome da Empresa *
                </label>
                <input
                  type="text"
                  id="companyName"
                  name="companyName"
                  value={formData.companyName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Ex: Clínica Odontológica ABC"
                  required
                />
              </div>

              <div>
                <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700 mb-1">
                  CNPJ *
                </label>
                <input
                  type="text"
                  id="cnpj"
                  name="cnpj"
                  value={formatCnpj(formData.cnpj)}
                  onChange={(e) => setFormData(prev => ({ ...prev, cnpj: e.target.value.replace(/[^\d]/g, '') }))}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="00.000.000/0000-00"
                  maxLength={18}
                  required
                />
              </div>
            </div>
          </div>

          {/* Dados do Administrador */}
          <div className="bg-gray-50 p-4 rounded-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">👤 Administrador</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label htmlFor="adminFirstName" className="block text-sm font-medium text-gray-700 mb-1">
                  Nome *
                </label>
                <input
                  type="text"
                  id="adminFirstName"
                  name="adminFirstName"
                  value={formData.adminFirstName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="João"
                  required
                />
              </div>

              <div>
                <label htmlFor="adminLastName" className="block text-sm font-medium text-gray-700 mb-1">
                  Sobrenome *
                </label>
                <input
                  type="text"
                  id="adminLastName"
                  name="adminLastName"
                  value={formData.adminLastName}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Silva"
                  required
                />
              </div>

              <div>
                <label htmlFor="adminEmail" className="block text-sm font-medium text-gray-700 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  id="adminEmail"
                  name="adminEmail"
                  value={formData.adminEmail}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="admin@clinica.com"
                  required
                />
              </div>

              <div>
                <label htmlFor="adminPassword" className="block text-sm font-medium text-gray-700 mb-1">
                  Senha *
                </label>
                <input
                  type="password"
                  id="adminPassword"
                  name="adminPassword"
                  value={formData.adminPassword}
                  onChange={handleInputChange}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Mínimo 6 caracteres"
                  minLength={6}
                  required
                />
              </div>
            </div>
          </div>

          {/* Erros */}
          {errors.length > 0 && (
            <div className="bg-red-50 border border-red-200 rounded-md p-4">
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className="text-red-400">⚠️</span>
                </div>
                <div className="ml-3">
                  <h3 className="text-sm font-medium text-red-800">
                    Erro na validação
                  </h3>
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {errors.map((error, index) => (
                        <li key={index}>{error}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Resultado */}
          {result && (
            <div className={`border rounded-md p-4 ${
              result.type === 'success' 
                ? 'bg-green-50 border-green-200' 
                : 'bg-red-50 border-red-200'
            }`}>
              <div className="flex">
                <div className="flex-shrink-0">
                  <span className={result.type === 'success' ? 'text-green-400' : 'text-red-400'}>
                    {result.type === 'success' ? '✅' : '❌'}
                  </span>
                </div>
                <div className="ml-3">
                  <h3 className={`text-sm font-medium ${
                    result.type === 'success' ? 'text-green-800' : 'text-red-800'
                  }`}>
                    {result.message}
                  </h3>
                  
                  {result.data && (
                    <div className="mt-2 text-sm text-green-700">
                      <p><strong>Tenant ID:</strong> {result.data.tenantId}</p>
                      <p><strong>Empresa:</strong> {result.data.companyName}</p>
                      <p><strong>Admin ID:</strong> {result.data.adminUserId}</p>
                      <p><strong>Dados replicados:</strong></p>
                      <ul className="list-disc pl-5 mt-1">
                        <li>{result.data.replicatedData.chartAccounts} contas contábeis</li>
                        <li>{result.data.replicatedData.services} serviços TUSS</li>
                        <li>{result.data.replicatedData.templates} templates de contrato</li>
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Botão Submit */}
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isLoading}
              className={`px-6 py-3 rounded-md font-medium text-white ${
                isLoading
                  ? 'bg-gray-400 cursor-not-allowed'
                  : 'bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500'
              }`}
            >
              {isLoading ? (
                <>
                  <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2"></span>
                  Provisionando...
                </>
              ) : (
                '🚀 Provisionar Tenant'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
