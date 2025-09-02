import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Trash2, 
  Shield, 
  UserCheck, 
  UserX,
  Mail,
  Phone,
  Badge
} from 'lucide-react';
import { usePermissions } from '../../../hooks/usePermissions';
import { useAuditLogs } from '../../../hooks/useAuditLogs';
import type { UserWithPermissions, AccessProfile, CreateUserRequest } from '../../../types/permissions';

interface UserManagementProps {
  tenantId?: string;
}

export const UserManagement: React.FC<UserManagementProps> = ({ tenantId }) => {
  const { 
    loading, 
    error, 
    users, 
    profiles, 
    loadUsers, 
    loadProfiles,
    createUser, 
    toggleUserStatus, 
    assignProfile, 
    removeProfile,
    clearError 
  } = usePermissions();

  const { 
    logUserCreation, 
    logProfileAssignment, 
    logProfileRemoval, 
    logUserDeactivation 
  } = useAuditLogs();

  // Estados do componente
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRole, setFilterRole] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<UserWithPermissions | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);

  // Form state para criação de usuário
  const [newUser, setNewUser] = useState<CreateUserRequest>({
    first_name: '',
    last_name: '',
    email: '',
    role: 'professional',
    access_profile_id: '',
    send_invite_email: true
  });

  // Carregar dados iniciais
  useEffect(() => {
    loadUsers();
    loadProfiles();
  }, [loadUsers, loadProfiles]);

  // Filtrar usuários baseado nos critérios de busca
  const filteredUsers = users.filter(user => {
    const matchesSearch = 
      user.first_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.last_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesRole = filterRole === 'all' || user.role === filterRole;
    const matchesStatus = filterStatus === 'all' || 
      (filterStatus === 'active' && user.active) ||
      (filterStatus === 'inactive' && !user.active);

    return matchesSearch && matchesRole && matchesStatus;
  });

  /**
   * Criar novo usuário
   */
  const handleCreateUser = async () => {
    try {
      const createdUser = await createUser(newUser);
      
      if (createdUser) {
        // Log da criação
        await logUserCreation(
          createdUser.id,
          `${newUser.first_name} ${newUser.last_name}`,
          newUser.email,
          newUser.role,
          profiles.find(p => p.id === newUser.access_profile_id)?.name || 'Sem perfil',
          'system', // TODO: Obter usuário atual
          'Administrador Sistema'
        );

        // Fechar modal e resetar form
        setShowCreateModal(false);
        setNewUser({
          first_name: '',
          last_name: '',
          email: '',
          role: 'professional',
          access_profile_id: '',
          send_invite_email: true
        });
      }
    } catch (err) {
      console.error('Erro ao criar usuário:', err);
    }
  };

  /**
   * Alternar status do usuário (ativo/inativo)
   */
  const handleToggleUserStatus = async (userId: string, currentStatus: boolean) => {
    const user = users.find(u => u.id === userId);
    if (!user) return;

    const newStatus = !currentStatus;
    const success = await toggleUserStatus(userId, newStatus);
    
    if (success && !newStatus) {
      // Log da desativação
      await logUserDeactivation(
        userId,
        `${user.first_name} ${user.last_name}`,
        'system',
        'Administrador Sistema'
      );
    }
  };

  /**
   * Atribuir perfil a usuário
   */
  const handleAssignProfile = async (userId: string, profileId: string) => {
    const user = users.find(u => u.id === userId);
    const profile = profiles.find(p => p.id === profileId);
    
    if (!user || !profile) return;

    const success = await assignProfile(userId, profileId, 'system');
    
    if (success) {
      await logProfileAssignment(
        userId,
        `${user.first_name} ${user.last_name}`,
        profile.name,
        'system',
        'Administrador Sistema'
      );
    }
  };

  /**
   * Remover perfil de usuário
   */
  const handleRemoveProfile = async (userId: string, profileId: string) => {
    const user = users.find(u => u.id === userId);
    const profile = profiles.find(p => p.id === profileId);
    
    if (!user || !profile) return;

    const success = await removeProfile(userId, profileId);
    
    if (success) {
      await logProfileRemoval(
        userId,
        `${user.first_name} ${user.last_name}`,
        profile.name,
        'system',
        'Administrador Sistema'
      );
    }
  };

  /**
   * Obter cor do perfil baseado no tipo
   */
  const getProfileColor = (profileName: string): string => {
    const colors: Record<string, string> = {
      'Proprietário': 'bg-red-500 text-white',
      'Administrador Geral': 'bg-purple-500 text-white',
      'Profissional Clínico': 'bg-blue-500 text-white',
      'Assistente Clínico': 'bg-green-500 text-white',
      'Recepcionista': 'bg-gray-500 text-white'
    };
    
    return colors[profileName] || 'bg-gray-400 text-white';
  };

  /**
   * Obter ícone do status
   */
  const getStatusIcon = (active: boolean) => {
    return active ? (
      <UserCheck className="w-4 h-4 text-green-500" />
    ) : (
      <UserX className="w-4 h-4 text-red-500" />
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div className="flex items-center space-x-2">
          <Users className="w-6 h-6" />
          <h2 className="text-2xl font-bold">Gestão de Usuários</h2>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 flex items-center space-x-2"
        >
          <Plus className="w-4 h-4" />
          <span>Novo Usuário</span>
        </button>
      </div>

      {/* Filtros e Busca */}
      <div className="bg-white rounded-lg border p-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Busca */}
          <div className="flex-1">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar por nome ou email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          {/* Filtro por Role */}
          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterRole}
              onChange={(e) => setFilterRole(e.target.value)}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos os Papéis</option>
              <option value="owner">Proprietário</option>
              <option value="admin">Administrador</option>
              <option value="professional">Profissional</option>
              <option value="dentist">Dentista</option>
              <option value="assistant">Assistente</option>
              <option value="receptionist">Recepcionista</option>
            </select>
          </div>

          {/* Filtro por Status */}
          <div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">Todos os Status</option>
              <option value="active">Ativos</option>
              <option value="inactive">Inativos</option>
            </select>
          </div>
        </div>
      </div>

      {/* Estatísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <Users className="w-5 h-5 text-blue-500" />
            <div>
              <p className="text-sm text-gray-500">Total Usuários</p>
              <p className="text-2xl font-bold">{users.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <UserCheck className="w-5 h-5 text-green-500" />
            <div>
              <p className="text-sm text-gray-500">Ativos</p>
              <p className="text-2xl font-bold">{users.filter(u => u.active).length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <UserX className="w-5 h-5 text-red-500" />
            <div>
              <p className="text-sm text-gray-500">Inativos</p>
              <p className="text-2xl font-bold">{users.filter(u => !u.active).length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white rounded-lg border p-4">
          <div className="flex items-center space-x-2">
            <Shield className="w-5 h-5 text-orange-500" />
            <div>
              <p className="text-sm text-gray-500">Sem Perfil</p>
              <p className="text-2xl font-bold">
                {users.filter(u => !u.access_assignments?.length).length}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Lista de Usuários */}
      <div className="bg-white rounded-lg border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Usuário
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Papel
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Perfis de Acesso
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                  Criado em
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                  Ações
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center">
                        <span className="text-blue-600 font-semibold">
                          {user.first_name.charAt(0)}{user.last_name.charAt(0)}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium">{user.first_name} {user.last_name}</p>
                        <div className="flex items-center space-x-1 text-sm text-gray-500">
                          <Mail className="w-3 h-3" />
                          <span>{user.email}</span>
                        </div>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                      <Badge className="w-3 h-3 mr-1" />
                      {user.role}
                    </span>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1">
                      {user.access_assignments?.map((assignment) => (
                        <span
                          key={assignment.id}
                          className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getProfileColor(assignment.access_profile?.name || '')}`}
                        >
                          {assignment.access_profile?.name}
                        </span>
                      ))}
                      {!user.access_assignments?.length && (
                        <span className="text-sm text-orange-500">Sem perfis</span>
                      )}
                    </div>
                  </td>
                  
                  <td className="px-6 py-4">
                    <div className="flex items-center space-x-1">
                      {getStatusIcon(user.active)}
                      <span className={user.active ? 'text-green-700' : 'text-red-700'}>
                        {user.active ? 'Ativo' : 'Inativo'}
                      </span>
                    </div>
                  </td>
                  
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {new Date(user.created_at).toLocaleDateString('pt-BR')}
                  </td>
                  
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      onClick={() => handleToggleUserStatus(user.id, user.active)}
                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                        user.active 
                          ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                          : 'bg-green-100 text-green-700 hover:bg-green-200'
                      }`}
                    >
                      {user.active ? 'Desativar' : 'Ativar'}
                    </button>
                    
                    <button
                      onClick={() => {
                        setSelectedUser(user);
                        setShowEditModal(true);
                      }}
                      className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-blue-100 text-blue-700 hover:bg-blue-200"
                    >
                      <Edit className="w-3 h-3" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredUsers.length === 0 && (
          <div className="text-center py-12">
            <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Nenhum usuário encontrado</p>
          </div>
        )}
      </div>

      {/* Modal de Criação de Usuário */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 w-full max-w-md">
            <h3 className="text-lg font-semibold mb-4">Criar Novo Usuário</h3>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  placeholder="Nome"
                  value={newUser.first_name}
                  onChange={(e) => setNewUser({...newUser, first_name: e.target.value})}
                  className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  placeholder="Sobrenome"
                  value={newUser.last_name}
                  onChange={(e) => setNewUser({...newUser, last_name: e.target.value})}
                  className="border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
                />
              </div>
              
              <input
                type="email"
                placeholder="Email"
                value={newUser.email}
                onChange={(e) => setNewUser({...newUser, email: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              />
              
              <select
                value={newUser.role}
                onChange={(e) => setNewUser({...newUser, role: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="professional">Profissional</option>
                <option value="admin">Administrador</option>
                <option value="dentist">Dentista</option>
                <option value="assistant">Assistente</option>
                <option value="receptionist">Recepcionista</option>
              </select>
              
              <select
                value={newUser.access_profile_id || ''}
                onChange={(e) => setNewUser({...newUser, access_profile_id: e.target.value})}
                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500"
              >
                <option value="">Selecione um perfil de acesso</option>
                {profiles.map(profile => (
                  <option key={profile.id} value={profile.id}>
                    {profile.name}
                  </option>
                ))}
              </select>
              
              <label className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  checked={newUser.send_invite_email}
                  onChange={(e) => setNewUser({...newUser, send_invite_email: e.target.checked})}
                  className="rounded border-gray-300"
                />
                <span className="text-sm">Enviar email de convite</span>
              </label>
            </div>
            
            <div className="flex justify-end space-x-2 mt-6">
              <button
                onClick={() => setShowCreateModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateUser}
                disabled={!newUser.first_name || !newUser.last_name || !newUser.email}
                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 disabled:opacity-50"
              >
                Criar Usuário
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Exibir erros */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={clearError}
            className="text-sm text-red-600 hover:text-red-800 mt-2"
          >
            Fechar
          </button>
        </div>
      )}

      {/* Loading */}
      {loading && (
        <div className="text-center py-4">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto"></div>
          <p className="text-gray-500 mt-2">Carregando...</p>
        </div>
      )}
    </div>
  );
};
