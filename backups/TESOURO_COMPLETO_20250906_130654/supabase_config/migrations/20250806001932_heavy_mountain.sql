/*
  # Add missing columns to tenants table

  1. Changes
    - Add `active` column to tenants table with default TRUE
    - Add `onboarding_completed` column to tenants table with default FALSE
  
  2. Security
    - No changes to existing RLS policies
*/

-- Add active column to tenants if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'active'
  ) THEN
    ALTER TABLE tenants ADD COLUMN active boolean DEFAULT TRUE;
  END IF;
END $$;

-- Add onboarding_completed column to tenants if it doesn't exist
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'tenants' AND column_name = 'onboarding_completed'
  ) THEN
    ALTER TABLE tenants ADD COLUMN onboarding_completed boolean DEFAULT FALSE;
  END IF;
END $$;

-- Update existing tenants to have active = true and onboarding_completed = true
UPDATE tenants 
SET active = TRUE, onboarding_completed = TRUE 
WHERE active IS NULL OR onboarding_completed IS NULL;