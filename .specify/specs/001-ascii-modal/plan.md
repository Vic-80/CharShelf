# Technical Plan: Centered ASCII cover + work details modal in /@username

## Technical Summary

Three interventions on the public library:

1. **ASCII centering**: `.card-cover` in `WorkCard.svelte` centers the art horizontally (`text-align: center` over `white-space: pre`).
2. **Details modal**: new `WorkDetailModal.svelte` component. The `/@username` URL manages state via `?work=<id>` with deep-link, back-button support, and basic accessibility. Data comes from the existing `load`; no extra fetch.
3. **SSR hydration fix**: `WorkCard.svelte` and `AsciiPreview.svelte` used `$derived` with `sanitizeAsciiHtml` (DOMParser). Because DOMParser does not exist on the server, the HTML rendered empty after hydration. Fixed with `$state` + `$effect`.

## Key Decisions

| Decision                                                       | Justification                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Modal data from the existing `+page.server.ts`**             | The load already fetches `*` from `works`; only `synopsis` and `notes` needed mapping. Re-querying on modal open would be an unnecessary request.                                                                                                             |
| **Modal state derived from the URL**                           | SvelteKit reacts to `page.url` changes. `?work=<id>` opens the modal automatically (deep-link) and the back button closes it without extra code.                                                                                                              |
| **Open with `goto` (push) / close with `goto` (replaceState)** | Opening adds history → back button closes the modal. Closing via X/Escape/outside click replaces the URL → does not pollute history.                                                                                                                          |
| **Keep `<a href="/works/[id]">` on the card**                  | Preserves SEO, middle-click/ctrl+click, and the direct page (HU-03). The modal opens only on unmodified left click.                                                                                                                                           |
| **Modal as a separate component**                              | Decouples presentation from state; easier to maintain.                                                                                                                                                                                                        |
| **Sanitization with `$state` + `$effect`, not `$derived`**     | `sanitizeAsciiHtml` uses `DOMParser`, which is unavailable in SSR. With `$derived`, the client value is computed before hydration and clashes with the server (`hydration_html_changed`). With `$effect`, the HTML is assigned after mount, without mismatch. |
| **`goto` with a `URL` object + targeted `eslint-disable`**     | `svelte/no-navigation-without-resolve` does not account for `goto(new URL(...))`. As a legitimate case, the rule is disabled only on that line.                                                                                                               |

## Architecture

```

/@username                +page.svelte
├── data.works[] ──────►  WorkCard.svelte (centered ASCII, hydration fix)
│                              │ unmodified left click
│                              ▼
│                         openModal(id) → goto(URL with ?work=<id>)
│
├── activeWorkId ───────►  (derived from page.url.searchParams)
│                              │ work found in data.works
│                              ▼
│                         WorkDetailModal.svelte
│                              ├── props: work, ownerUsername, isOwner
│                              ├── closeModal() → goto(resolve base route, replaceState)
│                              └── Edit button → /works/[id]/edit (when isOwner)
│
└── /works/[id]          (left untouched, HU-03)

```

## Data Model

No DB changes. Only the load's typed contract was extended.

**`WorkSummary`** (local interface):

```ts
interface WorkSummary {
	id: string;
	title: string;
	type: WorkType;
	year: number | null;
	created_at: string;
	updated_at: string;
	ascii_art?: string | null;
	synopsis?: string | null; // added
	notes?: string | null; // added
}
```

**`+page.server.ts`**: added to the `typedWorks` mapping:

```
synopsis: (w.synopsis as string | null) ?? null,
notes: (w.notes as string | null) ?? null,
```

## File Structure

```
src/
├── lib/components/
│   ├── WorkCard.svelte            [MOD] centered + open-modal callback + hydration fix
│   ├── WorkDetailModal.svelte     [NEW] details modal
│   └── AsciiPreview.svelte        [MOD] hydration fix (same $state + $effect pattern)
└── routes/@[username]/
    ├── +page.svelte               [MOD] modal state + deep-link + goto lint fix
    └── +page.server.ts            [MOD] map synopsis/notes
```

## Components / Modules

| Module ↕▾                 | Responsibility ↕▾                                                | Satisfies ↕▾            |
| ------------------------- | ---------------------------------------------------------------- | ----------------------- |
| −`WorkCard.svelte`        | Center `.card-cover`; intercept click; sanitize without mismatch | HU-01, HU-02            |
| −`WorkDetailModal.svelte` | Details, focus, Escape, outside click, Edit button, responsive   | HU-02, Edit button rule |
| −`+page.svelte`           | `activeWorkId` state from URL; `openModal()`/`closeModal()`      | HU-02                   |
| −`+page.server.ts`        | Provide `synopsis` and `notes`                                   | HU-02                   |
| −`AsciiPreview.svelte`    | Fix the same SSR sanitization bug (outside original scope)       | —                       |
| ⚙                         |

## Testing Strategy

Aligned with the current minimal constitution:

- **Required baseline**: `pnpm check` and `pnpm lint` pass without errors.
- **Manual verification** on `/@username`:

- ASCII visible and centered.
- Click opens the modal with `?work=<id>`.
- Close via X, Escape, outside click, and back button.
- Direct deep-link opens the modal.
- Edit button only for the owner.
- **No automated component or e2e tests** for this feature. Only the existing `sanitizeAscii.spec.ts` is kept for XSS safety.

## Risks and Mitigations

| Risk ↕▾                                                        | Mitigation ↕▾                                                                                                                                  |
| -------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| −`text-align: center` with `white-space: pre`                  | Resolved: centers visually; `overflow: hidden` and `max-height` prevent overflow. If very wide art appears, scroll stays inside the container. |
| −Hydration mismatch in sanitized `{@html}`                     | Resolved: `$state` + `$effect` in `WorkCard` and `AsciiPreview`.                                                                               |
| −Deep-link with a nonexistent ID (`?work=999`)                 | `activeWork = works.find(...) ?? null`; if not found, the modal is not rendered.                                                               |
| −Focus stolen when navigating with `goto`                      | `keepFocus: true` on open; the modal manages its own focus and returns it to the origin on close.                                              |
| −Full-screen modal on mobile                                   | `max-width: 640px` media query; container `position: fixed; inset: 0`.                                                                         |
| −Regression of `/works/[id]`                                   | The route was not touched; only card behavior was added.                                                                                       |
| −`svelte/no-navigation-without-resolve` lint with a URL object | Targeted `eslint-disable-next-line` in `openModal`.                                                                                            |
| ⚙                                                              |

## [NEEDS CLARIFICATION] Points

None.
