# AGENTS.md - CharShelf High-Signal Guidance

## Quick Start

```bash
pnpm install
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Demo login: `demo` / `demo@charshelf.local` / `demo1234`

---

## Database & Schema

### Database Operations

- SQLite with `@libsql/client` adapter; file: `charshelf.db`
- Migrations stored in `./drizzle` folder
- Schema definitions in `src/lib/server/db/schema.ts`

### Migration Flow

1. Generate SQL from schema: `pnpm db:generate`
2. Apply migrations: `pnpm db:migrate`
3. Seed demo data: `pnpm db:seed`
4. Visual inspector: `pnpm db:studio`

### Auth Session Handling

- Session tokens are **SHA-256 hashed** before DB storage (prevents DB leaks from exposing active sessions)
- Session duration: **30 days**; renewal threshold: **15 days** (auto-renews before expiry)
- Validate token via `validateSessionToken()` in `src/lib/server/auth/session.ts`
- Session stored in `event.locals` via `hooks.server.ts`
- Cookies managed via `setSessionTokenCookie` / `deleteSessionTokenCookie`
- User session cascade: deleting user removes all associated sessions

### Database Types

- All types defined in `src/lib/server/db/schema.ts` and exported in `types/database.ts`
- Key tables: `users`, `sessions`, `works`, `ascii_art`

---

## Development Workflow

### Standard Check

```bash
pnpm check
```

- Runs `svelte-kit sync` and `svelte-check`
- Enforces TypeScript strict mode

### Linting & Formatting

```bash
pnpm lint    # Check only
pnpm format  # Auto-fix
```

- Linter: ESLint + Prettier
- Formatter: Prettier with Svelte plugin

### Testing

```bash
pnpm test:unit  # Run all unit tests
```

- Framework: Vitest with happy-dom environment
- Test files: `*.spec.ts`
- Excludes Svelte components from unit tests (use E2E instead)
- `globals: false` - each test gets fresh context

---

## Architecture & Security

### Image Processing (ASCII Covers)

- **Client-side only**: All images decoded and converted to ASCII art via HTML5 Canvas in the browser
- **No uploads**: Binary image files are never stored or transmitted
- **XSS defense**: HTML ASCII strings validated against allowlist parser before rendering

### Authentication

- Passwords salted and hashed with Node's `scrypt`
- Password comparison uses `timingSafeEqual` for constant-time comparison
- Session tokens hashed with SHA-256 in storage

---

## Key Entrypoints

### Routes Structure

- Auth: `/auth/login`, `/auth/signup`, `/auth/logout`, `/auth/username`
- Works: `/works`, `/works/[id]`, `/works/[id]/edit`
- User profiles: `/@[username]`
- API: `/api/health`

### Server Hooks

- `hooks.server.ts`: Session validation via cookies, sets `event.locals.user` and `event.locals.session`
- Landing page (`/`) is **not prerenderable** (`prerender = false`) due to auth-aware content

---

## Important Constraints

- **Node.js >= 22 required**
- **pnpm workspace** - use `pnpm` commands, not `npm`
- Database URL from `DATABASE_URL` env var (defaults to `file:charshelf.db`)
- TypeScript strict mode enforced
- No `globals` in Vitest tests

---

## Common Patterns

### Creating a Session

```typescript
import { createSession } from '$lib/server/auth/session';
const session = await createSession(token, userId);
```

### Validating a Session

```typescript
import { validateSessionToken } from '$lib/server/auth/session';
const { session, user } = await validateSessionToken(token);
```

### Database Access

```typescript
import { db } from '$lib/server/db';
import { users } from '$lib/server/db/schema';
```

---

## Debugging Tips

- Check `charshelf.db-wal` / `charshelf.db-shm` files for database lock issues
- Use `pnpm db:studio` to inspect DB state
- Auth issues: verify cookie `session` name in `hooks.server.ts`
- Test isolation: `globals: false` in Vitest means each test resets state
