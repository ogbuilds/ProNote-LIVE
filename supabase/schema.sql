-- ProNote Database Schema for Supabase
-- Run this in the Supabase SQL Editor
-- This script is idempotent (safe to run multiple times)

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 1. Create Profiles/Intelligence table
CREATE TABLE IF NOT EXISTS profiles (
  id UUID REFERENCES auth.users(id) ON DELETE CASCADE PRIMARY KEY,
  role TEXT DEFAULT 'Professional',
  industry TEXT DEFAULT 'General',
  signature TEXT DEFAULT '',
  default_goals TEXT DEFAULT 'Be clear and concise.',
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create Templates table
CREATE TABLE IF NOT EXISTS templates (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  title TEXT NOT NULL,
  tags TEXT[] DEFAULT '{}',
  message TEXT NOT NULL,
  audience TEXT CHECK (audience IN ('client', 'vendor', 'internal')),
  tone TEXT CHECK (tone IN ('formal', 'neutral', 'warm')),
  channel TEXT CHECK (channel IN ('whatsapp', 'email', 'slack')),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create History table
CREATE TABLE IF NOT EXISTS history (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  input_message TEXT NOT NULL,
  input_audience TEXT,
  input_tone TEXT,
  input_channel TEXT,
  input_deadline TIMESTAMPTZ,
  input_language TEXT,
  output_variant_a TEXT NOT NULL,
  output_variant_b TEXT NOT NULL,
  output_variant_c TEXT NOT NULL,
  output_word_count_a INTEGER,
  output_assumptions TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Indexes for faster queries
CREATE INDEX IF NOT EXISTS templates_user_id_idx ON templates(user_id);
CREATE INDEX IF NOT EXISTS templates_created_at_idx ON templates(created_at DESC);
CREATE INDEX IF NOT EXISTS history_user_id_idx ON history(user_id);
CREATE INDEX IF NOT EXISTS history_created_at_idx ON history(created_at DESC);

-- 5. Row Level Security (RLS)
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE history ENABLE ROW LEVEL SECURITY;

-- 6. Clean up existing policies before creating them
DROP POLICY IF EXISTS "Users can view own profile" ON profiles;
DROP POLICY IF EXISTS "Users can update own profile" ON profiles;
DROP POLICY IF EXISTS "Users can view own templates" ON templates;
DROP POLICY IF EXISTS "Users can insert own templates" ON templates;
DROP POLICY IF EXISTS "Users can update own templates" ON templates;
DROP POLICY IF EXISTS "Users can delete own templates" ON templates;
DROP POLICY IF EXISTS "Users can view own history" ON history;
DROP POLICY IF EXISTS "Users can insert own history" ON history;
DROP POLICY IF EXISTS "Users can delete own history" ON history;

-- 7. Re-create Policies
-- Profiles policies
CREATE POLICY "Users can view own profile" ON profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own profile" ON profiles FOR UPDATE USING (auth.uid() = id);

-- Templates policies
CREATE POLICY "Users can view own templates" ON templates FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own templates" ON templates FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own templates" ON templates FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own templates" ON templates FOR DELETE USING (auth.uid() = user_id);

-- History policies
CREATE POLICY "Users can view own history" ON history FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own history" ON history FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can delete own history" ON history FOR DELETE USING (auth.uid() = user_id);

-- 8. Functions & Triggers
-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger Cleanup
DROP TRIGGER IF EXISTS update_templates_updated_at ON templates;
DROP TRIGGER IF EXISTS update_profiles_updated_at ON profiles;
DROP TRIGGER IF EXISTS limit_history_entries ON history;

-- Re-create Triggers
CREATE TRIGGER update_templates_updated_at
  BEFORE UPDATE ON templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Limit history to 50 items per user (trigger)
CREATE OR REPLACE FUNCTION limit_user_history()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM history
  WHERE id IN (
    SELECT id FROM history
    WHERE user_id = NEW.user_id
    ORDER BY created_at DESC
    OFFSET 50
  );
  RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER limit_history_entries
  AFTER INSERT ON history
  FOR EACH ROW
  EXECUTE FUNCTION limit_user_history();
