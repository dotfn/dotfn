---
name: dotfn-design
description: Project design system for dotfn.dev. Load before touching any screen or component, choosing any color, spacing, typography, radius, or motion value, adding a dependency, or calling any UI change finished. When this skill disagrees with dotfn-taste, this skill wins.
---

# dotfn.dev Design System — Product Engineer's Workshop

Source of truth for every screen, component, and token in `dotfn.dev`. Derived from `app/globals.css`, `lib/motion.ts`, `lib/routes.ts`, Round 1 & Round 2 audit decisions, and enforced in `dotfn-audit.json`.

## 1. Surfaces

The landing (`/`) is the primary user journey containing all essential content with sticky anchor navigation and scroll-spy (`#inicio`, `#trabajo`, `#stack`, `#trayectoria`, `#proceso`, `#vida`, `#contacto`). Subpages exist primarily for SEO (Search Console, structured data, sitemap, internal linking) and direct sharing.

| Route | Purpose | Audience | States |
|---|---|---|---|
| `/` | Focused visual portfolio home (`<= 8,500px` at 1440, `<= 11,500px` at 390): Hero (`#inicio`) with identity line + 76/40px display H1 + 24px `22,9k` (90 días) proof stat + LinkedIn CTA + 3D CSS perspective `HeroProductDeck` (100% inside first viewport at 390×844, pre-blur WebP halo, untruncated caption, borderless 3×24px bar rail + pause control); Work (`#trabajo`) 2×2 single-frame clickable cards (no bottom veil, no raw video poster, Inter BondiMDP 2-segment control, ATiCMA 2026 chip + La Capital press link) + accessible `ExpandableGrid` + single typographic `ImpactStrip`; Stack (`#stack`) hairline-separated 4-layer index (no outer card, zero orphan items, roving tabindex toolbars, `"5 productos y 1 hackathon"`, SVG product marks); Trajectory (`#trayectoria`) shared-axis `2018→2026` two-lane Gantt chart (7 professional milestones across 5 tracks including muted field bar, dashed prototype node, continuous `2023→Actualidad` Freelance bar, and thin continuous `2018→Actualidad` Autoformación rail + 4 academic milestones across 3 tracks) + compact 7-row hairline professional list with Graciela Soria WebP mini-preview + 4-column academic hairline strip (`<= ~825px` at 1440, 0 nested cards); Process (`#proceso`) linear 21-day non-overlapping Gantt with unpinned scroll-scrubbed playhead + borderless `.registration-marks`; Life (`#vida`) 6-tile confirmed editorial bento in `7/5 · 5/7 · 7/5` rhythm (Hackathon, Mar del Plata SVG map, Music waveform SVG, honest 26-week `GitHubActivity` tile, UNLP Multimedial sensor-mat diagram, and Comunidad Mardelplata.dev participante tile with optimized ATiCMA Awards 2026 stage WebP photo and link to `mardelplata.dev.ar`); Single Contact closer (`#contacto`) in balanced 7/5 grid with uncropped portrait, borderless `.registration-marks`, 1-tap intent chips, and LinkedIn/X CTAs; Signature Footer (`●fn` drafting SVG >= 640px wide with real dimension lines & end-ticks) | Founders, clients, CTOs, collaborators | Static SSR + GPU CSS 3D deck + viewport-gated video loops + live/snapshot `/api/github` + interactive BondiMDP freshness control & process playhead |
| `/proyectos` | SEO index of all 6 published products + archive (`CollectionPage` + `ItemList`) | Search engines, deep browsers | Static |
| `/proyectos/[slug]` | 6 statically generated case studies in 8/4 desktop grid with sticky metadata sidebar, `"En uso"` gallery where assets exist, `Article` + `about` + `BreadcrumbList` JSON-LD using `@id` graph, and 2-column Bricolage/Inter `next/og` `opengraph-image.tsx` with product screenshot | Search engines, evaluators | Static SSG + `next/og` |
| `/about` | SEO entity profile (`ProfilePage` + `Person` `@id`) with portrait, breadcrumbs, internal links to all 6 `/proyectos/[slug]`, and unified Mar del Plata NAP | Search engines, background evaluators | Static |
| `/cv` | Interactive searchable CV + printable A4 PDF (`ProfilePage`) | Hiring teams, recruiters, PDF export | Client search highlight (`/` shortcut, `Enter`/`Shift+Enter`, `Esc`), share/copy feedback, `@media print` A4 mode |
| `/links` | Mobile-first profile hub (`520px`), `noindex, follow`, excluded from sitemap | Visitors from LinkedIn/X/QR bios | Static |
| `/contact` | Direct channels (LinkedIn & X primary, email tertiary), copy-email button, unified NAP (`ContactPage`) | Prospective collaborators | Interactive copy confirmation |
| `/privacy` | Transparent privacy & analytics disclosure | Visitors, compliance | Static |
| `/cursos/peba` | Unindexed (`noindex`) reception card for PEBa course | Mar del Plata course students | Client-computed live/next Tuesday status |
| `*` (`/not-found`) | Friendly 404 with single automatic Next.js `noindex` meta tag, primary "Volver al inicio" CTA first, 4 project preview cards, and Spanish route/crawler links | Mistyped links, agents | Static |

All core routes (`/`, `/proyectos`, `/proyectos/[slug]`, `/about`, `/cv`, `/links`, `/contact`, `/privacy`) also serve markdown twins via `proxy.ts` when `Accept: text/markdown` is requested (`scripts/sync-markdown.mjs` → `lib/markdown-docs.ts`). Sitemap routes use real git commit timestamps per route (`scripts/generate-lastmod.mjs` → `lib/lastmod.ts`).

## 2. Brand gesture

- **Wordmark `●fn`:** a solid Signal Emerald dot (`--accent-fill`) paired with bold `fn` in `Bricolage Grotesque 800`. Lives in `SiteHeader`, `FooterSignature` (giant drafting SVG `>= 60%` container width / `>= 640px` at 1440 with real `1px` dimension lines and perpendicular end-ticks measuring dot diameter `Ø 0,42 em` and `f` cap height `h 1,00 em`, revealed via `clip-path`), `DotfnEmblem`, and `/cursos/peba`.
- **Editorial numbering (`01 /` .. `05 /`)** in `JetBrains Mono` uppercase (`12px`, `--ink-muted`) anchoring each Home section.
- **Architectural registration marks (`.registration-marks`) replace borders:** 10px corner L-brackets (`1px` `--border-strong`) frame `Focus` (`#proceso`), `Contact` (`#contacto`), and `CtaBlock` (subpages) **instead of** an outer border — never combine `.registration-marks` with `border` on the same container (single separation method per boundary).
- **Honest live telemetry (zero invented data):** status pills always pair an icon with an honest state (`En vivo`, `Snapshot`, `Sin datos`, `En vivo · 4 min`, `Aviso · 18 min`). When `GITHUB_TOKEN` is absent, `/api/github` serves the real build-time `data/github-snapshot.json` (generated by `scripts/github-snapshot.mjs` in `prebuild`); if neither live API nor a real snapshot exists, render `"Sin datos"` with **no numeric total** — synthetic/deterministic fallback generators are forbidden.

## 3. Color

Every color resolves to an OKLCH CSS custom property in `app/globals.css`. Raw hex or RGB values are forbidden inside components (exceptions: `@media print`, fixed charcoal ink `oklch(0.200 0.012 75)` inside `--logo-tile-bg` tiles for contrast across both themes, and `next/og` image generation).

- **Light (`:root, [data-theme="light"]` — Warm Stone Paper, hue 82°/75°):**
  - Surfaces: `--surface-canvas`, `--surface-raised`, `--surface-subtle`, `--surface-glass`, `--logo-tile-bg` (`oklch(0.99 0.004 82)`)
  - Ink: `--ink-primary` (15.96:1), `--ink-secondary` (7.74:1), `--ink-muted` (≥ 5.2:1)
  - Borders: `--border-subtle`, `--border-strong`, `--border-control` (≥ 3:1 WCAG 1.4.11 on controls/inputs), `--hairline`
  - Primary accent (**Signal Emerald**, hue 158°): `--accent-fill` / `--accent-fill-hov` + `--accent-on-fill` (≥ 5.1:1), `--accent-ink` (≥ 6.2:1 on canvas, ≥ 5.7:1 on `--accent-soft`), `--accent-soft`, `--accent-border`
  - Secondary semantic highlight (**Warm Amber**, hue 68°–78°): `--warm-ink`, `--warm-soft`, `--warm-border` — reserved strictly for editorial badges and search highlights; never competes with primary CTAs.
- **Dark (`[data-theme="dark"]` — Warm Obsidian, hue 75°):**
  - Same semantic roles calibrated in OKLCH; primary/secondary/muted inks and accents exceed AA/AAA across every surface.
- **Accent discipline:** Reserve `--accent-fill` for actions and active states. Section indices use `--ink-muted`. Stack logos stay monochrome `--ink-secondary` shifting to `--ink-primary` + `--accent-fill` indicator when active.
- **Never used:** secondary lavender/purple accents, multi-color gradient backgrounds, pure-black shadows on warm paper, gradient veils overlapping interactive links/chips.

## 4. Type and numbers

Loaded via `next/font/google` in `app/layout.tsx` (and bundled as static TTFs in `lib/fonts/` for offline-deterministic `next/og` rendering):
- **Display (`--font-display`):** `Bricolage Grotesque` (`600, 700, 800`) — **strictly `>= 18px` only** (headings, `24px+` hero/impact numerals, brand wordmark). Never use Bricolage for buttons, product list names, captions, chips, or UI controls `< 18px`.
  - Hero H1: `clamp(2.5rem, 5.4vw, 4.75rem)` (`76px` at 1440, `40px` at 390), `leading-[0.98]`, `tracking-[-0.045em]`, `font-extrabold`.
  - Section H2 cap: `clamp(2rem, 3.4vw, 3rem)` (strict max `48px` across the entire site), `leading-[1.04]`, `tracking-[-0.03em]`, `font-bold`.
  - Card H3: `1.375rem` (`22px`), `leading-[1.2]`, `tracking-[-0.015em]`, `font-bold`.
- **Body & UI (`--font-sans`):** `Inter` variable with OpenType `'cv01' 1, 'cv05' 1, 'cv11' 1` — running text `16px–17px` (`15px` dense CV), `max-w-[62ch]`, `text-wrap: pretty`. All buttons (`components/ui/button.tsx`), technology chips, card metadata lines, Stack product rows, and BondiMDP segmented controls use Inter (`13px–14px`, weight `500/600`).
- **Mono (`--font-mono`):** `JetBrains Mono` (`400, 500, 600, 700`) — strictly budgeted (`<= 70` Mono nodes on `/`, `<= 16` distinct font-family/size/weight combinations) to section indices (`01 /`..`05 /`), Gantt/GitHub axis ticks, date ranges, `×n` counters, drafting callouts, coordinates, and `@handles`.
- **Hard floor:** no readable text below `12px` (`0.75rem`), enforced in `dotfn-audit.json` (`minText: 12`).
- **Numbers:** every metric, count, and date uses `.tabular-nums`.

## 5. Space, shape, depth & 4-layer signature textures

- **Spacing scale:** strict `4px` grid (`0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 112, 144`), enforced in `dotfn-audit.json`. Avoid `6px`/`10px`/`14px` padding/margin/gap values.
- **Single-padding section rhythm (`app/globals.css`):** every section applies `padding-top: var(--section-y)` and `padding-bottom: 0` (except the final `#contacto` section before `<footer>`, which adds `padding-bottom: var(--section-y)`), guaranteeing uniform `144 ± 8px` gaps at 1440 and `80 ± 8px` gaps at 390 instead of doubled 224–288px gaps.
  - `--section-y`: `80px` (mobile) / `112px` (`sm`) / `144px` (`lg`).
  - `--section-y-tight`: `48px` (mobile) / `64px` (`sm`) / `80px` (`lg`) for Hero top and Footer internal padding.
- **Grid alignment:** 12-column grid inside `1160px` container (`24px` gutter). Hero `7/5` (`xl`); Contact `7/5` (`lg`); Case studies `8/4` (`lg`) with sticky meta sidebar.
- **Linear mathematical Gantt axes:** Both `Journey` (`2018→2026`, `totalYears = 9`, `left = (start - 2018) / 9`) and `Focus` (`1..21` days, `left = (startDay - 1) / 21`, `width = (endDay - startDay + 1) / 21`) position axis ticks, vertical hairlines, and bars from the exact same coordinate equation (`|bar.left - tick.left| <= 2px`, zero overlapping consecutive bars).
- **Concentric radii (`inner = outer - padding`):** `--radius-lg: 20px` card → `p-2` (`8px`) media frame → `rounded-[12px]` media (`20 - 8 = 12`) → `--radius-xs: 6px` inner chips. No nested cards or nested bezels.
- **Tactile material without drop shadows:** Static cards use `.card-material` + `1px solid var(--border-subtle)`. `--shadow-float` and `--surface-glass` are reserved strictly for floating chrome (`SiteHeader`, `CVToolbar`, BondiMDP segmented control, mobile `Dialog`).
- **4-Layer Signature Workshop Textures (pure CSS + inline SVG, 0 KB network, stripped in `@media print`):**
  1. **Monochrome live grain (`body::before`)** — animates only under `(prefers-reduced-motion: no-preference) and (pointer: fine)`.
  2. **Per-theme studio light (`body::after`)** — warm top-left key light in light mode + emerald rim light in dark mode.
  3. **Localized workshop grid & borderless registration marks** — `.surface-grid-subtle` on workbench stages only; `.registration-marks` replaces outer borders on `#proceso`, `#contacto`, and `CtaBlock`.
  4. **Signature Footer (`FooterSignature`)** — giant `●fn` drafting SVG (`>= 640px` at 1440) with real `1px` dimension lines & end-ticks, `clip-path` reveal (static under reduced motion).

## 6. Motion & Micro-audio

Three named Motion springs in `lib/motion.ts` (hard cap: ≤ 3 `stiffness` configs repo-wide):
- `MOTION_SPRING.snap`: `{ stiffness: 420, damping: 36, mass: 0.9 }` — nav active pill, tabs.
- `MOTION_SPRING.lift`: `{ stiffness: 320, damping: 28, mass: 0.72 }` — Hero deck hover lift & card slots, magnetic CTA.
- `MOTION_SPRING.drift`: `{ stiffness: 130, damping: 24, mass: 0.75 }` — Hero deck pointer parallax & scroll damping.

GSAP defaults (`lib/motion.ts`):
- `GSAP_ENTER`: `{ y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' }` — section headings only.
- `GSAP_STAGGER`: `0.06`.

CSS durations & easings (`app/globals.css` + `lib/motion.ts`):
- `--dur-instant: 100ms`, `--dur-micro: 160ms`, `--dur-base: 260ms`, `--dur-layout: 360ms`, `--dur-editorial: 440ms`.
- Every interactive control carries explicit CSS transitions (or Motion spring physics).
- **3 signature motion moments:** (1) Hero 3D product deck (pre-blur 48×30 WebP halo, borderless 3×24px bar rail, WCAG 2.2.2 pause/play + `focus-within` pause), (2) Process unpinned scroll-scrubbed linear 21-day Gantt playhead (`start: 'top 72%'`, `end: 'bottom 38%'`, `scrub: 0.4`, desktop `>= 1024px` only, zero `pin-spacer` inflation), (3) Footer `●fn` `clip-path` reveal.
- **Lenis smooth scroll:** `lerp: 0.12` on desktop, skipped under `prefers-reduced-motion: reduce`.
- **Web Audio (`lib/sound.ts`):** Opt-in tactile cues (**OFF by default**, toggle in `SiteFooter`).

## 7. Navigation, Iconography & Conversion Hierarchy

- **Skip link:** `<a href="#main">Saltar al contenido</a>` is the first focusable element inside `<body>` (`app/layout.tsx`, Inter `14px/600`).
- **Sticky `SiteHeader`:**
  - On `/`: scroll-spy anchor nav (`Trabajo · Stack · Trayectoria · Proceso · Vida · Contacto`) with `aria-current="location"`.
  - On subpages: route links (`Inicio · Proyectos · Sobre mí · CV · Links · Contacto`) with `aria-current="page"`.
  - Right controls: `ThemeToggle` + `"LinkedIn ↗"` pill CTA on desktop; `ThemeToggle` + `Menu` on mobile.
- **Single closer & no floating CTA on `/`:** `#contacto` is the sole conversion closer on `/` (no duplicate intermediate `CtaBlock` band, no `FloatingContactCTA` duplicating the sticky header's `"LinkedIn ↗"` pill).
- **Contact hierarchy:** Primary CTA everywhere is `"Hablemos por LinkedIn"` (never `"Agendar llamada"`). `#contacto` pairs 1-tap intent chips + live message preview + 50/50 LinkedIn & X buttons (7 cols) with uncropped portrait + Email/CV/GitHub panel (5 cols).
- **Iconography (Lucide):** standardized strictly to `{14, 16, 20}` (`14` in chips/compact links, `16` inline, `20` primary controls/channels) with `strokeWidth={1.75}`. Zero `size={13}` or `size={15}` anywhere in the repo. Arrow convention: `→` in-page action, `↗` external link, `↓` anchor jump.

## 8. States, Focus, Keyboard & Touch

- `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 3px; }` explicitly enforced on every interactive element including nav and footer links.
- **Tab stop budget (`<= 70` stops on `/` at 1440):**
  - Hero 3D deck cards carry `tabIndex={-1}` (rail + caption + pause provide full keyboard control).
  - Project cards carry `<= 3` Tab stops each (`tabIndex={-1}` on media link, semantic `<h3><Link>` keyboard target, plus Web/GitHub).
  - Stack layers use WAI-ARIA `role="toolbar"` roving `tabIndex` (1 Tab stop per layer, arrow keys navigate within layer → `<= 10` stops total in `#stack`).
  - Journey carries `<= 2` Tab stops (1 link to `/cv`).
- Touch targets (`< 1024px`): `>= 44×44px` (`min-h-11`, `min-w-11` including short footer links like `CV` and `Stack`). Pointer viewports: `>= 24px`.
- `ExpandableGrid` remains mounted via `.disclosure-body` (`inert` when closed) and moves focus to the first revealed card's `h3` on expand.
- `GitHubActivity`: 26 weeks with `0` horizontal overflow on `< 640px` and `gap <= 24px` above the heatmap; OKLCH skeleton shimmer → `En vivo`, `Snapshot`, or `Sin datos` (no number).

## 9. Writing, Imagery, Repetition Caps & Brand Assets

- Río de la Plata Spanish (`vos`: *escribime*, *hablemos*, *podés*, *tenés*, *mirá*).
- **Zero em-dashes (`—`):** never use `—` in visible copy, strings, markdown twins, or `aria-label`s; use `.`, `:`, `,`, `·`, or `–` for date/day spans.
- **Repetition caps on `/` (tell once, never echo):**
  - `"¿Tenés un"` pitch: **1** (`#contacto` only).
  - `"Disponible"` availability chip: **≤ 2** (Hero + Contact).
  - `"Hablemos por LinkedIn"` primary CTA: **≤ 3** (Hero + Contact; header has compact `"LinkedIn ↗"`).
  - `"22,9k"` BondiMDP proof figure: **≤ 3** (Hero 24px stat + BondiMDP card stat + `ImpactStrip`).
  - `"ATiCMA"` award mention on `/`: **≤ 2** (BondiMDP card in `#trabajo` + Mardelplata.dev photo caption/copy in `#vida`).
  - `"<6h"` Hackathon speed figure: **≤ 1** visible on initial load (`ImpactStrip` only; removed from Stack, Vida, and Hackathon poster).
  - Any product screenshot (`macroblank-home.png`, etc.): **≤ 2** on `/` (Hero deck + Project card; Stack uses SVG marks, Life uses bespoke inline SVGs).
- **Never publish unconfirmed facts:** items awaiting confirmation from Nicolás stay `visible: false` with `TODO(nicolas)` (0 visible tiles with open `todo`).
- **Grupo Becon placement rule:** appears only in `#trayectoria` and `/cv` (plus JSON-LD `worksFor`), never in Hero or meta descriptions.
- **Zero raw PNGs downloaded on `/`:** Hero halos use 48×30 WebP (`public/assets/halo/*.webp`); `<video>` elements omit `poster` because `<Image>` underneath renders optimized WebP.

## 10. Reusable UI Component System (`components/ui/*`)

Always import from `components/ui/*` (`Button`, `Chip`, `InteractiveChip`, `ExpandableGrid`, `ExpandableItem`, `SectionHeader`, `StatItem`, `CtaBlock`, `ProjectCard`, `LogoItem`) and motion tokens from `lib/motion.ts`. Never author ad-hoc buttons, chips, section headers, or spring stiffness values inside sections.

## 11. Rejected on sight

- **Duplicate closers & floating LinkedIn pills on `/`:** a `CtaBlock` right above `#contacto` and a `FloatingContactCTA` alongside the sticky header's LinkedIn CTA repeat the same pitch without adding information; removed.
- **Gradient veils overlapping card footers:** visually dimmed `"Web"` links below WCAG AA (`4.46:1`) invisible to ancestor-based contrast audits; removed.
- **Raw `<video poster="/assets/*.png">` & raw PNG halos:** bypassed `next/image` and downloaded ~1 MB raw PNGs on scroll; removed (`<Image>` handles preview frames).
- **Synthetic/deterministic telemetry fallbacks (`getDeterministicCount`):** fabricated `"255 contribuciones"` with 90 empty recent days when `GITHUB_TOKEN` was missing; replaced by real build-time `data/github-snapshot.json` or honest `"Sin datos"` with no number.
- **Cards around everything & nested cards:** 7-card Journey list (`1,498px`) and boxed Stack index created heavy boxes inside boxes; replaced by shared-axis Gantt + hairline lists on canvas paper.
- **Border + registration marks on the same container:** doubled boundary treatment; `.registration-marks` now replaces `border`.
- **Double section padding (`py` + `py`):** created 224–288px empty voids between sections; replaced by single-padding `pt-[var(--section-y)] pb-0`.
- **Non-linear Gantt grids & pinned 2,100px process sections:** `grid-cols-6` misaligned bars from day ticks and `pin: true` bloated height; replaced by linear 21-day coordinate math and unpinned scroll scrub.
- **Bricolage display font below 18px & keyboard-like bordered deck rails:** display face used as UI text and 34×24 bordered rail keys created visual noise; replaced by Inter UI text and borderless 3×24px bar rails.
- **Generic tinted-square Lucide icon tiles in `#vida` & repeated Macroblank screenshots:** replaced by bespoke OKLCH editorial SVGs (`VinylWaveformGraphic`, `SensorMatDiagram`, Mar del Plata coastline map).

## 12. Known traps

- **WCAG 1.4.11 control contrast:** always use `--border-control` on bordered controls and inputs (and on borderless 3×24px rail indicator bars so they pass ≥ 3:1 against canvas without outer boxes).
- **SVG contrast on `--logo-tile-bg`:** never use `var(--ink-primary)` inside `--logo-tile-bg` tiles; use fixed charcoal `oklch(0.200 0.012 75)`.
- **Next.js 16 `not-found.tsx` duplicate robots meta:** Next.js emits `<meta name="robots" content="noindex">` automatically for `not-found.tsx`; never also set `metadata.robots` there.
- **Next.js 16 `next/og` fonts:** Satori supports `.ttf`/`.otf`/`.woff` (not `.woff2`); load bundled static `.ttf` files from `lib/fonts/` via `lib/og-fonts.ts` so `pnpm build` works offline and produces crisp spacing.
- **Next.js 16 async `params` & `proxy.ts`:** dynamic pages and `opengraph-image.tsx` receive `params: Promise<{ slug: string }>`.
- **Spacing audit scale:** avoid `p-1.5` (`6px`), `p-2.5` (`10px`), `gap-1.5` (`6px`), `gap-3.5` (`14px`) — stay strictly on multiples of `4px`.

## 13. Still open (`TODO(nicolas)`)

Items explicitly flagged in code with `TODO(nicolas)` awaiting confirmation from Nicolás:
1. Real photos / media for `#vida`: Hackathon Cursor MdP team photo, UNLP sensor-mat video/photo, custom music/hobby artwork (`data/life.json`, `components/sections/life.tsx`).
2. Google Search Console property verification method: DNS vs `metadata.verification.google` (`lib/site.ts`).
3. Additional "en uso" screenshots for BondiMDP, dotfn-macroblank, and hackathon case studies (`app/proyectos/[slug]/page.tsx`).
4. Public city confirmation: currently unified to `Mar del Plata, Argentina` (`lib/site.ts`, `hero.tsx`, `site-footer.tsx`, `contact.tsx`, `about/page.tsx`, `data/life.json`).
5. PEBa teaching ("IA para Emprendedores"): kept `visible: false` in `data/life.json` (live only at `/cursos/peba`) until confirmed.
6. Grupo Becon logo: vector SVG or 2× PNG replacement for current JPG (`components/logos/journey-logos.tsx`).
7. Copy confirmation for Trayectoria heading (`"Producto, diseño y código"` in `components/sections/journey.tsx`).

## 14. Before calling it done

Run `pnpm typecheck && pnpm lint && pnpm build`, start a production server on a separate port (never killing `localhost:3456`), run `dotfn-audit` across all routes at `390x844`, `1024x768`, and `1440x900` (light & dark, normal & `prefers-reduced-motion: reduce`) verifying 0 hard faults, run the Round 2 verification probes (section heights & gaps, typography Mono/Bricolage budget, Tab stops <= 70, above-fold 390px deck & 1024/1440 caption, 0 raw PNGs, painted pixel contrast on cards 3–4, valid `sitemap-0.xml` with distinct git `lastmod`s, `robots.txt`, and dynamic `opengraph-image` rendering), and visually inspect full-page desktop & mobile screenshots in both themes.
