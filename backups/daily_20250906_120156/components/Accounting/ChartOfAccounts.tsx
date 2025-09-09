import React, { useState, useEffect } from 'react';
import { Plus, Search, Edit, Trash2, BookOpen, ChevronRight, ChevronDown } from 'lucide-react';
import ChartOfAccountsForm from './ChartOfAccountsForm';
import type { ChartOfAccounts } from '../../types/accounting';
import { CURRENT_TENANT_ID } from '../../lib/supabase';

export default function ChartOfAccountsComponent() {
  const [accounts, setAccounts] = useState<ChartOfAccounts[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [showModal, setShowModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<ChartOfAccounts | null>(null);
  const [parentAccount, setParentAccount] = useState<ChartOfAccounts | null>(null);

  // Mock data baseado no plano de contas brasileiro
  const mockAccountsRaw: ChartOfAccounts[] = [
    // ATIVO
    { id: '1', tenant_id: CURRENT_TENANT_ID, code: '1', name: 'ATIVO', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'ATIVO', subgroup: '', level: 1, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '2', tenant_id: CURRENT_TENANT_ID, code: '1.1', name: 'ATIVO CIRCULANTE', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: '', parent_id: '1', level: 2, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '3', tenant_id: CURRENT_TENANT_ID, code: '1.1.1', name: 'Disponível', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '2', level: 3, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '4', tenant_id: CURRENT_TENANT_ID, code: '1.1.1.001', name: 'Caixa Geral', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '3', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    { id: '5', tenant_id: CURRENT_TENANT_ID, code: '1.1.1.002', name: 'Banco Bradesco CC', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'DISPONIVEL', parent_id: '3', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    { id: '6', tenant_id: CURRENT_TENANT_ID, code: '1.1.2', name: 'Contas a Receber', type: 'SINTETICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '2', level: 3, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '7', tenant_id: CURRENT_TENANT_ID, code: '1.1.2.001', name: 'Clientes Nacionais', type: 'ANALITICA', nature: 'DEBITO', class: 'ATIVO', group: 'CIRCULANTE', subgroup: 'RECEBER', parent_id: '6', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    
    // PASSIVO
    { id: '8', tenant_id: CURRENT_TENANT_ID, code: '2', name: 'PASSIVO', type: 'SINTETICA', nature: 'CREDITO', class: 'PASSIVO', group: 'PASSIVO', subgroup: '', level: 1, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '9', tenant_id: CURRENT_TENANT_ID, code: '2.1', name: 'PASSIVO CIRCULANTE', type: 'SINTETICA', nature: 'CREDITO', class: 'PASSIVO', group: 'CIRCULANTE', subgroup: '', parent_id: '8', level: 2, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '10', tenant_id: CURRENT_TENANT_ID, code: '2.1.1.001', name: 'Fornecedores Nacionais', type: 'ANALITICA', nature: 'CREDITO', class: 'PASSIVO', group: 'CIRCULANTE', subgroup: 'PAGAR', parent_id: '9', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    
    // RECEITAS
    { id: '11', tenant_id: CURRENT_TENANT_ID, code: '4', name: 'RECEITAS', type: 'SINTETICA', nature: 'CREDITO', class: 'RECEITA', group: 'RECEITAS', subgroup: '', level: 1, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '12', tenant_id: CURRENT_TENANT_ID, code: '4.1.1.001', name: 'Receita de Consultas', type: 'ANALITICA', nature: 'CREDITO', class: 'RECEITA', group: 'OPERACIONAL', subgroup: 'CONSULTAS', parent_id: '11', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    { id: '13', tenant_id: CURRENT_TENANT_ID, code: '4.1.1.002', name: 'Receita de Exames', type: 'ANALITICA', nature: 'CREDITO', class: 'RECEITA', group: 'OPERACIONAL', subgroup: 'EXAMES', parent_id: '11', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    
    // DESPESAS
    { id: '14', tenant_id: CURRENT_TENANT_ID, code: '5', name: 'DESPESAS', type: 'SINTETICA', nature: 'DEBITO', class: 'DESPESA', group: 'DESPESAS', subgroup: '', level: 1, accepts_entry: false, active: true, created_at: '', updated_at: '' },
    { id: '15', tenant_id: CURRENT_TENANT_ID, code: '5.1.1.001', name: 'Salários e Ordenados', type: 'ANALITICA', nature: 'DEBITO', class: 'DESPESA', group: 'PESSOAL', subgroup: 'SALARIOS', parent_id: '14', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
    { id: '16', tenant_id: CURRENT_TENANT_ID, code: '5.1.2.001', name: 'Material de Escritório', type: 'ANALITICA', nature: 'DEBITO', class: 'DESPESA', group: 'ADMINISTRATIVA', subgroup: 'MATERIAL', parent_id: '14', level: 4, accepts_entry: true, active: true, created_at: '', updated_at: '' },
  ];

  const mockAccounts: ChartOfAccounts[] = mockAccountsRaw.map(a => ({
    ...a,
    tenant_id: CURRENT_TENANT_ID
  }));

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setAccounts(mockAccounts);
      setLoading(false);
    }, 500);
  }, []);

  const buildAccountTree = (accounts: ChartOfAccounts[]) => {
    const accountMap = new Map<string, ChartOfAccounts & { children: ChartOfAccounts[] }>();
    
    // Criar mapa com todos os accounts
    accounts.forEach(account => {
      accountMap.set(account.id, { ...account, children: [] });
    });
    
    // Construir árvore
    const rootAccounts: (ChartOfAccounts & { children: ChartOfAccounts[] })[] = [];
    
    accounts.forEach(account => {
      const accountWithChildren = accountMap.get(account.id)!;
      
      if (account.parent_id) {
        const parent = accountMap.get(account.parent_id);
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

  const renderAccountTree = (accounts: (ChartOfAccounts & { children: ChartOfAccounts[] })[], level = 0) => {
    return accounts.map(account => (
      <div key={account.id}>
        <div 
          className={`flex items-center py-2 px-4 hover:bg-gray-50 border-l-4 ${
            account.class === 'ATIVO' ? 'border-blue-400' :
            account.class === 'PASSIVO' ? 'border-red-400' :
            account.class === 'RECEITA' ? 'border-green-400' :
            account.class === 'DESPESA' ? 'border-orange-400' :
            'border-purple-400'
          }`}
          style={{ paddingLeft: `${level * 20 + 16}px` }}
        >
          <div className="flex items-center flex-1">
            {account.children.length > 0 ? (
              <button
                onClick={() => toggleNode(account.id)}
                className="mr-2 p-1 hover:bg-gray-200 rounded"
              >
                {expandedNodes.has(account.id) ? (
                  <ChevronDown className="h-4 w-4" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            ) : (
              <div className="w-6 mr-2" />
            )}
            
            <div className="flex-1">
              <div className="flex items-center space-x-3">
                <span className="font-mono text-sm font-medium text-gray-700">
                  {account.code}
                </span>
                <span className={`font-medium ${
                  account.type === 'SINTETICA' ? 'text-gray-900' : 'text-gray-700'
                }`}>
                  {account.name}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  account.type === 'SINTETICA' 
                    ? 'bg-blue-100 text-blue-800' 
                    : 'bg-green-100 text-green-800'
                }`}>
                  {account.type}
                </span>
                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                  account.nature === 'DEBITO' 
                    ? 'bg-red-100 text-red-800' 
                    : 'bg-blue-100 text-blue-800'
                }`}>
                  {account.nature}
                </span>
              </div>
            </div>
          </div>
          
          <div className="flex space-x-2">
            <button 
              onClick={() => {/* Editar */}}
              className="text-blue-600 hover:text-blue-800 p-1"
              title="Editar"
            >
              <Edit className="h-4 w-4" />
            </button>
            {account.accepts_entry && (
              <button 
                onClick={() => {/* Excluir */}}
                className="text-red-600 hover:text-red-800 p-1"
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

  const filteredAccounts = accounts.filter(account =>
    account.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    account.code.includes(searchTerm)
  );

  const accountTree = buildAccountTree(filteredAccounts);

  if (loading) {
    return (
      <div className="p-6 max-w-7xl mx-auto">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-6"></div>
          <div className="h-64 bg-gray-200 rounded-xl"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-900">Plano de Contas</h2>
            <p className="text-gray-600">Estrutura contábil baseada no padrão ECD/SPED</p>
          </div>
          <button 
            onClick={() => setShowModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <Plus className="h-5 w-5" />
            <span>Nova Conta</span>
          </button>
        </div>

        {/* Busca */}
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

      {/* Legenda */}
      <div className="bg-white p-4 rounded-lg border border-gray-200 mb-6">
        <h3 className="font-semibold text-gray-900 mb-3">Legenda das Classes Contábeis</h3>
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-blue-400 rounded"></div>
            <span className="text-sm text-gray-700">Ativo</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-red-400 rounded"></div>
            <span className="text-sm text-gray-700">Passivo</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-purple-400 rounded"></div>
            <span className="text-sm text-gray-700">Patrimônio</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-green-400 rounded"></div>
            <span className="text-sm text-gray-700">Receitas</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-4 h-4 bg-orange-400 rounded"></div>
            <span className="text-sm text-gray-700">Despesas</span>
          </div>
        </div>
      </div>

      {/* Árvore de contas */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-2">
            <BookOpen className="h-5 w-5 text-blue-600" />
            <h3 className="text-lg font-semibold text-gray-900">Estrutura Hierárquica</h3>
          </div>
        </div>
        
        <div className="max-h-96 overflow-y-auto">
          {accountTree.length > 0 ? (
            renderAccountTree(accountTree)
          ) : (
            <div className="p-8 text-center">
              <BookOpen className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">Nenhuma conta encontrada</p>
              <p className="text-gray-400 text-sm mt-2">
                {searchTerm 
                  ? 'Tente ajustar o termo de busca'
                  : 'Clique em "Nova Conta" para criar a primeira conta'
                }
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Contas</h3>
          <p className="text-2xl font-bold text-gray-900">{accounts.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Contas Analíticas</h3>
          <p className="text-2xl font-bold text-green-600">
            {accounts.filter(a => a.type === 'ANALITICA').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Contas Sintéticas</h3>
          <p className="text-2xl font-bold text-blue-600">
            {accounts.filter(a => a.type === 'SINTETICA').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Níveis Hierárquicos</h3>
          <p className="text-2xl font-bold text-purple-600">
            {Math.max(...accounts.map(a => a.level))}
          </p>
        </div>
      </div>

      {/* Modal de formulário */}
      <ChartOfAccountsForm
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingAccount(null);
          setParentAccount(null);
        }}
        onSave={() => {
          // TODO: Recarregar dados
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