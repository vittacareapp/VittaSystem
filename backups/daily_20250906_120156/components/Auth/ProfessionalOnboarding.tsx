import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Building2, User, CreditCard, CheckCircle, ArrowRight, AlertCircle } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';

interface InvitationData {
  id: string;
  tenant_id: string;
  email: string;
  role: string;
  professional_type: string;
  module_permissions: any;
  tenant: {
    name: string;
    cnpj: string;
  };
}

export default function ProfessionalOnboarding() {
  const { token } = useParams<{ token: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [invitation, setInvitation] = useState<InvitationData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [currentStep, setCurrentStep] = useState(1);
  
  const [formData, setFormData] = useState({
    // Dados pessoais
    first_name: '',
    last_name: '',
    cpf: '',
    phone: '',
    birth_date: '',
    
    // Dados profissionais
    council_number: '',
    council_state: 'SP',
    specialties: [] as string[],
    
    // Dados bancários
    bank_code: '',
    bank_name: '',
    agency: '',
    account_number: '',
    account_type: 'CORRENTE',
    pix_key: '',
    pix_key_type: 'CPF'
  });

  const professionalTypes = {
    dentist: { label: 'Dentista', council: 'CRO' },
    doctor: { label: 'Médico', council: 'CRM' },
    physiotherapist: { label: 'Fisioterapeuta', council: 'CREFITO' },
    speech_therapist: { label: 'Fonoaudiólogo', council: 'CREFONO' },
    radiologist: { label: 'Radiologista', council: 'CRM' },
    massage_therapist: { label: 'Massoterapeuta', council: 'CRMTC' }
  };

  const specialtiesByType = {
    dentist: ['Ortodontia', 'Implantodontia', 'Endodontia', 'Periodontia', 'Prótese', 'Cirurgia Oral'],
    doctor: ['Clínica Geral', 'Cardiologia', 'Dermatologia', 'Ginecologia', 'Pediatria', 'Ortopedia'],
    physiotherapist: ['Ortopédica', 'Neurológica', 'Respiratória', 'Esportiva', 'Pediátrica'],
    speech_therapist: ['Linguagem', 'Voz', 'Motricidade Orofacial', 'Audiologia', 'Disfagia'],
    radiologist: ['Radiologia Geral', 'Tomografia', 'Ressonância', 'Ultrassom', 'Mamografia'],
    massage_therapist: ['Relaxante', 'Terapêutica', 'Esportiva', 'Estética', 'Drenagem Linfática']
  };

  const banks = [
    { code: '001', name: 'Banco do Brasil' },
    { code: '237', name: 'Banco Bradesco' },
    { code: '341', name: 'Banco Itaú' },
    { code: '033', name: 'Banco Santander' },
    { code: '104', name: 'Caixa Econômica Federal' },
    { code: '260', name: 'Nu Pagamentos (Nubank)' },
    { code: '077', name: 'Banco Inter' },
    { code: '212', name: 'Banco Original' }
  ];

  useEffect(() => {
    if (token) {
      loadInvitation();
    }
  }, [token]);

  const loadInvitation = async () => {
    try {
      setLoading(true);
      
      const { data, error } = await supabase
        .from('tenant_invitations')
        .select(`
          *,
          tenant:tenants(name, cnpj)
        `)
        .eq('invite_token', token)
        .eq('status', 'pending')
        .gt('expires_at', new Date().toISOString())
        .single();

      if (error || !data) {
        setError('Convite inválido ou expirado');
        return;
      }

      setInvitation(data);
    } catch (error) {
      console.error('Erro ao carregar convite:', error);
      setError('Erro ao carregar dados do convite');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateCurrentStep()) {
      return;
    }

    if (currentStep < 3) {
      setCurrentStep(prev => prev + 1);
      return;
    }

    // Finalizar cadastro
    try {
      setSaving(true);
      
      if (!user) {
        setError('Usuário não autenticado');
        return;
      }

      // Atualizar perfil do usuário
      const { error: profileError } = await supabase
        .from('profiles')
        .update({
          tenant_id: invitation?.tenant_id,
          first_name: formData.first_name,
          last_name: formData.last_name,
          role: invitation?.role,
          professional_type: invitation?.professional_type,
          module_permissions: invitation?.module_permissions,
          cpf: formData.cpf,
          phone: formData.phone,
          birth_date: formData.birth_date || null,
          status: 'active'
        })
        .eq('id', user.id);

      if (profileError) throw profileError;

      // Salvar especialidades
      if (formData.specialties.length > 0) {
        const specialtyInserts = formData.specialties.map(specialty => ({
          tenant_id: invitation?.tenant_id,
          professional_id: user.id,
          specialty_name: specialty,
          council_number: formData.council_number,
          council_state: formData.council_state
        }));

        const { error: specialtyError } = await supabase
          .from('professional_specialties')
          .insert(specialtyInserts);

        if (specialtyError) throw specialtyError;
      }

      // Salvar dados bancários
      const { error: bankError } = await supabase
        .from('professional_bank_data')
        .insert([{
          tenant_id: invitation?.tenant_id,
          professional_id: user.id,
          bank_code: formData.bank_code,
          bank_name: formData.bank_name,
          agency: formData.agency,
          account_number: formData.account_number,
          account_type: formData.account_type,
          pix_key: formData.pix_key || null,
          pix_key_type: formData.pix_key ? formData.pix_key_type : null
        }]);

      if (bankError) throw bankError;

      // Marcar convite como aceito
      const { error: inviteError } = await supabase
        .from('tenant_invitations')
        .update({ status: 'accepted', accepted_at: new Date().toISOString() })
        .eq('id', invitation?.id);

      if (inviteError) throw inviteError;

      // Redirecionar para dashboard
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Erro ao finalizar cadastro:', error);
      setError('Erro ao finalizar cadastro. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  const validateCurrentStep = () => {
    switch (currentStep) {
      case 1:
        if (!formData.first_name.trim() || !formData.last_name.trim()) {
          setError('Nome e sobrenome são obrigatórios');
          return false;
        }
        if (!formData.cpf.trim()) {
          setError('CPF é obrigatório');
          return false;
        }
        break;
      case 2:
        if (!formData.council_number.trim()) {
          setError('Número do conselho é obrigatório');
          return false;
        }
        break;
      case 3:
        if (!formData.bank_code || !formData.agency.trim() || !formData.account_number.trim()) {
          setError('Dados bancários são obrigatórios');
          return false;
        }
        break;
    }
    setError('');
    return true;
  };

  const updateSpecialty = (specialty: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      specialties: checked 
        ? [...prev.specialties, specialty]
        : prev.specialties.filter(s => s !== specialty)
    }));
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Carregando convite...</p>
        </div>
      </div>
    );
  }

  if (error && !invitation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center">
        <div className="text-center">
          <AlertCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Convite Inválido</h2>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => navigate('/login')}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-lg"
          >
            Ir para Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="bg-blue-600 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
            <Building2 className="h-8 w-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Bem-vindo ao VittaCare</h1>
          <p className="text-gray-600">
            Você foi convidado para integrar a equipe da <strong>{invitation?.tenant.name}</strong>
          </p>
        </div>

        {/* Progress */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            {[
              { id: 1, title: 'Dados Pessoais', icon: User },
              { id: 2, title: 'Dados Profissionais', icon: Building2 },
              { id: 3, title: 'Dados Bancários', icon: CreditCard }
            ].map((step, index) => {
              const Icon = step.icon;
              const isActive = currentStep === step.id;
              const isCompleted = currentStep > step.id;
              
              return (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                    isCompleted 
                      ? 'bg-green-500 border-green-500 text-white' 
                      : isActive 
                        ? 'bg-blue-600 border-blue-600 text-white' 
                        : 'bg-white border-gray-300 text-gray-400'
                  }`}>
                    {isCompleted ? (
                      <CheckCircle className="h-5 w-5" />
                    ) : (
                      <Icon className="h-5 w-5" />
                    )}
                  </div>
                  <span className={`ml-2 text-sm font-medium ${
                    isActive ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                  {index < 2 && (
                    <ArrowRight className="h-4 w-4 text-gray-300 mx-4" />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Formulário */}
        <div className="bg-white rounded-2xl shadow-xl border border-gray-100 p-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Passo 1: Dados Pessoais */}
            {currentStep === 1 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Dados Pessoais</h2>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      CPF *
                    </label>
                    <input
                      type="text"
                      value={formData.cpf}
                      onChange={(e) => setFormData(prev => ({ ...prev, cpf: e.target.value.replace(/\D/g, '') }))}
                      placeholder="Digite apenas números"
                      autoFocus
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Nome *
                    </label>
                    <input
                      type="text"
                      value={formData.first_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Sobrenome *
                    </label>
                    <input
                      type="text"
                      value={formData.last_name}
                      onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Telefone
                    </label>
                    <input
                      type="text"
                      value={formData.phone}
                      onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                      placeholder="(11) 99999-9999"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Data de Nascimento
                    </label>
                    <input
                      type="date"
                      value={formData.birth_date}
                      onChange={(e) => setFormData(prev => ({ ...prev, birth_date: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Passo 2: Dados Profissionais */}
            {currentStep === 2 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Dados Profissionais</h2>
                
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
                  <p className="text-blue-800 text-sm">
                    <strong>Tipo:</strong> {professionalTypes[invitation?.professional_type as keyof typeof professionalTypes]?.label}
                    <br />
                    <strong>Conselho:</strong> {professionalTypes[invitation?.professional_type as keyof typeof professionalTypes]?.council}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Número do Registro *
                    </label>
                    <input
                      type="text"
                      value={formData.council_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, council_number: e.target.value }))}
                      placeholder="Ex: 12345"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Estado do Registro *
                    </label>
                    <select
                      value={formData.council_state}
                      onChange={(e) => setFormData(prev => ({ ...prev, council_state: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="SP">São Paulo</option>
                      <option value="RJ">Rio de Janeiro</option>
                      <option value="MG">Minas Gerais</option>
                      <option value="RS">Rio Grande do Sul</option>
                      <option value="PR">Paraná</option>
                      <option value="SC">Santa Catarina</option>
                    </select>
                  </div>
                </div>

                {/* Especialidades */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Especialidades
                  </label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {specialtiesByType[invitation?.professional_type as keyof typeof specialtiesByType]?.map(specialty => (
                      <label key={specialty} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          checked={formData.specialties.includes(specialty)}
                          onChange={(e) => updateSpecialty(specialty, e.target.checked)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <span className="text-sm text-gray-700">{specialty}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Passo 3: Dados Bancários */}
            {currentStep === 3 && (
              <div className="space-y-4">
                <h2 className="text-xl font-bold text-gray-900 mb-4">Dados Bancários</h2>
                <p className="text-gray-600 text-sm mb-4">
                  Estes dados serão utilizados para o pagamento de comissões.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Banco *
                    </label>
                    <select
                      value={formData.bank_code}
                      onChange={(e) => {
                        const bank = banks.find(b => b.code === e.target.value);
                        setFormData(prev => ({ 
                          ...prev, 
                          bank_code: e.target.value,
                          bank_name: bank?.name || ''
                        }));
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="">Selecione o banco</option>
                      {banks.map(bank => (
                        <option key={bank.code} value={bank.code}>
                          {bank.code} - {bank.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Tipo de Conta *
                    </label>
                    <select
                      value={formData.account_type}
                      onChange={(e) => setFormData(prev => ({ ...prev, account_type: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    >
                      <option value="CORRENTE">Conta Corrente</option>
                      <option value="POUPANCA">Conta Poupança</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Agência *
                    </label>
                    <input
                      type="text"
                      value={formData.agency}
                      onChange={(e) => setFormData(prev => ({ ...prev, agency: e.target.value }))}
                      placeholder="1234"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Número da Conta *
                    </label>
                    <input
                      type="text"
                      value={formData.account_number}
                      onChange={(e) => setFormData(prev => ({ ...prev, account_number: e.target.value }))}
                      placeholder="12345-6"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Chave PIX (opcional)
                    </label>
                    <input
                      type="text"
                      value={formData.pix_key}
                      onChange={(e) => setFormData(prev => ({ ...prev, pix_key: e.target.value }))}
                      placeholder="CPF, email ou chave aleatória"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                  </div>

                  {formData.pix_key && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tipo da Chave PIX
                      </label>
                      <select
                        value={formData.pix_key_type}
                        onChange={(e) => setFormData(prev => ({ ...prev, pix_key_type: e.target.value }))}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                      >
                        <option value="CPF">CPF</option>
                        <option value="EMAIL">Email</option>
                        <option value="TELEFONE">Telefone</option>
                        <option value="CHAVE_ALEATORIA">Chave Aleatória</option>
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Erro */}
            {error && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center space-x-3">
                <AlertCircle className="h-5 w-5 text-red-500 flex-shrink-0" />
                <p className="text-red-700 text-sm">{error}</p>
              </div>
            )}

            {/* Botões */}
            <div className="flex justify-between">
              <button
                type="button"
                onClick={() => setCurrentStep(prev => Math.max(prev - 1, 1))}
                disabled={currentStep === 1}
                className="px-6 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 disabled:bg-gray-50 disabled:text-gray-400 rounded-lg transition-colors"
              >
                Anterior
              </button>

              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white rounded-lg transition-colors flex items-center space-x-2"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : currentStep < 3 ? (
                  <>
                    <span>Próximo</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4" />
                    <span>Finalizar</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}