import { v4 as uuidv4 } from 'uuid';

const TENANT_ID = '11111111-1111-1111-1111-111111111111';
const USER_ID = '22222222-2222-2222-2222-222222222222';

// Gerar IDs únicos para relacionamentos
const supplierIds = {
  medsupply: uuidv4(),
  farmacia: uuidv4(),
  joao: uuidv4()
};

const customerIds = {
  maria: uuidv4(),
  pedro: uuidv4(),
  unimed: uuidv4()
};

const costCenterIds = {
  admin: uuidv4(),
  consultorio: uuidv4(),
  laboratorio: uuidv4(),
  farmacia: uuidv4()
};

const categoryIds = {
  consultas: uuidv4(),
  exames: uuidv4(),
  fornecedores: uuidv4(),
  admin: uuidv4()
};

const bankAccountIds = {
  bradesco: uuidv4(),
  itau: uuidv4()
};

export const mockData = {
  tenants: [
    {
      id: TENANT_ID,
      name: 'Clínica São João',
      slug: 'clinica-sao-joao',
      cnpj: '12.345.678/0001-90',
      email: 'contato@clinicasaojoao.com.br',
      phone: '(11) 3456-7890',
      address: {
        street: 'Rua das Flores, 123',
        city: 'São Paulo',
        state: 'SP',
        zip: '01234-567'
      },
      plan: 'professional',
      limits: {
        dentists: 10,
        patients: 500
      },
      settings: {},
      active: true,
      onboarding_completed: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  profiles: [
    {
      id: USER_ID,
      tenant_id: TENANT_ID,
      first_name: 'Dr. João',
      last_name: 'Silva',
      email: 'joao.silva@clinicasaojoao.com.br',
      role: 'owner',
      permissions: ['read', 'write', 'admin'],
      specialties: ['Odontologia Geral'],
      cro: 'CRO-SP 12345',
      professional_type: 'dentist',
      module_permissions: {
        clinical: ['patients', 'appointments', 'treatments'],
        financial: ['accounts_receivable', 'accounts_payable'],
        management: ['users', 'settings']
      },
      status: 'active',
      avatar_url: null,
      phone: '(11) 99999-9999',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  users: [
    {
      id: USER_ID,
      email: 'joao.silva@clinicasaojoao.com.br',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  professionals: [
    {
      id: USER_ID,
      tenant_id: TENANT_ID,
      first_name: 'Dr. João',
      last_name: 'Silva',
      email: 'joao.silva@clinicasaojoao.com.br',
      role: 'admin',
      specialties: ['Odontologia Geral'],
      cro: 'CRO-SP 12345',
      professional_type: 'dentist',
      status: 'active',
      phone: '(11) 99999-9999',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '33333333-3333-3333-3333-333333333333',
      tenant_id: TENANT_ID,
      first_name: 'Dr. Carlos',
      last_name: 'Mendes',
      email: 'carlos.mendes@clinicasaojoao.com.br',
      role: 'admin',
      specialties: ['Odontologia Geral'],
      cro: 'CRO-SP 54321',
      professional_type: 'dentist',
      status: 'active',
      phone: '(11) 98888-7777',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '44444444-4444-4444-4444-444444444444',
      tenant_id: TENANT_ID,
      first_name: 'Dra. Ana',
      last_name: 'Rodrigues',
      email: 'ana.rodrigues@clinicasaojoao.com.br',
      role: 'professional',
      specialties: ['Ortodontia', 'Ortopedia Facial'],
      cro: 'CRO-SP 11111',
      professional_type: 'dentist',
      status: 'active',
      phone: '(11) 97777-6666',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '55555555-5555-5555-5555-555555555555',
      tenant_id: TENANT_ID,
      first_name: 'Dr. Roberto',
      last_name: 'Silva',
      email: 'roberto.silva@clinicasaojoao.com.br',
      role: 'professional',
      specialties: ['Implantodontia', 'Cirurgia Oral'],
      cro: 'CRO-SP 22222',
      professional_type: 'dentist',
      status: 'active',
      phone: '(11) 96666-5555',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '66666666-6666-6666-6666-666666666666',
      tenant_id: TENANT_ID,
      first_name: 'Dra. Fernanda',
      last_name: 'Lima',
      email: 'fernanda.lima@clinicasaojoao.com.br',
      role: 'professional',
      specialties: ['Periodontia', 'Cirurgia Periodontal'],
      cro: 'CRO-SP 33333',
      professional_type: 'dentist',
      status: 'active',
      phone: '(11) 95555-4444',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '77777777-7777-7777-7777-777777777777',
      tenant_id: TENANT_ID,
      first_name: 'Mariana',
      last_name: 'Santos',
      email: 'mariana.santos@clinicasaojoao.com.br',
      role: 'assistant',
      specialties: ['Auxiliar de Saúde Bucal'],
      cro: 'ASB-SP 001',
      professional_type: 'assistant',
      status: 'active',
      phone: '(11) 94444-3333',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: '88888888-8888-8888-8888-888888888888',
      tenant_id: TENANT_ID,
      first_name: 'Juliana',
      last_name: 'Costa',
      email: 'juliana.costa@clinicasaojoao.com.br',
      role: 'receptionist',
      specialties: ['Atendimento ao Cliente'],
      cro: null,
      professional_type: 'receptionist',
      status: 'active',
      phone: '(11) 93333-2222',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  patients: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      first_name: 'Maria',
      last_name: 'Santos',
      cpf: '00000000001',
      rg: '12.345.678-9',
      birth_date: '1985-03-15',
      gender: 'F',
      phone: '(11) 91234-5678',
      email: 'maria.santos@email.com',
      address: {
        street: 'Rua das Flores, 123',
        city: 'São Paulo',
        state: 'SP',
        zip: '01234-567'
      },
      emergency_contact: {
        name: 'João Santos',
        relationship: 'Esposo',
        phone: '(11) 98765-4321'
      },
      insurance: {
        provider: 'Unimed',
        number: '123456789',
        validity: '2024-12-31'
      },
      medical_history: {
        allergies: ['Penicilina'],
        medications: ['Losartana 50mg'],
        conditions: ['Hipertensão']
      },
      notes: 'Paciente colaborativa, histórico de hipertensão controlada',
      status: 'active',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      first_name: 'Pedro',
      last_name: 'Oliveira',
      cpf: '00000000002',
      rg: '23.456.789-0',
      birth_date: '1990-07-22',
      gender: 'M',
      phone: '(11) 92345-6789',
      email: 'pedro.oliveira@email.com',
      address: {
        street: 'Av. Paulista, 1000',
        city: 'São Paulo',
        state: 'SP',
        zip: '01310-100'
      },
      emergency_contact: {
        name: 'Ana Oliveira',
        relationship: 'Mãe',
        phone: '(11) 97654-3210'
      },
      insurance: null,
      medical_history: {
        allergies: [],
        medications: [],
        conditions: []
      },
      notes: 'Paciente jovem, sem comorbidades',
      status: 'active',
      created_at: '2024-01-02T00:00:00Z',
      updated_at: '2024-01-02T00:00:00Z'
    }
  ],

  cost_centers: [
    {
      id: costCenterIds.admin,
      tenant_id: TENANT_ID,
      code: '001',
      name: 'Administrativo',
      description: 'Despesas administrativas gerais',
      parent_id: null,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: costCenterIds.consultorio,
      tenant_id: TENANT_ID,
      code: '002',
      name: 'Consultório',
      description: 'Receitas e despesas do consultório',
      parent_id: null,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  financial_categories: [
    {
      id: categoryIds.consultas,
      tenant_id: TENANT_ID,
      name: 'Consultas',
      type: 'RECEITA',
      description: 'Receitas de consultas',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: categoryIds.fornecedores,
      tenant_id: TENANT_ID,
      name: 'Fornecedores',
      type: 'DESPESA',
      description: 'Pagamentos a fornecedores',
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  suppliers: [
    {
      id: supplierIds.medsupply,
      tenant_id: TENANT_ID,
      chart_account_id: null,
      name: 'MedSupply Ltda',
      company_name: 'MedSupply Equipamentos Médicos Ltda',
      document: '00000000000100',
      document_type: 'CNPJ',
      email: 'contato@medsupply.com.br',
      phone: '(11) 2345-6789',
      address: {
        street: 'Av. Paulista, 1000',
        city: 'São Paulo',
        state: 'SP',
        zip: '01310-100'
      },
      payment_terms: '30 dias',
      credit_limit: 50000.00,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  customers: [
    {
      id: customerIds.maria,
      tenant_id: TENANT_ID,
      chart_account_id: null,
      name: 'Maria Santos',
      document: '00000000001',
      document_type: 'CPF',
      email: 'maria.santos@email.com',
      phone: '(11) 91234-5678',
      address: {
        street: 'Rua das Flores, 123',
        city: 'São Paulo',
        state: 'SP',
        zip: '01234-567'
      },
      credit_limit: 2000.00,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  bank_accounts: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      name: 'Conta Corrente Principal - Bradesco',
      bank_code: '237',
      bank_name: 'Banco Bradesco S.A.',
      agency: '1234',
      agency_digit: '5',
      account_number: '12345678',
      account_digit: '9',
      account_type: 'CORRENTE',
      pix_key: '12.345.678/0001-90',
      pix_key_type: 'CNPJ',
      current_balance: 45750.00,
      credit_limit: 50000.00,
      is_main: true,
      active: true,
      manager_name: 'Carlos Silva',
      manager_phone: '(11) 3456-7890',
      manager_email: 'carlos.silva@bradesco.com.br',
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      name: 'Conta Poupança - Itaú',
      bank_code: '341',
      bank_name: 'Banco Itaú Unibanco S.A.',
      agency: '5678',
      account_number: '98765432',
      account_digit: '1',
      account_type: 'POUPANCA',
      current_balance: 28800.00,
      credit_limit: 0,
      is_main: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      name: 'Conta Digital - Nubank',
      bank_code: '260',
      bank_name: 'Nu Pagamentos S.A.',
      agency: '0001',
      account_number: '87654321',
      account_digit: '0',
      account_type: 'CORRENTE',
      pix_key: 'contato@clinicasaojoao.com.br',
      pix_key_type: 'EMAIL',
      current_balance: 12500.00,
      credit_limit: 15000.00,
      is_main: false,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],


  contract_templates: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      name: 'Contrato Ortodôntico Padrão',
      description: 'Modelo padrão para tratamentos ortodônticos',
      template_type: 'ORTHODONTIC',
      content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS ORTODÔNTICOS

CONTRATANTE: {{clinica_nome}}
CNPJ: {{clinica_cnpj}}

CONTRATADO: {{paciente_nome}}
CPF: {{paciente_cpf}}

OBJETO: Prestação de serviços ortodônticos conforme plano de tratamento.

VALOR TOTAL: {{valor_total}}
PARCELAS: {{numero_parcelas}} de {{valor_parcela}}
VENCIMENTO: Dia {{dia_vencimento}} de cada mês

PRAZO: {{prazo_meses}} meses
TIPO DE APARELHO: {{tipo_aparelho}}

São Paulo, {{data_assinatura}}

____________________        ____________________
   CONTRATANTE                 CONTRATADO`,
      variables: JSON.stringify({
        clinica_nome: 'text',
        clinica_cnpj: 'text',
        paciente_nome: 'text',
        paciente_cpf: 'text',
        valor_total: 'currency',
        numero_parcelas: 'number',
        valor_parcela: 'currency',
        dia_vencimento: 'number',
        prazo_meses: 'number',
        tipo_aparelho: 'text',
        data_assinatura: 'date'
      }),
      is_default: true,
      is_system: false,
      version: 1,
      active: true,
      created_by: USER_ID,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ],

  quotes: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      quote_number: 'ORC-2024-001',
      customer_id: customerIds.maria,
      patient_name: 'Maria Santos Silva',
      patient_document: '000.000.000-01',
      patient_phone: '(11) 91234-5678',
      patient_email: 'maria.santos@email.com',
      total_amount: 5200.00,
      discount_amount: 200.00,
      net_amount: 5000.00,
      payment_terms: 'Entrada + 23 parcelas mensais',
      installments_count: 24,
      validity_date: '2024-03-15',
      status: 'ENVIADO',
      observations: 'Tratamento ortodôntico completo com aparelho fixo metálico',
      created_by: USER_ID,
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      quote_number: 'ORC-2024-002',
      customer_id: customerIds.pedro,
      patient_name: 'Pedro Oliveira Costa',
      patient_document: '000.000.000-02',
      patient_phone: '(11) 92345-6789',
      patient_email: 'pedro.oliveira@email.com',
      total_amount: 1800.00,
      discount_amount: 0.00,
      net_amount: 1800.00,
      payment_terms: '3x sem juros no cartão',
      installments_count: 3,
      validity_date: '2024-02-28',
      status: 'APROVADO',
      observations: 'Clareamento dental + restaurações estéticas',
      created_by: USER_ID,
      created_at: '2024-01-20T00:00:00Z',
      updated_at: '2024-01-22T00:00:00Z'
    }
  ],

  accounts_payable: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      supplier_id: supplierIds.medsupply,
      cost_center_id: costCenterIds.consultorio,
      financial_category_id: categoryIds.fornecedores,
      document_number: 'NF-001234',
      description: 'Equipamentos médicos diversos',
      total_amount: 15000.00,
      paid_amount: 0.00,
      remaining_amount: 15000.00,
      installments_count: 1,
      issue_date: '2024-01-15',
      due_date: '2024-02-15',
      status: 'PENDENTE',
      observations: 'Equipamentos para renovação do consultório',
      tags: ['equipamentos', 'consultorio'],
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    }
  ],

  accounts_receivable: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      customer_id: customerIds.maria,
      cost_center_id: costCenterIds.consultorio,
      financial_category_id: categoryIds.consultas,
      document_number: 'REC-2024-001',
      description: 'Consulta - Maria Santos',
      total_amount: 350.00,
      received_amount: 350.00,
      remaining_amount: 0.00,
      installments_count: 1,
      issue_date: '2024-01-15',
      due_date: '2024-02-15',
      status: 'RECEBIDO',
      observations: 'Consulta de rotina',
      tags: ['consulta'],
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    }
  ],

  contracts: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      customer_id: customerIds.maria,
      template_id: null,
      contract_number: 'CONT-2024-001',
      title: 'Contrato de Tratamento Ortodôntico - Maria Santos',
      content: `CONTRATO DE PRESTAÇÃO DE SERVIÇOS ODONTOLÓGICOS

CONTRATANTE: Clínica São João
CNPJ: 12.345.678/0001-90

CONTRATADO: Maria Santos
CPF: 000.000.000-01

OBJETO: Tratamento ortodôntico completo.
VALOR: R$ 5.000,00
PRAZO: 24 meses
DATA DE INÍCIO: 15/01/2024`,
      total_value: 5000.00,
      start_date: '2024-01-15',
      end_date: '2025-01-15',
      status: 'ASSINADO',
      variables_data: {
        valor_total: 5000.00,
        prazo_meses: 24
      },
      created_by: USER_ID,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-10T00:00:00Z'
    }
  ],

  purchase_orders: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      supplier_id: supplierIds.medsupply,
      cost_center_id: costCenterIds.consultorio,
      order_number: 'PO-2024-001',
      description: 'Equipamentos médicos para consultório',
      total_amount: 15000.00,
      order_date: '2024-01-10',
      expected_delivery_date: '2024-01-20',
      status: 'APROVADO',
      approved_by: USER_ID,
      approved_at: '2024-01-12T00:00:00Z',
      observations: 'Urgente - equipamentos para novo consultório',
      created_by: USER_ID,
      created_at: '2024-01-10T00:00:00Z',
      updated_at: '2024-01-12T00:00:00Z'
    }
  ],

  odontogram_entries: [
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      patient_id: uuidv4(), // Lucas Ferreira - Ortodontia
      dentist_id: '44444444-4444-4444-4444-444444444444', // Dra. Ana Rodrigues
      tooth_number: 11,
      surface: null,
      condition: 'Saudável',
      treatment_description: 'Avaliação ortodôntica',
      procedure: 'Consulta inicial',
      date_recorded: '2024-01-15',
      notes: 'Dente em posição adequada para tratamento ortodôntico',
      service_id: null,
      created_at: '2024-01-15T00:00:00Z',
      updated_at: '2024-01-15T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      patient_id: uuidv4(), // Sandra Almeida - Implante
      dentist_id: '55555555-5555-5555-5555-555555555555', // Dr. Roberto Silva
      tooth_number: 16,
      surface: null,
      condition: 'Ausente',
      treatment_description: 'Dente perdido - candidato a implante',
      procedure: 'Avaliação para implante',
      date_recorded: '2024-01-14',
      notes: 'Osso adequado para implante, sem contraindicações',
      service_id: null,
      created_at: '2024-01-14T00:00:00Z',
      updated_at: '2024-01-14T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      patient_id: uuidv4(), // Sandra Almeida
      dentist_id: USER_ID, // Dr. João Silva
      tooth_number: 15,
      surface: 'D',
      condition: 'Cárie',
      treatment_description: 'Cárie distal - necessita restauração',
      procedure: 'Diagnóstico de cárie',
      date_recorded: '2024-01-14',
      notes: 'Cárie pequena, restauração em resina composta',
      service_id: null,
      created_at: '2024-01-14T00:00:00Z',
      updated_at: '2024-01-14T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      patient_id: uuidv4(), // Ricardo Lima - Periodontia
      dentist_id: '66666666-6666-6666-6666-666666666666', // Dra. Fernanda Lima
      tooth_number: 31,
      surface: 'V,L',
      condition: 'Mobilidade',
      treatment_description: 'Mobilidade grau II - doença periodontal',
      procedure: 'Avaliação periodontal',
      date_recorded: '2024-01-13',
      notes: 'Necessita raspagem e alisamento radicular',
      service_id: null,
      created_at: '2024-01-13T00:00:00Z',
      updated_at: '2024-01-13T00:00:00Z'
    },
    {
      id: uuidv4(),
      tenant_id: TENANT_ID,
      patient_id: uuidv4(), // Ricardo Lima
      dentist_id: '66666666-6666-6666-6666-666666666666', // Dra. Fernanda Lima
      tooth_number: 32,
      surface: 'V,L',
      condition: 'Mobilidade',
      treatment_description: 'Mobilidade grau I - doença periodontal',
      procedure: 'Avaliação periodontal',
      date_recorded: '2024-01-13',
      notes: 'Prognóstico favorável com tratamento',
      service_id: null,
      created_at: '2024-01-13T00:00:00Z',
      updated_at: '2024-01-13T00:00:00Z'
    }
  ],

  services: [
    {
      id: 'a0eebc99-9c0b-4ef8-bb6d-6bb9bd380a11',
      tenant_id: null, // Serviço oficial
      tuss_code: '31101012',
      cbhpm_code: '81000030',
      name: 'Consulta odontológica inicial',
      description: 'Primeira consulta odontológica com anamnese completa, exame clínico e plano de tratamento',
      category: 'Consultas',
      subcategory: 'Consulta inicial',
      specialty_category: 'odontologia',
      complexity_level: 'low',
      duration_minutes: 60,
      reference_price: 85.00,
      clinic_price: 120.00,
      requires_authorization: false,
      is_official: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'b0eebc99-9c0b-4ef8-bb6d-6bb9bd380a12',
      tenant_id: null,
      tuss_code: '31301052',
      cbhpm_code: '82000057',
      name: 'Restauração de resina composta - cinco faces',
      description: 'Restauração dentária com resina composta em cinco faces do dente',
      category: 'Dentística',
      subcategory: 'Restaurações diretas',
      specialty_category: 'odontologia',
      complexity_level: 'high',
      duration_minutes: 120,
      reference_price: 395.00,
      clinic_price: 520.00,
      requires_authorization: false,
      is_official: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'c0eebc99-9c0b-4ef8-bb6d-6bb9bd380a13',
      tenant_id: null,
      tuss_code: '31501032',
      cbhpm_code: '83000037',
      name: 'Tratamento endodôntico em molar',
      description: 'Tratamento de canal em dente molar (três ou mais canais)',
      category: 'Endodontia',
      subcategory: 'Tratamento de canal',
      specialty_category: 'odontologia',
      complexity_level: 'high',
      duration_minutes: 150,
      reference_price: 885.00,
      clinic_price: 1200.00,
      requires_authorization: true,
      is_official: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'd0eebc99-9c0b-4ef8-bb6d-6bb9bd380a14',
      tenant_id: null,
      tuss_code: '31701040',
      cbhpm_code: '84000041',
      name: 'Exodontia de dente incluso/impactado',
      description: 'Extração cirúrgica de dente incluso ou impactado',
      category: 'Cirurgia Oral',
      subcategory: 'Exodontia complexa',
      specialty_category: 'odontologia',
      complexity_level: 'high',
      duration_minutes: 120,
      reference_price: 485.00,
      clinic_price: 650.00,
      requires_authorization: true,
      is_official: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    },
    {
      id: 'e0eebc99-9c0b-4ef8-bb6d-6bb9bd380a15',
      tenant_id: null,
      tuss_code: '31901064',
      cbhpm_code: '86000069',
      name: 'Prótese total',
      description: 'Confecção de prótese total (dentadura)',
      category: 'Prótese',
      subcategory: 'Próteses totais',
      specialty_category: 'odontologia',
      complexity_level: 'high',
      duration_minutes: 150,
      reference_price: 1485.00,
      clinic_price: 2000.00,
      requires_authorization: true,
      is_official: true,
      active: true,
      created_at: '2024-01-01T00:00:00Z',
      updated_at: '2024-01-01T00:00:00Z'
    }
  ]
};