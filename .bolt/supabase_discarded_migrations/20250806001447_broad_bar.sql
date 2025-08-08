/*
  # Fix Missing Columns in Database Schema

  1. Missing Columns
    - Add `active` column to `tenants` table
    - Add `onboarding_completed` column to `tenants` table
    - Add missing columns in other tables as needed

  2. Data Updates
    - Set default values for existing records
    - Ensure data consistency

  3. Security
    - Maintain existing RLS policies
    - No changes to security model
*/

-- Add missing columns to tenants table
DO $$
BEGIN
  -- Add active column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'active'
  ) THEN
    ALTER TABLE tenants ADD COLUMN active boolean DEFAULT true;
  END IF;

  -- Add onboarding_completed column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'onboarding_completed'
  ) THEN
    ALTER TABLE tenants ADD COLUMN onboarding_completed boolean DEFAULT false;
  END IF;

  -- Add slug column if it doesn't exist (already exists based on schema)
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'slug'
  ) THEN
    ALTER TABLE tenants ADD COLUMN slug varchar(100) UNIQUE;
  END IF;
END $$;

-- Update existing tenants to have active = true and generate slugs if needed
UPDATE tenants 
SET 
  active = true,
  onboarding_completed = true
WHERE active IS NULL OR onboarding_completed IS NULL;

-- Generate slugs for tenants that don't have them
UPDATE tenants 
SET slug = LOWER(REPLACE(REPLACE(name, ' ', '-'), '.', ''))
WHERE slug IS NULL OR slug = '';

-- Add missing columns to profiles table if needed
DO $$
BEGIN
  -- Add status column to profiles if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN status text DEFAULT 'active';
  END IF;

  -- Add professional_type column to profiles if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'professional_type'
  ) THEN
    ALTER TABLE profiles ADD COLUMN professional_type text DEFAULT 'dentist';
  END IF;

  -- Add module_permissions column to profiles if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'module_permissions'
  ) THEN
    ALTER TABLE profiles ADD COLUMN module_permissions jsonb DEFAULT '{"clinical": ["patients", "appointments"], "financial": [], "management": []}'::jsonb;
  END IF;
END $$;

-- Update existing profiles
UPDATE profiles 
SET 
  status = 'active',
  professional_type = 'dentist',
  module_permissions = '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings"]}'::jsonb
WHERE status IS NULL OR module_permissions IS NULL;

-- Create professionals table if it doesn't exist
CREATE TABLE IF NOT EXISTS professionals (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  first_name varchar(100) NOT NULL,
  last_name varchar(100) NOT NULL,
  cpf varchar(11) UNIQUE NOT NULL,
  email varchar(255) UNIQUE NOT NULL,
  phone varchar(20),
  professional_type text NOT NULL DEFAULT 'dentist',
  council_number varchar(20),
  council_state varchar(2) DEFAULT 'SP',
  specialties jsonb DEFAULT '[]'::jsonb,
  work_schedule jsonb DEFAULT '{"monday": {"start": "08:00", "end": "18:00", "active": true}, "tuesday": {"start": "08:00", "end": "18:00", "active": true}, "wednesday": {"start": "08:00", "end": "18:00", "active": true}, "thursday": {"start": "08:00", "end": "18:00", "active": true}, "friday": {"start": "08:00", "end": "18:00", "active": true}, "saturday": {"start": "08:00", "end": "12:00", "active": false}, "sunday": {"start": "08:00", "end": "12:00", "active": false}}'::jsonb,
  commission_rate decimal(5,2) DEFAULT 10.00,
  status text DEFAULT 'active',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT professionals_professional_type_check 
    CHECK (professional_type IN ('dentist', 'doctor', 'radiologist', 'physiotherapist', 'speech_therapist', 'massage_therapist')),
  CONSTRAINT professionals_status_check 
    CHECK (status IN ('active', 'inactive', 'suspended'))
);

-- Enable RLS on professionals table
ALTER TABLE professionals ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for professionals
CREATE POLICY "Tenant isolation for professionals"
  ON professionals
  FOR ALL
  TO public
  USING (tenant_id = ((jwt() ->> 'tenant_id'::text))::uuid);

-- Create indexes for professionals
CREATE INDEX IF NOT EXISTS idx_professionals_tenant_id ON professionals(tenant_id);
CREATE INDEX IF NOT EXISTS idx_professionals_cpf ON professionals(cpf);
CREATE INDEX IF NOT EXISTS idx_professionals_email ON professionals(email);

-- Create trigger for updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_professionals_updated_at
  BEFORE UPDATE ON professionals
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create services table if it doesn't exist
CREATE TABLE IF NOT EXISTS services (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid REFERENCES tenants(id) ON DELETE CASCADE,
  tuss_code varchar(20),
  cbhpm_code varchar(20),
  sus_code varchar(20),
  name varchar(255) NOT NULL,
  description text,
  category varchar(100) NOT NULL,
  subcategory varchar(100),
  specialty_category text DEFAULT 'odontologia',
  duration_minutes integer DEFAULT 30,
  complexity_level text DEFAULT 'low',
  requires_authorization boolean DEFAULT false,
  reference_price decimal(10,2),
  clinic_price decimal(10,2),
  unit_price decimal(10,2),
  is_official boolean DEFAULT false,
  active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  
  CONSTRAINT services_complexity_check 
    CHECK (complexity_level IN ('low', 'medium', 'high')),
  CONSTRAINT services_specialty_check 
    CHECK (specialty_category IN ('odontologia', 'medicina', 'radiologia', 'fisioterapia'))
);

-- Enable RLS on services table
ALTER TABLE services ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for services
CREATE POLICY "Tenant isolation for services"
  ON services
  FOR ALL
  TO public
  USING (tenant_id IS NULL OR tenant_id = ((jwt() ->> 'tenant_id'::text))::uuid);

-- Create indexes for services
CREATE INDEX IF NOT EXISTS idx_services_tenant_id ON services(tenant_id);
CREATE INDEX IF NOT EXISTS idx_services_tuss_code ON services(tuss_code);
CREATE INDEX IF NOT EXISTS idx_services_category ON services(category);

-- Create trigger for services updated_at
CREATE TRIGGER update_services_updated_at
  BEFORE UPDATE ON services
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Create users table if it doesn't exist (for Supabase auth integration)
CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY,
  email varchar(255) UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on users table
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for users
CREATE POLICY "Users can view own data"
  ON users
  FOR ALL
  TO authenticated
  USING (auth.uid() = id);

-- Update profiles foreign key to reference users table
DO $$
BEGIN
  -- Check if foreign key exists and update if needed
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.table_constraints 
    WHERE constraint_name = 'profiles_id_fkey' 
    AND table_name = 'profiles'
  ) THEN
    ALTER TABLE profiles 
    ADD CONSTRAINT profiles_id_fkey 
    FOREIGN KEY (id) REFERENCES users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Create invitations table if it doesn't exist
CREATE TABLE IF NOT EXISTS invitations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  email varchar(255) NOT NULL,
  role text NOT NULL,
  status text DEFAULT 'pending',
  token text UNIQUE NOT NULL,
  created_at timestamptz DEFAULT now(),
  expires_at timestamptz DEFAULT (now() + interval '7 days'),
  
  CONSTRAINT invitations_role_check 
    CHECK (role IN ('admin', 'dentist', 'receptionist', 'auxiliary')),
  CONSTRAINT invitations_status_check 
    CHECK (status IN ('pending', 'accepted', 'expired')),
  CONSTRAINT invitations_tenant_id_email_key 
    UNIQUE (tenant_id, email)
);

-- Enable RLS on invitations table
ALTER TABLE invitations ENABLE ROW LEVEL SECURITY;

-- Create RLS policy for invitations
CREATE POLICY "Tenant owners and admins can manage invitations"
  ON invitations
  FOR ALL
  TO public
  USING (tenant_id = ((jwt() ->> 'tenant_id'::text))::uuid)
  WITH CHECK (
    tenant_id = ((jwt() ->> 'tenant_id'::text))::uuid AND
    (
      SELECT profiles.role
      FROM profiles
      WHERE profiles.id = auth.uid() 
      AND profiles.tenant_id = ((jwt() ->> 'tenant_id'::text))::uuid
    ) IN ('owner', 'admin')
  );

-- Insert demo data if tables are empty
DO $$
BEGIN
  -- Insert demo tenant if not exists
  IF NOT EXISTS (SELECT 1 FROM tenants WHERE id = '11111111-1111-1111-1111-111111111111') THEN
    INSERT INTO tenants (
      id, name, slug, cnpj, phone, email, address, plan, limits, settings, active, onboarding_completed
    ) VALUES (
      '11111111-1111-1111-1111-111111111111',
      'Clínica São João',
      'clinica-sao-joao',
      '12345678000190',
      '(11) 3456-7890',
      'contato@clinicasaojoao.com.br',
      '{"street": "Rua das Flores, 123", "city": "São Paulo", "state": "SP", "zip": "01234-567"}'::jsonb,
      'starter',
      '{"dentists": 1, "patients": 50}'::jsonb,
      '{}'::jsonb,
      true,
      true
    );
  END IF;

  -- Insert demo user if not exists
  IF NOT EXISTS (SELECT 1 FROM users WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO users (id, email) VALUES (
      '22222222-2222-2222-2222-222222222222',
      'admin@demo.com'
    );
  END IF;

  -- Insert demo profile if not exists
  IF NOT EXISTS (SELECT 1 FROM profiles WHERE id = '22222222-2222-2222-2222-222222222222') THEN
    INSERT INTO profiles (
      id, tenant_id, first_name, last_name, role, permissions, specialty, phone, status, professional_type, module_permissions
    ) VALUES (
      '22222222-2222-2222-2222-222222222222',
      '11111111-1111-1111-1111-111111111111',
      'Admin',
      'Demo',
      'owner',
      ARRAY['read', 'write', 'admin'],
      'Administração',
      '(11) 99999-9999',
      'active',
      'dentist',
      '{"clinical": ["patients", "appointments", "prostheses", "orthodontic", "services_catalog"], "financial": ["contracts", "sales", "purchases", "accounts_receivable", "accounts_payable", "cash_flow"], "management": ["suppliers", "accounting_entries", "budget", "reports", "chart_of_accounts", "settings"]}'::jsonb
    );
  END IF;
END $$;