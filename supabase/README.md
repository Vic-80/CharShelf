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

| Column     | Type        | Description                         |
| ---------- | ----------- | ----------------------------------- |
| id         | UUID (PK)   | Links to `auth.users(id)`           |
| username   | TEXT        | Unique handle for `/@username` URLs |
| created_at | TIMESTAMPTZ | Profile creation date               |

### `works`

Library items. Each belongs to one user.

| Column         | Type        | Description                                |
| -------------- | ----------- | ------------------------------------------ |
| id             | UUID (PK)   | Auto-generated                             |
| user_id        | UUID (FK)   | Owner (references `profiles.id`)           |
| title          | TEXT        | Work title                                 |
| type           | TEXT        | `movie`, `series`, `anime`, `game`, `book` |
| synopsis       | TEXT        | Optional description                       |
| notes          | TEXT        | Personal notes                             |
| year           | INTEGER     | Release year (1900-2100)                   |
| ascii_art      | TEXT        | HTML string with colored ASCII art         |
| ascii_metadata | JSONB       | Generation parameters                      |
| created_at     | TIMESTAMPTZ | Creation date                              |
| updated_at     | TIMESTAMPTZ | Last update (auto via trigger)             |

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
- `ascii_art` is limited to 200 KB and `ascii_metadata` to 500 characters via CHECK constraints (migration 003)
- ASCII art HTML is sanitized at render time via `src/lib/utils/sanitizeAscii.ts` (defense-in-depth against stored XSS)

## 🔐 Row Level Security (RLS)

RLS is **enabled** on all tables. This means:

### Access Matrix

| Table      | SELECT      | INSERT | UPDATE | DELETE |
| ---------- | ----------- | ------ | ------ | ------ |
| `profiles` | 🌐 Everyone | 👤 Own | 👤 Own | 👤 Own |
| `works`    | 🌐 Everyone | 👤 Own | 👤 Own | 👤 Own |

- 🌐 **Everyone**: Any visitor (even anonymous) can read
- 👤 **Own**: Only the authenticated user who owns the row

### Key Security Rules

1. **Public Read**: Libraries are public. Anyone can view `/@username`
2. **Private Write**: Only the owner can add/edit/delete their works
3. **Auto Profile**: A trigger creates the profile row when a user signs up
4. **No Cross-Access**: User A cannot modify User B's data

### Policies Defined

| Policy Name           | Table    | Operation | Condition              |
| --------------------- | -------- | --------- | ---------------------- |
| `profiles_select_all` | profiles | SELECT    | Always allowed         |
| `profiles_insert_own` | profiles | INSERT    | `auth.uid() = id`      |
| `profiles_update_own` | profiles | UPDATE    | `auth.uid() = id`      |
| `profiles_delete_own` | profiles | DELETE    | `auth.uid() = id`      |
| `works_select_all`    | works    | SELECT    | Always allowed         |
| `works_insert_own`    | works    | INSERT    | `auth.uid() = user_id` |
| `works_update_own`    | works    | UPDATE    | `auth.uid() = user_id` |
| `works_delete_own`    | works    | DELETE    | `auth.uid() = user_id` |

### Trigger: `handle_new_user`

Fires on `auth.users` INSERT. Creates a `profiles` row with:

- `id` = the new user's UUID
- `username` = email prefix (sanitized) or `user_` + short UUID

Uses `SECURITY DEFINER` to bypass RLS during the signup process.
