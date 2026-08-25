---
version: 0.2.0
name: PaperShelf Design System
status: active
source_of_truth: src/app.css
sync_rule: 'If you change a token in app.css, update this file in the same commit. If this document and app.css diverge, mark status: outdated.'
description: >-
  Bidirectional design contract for PaperShelf, a minimalist personal library
  for movies, series, anime, games, and books. This document describes visual
  intent, token roles, and component states. Exact color values live in
  src/app.css under :root and [data-theme='dark'] and are mirrored here as
  semantic references only.

# Token role index (values live in app.css — do not duplicate here)
color_tokens:
  [
    bg,
    surface,
    input-bg,
    cover-bg,
    text,
    text-muted,
    text-faint,
    border,
    border-soft,
    accent,
    accent-hover,
    accent-text,
    brand,
    brand-hover,
    brand-soft,
    success-text,
    success-bg,
    success-border,
    error,
    error-text,
    error-bg,
    error-border,
    dot-ok,
    dot-warn,
    focus-ring,
    shadow,
    shadow-hover
  ]
typography_tokens:
  [font-serif, font-mono, text-xs, text-sm, text-base, text-lg, text-xl, text-2xl, text-3xl]
radius_tokens: [radius-sm, radius-md, radius-lg, radius-full]
spacing_tokens: [space-1, space-2, space-3, space-4, space-6, space-8]
component_surfaces:
  [
    nav-bar,
    nav-link,
    button-primary,
    button-secondary,
    button-submit,
    button-icon,
    text-input,
    form-label,
    field-hint,
    alert-success,
    alert-error,
    work-card,
    work-detail-modal,
    ascii-editor,
    ascii-preview,
    image-uploader,
    type-filter,
    status-dot,
    empty-state,
    footer
  ]
---

# PaperShelf — Design System Contract

> **Role:** bidirectional mirror. This document and `src/app.css` move
> together. If they diverge, the document is marked `status: outdated` and
> must be reconciled before new UI work starts.
>
> **Reading order for agents:** read this file first to understand intent,
> then open `src/app.css` to see exact values, then `src/lib/components/*`
> for concrete implementations.

---

## 1. Visual Metaphor

PaperShelf is a **quiet personal library**, not a showcase. Every surface
should feel like a well-kept reading room:

- **Paper first.** Light theme uses a warm off-white canvas with a barely
  visible grain texture. Dark theme is a near-black stack that reads like
  reading by lamplight.
- **Editorial voice.** Headings and body use Newsreader serif — calm,
  literary, unhurried. Metadata, labels, buttons, and the ASCII engine use
  JetBrains Mono — precise, technical, like library catalog cards.
- **One chromatic accent.** Vermilion `--brand` is the "library stamp."
  Reserve it for stamps, primary CTAs, active states, and ownership markers.
  Never introduce a second chromatic accent.
- **Surfaces over shadows.** Elevation comes from surface contrast
  (`--surface` vs `--bg`) and hairline borders (`--border`), not heavy drop
  shadows. Shadows appear only on hover and modals, and stay soft.

---

## 2. Color System

### Role reference (values live in `src/app.css`)

| Token                         | Role                          | Light theme intent                | Dark theme intent              |
| ----------------------------- | ----------------------------- | --------------------------------- | ------------------------------ |
| `--bg`                        | Page canvas                   | Warm paper (`#faf9f7`) with grain | Near-black stack (`#121212`)   |
| `--surface`                   | Cards, modals, dialogs        | Pure white                        | Elevated dark (`#1e1e1e`)      |
| `--input-bg`                  | Fields, dropzones             | Off-white                         | Dark input (`#1a1a1a`)         |
| `--cover-bg`                  | ASCII cover backdrop          | Warm paper tint                   | Near-black (`#0c0c0c`)         |
| `--text`                      | Primary ink                   | Near-black                        | Off-white                      |
| `--text-muted`                | Secondary, metadata           | Mid gray                          | Mid-light gray                 |
| `--text-faint`                | Captions, hints, placeholders | Light gray                        | Dim gray                       |
| `--border`                    | Hairline separators           | Warm light gray                   | Dark gray (`#333`)             |
| `--border-soft`               | Softer separators             | Very light                        | Very dark                      |
| `--accent`                    | Primary button fill           | Near-black                        | Off-white (inverted)           |
| `--accent-text`               | Text on accent                | White                             | Near-black                     |
| `--brand`                     | Library stamp, active states  | Vermilion (`#b33a1f`)             | Softened vermilion (`#e07856`) |
| `--brand-soft`                | Brand tint backgrounds        | 8% vermilion                      | 14% vermilion                  |
| `--success-*`                 | Positive feedback             | Green trio                        | Green translucent trio         |
| `--error-*`                   | Destructive / validation      | Red trio                          | Soft red translucent trio      |
| `--dot-ok` / `--dot-warn`     | Status indicators             | Green / amber                     | Green / amber (adjusted)       |
| `--focus-ring`                | Focus halo                    | Subtle black alpha                | Subtle                         |
| `--shadow` / `--shadow-hover` | Elevation                     | Soft gray                         | Dark / soft white              |

### Rules

- **Always reference `var(--token)` in component styles.** Never hardcode
  raw hex values outside `src/app.css`.
- **Do not introduce new color tokens** without updating both this table
  and the CSS variable definitions in the same commit.
- **Never hardcode light or dark values** in a component. Use the
  `data-theme` attribute tokens.
- **Theme switching:** `data-theme="light" | "dark"` on `<html>` controls
  which block applies. The initial value is resolved in `src/app.html`
  before paint to avoid flash.

---

## 3. Typography

### Typefaces

- **Serif — `Newsreader Variable`**: headings, body copy, editorial moments.
  Fallback: Georgia, Times New Roman, serif.
- **Mono — `JetBrains Mono Variable`**: metadata, labels, buttons, form
  controls, status text, ASCII covers. Fallback: Courier New, monospace.

### Scale (roles; exact rem values live in `app.css`)

| Token              | Role               | Weight                     | Use                                 |
| ------------------ | ------------------ | -------------------------- | ----------------------------------- |
| `--text-3xl`       | Display hero       | 400 serif                  | Landing hero, public library header |
| `--text-2xl`       | Display title      | 400 serif                  | Page titles                         |
| `--text-xl`        | Display work title | 400 serif                  | Work titles in detail view          |
| `--text-lg`        | Body large         | 400 serif                  | Card titles, emphasized body        |
| `--text-base`      | Body               | 400 serif                  | Default body                        |
| `--text-sm`        | Body small         | 400 serif                  | Secondary body                      |
| `--text-xs`        | Caption            | 400 serif italic           | Hints, captions                     |
| mono `--text-base` | Code               | 400 mono                   | ASCII preview, code                 |
| mono `--text-sm`   | Code small         | 400 mono                   | Buttons, inputs, metadata           |
| mono `--text-xs`   | Code tiny          | 400 mono                   | Card metadata, footer, badges       |
| mono label         | Label              | 600 mono uppercase +0.05em | Form labels                         |

### Rules

- Headings and body are sentence-case serif. Never uppercase body copy.
- Metadata (year, type, runtime, status) is always mono, never serif.
- The brand name may be set in serif with the vermilion stamp. Do not add
  decorative typefaces.
- Mono text in ASCII covers must use a consistent line-height equal to its
  character cell to preserve the artwork grid.

---

## 4. Radius & Shapes

| Token           | Value | Use                                           |
| --------------- | ----- | --------------------------------------------- |
| `--radius-sm`   | 4px   | Focus rings, tight chips                      |
| `--radius-md`   | 8px   | Buttons, inputs, alerts, ASCII preview frames |
| `--radius-lg`   | 12px  | Cards, modals, editor surfaces                |
| `--radius-full` | 999px | Pills, status dots, circular icon buttons     |

- Do not invent radii outside this scale.
- Cards use `lg`; buttons and inputs use `md`; filter pills and status dots
  use `full`.
- No pill radius (≥16px) for primary CTAs. Pills are for filters and status
  dots only.

---

## 5. Spacing

| Token       | Value   |
| ----------- | ------- |
| `--space-1` | 0.25rem |
| `--space-2` | 0.5rem  |
| `--space-3` | 0.75rem |
| `--space-4` | 1rem    |
| `--space-6` | 1.5rem  |
| `--space-8` | 2rem    |

Use the 4px base grid. Never use arbitrary pixel values for layout gaps.

### Grid & Density

- **Mobile (< 640px):** 1–2 columns of work cards.
- **Tablet (640–1024px):** 3 columns.
- **Desktop (> 1024px):** 4–5 columns.
- **Gutter:** `--space-4` between cards; `--space-6` between sections.
- **Card aspect ratio cell:** fix the cover cell to a 2:3 poster ratio.
  The ASCII content scales inside the cell without recropping the source
  image. The cell height is the constraint; the art adapts within it.

---

## 6. Elevation & Depth

| Level              | Treatment                                  | Use                            |
| ------------------ | ------------------------------------------ | ------------------------------ |
| Level 0 — Flat     | No shadow, no border                       | Page background                |
| Level 1 — Hairline | 1px `--border` on `--surface`              | Cards, inputs, alerts          |
| Level 2 — Inset    | `--surface` fill against `--bg` + hairline | Modals, detail cards           |
| Level 3 — Hover    | `--shadow-hover`                           | Hovering cards, opening modals |

Hairline-first. Shadows reserved for hover and modal elevation only.
Never add heavy drop shadows to resting cards.

---

## 7. Component Surfaces

Each component entry documents visual treatment + states. Exact values are
in `src/app.css`; states are defined here.

### Navigation

**`nav-bar`** — sticky top bar, hidden on `/` and `/auth/*`.

- Background `color-mix(in srgb, var(--bg) 86%, transparent)`,
  `backdrop-filter: blur(12px)`, bottom hairline `--border`.
- Left: serif wordmark (`▤ PaperShelf`).
- Right (authenticated): search icon `⌕`, `+ Agregar` primary button, and a
  circular profile avatar (initial of username). No visible username text.
- Right (guest): `LanguageToggle`, `ThemeToggle`, login, signup.
- **States:** default, scrolled, authenticated vs guest, mobile menu open.

**`profile-menu`** — dropdown opened from the avatar.

- `--surface`, radius `lg`, hairline border, shadow `--shadow-hover`.
- Items: user library link (`@username` or "Set username"), settings,
  language toggle, theme toggle, sign out.
- Closes on click outside and on any item activation.
- **States:** closed, open, signing out (disabled button).

**`masthead-icon`** — circular/rounded icon button for search and toggles.

- Transparent background, `--text-muted`, hairline border, radius `md`.
- **States:** default, hover (brand border/text), focus-visible, active.

### Buttons

**`button-primary`** — near-black (light) / off-white (dark) fill.

- Background `--accent`, text `--accent-text`, mono `--text-sm`, radius `md`.
- **States:** default, hover (`--accent-hover`), focus-visible, disabled
  (70% opacity), loading (spinner, no label change).

**`button-secondary`** — ghost with hairline.

- Transparent, text `--text`, border `1px solid --border`, radius `md`.
- **States:** default, hover (border `--text-faint`), focus-visible, disabled.

**`button-submit`** — full-width form CTA.

- Background `--accent`, mono `--text-sm`, radius `md`, padding `0.8rem`.
- **States:** default, hover (`--accent-hover` + 1px lift), focus-visible,
  disabled (70% opacity), loading (spinner).

**`button-icon`** — circular icon control (theme/language toggles).

- Transparent, text `--text`, radius `full`, padding `space-2`.
- **States:** default, hover (surface tint), focus-visible, active (brand
  indicator optional).

### Forms & Inputs

**`form-label`** — uppercase mono label, muted.

**`text-input`** — `--input-bg`, `1px solid --border`, mono `--text-base`,
radius `md`, padding `0.7rem 0.9rem`.

- **States:** default, focus (border `--text-faint` + `0 0 0 3px
--focus-ring`, background `--surface`), disabled (60% opacity), error
  (border `--error`).

**`field-hint`** — italic serif caption, faint.

**`field-error`** — mono, `--error` color.

### Alerts

**`alert-success` / `alert-error`** — inline feedback bars.

- Flex row with bold icon, mono `--text-sm`, radius `md`, padding
  `0.75rem 1rem`, theme-specific bg/border/text.
- **States:** default, dismissed (removed from DOM), icon-only (compact).

### Work Card

**`work-card`** — the core surface.

- Background `--surface`, `1px solid --border`, radius `lg`, padding `space-4`.
- Cover cell: `--cover-bg`, radius `md`, fixed 2:3 aspect ratio, hosts the
  full-color ASCII art.
- Title: serif `--text-lg`. Metadata row: mono `--text-xs` (type, year,
  runtime/pages, status).
- **States:** default, hover (`--shadow-hover` + slight lift), focus-visible,
  empty cover (placeholder glyph), loading (skeleton shimmer), owned (brand
  stamp in corner).

### Work Detail Modal

**`work-detail-modal`** — full work view.

- `--surface`, radius `lg`, padding `space-6`, shadow `--shadow-hover`.
- Layout: ASCII cover, serif title, mono metadata, serif `--text-base`
  description, actions in `button-primary` / `button-secondary`.
- **States:** closed, open (focus-trapped), loading (fetching work data),
  error (fetch failure with retry), empty description (hide section).

### ASCII Engine Surfaces

**`ascii-editor`** — image → ASCII conversion workspace.

- `--surface`, radius `lg`, padding `space-4`. Contains `image-uploader`,
  `ascii-preview`, and save/regenerate controls.
- **States:** idle, image-loaded, processing (spinner overlay), error
  (decode/conversion failure), ready (save enabled).

**`ascii-preview`** — render-only view.

- `--cover-bg`, mono, radius `md`, padding `space-3`.
- **States:** empty (placeholder message), rendering, rendered, too-large
  (clipped with warning).

**`image-uploader`** — dropzone / file input.

- `--input-bg`, dashed `--border`, mono `--text-sm`, radius `md`, padding
  `space-4`.
- **States:** empty, drag-over (accent border), loading (file decode),
  error (unsupported type / too large), loaded (thumbnail + filename).

### Type Filter

**`type-filter`** — pill row for movies / series / anime / games / books.

- Pills: transparent, `--text-muted`, mono `--text-xs`, radius `full`,
  padding `0.35rem 1rem`.
- **States:** default, hover (text brightens), active (`--text` text +
  surface fill + brand indicator), focus-visible, disabled (no results
  category).

### Status Dots

**`status-dot`** — 10px circle, radius `full`.

- OK: `--dot-ok` green. Warning: `--dot-warn` amber. Error: `--error` red.
- **States:** static, pulse (transient).

### Empty State

**`empty-state`** — quiet placeholder.

- `--surface`, muted mono `--text-sm`, radius `lg`, padding `space-8`.
- Copy is mono; icon or ASCII glyph optional. Never loud or colorful.
- **States:** default (no data), filtered (no results for filter).

### Footer

**`footer`** — shared across landing and public library (`/@username`).

- `--surface` background with top hairline `--border`.
- Grid: `2fr 1fr 1fr` on desktop, single column below 720px.
- Logo: serif `--text-lg` weight 700. Tagline: serif `--text-sm`,
  `--text-muted`.
- Column headings: mono `--text-xs`, uppercase, `--text-faint`.
- Links: mono `--text-sm`, `--text-muted`; hover `--text`.
- Bottom bar: mono `--text-xs`, `--text-faint`, centered, top hairline
  `--border-soft`.
- **States:** owner vs visitor links (Add/Settings vs Signup/Login).

---

## 8. Cross-Cutting System States

These apply everywhere unless a component entry overrides them explicitly.

| State        | Visual treatment                                               | Notes                                                      |
| ------------ | -------------------------------------------------------------- | ---------------------------------------------------------- |
| **Loading**  | Skeleton shimmer or spinner, `--surface` background            | Never block the whole page; localize to the region loading |
| **Empty**    | `empty-state` component, muted mono, `space-8` padding         | Quiet, no loud color, no animated illustration             |
| **Error**    | `alert-error` or inline `field-error`, mono, `--error` color   | Always offer retry when the error is recoverable           |
| **Disabled** | 60–70% opacity, no interaction                                 | Keep label legible; don't gray out to invisibility         |
| **Focus**    | `:focus-visible` 2px `--text-faint` outline, offset 2px        | Applies to all interactive elements                        |
| **Hover**    | `--shadow-hover` on cards, `--accent-hover` on primary buttons | No hover-only state may be the only affordance             |

---

## 9. Accessibility

- **Contrast:** body text on `--bg` and `--surface` must meet WCAG AA in
  both themes. Muted/faint colors for metadata and captions only.
- **Focus:** all interactive elements show visible `:focus-visible` —
  `2px solid --text-faint`, offset 2px, radius `sm`.
- **Touch targets:** minimum 44 × 44 px effective area; add padding on
  icon controls and pills.
- **Reduced motion:** respect `prefers-reduced-motion`. Keep transitions
  0.1–0.2s. Status pulse is the only continuous animation.
- **Semantics:** use real `<button>`, `<label>`, `<input>` elements. Alerts
  must have `role="alert"` or `role="status"`.

---

## 10. Internationalization

PaperShelf is bilingual (English and Spanish).

- **No user-facing string may be hardcoded** in components. All copy flows
  through `src/lib/i18n`.
- **EN and ES share the same design tokens.** Do not adjust typography or
  spacing per locale.
- **Text expansion:** Spanish copy is often 15–30% longer than English.
  Components must tolerate text expansion without breaking layout.
  Avoid fixed-width labels; prefer fluid containers.
- Do not embed locale logic in CSS or this document.

---

## 11. ASCII Engine Contract

The ASCII cover engine is PaperShelf's differentiator. Agents touching
`asciiMapper.ts`, `asciiCanvas.ts`, `AsciiEditor.svelte`, or
`AsciiPreview.svelte` must respect this pipeline.

### Pipeline

1. **Offscreen canvas:** image loaded from DataURL, drawn to an in-memory
   canvas; never added to DOM.
2. **Grid scaling:** `columns` (configurable, default ~80) determines ASCII
   width; `rows = columns × aspect × charAspect` where `charAspect = 0.5`
   (mono chars are ~2× taller than wide).
3. **Pixel read:** `getImageData` returns one pixel per ASCII cell.
4. **Luminance mapping:** `computeBrightness` uses ITU-R BT.601
   (`0.299r + 0.587g + 0.114b`). Contrast applied around mid-point 128.
5. **Character selection:** brightness `[0,255]` → index into charset ramp
   (darkest/dense → lightest/sparse).
6. **Color quantization:** each RGB channel quantized to `colorLevels = 16`
   levels (4 bits/channel, 4096 colors). Character shape uses original
   luminance; color uses quantized values.
7. **Run-length compression:** consecutive same-color chars merge into a
   single `<span style="color:rgb(...)">` (reduces ~2800 spans to ~500–800).
8. **HTML output:** each row is an HTML string; transparent pixels become
   `&nbsp;` to survive DOMParser round-trip. Stored in `works.ascii_art`.
9. **Inversion:** optional `inverted` flag flips each channel (`255 - value`)
   before quantization; character shape uses original luminance.

### Parameters & Defaults

| Parameter     | Default   | Range     | Notes                                               |
| ------------- | --------- | --------- | --------------------------------------------------- |
| `columns`     | ~80       | 40–120    | ASCII grid width; higher = more detail, more HTML   |
| `charset`     | `default` | 6 presets | See charsets table below                            |
| `contrast`    | 1         | 0.5–2.0   | <1 flatter, >1 more separation                      |
| `inverted`    | false     | bool      | Flips color channels, not luminance                 |
| `colorLevels` | 16        | 2–256     | 16 = 4096 colors, good fidelity/compression balance |
| `charAspect`  | 0.5       | 0.45–0.55 | Compensates mono char height                        |

### Charsets

| Name       | Ramp (dark → light) | Visual character        | Recommended use                 |
| ---------- | ------------------- | ----------------------- | ------------------------------- |
| `default`  | `@%#*+=-:·`         | Balanced, classic ASCII | **Default for all covers**      |
| `detailed` | `@%B#M*+=;:·`       | High-fidelity, dense    | Large detail views, hero covers |
| `blocks`   | `█▓▒░`              | Terminal-crude, chunky  | Retro or technical aesthetic    |
| `binary`   | `10`                | Binary code             | Easter eggs, special works      |
| `minimal`  | `@·`                | Ultra-clean, low detail | Minimalist covers, small cards  |
| `solid`    | `█`                 | Single block            | Silhouettes, abstract covers    |

**Rule:** use `default` unless the work's content explicitly calls for
another aesthetic. Never mix charsets within a single cover.

### Rules

- **Always render ASCII covers in mono.** Never use a proportional font.
- **Preserve RGB color.** Never flatten colored spans to grayscale.
- **Do not bypass quantization** — it is essential for HTML size.
- **Do not remove RLE compression** without profiling; it keeps stored
  `works.ascii_art` manageable.
- **Transparent pixels** must remain `&nbsp;`, not collapse to spaces.
- **All processing is client-side.** Never upload source images; only the
  generated ASCII HTML is stored.

---

## 12. Versioning & Updates

- **Version** in frontmatter follows SemVer-ish (`major.minor.patch`):
  - **major** — visual identity change (palette, typography, grid).
  - **minor** — component additions/removals, new states, ASCII pipeline
    changes.
  - **patch** — wording, clarifications, no visual impact.
- **Sync rule:** if you change a token in `src/app.css`, update this
  document in the same commit. If they diverge, set `status: outdated` until
  reconciled.
- **Before new UI work**, check `status`. If `outdated`, reconcile first.

---

## 13. Do's and Don'ts

### Do

- Reserve vermilion `--brand` for the library stamp, primary CTAs, active
  states, and ownership markers. It is the only chromatic accent.
- Use serif for headings and body; mono for metadata, labels, inputs, and
  ASCII covers.
- Use radius `md` as default interactive radius; `lg` for cards.
- Keep elevation hairline-first; shadows only on hover and modals.
- Preserve RGB color and RLE compression in ASCII covers.
- Reference `var(--token)` instead of raw hex in component styles.
- Respect the ASCII engine pipeline and defaults when touching cover
  generation.

### Don't

- Do not introduce a second chromatic accent or gradient-heavy surfaces.
- Do not use uppercase for body copy or headings.
- Do not use large pill radii (≥16px) for primary CTAs.
- Do not hardcode light/dark colors; use `data-theme` tokens.
- Do not render ASCII covers in a proportional font — always mono.
- Do not add heavy drop shadows to resting cards.
- Do not bypass color quantization or RLE compression in the ASCII engine.
- Do not hardcode user-facing strings; use `src/lib/i18n`.
