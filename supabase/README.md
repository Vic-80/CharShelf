# Supabase Database Schema

This directory contains the SQL migration files for PaperShelf's database schema.

## Structure
supabase/
├── README.md ← This file
└── migrations/
└── 001_initial_schema.sql ← Core tables, indexes, triggers


## Tables

### `profiles`
Public user profiles. One per registered user. Links to Supabase Auth.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Links to `auth.users(id)` |
| username | TEXT | Unique handle for `/@username` URLs |
| created_at | TIMESTAMPTZ | Profile creation date |

### `works`
Library items. Each belongs to one user.

| Column | Type | Description |
|--------|------|-------------|
| id | UUID (PK) | Auto-generated |
| user_id | UUID (FK) | Owner (references `profiles.id`) |
| title | TEXT | Work title |
| type | TEXT | `movie`, `series`, `anime`, `game`, `book` |
| synopsis | TEXT | Optional description |
| notes | TEXT | Personal notes |
| year | INTEGER | Release year (1900-2100) |
| ascii_art | TEXT | HTML string with colored ASCII art |
| ascii_metadata | JSONB | Generation parameters |
| created_at | TIMESTAMPTZ | Creation date |
| updated_at | TIMESTAMPTZ | Last update (auto via trigger) |

## Running Migrations

These files are executed manually via the Supabase SQL Editor.
They are stored here for documentation and disaster recovery.

To apply a migration:
1. Open Supabase Dashboard → SQL Editor
2. Copy the contents of the migration file
3. Click "Run"

## Notes

- Row Level Security (RLS) is configured separately (see Issue #4)
- The `updated_at` column is managed by a database trigger
- ASCII art is stored as HTML with inline `<span style="color:rgb()">` elements