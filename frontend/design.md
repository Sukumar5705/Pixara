# Pixara Design System — Swiss Contact Sheet, Deep Petrol

Pixara is a studio tool: photographers upload, curate and publish client galleries. The interface behaves like a contact sheet — a ruled grid where the photographs are the only colour and the chrome stays quiet, exact and legible.

## Principles
1. Photographs are the content; chrome is neutral.
2. Structure is information: 1px rules, frame tags (`EVT_xxxx`, `FRM_xx`) and counts ("4 / 12 SELECTED") carry real data.
3. Sharp geometry, no gradients, no decorative shadows.
4. One accent (Deep Petrol) for actions and selection. Red is only for errors and destructive actions.
5. No invented data. Every figure comes from the API.

## Colour tokens (`src/index.css` `@theme`)
| Token | Value | Use |
|---|---|---|
| `primary` / `primary-hover` / `primary-soft` | #155E75 / #164E63 / #ECFEFF | Actions, links, selection |
| `canvas` | #FFFFFF | Page, panels |
| `surface` | #FAFAFA | Sidebar, panel headers |
| `gridcell` | #F4F4F5 | Image placeholders, filled cells |
| `ink` / `ink-secondary` / `ink-muted` | #09090B / #52525B / #71717A | Text |
| `line` | #E4E4E7 | All borders |
| `success`, `warning`, `danger` (+ `-soft`) | #16A34A, #CA8A04, #DC2626 | Status only |

## Typography
- Display: Instrument Sans Variable — headings, wordmark, metric numbers.
- Body: IBM Plex Sans Variable — UI text (14px base).
- Mono: IBM Plex Mono 400/500/600 — metadata, tags, counts, dates, filenames.
- Helpers: `.meta`, `.label`, `.section-title`, `.tnum`, `.font-display`.
- Uppercase mono is reserved for metadata and tags; sentence case elsewhere.

## Geometry
Borders 1px `line`. Radius 0–4px (`rounded-sm`). Shadows only on dropdowns and dialogs. Control height 40px (`md`) or 32px (`sm`). Motion is a short fade; reduced motion is respected.

## Layout
- Sidebar 224px (`w-56`, `bg-surface`, right border); active item near-black with white text. Mobile: drawer.
- Topbar 56px; page actions are portalled in via `TopbarActions`.
- Content padding 32 / 24 / 16px (desktop / tablet / mobile).

## Components
`Button` (primary, ink, quiet, danger; md, sm), `Input`, `SectionHeader`, `EventCard`, `EventStatusBadge` (LIVE / CURATE / DRAFT via `statusTag.ts`), `PhotoCard`, `PhotoWorkspace`, `GalleryWorkspace`, `PinGate`, `GalleryGrid`, `GalleryLightbox`, `Logo`.

## Screens
Login/register share `AuthShell` (form left, contact-sheet panel right). Dashboard: metric strip, recent-events contact sheet, published gallery index, drafts, team. Events, event detail, galleries (index table), team (table), settings, PIN gate and public gallery follow the same rules; the lightbox is dark.

## Fonts and dependencies
`@fontsource-variable/instrument-sans`, `@fontsource-variable/ibm-plex-sans`, `@fontsource/ibm-plex-mono`. No CDN, no second CSS framework.

## Motion
- Easing: `--ease-out` (entrances) and `--ease-spring`. Reduced-motion disables all animation.
- One orchestrated moment per page: `.reveal` staggers blocks in (`--i` index × 60ms). Route changes use `.route-in`.
- Responds to action: `.lift` (card rises with petrol-tinted shadow), `.zoom` (image scales), `.crop` (viewfinder corner marks close in), button press scale, modal `.animate-modal` / drawer `.animate-drawer`, lightbox fade.
- Data: metric numbers count up once (`CountUp`); loading uses `.skeleton` shimmer.
- Atmosphere: `.wash` + `.grid-bg` on the auth panel only.

## Homepage workflow section
Public landing at `/` (signed-out only). `WorkflowSection` shows six steps. At `lg` (1024px) and up: a tablist with a sticky preview, scroll-linked through an IntersectionObserver with a 700ms lock after clicks or keys. Below `lg`: stacked steps with inline previews. Previews are presentation-only, use `FrameScene` imagery and contain no real credentials or unverified backend claims.
