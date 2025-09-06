/*
  # Fix profiles table - Add missing columns

  1. Schema Updates
    - Add `email` column (varchar)
    - Add `professional_type` column (varchar)
    - Add `module_permissions` column (jsonb)
    - Add `status` column (varchar)
  
  2. Safety
    - Uses IF NOT EXISTS to prevent errors
    - Safe for existing data
*/

-- Add missing columns to profiles table
DO $$
BEGIN
  -- Add email column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'email'
  ) THEN
    ALTER TABLE profiles ADD COLUMN email varchar(255);
  END IF;

  -- Add professional_type column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'professional_type'
  ) THEN
    ALTER TABLE profiles ADD COLUMN professional_type varchar(50) DEFAULT 'dentist';
  END IF;

  -- Add module_permissions column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'module_permissions'
  ) THEN
    ALTER TABLE profiles ADD COLUMN module_permissions jsonb DEFAULT '{"clinical": ["patients", "appointments"], "financial": [], "management": []}';
  END IF;

  -- Add status column if it doesn't exist
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'status'
  ) THEN
    ALTER TABLE profiles ADD COLUMN status varchar(20) DEFAULT 'active';
  END IF;
END $$;