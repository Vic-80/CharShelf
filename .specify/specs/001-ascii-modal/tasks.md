# Tasks: Centered ASCII cover + work details modal in /@username

> Spec: spec.md · Plan: plan.md
> Execute in strict order. One task per turn.

---

### T-001 · Implement: center `.card-cover` in WorkCard

- **Type:** Implementation
- **Scope:** `src/lib/components/WorkCard.svelte`
- **Satisfies:** HU-01
- **Status:** ✅ Completed
- **Done when:**
  - [x] `.card-cover` horizontally centers the ASCII art
  - [x] The rest of the card keeps its alignment
  - [x] Verified visually on `/@username`

---

### T-002 · Implement: map `synopsis` and `notes` in `+page.server.ts`

- **Type:** Implementation
- **Scope:** `src/routes/@[username]/+page.server.ts`
- **Satisfies:** HU-02
- **Status:** ✅ Completed
- **Done when:**
  - [x] `synopsis` mapped
  - [x] `notes` mapped
  - [x] `pnpm check` passes

---

### T-003 · Implement: create `WorkDetailModal.svelte` (structure and styles)

- **Type:** Implementation
- **Scope:** `src/lib/components/WorkDetailModal.svelte` (new)
- **Satisfies:** HU-02
- **Status:** ✅ Completed
- **Done when:**
  - [x] Props: `work`, `ownerUsername`, `isOwner`, `onClose`
  - [x] Renders type, title, year, `@owner`, synopsis, notes, and footer with dates
  - [x] Desktop: centered dialog
  - [x] Mobile: full-screen with scroll
  - [x] i18n strings (`workDetail.*`, `workType.*`)

---

### T-004 · Implement: modal interactivity

- **Type:** Implementation
- **Scope:** `src/lib/components/WorkDetailModal.svelte`
- **Satisfies:** HU-02
- **Status:** ✅ Completed
- **Done when:**
  - [x] X button with i18n `aria-label` closes the modal
  - [x] `Escape` closes and cleans up the listener
  - [x] Outside click (backdrop) closes
  - [x] Focus on open and return to origin on close

---

### T-005 · Implement: conditional Edit button

- **Type:** Implementation
- **Scope:** `src/lib/components/WorkDetailModal.svelte`
- **Satisfies:** Business rule (Edit button)
- **Status:** ✅ Completed
- **Done when:**
  - [x] Link to `/works/[id]/edit` visible only when `isOwner === true`
  - [x] Uses `resolve('/works/[id]/edit', { id: work.id })`
  - [x] Label with `translate('workDetail.edit')`

---

### T-006 · Implement: modal state and deep-link in `+page.svelte`

- **Type:** Implementation
- **Scope:** `src/routes/@[username]/+page.svelte`
- **Satisfies:** HU-02 (deep-link, back button)
- **Status:** ✅ Completed
- **Done when:**
  - [x] `activeWorkId` derived from `page.url.searchParams`
  - [x] `activeWork = works.find(...) ?? null`
  - [x] Renders `WorkDetailModal` only when `activeWork` exists
  - [x] `openModal(id)` with `goto(url with ?work=<id>, { keepFocus: true })`
  - [x] `closeModal()` with `goto(resolve(...), { replaceState: true })`
  - [x] Deep-link opens the modal automatically
  - [x] Back button closes without leaving the page
  - [x] Nonexistent ID does not render the modal

---

### T-007 · Implement: intercept click in WorkCard

- **Type:** Implementation
- **Scope:** `src/lib/components/WorkCard.svelte`
- **Satisfies:** HU-02
- **Status:** ✅ Completed
- **Done when:**
  - [x] Optional prop `onOpen?: (id: string) => void`
  - [x] `preventDefault()` only on unmodified left click
  - [x] The link keeps `href="/works/[id]"` for native navigation

---

### T-008 · Fix: hydration mismatch in WorkCard and AsciiPreview

- **Type:** Fix (post-implementation)
- **Scope:** `src/lib/components/WorkCard.svelte`, `src/lib/components/AsciiPreview.svelte`
- **Satisfies:** HU-01, HU-02 (ASCII was not rendering)
- **Status:** ✅ Completed
- **Done when:**
  - [x] `$state` + `$effect` replaces `$derived` for sanitizing HTML
  - [x] ASCII appears visible and centered on `/@username`
  - [x] `hydration_html_changed` no longer appears in the console
  - [x] `AsciiPreview` uses the same pattern for add/edit

---

### T-009 · Fix: `goto` lint with URL object

- **Type:** Fix (post-implementation)
- **Scope:** `src/routes/@[username]/+page.svelte`
- **Satisfies:** HU-02 (no functional changes)
- **Status:** ✅ Completed
- **Done when:**
  - [x] `openModal` uses `new URL(page.url)` + `searchParams.set('work', id)`
  - [x] `eslint-disable-next-line svelte/no-navigation-without-resolve` only on that line
  - [x] `pnpm lint` passes
