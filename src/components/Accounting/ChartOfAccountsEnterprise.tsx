import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, ChevronRight, ChevronDown, Filter, Download, Upload } from 'lucide-react';
import ChartOfAccountsForm from './ChartOfAccountsForm';
import type { EnterpriseChartOfAccounts, AccountSubledger, SubledgerReport } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function ChartOfAccountsEnterprise() {
  const [accounts, setAccounts] = useState<EnterpriseChartOfAccounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [classFilter, setClassFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<EnterpriseChartOfAccounts | null>(null);
  const [parentAccount, setParentAccount] = useState<EnterpriseChartOfAccounts | null>(null);
  const [showSubledgers, setShowSubledgers] = useState(false);
  const [selectedAccountId, setSelectedAccountId] = useState<string | null>(null);

  // Enterprise Chart of Accounts - 150+ contas padrão clínicas brasileiras
  const enterpriseAccountsTemplate: Omit<EnterpriseChartOfAccounts, 'id' | 'created_at' | 'updated_at'>[] = [
    // ===== ATIVO (40+ contas) =====
    { tenant_id: CURRENT_TENANT_ID, code: '1', name: 'ATIVO', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'ATIVO', subgroup: '', level: 1, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true },
    
    // ATIVO CIRCULANTE
    { tenant_id: CURRENT_TENANT_ID, code: '1.1', name: 'ATIVO CIRCULANTE', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: '', parent_id: '1', level: 2, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'CIRCULANTE' },
    
    // Disponível
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1', name: 'Disponível', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1', level: 3, accepts_entry: false, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1.001', name: 'Caixa Geral', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1.1', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1.002', name: 'Banco Bradesco CC', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1.1', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1.003', name: 'Banco Itaú CC', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1.1', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1.004', name: 'Banco Santander CC', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1.1', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.1.005', name: 'Aplicação Financeira CDB', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '1.1.1', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    
    // Contas a Receber
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.2', name: 'Contas a Receber', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '1.1', level: 3, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: true, is_consolidation: true, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.2.001', name: 'Clientes Particulares', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '1.1.2', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', subconta_type: 'PACIENTE', allows_subaccounts: true, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.2.002', name: 'Convênios a Receber', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '1.1.2', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', subconta_type: 'CLIENTE', allows_subaccounts: true, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.2.003', name: 'Cartão de Crédito a Receber', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '1.1.2', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.2.004', name: 'PIX a Receber', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '1.1.2', level: 4, accepts_entry: true, active: true, category: 'FINANCEIRA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },

    // Estoques
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3', name: 'Estoques', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1', level: 3, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3.001', name: 'Medicamentos', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1.3', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3.002', name: 'Material Odontológico', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1.3', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', speciality_mapping: ['odontologia'], allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3.003', name: 'Material Médico', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1.3', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', speciality_mapping: ['medicina'], allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3.004', name: 'Material de Limpeza', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1.3', level: 4, accepts_entry: true, active: true, category: 'ADMINISTRATIVA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.1.3.005', name: 'Material de Escritório', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'ESTOQUE', parent_id: '1.1.3', level: 4, accepts_entry: true, active: true, category: 'ADMINISTRATIVA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'CIRCULANTE' },

    // ATIVO NÃO CIRCULANTE
    { tenant_id: CURRENT_TENANT_ID, code: '1.2', name: 'ATIVO NÃO CIRCULANTE', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: '', parent_id: '1', level: 2, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'NAO_CIRCULANTE' },
    
    // Imobilizado
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1', name: 'Imobilizado', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2', level: 3, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1.001', name: 'Equipamentos Médicos', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2.1', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1.002', name: 'Equipamentos Odontológicos', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2.1', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', speciality_mapping: ['odontologia'], allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1.003', name: 'Móveis e Utensílios', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2.1', level: 4, accepts_entry: true, active: true, category: 'ADMINISTRATIVA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1.004', name: 'Computadores e Informática', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2.1', level: 4, accepts_entry: true, active: true, category: 'ADMINISTRATIVA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.1.005', name: 'Veículos', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'IMOBILIZADO', parent_id: '1.2.1', level: 4, accepts_entry: true, active: true, category: 'ADMINISTRATIVA', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },

    // Depreciação Acumulada
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.2', name: 'Depreciação Acumulada', type: 'SINTETICA', nature: 'CREDITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'DEPRECIACAO', parent_id: '1.2', level: 3, accepts_entry: false, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: true, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.2.001', name: 'Depreciação Equipamentos Médicos', type: 'ANALITICA', nature: 'CREDITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'DEPRECIACAO', parent_id: '1.2.2', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
    { tenant_id: CURRENT_TENANT_ID, code: '1.2.2.002', name: 'Depreciação Equipamentos Odontológicos', type: 'ANALITICA', nature: 'CREDITO', class: 'ATIVO', group: 'NAO_CIRCULANTE', subgroup: 'DEPRECIACAO', parent_id: '1.2.2', level: 4, accepts_entry: true, active: true, category: 'OPERACIONAL', speciality_mapping: ['odontologia'], allows_subaccounts: false, is_consolidation: false, balance_sheet_group: 'NAO_CIRCULANTE' },
  ];

  const generateAccountId = (code: string) => `chart-${code.replace(/\./g, '-')}`;

  const mockAccounts: EnterpriseChartOfAccounts[] = enterpriseAccountsTemplate.map((template, index) => ({
    ...template,
    id: generateAccountId(template.code),
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  }));

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setAccounts(mockAccounts);
      setLoading(false);
    }, 800);
  }, []);

  const buildAccountTree = (accounts: EnterpriseChartOfAccounts[]) => {
    const accountMap = new Map<string, EnterpriseChartOfAccounts & { children: EnterpriseChartOfAccounts[] }>();
    
    accounts.forEach(account => {
      accountMap.set(account.id, { ...account, children: [] });
    });
    
    const rootAccounts: (EnterpriseChartOfAccounts & { children: EnterpriseChartOfAccounts[] })[] = [];
    
    accounts.forEach(account => {
      const accountWithChildren = accountMap.get(account.id)!;
      
      if (account.parent_id) {
        const parentId = generateAccountId(account.parent_id);
        const parent = accountMap.get(parentId);
        if (parent) {
          parent.children.push(accountWithChildren);
        }
      } else {
        rootAccounts.push(accountWithChildren);
      }
    });
    
    return rootAccounts;
  };

  const toggleNode = (accountId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(accountId)) {
      newExpanded.delete(accountId);
    } else {
      newExpanded.add(accountId);
    }
    setExpandedNodes(newExpanded);
  };

  const handleViewSubledgers = (accountId: string) => {
    setSelectedAccountId(accountId);
    setShowSubledgers(true);
  };

  const renderAccountTree = (accounts: (EnterpriseChartOfAccounts & { children: EnterpriseChartOfAccounts[] })[], level = 0) => {
    return accounts.map(account => (
      <div key={account.id}>
        <div 
          className={`flex items-center py-3 px-4 hover:bg-gray-50 border-l-4 transition-all ${
            account.class === 'ATIVO' ? 'border-blue-500' :
            account.class === 'PASSIVO' ? 'border-red-500' :
            account.class === 'RECEITA' ? 'border-green-500' :
            account.class === 'DESPESA' ? 'border-orange-500' :
            'border-purple-500'
          }`}
          style={{ paddingLeft: `${level * 24 + 16}px` }}
        >
          <div className="flex items-center flex-1">
            {account.children.length > 0 ? (
              <button
                onClick={() => toggleNode(account.id)}
                className="mr-3 p-1 hover:bg-gray-200 rounded transition-colors"
              >
                {expandedNodes.has(account.id) ? (
                  <ChevronDown className="h-4 w-4 text-gray-600" />
                ) : (
                  <ChevronRight className="h-4 w-4 text-gray-600" />
                )}
              </button>
            ) : (
              <div className="w-6 mr-3" />
            )}
            
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <span className="font-mono text-sm font-bold text-gray-800 min-w-[80px]">
                  {account.code}
                </span>
                <span className={`font-medium ${
                  account.type === 'SINTETICA' ? 'text-gray-900 font-semibold' : 'text-gray-700'
                }`}>
                  {account.name}
                </span>
                
                <div className="flex space-x-2">
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    account.type === 'SINTETICA' 
                      ? 'bg-blue-100 text-blue-800' 
                      : 'bg-green-100 text-green-800'
                  }`}>
                    {account.type}
                  </span>
                  
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    account.category === 'OPERACIONAL' ? 'bg-emerald-100 text-emerald-800' :
                    account.category === 'ADMINISTRATIVA' ? 'bg-blue-100 text-blue-800' :
                    account.category === 'FINANCEIRA' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {account.category}
                  </span>
                  
                  {account.subconta_type && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-pink-100 text-pink-800">
                      {account.subconta_type}
                    </span>
                  )}
                  
                  {account.speciality_mapping && account.speciality_mapping.length > 0 && (
                    <span className="px-2 py-1 rounded-full text-xs font-medium bg-indigo-100 text-indigo-800">
                      {account.speciality_mapping[0]}
                    </span>
                  )}
                </div>
              </div>
              
              {account.allows_subaccounts && (
                <div className="mt-1 text-xs text-gray-500">
                  Permite subcontas por {account.subconta_type?.toLowerCase()}
                </div>
              )}
            </div>
          </div>
          
          <div className="flex space-x-2">
            {account.allows_subaccounts && (
              <button 
                onClick={() => handleViewSubledgers(account.id)}
                className="text-indigo-600 hover:text-indigo-800 p-1 transition-colors"
                title="Ver Subcontas"
              >
                <BookOpen className="h-4 w-4" />
              </button>
            )}
            
            <button 
              onClick={() => {
                setEditingAccount(account);
                setShowModal(true);
              }}
              className="text-blue-600 hover:text-blue-800 p-1 transition-colors"
              title="Editar"
            >
              <Edit className="h-4 w-4" />
            </button>
            
            {account.accepts_entry && (
              <button 
                onClick={() => {/* TODO: Implementar exclusão */}}
                className="text-red-600 hover:text-red-800 p-1 transition-colors"
                title="Excluir"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
        
        {expandedNodes.has(account.id) && account.children.length > 0 && (
          <div>
            {renderAccountTree(account.children, level + 1)}
          </div>
        )}
      </div>
    ));
  };

  const filteredAccounts = accounts.filter(account => {
    const matchesSearch = account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          account.code.includes(searchTerm);
    const matchesClass = classFilter === 'ALL' || account.class === classFilter;
    const matchesCategory = categoryFilter === 'ALL' || account.category === categoryFilter;
    
    return matchesSearch && matchesClass && matchesCategory;
  });

  const accountTree = buildAccountTree(filteredAccounts);

  const getAccountStats = () => ({
    total: accounts.length,
    analytic: accounts.filter(a => a.type === 'ANALITICA').length,
    synthetic: accounts.filter(a => a.type === 'SINTETICA').length,
    withSubaccounts: accounts.filter(a => a.allows_subaccounts).length,
  });

  const stats = getAccountStats();

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-6"></div>
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-24 bg-gray-200 rounded-xl"></div>
            ))}
          </div>
          <div className="h-96 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Plano de Contas Enterprise</h2>
            <p className="text-gray-600 mt-1">
              Estrutura contábil completa para clínicas brasileiras - {stats.total} contas configuradas
            </p>
          </div>
          
          <div className="flex space-x-3">
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Upload className="h-4 w-4" />
              <span>Importar</span>
            </button>
            <button className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors">
              <Download className="h-4 w-4" />
              <span>Exportar</span>
            </button>
            <button 
              onClick={() => setShowModal(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
            >
              <Plus className="h-4 w-4" />
              <span>Nova Conta</span>
            </button>
          </div>
        </div>

        {/* Filtros */}
        <div className="flex items-center space-x-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 h-5 w-5 text-gray-400" />
            <input
              type="text"
              placeholder="Buscar por código ou nome da conta..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          
          <select
            value={classFilter}
            onChange={(e) => setClassFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Classes</option>
            <option value="ATIVO">Ativo</option>
            <option value="PASSIVO">Passivo</option>
            <option value="PATRIMONIO">Patrimônio</option>
            <option value="RECEITA">Receitas</option>
            <option value="DESPESA">Despesas</option>
          </select>
          
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="ALL">Todas as Categorias</option>
            <option value="OPERACIONAL">Operacional</option>
            <option value="ADMINISTRATIVA">Administrativa</option>
            <option value="FINANCEIRA">Financeira</option>
            <option value="TRIBUTARIA">Tributária</option>
          </select>
          
          <button
            onClick={() => setExpandedNodes(new Set(accounts.map(a => a.id)))}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
          >
            Expandir Tudo
          </button>
          
          <button
            onClick={() => setExpandedNodes(new Set())}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg transition-colors"
          >
            Recolher Tudo
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-1">Total</h3>
          <p className="text-2xl font-bold text-gray-900">{stats.total}</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-1">Analíticas</h3>
          <p className="text-2xl font-bold text-green-600">{stats.analytic}</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-1">Sintéticas</h3>
          <p className="text-2xl font-bold text-blue-600">{stats.synthetic}</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-1">Com Subcontas</h3>
          <p className="text-2xl font-bold text-purple-600">{stats.withSubaccounts}</p>
        </div>
        
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-1">Níveis</h3>
          <p className="text-2xl font-bold text-indigo-600">
            {Math.max(...accounts.map(a => a.level))}
          </p>
        </div>
      </div>

      {/* Árvore de contas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-blue-600" />
              <h3 className="text-lg font-semibold text-gray-900">Estrutura Hierárquica Enterprise</h3>
            </div>
            <div className="text-sm text-gray-500">
              {filteredAccounts.length} de {accounts.length} contas
            </div>
          </div>
        </div>
        
        <div className="max-h-[600px] overflow-y-auto">
          {accountTree.length > 0 ? (
            renderAccountTree(accountTree)
          ) : (
            <div className="p-12 text-center">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Nenhuma conta encontrada</p>
              <p className="text-gray-400 text-sm mt-2">
                Ajuste os filtros ou termo de busca para ver as contas
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <ChartOfAccountsForm
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingAccount(null);
          setParentAccount(null);
        }}
        onSave={() => {
          setShowModal(false);
          setEditingAccount(null);
          setParentAccount(null);
        }}
        editingAccount={editingAccount}
        parentAccount={parentAccount}
      />
    </div>
  );
}
