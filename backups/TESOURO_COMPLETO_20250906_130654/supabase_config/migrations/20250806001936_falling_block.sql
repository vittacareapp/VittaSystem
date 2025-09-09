/*
  # Add missing columns to profiles table

  1. Changes
    - Add `email` column to profiles table
    - Add `professional_type` column to profiles table
    - Add `module_permissions` column to profiles table
    - Add `status` column to profiles table
  
  2. Security
    - No changes to existing RLS policies
*/

-- Add email column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email varchar(255);
  END IF;
END $$;

-- Add professional_type column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'professional_type'
  ) THEN
    ALTER TABLE profiles ADD COLUMN professional_type varchar(50) DEFAULT 'dentist';
  END IF;
END $$;

-- Add module_permissions column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'module_permissions'
  ) THEN
    ALTER TABLE profiles ADD COLUMN module_permissions jsonb DEFAULT '{"clinical": ["patients", "appointments"], "financial": [], "management": []}'::jsonb;
  END IF;
END $$;

-- Add status column to profiles if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN status varchar(20) DEFAULT 'active';
  END IF;
END $$;