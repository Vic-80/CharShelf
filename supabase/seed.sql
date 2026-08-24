-- ============================================
-- PAPER SHELF: LOCAL-ONLY DATABASE GRANTS
-- seed.sql
-- ============================================
-- This file is ONLY run locally by `supabase db reset`.
-- It is NOT pushed to Supabase Cloud by `supabase db push`.
--
-- It grants the minimum table privileges required by the REST API.
-- These GRANTs are normally created automatically by the Supabase
-- Dashboard when tables are created there, but local databases do
-- not get them from migrations alone.
-- ============================================

grant usage on schema public to anon, authenticated, service_role;

-- Anonymous visitors can read public data only.
grant select on all tables in schema public to anon;

-- Signed-in users can perform normal CRUD on their own rows (RLS enforced).
grant select, insert, update, delete on all tables in schema public to authenticated;

-- Server-only role: full access (used by the admin client and hooks).
grant all on all tables in schema public to service_role;

-- Sequences: not used by current UUID-based tables, but harmless and future-proof.
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Keep the same privileges for tables created after this seed runs.
alter default privileges in schema public grant select on tables to anon;
alter default privileges in schema public grant select, insert, update, delete on tables to authenticated;
alter default privileges in schema public grant all on tables to service_role;
