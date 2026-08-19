# Project Constitution — PaperShelf

> Non-negotiable principles, tailored to a low-risk personal project.
> Date: 2026-08-18 · Owner: Vic-80
> Living document: if a rule changes, edit it here first and commit it with `docs(constitution): ...`.

## Language and Stack

- TypeScript in **strict mode** (`strict: true`) across all code.
- SvelteKit + Svelte 5 with runes. **Do not** add external state libraries.
- Node >= 22 and the **pnpm** package manager. Do not use npm/yarn.
- Backend: Supabase (Auth + PostgreSQL) via `@supabase/ssr` and `supabase-js`.
- **No ORMs.** Direct queries to Supabase.
- Deployment: Cloudflare Pages with `@sveltejs/adapter-cloudflare`. Do not add alternative infrastructure without an explicit decision.

## Code Quality

- `pnpm check` (svelte-check) must pass without errors before PR.
- `pnpm lint` (prettier --check + eslint) must pass without errors before PR.
- `any` is forbidden except as a targeted exception with a justifying comment.
- Format with Prettier; do not hand-format against its rules.
- Use the `$lib` alias and import conventions consistent with the existing code.

## Testing

- **Minimum required before PR:** `pnpm check` and `pnpm lint`.
- Unit tests **only** for security or validation logic that, if broken, would silently break something important.
    - Currently: `src/lib/utils/sanitizeAscii.spec.ts` (XSS protection).
- Code coverage, TDD, and UI/e2e tests are not required while the project is single-developer and non-critical.
- If new logic touches sanitization, authentication, or input validation, add its unit test in the same PR.
- Component and e2e tests are optional; they may be reintroduced if the project grows in team size or criticality.

## Security

- **RLS mandatory** on all tables: public libraries are read-only; only the owner writes.
- All user content (ASCII art, HTML) must pass through `sanitizeAscii` or an equivalent. **Forbidden:** `{@html}` without sanitization.
- Verify the session on the server with `getUser()`. Do not use `getSession()` to validate JWTs in hooks.
- Never hardcode secrets. Use `PUBLIC_SUPABASE_URL` and `PUBLIC_SUPABASE_ANON_KEY` from the environment.
- **Forbidden:** exposing `service_role` keys on the client.

## Performance

- Pages and queries must feel fast. No strict numeric SLA.
- Avoid N+1 queries against Supabase; batch reads where possible.
- Every column used in filters must have an appropriate index in migrations.
- Do not block the initial render with unnecessary network calls.
- Optimize only when real slowness is detected; measure then with DevTools (Network/Performance).

## Accessibility / UX

- Not a current priority, but **do not introduce basic regressions**: images with `alt`, controls with `label`/`aria-label`.
- It will become a formal requirement if the project grows.

## i18n

- Every user-visible string must live in the `src/lib/i18n` dictionaries.
- **Forbidden:** hardcoding strings in the UI.
- When adding new text, add both Spanish and English keys in the same PR.
- Dictionaries are separated by locale under `src/lib/i18n/locales/`:
    - `en.ts` holds the English source of truth.
    - `es.ts` holds the Spanish translations and must match the English shape.
    - `index.ts` imports and selects the active dictionary.
- Keep this separation; do not inline both dictionaries back into `index.ts`.

## Workflow (GitHub Flow)

- **Local branch + PR for every change**, regardless of size.
- **Issues** are created only when the change is a non-trivial feature or a bug that needs tracking/planning; for small fixes, go straight to a branch.
- Commits in **English** with Conventional Commits:
    `feat(scope):`, `fix(scope):`, `refactor(scope):`, `chore(scope):`, `docs(scope):`.
- Before opening a PR: run `pnpm check` and `pnpm lint` at minimum.
- PR into `main` with a title and description. Wait for CI (`build-check.yml`) to pass.
- After merging: **delete remote and local branches**, return to `main`, and pull.

## Explicit Prohibitions

- Do not add new dependencies without a written justification in the PR (what problem it solves and which alternatives were considered).
- Do not introduce state libraries, ORMs, or alternative UI frameworks.
- Do not swallow errors with empty `try/catch` or leave `console.log` in production.
- Do not modify the DB schema without a versioned migration in `supabase/migrations/`.
- Do not change RLS policies without reviewing the security impact.

## Notes

- Current minimal dependencies: only `@supabase/ssr`, `@supabase/supabase-js`, and fonts. Keep that profile.
