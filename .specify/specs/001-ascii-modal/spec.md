# Spec: Centered ASCII cover + work details modal in /@username

## Summary

Two UI improvements on the public user page (`/@username`):

1. Center the ASCII art block horizontally when present.
2. Show a work's details in a modal on click, with a deep-link URL, instead of navigating to a separate page.

## Motivation

The left-aligned ASCII cover looks unbalanced. The modal keeps visitors inside the library, avoiding loss of navigation context when jumping to `/works/[id]`.

## Users and Scenarios

**Users:** Anonymous visitor (signed out) and signed-in owner viewing their own library.

**Scenarios:**

1. The visitor opens `/@username` and sees centered ASCII covers.
2. The visitor clicks a work: a modal opens with its details and the URL changes to `/@username?work=<id>`.
3. The visitor closes the modal (X, Escape, or outside click): the URL returns to `/@username` and the page keeps its state.
4. The owner opens the modal in their own library and sees the Edit button.

## Functional Requirements

### HU-01: Center the ASCII cover on the card

**As a** visitor
**I want** the ASCII cover to be horizontally centered on the work card
**so that** the library looks symmetrical and tidy

**Acceptance criteria:**

- [ ] In `/@username`, the ASCII art block (when present) appears horizontally centered.
- [ ] The title, type, and the rest of the card keep their current alignment.
- [ ] When there is no ASCII cover, the layout does not break.
- [ ] Centering does not overflow on mobile viewports.

### HU-02: Open details in a modal with deep-link

**As a** visitor
**I want** to click a work and see its details in a modal with its own URL
**so that** I keep context and can share a direct link to the details

**Acceptance criteria:**

- [ ] Clicking a work in `/@username` opens a modal with the same information that `/works/[id]` shows today.
- [ ] The URL updates to `/@username?work=<id>` when the modal opens.
- [ ] The browser back button closes the modal and returns to `/@username` without leaving the page.
- [ ] The modal closes with the X button, the `Escape` key, and an outside click.
- [ ] On close, the page returns to its previous state without reloading.
- [ ] Focus moves to the modal on open and returns to the originating element on close.
- [ ] Modal strings use the existing i18n dictionaries (ES/EN).

**Modal content** (inherited from `/works/[id]`):

- Type label (`workType.X`)
- Title
- Year (when present) and `@owner`
- Synopsis (when present)
- Personal notes (when present, with diary styling)
- Footer with "Added on" and "Updated on" (when the date differs)
- ✎ Edit button (only when `isOwner === true`) linking to `/works/[id]/edit`

### HU-03: Keep the direct /works/[id] page

**As a** visitor
**I want** to access `/works/[id]` directly via a link
**so that** I don't hit errors or unexpected redirects

**Acceptance criteria:**

- [ ] `/works/[id]` keeps working exactly as before.
- [ ] The modal is an additional UX layer; it does not replace the direct page.

## Mobile behavior

- [ ] On small screens, the modal fills the viewport with its own internal scroll.
- [ ] On desktop, the modal is centered with margin and a max width.

## Business Rules

- The modal is read-only for anonymous visitors.
- The signed-in owner sees the Edit button inside the modal.
- RLS still applies: public read, owner-only write.

## Edge Cases

- Work without an ASCII cover → the click still opens the modal.
- Work without synopsis or notes → the modal shows only header and footer.
- Opening the modal via a shared URL `/@username?work=<id>` → it must open automatically.
- Rapid double-click on the same card → no duplicate modals.
- ASCII cover with wide characters (fullwidth, emojis) → centering respects visual width.
- Navigating back after opening the modal → closes the modal, does not leave the library.

## Out of Scope

- Changes to work editing.
- Full redesign of the work card.
- Additional search/filter features.

## Open Questions

- (None — resolved during the Clarify phase.)
