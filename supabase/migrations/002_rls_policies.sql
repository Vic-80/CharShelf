-- ============================================
-- PAPER SHELF: ROW LEVEL SECURITY POLICIES
-- Migration: 002_rls_policies.sql
-- Date: 2026-08-10
-- ============================================
-- This migration enables RLS and creates access policies.
-- It also adds a trigger to auto-create profiles on signup.
--
-- ACCESS MATRIX:
-- ┌──────────┬────────┬────────┬────────┬────────┐
-- │ Table    │ SELECT │ INSERT │ UPDATE │ DELETE │
-- ├──────────┼────────┼────────┼────────┼────────┤
-- │ profiles │ ALL    │ OWN    │ OWN    │ OWN    │
-- │ works    │ ALL    │ OWN    │ OWN    │ OWN    │
-- └──────────┴────────┴────────┴────────┴────────┘
-- ALL = anyone (including anonymous)
-- OWN = only the authenticated user who owns the row
-- ============================================

-- ============================================
-- 1. ENABLE RLS
-- ============================================

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE works ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. PROFILES POLICIES
-- ============================================

-- Anyone can read profiles (public libraries at /@username)
CREATE POLICY "profiles_select_all"
  ON profiles FOR SELECT
  USING (true);

-- Users can insert their own profile
CREATE POLICY "profiles_insert_own"
  ON profiles FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Users can update their own profile
CREATE POLICY "profiles_update_own"
  ON profiles FOR UPDATE
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- Users can delete their own profile
CREATE POLICY "profiles_delete_own"
  ON profiles FOR DELETE
  USING (auth.uid() = id);

-- ============================================
-- 3. WORKS POLICIES
-- ============================================

-- Anyone can read works (public library)
CREATE POLICY "works_select_all"
  ON works FOR SELECT
  USING (true);

-- Users can insert works only for themselves
CREATE POLICY "works_insert_own"
  ON works FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Users can update only their own works
CREATE POLICY "works_update_own"
  ON works FOR UPDATE
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- Users can delete only their own works
CREATE POLICY "works_delete_own"
  ON works FOR DELETE
  USING (auth.uid() = user_id);

-- ============================================
-- 4. AUTO-CREATE PROFILE TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, username)
  VALUES (
    NEW.id,
    COALESCE(
      LOWER(
        REGEXP_REPLACE(
          SPLIT_PART(NEW.email, '@', 1),
          '[^a-z0-9_-]',
          '',
          'g'
        )
      ),
      'user_' || LEFT(NEW.id::text, 8)
    )
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

COMMENT ON FUNCTION public.handle_new_user() IS 'Automatically creates a profile row when a new user signs up. Sets temporary username from email prefix.';