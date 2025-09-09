// src/types/clinical.ts
// Interfaces para tipos clínicos

export interface Patient {
  id: string;
  tenant_id: string;
  first_name: string;
  last_name: string;
  cpf: string;
  rg?: string;
  birth_date?: string;
  gender?: string;
  phone?: string;
  email?: string;
  emergency_contact?: string;
  emergency_phone?: string;
  address?: any;
  fiscal_data?: any;
  medical_history?: any;
  allergies?: string;
  medications?: string;
  insurance_info?: any;
  status: string;
  created_at: string;
  updated_at: string;
}

export interface OdontogramEntry {
  id: string;
  tenant_id: string;
  patient_id: string;
  dentist_id?: string;
  tooth_number: number;
  surface?: string;
  condition: string;
  treatment_description?: string;
  service_id?: string;
  treatment_date: string;
  notes?: string;
  created_at: string;
  updated_at: string;
}

export interface PatientAttachment {
  id: string;
  tenant_id: string;
  patient_id: string;
  file_name: string;
  file_type: string;
  file_size: number;
  file_path: string;
  category: 'document' | 'exam' | 'xray' | 'photo' | 'other';
  description?: string;
  uploaded_by?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

export interface PatientPhoto {
  id: string;
  tenant_id: string;
  patient_id: string;
  file_name: string;
  file_path: string;
  file_size: number;
  is_profile_photo: boolean;
  uploaded_by?: string;
  created_at: string;
  updated_at: string;
}