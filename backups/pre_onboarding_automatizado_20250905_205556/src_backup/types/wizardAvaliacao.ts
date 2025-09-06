// src/types/wizardAvaliacao.ts
// Interfaces para Wizard de Avaliação

export interface WizardStep {
  id: number;
  title: string;
  icon: React.ComponentType;
  isComplete: boolean;
  hasError: boolean;
}

export interface PatientSelection {
  patient_id: string;
  patient_type: 'scheduled' | 'walk_in';
  search_term?: string;
}

export interface ComplementaryData {
  emergency_contact: string;
  emergency_phone: string;
  insurance_provider?: string;
  insurance_number?: string;
  additional_notes?: string;
}

export interface AnamnesisType {
  type: 'general' | 'orthodontic' | 'aesthetic' | 'surgical' | 'pediatric' | 'periodontic';
  fields: string[];
}

export interface AnamnesisData {
  medical_history: string;
  allergies: string;
  medications: string;
  previous_treatments: string;
  chief_complaint: string;
  pain_level?: number;
  behavioral_notes?: string;
  family_history?: string;
  social_history?: string;
  [key: string]: any; // Para campos dinâmicos por tipo
}

export interface EvaluationRecord {
  id?: string;
  patient_id: string;
  dentist_id: string;
  evaluation_date: string;
  evaluation_type: string;
  findings: string;
  diagnosis: string;
  treatment_plan: string;
  urgency_level: 'low' | 'medium' | 'high' | 'emergency';
  follow_up_needed: boolean;
  follow_up_date?: string;
}

export interface TreatmentPlan {
  treatments: SelectedTreatment[];
  phases: TreatmentPhase[];
  total_sessions: number;
  estimated_duration: string;
  priority_order: string[];
}

export interface SelectedTreatment {
  id: string;
  service_id: string;
  tooth_number?: number;
  surface?: string;
  description: string;
  price: number;
  sessions_needed: number;
  phase: number;
  urgency: 'immediate' | 'short_term' | 'long_term';
}

export interface TreatmentPhase {
  phase: number;
  name: string;
  treatments: string[];
  estimated_cost: number;
  estimated_sessions: number;
  description: string;
}

export interface BudgetData {
  treatments: SelectedTreatment[];
  subtotal: number;
  discount_percent: number;
  discount_amount: number;
  total_amount: number;
  payment_options: PaymentOption[];
  selected_payment: string;
  validity_date: string;
  observations: string;
}

export interface PaymentOption {
  id: string;
  name: string;
  installments: number;
  interest_rate: number;
  monthly_value: number;
  total_value: number;
}

export interface SaleConversion {
  budget_approved: boolean;
  payment_method: string;
  installments: number;
  down_payment: number;
  contract_needed: boolean;
  immediate_procedures: string[];
  scheduling_needed: boolean;
}

export interface ContractGeneration {
  template_id: string;
  contract_type: string;
  variables: { [key: string]: any };
  procedures: string[];
  payment_terms: string;
  validity_period: string;
  special_clauses: string[];
}

export interface ProcedureScheduling {
  procedure_id: string;
  dentist_id: string;
  scheduled_date: string;
  estimated_duration: number;
  room?: string;
  special_requirements?: string;
  preparation_needed?: string;
}

export interface WizardAvaliacaoData {
  // Etapa 1: Seleção do Paciente
  patient_selection: PatientSelection;
  
  // Etapa 2: Complementação do Cadastro
  complementary_data: ComplementaryData;
  
  // Etapa 3: Seleção do Tipo de Anamnese
  anamnesis_type: AnamnesisType;
  
  // Etapa 4: Preenchimento da Anamnese
  anamnesis_data: AnamnesisData;
  
  // Etapa 5: Abertura da Ficha de Avaliação
  evaluation_record: EvaluationRecord;
  
  // Etapa 6: Avaliação Clínica via Odontograma
  odontogram_findings: any[]; // Usar interface existente OdontogramEntry
  
  // Etapa 7: Definição de Tratamentos
  treatment_plan: TreatmentPlan;
  
  // Etapa 8: Geração de Orçamento
  budget_data: BudgetData;
  
  // Etapa 9: Conversão em Venda
  sale_conversion: SaleConversion;
  
  // Etapa 10: Geração do Contrato
  contract_generation: ContractGeneration;
  
  // Etapa 11: Agendamento do 1º Procedimento
  procedure_scheduling: ProcedureScheduling;
  
  // Metadados
  wizard_id?: string;
  created_at?: string;
  updated_at?: string;
  status: 'draft' | 'completed' | 'cancelled';
  current_step: number;
  completed_steps: number[];
}

export interface WizardAvaliacaoService {
  createWizard: (data: Partial<WizardAvaliacaoData>) => Promise<WizardAvaliacaoData>;
  updateWizard: (id: string, data: Partial<WizardAvaliacaoData>) => Promise<WizardAvaliacaoData>;
  getWizard: (id: string) => Promise<WizardAvaliacaoData>;
  deleteWizard: (id: string) => Promise<void>;
  completeStep: (id: string, step: number, data: any) => Promise<void>;
  validateStep: (step: number, data: any) => Promise<{ valid: boolean; errors: string[] }>;
}
