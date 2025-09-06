import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, FileText, Users, Calendar, DollarSign, AlertCircle, CheckCircle } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabase';

interface Contract {
  id: string;
  tenant_id: string;
  patient_id: string;
  contract_number: string;
  title: string;
  contract_type: 'MACRO' | 'ADITIVO';
  parent_contract_id?: string;
  total_value: number;
  status: string;
  total_procedures: number;
  completed_procedures: number;
  start_date: string;
  patient_name?: string;
  created_at: string;
}

interface ContractTemplate {
  id: string;
  name: string;
  template_type: 'MACRO' | 'ADITIVO';
  specialty: string;
  title_template: string;
  content_template: string;
}

/**
 * Sprint 9: Gestão Contratos Macro + Aditivos
 * Contrato macro no primeiro atendimento
 * Aditivos para novos procedimentos
 */
const ContractMacroManager: React.FC = () => {
  const { profile } = useAuth();
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [templates, setTemplates] = useState<ContractTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [contractTypeFilter, setContractTypeFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);

  useEffect(() => {
    if (profile?.tenant_id) {
      loadData();
    }
  }, [profile]);

  const loadData = async () => {
    try {
      setLoading(true);

      const [contractsRes, templatesRes] = await Promise.all([
        supabase
          .from('contracts')
          .select(`
            *,
            patients(first_name, last_name)
          `)
          .eq('tenant_id', profile?.tenant_id)
          .order('created_at', { ascending: false }),

        supabase
          .from('contract_templates')
          .select('*')
          .eq('tenant_id', profile?.tenant_id)
          .eq('active', true)
          .order('name')
      ]);

      if (contractsRes.error) {
        console.error('Erro ao carregar contratos:', contractsRes.error);
      }

      if (templatesRes.error) {
        console.error('Erro ao carregar templates:', templatesRes.error);
      }

      const mappedContracts = (contractsRes.data || []).map(contract => ({
        ...contract,
        patient_name: contract.patients ? 
          `${contract.patients.first_name} ${contract.patients.last_name}` : 
          'Paciente não encontrado'
      }));

      setContracts(mappedContracts);
      setTemplates(templatesRes.data || []);

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Cria contrato macro para novo paciente
   */
  const createMacroContract = async (patientId: string, procedures: any[]) => {
    try {
      const macroTemplate = templates.find(t => t.template_type === 'MACRO' && t.specialty === 'ODONTOLOGIA');
      
      if (!macroTemplate) {
        throw new Error('Template de contrato macro não encontrado');
      }

      const totalValue = procedures.reduce((sum, proc) => sum + (proc.price || 0), 0);
      const contractNumber = `MACRO-${Date.now()}`;

      const { data: contract, error } = await supabase
        .from('contracts')
        .insert({
          tenant_id: profile?.tenant_id,
          patient_id: patientId,
          contract_number: contractNumber,
          title: `Contrato Macro Odontológico - ${contractNumber}`,
          contract_type: 'MACRO',
          total_value: totalValue,
          total_procedures: procedures.length,
          completed_procedures: 0,
          status: 'ATIVO',
          start_date: new Date().toISOString().split('T')[0],
          template_id: macroTemplate.id,
          content: generateContractContent(macroTemplate, {
            patient_name: 'Paciente Demo',
            total_value: totalValue,
            procedures_list: procedures.map(p => `- ${p.name}: R$ ${p.price}`).join('\n')
          })
        })
        .select()
        .single();

      if (error) throw error;

      // Inserir itens do contrato
      const contractItems = procedures.map(proc => ({
        tenant_id: profile?.tenant_id,
        contract_id: contract.id,
        service_id: proc.service_id,
        service_name: proc.name,
        service_code: proc.code,
        quantity: 1,
        unit_price: proc.price,
        total_price: proc.price,
        status: 'PENDENTE'
      }));

      await supabase.from('contract_items').insert(contractItems);

      console.log('✅ Contrato macro criado:', contract.id);
      return contract;

    } catch (error) {
      console.error('Erro ao criar contrato macro:', error);
      throw error;
    }
  };

  /**
   * Cria aditivo para contrato existente
   */
  const createContractAddendum = async (parentContractId: string, newProcedures: any[]) => {
    try {
      const addendumTemplate = templates.find(t => t.template_type === 'ADITIVO' && t.specialty === 'ODONTOLOGIA');
      
      if (!addendumTemplate) {
        throw new Error('Template de aditivo não encontrado');
      }

      // Buscar próximo número do aditivo
      const { data: existingAddendums } = await supabase
        .from('contract_addendums')
        .select('addendum_number')
        .eq('parent_contract_id', parentContractId)
        .order('addendum_number', { ascending: false })
        .limit(1);

      const nextNumber = (existingAddendums?.[0]?.addendum_number || 0) + 1;
      const additionalValue = newProcedures.reduce((sum, proc) => sum + (proc.price || 0), 0);

      const { data: addendumContract, error } = await supabase
        .from('contracts')
        .insert({
          tenant_id: profile?.tenant_id,
          parent_contract_id: parentContractId,
          contract_number: `ADIT-${nextNumber}-${Date.now()}`,
          title: `Aditivo ${nextNumber} - Procedimentos Adicionais`,
          contract_type: 'ADITIVO',
          total_value: additionalValue,
          total_procedures: newProcedures.length,
          status: 'ATIVO',
          template_id: addendumTemplate.id,
          content: generateContractContent(addendumTemplate, {
            addendum_number: nextNumber,
            additional_value: additionalValue,
            new_procedures_list: newProcedures.map(p => `- ${p.name}: R$ ${p.price}`).join('\n')
          })
        })
        .select()
        .single();

      if (error) throw error;

      // Registrar no histórico
      await supabase.from('contract_addendums').insert({
        tenant_id: profile?.tenant_id,
        parent_contract_id: parentContractId,
        addendum_contract_id: addendumContract.id,
        addendum_number: nextNumber,
        reason: 'Procedimentos adicionais identificados durante tratamento',
        added_value: additionalValue,
        added_procedures: newProcedures.length
      });

      console.log('✅ Aditivo criado:', addendumContract.id);
      return addendumContract;

    } catch (error) {
      console.error('Erro ao criar aditivo:', error);
      throw error;
    }
  };

  /**
   * Gera conteúdo do contrato baseado no template
   */
  const generateContractContent = (template: ContractTemplate, variables: Record<string, any>): string => {
    let content = template.content_template;
    
    Object.entries(variables).forEach(([key, value]) => {
      const regex = new RegExp(`{{${key}}}`, 'g');
      content = content.replace(regex, String(value));
    });

    return content;
  };

  const filteredContracts = contracts.filter(contract => {
    const matchesSearch = 
      contract.patient_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.contract_number.toLowerCase().includes(searchTerm.toLowerCase()) ||
      contract.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = contractTypeFilter === 'ALL' || contract.contract_type === contractTypeFilter;
    return matchesSearch && matchesType;
  });

  const macroContracts = contracts.filter(c => c.contract_type === 'MACRO');
  const aditivoContracts = contracts.filter(c => c.contract_type === 'ADITIVO');

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Contratos Macro + Aditivos</h1>
            <p className="text-gray-600 mt-2">
              Gestão de contratos principais e aditivos por paciente
            </p>
          </div>
          <button
            onClick={() => setShowForm(true)}
            className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors"
          >
            <Plus className="w-4 h-4 inline mr-2" />
            Novo Contrato
          </button>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <FileText className="h-8 w-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Contratos Macro</p>
              <p className="text-2xl font-semibold text-gray-900">{macroContracts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Plus className="h-8 w-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Aditivos</p>
              <p className="text-2xl font-semibold text-gray-900">{aditivoContracts.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <DollarSign className="h-8 w-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Valor Total</p>
              <p className="text-2xl font-semibold text-gray-900">
                R$ {contracts.reduce((sum, c) => sum + (c.total_value || 0), 0).toFixed(0)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <Users className="h-8 w-8 text-orange-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Pacientes Ativos</p>
              <p className="text-2xl font-semibold text-gray-900">
                {new Set(contracts.map(c => c.patient_id)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="mb-6 grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Buscar Contrato</label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Paciente, número ou título..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Tipo Contrato</label>
          <select
            value={contractTypeFilter}
            onChange={(e) => setContractTypeFilter(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
          >
            <option value="ALL">Todos os tipos</option>
            <option value="MACRO">Contratos Macro</option>
            <option value="ADITIVO">Aditivos</option>
          </select>
        </div>
      </div>

      {/* Lista de Contratos */}
      <div className="bg-white rounded-lg shadow">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Contrato
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Paciente
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tipo
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Valor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Progresso
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredContracts.map((contract) => (
                <tr key={contract.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{contract.title}</div>
                      <div className="text-sm text-gray-500">{contract.contract_number}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">{contract.patient_name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      contract.contract_type === 'MACRO' 
                        ? 'bg-blue-100 text-blue-800' 
                        : 'bg-green-100 text-green-800'
                    }`}>
                      {contract.contract_type}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    R$ {(contract.total_value || 0).toFixed(2)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {contract.completed_procedures || 0} / {contract.total_procedures || 0}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ 
                          width: `${((contract.completed_procedures || 0) / (contract.total_procedures || 1)) * 100}%` 
                        }}
                      ></div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      contract.status === 'ATIVO' 
                        ? 'bg-green-100 text-green-800'
                        : contract.status === 'CONCLUIDO'
                        ? 'bg-gray-100 text-gray-800' 
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {contract.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-blue-600 hover:text-blue-900 mr-3">
                      <Edit className="w-4 h-4" />
                    </button>
                    {contract.contract_type === 'MACRO' && (
                      <button 
                        onClick={() => {/* TODO: Criar aditivo */}}
                        className="text-green-600 hover:text-green-900"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          
          {filteredContracts.length === 0 && !loading && (
            <div className="text-center py-12">
              <FileText className="mx-auto h-12 w-12 text-gray-400" />
              <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum contrato encontrado</h3>
              <p className="mt-1 text-sm text-gray-500">
                Contratos são criados automaticamente no Wizard de Avaliação.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Info Templates */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
        <div className="flex items-start">
          <FileText className="w-6 h-6 text-blue-600 mt-1 mr-3" />
          <div>
            <h3 className="text-lg font-medium text-blue-900">Templates Disponíveis</h3>
            <div className="mt-2 text-sm text-blue-700 space-y-1">
              <p>✅ Contrato Macro Odontológico (primeiro atendimento)</p>
              <p>✅ Aditivo Procedimentos Adicionais (novos tratamentos)</p>
              <p>✅ Variáveis automáticas (paciente, procedimentos, valores)</p>
              <p>✅ Cláusulas padrão (pagamento, garantia, cancelamento)</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContractMacroManager;
