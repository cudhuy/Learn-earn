/*
  # Add Algorand wallet fields to profiles

  1. Changes
    - Add algorand_address field to store user's Algorand wallet address
    - Add algorand_mnemonic field to store encrypted mnemonic (for demo purposes)
    
  2. Security
    - In production, mnemonic should be encrypted or stored securely
    - Consider using client-side wallet integration instead
*/

-- Add Algorand wallet fields to profiles
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'algorand_address'
  ) THEN
    ALTER TABLE profiles ADD COLUMN algorand_address text;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'profiles' AND column_name = 'algorand_mnemonic'
  ) THEN
    ALTER TABLE profiles ADD COLUMN algorand_mnemonic text;
  END IF;
END $$;

-- Add index for Algorand address lookups
CREATE INDEX IF NOT EXISTS profiles_algorand_address_idx ON profiles(algorand_address);