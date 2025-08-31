/*
  # Fix tenants table - Add missing columns

  1. Schema Updates
    - Add `active` column (boolean, default true)
    - Add `onboarding_completed` column (boolean, default false)
  
  2. Safety
    - Uses IF NOT EXISTS to prevent errors
    - Safe for existing data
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
END $$;