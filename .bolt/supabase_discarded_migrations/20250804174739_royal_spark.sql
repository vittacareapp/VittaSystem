```sql
CREATE TABLE odontogram_entries (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  dentist_id UUID REFERENCES profiles(id) ON DELETE SET NULL,
  tooth_number INTEGER NOT NULL,
  surface TEXT, -- Ex: 'O', 'M', 'D', 'V', 'L' (Oclusal, Mesial, Distal, Vestibular, Lingual/Palatina)
  condition TEXT NOT NULL, -- Ex: 'Cárie', 'Restauração', 'Ausente', 'Saudável', 'Extração'
  treatment_description TEXT,
  service_id UUID REFERENCES services_catalog(id) ON DELETE SET NULL,
  treatment_date DATE NOT NULL,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para otimização de consultas
CREATE INDEX idx_odontogram_entries_patient_id ON odontogram_entries(patient_id);
CREATE INDEX idx_odontogram_entries_tooth_number ON odontogram_entries(tooth_number);
```