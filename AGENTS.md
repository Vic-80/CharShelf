# PaperShelf — Agent Instructions

## Project Overview

Minimalist personal library (movies, series, anime, games, books) with full-color ASCII art covers.
- **Frontend:** SvelteKit + TypeScript (Svelte 5 runes)
- **Backend:** Supabase (Auth + PostgreSQL + RLS)
- **Deployment:** Cloudflare Pages (`@sveltejs/adapter-cloudflare`)
- **Node:** >=22, package manager: pnpm

## Key Commands

| Command | Purpose |
|---------|---------|
| `pnpm install` | Install deps (first run: `pnpm approve-builds` for esbuild + workerd) |
| `pnpm dev` | Start dev server (requires local Supabase running) |
| `pnpm build` | Production build → `.svelte-kit/cloudflare` |
| `pnpm preview` | Preview production build locally |
| `pnpm check` | Type-check (`svelte-check`) |
| `pnpm check:watch` | Type-check in watch mode |
| `pnpm lint` | Prettier + ESLint (run in CI) |
| `pnpm format` | Auto-format with Prettier |
| `pnpm test:unit` | Unit tests (vitest + happy-dom) |
| `pnpm db:start` | Start local Supabase (Docker) |
| `pnpm db:reset` | Apply migrations + local seed |
| `pnpm db:status` | Show local URLs/keys for `.env` |
| `pnpm db:stop` | Stop local Supabase |

## Local Development Setup

1. `pnpm install` (approve builds if prompted)
2. `pnpm db:start` — starts Supabase in Docker
3. `pnpm db:reset` — applies migrations + `supabase/seed.sql`
4. `cp .env.example .env` — fill with values from `pnpm db:status`
5. `pnpm dev` — http://localhost:5173

Required `.env` vars:
```
PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
SUPABASE_SERVICE_ROLE_KEY=sb_secret_...  # server-only, used for account deletion
```

## Project Structure

```
src/
├── routes/                 # SvelteKit routes (file-based routing)
│   ├── +layout.svelte      # Root layout
│   ├── +layout.server.ts   # Server load (auth session)
│   ├── +page.svelte        # Landing page
│   ├── @[username]/        # Public user library
│   ├── works/[id]/         # Work detail (public) + edit (owner)
│   ├── settings/           # Account settings (auth required)
│   └── api/health/         # Health check endpoint
├── lib/
│   ├── supabase.ts         # Browser Supabase client (@supabase/ssr)
│   ├── supabaseServer.ts   # Server Supabase client factory
│   ├── components/         # Reusable Svelte components
│   ├── utils/              # ASCII engine, validation, auth helpers
│   ├── i18n/               # i18n (en/es)
│   └── types/              # TypeScript types (database.ts generated)
├── app.css                 # Global styles
├── app.d.ts                # Global type declarations
└── app.html                # HTML template
```

### Path Aliases (from svelte.config.js)
- `$lib` → `src/lib`
- `$components` → `src/lib/components`
- `$types` → `src/lib/types`

## Supabase & Database

- **Migrations:** `supabase/migrations/` (run via `pnpm db:reset`)
- **Local seed:** `supabase/seed.sql` (grants for local dev only)
- **Generated types:** `src/lib/types/database.ts` (from Supabase CLI)
- **Auth:** Email/password, email confirmation required
- **RLS:** Enforced on all tables — policies in migration `002_rls_policies.sql`
- **Tables:** `profiles` (public user profiles), `works` (library items)

### Content Types (works.type)
`movie` | `series` | `anime` | `game` | `book`

## Critical Conventions

### Authentication
- Browser client: `src/lib/supabase.ts` (uses cookies via `@supabase/ssr`)
- Server client: `createSupabaseServerClient(cookies)` from `src/lib/supabaseServer.ts`
- Session available in `+layout.server.ts` and `+page.server.ts` via `locals.supabase` and `locals.getSession()`
- Protected routes check session in server load functions

### ASCII Art Engine (client-only)
- Images never leave browser; converted to colored ASCII HTML via Canvas API
- Pipeline: upload → canvas → luminance mapping → RGB spans → controls → preview → serialize to `works.ascii_art`
- Key files: `src/lib/utils/asciiCanvas.ts`, `asciiMapper.ts`, `sanitizeAscii.ts`, `ImageUploader.svelte`

### Security
- RLS policies enforce ownership at database level
- Server-side ownership checks in `+page.server.ts` (404 for non-owners, not 403)
- `SUPABASE_SERVICE_ROLE_KEY` only used for `admin.deleteUser` on account deletion (server-only)
- ASCII art sanitized before storage (`sanitizeAscii.ts`)

### i18n
- Languages: English (`en`), Spanish (`es`)
- Files: `src/lib/i18n/locales/{en,es}.ts`
- Usage: `$i18n` store from `src/lib/i18n/index.ts`

## Testing

- Unit tests only: `pnpm test:unit` (vitest + happy-dom)
- Test files: `src/**/*.spec.ts` (excludes `.svelte.spec.ts` and examples)
- No integration/e2e tests configured

## CI Pipeline (`.github/workflows/build-check.yml`)

Runs on PR to `main` and push to `main`:
1. `pnpm install`
2. `pnpm check` (type-check)
3. `pnpm build` (requires `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY` secrets)
4. `pnpm lint` (prettier + eslint)

## Deployment

- **Auto-deploy:** Push to `main` → Cloudflare Pages production
- **Preview:** Push to any other branch → preview deployment
- **Build command:** `pnpm run build`
- **Output dir:** `.svelte-kit/cloudflare`
- **Node:** 22
- **Env vars in Cloudflare:** `PUBLIC_SUPABASE_URL`, `PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`

## Common Gotchas

1. **Build scripts blocked:** First `pnpm install` requires `pnpm approve-builds` for `esbuild` and `workerd`
2. **Supabase Docker:** Local dev requires Docker daemon running
3. **Service role key:** Never expose to client; only used in server actions for account deletion
4. **RLS + 404:** Non-owners get 404 on edit/delete routes (not 403) to avoid leaking existence
5. **Svelte 5 runes:** Enabled for all non-node_modules files (see `svelte.config.js:10`)
6. **Type-check depends on sync:** `pnpm check` runs `svelte-kit sync` first