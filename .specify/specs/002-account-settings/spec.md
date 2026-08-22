# Spec: Private account settings view (/settings)

## Summary

Add a private `/settings` page where a signed-in user can manage their account:

1. Update their `@username`.
2. Change their email address.
3. Change their password.
4. Delete their account.

The page is accessible from a gear icon in the masthead and is not part of the public library UI.

## Motivation

Today the username can only be set during onboarding at `/auth/username`. There is no way to change it later, and there is no UI for changing email/password or deleting the account. Users need a private, centralized place to manage identity and account security without polluting the public library flow.

## Users and Scenarios

**Users:** A signed-in user with a valid `@username`.

**Scenarios:**

1. The user opens `/settings` via the gear icon and sees the account settings form.
2. The user updates their username; the app validates it and checks availability before saving.
3. The user changes their email; Supabase sends a confirmation flow to the new address.
4. The user changes their password; the app verifies the current password first.
5. The user deletes their account by typing their current `@username`; their data is removed and they are redirected to the landing page.

## Functional Requirements

### HU-01: Protected `/settings` route

**As a** signed-in user
**I want** a private settings page
**so that** only I can access my account management tools

**Acceptance criteria:**

- [ ] `/settings` is accessible only when `locals.user` exists; otherwise it redirects to `/auth/login`.
- [ ] The masthead shows a gear icon linking to `/settings` only when the user is signed in.
- [ ] All visible strings come from the i18n dictionaries (`en.ts` and `es.ts`).

### HU-02: Update `@username`

**As a** user
**I want** to change my `@username`
**so that** my public library URL reflects my chosen handle

**Acceptance criteria:**

- [ ] The username form is pre-filled with the current username.
- [ ] Validation is reused from `/auth/username`: 3-30 chars, `^[a-z0-9][a-z0-9_-]{2,29}$`, lowercase only.
- [ ] Availability is checked with a debounced lookup against `profiles.username`.
- [ ] On success, the profile is updated and a success message is shown; the masthead link updates to the new handle.
- [ ] The old `/@oldusername` URL simply stops resolving and returns 404 (no redirect).
- [ ] Duplicate, invalid, and unchanged usernames are handled with clear error messages.

### HU-03: Change email

**As a** user
**I want** to change the email associated with my account
**so that** I can keep my login credentials current

**Acceptance criteria:**

- [ ] The form shows the current email.
- [ ] The user can enter a new email; basic email format validation is applied.
- [ ] Submission calls a server action that runs `supabase.auth.updateUser({ email })`.
- [ ] After submission, the UI shows that a confirmation email has been sent to the new address.
- [ ] The visible email does not change until the new address is confirmed by Supabase.
- [ ] Already-registered and invalid emails surface a localized error.

### HU-04: Change password

**As a** user
**I want** to change my password
**so that** I can keep my account secure

**Acceptance criteria:**

- [ ] The form asks for the current password and a new password (with confirmation field).
- [ ] The current password is verified via reauthentication before the new password is applied.
- [ ] The new password meets Supabase's minimum length requirement (6 characters).
- [ ] On success, the session remains active and a success message is shown.
- [ ] Incorrect current passwords and mismatched confirmations surface localized errors.

### HU-05: Delete account

**As a** user
**I want** to delete my account
**so that** my profile and works are permanently removed

**Acceptance criteria:**

- [ ] The confirmation field requires typing the current `@username` exactly.
- [ ] The delete button stays disabled until the typed username matches.
- [ ] A server endpoint uses `SUPABASE_SERVICE_ROLE_KEY` (server-only) to call `auth.admin.deleteUser(user.id)`.
- [ ] The server verifies the typed username matches `profiles.username` before deletion.
- [ ] On success, the session is cleared and the user is redirected to `/`.
- [ ] After deletion, `/@oldusername` and `/works/[id]` for the deleted works return 404.

## Mobile behavior

- [ ] Forms stack vertically, consistent with the existing auth pages.
- [ ] The page remains usable down to 360px width.
- [ ] Delete confirmation is legible and does not overflow on small screens.

## Business Rules

- All actions require an authenticated session.
- Username changes only update the current user's own `profile` row (RLS: `profiles_update_own`).
- Email and password changes go through Supabase Auth; no secrets are used on the client.
- `SUPABASE_SERVICE_ROLE_KEY` must only be available on the server, never exposed to the client.
- Account deletion is irreversible and removes `profiles` + `works` via the existing `ON DELETE CASCADE` foreign keys.
- Old usernames are not redirectable and 404 by design.
- No database schema changes are required for this spec.

## Edge Cases

- Anonymous access to `/settings` redirects to `/auth/login`.
- Username is taken, invalid, unchanged, or contains forbidden characters.
- New email is identical to the current email.
- New email is already registered by another user.
- Current password is incorrect during password change.
- New password and confirmation do not match.
- `SUPABASE_SERVICE_ROLE_KEY` is missing or the admin delete call fails: show a generic error and do not perform a partial deletion.
- Session expires mid-action: redirect to `/auth/login`.
- After deletion, any shared link to the old library or work details 404s.

## Out of Scope

- Display name, avatar, bio, or other profile fields.
- Two-factor authentication.
- Social login account linking.
- Account data export.
- Account recovery UI beyond Supabase defaults.
- Aliases or redirects for previously used usernames.

## Open Questions

- None.
