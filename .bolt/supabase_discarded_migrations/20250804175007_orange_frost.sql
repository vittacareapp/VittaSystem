/*
  # Sistema de Anexos para Pacientes

  1. Novas Tabelas
    - `patient_attachments` - Anexos e documentos dos pacientes
    - `patient_photos` - Fotos de perfil dos pacientes
  
  2. Funcionalidades
    - Upload de documentos (RG, CPF, comprovantes)
    - Foto de perfil com redimensionamento
    - Controle de versões de documentos
    - Organização por categorias
*/

-- Tabela para anexos de pacientes
CREATE TABLE IF NOT EXISTS patient_attachments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_type TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  file_path TEXT NOT NULL,
  category TEXT NOT NULL DEFAULT 'document', -- 'document', 'exam', 'xray', 'photo', 'other'
  description TEXT,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Tabela específica para fotos de perfil
CREATE TABLE IF NOT EXISTS patient_photos (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE NOT NULL,
  patient_id UUID REFERENCES patients(id) ON DELETE CASCADE NOT NULL,
  file_name TEXT NOT NULL,
  file_path TEXT NOT NULL,
  file_size INTEGER NOT NULL,
  is_profile_photo BOOLEAN DEFAULT false,
  uploaded_by UUID REFERENCES profiles(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para otimização
CREATE INDEX IF NOT EXISTS idx_patient_attachments_patient_id ON patient_attachments(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_attachments_category ON patient_attachments(category);
CREATE INDEX IF NOT EXISTS idx_patient_photos_patient_id ON patient_photos(patient_id);
CREATE INDEX IF NOT EXISTS idx_patient_photos_profile ON patient_photos(patient_id, is_profile_photo);

-- RLS (Row Level Security)
ALTER TABLE patient_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE patient_photos ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para patient_attachments
CREATE POLICY "Users can view attachments from their tenant"
  ON patient_attachments
  FOR SELECT
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can insert attachments in their tenant"
  ON patient_attachments
  FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can update attachments in their tenant"
  ON patient_attachments
  FOR UPDATE
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

-- Políticas RLS para patient_photos
CREATE POLICY "Users can view photos from their tenant"
  ON patient_photos
  FOR SELECT
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can insert photos in their tenant"
  ON patient_photos
  FOR INSERT
  TO authenticated
  WITH CHECK (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

CREATE POLICY "Users can update photos in their tenant"
  ON patient_photos
  FOR UPDATE
  TO authenticated
  USING (tenant_id IN (
    SELECT tenant_id FROM profiles WHERE id = auth.uid()
  ));

-- Função para atualizar updated_at automaticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers para updated_at
CREATE TRIGGER update_patient_attachments_updated_at
  BEFORE UPDATE ON patient_attachments
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_patient_photos_updated_at
  BEFORE UPDATE ON patient_photos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();