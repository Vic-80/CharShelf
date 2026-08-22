# Technical Plan: Private account settings view (/settings)

## Technical Summary

Add a private, authenticated `/settings` area with four server-backed actions:

1. **Update username** — reuses the validation/debounced-availability logic currently embedded in `/auth/username`.
2. **Change email** — server action calling `supabase.auth.updateUser({ email })`.
3. **Change password** — server action reauthenticating with the current password, then `updateUser({ password })`.
4. **Delete account** — server action using a server-only Supabase admin client (`SUPABASE_SERVICE_ROLE_KEY`) to call `auth.admin.deleteUser()`, after verifying the typed username.

A gear icon in the existing masthead (`AuthNav.svelte`) links to `/settings`. No database schema changes are required.

## Key Decisions

| Decision                                                              | Justification                                                                                                                                                                          |
| --------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Form actions in `+page.server.ts` instead of standalone endpoints** | Keeps all account mutations in one place and follows SvelteKit conventions already used by `/add`. Delete uses the same action pattern rather than a separate `/api` endpoint.         |
| **Server-only admin client in `src/lib/supabaseAdmin.ts`**            | `service_role` cannot be used with the anon key client. A dedicated helper imports `SUPABASE_SERVICE_ROLE_KEY` from `$env/static/private`, which SvelteKit never ships to the client.  |
| **Reuse username validation via a shared util**                       | `/auth/username` currently owns `validateUsername` and availability lookup. Extracting them to `src/lib/utils/usernameValidation.ts` avoids duplication and keeps one source of truth. |
| **Email change via `auth.updateUser` on the server**                  | Requires the authenticated user's session cookie; the server-side `@supabase/ssr` client is the safe place. The client never touches secrets.                                          |
| **Password change via reauthentication**                              | `signInWithPassword` with current email + current password proves identity before `updateUser({ password })`. This mirrors Supabase's recommended flow.                                |
| **Delete account with admin client**                                  | `auth.admin.deleteUser(user.id)` is the only real way to remove the auth user. Cascading FKs (`profiles`, `works`) already handle data cleanup.                                        |
| **Confirm deletion by typing the current `@username`**                | Explicit, low-friction confirmation chosen over `DELETE` or a checkbox. The server re-verifies the typed value against the stored profile before deleting.                             |
| **Gear icon in `AuthNav.svelte`**                                     | The masthead already loads `username` when signed in, so adding a settings link is a small, natural change. The icon is `aria-label`ed via i18n.                                       |
| **Old username 404s (no redirect)**                                   | No alias/redirect table to avoid schema work. This matches the accepted decision and keeps the scope minimal.                                                                          |

## Architecture

```
/settings
  └── +layout.server.ts        guard: redirect anonymous users to /auth/login
  └── +page.server.ts          load: current user email + current username
                                actions:
                                  updateUsername   → profiles.update
                                  changeEmail      → supabase.auth.updateUser({ email })
                                  changePassword   → reauth + supabase.auth.updateUser({ password })
                                  deleteAccount    → admin.auth.deleteUser(user.id)
  └── +page.svelte             forms (username / email / password / danger zone)

AuthNav.svelte                 adds ⚙ link to /settings (signed-in only)
src/lib/supabaseAdmin.ts       [NEW] server-only admin client
src/lib/utils/usernameValidation.ts [NEW] shared username rules + availability check
src/routes/auth/username/+page.svelte [MOD] consume shared util (no behavior change)
src/lib/i18n/locales/en.ts     [MOD] add settings.* keys
src/lib/i18n/locales/es.ts     [MOD] add settings.* keys
```

## Data Model

No DB changes. Existing tables and policies remain as-is.

- `profiles.username` is updated via `profiles_update_own` RLS.
- `profiles` and `works` are removed via `ON DELETE CASCADE` when the auth user is deleted.
- `SUPABASE_SERVICE_ROLE_KEY` is added to the environment (server-only) but is not part of the DB schema.

## File Structure

```
src/
├── lib/
│   ├── supabaseAdmin.ts              [NEW] server-only admin client
│   ├── utils/usernameValidation.ts   [NEW] shared username validation + availability
│   ├── components/AuthNav.svelte     [MOD] add gear link
│   └── i18n/locales/
│       ├── en.ts                     [MOD] settings.* keys
│       └── es.ts                     [MOD] settings.* keys
└── routes/
    ├── auth/username/+page.svelte    [MOD] use shared username util
    └── settings/
        ├── +layout.server.ts         [NEW] auth guard
        ├── +page.server.ts           [NEW] load + form actions
        └── +page.svelte              [NEW] settings UI

.env.example                          [MOD] document SUPABASE_SERVICE_ROLE_KEY (server only)
```

## Components / Modules

| Module                                  | Responsibility                                                                                                    | Satisfies    |
| --------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ------------ |
| `src/lib/supabaseAdmin.ts`              | Create a Supabase client with `service_role` for admin-only operations (delete user)                              | HU-05        |
| `src/lib/utils/usernameValidation.ts`   | Shared `validateUsername` + `isUsernameAvailable`                                                                 | HU-02        |
| `src/routes/settings/+layout.server.ts` | Redirect anonymous users to `/auth/login`                                                                         | HU-01        |
| `src/routes/settings/+page.server.ts`   | Load current email/username; implement `updateUsername`, `changeEmail`, `changePassword`, `deleteAccount` actions | HU-02..HU-05 |
| `src/routes/settings/+page.svelte`      | Render the four forms with localized messages and loading/error states                                            | HU-02..HU-05 |
| `src/lib/components/AuthNav.svelte`     | Add gear icon link shown only when signed in                                                                      | HU-01        |
| `src/routes/auth/username/+page.svelte` | Refactor to use shared username util (no behavior change)                                                         | HU-02        |
| `src/lib/i18n/locales/en.ts` / `es.ts`  | Add `settings.*` strings and aria labels                                                                          | HU-01..HU-05 |

## Testing Strategy

Aligned with the constitution's minimal testing posture:

- **Required baseline:** `pnpm check` and `pnpm lint` pass without errors.
- **Manual verification:**
  - Anonymous visit to `/settings` redirects to `/auth/login`.
  - Signed-in user sees gear icon and can open `/settings`.
  - Username update validates, checks availability, and persists; masthead updates.
  - Email change sends a confirmation flow; a localized status message is shown.
  - Password change fails on wrong current password; succeeds with correct one.
  - Delete account remains disabled until the typed username matches; after deletion the user lands on `/` and old URLs 404.
- **Unit tests:** not required for this feature per the constitution; only existing `sanitizeAscii.spec.ts` remains relevant. If later logic touches validation/security boundaries, a unit test may be added in the same PR.

## Risks and Mitigations

| Risk                                          | Mitigation                                                                                                                           |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| `service_role` key leaked to client           | `src/lib/supabaseAdmin.ts` imports `$env/static/private` only; never referenced in `+page.svelte` or public modules.                 |
| `SUPABASE_SERVICE_ROLE_KEY` missing on deploy | Delete action returns a generic localized error and does not partially delete data. Add the key to Cloudflare Pages env vars.        |
| Wrong current password during password change | Reauthenticate first; on failure show localized error and abort before `updateUser`.                                                 |
| Email confirmation flow not completed         | UI shows that a confirmation email was sent; current email remains until Supabase confirms the change.                               |
| Username validation duplicated                | Extract to shared util; `/auth/username` becomes a thin consumer.                                                                    |
| Admin delete fails after profile lookup       | No partial deletes: delete auth user only after verifying the typed username; PK/FK cascade handles the rest atomically on Supabase. |
| Regression in `/auth/username`                | Refactor only moves logic; `pnpm check` + manual onboarding flow verify no behavior change.                                          |

## [NEEDS CLARIFICATION] Points

None.
