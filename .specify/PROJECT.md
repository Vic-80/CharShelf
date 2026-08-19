# Project

## Name

PaperShelf

## Summary

A minimalist personal library where users convert movie, series, anime, game, and book covers into full-color ASCII art. Libraries are public, lightweight, and privacy-first — images are never uploaded; only the resulting ASCII text is stored.

## Vision

A minimalist personal library, built and maintained as a living example of spec-driven AI-assisted development.

## Problem Statement

I love tracking what I watch, read, and play, but existing tools (Goodreads, Letterboxd, MyAnimeList) feel bloated, ad-heavy, and dependent on proprietary image CDNs. I wanted a shelf that's just text — fast, portable, mine.

## Target Users

**Primary:** Individuals who want a simple, aesthetic way to catalog their media collection without surrendering their data to third-party platforms.

**Secondary:** Developers and contributors curious about spec-driven workflows and disciplined AI-assisted development. The project serves as a reference implementation of the `.specify/` methodology.

## Scope

### In Scope

- ASCII art engine (client-side image-to-ASCII conversion with color, contrast, charset, and column controls)
- User authentication (email/password via Supabase Auth)
- Public user libraries at `/@username`
- CRUD operations for works (movies, series, anime, games, books)
- Work detail page and modal with deep-linking
- Search, filtering, and sorting
- Privacy-first design: images are processed locally and never uploaded

### Platform Capabilities

Infrastructure features that support the product but are not user-facing features themselves:

- Internationalization (English and Spanish) via custom i18n store
- Light/dark theme via CSS variables and `data-theme` attribute
- Baseline accessibility (semantic HTML, keyboard navigation, ARIA labels on interactive elements)
- Responsive design (mobile-first, tested down to 360px width)

### Out of Scope

- **Image upload or hosting** — preserves the privacy-first principle; images are processed locally and only ASCII text is stored
- **Social features (comments, ratings, follows)** — keeps the project a personal tool, not a social network
- **Mobile native apps** — the web app is sufficient; native adds maintenance burden without proportional value
- **Third-party API integrations (TMDB, MAL, IGDB, etc.)** — would require external calls that break the privacy-first principle and add dependency risk
- **Collaboration or shared libraries** — out of scope for a personal tool; would require significant auth/permission redesign
- **Advanced animation systems** — ASCII art is static by design; animations would add complexity without core value

## Development Philosophy

This project is built using a **spec-driven development workflow** defined in `.specify/`. Every feature starts as a spec (`spec.md`), gets a technical plan (`plan.md`), and is executed through discrete tasks (`tasks.md`). The methodology is documented in `.specify/CONSTITUTION.md` and is itself a first-class artifact of the project — not just a process, but a deliverable that other developers can study and adopt.

AI-assisted development is used extensively, but always under human control: the AI proposes, the human decides, and every change is traceable to a spec.

## Key Technical Decisions

These are deliberate architectural choices. Proposals that contradict them should be rejected unless a formal decision review is opened.

- **SvelteKit over Next.js** — simpler mental model, smaller bundle, no React server components complexity
- **Supabase over custom backend** — built-in Auth + PostgreSQL with Row Level Security, zero ops overhead
- **No ORM** — direct Supabase queries keep SQL transparent, debuggable, and close to the metal
- **Cloudflare Pages** — fast, generous free tier, edge-native, good SvelteKit adapter
- **No Tailwind / CSS-in-JS** — CSS custom properties are sufficient for this scope; avoids build-time CSS tooling
- **No external state management** — Svelte 5 runes + stores are enough; avoids library sprawl
- **`@supabase/ssr` over raw `supabase-js` on server** — cookie-based session handling integrates cleanly with SvelteKit load functions

## Technical Context

- **Language:** TypeScript (strict mode across all code)
- **Framework:** SvelteKit + Svelte 5 (runes)
- **Backend:** Supabase (Auth + PostgreSQL with Row Level Security)
- **Supabase client:** `@supabase/ssr` + `@supabase/supabase-js`
- **Package manager:** pnpm
- **Node version:** >= 22
- **Deployment:** Cloudflare Pages (`@sveltejs/adapter-cloudflare`)
- **Testing:** Vitest for unit tests (security/validation logic only)
- **Linting:** ESLint + Prettier
- **Fonts:** Newsreader Variable (serif), JetBrains Mono Variable (mono)

## Important Constraints

These are quantitative guardrails. Proposals that exceed them should be challenged.

- **Production dependencies:** ~5 packages maximum (currently: `@supabase/ssr`, `@supabase/supabase-js`, `@fontsource-variable/newsreader`, `@fontsource-variable/jetbrains-mono`)
- **ASCII art per work:** max 200 KB (enforced by DB CHECK constraint in `003_ascii_art_limits.sql`)
- **ASCII metadata per work:** max 500 characters (enforced by DB CHECK constraint)
- **Cover upload size:** max 5 MB (enforced client-side in `ImageUploader.svelte`)
- **Accepted image formats:** JPG, PNG, WEBP, GIF only
- **Username format:** 3-30 chars, lowercase alphanumeric + hyphens + underscores, must start with letter or number (enforced by DB CHECK constraint)
- **Year range:** 1900-2100 (enforced by DB CHECK constraint)
- **Bundle size target:** < 150 KB JS (initial load)
- **Lighthouse performance:** no red flags on production deploys
- **RLS mandatory:** all tables must have public-read, owner-write policies — no exceptions
- **Sanitization mandatory:** all user-generated HTML (ASCII art) must pass through `sanitizeAsciiHtml` before rendering via `{@html}`

## Milestones Achieved

Each milestone links to its spec in `.specify/specs/`.

- [x] **ASCII engine functional** — client-side image-to-ASCII conversion with color, contrast, charset, and column controls
- [x] **Auth + RLS operational** — email/password signup, email confirmation, Row Level Security on `profiles` and `works`
- [x] **Core CRUD complete** — create, read, update, delete works with full form validation
- [x] **[`001-ascii-modal`](./.specify/specs/001-ascii-modal/spec.md) complete** — centered ASCII covers + work detail modal with deep-linking on `/@username`

## Next Milestone

**Search and filtering improvements** — enhance the library toolbar with more sophisticated search (full-text across title + synopsis), persistent filter state in the URL, and type-specific filtering refinements. This milestone has no fixed date; it will be spec'd as `002-search-improvements` when work begins.

## Repository Conventions

- **Documentation language:** English
- **Commit language:** English
- **Commit style:** Conventional Commits (`feat(scope):`, `fix(scope):`, `docs(scope):`, `refactor(scope):`, `chore(scope):`)
- **Spec-driven workflow:** `.specify/` — all feature work is traceable to a spec under `.specify/specs/`
- **Branching:** GitHub Flow — local branch + PR for every change, regardless of size
- **CI:** `build-check.yml` runs `pnpm check`, `pnpm build`, and `pnpm lint` on every PR
- **Pre-PR checklist:** `pnpm check` and `pnpm lint` must pass without errors

## Contributing

This is a personal project, but contributions are welcome. Before opening a non-trivial PR, please open an issue to discuss the change. All feature work must follow the `.specify/` workflow and respect `.specify/CONSTITUTION.md`.

For detailed contribution guidelines, see `CONTRIBUTING.md` (to be created).

## Relevant Links

**For users:**

- Live site: [https://papershelf-bd5.pages.dev/](https://papershelf-bd5.pages.dev/)

**For contributors:**

- README: `README.md`
- Constitution: `.specify/CONSTITUTION.md`
- Specs: `.specify/specs/`

**For maintainers:**

- Database migrations: `supabase/migrations/`
- CI workflow: `.github/workflows/build-check.yml`
- Supabase schema docs: `supabase/README.md`
