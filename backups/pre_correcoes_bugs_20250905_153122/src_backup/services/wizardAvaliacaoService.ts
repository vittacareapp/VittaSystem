// src/services/wizardAvaliacaoService.ts
// Serviço para Wizard de Avaliação

import { supabase } from '../lib/supabase';
import { WizardAvaliacaoData, WizardStep, AnamnesisType } from '../types/wizardAvaliacao';

import { supabase } from '../lib/supabase';

export class WizardAvaliacaoService {
  
  /**
   * Criar novo wizard de avaliação
   */
  static async createWizard(data: Partial<WizardAvaliacaoData>): Promise<WizardAvaliacaoData> {
    try {
      const { data: result, error } = await supabase
        .from('wizard_avaliacoes')
        .insert([{
          ...data,
          status: 'draft',
          current_step: 1,
          completed_steps: [],
          created_at: new Date().toISOString()
        }])
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('Erro ao criar wizard:', error);
      throw error;
    }
  }

  /**
   * Atualizar wizard existente
   */
  static async updateWizard(id: string, data: Partial<WizardAvaliacaoData>): Promise<WizardAvaliacaoData> {
    try {
      const { data: result, error } = await supabase
        .from('wizard_avaliacoes')
        .update({
          ...data,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;
      return result;
    } catch (error) {
      console.error('Erro ao atualizar wizard:', error);
      throw error;
    }
  }

  /**
   * Buscar wizard por ID
   */
  static async getWizard(id: string): Promise<WizardAvaliacaoData> {
    try {
      const { data, error } = await supabase
        .from('wizard_avaliacoes')
        .select('*')
        .eq('id', id)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Erro ao buscar wizard:', error);
      throw error;
    }
  }

  /**
   * Completar uma etapa do wizard
   */
  static async completeStep(id: string, step: number, stepData: any): Promise<void> {
    try {
      // Buscar wizard atual
      const wizard = await this.getWizard(id);
      
      // Atualizar dados da etapa específica
      const updatedData = { ...wizard };
      
      switch (step) {
        case 1:
          updatedData.patient_selection = stepData;
          break;
        case 2:
          updatedData.complementary_data = stepData;
          break;
        case 3:
          updatedData.anamnesis_type = stepData;
          break;
        case 4:
          updatedData.anamnesis_data = stepData;
          break;
        case 5:
          updatedData.evaluation_record = stepData;
          break;
        case 6:
          updatedData.odontogram_findings = stepData;
          break;
        case 7:
          updatedData.treatment_plan = stepData;
          break;
        case 8:
          updatedData.budget_data = stepData;
          break;
        case 9:
          updatedData.sale_conversion = stepData;
          break;
        case 10:
          updatedData.contract_generation = stepData;
          break;
        case 11:
          updatedData.procedure_scheduling = stepData;
          break;
      }

      // Adicionar etapa aos completados
      const completedSteps = [...(wizard.completed_steps || [])];
      if (!completedSteps.includes(step)) {
        completedSteps.push(step);
      }

      // Atualizar wizard
      await this.updateWizard(id, {
        ...updatedData,
        completed_steps: completedSteps,
        current_step: Math.max(step + 1, wizard.current_step || 1)
      });

    } catch (error) {
      console.error('Erro ao completar etapa:', error);
      throw error;
    }
  }

  /**
   * Validar dados de uma etapa
   */
  static async validateStep(step: number, data: any): Promise<{ valid: boolean; errors: string[] }> {
    const errors: string[] = [];

    switch (step) {
      case 1: // Seleção do Paciente
        if (!data.patient_id) {
          errors.push('Paciente deve ser selecionado');
        }
        if (!data.patient_type) {
          errors.push('Tipo de paciente deve ser especificado');
        }
        break;

      case 2: // Complementação do Cadastro
        if (!data.emergency_contact) {
          errors.push('Contato de emergência é obrigatório');
        }
        if (!data.emergency_phone) {
          errors.push('Telefone de emergência é obrigatório');
        }
        break;

      case 3: // Seleção do Tipo de Anamnese
        if (!data.type) {
          errors.push('Tipo de anamnese deve ser selecionado');
        }
        break;

      case 4: // Preenchimento da Anamnese
        if (!data.chief_complaint) {
          errors.push('Queixa principal é obrigatória');
        }
        if (!data.medical_history) {
          errors.push('Histórico médico é obrigatório');
        }
        break;

      case 5: // Abertura da Ficha de Avaliação
        if (!data.evaluation_type) {
          errors.push('Tipo de avaliação deve ser especificado');
        }
        if (!data.findings) {
          errors.push('Achados clínicos são obrigatórios');
        }
        break;

      case 6: // Avaliação Clínica via Odontograma
        if (!data || data.length === 0) {
          errors.push('Pelo menos uma condição deve ser registrada no odontograma');
        }
        break;

      case 7: // Definição de Tratamentos
        if (!data.treatments || data.treatments.length === 0) {
          errors.push('Pelo menos um tratamento deve ser definido');
        }
        break;

      case 8: // Geração de Orçamento
        if (!data.total_amount || data.total_amount <= 0) {
          errors.push('Valor total do orçamento deve ser maior que zero');
        }
        if (!data.validity_date) {
          errors.push('Data de validade do orçamento é obrigatória');
        }
        break;

      case 9: // Conversão em Venda
        if (data.budget_approved === undefined) {
          errors.push('Aprovação do orçamento deve ser definida');
        }
        if (data.budget_approved && !data.payment_method) {
          errors.push('Forma de pagamento é obrigatória quando orçamento aprovado');
        }
        break;

      case 10: // Geração do Contrato
        if (data.contract_needed && !data.template_id) {
          errors.push('Template de contrato deve ser selecionado');
        }
        break;

      case 11: // Agendamento do 1º Procedimento
        if (data.scheduling_needed && !data.scheduled_date) {
          errors.push('Data do agendamento é obrigatória');
        }
        if (data.scheduling_needed && !data.dentist_id) {
          errors.push('Profissional deve ser selecionado para agendamento');
        }
        break;
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  /**
   * Buscar pacientes agendados para hoje
   */
  static async getTodayScheduledPatients(): Promise<any[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patient:patients(*)
        `)
        .gte('start_time', `${today}T00:00:00`)
        .lt('start_time', `${today}T23:59:59`)
        .eq('status', 'scheduled');

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Erro ao buscar pacientes agendados:', error);
      return [];
    }
  }

  /**
   * Buscar tipos de anamnese disponíveis
   */
  static getAnamnesisTypes(): AnamnesisType[] {
    return [
      {
        type: 'general',
        fields: [
          'chief_complaint',
          'medical_history',
          'allergies',
          'medications',
          'previous_treatments',
          'family_history',
          'social_history'
        ]
      },
      {
        type: 'orthodontic',
        fields: [
          'chief_complaint',
          'medical_history',
          'allergies',
          'medications',
          'previous_orthodontic_treatment',
          'breathing_pattern',
          'oral_habits',
          'facial_profile',
          'dental_development'
        ]
      },
      {
        type: 'aesthetic',
        fields: [
          'chief_complaint',
          'aesthetic_concerns',
          'medical_history',
          'allergies',
          'medications',
          'previous_aesthetic_procedures',
          'expectations',
          'lifestyle_factors'
        ]
      },
      {
        type: 'surgical',
        fields: [
          'chief_complaint',
          'medical_history',
          'allergies',
          'medications',
          'previous_surgeries',
          'bleeding_disorders',
          'healing_capacity',
          'anxiety_level',
          'post_surgical_care'
        ]
      },
      {
        type: 'pediatric',
        fields: [
          'chief_complaint',
          'medical_history',
          'allergies',
          'medications',
          'behavioral_assessment',
          'developmental_history',
          'feeding_habits',
          'oral_hygiene_habits',
          'parental_concerns'
        ]
      },
      {
        type: 'periodontic',
        fields: [
          'chief_complaint',
          'medical_history',
          'allergies',
          'medications',
          'periodontal_history',
          'oral_hygiene_habits',
          'smoking_history',
          'systemic_diseases',
          'previous_periodontal_treatment'
        ]
      }
    ];
  }

  /**
   * Gerar sugestões automáticas de tratamento baseadas no odontograma
   */
  static generateTreatmentSuggestions(odontogramFindings: any[]): any[] {
    const suggestions: any[] = [];

    odontogramFindings.forEach(finding => {
      switch (finding.condition.toLowerCase()) {
        case 'cárie':
        case 'caries':
          suggestions.push({
            service_id: 'restoration',
            tooth_number: finding.tooth_number,
            surface: finding.surface,
            description: `Restauração em dente ${finding.tooth_number}`,
            urgency: 'short_term',
            estimated_sessions: 1
          });
          break;

        case 'endodontia':
        case 'endodontic':
          suggestions.push({
            service_id: 'endodontic',
            tooth_number: finding.tooth_number,
            description: `Tratamento endodôntico em dente ${finding.tooth_number}`,
            urgency: 'immediate',
            estimated_sessions: 3
          });
          break;

        case 'prótese':
        case 'crown':
          suggestions.push({
            service_id: 'crown',
            tooth_number: finding.tooth_number,
            description: `Coroa protética em dente ${finding.tooth_number}`,
            urgency: 'short_term',
            estimated_sessions: 2
          });
          break;

        case 'extração':
        case 'extraction':
          suggestions.push({
            service_id: 'extraction',
            tooth_number: finding.tooth_number,
            description: `Extração do dente ${finding.tooth_number}`,
            urgency: 'short_term',
            estimated_sessions: 1
          });
          break;
      }
    });

    return suggestions;
  }

  /**
   * Calcular orçamento baseado nos tratamentos selecionados
   */
  static async calculateBudget(treatments: any[]): Promise<any> {
    try {
      // Buscar preços dos serviços
      const serviceIds = treatments.map(t => t.service_id);
      const { data: services, error } = await supabase
        .from('services_catalog')
        .select('id, clinic_price, reference_price')
        .in('id', serviceIds);

      if (error) throw error;

      let subtotal = 0;
      const budgetItems = treatments.map(treatment => {
        const service = services?.find(s => s.id === treatment.service_id);
        const price = service?.clinic_price || service?.reference_price || 0;
        const itemTotal = price * (treatment.sessions_needed || 1);
        subtotal += itemTotal;

        return {
          ...treatment,
          unit_price: price,
          total_price: itemTotal
        };
      });

      return {
        items: budgetItems,
        subtotal,
        discount_percent: 0,
        discount_amount: 0,
        total_amount: subtotal
      };
    } catch (error) {
      console.error('Erro ao calcular orçamento:', error);
      throw error;
    }
  }

  /**
   * Buscar agendamentos por período - MELHORADO
   */
  static async getScheduledPatients(dateFrom?: string, dateTo?: string): Promise<any[]> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const fiveDaysLater = new Date(Date.now() + 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const startDate = dateFrom || today;
      const endDate = dateTo || fiveDaysLater;
      
      const { data, error } = await supabase
        .from('appointments')
        .select(`
          *,
          patients!inner(id, first_name, last_name, cpf, phone, email),
          profiles!dentist_id(id, first_name, last_name, role)
        `)
        .eq('tenant_id', '00000000-0000-0000-0000-000000000001')
        .gte('start_time', startDate + 'T00:00:00')
        .lte('start_time', endDate + 'T23:59:59')
        .in('status', ['scheduled', 'confirmed', 'in_progress'])
        .order('start_time');

      if (error) {
        console.error('Erro ao buscar agendamentos período:', error);
        return [];
      }

      console.log(`✅ Agendamentos ${startDate} a ${endDate}:`, data?.length);
      return data || [];
      
    } catch (error) {
      console.error('Erro ao buscar agendamentos período:', error);
      return [];
    }
  }

  /**
   * Buscar pacientes agendados para hoje - COMPATIBILIDADE
   */
  static async getTodayScheduledPatients(): Promise<any[]> {
    const today = new Date().toISOString().split('T')[0];
    return this.getScheduledPatients(today, today);
  }
}
