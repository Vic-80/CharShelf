-- ============================================
-- PAPER SHELF: INITIAL DATABASE SCHEMA
-- Migration: 001_initial_schema.sql
-- Date: 2026-08-10
-- ============================================
-- This migration creates the core tables for PaperShelf:
-- 1. profiles - Public user profiles linked to Supabase Auth
-- 2. works - Library items (movies, series, anime, games, books)
-- 3. Indexes for search and sort operations
-- 4. Trigger for automatic updated_at timestamps
-- ============================================

-- ============================================
-- 1. PROFILES TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL
    CHECK (username ~ '^[a-z0-9][a-z0-9_-]{2,29}$'),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE profiles IS 'Public user profiles for PaperShelf. Each user has exactly one public library.';
COMMENT ON COLUMN profiles.id IS 'Links to auth.users(id). Cascades on user deletion.';
COMMENT ON COLUMN profiles.username IS 'Unique handle for public URLs. Format: /@username. Lowercase alphanumeric, underscores, hyphens. 3-30 chars.';

-- ============================================
-- 2. WORKS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS works (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  type TEXT NOT NULL
    CHECK (type IN ('movie', 'series', 'anime', 'game', 'book')),
  synopsis TEXT,
  notes TEXT,
  year INTEGER CHECK (year >= 1900 AND year <= 2100),
  ascii_art TEXT,
  ascii_metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

COMMENT ON TABLE works IS 'Core library items for PaperShelf. Stores all media types with ASCII art covers.';
COMMENT ON COLUMN works.id IS 'Auto-generated UUID primary key.';
COMMENT ON COLUMN works.user_id IS 'Owner of this work. Cascades on profile deletion.';
COMMENT ON COLUMN works.title IS 'Title of the movie/series/anime/game/book.';
COMMENT ON COLUMN works.type IS 'Media type: movie, series, anime, game, or book.';
COMMENT ON COLUMN works.ascii_art IS 'Full HTML string of the ASCII art with inline color styles.';
COMMENT ON COLUMN works.ascii_metadata IS 'JSON object storing generation parameters (columns, charset, contrast, inverted).';

-- ============================================
-- 3. INDEXES
-- ============================================

CREATE INDEX IF NOT EXISTS works_user_id_idx ON works(user_id);
CREATE INDEX IF NOT EXISTS works_type_idx ON works(type);
CREATE INDEX IF NOT EXISTS works_title_search_idx ON works USING gin(to_tsvector('english', title));
CREATE INDEX IF NOT EXISTS works_created_at_idx ON works(created_at DESC);
CREATE INDEX IF NOT EXISTS works_updated_at_idx ON works(updated_at DESC);
CREATE INDEX IF NOT EXISTS works_year_idx ON works(year);
CREATE INDEX IF NOT EXISTS works_user_type_idx ON works(user_id, type);
CREATE INDEX IF NOT EXISTS works_user_created_idx ON works(user_id, created_at DESC);

-- ============================================
-- 4. UPDATED_AT TRIGGER
-- ============================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS works_updated_at_trigger ON works;
CREATE TRIGGER works_updated_at_trigger
  BEFORE UPDATE ON works
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

COMMENT ON FUNCTION update_updated_at_column() IS 'Automatically sets updated_at to current timestamp on row update.';