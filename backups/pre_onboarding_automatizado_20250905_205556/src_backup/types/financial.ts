export interface Service {
  id: string;
  tenant_id?: string;
  tuss_code?: string;
  cbhpm_code?: string;
  sus_code?: string;
  name: string;
  description?: string;
  category: string;
  subcategory?: string;
  specialty_category?: 'odontologia' | 'medicina' | 'radiologia';
  unit_price: number;
  clinic_price?: number;
  reference_price?: number;
  duration_minutes?: number;
  complexity_level?: 'low' | 'medium' | 'high';
  requires_authorization: boolean;
  age_restriction?: string;
  gender_restriction?: string;
  frequency_limit?: number;
  is_official?: boolean;
  active: boolean;
  created_at: string;
  updated_at: string;
}