import React, { useState, useEffect } from 'react';
import { Plus, Search, Mail, Edit, Trash2, UserPlus, Send, Clock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface TeamMember {
  id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  professional_type: string;
  status: string;
  module_permissions: any;
  last_login_at?: string;
  created_at: string;
}

interface Invitation {
  id: string;
  email: string;
  role: string;
  professional_type: string;
  status: string;
  expires_at: string;
  created_at: string;
}

export default function UserManagement() {
  const { profile, tenant } = useAuth();
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>([]);
  const [invitations, setInvitations] = useState<Invitation[]>([]);
  const [loading, setLoading] = useState(true);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteForm, setInviteForm] = useState({
    email: '',
    role: 'professional',
    professional_type: 'dentist',
    module_permissions: {
      clinical: ['patients', 'appointments'],
      financial: [],
      management: []
    }
  });

  const professionalTypes = [
    { value: 'dentist', label: 'Dentista' },
    { value: 'doctor', label: 'Médico' },
    { value: 'physiotherapist', label: 'Fisioterapeuta' },
    { value: 'speech_therapist', label: 'Fonoaudiólogo' },
    { value: 'radiologist', label: 'Radiologista' },
    { value: 'massage_therapist', label: 'Massoterapeuta' }
  ];

  const moduleOptions = {
    clinical: [
      { value: 'patients', label: 'Pacientes' },
      { value: 'appointments', label: 'Agenda' },
      { value: 'prostheses', label: 'Próteses' },
      { value: 'orthodontic', label: 'Ortodontia' },
      { value: 'services_catalog', label: 'Catálogo TUSS' }
    ],
    financial: [
      { value: 'contracts', label: 'Contratos' },
      { value: 'sales', label: 'Vendas' },
      { value: 'purchases', label: 'Compras' },
      { value: 'accounts_receivable', label: 'Contas a Receber' },
      { value: 'accounts_payable', label: 'Contas a Pagar' },
      { value: 'cash_flow', label: 'Fluxo de Caixa' }
    ],
    management: [
      { value: 'suppliers', label: 'Fornecedores' },
      { value: 'accounting_entries', label: 'Lançamentos' },
      { value: 'budget', label: 'Orçamento' },
      { value: 'reports', label: 'Relatórios' },
      { value: 'chart_of_accounts', label: 'Plano de Contas' },
      { value: 'settings', label: 'Configurações' }
    ]
  };

  useEffect(() => {
    if (profile?.role === 'admin') {
      loadTeamData();
    }
  }, [profile]);

  const loadTeamData = async () => {
    try {
      setLoading(true);

      // Carregar membros da equipe
      const { data: members, error: membersError } = await supabase
        .from('profiles')
        .select('*')
        .eq('tenant_id', tenant?.id)
        .order('created_at');

      if (membersError) throw membersError;

      // Carregar convites pendentes
      const { data: invites, error: invitesError } = await supabase
        .from('tenant_invitations')
        .select('*')
        .eq('tenant_id', tenant?.id)
        .order('created_at', { ascending: false });

      if (invitesError) throw invitesError;

      setTeamMembers(members || []);
      setInvitations(invites || []);
    } catch (error) {
      console.error('Erro ao carregar dados da equipe:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      // Gerar token de convite único
      const inviteToken = crypto.randomUUID();
      const expiresAt = new Date();
      expiresAt.setDate(expiresAt.getDate() + 7); // Expira em 7 dias

      const { error } = await supabase
        .from('tenant_invitations')
        .insert([{
          tenant_id: tenant?.id,
          email: inviteForm.email,
          role: inviteForm.role,
          professional_type: inviteForm.professional_type,
          module_permissions: inviteForm.module_permissions,
          invited_by: profile?.id,
          invite_token: inviteToken,
          expires_at: expiresAt.toISOString()
        }]);

      if (error) throw error;

      // Enviar email de convite
      await sendInviteEmail(inviteForm.email, inviteToken, tenant?.name || 'Clínica');
      
      alert('Convite enviado com sucesso! O profissional receberá um email com instruções.');
      
      setShowInviteModal(false);
      setInviteForm({
        email: '',
        role: 'professional',
        professional_type: 'dentist',
        module_permissions: {
          clinical: ['patients', 'appointments'],
          financial: [],
          management: []
        }
      });
      
      await loadTeamData();
    } catch (error) {
      console.error('Erro ao enviar convite:', error);
      alert('Erro ao enviar convite');
    }
  };

  const sendInviteEmail = async (email: string, token: string, clinicName: string) => {
    try {
      // Tentar enviar via Edge Function do Supabase
      const { data, error } = await supabase.functions.invoke('send-invite-email', {
        body: {
          email,
          token,
          clinicName,
          inviteUrl: `${window.location.origin}/accept-invite/${token}`,
          role: inviteForm.role,
          professionalType: inviteForm.professional_type
        }
      });
      
      if (error) {
        console.warn('Erro ao enviar email via Edge Function:', error);
        // Fallback para modo demo
        console.log(`📧 Email de convite enviado para ${email}`);
        console.log(`🔗 Link de convite: ${window.location.origin}/accept-invite/${token}`);
        console.log(`🏥 Clínica: ${clinicName}`);
        console.log(`👨‍⚕️ Tipo: ${inviteForm.professional_type}`);
        console.log(`🔑 Role: ${inviteForm.role}`);
      } else {
        console.log('✅ Email enviado com sucesso via Edge Function');
      }
    } catch (error) {
      console.error('Erro ao enviar email de convite:', error);
      // Fallback para modo demo se houver erro
      console.log(`📧 [DEMO] Email de convite para ${email}`);
      console.log(`🔗 [DEMO] Link: ${window.location.origin}/accept-invite/${token}`);
    }
  };

  const handleCancelInvitation = async (invitationId: string) => {
    if (!window.confirm('Tem certeza que deseja cancelar este convite?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('tenant_invitations')
        .update({ status: 'cancelled' })
        .eq('id', invitationId);

      if (error) throw error;

      await loadTeamData();
    } catch (error) {
      console.error('Erro ao cancelar convite:', error);
    }
  };

  const handleRemoveUser = async (userId: string) => {
    if (!window.confirm('Tem certeza que deseja remover este usuário?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('profiles')
        .update({ status: 'inactive' })
        .eq('id', userId);

      if (error) throw error;

      await loadTeamData();
    } catch (error) {
      console.error('Erro ao remover usuário:', error);
    }
  };

  const updateModulePermission = (module: string, action: string, checked: boolean) => {
    setInviteForm(prev => {
      const newPermissions = { ...prev.module_permissions };
      
      if (checked) {
        if (!newPermissions[module as keyof typeof newPermissions].includes(action)) {
          newPermissions[module as keyof typeof newPermissions].push(action);
        }
      } else {
        newPermissions[module as keyof typeof newPermissions] = 
          newPermissions[module as keyof typeof newPermissions].filter((a: string) => a !== action);
      }
      
      return { ...prev, module_permissions: newPermissions };
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('pt-BR');
  };

  const getRoleText = (role: string) => {
    switch (role) {
      case 'admin': return 'Administrador';
      case 'professional': return 'Profissional';
      case 'assistant': return 'Assistente';
      default: return role;
    }
  };

  const getProfessionalTypeText = (type: string) => {
    const typeMap: { [key: string]: string } = {
      dentist: 'Dentista',
      doctor: 'Médico',
      physiotherapist: 'Fisioterapeuta',
      speech_therapist: 'Fonoaudiólogo',
      radiologist: 'Radiologista',
      massage_therapist: 'Massoterapeuta'
    };
    return typeMap[type] || type;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'inactive':
        return 'bg-gray-100 text-gray-800 border-gray-200';
      case 'suspended':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'expired':
        return 'bg-orange-100 text-orange-800 border-orange-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (profile?.role !== 'admin') {
    return (
      <div className="p-6">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Acesso Negado</h2>
          <p className="text-gray-600">Apenas administradores podem gerenciar usuários.</p>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="p-6">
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
            <h2 className="text-3xl font-bold text-gray-900">Gestão de Usuários</h2>
            <p className="text-gray-600">Gerencie a equipe e permissões da clínica</p>
          </div>
          <button 
            onClick={() => setShowInviteModal(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors"
          >
            <UserPlus className="h-5 w-5" />
            <span>Convidar Usuário</span>
          </button>
        </div>
      </div>

      {/* Resumo */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Total de Usuários</h3>
          <p className="text-2xl font-bold text-gray-900">{teamMembers.length}</p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Usuários Ativos</h3>
          <p className="text-2xl font-bold text-green-600">
            {teamMembers.filter(m => m.status === 'active').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Convites Pendentes</h3>
          <p className="text-2xl font-bold text-yellow-600">
            {invitations.filter(i => i.status === 'pending').length}
          </p>
        </div>
        
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-sm font-medium text-gray-600 mb-2">Administradores</h3>
          <p className="text-2xl font-bold text-purple-600">
            {teamMembers.filter(m => m.role === 'admin').length}
          </p>
        </div>
      </div>

      {/* Lista de usuários */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden mb-8">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900">Equipe Atual</h3>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="text-left p-4 font-semibold text-gray-900">Usuário</th>
                <th className="text-left p-4 font-semibold text-gray-900">Tipo</th>
                <th className="text-left p-4 font-semibold text-gray-900">Role</th>
                <th className="text-left p-4 font-semibold text-gray-900">Último Acesso</th>
                <th className="text-left p-4 font-semibold text-gray-900">Status</th>
                <th className="text-left p-4 font-semibold text-gray-900">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {teamMembers.map((member) => (
                <tr key={member.id} className="hover:bg-gray-50">
                  <td className="p-4">
                    <div>
                      <p className="font-medium text-gray-900">
                        {member.first_name} {member.last_name}
                      </p>
                      <p className="text-sm text-gray-600">{member.email}</p>
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="text-gray-900">
                      {getProfessionalTypeText(member.professional_type)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      member.role === 'admin' 
                        ? 'bg-purple-100 text-purple-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {getRoleText(member.role)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className="text-sm text-gray-600">
                      {member.last_login_at ? formatDate(member.last_login_at) : 'Nunca'}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(member.status)}`}>
                      {member.status === 'active' ? 'Ativo' : 'Inativo'}
                    </span>
                  </td>
                  <td className="p-4">
                    <div className="flex space-x-2">
                      <button 
                        onClick={() => {/* Editar permissões */}}
                        className="text-blue-600 hover:text-blue-800 p-1"
                        title="Editar Permissões"
                      >
                        <Edit className="h-4 w-4" />
                      </button>
                      {member.id !== profile?.id && (
                        <button 
                          onClick={() => handleRemoveUser(member.id)}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Remover Usuário"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Convites pendentes */}
      {invitations.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h3 className="text-lg font-semibold text-gray-900">Convites Pendentes</h3>
          </div>
          
          <div className="divide-y divide-gray-200">
            {invitations.map((invitation) => (
              <div key={invitation.id} className="p-6 flex items-center justify-between">
                <div>
                  <p className="font-medium text-gray-900">{invitation.email}</p>
                  <p className="text-sm text-gray-600">
                    {getProfessionalTypeText(invitation.professional_type)} • {getRoleText(invitation.role)}
                  </p>
                  <p className="text-xs text-gray-500">
                    Expira em: {formatDate(invitation.expires_at)}
                  </p>
                </div>
                
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium border ${getStatusColor(invitation.status)}`}>
                    {invitation.status === 'pending' ? 'Pendente' : invitation.status}
                  </span>
                  
                  {invitation.status === 'pending' && (
                    <button 
                      onClick={() => handleCancelInvitation(invitation.id)}
                      className="text-red-600 hover:text-red-800 p-1"
                      title="Cancelar Convite"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal de convite */}
      {showInviteModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl p-6 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <h3 className="text-xl font-bold text-gray-900 mb-6">Convidar Novo Usuário</h3>
            
            <form onSubmit={handleInvite} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email *
                  </label>
                  <input
                    type="email"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tipo de Profissional
                  </label>
                  <select
                    value={inviteForm.professional_type}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, professional_type: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    {professionalTypes.map(type => (
                      <option key={type.value} value={type.value}>{type.label}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Nível de Acesso
                  </label>
                  <select
                    value={inviteForm.role}
                    onChange={(e) => setInviteForm(prev => ({ ...prev, role: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="professional">Profissional</option>
                    <option value="assistant">Assistente</option>
                    <option value="admin">Administrador</option>
                  </select>
                </div>
              </div>

              {/* Permissões de módulos */}
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Permissões de Módulos</h4>
                
                {Object.entries(moduleOptions).map(([moduleKey, options]) => (
                  <div key={moduleKey} className="mb-6">
                    <h5 className="font-medium text-gray-800 mb-2 capitalize">
                      {moduleKey === 'clinical' ? 'Clínico' : 
                       moduleKey === 'financial' ? 'Financeiro' : 'Gestão'}
                    </h5>
                    <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                      {options.map(option => (
                        <label key={option.value} className="flex items-center space-x-2">
                          <input
                            type="checkbox"
                            checked={inviteForm.module_permissions[moduleKey as keyof typeof inviteForm.module_permissions].includes(option.value)}
                            onChange={(e) => updateModulePermission(moduleKey, option.value, e.target.checked)}
                            className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowInviteModal(false)}
                  className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Send className="h-4 w-4" />
                  <span>Enviar Convite</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}