---
name: dotfn-design
description: Project design system for dotfn.dev. Load before touching any screen or component, choosing any color, spacing, typography, radius, or motion value, adding a dependency, or calling any UI change finished. When this skill disagrees with dotfn-taste, this skill wins.
---

# dotfn.dev Design System — Product Engineer's Workshop

Source of truth for every screen, component, and token in `dotfn.dev`. Derived from `app/globals.css`, `app/layout.tsx`, `components/ui/*`, `lib/motion.ts`, `lib/routes.ts`, dotphin brand capture (`https://dotphin.vercel.app`), and enforced in `dotfn-audit.json`.

## 1. Surfaces

The landing (`/`) is the primary user journey containing all essential content with sticky anchor navigation and scroll-spy (`#inicio`, `#trabajo`, `#stack`, `#trayectoria`, `#proceso`, `#quien`, `#contacto`). Subpages exist primarily for SEO (Search Console, structured data, sitemap, internal linking) and direct sharing.

| Route | Purpose | Audience | States |
|---|---|---|---|
| `/` | Focused visual portfolio home: Hero (`#inicio`) with identity line + Urbanist 700 display H1 + 1-line subtitle + unified `lg` button row (`Hablemos por LinkedIn`, `Ver proyectos`, `@dotfn_`) + `22,9k` proof stat + 3D CSS perspective `HeroProductDeck` + borderless progress rail & Lucide pause control; Work (`#trabajo`) 2×2 full-bleed clickable cards (1-line descriptions, Inter-free Urbanist scale, BondiMDP 2-segment control, ATiCMA 2026 chip) + accessible `ExpandableGrid` (including Hackathon Cursor MdP with real event photos) + typographic `ImpactStrip`; Stack (`#stack`) hairline-separated 4-layer index with Lucide product marks; Trajectory (`#trayectoria`) shared-axis `2018→2026` two-lane Gantt chart + compact 1-line 7-row professional list + 4-column academic hairline strip (including UNLP Diseño Multimedial UX & sensor-mat game); Process (`#proceso`) open-canvas linear 21-day non-overlapping Gantt bounded by hairlines (zero outer card) with unpinned scroll-scrubbed playhead, and under it the active phase: takeaway + a 3-line log of what the phase produces + the `ProcessMiniApp` (BondiMDP built in miniature in step with the playhead) + open-canvas honest `GitHubActivity` heatmap (`variant="embedded"`); Who Does The Work (`#quien`) band on the footer's subtle `.drafting-grid` with a 4-frame 35mm dark celluloid `FilmStrip` (`1A`–`4A`, sprocket holes, Caveat grease-pencil notes and hand-drawn selection mark in `--marker`, sliding open on hover/focus and horizontal scroll-snap on mobile), human copy + 2 links (`Bici por la costa`, `Mardelplata.dev`), right-hand drafting-grid `Ficha` spec sheet (mono green labels, dotted leaders, live ART clock) and a small `o preguntale a Nico` link that opens the floating Ask Nico panel (§7); Single Contact closer (`#contacto`) in one single card with left-accented live message preview (supporting prefilled assistant questions), name, role and city + interactive `TimezoneComparator` chip (`En Mar del Plata son las HH:MM` with 24-hour shared-hours bars) in the hairline-separated right column (zero nested boxes); Footer `BrandConstruction` band (`● fn` drawn as a technical drawing on an 80/16px accent-tinted drafting grid, plus specimen and spec sheet panels resting on the grid) above the 3-column link index | Founders, clients, CTOs, collaborators | Static SSR + GPU CSS 3D deck + viewport-gated video loops + live/snapshot `/api/github` + interactive BondiMDP freshness control & process playhead + WebGPU/lexical browser AI assistant (`Preguntale a Nico`, inline & `⌘K`) + live ART clock & timezone overlap |
| `/proyectos` | SEO index of all 6 published products + archive (`CollectionPage` + `ItemList`) | Search engines, deep browsers | Static |
| `/proyectos/[slug]` | 6 statically generated case studies in 8/4 desktop grid with full-bleed hero/gallery figures, sticky metadata sidebar, `Article` + `about` + `BreadcrumbList` JSON-LD, and Urbanist `next/og` `opengraph-image.tsx` | Search engines, evaluators | Static SSG + `next/og` |
| `/about` | SEO entity profile (`ProfilePage` + `Person` `@id`) with portrait, breadcrumbs, internal links to all 6 `/proyectos/[slug]`, and unified Mar del Plata NAP | Search engines, background evaluators | Static |
| `/cv` | Interactive searchable CV + printable A4 PDF (`ProfilePage`) | Hiring teams, recruiters, PDF export | Client search highlight (`/` shortcut, `Enter`/`Shift+Enter`, `Esc`), share/copy feedback, `@media print` A4 mode |
| `/links` | Mobile-first profile hub (`520px`), `noindex, follow`, excluded from sitemap | Visitors from LinkedIn/X/QR bios | Static |
| `/contact` | Direct channels (LinkedIn & X primary, email tertiary), copy-email button, unified NAP (`ContactPage`) | Prospective collaborators | Interactive copy confirmation |
| `/privacy` | Transparent privacy & analytics disclosure | Visitors, compliance | Static |
| `/cursos/peba` | Unindexed (`noindex`) reception card for PEBa course with `<BrandMark />`, hairline `<dl>`, and unified `<Button>` CTAs | Mar del Plata course students | Client-computed live/next Tuesday status |
| `*` (`/not-found`) | Friendly 404 with single automatic Next.js `noindex` meta tag, primary "Volver al inicio" CTA first, 4 full-bleed project preview cards, and Spanish route/crawler links | Mistyped links, agents | Static |

Every route exists in Spanish (root, default) and English (`/en`, `/en/projects/[slug]`); see §14. All core routes (`/`, `/proyectos`, `/proyectos/[slug]`, `/about`, `/cv`, `/links`, `/contact`, `/privacy` and their `/en` twins) also serve markdown twins via `proxy.ts` when `Accept: text/markdown` is requested (`scripts/sync-markdown.mjs` → `lib/markdown-docs.ts`, sources `content/*.md` and `content/en/*.md`). Sitemap routes use real git commit timestamps per route (`scripts/generate-lastmod.mjs` → `lib/lastmod.ts`).

## 2. Brand gesture

- **Wordmark `● fn` (`components/ui/brand-mark.tsx`):** exact match to `dotphin.vercel.app` (footer "Built by ● fn": 15px text, `size-2` 8px dot, `gap-1` 4px). Expressed in em so every size keeps it: dot `0.533em` (`size-[0.5333em]`, `bg-current`, monochrome `--ink-primary`), gap `0.267em`, lowercase `fn` in **Urbanist 600**, `tracking-normal` (no negative tracking), dot centered on the line box via `items-center`. Sizes: `sm` 15px, `md` 18px (nav), `lg` 28px, `display` `clamp(96px,16vw,208px)` (footer). Never a large green dot or Bricolage 800, and never redraw it by hand: `SiteHeader`, mobile nav `Dialog.Title`, and `/cursos/peba` use the component. The footer shows the mark as a construction drawing instead (see Footer construction band). `public/favicon.svg` uses the same proportions with `fn` outlined to paths from `lib/fonts/Urbanist-SemiBold.ttf` (SVG favicons cannot load web fonts); `opengraph-image.tsx` files use 32px/17px/8.5px and 30px/16px/8px.
- **Editorial numbering (`01 /` .. `05 /`)** in `Geist Mono` uppercase (`12px`, `--ink-muted`) anchoring each Home section.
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
- **Accent discipline:** Reserve `--accent-fill` for actions and active states. The `● fn` wordmark stays monochrome `--ink-primary`. Section indices use `--ink-muted`. Stack logos stay monochrome `--ink-secondary` shifting to `--ink-primary` + `--accent-fill` indicator when active.
- **Film strip tokens (`#quien`):** `--film`, `--film-perf`, `--film-print`, `--marker` — always a dark physical 35mm celluloid object across both light and dark themes, with bright amber edge numbering (`1A`–`4A`, contrast > 10:1) and emerald hand-drawn marker notes (`--marker` on `--film/90`).
- **Never used:** secondary lavender/purple accents, multi-color gradient backgrounds, pure-black shadows on warm paper, gradient veils overlapping interactive links/chips.

## 4. Type and numbers

Matches `dotphin.vercel.app` verbatim — loaded via `next/font/google` in `app/layout.tsx` (and bundled as static TTFs in `lib/fonts/Urbanist-*.ttf` for offline-deterministic `next/og` rendering):

- **Primary Face (`--font-sans` & `--font-display`):** **Urbanist** variable (`400, 500, 600, 700`). One unified geometric typeface across headings, body, UI, buttons, and the `● fn` wordmark (Bricolage Grotesque is retired).
  - **Hero H1:** `clamp(2.75rem, 5.6vw, 4.75rem)` (`76px` at 1440, `44px` at 390), `font-bold` (`700`), `leading-[1.02]`, `tracking-[-0.035em]`.
  - **Section H2:** `clamp(2rem, 3.6vw, 3rem)` (`32px–48px`), `font-bold` (`700`), `leading-[1.06]`, `tracking-[-0.03em]`.
  - **Card H3:** `1.375rem` (`22px`), `font-bold` (`700`), `leading-[1.15]`, `tracking-[-0.02em]`.
  - **Lead / Hero subtitle:** `18px` (`text-lg`), `font-normal` (`400`), `leading-[1.5]`, `--ink-secondary`.
  - **Body & Card descriptions:** `15px–16px`, `font-normal` (`400`), `leading-[1.45–1.55]`, `--ink-secondary`, `max-w-[62ch]`, `text-wrap: pretty`. Card descriptions stay to **1 crisp line** (`<= 68` chars).
  - **Buttons & Brand Mark:** `font-semibold` (`600`), `tracking-[-0.01em]`.
  - **Meta / Kicker / Date:** `12px` (`text-xs`), `font-medium` (`500`), `--ink-muted` — clear contrast step below title (`22px/700`) and description (`15px/400`).
- **Mono (`--font-mono`):** **Geist Mono** variable — budgeted strictly to section indices (`01 /`..`05 /`), Gantt/GitHub axis ticks, date ranges, `×n` counters, coordinates, and technical codes.
- **Hand (`--font-hand`):** **Caveat 600** (`next/font`, `preload: false`) — budgeted to two places: the grease-pencil notes on the `#quien` contact strip (`nico`, `la costa`, `comunidad`, `yo`), `22px`, `--marker`, rotated `-4deg`, legible on any photo through the `.marker-note` dark halo (never a pill or box behind it); and the pencil sketch of the Proceso mini app (phase 01), `18px`, `--ink-secondary` with the two problem questions in `--accent-ink`. Never used for UI, headings or body.
- **Hard floor:** no readable text below `12px` (`0.75rem`), enforced in `dotfn-audit.json` (`minText: 12`).
- **Numbers:** every metric, count, and date uses `.tabular-nums`.

### Footer construction band (`components/sections/brand-construction.tsx`)

- **What it is:** the `● fn` mark presented as drafting work, in Nicolás's own voice and numbers. Left: title panel (`Construcción · ● fn`, "Un punto, dos letras.", the one real design rationale: the dot radius equals the gap to the glyph origin, both 267/1000 em). Right: `Espécimen` panel (filled mark with ASC / X / BASE guides) and `Ficha` (`<dl>` with dotted leaders: typeface, weight, tracking, case, dot, gap, dot axis, unit). Center: outline drawing with 28 square vertex markers, dashed baseline / x-height / dot-axis / glyph-origin guides, height (762) and width (1672) dimensions, and the `r 267` + `267` callout.
- **Geometry is generated, never hand-drawn:** `lib/brand-geometry.ts` holds the `fn` outline, vertices and metrics extracted from `lib/fonts/Urbanist-SemiBold.ttf` (1000 units/em, baseline at 0). Regenerate it if the font file changes.
- **Grid:** `.drafting-grid` (80px major / 16px minor) with `--grid-major`, `--grid-minor`, `--grid-guide` (accent hue at low alpha, per theme). The inner container width is `round(down, 100%, 80px)` and the grid layer starts at a multiple of 80px from its left/top, so panel edges land on major rules.
- **Panels rest on the grid, never nest:** `GridPanel` = opaque `--surface-canvas` fill + `border-l border-t` in `--grid-major`, square corners, heights in multiples of 80px (`h-40`, `min-h-[400px]`). Nothing boxed inside a panel; rows inside `Ficha` are dotted leaders, not boxes. The drawing sits directly on the grid with no panel.
- **Labels:** dimension labels are HTML overlays (`font-mono` 12px, `--accent-ink`, canvas background to break the dimension line) positioned by percentage of the viewBox, so they never scale below 12px with the SVG.
- **Motion:** `data-state` = `static` (SSR, reduced motion, or band already on screen) → `armed` (hidden, set only when the band is below the fold) → `drawn` on 30% intersection. Solid strokes draw in over 1400ms `--ease-editorial` with per-element `--d` delays; dashed guides fade instead (never put `pathLength` on a dashed line, it rescales the dash pattern).

## 5. Space, shape, depth & zero nested boxes

- **Hard Rule — Zero Nested Boxes (Nada de cuadrados dentro de cuadrados):** never place a bordered card, rounded frame, or padded bezel inside another bordered card or container. Controls floated over card media (e.g. the BondiMDP `En vivo · 4 min` / `Aviso · 18 min` radiogroup) are sibling chips with `gap-2`, each with its own surface; never wrap them in a bordered tray that contains filled chips.
  - **Full-bleed media on cards:** images, videos, and editorial SVG diagrams inside `ProjectCard`, case-study figures, and 404 preview cards sit edge-to-edge (`overflow-hidden` on the outer card, zero `p-2` wrapper, zero inner `rounded-[12px]` frame), separated from the text body by a single `border-b border-[var(--hairline)]`.
  - **Open canvas vs single card:** use either one outer container with hairline internal dividers (`border-l`, `border-t`, `divide-y` using `var(--hairline)` — e.g. `#contacto` right column, PEBa metadata `<dl>`, mobile dialog sheet) OR place elements directly on canvas paper (`#stack`, `#trayectoria`, `#proceso` 21-day Gantt, footer construction band). Never stack boxes inside boxes.
  - **Depictions are the exception:** the Proceso mini app (`components/sections/process-mini-app.tsx`) is one card on the open canvas that draws another product (BondiMDP); the blocks inside it are that product's UI, styled by fidelity (`data-fi`), not dotfn cards. Its own palette lives in `--bondi-*` tokens, fixed in both themes like the film strip. Never reuse those tokens or that nesting outside the depiction.
  - **Single boundary method per seam:** never combine `.registration-marks` with `border` on the same element.
- **Spacing scale:** strict `4px` grid (`0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 112, 144`), enforced in `dotfn-audit.json`. Avoid `6px`/`10px`/`14px` padding/margin/gap values.
- **Single-padding section rhythm (`app/globals.css`):** every section applies `padding-top: var(--section-y)` and `padding-bottom: 0` (except `#contacto`, which adds `padding-bottom: var(--section-y)`).
  - `--section-y`: `80px` (mobile) / `112px` (`sm`) / `144px` (`lg`).
  - `--section-y-tight`: `48px` (mobile) / `64px` (`sm`) / `80px` (`lg`).
- **Grid alignment:** 12-column grid inside `1160px` container (`24px` gutter). Hero `7/5` (`lg`); Contact `7/5` (`lg`); Case studies `8/4` (`lg`) with sticky meta sidebar.
- **Linear mathematical Gantt axes:** Both `Journey` (`2018→2026`, `totalYears = 9`) and `Focus` (`1..21` days) position axis ticks, vertical hairlines, and bars from the exact same coordinate equation (`|bar.left - tick.left| <= 2px`, zero overlapping consecutive bars).
- **Real photos:** stored once in `public/assets/` as WebP (1600px wide, q80, metadata stripped) and served through `next/image`, which negotiates AVIF/WebP (`images.formats` in `next.config.ts`). Inside a card, photos are full-bleed media that inherit the card radius, never framed thumbnails. Alts describe the scene and name Nicolás by a visible trait ("de barba, al centro"); never name other people without confirmation. Projects with a photo instead of a screenshot set `imageAlt` in `data/projects.json`. **No photo repeats on the landing:** the Hackathon card in Trabajo uses the team selfie (Nicolás visible); pitch, team-working and demo photos live on `/proyectos/hackathon-cursor-mdp` (selfie as hero, 1 wide + 2-up gallery).
- **Radii (tight, concentric, never zero on interactive surfaces):** Nicolás rejected the old 14/20px scale as too round. `--radius-xs: 6px` chips, tags, status badges, small tiles, link focus rings, and media inset inside a padded card; `--radius-sm: 8px` every button, input, icon toggle, segmented control and nav item (active indicator included); `--radius-md: 10px` cards and card-like surfaces (project, contact, stats, case-study figures, CV sheet, grouped lists); `--radius-lg: 12px` sheets and dialogs only; `--radius-pill: 999px` only for 2px indicator bars; `rounded-full` only for dots and avatars. Full-bleed media inside a card inherits the card radius through `overflow-hidden` (no own radius). Media inset inside a padded card uses `outer - padding`, floored at `--radius-xs`. Never hard-code a radius in px or use Tailwind's `rounded-lg/xl/2xl`; always a token. Exception: drafting panels in the footer construction band are square on purpose (they read as cells of the grid, not cards).
- **Tactile material without drop shadows:** Static cards use `.card-material` + `1px solid var(--border-subtle)`. `--shadow-float` and `--surface-glass` are reserved strictly for floating chrome (`SiteHeader`, `CVToolbar`, BondiMDP segmented control, mobile `Dialog`, and the Ask Nico pill and panel).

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
- **3 signature motion moments:** (1) Hero 3D product deck (pre-blur 48×30 WebP halo, borderless 3×24px bar rail, WCAG 2.2.2 pause/play + `focus-within` pause), (2) Process unpinned scroll-scrubbed linear 21-day Gantt playhead (`desktop >= 1024px` only, zero `pin-spacer` inflation) driving the BondiMDP mini app: the scrub starts when the whole mini app is on screen (`#process-mini-app` `bottom bottom-=24`) and ends while the Producción row is still visible (`#process-tracks` `bottom top+=140`); each phase gets an equal share of the scroll (the playhead still moves linearly across that phase's days) split into 4 steps. Fidelity ramp, one block set: pencil sketch wiped in (`clip-path`, `--dur-editorial`) → dashed wireframe → neutral Figma UI with an `ArrivalRow` selection → real components replacing neutral ones on navy → live (bus on the route via SVG `animateMotion`, only without reduced motion). Clicking or arrowing to a phase plays its 4 steps 320ms apart; reduced motion and touch (no scrub) show each phase complete. Blocks cross-fade `opacity`/`transform` on `--dur-base`; the log lines under the takeaway appear with steps 2–4 and only show real data (22.893 usuarios, 133.694 sesiones, LCP 1,94 s), (3) Footer construction band draw-in (strokes draw via `stroke-dashoffset` on `pathLength=1`, vertices pop, labels fade; armed only when the band starts below the fold, static under reduced motion).
- **Contact strip (`#quien`):** frames tucked behind `1A` slide open with `transform` (`440ms` `--ease-editorial`) on hover, `focus-within` or the `Fijar abierto` toggle; the chosen frame gets a hand-drawn `.selection-mark` drawn on with `stroke-dashoffset` (`pathLength=1`), like a photographer marking a contact sheet. Mobile is a horizontal `scroll-snap` strip. Under reduced motion the strip renders open and the mark appears without drawing.
- **Ask Nico ⌘K palette (`components/assistant/ask-nico.tsx`, pattern measured on akilastudio.com's ⌘K):** one modal (Radix `Dialog`), `w-[min(580px,100vw-32px)]`, `16dvh` from the top, `--radius-lg`, 8px inner padding, `--shadow-float`; overlay 45% ink + 6px blur. Motion: opacity `--dur-micro` + transform `--dur-base` (`translateY(-8px) scale(.96)` → none), both `--ease-out` (the reference's exact `cubic-bezier(.22,1,.36,1)`), origin top center; closes on `--dur-micro`. Under 640px it is a bottom sheet rising 24px. Structure: one 48px input well (`● fn` left, `esc` right, focus shown as a 1px `--border-control` inset ring, never an outline box) → tabs `Comandos` / `Conversación (n)` + `Nueva conversación` → list or chat → footer with `↑ ↓ Mover · ↵ Ejecutar`, model status and `● fn`. Commands: Empezar (LinkedIn, DM en X), Ir a (6 sections + Proyectos, CV, Sobre mí), Herramientas (Comparar horarios opens the #contacto comparator via `#horarios`, Copiar email, Cambiar idioma, Modo claro/oscuro). Rows are 40px (44px touch), `--radius-sm`, selected = `--surface-subtle` fill, Lucide 16px icons (Simple Icons for LinkedIn/X). Typing filters live (labels + bilingual keywords); text that reads like a question, or matches nothing, puts `Preguntarle a Nico: “…”` first. Answers appear in the Conversación tab: user bubble right, Nico (photo) left, word-by-word `.stream-word` reveal (blur 5px → 0 + 2px rise, `--dur-base`, 18ms stagger, never replayed on reopen), source chips, handoff on the latest answer only, scroll follows the latest turn.
- **Conversation memory:** every turn is kept in `sessionStorage` (`dotfn:ask-nico:v1`, last 20, try/catch) across closing the palette, navigating and reloading, until `Nueva conversación` or the tab closes. Follow-ups (`¿y…`, `and…`, `it`, `eso`) are retrieved with the anchor question (0.7 combined + 0.3 own score, the entry that just answered weighs 0.85) and the previous Q/A goes to the model as a prior turn; questions without a connective keep their own ranking, so off-topic text never inherits the previous topic.
- **Talk before retrieval (Ask Nico):** greetings, thanks, goodbyes, "¿quién sos? / ¿sos una IA? / ¿y vos?", "¿qué puedo preguntarte? / contame algo" and a bare "Nico" are answered by `detectSmallTalk` before any search, with a short reply in the site voice (third person about Nico, rioplatense or plain English), three clickable follow-up questions (none after a goodbye) and no source chips. Never let a one-word message reach the index: "hola" once landed on Tarifas because one-word question variants ("Presupuesto", "Pricing") acted as magnets, so `qa.json` questions are full sentences only. In the palette, small talk ranks the "Preguntarle a Nico" row first so ↵ asks instead of running a command ("hi" is inside "hire").
- **Ask back instead of guessing:** when the best match is weak (< 0.6) and the question is short or two topics tie (within 0.02 semantic, 0.05 lexical), reply "¿Sobre cuál de estas querés saber?" with 2–3 full questions from distinct sections as buttons. A random chunk is worse than a question. Gray-zone matches backed by a strong keyword hit are promoted (`rescueWithKeywords`); task requests (traducí, escribí código, receta, tarea) are refused like off-topic.
- **Model answers are verified:** LFM2 may combine up to three chunks and must not repeat the previous answer, but its text is shown only if `isGrounded` backs it with the sources; otherwise the curated answer is shown. The eval (`scripts/eval-assistant.mjs`, 100 cases incl. small talk and clarify) must keep retrieval 100%, refusals 15/15 per language and system pass ≥ 22/23 before changing thresholds or prompts.
- **Lenis smooth scroll:** `lerp: 0.12` on desktop, skipped under `prefers-reduced-motion: reduce`.
- **Web Audio (`lib/sound.ts`):** Opt-in tactile cues (**OFF by default**, toggle in `SiteFooter`).

## 7. Navigation, Unified Buttons & Iconography

- **Skip link:** `<a href="#main">Saltar al contenido</a>` / `Skip to content` is the first focusable element inside `<body>` (`components/document-shell.tsx`).
- **Language switch (`components/ui/locale-switch.tsx`):** `ES` / `EN` as two crawlable `<Link hrefLang>` items with the same sliding `MOTION_SPRING.snap` pill as the nav (raised surface + `--border-subtle`, `--radius-sm`, no tray around it). Placed in the header right group from `sm`, in the mobile menu sheet (`Idioma` / `Language` row), in the footer signature bar next to `Sonido`, and in the CV toolbar (`sm`+) with a mobile copy at the top of the CV sheet. Each instance passes a unique `id` so pills never share a `layoutId`.
- **Sticky `SiteHeader`:**
  - Left: `<BrandMark size="md" />` (`● fn`).
  - Center: scroll-spy anchor nav on `/` (`Trabajo`, `Stack`, `Trayectoria`, `Proceso`, `Quién`, `Contacto`); route links on SEO subpages.
  - Right: `AskNicoHeaderPill` (avatar + `Preguntale a Nico` / `Ask Nico` + `⌘K`, `lg` and up only; mobile reaches the assistant through the floating pill and the menu entry) + `ThemeToggle` + `"LinkedIn ↗"` `<Button variant="primary" size="sm">` on desktop (same unified button radius, NOT pill), `ThemeToggle` + `Menu` on mobile.
- **Unified Button Language (`components/ui/button.tsx`):**
  - **One single radius everywhere:** `rounded-[var(--radius-sm)]` (`8px`) for `primary`, `secondary`, `ghost`, and `iconOnly` buttons (`--radius-xs` for `link`). Pill buttons (`shape="pill"`) are forbidden.
  - **One typeface & weight:** Urbanist `font-semibold` (`600`), `tracking-[-0.01em]`.
  - **Strict height ladder:** `sm` = `44px` mobile / `36px` desktop (`h-11 lg:h-9 px-3 text-sm`), `md` = `44px` (`h-11 px-4 text-sm`), `lg` = `48px` (`h-12 px-5 text-[15px]`). Never override heights, radii, or fonts ad-hoc on `<Button>` consumers; never author raw `<button>`/`<a>` CTAs outside `components/ui/button.tsx`.
  - **Bounded variants:** `primary` (Signal Emerald fill), `secondary` (raised surface + `--border-control`), `ghost` (transparent → `--surface-subtle` hover), `link` (inline text action).
- **Iconography (100% Lucide + Simple Icons only for absent brand marks):**
  - Every UI icon comes from `lucide-react` with uniform `strokeWidth={1.75}` and strict context sizes `{14, 16, 20}` (`14` inline links/chips/metadata, `16` buttons/rows/nav/controls, `20` mobile menu trigger/close). Zero custom hand-rolled UI SVGs, zero Unicode arrows/triangles (`→`, `↓`, `▸`) used as UI icons.
  - Brand marks removed from `lucide-react` v1.x (`GithubIcon`, `LinkedInIcon`, `XIcon` in `components/icons.tsx` and stack marks in `data/tool-logos.ts`) use verbatim **Simple Icons** monochrome `24×24` filled paths at matching optical sizes (`14`/`16`/`20`).
  - Arrow convention: `ArrowRight` in-page navigation, `ArrowUpRight` external link, `ArrowDown` same-page anchor jump.

- **Two surfaces, one conversation (akila pattern):** the centered ⌘K palette (commands + ask; ⌘K / Ctrl K, header button, mobile menu) and the corner chat panel that grows from the floating pill (pill and the `#quien` link; a bottom sheet under 640px). Both render the same `messages` from one `AssistantProvider`: a question asked in one appears in the other, and `Nueva conversación` clears both. Opening one always closes the other; never both open. An answer stays on the surface where it was asked (Preguntarle a Nico inside the palette answers in the palette's Conversación tab). Never add a third chat surface, popover or inline assistant block.
- **Corner panel (`AskNicoDock`, Ask Feder pattern):** `w-[380px]`, `h-[min(520px,100dvh-120px)]`, `--radius-lg`, `--shadow-float`, stacked 12px above the pill; `transform-origin: bottom right`, closed `opacity 0 · translateY(8px) scale(.96)` → open `none`, opacity `--dur-base` + transform `--dur-editorial`, both `--ease-out`. Header: photo, name, `Beta` chip, `Nueva conversación` (icon) and close; source line; conversation (same `Turn` rows as the palette: bubble, word-by-word reveal, chips, handoff on the latest); suggestion carousel; input with its own draft (never shares a half-typed query with the palette); model status. The pill morphs into the panel's round close button (label `max-width` → 0, photo ↔ `×`). Escape, `×`, the pill or the mobile backdrop close it and focus returns to the pill.
- **Ask Nico doors (one floating element, ever):** the floating pill bottom right (`AskNicoDock`, rendered once by `DocumentShell` with the palette) opens the corner panel: 48px, `rounded-full`, inverted ink fill (`--ink-primary` / `--surface-canvas`), Nico's photo + name, `--shadow-float` plus a 4px `--hairline` ring. It is the single sanctioned pill-shaped button: Nicolás asked for the Ask Feder pattern explicitly; every other button keeps `--radius-sm`. `AskNicoHeaderPill` (unified `secondary` button, `lg`+, label from `xl`) and `⌘K` / `Ctrl K` open the palette on Comandos; the mobile menu entry opens the palette on Conversación; the small `o preguntale a Nico` link under the `#quien` Ficha opens the corner panel. No inline assistant block and no invitation copy inside `#quien`. Never add a second floating element. The pill steps aside (fade + 12px drop, no pointer events) while any `[data-dock-avoid]` element (hero rail with the Pause control, footer signature bar) is in the bottom 96px of the viewport. Model prefetch happens only on intent: hover/focus of a door, opening the palette, or `⌘K`; mobile and low-power devices stay in light (curated, 0 MB) mode.

## 8. States, Focus, Keyboard & Touch

- `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 3px; }` explicitly enforced on every interactive element including nav and footer links.
- **Hover vocabulary (`app/globals.css`, "Hover vocabulary"):** Nicolás found the old hovers poor (almost all were `hover:text-…`). Every hover now changes shape, not only color, uses tokens, applies only with a fine pointer (`@media (hover: hover) and (pointer: fine)`, Tailwind's `hover:` already does), and `:focus-visible` gets the same cue on top of the focus ring. One treatment per kind of control:
  - **Arrows travel where they lead:** any `a`/`button` moves its Lucide `arrow-right` (→ `--hover-nudge` 3px), `arrow-up-right` (↗ 2.25px each axis) or `arrow-down` (↓) on `--dur-micro`. Global rule; never add per-callsite `group-hover:translate-*` again.
  - **Primary button:** `--accent-fill-hov` + arrow. **Secondary:** `--accent-ink` border and text + `--surface-subtle` fill + arrow. **Ghost / nav items / palette tabs:** `--surface-subtle` fill, a lighter version of the active pill (active keeps `--surface-raised` + border). **Interactive chip:** accent border + subtle fill.
  - **Text links (`Button variant="link"`, footer, inline):** `.link-underline`, a 1px underline at 4px offset that fades from transparent to `currentColor`.
  - **Cards (`ProjectCard`):** `.hover-lift`, 2px up (`--hover-lift`) on `--dur-base`, `--border-strong`, `--card-highlight` + `--shadow-hover` (warm, softer than `--shadow-float`; cards lift, chrome floats); also on `:has(:focus-visible)`; no lift under reduced motion. Media keeps its 1.02 zoom and `Ver caso` reveal.
  - **List rows (Trayectoria, stack products):** `.hover-row`, `--surface-subtle` fill + a 2px `--accent-fill` bar growing from the center at the left edge (`data-hover` when JS links the row to its Gantt bar).
  - **Process phases:** half-strength tint (`--accent-soft` 50% over `--surface-raised`) + `--accent-border`; the selected phase keeps the full `--accent-soft` + `--accent-fill` border, so hover never looks selected.
- **Tab stop budget (`<= 70` stops on `/` at 1440):**
  - Hero 3D deck cards carry `tabIndex={-1}` (rail + caption + pause provide full keyboard control).
  - Project cards carry `<= 3` Tab stops each (`tabIndex={-1}` on media link, semantic `<h3><Link>` keyboard target, plus Web/GitHub).
  - Stack layers use WAI-ARIA `role="toolbar"` roving `tabIndex` (1 Tab stop for all 15 tools).
  - Journey carries `<= 2` Tab stops (1 link to `/cv` + Graciela Soria link).
- Touch targets (`< 1024px`): `>= 44×44px` (`min-h-11`, `min-w-11` including short footer links). Pointer viewports: `>= 24px`.
- `ExpandableGrid` remains mounted via `.disclosure-body` (`inert` when closed) and moves focus to the first revealed card's `h3` on expand.
- `GitHubActivity`: 26 weeks with `0` horizontal overflow on `< 640px`; OKLCH skeleton shimmer → `En vivo`, `Snapshot`, or `Sin datos` (no number).

## 9. Writing, Imagery, Repetition Caps & Brand Assets

- Río de la Plata Spanish (`vos`: *escribime*, *hablemos*, *podés*, *tenés*, *mirá*).
- English carries the same voice, not a literal translation: dry, direct, first person, builder verbs (*design, build, ship*), contractions allowed (*I'm*, *Let's talk*). Keep proper names and Spanish-only terms as they are (`Forward Deployed`, `Proyecto Destacado Mar del Dev`, `Tecnicatura Universitaria en Programación` in parentheses after the English degree name).
- **Zero em-dashes (`—`):** never use `—` in visible copy, strings, markdown twins, or `aria-label`s; use `.`, `:`, `,`, `·`, or `–` for date/day spans.
- **Concise hierarchy:** card descriptions stay to **1 line** (`<= 68` chars); avoid self-narrating subtitles under headings when the title + UI already explain the section; keep secondary facts (press outlets, full award category names, co-author details) in chips and case studies rather than repeating extra meta lines on cards.
- **Repetition caps on `/` (tell once, never echo):**
  - `"¿Tenés un"` pitch: **1** (`#contacto` only).
  - `"Disponible"` availability chip: **≤ 2** (Hero + Contact).
  - `"Hablemos por LinkedIn"` primary CTA: **≤ 3** (Hero + Contact; header has compact `"LinkedIn ↗"`).
  - `"22,9k"` BondiMDP proof figure: **≤ 3** (Hero 24px stat + `ImpactStrip`).
  - `"ATiCMA"` award mention on `/`: **≤ 2** (BondiMDP chip + Mardelplata.dev tile).
  - `"<6h"` Hackathon speed figure: **≤ 1** visible on initial load (`ImpactStrip` only).
  - Any product screenshot: **≤ 2** on `/` (Hero deck + Project card).
- **Never publish unconfirmed facts:** items awaiting confirmation from Nicolás stay `visible: false` with `TODO(nicolas)`.
- **Grupo Becon placement rule:** appears only in `#trayectoria` and `/cv` (plus JSON-LD `worksFor`), never in Hero or meta descriptions.
- **Zero raw PNGs downloaded on `/`:** Hero halos use 48×30 WebP (`public/assets/halo/*.webp`); `<video>` elements omit `poster` because `<Image>` underneath renders optimized WebP.

## 10. Reusable UI Component System (`components/ui/*`)

Always import from `components/ui/*` (`BrandMark`, `Button`, `Chip`, `InteractiveChip`, `ExpandableGrid`, `ExpandableItem`, `SectionHeader`, `StatItem`, `CtaBlock`, `ProjectCard`, `LogoItem`) and motion tokens from `lib/motion.ts`. Never author ad-hoc buttons, brand logos, chips, section headers, or spring stiffness values inside sections.

## 11. Rejected on sight

- **Bricolage Grotesque & oversized green dot `●fn`:** rejected directly by Nicolás in favor of `dotphin.vercel.app`'s exact **Urbanist** typeface and small monochrome centered `● fn` wordmark (`Urbanist 600`).
- **Nested boxes (cuadrados dentro de cuadrados):** bordered cards containing another bordered frame/bezel/grid (e.g. boxed footer signature, `p-2` + `rounded-[12px]` card media bezels, boxed `#contacto` preview & `<aside>` card, boxed `#proceso` wrapper around phase bars, boxed icon tiles inside `.grouped-list`). Always full-bleed inside cards or open-canvas with hairlines.
- **Inconsistent button shapes & overrides:** mixing pill buttons in nav/projects with rectangular buttons in hero/contact, or overriding heights (`min-h-14`), radii, and fonts (`font-mono`) per callsite. Every button comes from `components/ui/button.tsx` with one radius (`--radius-sm`), Urbanist `600`, and `sm`/`md`/`lg` heights.
- **Mixed or hand-rolled UI icons:** custom SVGs with mismatched `strokeWidth="2"`, missing `strokeWidth={1.75}` on Lucide icons, or Unicode glyphs (`→`, `▸`) used as UI icons. Use `lucide-react` (`strokeWidth={1.75}`, sizes `{14, 16, 20}`) and Simple Icons monochrome paths strictly for brands absent from Lucide.
- **Verbose cards & redundant metadata lines:** multi-line card paragraphs and extra press/award/role meta lines duplicating what chips and case studies already show. Keep card descriptions to 1 crisp line with high visual contrast (`22px/700` title > `15px/400` desc > `12px/500` meta).
- **Duplicate closers, floating LinkedIn pills, gradient veils over card links, raw PNG halos/posters, and synthetic GitHub fallbacks:** all permanently removed.

## 12. Known traps

- **WCAG 1.4.11 control contrast:** always use `--border-control` on bordered controls and inputs (and on borderless 3×24px rail indicator bars so they pass ≥ 3:1 against canvas without outer boxes).
- **SVG contrast on `--logo-tile-bg`:** never use `var(--ink-primary)` inside `--logo-tile-bg` tiles; use fixed charcoal `oklch(0.200 0.012 75)`.
- **Next.js 16 `not-found.tsx` duplicate robots meta:** Next.js emits `<meta name="robots" content="noindex">` automatically for `not-found.tsx`; never also set `metadata.robots` there.
- **Next.js 16 `next/og` fonts:** Satori supports `.ttf`/`.otf`/`.woff` (not `.woff2`); load bundled static `.ttf` files (`lib/fonts/Urbanist-*.ttf`) via `lib/og-fonts.ts` so `pnpm build` works offline with exact brand typography.
- **Next.js 16 async `params` & `proxy.ts`:** dynamic pages and `opengraph-image.tsx` receive `params: Promise<{ slug: string }>`.
- **Spacing audit scale:** avoid `p-1.5` (`6px`), `p-2.5` (`10px`), `gap-1.5` (`6px`), `gap-3.5` (`14px`) — stay strictly on multiples of `4px`.

## 13. Still open (`TODO(nicolas)`)

Items explicitly flagged in code with `TODO(nicolas)` awaiting confirmation from Nicolás:
1. Real photos / media still pending confirmation: UNLP sensor-mat video/photo (`#trayectoria`), custom coast photo replacing the Unsplash reference in `#quien` (`Foto: Unsplash`).
2. Google Search Console property verification method: DNS vs `metadata.verification.google` (`lib/site.ts`).
3. Additional "en uso" screenshots for BondiMDP, dotfn-macroblank, and hackathon case studies (`app/proyectos/[slug]/page.tsx`).
4. Public city confirmation: currently unified to `Mar del Plata, Argentina` (`lib/site.ts`, `hero.tsx`, `site-footer.tsx`, `contact.tsx`, `about/page.tsx`, `data/life.json`).
5. PEBa teaching ("IA para Emprendedores"): kept `visible: false` in `data/life.json` (live only at `/cursos/peba`) until confirmed.
6. Grupo Becon logo: vector SVG or 2× PNG replacement for current JPG (`components/logos/journey-logos.tsx`).
7. Copy confirmation for Trayectoria heading (`"Producto, diseño y código"` in `components/sections/journey.tsx`).

## 14. Languages (i18n)

- **Routing (best SEO for an existing Spanish site):** Spanish stays at the root so every indexed URL keeps its address; English lives under `/en` with localized segments (`/en/projects/bondimdp`). Pages render from `app/[lang]/*`; `proxy.ts` rewrites root paths to `/es/...`, maps `/en/projects` → `/en/proyectos`, and 308s `/es/*` and `/en/proyectos/*` to the one public URL. `localizePath()` / `parseLocalePath()` in `lib/i18n/config.ts` are the only way to build or read a localized href: never hand-write `/en/...`.
- **Section ids are shared by both languages** (`#trabajo`, `#proceso`, `#contacto`...) so the switch keeps the visitor on the same section; only labels change.
- **Detection:** on the first HTML visit without the `dotfn-lang` cookie, `Accept-Language` decides; an English reader gets one 307 to the `/en` twin and the cookie is set either way. Bots, RSC/prefetch requests and non-document requests are never redirected. A saved `en` choice redirects only entry visits (`Sec-Fetch-Site` not `same-origin`). The switch writes the cookie before navigating.
- **Switch transition:** pill slides (`snap` spring), `main` + footer fade out on `--dur-micro` (`html.lang-leaving`), the other language fades/settles in on `--dur-base` `--ease-editorial` (`html.lang-entering`, set by `LocaleProvider`). Nothing animates under reduced motion.
- **Copy lives next to the component** as `COPY = { es, en }` read with `useLocale()` (client) or `await getLocale()` (server, `next/root-params`). Data lives in `data/*.json` (Spanish source) mirrored field by field in `data/en/*.json`; `lib/content.ts` picks the locale.
- **Same data, same period, local format:** numbers keep their value and period in both languages and only change separators (`22,9k` / `22.9k`, `22.893` / `22,893`, `1,94 s` / `1.94 s`). `pnpm check:i18n` (run in `prebuild`) fails the build when structure or any number drifts between `data/*.json` ↔ `data/en/*.json`, `content/*.md` ↔ `content/en/*.md`, or the assistant answers.
- **SEO per language:** `pageMetadata({ locale, ... })` emits canonical per language, `hreflang` `es` / `en` / `x-default` (Spanish), `og:locale` + alternate, its own title and description per language. The sitemap lists each page twice with `xhtml:link` alternates. JSON-LD carries `inLanguage` and localized URLs; `Person` and `WebSite` keep one `@id` across languages. `/llms.txt` (es) and `/en/llms.txt`, `site.webmanifest` and `site.en.webmanifest`, and OG images under `/opengraph-image` and `/en/opengraph-image`.
- **404:** unmatched URLs render `app/global-not-found.tsx` (same `DocumentShell` + `NotFoundView`, language from the `x-dotfn-locale` header set by the proxy). Next 16 cannot server-render a `not-found.tsx` under a dynamic root layout (it ships an empty `__next_error__` shell), so never rely on in-page `notFound()` for user-facing 404s; keep `dynamicParams = false` and let unmatched paths fall through.
- **Spanish-only surfaces:** `/cursos/peba` (municipal course taught in Spanish) has no English version; the proxy sends `/en/cursos/*` to the Spanish page and its metadata uses `locales: ['es']`.
- **Ask Nico / Preguntale a Nico:** UI copy follows the site language; answers follow the question (`detectLang(query, siteLang)`: the site language wins unless the question is clearly in the other one). Source chips use the site language and localized hrefs.

## 15. Before calling it done

Run `pnpm typecheck && pnpm lint && pnpm build`, start a production server on a separate port (never killing `localhost:3456`), run `dotfn-audit` across all routes in both languages (`/` and `/en` twins) at `390x844`, `1024x768`, and `1440x900` (light & dark, normal & `prefers-reduced-motion: reduce`) verifying 0 hard faults, and visually inspect screenshots in both themes (including hero, project card, footer wordmark, and buttons at `1440x900` dark).

When the assistant changes (answers, thresholds, prompts, `qa.json`), also run `node scripts/eval-assistant.mjs` (add `--models onnx-community/LFM2-350M-ONNX --dtype q4` when the prompt or grounding changes) and drive "hola", an ambiguous word ("web") and a follow-up in both surfaces and both languages.
