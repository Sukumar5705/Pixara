# Pixara — Workflow Section Integration Plan

Status: analysis only. No source file was changed to produce this document.
Basis: the project at `proj/` (Swiss Contact Sheet / Deep Petrol build, `package.json` name `frontend`) and the two supplied references (`9e7fc87e` desktop, `9866b5c6` mobile).

---

## 0. Read this first: the premise has one gap

**There is no public homepage in this project.** Verified in `src/App.tsx`:

```tsx
<Route path="/" element={<Navigate to={isAuthenticated ? "/app/dashboard" : "/login"} replace />} />
```

`/` is only a redirect. The only public routes are `/login`, `/register` and `/gallery/:slug`. There is no landing component, no public nav and no marketing sections to "integrate without disturbing".

The reference eyebrow reads "03 / HOW PIXARA WORKS", which implies sections 01 and 02 exist somewhere. They do not exist in this repo.

**Decision taken in this plan (flagged, easy to reverse):** create a new, minimal public landing page at `/` for signed-out visitors. It holds a header, the workflow section and a footer call to action. Signed-in users keep the existing redirect to `/app/dashboard`, so nothing changes for them.

If a hero or sections 01 and 02 are supplied later, they slot into `HomePage.tsx` above `WorkflowSection` with no change to the workflow files. The eyebrow number is a prop (`eyebrow`) for that reason.

---

## 1. Project Analysis Summary

| Area | Finding (verified) |
|---|---|
| Stack | React 19 + TypeScript, Vite 7, Tailwind CSS v4 (`@tailwindcss/vite`, tokens in `@theme`), React Router, TanStack Query, Zustand (`photo-share-auth`), React Hook Form + Zod, lucide-react, Vitest + Testing Library (jsdom). |
| Entry | `src/main.tsx` renders `<App/>` inside `QueryClientProvider` (retry 1, staleTime 30s). `src/App.tsx` owns `BrowserRouter` and all routes. |
| Hosting | `vercel.json` rewrites every path to `/index.html`. A new `/` route needs no host change. |
| Scripts in `package.json` | `dev`, `build` (`tsc -b && vite build`), `lint` (`eslint .`), `preview`, `test` (vitest), `test:run` (`vitest run`), `test:ui`. **All three requested scripts exist.** `test:ui` needs `@vitest/ui`, which is not verified as installed, so do not rely on it. |
| Tests | `vitest.config.ts` includes only `src/tests/**/*.test.{ts,tsx}`: `auth.test.tsx`, `gallery.test.tsx`, `setup.ts`. 15 tests pass today. |
| Lint baseline | `npm run lint` already reports 4 problems in files the workflow does not touch (3 `set-state-in-effect` in `CreateEventModal`, `TeamAssignmentModal`, `PinGate`; 1 unused directive in `PhotoWorkspace`), plus about 14 `no-explicit-any` in `gallery.test.tsx`. New code must add **zero**. Active rules: `react-hooks` flat recommended (including `set-state-in-effect`) and `react-refresh/only-export-components`. |
| Theme | One `@theme` block in `src/index.css`. Fonts load from local Fontsource packages (Instrument Sans Variable, IBM Plex Sans Variable, IBM Plex Mono 400/500/600). **No new font package and no new theme declarations are needed.** |
| Existing motion helpers | `.reveal` (stagger via `--i`), `.route-in`, `.lift`, `.zoom`, `.crop`, `.skeleton`, `.animate-modal`, `.pulse-once`. Reduced motion is already handled globally by one `@media (prefers-reduced-motion: reduce)` rule that disables all animation and transitions. |
| Imagery available | `public/image.png` (805×663, unreferenced), `src/assets/hero.png` (343×361, unreferenced), and six SVG "frames" inside `src/pages/auth/ContactSheet.tsx` (`scenes`, lines 34–113). The remaining `public/` files are `favicon.svg` and `icons.svg`. |
| Page shell | `html, body { height: 100% }`, `body { min-width: 320px }`. The app shell (`AppLayout`) uses `h-screen overflow-hidden`, but that applies only under `/app/*`. A public page scrolls on the window, so `position: sticky` works as long as no ancestor sets `overflow`. |

---

## 2. Existing Homepage Architecture

None exists (section 0). What exists around it:

- Route table: `src/App.tsx`. Public routes sit above the `ProtectedRoute` group.
- Public page pattern to copy: `src/pages/public/PublicGalleryPage.tsx`. It has its own white sticky header with `Logo`, a `<main>`, and a mono footer, with no `AppLayout`.
- Brand: `src/components/brand/Logo.tsx` (`Logo`, `LogoMark`; props `tone`, `size`).
- UI primitives: `src/components/ui/Button.tsx` (variants `primary | ink | quiet | danger`, sizes `md | sm`, `fullWidth` defaults **true**, so pass `fullWidth={false}` inline), `Input.tsx`, `SectionHeader.tsx`, `CountUp.tsx`.
- Class helper: `src/utils/cn.ts`.
- Shared tags: `src/components/events/statusTag.ts` (`STATUS_TAG`: published → LIVE, active → CURATE, draft → DRAFT) and `EventStatusBadge.tsx`.
- Auth redirect behaviour for `/login` and `/register` (redirect when authenticated) must be mirrored for `/`.

---

## 3. Desktop HTML Reference Analysis (`9e7fc87e`)

Desktop-only requirements (≥ `lg`, 1024px):

1. Outer frame: `max-w-[1220px] mx-auto px-8 py-16`, section bordered top and bottom.
2. Intro header: `grid grid-cols-12 gap-8 items-end`, bottom rule. Left `col-span-7` holds the eyebrow (8px petrol square plus mono label) and a 38px display H1. Right `col-span-5` holds a 15px paragraph.
3. Body: `grid grid-cols-12 gap-10 items-start`.
   - Left, `col-span-5`: `role="tablist"`, six `<button role="tab">` cards, `space-y-3`, an absolutely positioned 1px vertical rule at `left-[15px] top-6 bottom-6`.
   - Right, `col-span-7`: `sticky top-8` preview.
4. Step card: `pl-11 pr-5 py-4`, `border` + `rounded-sm`. Active: `border-petrol bg-petrol-soft/50`, filled 15px dot with a white inner dot, petrol label. Inactive: transparent border, hollow 13px dot, muted label, hover border and surface.
5. Preview chrome (44px): stage tag "STAGE 0n / 06", mono route tag, six 20×4px progress segments (filled up to the active index).
6. Viewport: `p-6 min-h-[540px] bg-surface`. Six stacked absolute panels crossfade (opacity plus 6px translate, 220ms, `cubic-bezier(.16,1,.3,1)`). The inactive panel is `pointer-events:none; position:absolute`.
7. Behaviour in the script: click selects; ArrowUp/ArrowDown wrap and move focus; an `IntersectionObserver` (threshold 0.75, rootMargin `-15% 0 -35% 0`) activates a step when it is ≥75% visible and differs from the current one.

**Defects in the reference that the implementation must fix, not copy:**

- No roving `tabindex`, no `aria-controls`, no `role="tabpanel"`, no Home/End keys. Hidden panels remain in the accessibility tree and tab order.
- The observer and click handlers can fight. A click scrolls nothing, but a later scroll tick can immediately override the clicked step.
- Threshold 0.75 combined with a short step column rarely fires (see risk R4).
- It uses the Tailwind CDN, Google Fonts, Material Symbols, and a `bg-gradient-to-t` overlay. All are disallowed here.
- It hotlinks `lh3.googleusercontent.com` images. These must not ship (section 8).
- `dot.className = …` and `innerHTML` rewrites become plain conditional JSX.

---

## 4. Mobile HTML Reference Analysis (`9866b5c6`)

Mobile-only requirements (< `lg`):

- `px-4 py-10`, `overflow-x-hidden` on the body, single column, `space-y-8`.
- Intro: eyebrow 10px, H1 26px, 14px lead, bottom rule.
- Each step is an `<article>`: mono row ("STEP 0n — …" left, "0n / 06" right), 18px display title, 13px body, then the **inline** preview. Steps 2–6 start with `pt-6 border-t border-line`.
- Previews are reduced versions: 16:9 cover (step 1), 3-up thumbs (step 2), 2-up selected/unselected (step 3), two list rows (step 4), 112px cover with an overlay (step 5), two member rows (step 6).
- No sticky element, no tablist, no progress bar, no route tag.
- No horizontal overflow at 320px: every text node needs `truncate` or `min-w-0`, and grids must be `grid-cols-2` or `grid-cols-3` with `gap-2`.

Tablet (768–1023px) is not specified by either reference. Plan: use the mobile stacked pattern up to `lg`, constrained to `max-w-[720px] mx-auto`, with previews in a two-column "step text | preview" row at `md` (see section 10).

---

## 5. New Files to Create

All paths follow the existing structure (`components/<domain>/`, `pages/public/`, `hooks/`, `tests/`).

### 5.1 `src/pages/public/HomePage.tsx` (TSX, page)
- Purpose: the public landing route at `/`.
- Contents: `<PublicHeader/>`, `<main>` containing `<WorkflowSection id="workflow" eyebrow="03 / How Pixara works" />`, a closing call-to-action band (`Link` to `/register`, secondary `Link` to `/login`), and a mono footer matching `PublicGalleryPage`.
- Props: none. State: none.
- Depends on: `PublicHeader`, `WorkflowSection`, `Button`, `Logo`.
- Imported by: `src/App.tsx` only.

### 5.2 `src/components/home/PublicHeader.tsx` (TSX)
- Purpose: sticky 56px white header for signed-out pages: `Logo`, anchor link `#workflow` ("How it works"), "Sign in" (`/login`), "Create account" (`/register`).
- Props: none. State: none (anchor links only; `scroll-behavior: smooth` already exists in `index.css`).
- Depends on: `Logo`, `Button`.
- Imported by: `HomePage`.

### 5.3 `src/components/workflow/workflowSteps.ts` (TS, data and types; no JSX)
```ts
export type WorkflowStepId = "events" | "upload" | "curate" | "galleries" | "publish" | "team";
export type PreviewVariant = "desktop" | "mobile";
export interface PreviewProps { variant: PreviewVariant }
export interface WorkflowStep {
  id: WorkflowStepId;
  index: number;          // 0-based
  label: string;          // "Create and manage events"
  title: string;          // "Start with the event."
  body: string;           // desktop paragraph (verified claims only, section 8)
  bodyShort: string;      // mobile paragraph
  route: string;          // mono route tag, real frontend routes only
}
export const WORKFLOW_STEPS: readonly WorkflowStep[];
```
Keeping it as a `.ts` file avoids `react-refresh/only-export-components` violations. Imported by `WorkflowSection`, `WorkflowStepList`, `WorkflowPreview`.

### 5.4 `src/components/workflow/WorkflowSection.tsx` (TSX, parent, **owns all state**)
- Props: `{ id?: string; eyebrow: string }`.
- State: `active: number` (0–5), `lockUntil` (a `useRef<number>`, timestamp), `stepRefs` (`useRef<(HTMLElement|null)[]>`).
- Responsibilities: renders the intro header, then one of two layouts chosen by `useMediaQuery("(min-width: 1024px)")`:
  - desktop: `WorkflowStepList` (cols 1–5) plus `WorkflowPreview` (cols 6–12, `sticky top-8`).
  - mobile and tablet: `<ol>` of `<article>`s, each step followed by its preview with `variant="mobile"`.
- Owns the `IntersectionObserver` effect and the `select(index, source)` function. Only one layout is mounted at a time, so no duplicate ids, duplicate images or duplicate test matches.
- Depends on: `workflowSteps`, `WorkflowStepList`, `WorkflowPreview`, `useMediaQuery`, the preview components (mobile branch).
- Imported by: `HomePage`.

### 5.5 `src/components/workflow/WorkflowStepList.tsx` (TSX, desktop only)
- Props: `{ steps: readonly WorkflowStep[]; active: number; onSelect: (i: number) => void; stepRefs: React.MutableRefObject<(HTMLElement | null)[]> }`.
- State: none (controlled).
- Renders: the `role="tablist"` container, the 1px connector, and six `role="tab"` buttons with `id="wf-tab-{id}"`, `aria-selected`, `aria-controls="wf-panel-{id}"`, `tabIndex={i === active ? 0 : -1}`.
- Owns the keyboard handler (ArrowUp/Down wrap, Home, End; each calls `onSelect(next, "keyboard")` then focuses the target tab).
- Imported by: `WorkflowSection`.

### 5.6 `src/components/workflow/WorkflowPreview.tsx` (TSX, desktop only)
- Props: `{ steps: readonly WorkflowStep[]; active: number }`.
- Renders the bordered frame, the 44px chrome (stage tag, route tag, six-segment progress with `role="progressbar" aria-valuemin={1} aria-valuemax={6} aria-valuenow={active+1}`), and the viewport (`min-h-[540px]`).
- Mounts all six previews, each wrapped in `<div role="tabpanel" id="wf-panel-{id}" aria-labelledby="wf-tab-{id}" hidden={i!==active}>` so the crossfade is a `data-active` CSS transition and inactive panels are `inert`/`aria-hidden`.
- Imports the six preview components via a `const PREVIEWS: Record<WorkflowStepId, React.FC<PreviewProps>>` map.
- Imported by: `WorkflowSection`.

### 5.7 Preview components, `src/components/workflow/previews/` (6 TSX files, presentation only, no data fetching)
Each takes `PreviewProps` and renders the desktop or mobile variant. Details in section 8.
`EventPreview.tsx`, `UploadPreview.tsx`, `CuratePreview.tsx`, `GalleryPreview.tsx`, `PublishPreview.tsx`, `TeamPreview.tsx`.

### 5.8 `src/components/brand/frameScenes.tsx` (TSX, extracted imagery)
- Moves `Grain`, `Frame`, `windows` and the `scenes` array out of `ContactSheet.tsx` and exports a single component `FrameScene` (`{ index: 0..5; className?: string }`) plus a numeric `FRAME_COUNT`. Exporting only components keeps `react-refresh` happy.
- Purpose: gives the previews real, licence-free imagery that already matches the brand, with no hotlinked photos and no binary assets to source.
- Imported by: `ContactSheet.tsx` (modified) and the six previews.

### 5.9 `src/hooks/useMediaQuery.ts` (TS)
- `useMediaQuery(query: string): boolean` using `useSyncExternalStore` with `window.matchMedia` (subscribe to `change`). Server and jsdom fallback: `false`. Avoids `setState` inside an effect, so no lint failure.
- Imported by: `WorkflowSection`.

### 5.10 `src/tests/workflow.test.tsx` (new test file)
Covered in section 14. Existing test files are not edited.

**Deliberately not created:** separate `DesktopLayout`/`MobileLayout` files (the two layouts are about 40 lines each and share state, so they stay inside `WorkflowSection`); a separate progress component (about 10 lines, lives in `WorkflowPreview`); a context provider (state is local to one subtree).

---

## 6. Existing Files to Modify

### 6.1 `src/App.tsx`
- **Why:** `/` must render the landing page for signed-out visitors.
- **Change:** add `import HomePage from "./pages/public/HomePage";` in the "Public pages" import group. Replace the root route element with:
  ```tsx
  <Route path="/" element={isAuthenticated ? <Navigate to="/app/dashboard" replace /> : <HomePage />} />
  ```
- **Must remain unchanged:** every other route, `ProtectedRoute`, `AdminRoute`, the login and register redirects, the `*` fallback (which still goes to `/`).
- **Side effects:** signed-out users who previously landed on `/login` from `/` now see the landing page. The 404 fallback and `ProtectedRoute` (which sends to `/login`) are unaffected. The tests render pages in `MemoryRouter` and do not import `App`, so they are unaffected.

### 6.2 `src/pages/auth/ContactSheet.tsx`
- **Why:** extract the SVG frames so the workflow previews can reuse them without duplicating about 80 lines.
- **Change:** delete `Grain`, `Frame`, `windows`, `scenes` (lines 12–113); `import { FrameScene, FRAME_COUNT } from "../../components/brand/frameScenes";`. In the map, render `<FrameScene index={i} />` where `{scene}` is rendered today, iterating `Array.from({ length: FRAME_COUNT })`. Keep `KEEPER`, the `reveal` / `lift` / grayscale-to-colour classes, FRM tags and the SELECTED tag exactly as they are.
- **Side effects:** none visual. This must be checked in the login screenshot at 1440 (pixel-identical expected). `auth.test.tsx` does not assert on the frames.

### 6.3 `src/index.css` (only if needed; most likely **no change**)
- Everything required already exists (tokens, fonts, reduced motion).
- One small addition is justified: the panel crossfade as a reusable class, to avoid long inline utility strings and to keep transitions inside the existing motion block:
  ```css
  .stage-panel { transition: opacity .22s var(--ease-out), transform .22s var(--ease-out); }
  .stage-panel[data-active="false"] { opacity: 0; transform: translateY(6px); pointer-events: none; position: absolute; inset: 0; }
  .stage-panel[data-active="true"] { opacity: 1; transform: none; position: relative; }
  ```
  Reduced motion is already covered by the global rule (`transition-duration: .01ms !important`). Do not add a second `prefers-reduced-motion` block. Do not redeclare any `--color-*` or `--font-*` variable.

### 6.4 `design.md` (optional documentation)
- Append a "Workflow section" subsection: the six steps, preview variants, the `lg` breakpoint, and the rule that previews use `FrameScene` and never real credentials.

### 6.5 `index.html` (optional)
- Only the `<meta name="description">` and the Open Graph text mention "photo sharing platform". Update both to a plain description of the product if the landing page goes live. No structural change.

No change is required to `package.json`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `tsconfig*.json` or `vercel.json`.

---

## 7. Files and Systems to Leave Unchanged

| Path / system | Reason |
|---|---|
| `src/api/*` (`auth`, `axios`, `events`, `galleries`, `photos`) | The section is presentational and calls no endpoint. The mock data stays in the preview components. |
| `src/store/authStore.ts`, `src/components/layout/ProtectedRoute.tsx`, `AdminRoute.tsx` | Auth logic. The only auth-adjacent change is the `isAuthenticated` ternary in `App.tsx`. |
| `src/hooks/**` (events, galleries, photos) | Data hooks. Previews must not call them, because they would hit a backend for anonymous visitors. |
| `src/components/layout/AppLayout.tsx`, `Sidebar.tsx`, `Topbar.tsx`, `src/pages/DashboardPage.tsx` | The authenticated shell and dashboard. The landing page does not use them. |
| `src/pages/events/**`, `galleries/**`, `team/**`, `settings/**` | Business pages. |
| `src/components/events/**`, `photos/**`, `gallery/**` | Real workspace components. The previews are mockups and must not import them. Reusing them would pull in queries and mutations. `statusTag.ts` may be imported read-only for labels. |
| `src/pages/public/PublicGalleryPage.tsx`, `PinGate.tsx` | The PIN flow. The Publish preview only imitates its look. |
| `src/tests/auth.test.tsx`, `gallery.test.tsx`, `setup.ts` | Existing tests must keep passing unmodified. |
| Backend / `localhost:5000` API | Out of scope. |

---

## 8. Six Workflow Preview Implementation Map

Common rules:
- Presentation only. No `useQuery`, no `axios`.
- Imagery comes from `FrameScene` (indices 0–5), shown grayscale where the reference shows grey and in colour for the selected state.
- Icons come from `lucide-react` (`Check`, `Minus`, `UploadCloud`, `ExternalLink`). **Do not add Material Symbols.**
- Status labels reuse the real vocabulary from `statusTag.ts` (LIVE / CURATE / DRAFT).
- Mono labels use the existing `.label` / `.meta` classes where they fit.
- The reference uses `petrol`, `grid`, `secondary`, `muted`. Map to `primary`, `gridcell`, `ink-secondary`, `ink-muted` (section 11).

Claim verification against the real code (applies to all stages):

| Claim in the HTML | Reality in the codebase | Treatment |
|---|---|---|
| "Backblaze B2 proxy", `b2://pixara-studio-prod`, "POST /api/photos/upload" | The frontend calls `POST /photos/signed-url`, then a direct upload to the returned URL, then `POST /photos` (`src/api/photos.ts`). Code comments mention "presigned B2 upload". The B2 brand is only in comments, and the upload is **not** a proxy. | Say "direct upload with a signed link". Do not show a bucket name or the wrong endpoint. B2 may be named only if the owner confirms the backend. |
| "100 MB max per file" | `PhotoUploader.tsx`: `MAX_BYTES = 50 * 1024 * 1024`. Images only (`image/*`, HEIC/HEIF). | Use **50 MB**. |
| "6-digit PIN", example `482910` / `4 8 2 9 1 0` | `PinGate.tsx` `PIN_LENGTH = 6`. Digits are real. The PIN is shown **once** at publish time (`GalleryWorkspace.tsx`), and "Republish" issues a new one. | Keep six boxes, but show them **empty or masked (• • • • • •)**. Never show a realistic PIN. Mention "PIN shown once, republish to rotate". |
| "bcrypt-hashed", "rate-limited 10 attempts / 15 min", "1-hour signed download URLs", "MongoDB", "RBAC event-scoped" | Not verifiable from the frontend. `signed read URL` is mentioned as "temporary" in `types/photo.ts` without a duration. Events have `teamMembers`, which supports "assigned to events". | **Remove** bcrypt, the rate limit, "1 hour", MongoDB and storage paths. Say "temporary signed photo links" and "PIN-protected". |
| Status "CURATING" | Real statuses are `draft | active | published`, shown as DRAFT / CURATE / LIVE. | Use the real labels. |
| "ACTIVE / DEACTIVATED / PAUSED" gallery state | Real: `isActive` boolean, `deactivate` endpoint, "Republish". | Use ACTIVE / INACTIVE. |
| "PIN HASHED" column | Not shown anywhere in the UI. | Remove. |
| Team table "Access Scope", "+ Create User", status "ACTIVE" | Real: roles `admin | team`, `createUserByAdmin` ("Add member", new member gets the Team role, assigned to events through the team modal). No "active" status field. | Show Member, Role, Assigned events. Label the button "Add member". Drop the Status column. |
| Emails `@pixarastudio.com`, names Elena Rostova, Marcus Vance, Priya Nair, event ids `evt_94a21c` | Invented. | Use clearly fictional, non-realistic placeholders (`name@studio.example`) and no ids. |
| Counts: 480 photos, 142 selected, 210, 64 | Invented. | Acceptable only as a **labelled illustration** ("Sample data"), with a small caption "Illustration" in the preview chrome. Prefer smaller numbers that match the six frames (12 photos, 4 selected) already used in the app's screens. |
| `isSelected: boolean`, `POST /api/galleries/publish` text | Real field and endpoint are `isSelected`, `POST /galleries/publish`. Showing raw API names is developer jargon for a marketing page. | Remove from the UI copy. |

Per-stage map:

| # | Preview component | Variant differences | Content (from verified features) | Reuse |
|---|---|---|---|---|
| 01 | `EventPreview` | Desktop: title bar with status tag, then 7/5 split (cover frame, definition list). Mobile: stacked, 16:9 cover plus a 2-cell footer. | Event title ("Napa Valley Harvest Wedding" is fine as sample), status tag CURATE, created date (mono), photo count, assigned team names. **No bucket, no id.** | `FrameScene 0`, tag style from `STATUS_TAG`. New presentation component. |
| 02 | `UploadPreview` | Desktop: 3×2 contact sheet with filename and size; mobile: 3 thumbs. | Header "Upload photographs", "JPEG · PNG · WebP · HEIC · max 50 MB per file", "5 / 6 uploaded", one frame with a progress bar (matches `UploadQueue`), one queued frame. Filenames `IMG_4012.JPG`-style are generic and fine. | `FrameScene 0–5`, `UploadCloud`. New. |
| 03 | `CuratePreview` | Desktop: filter tabs (All / Selected / Unselected) plus 3 cards; mobile: 2 cards. | Selected card: petrol 2px border, check badge, mono "SELECTED" (matches `PhotoCard`). Unselected card is dimmed. Footer: "n / total selected". Copy: "Only selected photos reach the client gallery." (verified: public gallery returns photos for the event; confirm that unselected are excluded before claiming it. See R6.) | `FrameScene`, `Check`, `Minus`. New. |
| 04 | `GalleryPreview` | Desktop: three rows with thumbnail, title, slug, count, state; mobile: two rows. | Rows mirror the real `GalleriesPage` index: thumbnail, `/gallery/{slug}`, count, ACTIVE or INACTIVE tag. | `FrameScene`, tag styles. New. |
| 05 | `PublishPreview` | Desktop: PIN gate card (5 cols) next to the public gallery preview (7 cols); mobile: one card with a header and a 112px cover with a **flat** `bg-ink/50` caption bar. | Six empty digit boxes with the real "Unlock gallery" label, caption "PIN shown once at publish. Republish to rotate it.", cover plus a 3-up photo grid and "n photographs" count (matches `GalleryHeader`). **No gradient** (the reference's `bg-gradient-to-t` violates the design system). | `FrameScene`. Visual imitation of `PinGate` (do not import it, since it contains logic). |
| 06 | `TeamPreview` | Desktop: table with Member, Role, Assigned events; mobile: two rows. | Roles `admin` and `team` (real `UserRole`), "Add member" button label, assigned event names. Initials avatar squares (like the real `TeamPage`), no photos of people. | New. |

---

## 9. React State and Interaction Plan

All state lives in `WorkflowSection.tsx`. Children are controlled.

**State**
- `const [active, setActive] = useState(0)`: single source of truth for the nav, the preview, the stage tag, the route tag and the progress bar. Everything else is derived (`progress segments = i <= active`, `stage tag = pad(active+1)/06`, `route = steps[active].route`).
- `const lockUntil = useRef(0)`: timestamp used to suppress scroll updates after a user action.

**Selection** (`select(i, source: "click" | "keyboard" | "scroll")`, defined in `WorkflowSection`)
- If `i === active`, return.
- For `click` and `keyboard`, set `lockUntil.current = performance.now() + 700` before `setActive(i)`.
- For `scroll`, ignore the call when `performance.now() < lockUntil.current`.
- This prevents a click or an arrow key from being undone by the observer during the same gesture, which is the conflict in the reference.

**Click:** `onClick={() => onSelect(i, "click")}` on each tab. This updates the tab styling (via `aria-selected`), shows the panel, fills the progress segments and changes the tags.

**Scroll** (desktop only, effect in `WorkflowSection`)
- Mounted only when the desktop layout is active, with `[isDesktop]` as the dependency.
- Observe the six tab elements through `stepRefs`.
- Config: `new IntersectionObserver(cb, { rootMargin: "-40% 0px -40% 0px", threshold: 0 })`. A narrow horizontal band at the viewport centre replaces the reference's 0.75 threshold (see R4). The callback picks the entry with `isIntersecting` and calls `select(index, "scroll")`.
- Cleanup: `return () => observer.disconnect()`.
- Feature-detect `"IntersectionObserver" in window`. jsdom lacks it, so tests must stub it (see section 14).
- No `setState` is called synchronously inside the effect body, only inside the observer callback, which satisfies `react-hooks/set-state-in-effect`.
- Because the preview is sticky and the steps scroll, give each tab extra scroll runway on `lg` (wrapper `lg:min-h-[28vh]` or `space-y-6`), otherwise the observer has nowhere to move (R4).

**Accessibility** (owner: `WorkflowStepList` and `WorkflowPreview`)
- Tablist: `role="tablist"`, `aria-label="Pixara workflow stages"`, `aria-orientation="vertical"`.
- Tab: `role="tab"`, `id`, `aria-selected`, `aria-controls`, roving `tabIndex` (0 for active, -1 otherwise).
- Panel: `role="tabpanel"`, `aria-labelledby`, `hidden` plus `inert` when inactive.
- Keys: ArrowDown/ArrowUp (wrap), Home, End, each moving the selection **and** focus; Enter and Space are native on `<button>`.
- Focus: reuse the global `:focus-visible` outline (2px primary, 2px offset). Do not add `focus:outline-none` without a replacement.
- Progress: `role="progressbar"` with `aria-valuenow`, and the stage tag in an `aria-live="polite"` region so a screen reader hears "Stage 03 of 06".
- Mobile: a plain `<ol>` of `<article>` elements with `<h3>` titles. No tab roles.

**Animation** (owner: `index.css` `.stage-panel`, applied in `WorkflowPreview`)
- 220ms opacity plus 6px translate crossfade on `data-active`.
- Active tab: `transition-colors`. The connector line is static.
- Reduced motion: handled by the existing global rule; nothing extra.
- Entrance: wrap the section header in the existing `.reveal` class once. Do not animate each step on scroll (it would conflict with the observer and read as a generic effect).

---

## 10. Desktop and Mobile Responsive Plan

Breakpoint owner: `useMediaQuery("(min-width: 1024px)")` in `WorkflowSection`. It is a JS switch because the layouts differ structurally (tablist vs articles) and rendering both would duplicate previews, ids and images.

| Width | Layout | Controlled by |
|---|---|---|
| ≥ 1280 | Container `max-w-[1220px] px-8`; `grid-cols-12 gap-10`; steps `col-span-5`, preview `col-span-7`, `sticky top-8` (offset below the 56px header: use `top-20` if the `PublicHeader` is sticky). | `WorkflowSection` + `WorkflowStepList` + `WorkflowPreview` |
| 1024–1279 | Same grid. Preview inner grids drop to the compact density: Publish preview stacks the PIN card above the gallery card (`xl:grid-cols-12`). | `PublishPreview`, `UploadPreview` (`xl:` modifiers) |
| 768–1023 (tablet) | Stacked articles, container `max-w-[720px]`. Each step is a two-column row at `md`: text left, preview right (`md:grid md:grid-cols-2 md:gap-6`). No sticky element. | `WorkflowSection` mobile branch |
| 430 / 390 / 320 | Single column, `px-4`, intro H1 26px, `space-y-8`, previews with `variant="mobile"`. | `WorkflowSection` mobile branch + preview `variant` |

Rules to prevent overflow at 320px: `min-w-0` on every flex child that contains text, `truncate` on titles and filenames, image grids limited to `grid-cols-3` with `gap-2`, and no fixed pixel widths over 288px. The table in `TeamPreview` mobile variant is rendered as a list of rows, not a `<table>`.

`PublicHeader` at 320px: logo plus two actions fit if the secondary link is hidden below `sm` (`hidden sm:inline-flex`).

---

## 11. Design System Requirements

Confirmed already configured; **reuse, do not redeclare**.

| Reference name | Project token / utility |
|---|---|
| `petrol` / `petrol-hover` / `petrol-soft` | `primary` / `primary-hover` / `primary-soft` (`bg-primary`, `text-primary`, `bg-primary-soft`) |
| `canvas`, `surface`, `ink` | `canvas`, `surface`, `ink` |
| `grid` | `gridcell` |
| `secondary` | `ink-secondary` |
| `muted` | `ink-muted` |
| `line` | `line` |
| `petrol/20`-style borders | `border-primary/20` (Tailwind v4 opacity syntax works with the tokens) |
| Fonts | `font-display` (Instrument Sans), default body (IBM Plex Sans), `font-mono` (IBM Plex Mono). Same families, already imported in `index.css`. |

Style rules inherited from `design.md`: 1px `line` borders, radius 0–4px (`rounded-sm`), no gradients, shadows only on dropdowns and dialogs, mono uppercase only for metadata, sentence case for prose. The reference's rounded dots on the connector are a stated exception (they are the connector markers).

CSS changes: only the `.stage-panel` block in section 6.3. No Tailwind CDN, no second stylesheet, no additional font package, and no raw hex values in components.

---

## 12. Component Dependency Diagram

```mermaid
flowchart TD
  App["src/App.tsx (MODIFY)"] --> Home["pages/public/HomePage.tsx (ADD)"]
  Home --> Header["components/home/PublicHeader.tsx (ADD)"]
  Home --> WS["components/workflow/WorkflowSection.tsx (ADD)"]
  Header --> Logo["components/brand/Logo.tsx"]
  Header --> Btn["components/ui/Button.tsx"]
  WS --> Data["workflowSteps.ts (ADD)"]
  WS --> MQ["hooks/useMediaQuery.ts (ADD)"]
  WS --> List["WorkflowStepList.tsx (ADD, desktop)"]
  WS --> Prev["WorkflowPreview.tsx (ADD, desktop)"]
  WS --> P["previews/* (ADD x6, mobile inline)"]
  Prev --> P
  List --> Data
  Prev --> Data
  P --> FS["components/brand/frameScenes.tsx (ADD)"]
  P --> Tag["components/events/statusTag.ts (read-only)"]
  CS["pages/auth/ContactSheet.tsx (MODIFY)"] --> FS
  CSS["index.css (.stage-panel, optional)"] -.-> Prev
```

Imports flow strictly downward. No component imports `WorkflowSection`, so there is no cycle.

---

## 13. Implementation Order

1. **Baseline:** run `npm run build`, `npm run lint`, `npm run test:run` and record the results (15 passing tests, 4 lint problems plus the test-file `any` errors).
2. **Extract imagery:** create `components/brand/frameScenes.tsx`; update `ContactSheet.tsx`; screenshot `/login` before and after and confirm there is no visual change. Run the tests.
3. **Data and hook:** `workflowSteps.ts` and `hooks/useMediaQuery.ts`.
4. **Previews:** the six files in `components/workflow/previews/`, each with both variants. Review them in isolation (temporary harness, not committed).
5. **Desktop shell:** `WorkflowStepList.tsx`, `WorkflowPreview.tsx`, and the `.stage-panel` CSS.
6. **Parent:** `WorkflowSection.tsx` with state, `select()`, lock logic, observer, and the mobile branch.
7. **Page:** `PublicHeader.tsx`, `HomePage.tsx`, then the `App.tsx` route change.
8. **Tests:** `src/tests/workflow.test.tsx`.
9. **Visual QA** at the seven widths and the functional checklist.
10. **Docs:** optional `design.md` and `index.html` meta updates.
11. Final `build`, `lint`, `test:run`.

---

## 14. Testing and Validation Checklist

Scripts (all verified in `package.json`): `npm run build`, `npm run lint`, `npm run test:run`. `test:ui` exists but its dependency is unverified; do not use it as a gate.

**Gates**
- [ ] `npm run build` passes (`tsc -b` strict, including unused imports).
- [ ] `npm run lint` shows **no new problems** beyond the known baseline.
- [ ] `npm run test:run`: the existing 15 tests pass unmodified, plus the new file.

**New automated tests, `src/tests/workflow.test.tsx`** (wrap in `MemoryRouter` and stub `window.matchMedia` and `IntersectionObserver`, as jsdom provides neither)
- [ ] Desktop (`matchMedia` matches): six `role="tab"` elements, first `aria-selected="true"`.
- [ ] Clicking tab 3 sets `aria-selected`, shows the matching `tabpanel`, hides the others, and the stage tag reads "Stage 03 / 06".
- [ ] ArrowDown, ArrowUp (wrap), Home and End move selection and focus; roving `tabIndex` is correct.
- [ ] Progress bar `aria-valuenow` follows the selection.
- [ ] A stubbed observer callback changes the active step, and does **not** when called within the lock window after a click.
- [ ] Mobile (`matchMedia` does not match): six `article`s, no `tablist`, each followed by its preview.
- [ ] The text contains no "bcrypt", "MongoDB", "b2://" or "482910".
- [ ] `HomePage` renders the heading and links to `/login` and `/register`.

**Responsive** (Playwright screenshots, as used so far): 1440, 1280, 1024, 768, 430, 390, 320. At each width check `document.documentElement.scrollWidth - innerWidth === 0`.

**Functional (manual or Playwright)**
- [ ] All six steps selectable by click; correct preview for each.
- [ ] Progress segments fill up to the active index.
- [ ] Scrolling the page changes the active step on desktop without fighting a click.
- [ ] Keyboard navigation works; focus ring visible.
- [ ] Preview stays sticky while the steps scroll (desktop), and nothing is sticky on mobile.
- [ ] Reduced motion (emulated): no crossfade, no reveal animation.
- [ ] `/` signed out shows the landing page; `/` signed in redirects to `/app/dashboard`; `/login`, `/register`, `/gallery/:slug`, `/app/*` unchanged.
- [ ] `/login` frame panel unchanged after the `ContactSheet` extraction.
- [ ] Network tab shows no request to `googleusercontent.com`, `cdn.tailwindcss.com` or Google Fonts.

---

## 15. Risks, Assumptions and Unverified Features

| # | Item | Notes |
|---|---|---|
| R1 | **No existing homepage** | Biggest assumption (section 0). If a landing page exists elsewhere (another repo or branch), `HomePage.tsx` is replaced by an import of `WorkflowSection` into that file. |
| R2 | Sections "01" and "02" | The eyebrow number is a prop. If no other sections exist, use "How Pixara works" without a number, since a lone "03" looks like an error. |
| R3 | Unverifiable backend claims | B2 as the storage vendor, bcrypt, rate-limit values, the 1-hour URL lifetime, MongoDB and RBAC wording are not provable from the frontend. They are excluded from copy unless the owner confirms them. |
| R4 | Scroll-linked activation | With a sticky preview and about 6 × 110px of steps, the page scrolls only slightly while the section is in view, so a 0.75 threshold would rarely fire. The plan uses a centre-band observer plus extra runway per step. Verify at 1024 and 1440; if the result is still weak, fall back to click and keyboard only (acceptable per the reference, which says "without scroll hijacking"). |
| R5 | Imagery | The reference hotlinks Google-hosted photos that cannot be shipped. The plan reuses the six brand SVG frames. If the owner wants real photographs, add compressed JPEGs under `public/workflow/` and switch `FrameScene` to `<img>` in one place. |
| R6 | "Only selected photos reach clients" | The code shows `isSelected` toggling and a public verify endpoint that returns photos, but the filter happens server-side and is not provable here. Soften the copy to "Mark the frames you want to deliver" unless confirmed. |
| R7 | Sticky offset | If `PublicHeader` is sticky (56px), the preview needs `top-20`, not the reference's `top-8`. Verify there is no overlap. |
| R8 | `useMediaQuery` on first paint | `useSyncExternalStore` returns the correct value on the client with no flash. There is no SSR in this project. |
| R9 | Lint rules | `react-refresh/only-export-components` forbids exporting non-components from TSX (hence `workflowSteps.ts` and the `FrameScene`-only export). `react-hooks/set-state-in-effect` forbids synchronous `setState` in effects (hence `useSyncExternalStore` and callback-only updates). |
| R10 | `Button` `fullWidth` default is true | Must pass `fullWidth={false}` for inline buttons in the header and the call-to-action band. |
| R11 | Marketing claims vs a private tool | The product is a studio tool with admin-created accounts, but `/register` is public. Confirm that "Create account" on the landing page is intended. |
| R12 | Test environment | jsdom has no `matchMedia` or `IntersectionObserver`; every new test needs stubs. Existing tests are unaffected because they do not mount the landing page. |

---

## 16. Final File Change Summary

| Action | Exact file path | Purpose | Changes required |
|---|---|---|---|
| ADD | `src/pages/public/HomePage.tsx` | Public landing page at `/` | Compose `PublicHeader`, `WorkflowSection id="workflow"`, a closing sign-up band and a mono footer. No props, no state. |
| ADD | `src/components/home/PublicHeader.tsx` | Signed-out sticky header | `Logo`, "How it works" anchor to `#workflow`, "Sign in" to `/login`, "Create account" to `/register`. Hide the secondary link below `sm`. |
| ADD | `src/components/workflow/workflowSteps.ts` | Typed step data | `WorkflowStepId`, `PreviewVariant`, `PreviewProps`, `WorkflowStep`, `WORKFLOW_STEPS` (6 entries with verified copy and frontend route tags). |
| ADD | `src/components/workflow/WorkflowSection.tsx` | Parent, state owner | `active` state, `select()` with the 700ms click/keyboard lock, centre-band `IntersectionObserver` with cleanup, `useMediaQuery` layout switch, intro header, mobile articles with inline previews. |
| ADD | `src/components/workflow/WorkflowStepList.tsx` | Desktop tablist | Connector line, six tabs with roving tabindex and ARIA, ArrowUp/Down/Home/End handling, active/inactive styles and dot markers as JSX. |
| ADD | `src/components/workflow/WorkflowPreview.tsx` | Desktop sticky preview | Chrome with stage tag (`aria-live`), route tag, six-segment `progressbar`, six `tabpanel` wrappers using `.stage-panel`, inactive panels `hidden` + `inert`. |
| ADD | `src/components/workflow/previews/EventPreview.tsx` | Stage 01 | Event title, CURATE tag, cover `FrameScene`, date, photo count, assigned team; desktop and mobile variants. |
| ADD | `src/components/workflow/previews/UploadPreview.tsx` | Stage 02 | Contact sheet of 6 frames, filenames and sizes, progress bar, queued frame, "max 50 MB" note. |
| ADD | `src/components/workflow/previews/CuratePreview.tsx` | Stage 03 | Filter tabs, selected/unselected cards in the `PhotoCard` style, "n / total selected". |
| ADD | `src/components/workflow/previews/GalleryPreview.tsx` | Stage 04 | Index rows with thumbnail, slug, count, ACTIVE/INACTIVE tag. |
| ADD | `src/components/workflow/previews/PublishPreview.tsx` | Stage 05 | Empty six-box PIN gate (no real PIN), "Unlock gallery", public gallery cover and 3-up grid, flat overlay (no gradient). |
| ADD | `src/components/workflow/previews/TeamPreview.tsx` | Stage 06 | Member, role (`admin`/`team`), assigned events; list rows on mobile; "Add member" label; initials avatars. |
| ADD | `src/components/brand/frameScenes.tsx` | Shared SVG imagery | Moved `Grain`, `Frame`, `windows`, `scenes` from `ContactSheet.tsx`; export `FrameScene` and `FRAME_COUNT` only. |
| ADD | `src/hooks/useMediaQuery.ts` | Breakpoint hook | `useSyncExternalStore` over `matchMedia`; returns false when unavailable. |
| ADD | `src/tests/workflow.test.tsx` | Coverage for the new section | Tablist semantics, selection, keyboard, observer lock, mobile layout, banned-claims check, `HomePage` links; stubs `matchMedia` and `IntersectionObserver`. |
| MODIFY | `src/App.tsx` | Route | Add the `HomePage` import; change the `/` route to `isAuthenticated ? <Navigate to="/app/dashboard" replace /> : <HomePage />`. Everything else untouched. |
| MODIFY | `src/pages/auth/ContactSheet.tsx` | Reuse imagery | Remove lines 12–113 (frames), import `FrameScene`/`FRAME_COUNT`, render `<FrameScene index={i}/>`; keep `KEEPER`, classes, tags unchanged. |
| MODIFY (optional) | `src/index.css` | Panel crossfade | Add the `.stage-panel` block (section 6.3) inside the Motion section; no token, font or reduced-motion changes. |
| MODIFY (optional) | `design.md` | Documentation | Add a "Workflow section" subsection. |
| MODIFY (optional) | `index.html` | SEO text | Update `description` and `og:description` wording only. |
| NO CHANGE | `src/api/*`, `src/store/authStore.ts`, `src/hooks/events|galleries|photos`, `ProtectedRoute.tsx`, `AdminRoute.tsx` | Data and auth | The section is presentational and calls no API. |
| NO CHANGE | `src/components/layout/*`, `src/pages/DashboardPage.tsx`, `src/pages/events|galleries|team|settings/**` | Authenticated app | Unrelated to the public page. |
| NO CHANGE | `src/components/events|photos|gallery/**`, `src/pages/public/PublicGalleryPage.tsx` | Business components and PIN flow | Previews mimic them visually and must not import them. |
| NO CHANGE | `src/tests/auth.test.tsx`, `gallery.test.tsx`, `setup.ts`, `package.json`, `vite.config.ts`, `vitest.config.ts`, `eslint.config.js`, `tsconfig*.json`, `vercel.json` | Tooling and existing tests | No new dependency or config is needed. |
