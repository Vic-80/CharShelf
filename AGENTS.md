# PaperShelf — Agent Instructions

## Project Overview

Minimalist personal library (movies, series, anime, games, books) with full-color ASCII art covers.

- **Frontend:** SvelteKit + TypeScript (Svelte 5 runes)
- **Backend:** Supabase (Auth + PostgreSQL + RLS)
- **Deployment:** Cloudflare Pages (`@sveltejs/adapter-cloudflare`)
- **Node:** >=22, package manager: pnpm

## Key Commands

| Command            | Purpose                                                               |
| ------------------ | --------------------------------------------------------------------- |
| `pnpm install`     | Install deps (first run: `pnpm approve-builds` for esbuild + workerd) |
| `pnpm dev`         | Start dev server (requires local Supabase running)                    |
| `pnpm build`       | Production build → `.svelte-kit/cloudflare`                           |
| `pnpm preview`     | Preview production build locally                                      |
| `pnpm check`       | Type-check (`svelte-check`)                                           |
| `pnpm check:watch` | Type-check in watch mode                                              |
| `pnpm lint`        | Prettier + ESLint (run in CI)                                         |
| `pnpm format`      | Auto-format with Prettier                                             |
| `pnpm test:unit`   | Unit tests (vitest + happy-dom)                                       |
| `pnpm db:start`    | Start local Supabase (Docker)                                         |
| `pnpm db:reset`    | Apply migrations + local seed                                         |
| `pnpm db:status`   | Show local URLs/keys for `.env`                                       |
| `pnpm db:stop`     | Stop local Supabase                                                   |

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

### Three Supabase Clients (don't mix them up)

- **Browser:** `src/lib/supabase.ts` — `createBrowserClient` with cookie-based sessions via `@supabase/ssr`
- **Server:** `src/lib/supabaseServer.ts` — `createServerClient(cookies)`, per-request
- **Admin:** `src/lib/supabaseAdmin.ts` — uses `SUPABASE_SERVICE_ROLE_KEY` (bypasses RLS), lazy-created only when key exists. **Only** imported in server actions (`+page.server.ts`, `+server.ts`). Never import from `.svelte` files or anything that ships to the browser.

### Authentication Flow

1. Signup → Supabase sends confirmation email → user clicks link → `/auth/callback` exchanges PKCE code → redirects to `/auth/login?confirmed=true`
2. A DB trigger (`handle_new_user`) auto-creates a `profiles` row with a temporary username on signup
3. If username is temporary, user is redirected to `/auth/username` to choose a real one
4. Session verified server-side with `getUser()` (server-verified JWT), **not** `getSession()` (local cookie read only)

### ASCII Art Engine (client-only)

- Images never leave browser; converted to colored ASCII HTML via Canvas API
- Pipeline: upload → canvas → luminance mapping → RGB spans → controls → preview → serialize to `works.ascii_art`
- Key files: `src/lib/utils/asciiCanvas.ts`, `asciiMapper.ts`, `sanitizeAscii.ts`, `ImageUploader.svelte`
- `sanitizeAscii` uses DOMParser to rebuild only `<span style="color:rgb(R,G,B)">` and `<br>`; returns `null` on SSR (no DOMParser available)
- `@html` is **forbidden** without going through `sanitizeAscii` first

### Security

- RLS policies enforce ownership at database level
- Server-side ownership checks return **404** (not 403) for non-owners to avoid leaking resource existence
- `SUPABASE_SERVICE_ROLE_KEY` only used for `adminDeleteUser` in `src/lib/supabaseAdmin.ts` (server-only)
- Strict CSP in `_headers` blocks inline scripts — `static/init.js` exists as a separate file for this reason

### i18n

- Languages: English (`en`), Spanish (`es`)
- `en.ts` is the **source of truth**; `es.ts` must match its shape
- Every new user-visible string must be added to **both** locales in the same PR
- Hardcoded UI strings are forbidden
- Usage: `$i18n` store from `src/lib/i18n/index.ts`

### Design System

- **Fonts:** Newsreader (serif, headings), Outfit (body, UI), JetBrains Mono (code, ASCII art)
- **Brand color:** Gold — light `#b08a4b`, dark `#c9a96e`. Vermilion (#b33a1f) is retired.
- **Dark mode:** Warm near-black palette (`#0f0e0b` bg) adapted from Stackcraft; not neutral grays
- **CSS vars** in `app.css`: all colors, spacing, radii, shadows, easing. Never hardcode colors.
- **Transitions:** use `var(--ease-smooth)` or `var(--ease-out)`, not bare `ease`
- **Scroll reveal:** `.reveal` class + IntersectionObserver in `+layout.svelte`
- **Nav glassmorphism:** semi-transparent bg + `backdrop-filter: blur(20px)`, `.scrolled` class on scroll

## Code Style

- Prettier: **tabs**, single quotes, no trailing commas, 100 char width
- `any` is forbidden except as a targeted exception with a justifying comment
- Never add new dependencies without justification in the PR description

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
