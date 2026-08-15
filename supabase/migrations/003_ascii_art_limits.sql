-- ============================================
-- PAPER SHELF: ASCII ART SIZE LIMITS
-- Migration: 003_ascii_art_limits.sql
-- Date: 2026-08-15
-- ============================================
-- Adds size limits to prevent oversized ascii_art and ascii_metadata
-- values from being stored, even if application-level validation
-- is bypassed.
-- ============================================

ALTER TABLE works
  ADD CONSTRAINT works_ascii_art_max_length
  CHECK (ascii_art IS NULL OR length(ascii_art) <= 200000);

COMMENT ON CONSTRAINT works_ascii_art_max_length ON works IS
  'Limits ascii_art HTML to 200 KB to prevent storage abuse.';

ALTER TABLE works
  ADD CONSTRAINT works_ascii_metadata_max_length
  CHECK (ascii_metadata IS NULL OR length(ascii_metadata::text) <= 500);

COMMENT ON CONSTRAINT works_ascii_metadata_max_length ON works IS
  'Limits ascii_metadata JSON to 500 characters to prevent storage abuse.';