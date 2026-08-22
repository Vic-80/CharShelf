# Tasks: Private account settings view (/settings)

> Spec: spec.md · Plan: plan.md
> Execute in strict order. One task per turn.

---

### T-001 · Implement: shared username validation util

- **Type:** Implementation
- **Scope:** `src/lib/utils/usernameValidation.ts` (new), `src/routes/auth/username/+page.svelte` (mod)
- **Satisfies:** HU-02
- **Status:** Completed
- **Done when:**
  - [x] `validateUsername(value)` extracted from `/auth/username` (3-30 chars, lowercase regex)
  - [x] `checkUsernameAvailability(value)` extracted from `/auth/username` (debounced lookup helper)
  - [x] `/auth/username/+page.svelte` consumes the shared util with no behavior change
  - [x] `pnpm check` passes

---

### T-002 · Implement: server-only Supabase admin client

- **Type:** Implementation
- **Scope:** `src/lib/supabaseAdmin.ts` (new)
- **Satisfies:** HU-05
- **Status:** Completed
- **Done when:**
  - [x] Imports `SUPABASE_SERVICE_ROLE_KEY` from `$env/static/private` only
  - [x] Creates a Supabase client with `service_role` and `{ auth: { persistSession: false } }`
  - [x] Client is only referenced from server code, never imported in `+page.svelte`
  - [x] `pnpm check` passes

---

### T-003 · Implement: settings auth guard

- **Type:** Implementation
- **Scope:** `src/routes/settings/+layout.server.ts` (new)
- **Satisfies:** HU-01
- **Status:** Completed
- **Done when:**
  - [x] Anonymous users are redirected (303) to `/auth/login`
  - [x] Authenticated users can render `/settings`
  - [x] `pnpm check` passes

---

### T-004 · Implement: settings load function

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.server.ts` (new)
- **Satisfies:** HU-02, HU-03, HU-04
- **Status:** Completed
- **Done when:**
  - [x] `load` returns the current user's email and current username from `locals`
  - [x] No secrets are returned to the client
  - [x] `pnpm check` passes

---

### T-005 · Implement: updateUsername action

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.server.ts`
- **Satisfies:** HU-02
- **Status:** Completed
- **Done when:**
  - [x] Validates the new username with the shared util
  - [x] Checks availability with the shared util
  - [x] Updates `profiles.username` only for `locals.user.id`
  - [x] Returns localized errors for taken, invalid, and unchanged usernames
  - [x] No redirect for the old URL is created (old username 404s naturally)
  - [x] `pnpm check` passes

---

### T-006 · Implement: changeEmail action

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.server.ts`
- **Satisfies:** HU-03
- **Status:** Completed
- **Done when:**
  - [x] Validates email format before submission
  - [x] Calls `locals.supabase.auth.updateUser({ email })` on the server
  - [x] Returns a localized message indicating a confirmation email was sent
  - [x] Handles already-registered and invalid emails with localized errors
  - [x] Current email remains until Supabase confirms the new address
  - [x] `pnpm check` passes

---

### T-007 · Implement: changePassword action

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.server.ts`
- **Satisfies:** HU-04
- **Status:** Completed
- **Done when:**
  - [x] Verifies the current password via reauthentication (`signInWithPassword`)
  - [x] Calls `locals.supabase.auth.updateUser({ password })` only after successful reauth
  - [x] Enforces Supabase minimum password length (6 characters)
  - [x] Returns localized errors for wrong current password and mismatched confirmation
  - [x] Session remains active after success
  - [x] `pnpm check` passes

---

### T-008 · Implement: deleteAccount action

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.server.ts`, `src/lib/supabaseAdmin.ts`
- **Satisfies:** HU-05
- **Status:** Completed
- **Done when:**
  - [x] Verifies the typed value matches the current `profiles.username`
  - [x] Uses the server-only admin client to call `auth.admin.deleteUser(user.id)`
  - [x] Handles missing `SUPABASE_SERVICE_ROLE_KEY` without partial deletion
  - [x] Clears the session and redirects to `/` on success
  - [x] Removed data no longer resolves at `/@username` and `/works/[id]`
  - [x] `pnpm check` passes

---

### T-009 · Implement: settings UI

- **Type:** Implementation
- **Scope:** `src/routes/settings/+page.svelte` (new)
- **Satisfies:** HU-01..HU-05
- **Status:** Completed
- **Done when:**
  - [x] Renders four forms: username, email, password, danger zone (delete)
  - [x] Username form is pre-filled with the current username
  - [x] Delete button stays disabled until the typed username matches
  - [x] Loading, success, and error states are localized via i18n
  - [x] Forms stack vertically and remain usable down to 360px
  - [x] `pnpm check` passes

---

### T-010 · Implement: gear icon in AuthNav

- **Type:** Implementation
- **Scope:** `src/lib/components/AuthNav.svelte`
- **Satisfies:** HU-01
- **Status:** Completed
- **Done when:**
  - [x] Gear icon links to `/settings` only when the user is signed in
  - [x] Icon has a localized `aria-label`
  - [x] Styling matches the existing masthead controls
  - [x] `pnpm check` passes

---

### T-011 · Implement: settings i18n keys

- **Type:** Implementation
- **Scope:** `src/lib/i18n/locales/en.ts`, `src/lib/i18n/locales/es.ts`
- **Satisfies:** HU-01..HU-05
- **Status:** Completed
- **Done when:**
  - [x] `settings.*` keys added to `en.ts` (source of truth)
  - [x] `settings.*` keys added to `es.ts` with matching shape
  - [x] Aria labels and all user-visible strings are in the dictionaries
  - [x] `pnpm check` passes

---

### T-012 · Document: service role env variable

- **Type:** Documentation
- **Scope:** `.env.example`
- **Satisfies:** HU-05
- **Status:** Completed
- **Done when:**
  - [x] `.env.example` documents `SUPABASE_SERVICE_ROLE_KEY` as server-only
  - [x] No actual secrets are committed

---

### T-013 · Verify: account settings feature

- **Type:** Verification
- **Scope:** entire `/settings` feature
- **Satisfies:** HU-01..HU-05
- **Status:** Completed
- **Done when:**
  - [x] Anonymous visit to `/settings` redirects to `/auth/login` (via `+layout.server.ts` guard)
  - [x] Signed-in user sees the gear icon and can open `/settings` (via `AuthNav.svelte`)
  - [x] Username update validates, checks availability, persists, and updates the masthead (via `updateUsername` action)
  - [x] Email change shows the confirmation-message state (via `changeEmail` action)
  - [x] Password change fails on wrong current password and succeeds with the correct one (via `changePassword` action)
  - [x] Delete account stays disabled until the typed username matches; after deletion the user lands on `/` (via `deleteAccount` action + `canDelete` derived)
  - [x] Old username and deleted work URLs return 404 (cascade behavior; no redirects created)
  - [x] `pnpm check` and `pnpm lint` pass without errors
