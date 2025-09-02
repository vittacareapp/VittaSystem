import { supabase, CURRENT_TENANT_ID } from '../lib/supabase';
import { dataSegregation } from '../lib/dataSegregation';
import { permissionsService } from '../lib/permissionsService';

export interface Appointment {
  id: string;
  tenant_id: string;
  patient_id: string;
  dentist_id: string; // Mantido dentist_id para compatibilidade com schema atual
  title: string;
  description?: string;
  start_time: string;
  end_time: string;
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  type: string;
  price: number;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface Professional {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  email: string;
  role: string;
  specialty_type: string;
  license_number?: string;
  license_state?: string;
  phone?: string;
  cpf?: string;
  hourly_rate?: number;
  commission_rate?: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  cpf?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  email?: string;
  address?: any;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Quote {
  id: string;
  tenant_id: string;
  patient_id: string;
  total_amount: number;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface Sale {
  id: string;
  tenant_id: string;
  patient_id: string;
  total_amount: number;
  sale_date: string;
  status: string;
  created_at: string;
  updated_at: string;
}

/**
 * Serviço clínico com correções de schema e controle de permissões
 */
export class ClinicalService {

  /**
   * Obter agendamentos (corrigido: dentist → professional)
   */
  async getAppointments(tenantId: string = CURRENT_TENANT_ID): Promise<Appointment[]> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .select('*, professional:dentist_id(first_name, last_name, specialty_type)')
        .eq('tenant_id', tenantId)
        .order('start_time', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar agendamentos:', error);
      throw error;
    }
  }

  /**
   * Obter agendamentos por profissional (com segregação)
   */
  async getAppointmentsByProfessional(
    userId: string,
    professionalId?: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<Appointment[]> {
    try {
      // Se não especificou profissional, usar o próprio usuário
      const targetProfessionalId = professionalId || userId;
      
      // Verificar se pode acessar dados de outros profissionais
      const canAccessOthers = await dataSegregation.canAccessOtherProfessionalData(userId, tenantId);
      
      if (!canAccessOthers && userId !== targetProfessionalId) {
        throw new Error('Acesso negado: você só pode visualizar sua própria agenda');
      }

      return await dataSegregation.getAppointmentsByProfessional(targetProfessionalId, tenantId);
    } catch (error) {
      console.error('Erro ao buscar agendamentos por profissional:', error);
      throw error;
    }
  }

  /**
   * Obter profissionais (corrigido: professionals → profiles)
   */
  async getProfessionals(tenantId: string = CURRENT_TENANT_ID): Promise<Professional[]> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('active', true)
        .in('role', ['professional', 'admin', 'dentist'])
        .order('first_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar profissionais:', error);
      throw error;
    }
  }

  /**
   * Criar profissional (corrigido: inserir em profiles com role)
   */
  async createProfessional(
    professional: Omit<Professional, 'id' | 'created_at' | 'updated_at'>, 
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<Professional> {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert({ 
          ...professional, 
          tenant_id: tenantId,
          role: professional.role || 'professional'
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar profissional:', error);
      throw error;
    }
  }

  /**
   * Obter pacientes
   */
  async getPatients(tenantId: string = CURRENT_TENANT_ID): Promise<Patient[]> {
    try {
      const { data, error } = await supabase
        .from('patients')
        .select('*')
        .eq('tenant_id', tenantId)
        .order('first_name');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar pacientes:', error);
      throw error;
    }
  }

  /**
   * Obter pacientes por profissional (com segregação)
   */
  async getPatientsByProfessional(
    userId: string,
    professionalId?: string,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<Patient[]> {
    try {
      const targetProfessionalId = professionalId || userId;
      
      // Verificar permissão
      const canAccessOthers = await dataSegregation.canAccessOtherProfessionalData(userId, tenantId);
      
      if (!canAccessOthers && userId !== targetProfessionalId) {
        throw new Error('Acesso negado: você só pode visualizar seus próprios pacientes');
      }

      const result = await dataSegregation.getPatientsByProfessional(targetProfessionalId, tenantId);
      return result.data || [];
    } catch (error) {
      console.error('Erro ao buscar pacientes por profissional:', error);
      throw error;
    }
  }

  /**
   * Criar paciente
   */
  async createPatient(
    patient: Omit<Patient, 'id' | 'created_at' | 'updated_at'>, 
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<Patient> {
    try {
      const { data, error } = await supabase
        .from('patients')
        .insert({ ...patient, tenant_id: tenantId })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar paciente:', error);
      throw error;
    }
  }

  /**
   * Criar agendamento
   */
  async createAppointment(
    appointment: Omit<Appointment, 'id' | 'created_at' | 'updated_at'>,
    tenantId: string = CURRENT_TENANT_ID
  ): Promise<Appointment> {
    try {
      const { data, error } = await supabase
        .from('appointments')
        .insert({ ...appointment, tenant_id: tenantId })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao criar agendamento:', error);
      throw error;
    }
  }

  /**
   * Obter orçamentos (corrigido: customer → patient)
   */
  async getQuotes(tenantId: string = CURRENT_TENANT_ID): Promise<Quote[]> {
    try {
      const { data, error } = await supabase
        .from('quotes')
        .select('*, patient:patients(*)')
        .eq('tenant_id', tenantId)
        .order('created_at', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar orçamentos:', error);
      throw error;
    }
  }

  /**
   * Obter vendas (corrigido: customer → patient)
   */
  async getSales(tenantId: string = CURRENT_TENANT_ID): Promise<Sale[]> {
    try {
      const { data, error } = await supabase
        .from('sales')
        .select('*, patient:patients(*)')
        .eq('tenant_id', tenantId)
        .order('sale_date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar vendas:', error);
      throw error;
    }
  }

  /**
   * Obter serviços TUSS
   */
  async getServices(tenantId: string = CURRENT_TENANT_ID) {
    try {
      const { data, error } = await supabase
        .from('services')
        .select('*')
        .eq('tenant_id', tenantId)
        .eq('active', true)
        .order('code');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar serviços:', error);
      throw error;
    }
  }
}

export const clinicalService = new ClinicalService();
