---
name: dotfn-design
description: Project design system for dotfn.dev. Load before touching any screen or component, choosing any color, spacing, typography, radius, or motion value, adding a dependency, or calling any UI change finished. When this skill disagrees with dotfn-taste, this skill wins.
---

# dotfn.dev Design System — Product Engineer's Workshop

Source of truth for every screen, component, and token in `dotfn.dev`. Derived from `app/globals.css`, `lib/motion.ts`, `lib/routes.ts`, the Round 1 deep-audit decisions, and enforced in `dotfn-audit.json`.

## 1. Surfaces

The landing (`/`) is the primary user journey containing all essential content with sticky anchor navigation and scroll-spy (`#inicio`, `#trabajo`, `#stack`, `#trayectoria`, `#proceso`, `#vida`, `#contacto`). Subpages exist primarily for SEO (Search Console, structured data, sitemap, internal linking) and direct sharing.

| Route | Purpose | Audience | States |
|---|---|---|---|
| `/` | Complete visual portfolio home: Hero (`#inicio`) with identity line + 76px display H1 + LinkedIn CTA + 3D CSS perspective `HeroProductDeck` (pre-blur WebP halo + WCAG 2.2.2 pause/play + interactive 5-segment progress rail); Work (`#trabajo`) 2×2 single-frame clickable cards + accessible `ExpandableGrid` + single typographic `ImpactStrip`; Production Stack (`#stack`) 4-layer index cross-highlighting 6 product thumbnails; Two-lane Trajectory (`#trayectoria`) Profesional & Académico over a 2018–2026 Gantt axis; Process (`#proceso`) pinned/scrubbed Gantt playhead + inline tool-logo sentence; Life (`#vida`) 6-tile editorial bento (Hackathon, Mar del Plata SVG coastline map, Macroblank, embedded 26-week `GitHubActivity` tile, Mardelplata.dev, UNLP Multimedial); unique intermediate `CtaBlock`; Contact closer (`#contacto`) with 1-tap intent chips + 50/50 LinkedIn/X; Signature Footer (`●fn` clip-path wordmark with drafting callouts) | Founders, clients, CTOs, collaborators | Static SSR + GPU CSS 3D deck + viewport-gated video loops + client `/api/github` + interactive BondiMDP freshness segmented control & process playhead |
| `/proyectos` | SEO index of all 6 published products + archive (`CollectionPage` + `ItemList`) | Search engines, deep browsers | Static |
| `/proyectos/[slug]` | 6 statically generated case studies (`bondimdp`, `dotfn-macroblank`, `dotphin`, `lumus-control`, `brewmenu`, `hackathon-cursor-mdp`) with `SoftwareApplication`/`CreativeWork` (+ `Event`), `BreadcrumbList`, dynamic `next/og` `opengraph-image.tsx`, and internal sibling links | Search engines, evaluators | Static SSG + `next/og` |
| `/about` | SEO entity profile (`ProfilePage` + `Person`) with portrait, breadcrumbs, internal links to all 6 `/proyectos/[slug]`, and unified Mar del Plata NAP | Search engines, background evaluators | Static |
| `/cv` | Interactive searchable CV + printable A4 PDF (`ProfilePage`) | Hiring teams, recruiters, PDF export | Client search highlight (`/` shortcut, `Enter`/`Shift+Enter`, `Esc`), share/copy feedback, `@media print` A4 mode |
| `/links` | Mobile-first profile hub (`520px`) with grouped rows and internal links | Visitors from LinkedIn/X/QR bios | Static |
| `/contact` | Direct channels (LinkedIn & X primary, email tertiary), copy-email button, unified NAP (`ContactPage`) | Prospective collaborators | Interactive copy confirmation |
| `/privacy` | Transparent privacy & analytics disclosure | Visitors, compliance | Static |
| `/cursos/peba` | Unindexed (`noindex`) reception card for PEBa course | Mar del Plata course students | Client-computed live/next Tuesday status |
| `*` (`/not-found`) | Friendly 404 with primary "Volver al inicio" CTA first, 4 project preview cards, and Spanish route/crawler links | Mistyped links, agents | Static |

All core routes (`/`, `/proyectos`, `/proyectos/[slug]`, `/about`, `/cv`, `/links`, `/contact`, `/privacy`) also serve markdown twins via `proxy.ts` when `Accept: text/markdown` is requested (generated into `lib/markdown-docs.ts` by `scripts/sync-markdown.mjs`).

## 2. Brand gesture

- **Wordmark `●fn`:** a solid Signal Emerald dot (`--accent-fill`) paired with bold `fn` in `Bricolage Grotesque 800`. Lives in `SiteHeader`, `FooterSignature` (giant drafting-spec reveal with `clip-path`), `DotfnEmblem`, and `/cursos/peba`.
- **Editorial numbering (`01 /` .. `05 /`)** in `JetBrains Mono` uppercase (`12px`, `--ink-muted`) anchoring each Home section.
- **Architectural registration marks (`.registration-marks`):** 10px corner L-brackets (`1px` `--border-strong`) reserved strictly for `CtaBlock`, Process (`#proceso`), and Contact (`#contacto`).
- **Honest live telemetry:** status pills always pair an icon with a label (`En vivo`, `Cacheado`, `Escaneando…`, `Sin actualizar`) — never a decorative pulsing dot without real state.

## 3. Color

Every color resolves to an OKLCH CSS custom property in `app/globals.css`. Raw hex or RGB values are forbidden inside components (exceptions: `@media print`, fixed brand emblems inside `--logo-tile-bg` where dark charcoal ink `oklch(0.200 0.012 75)` ensures contrast on warm-white tiles across both themes, and `next/og` image generation).

- **Light (`:root, [data-theme="light"]` — Warm Stone Paper, hue 82°/75°):**
  - Surfaces: `--surface-canvas`, `--surface-raised`, `--surface-subtle`, `--surface-glass`, `--logo-tile-bg` (`oklch(0.99 0.004 82)`)
  - Ink: `--ink-primary` (15.96:1), `--ink-secondary` (7.74:1), `--ink-muted` (≥ 5.2:1)
  - Borders: `--border-subtle`, `--border-strong`, `--border-control` (≥ 3:1 WCAG 1.4.11 on controls/inputs), `--hairline`
  - Primary accent (**Signal Emerald**, hue 158°): `--accent-fill` / `--accent-fill-hov` + `--accent-on-fill` (≥ 5.1:1), `--accent-ink` (≥ 6.2:1 on canvas, ≥ 5.7:1 on `--accent-soft`), `--accent-soft`, `--accent-border`
  - Secondary semantic highlight (**Warm Amber**, hue 68°–78°): `--warm-ink`, `--warm-soft`, `--warm-border` — reserved strictly for editorial badges (`Caso de Éxito`, `Hackathon`) and search highlights; never competes with primary CTAs.
- **Dark (`[data-theme="dark"]` — Warm Obsidian, hue 75°):**
  - Same semantic roles calibrated in OKLCH; primary/secondary/muted inks and accents exceed AA/AAA across every surface.
- **Accent discipline:** Reserve `--accent-fill` for actions and active states. Section indices (`01 / Trabajo`, etc.) use `--ink-muted`. Stack logos stay monochrome `--ink-secondary` shifting to `--ink-primary` + 2px `--accent-fill` underline when active (avoiding low-contrast brand pastels on paper).
- **Never used:** secondary lavender/purple accents, multi-color gradient backgrounds, pure-black shadows on warm paper (use warm ink `oklch(0.2 0.012 75 / α)`), Gruvbox `#b57614` print residues.

## 4. Type and numbers

Loaded via `next/font/google` in `app/layout.tsx`:
- **Display (`--font-display`):** `Bricolage Grotesque` (`600, 700, 800`) — headings only, `text-wrap: balance`, `hanging-punctuation: first`, `font-feature-settings: 'ss01' 1`.
  - Hero H1: `clamp(2.75rem, 5.4vw, 4.75rem)` (`76px` at 1440, `44px` at 390), `leading-[0.98]`, `tracking-[-0.045em]`, `font-extrabold`.
  - Section H2 cap: `clamp(2rem, 3.4vw, 3rem)` (strict max `48px` across the entire site), `leading-[1.04]`, `tracking-[-0.03em]`, `font-bold`.
  - Card H3: `1.375rem` (`22px`), `leading-[1.2]`, `tracking-[-0.015em]`, `font-bold`.
- **Body & UI (`--font-sans`):** `Inter` variable with OpenType `'cv01' 1, 'cv05' 1, 'cv11' 1` — running text `16px–17px` (`15px` dense CV), `max-w-[62ch]`, `text-wrap: pretty`. Technology chips use Inter `13px/500`, not Mono.
- **Mono (`--font-mono`):** `JetBrains Mono` (`400, 500, 600, 700`) — strictly budgeted to section indices, dates, metrics, coordinates/drafting callouts, and handles (target ≤ 70 Mono nodes on `/`). Uppercase + `tracking-[0.08em]` reserved for section indices only.
- **Hard floor:** no readable text below `12px` (`0.75rem`), enforced in `dotfn-audit.json` (`minText: 12`).
- **Numbers:** every metric, count, and date uses `.tabular-nums`. Thin/compact duration formatting (`<6h`, `<24 h`).

## 5. Space, shape, depth & 4-layer signature textures

- **Spacing scale:** strict `4px` grid (`0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 112, 144`), enforced in `dotfn-audit.json`. Avoid `6px`/`10px`/`14px` padding/margin/gap values.
- **Section rhythm tokens (`app/globals.css`):** strictly 2 values per breakpoint:
  - `--section-y`: `80px` (mobile) / `112px` (`sm`) / `144px` (`lg`) for major sections.
  - `--section-y-tight`: `48px` (mobile) / `64px` (`sm`) / `80px` (`lg`) for Hero, Stack, intermediate CTA band, and Footer.
- **Grid alignment:** 12-column grid inside `1160px` container (`24px` gutter). Hero uses `7/5` (`lg:col-span-7` / `lg:col-span-5`); Trayectoria uses `4/8` (`lg:col-span-4` / `lg:col-span-8`).
- **Concentric radii (`inner = outer - padding`):** `--radius-lg: 20px` card → `p-2` (`8px`) media frame → `rounded-[12px]` media (`20 - 8 = 12`) → `--radius-xs: 6px` inner chips. No nested bezels.
- **Tactile material without drop shadows:** Static cards use `.card-material` (`inset 0 1px 0 oklch(1 0 0 / 0.65)` light / `/ 0.05` dark) + `1px solid var(--border-subtle)`. `--shadow-float` and `--surface-glass` (`backdrop-filter`) are reserved strictly for floating chrome (`SiteHeader`, `CVToolbar`, `FloatingContactCTA`, BondiMDP segmented control, mobile `Dialog`).
- **4-Layer Signature Workshop Textures (pure CSS + inline SVG, 0 KB network, stripped in `@media print`):**
  1. **Monochrome live grain (`body::before`):** `feTurbulence fractalNoise` + `feColorMatrix saturate=0` + gamma `1.2` (`256px` tile), `mix-blend-mode: multiply` at `7%` light / `soft-light` at `10%` dark. Animates `transform: translate3d()` in 6 stepped positions (`0.75s steps(1) infinite`) **only** under `(prefers-reduced-motion: no-preference) and (pointer: fine)`; static otherwise.
  2. **Per-theme studio light (`body::after`):** warm top-left key light in light mode + emerald rim light in dark mode + subtle edge vignette.
  3. **Localized workshop grid & registration marks:** zero global dot-grid wallpaper. `.surface-grid-subtle` (`28px` hairlines) appears only on workbench stages (Hero deck stage, Process Gantt, Mar del Plata map / Hackathon poster, Footer signature). `.registration-marks` appear only on Process, intermediate CTA, and Contact.
  4. **Signature Footer (`FooterSignature`):** giant `●fn` wordmark with drafting callouts (`tracking −3,4 %`, `45°`, `oklch(0.51 0.135 158)`), revealed via `clip-path: inset(0 100% 0 0) → inset(0)` in `900ms var(--ease-editorial)` (static under reduced motion).

## 6. Motion & Micro-audio

Three named Motion springs in `lib/motion.ts` (hard cap: ≤ 3 `stiffness` configs repo-wide):
- `MOTION_SPRING.snap`: `{ stiffness: 420, damping: 36, mass: 0.9 }` — nav active pill, tabs.
- `MOTION_SPRING.lift`: `{ stiffness: 320, damping: 28, mass: 0.72 }` — Hero deck hover lift & card slots, magnetic CTA.
- `MOTION_SPRING.drift`: `{ stiffness: 130, damping: 24, mass: 0.75 }` — Hero deck pointer parallax & scroll damping.

GSAP defaults (`lib/motion.ts`):
- `GSAP_ENTER`: `{ y: 16, opacity: 0, duration: 0.6, ease: 'power3.out' }` — used for section **headings only** (never generic fade-and-rise on every card).
- `GSAP_STAGGER`: `0.06`.

CSS durations & easings (`app/globals.css` + `lib/motion.ts`):
- `--dur-instant: 100ms` (`active:scale-[0.98]` on every `Button`), `--dur-micro: 160ms`, `--dur-base: 260ms`, `--dur-layout: 360ms`, `--dur-editorial: 440ms`.
- Exits are always faster than entrances (`160ms` vs `260ms`).
- **3 signature motion moments:** (1) Hero 3D product deck (with pre-blur 48×30 WebP halo ≤ 250 B, WCAG 2.2.2 pause/play + `focus-within` pause, interactive 5-segment progress rail), (2) Process scrubbed Gantt playhead (`end: '+=120%'`, `scrub: 0.4`, desktop `>= 1024px` only), (3) Footer `●fn` `clip-path` reveal. Plus `GitHubActivity` 900ms radar sweep on viewport entry.
- **Lenis smooth scroll:** `lerp: 0.12` on desktop, synced to `gsap.ticker`, skipped completely under `prefers-reduced-motion: reduce`.
- **Web Audio (`lib/sound.ts`):** Opt-in synthesized tactile cues (**OFF by default**, toggle lives in `SiteFooter`).
- **Zero WebGL / Three.js:** `three`, `@react-three/fiber`, and `@react-three/drei` are removed.

## 7. Navigation, Iconography & Conversion Hierarchy

- **Skip link:** `<a href="#main">Saltar al contenido</a>` is the very first focusable element inside `<body>` (`app/layout.tsx`).
- **Sticky `SiteHeader`:**
  - On `/`: scroll-spy anchor nav (`Trabajo · Stack · Trayectoria · Proceso · Vida · Contacto`) using `aria-current="location"` (`IntersectionObserver` `rootMargin: '-40% 0px -55% 0px'`).
  - On subpages: route links (`Inicio · Proyectos · Sobre mí · CV · Links · Contacto`) using `aria-current="page"` strictly on matching routes.
  - Right controls: `ThemeToggle` + primary pill `"LinkedIn ↗"` CTA on desktop; `ThemeToggle` + `Menu` (2 icon buttons only) on mobile (`SoundToggle` lives in `SiteFooter`).
- **Floating CTA (`FloatingContactCTA`):** compact `44px` avatar + `"LinkedIn ↗"` pill shown **only** on wide desktop (`>= 1440px`) in the right canvas gutter outside the `1160px` container, hidden while `#inicio`, `#contacto`, or `#site-footer` are visible → 0 text intersections across 1440px and 390px.
- **Contact hierarchy:** Primary CTA everywhere is `"Hablemos por LinkedIn"` (never `"Agendar llamada"`). `#contacto` keeps 1-tap intent chips + live message preview + 50/50 LinkedIn & X buttons, with Email (copy + prefilled `mailto:`), CV, and GitHub in the secondary bar.
- **Iconography (Lucide):** standardized strictly to `{14, 16, 20}` (`14` in chips/compact links, `16` inline, `20` primary controls/channels) with `strokeWidth={1.75}`. Arrow convention: `→` in-page action, `↗` external link, `↓` anchor jump.

## 8. States, Focus, Keyboard & Touch

- `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 3px; }` explicitly enforced on every interactive element including nav and footer links.
- Touch targets (`< 1024px`): `>= 44×44px` (`min-h-11`, `min-w-11`). Pointer viewports: `>= 24px` (controls `>= 32px–36px`).
- `ExpandableGrid` remains mounted via `.disclosure-body` (`grid-template-rows`, `440ms`, `inert` when closed) so `aria-controls` always resolves; moves focus to the first revealed card's `h3` (`tabIndex={-1}`) on expand.
- `GitHubActivity`: shows last 26 weeks with 0 horizontal overflow on `< 640px` and in `variant="tile"`; OKLCH skeleton shimmer while loading → `En vivo` or `Cacheado`.
- `StatItem variant="compact"` places `<dt>` before `<dd>` in DOM order for valid HTML.

## 9. Writing, Imagery & Brand Assets

- Río de la Plata Spanish (`vos`: *escribime*, *hablemos*, *podés*, *tenés*, *mirá*).
- **Zero em-dashes (`—`):** never use `—` in visible copy, strings, markdown twins, or `aria-label`s; use `.`, `:`, `,`, or `·`.
- **No repeated proof numbers:** `"21k+"` appears at most twice on `/` (once in Hero rail, once in `ImpactStrip`).
- **Grupo Becon placement rule:** appears only in `#trayectoria` and `/cv` (plus JSON-LD `worksFor`), never in Hero or meta descriptions.
- **Hero halo assets (`public/assets/halo/*.webp`):** 48×30 pre-blurred WebP thumbnails (~100–250 B each), never raw PNGs in CSS `background-image`.
- **Trayectoria logos (`components/logos/journey-logos.tsx`):** 40×40px `LogoItem variant="badge"` on fixed warm-white `--logo-tile-bg` with dark charcoal ink for SVGs so contrast clears ≥ 3:1 in both themes.

## 10. Reusable UI Component System (`components/ui/*`)

Always import from `components/ui/*` (`Button`, `Chip`, `InteractiveChip`, `ExpandableGrid`, `ExpandableItem`, `SectionHeader`, `StatItem`, `CtaBlock`, `ProjectCard`, `LogoItem`) and motion tokens from `lib/motion.ts`. Never author ad-hoc buttons, chips, section headers, or spring stiffness values inside sections.

## 11. Rejected on sight

- **Raw PNGs as CSS `background-image` halos:** caused 3.3 MB download and hijacked LCP; replaced by 48×30 pre-blurred WebP assets in `public/assets/halo/`.
- **Infinite logo marquee (`ToolLogos`) & duplicate tool matrix (`CurrentFocus`):** failed reduced-motion wrapping and repeated the stack 3 times; replaced by the quiet 4-layer `StackIndex` + inline tool-logo sentence in `#proceso`.
- **Global dot-grid background & un-desaturated RGB grain:** replaced by the 4-layer monochrome grain + per-theme light + localized workshop grid + registration marks.
- **Stat-tile walls (`ImpactProof`):** repeated numbers already stated; replaced by a single typographic `ImpactStrip` inside `#trabajo`.
- **Nested bezels on `ProjectCard` & "Etapa en foco" 7-button selector in `Journey`:** violated single-border / concentric-radii discipline and inflated Tab stops; replaced by single-frame `20/12/6` cards and two-lane Gantt `Journey`.
- **Fake "Agendar llamada" CTA & floating bars overlapping scrolled content:** replaced by honest `"Hablemos por LinkedIn"` and right-gutter-only `FloatingContactCTA` on `>= 1440px`.
- **Three.js / WebGL hero dependencies & Gruvbox print colors:** removed cleanly.

## 12. Known traps

- **WCAG 1.4.11 control contrast:** always use `--border-control` on bordered controls and inputs.
- **SVG contrast on `--logo-tile-bg`:** never use `var(--ink-primary)` inside `--logo-tile-bg` tiles (it turns white on white in dark mode); use fixed charcoal `oklch(0.200 0.012 75)`.
- **Next.js 16 async `params` & `proxy.ts`:** dynamic pages and `opengraph-image.tsx` receive `params: Promise<{ slug: string }>`. Markdown twins live in `lib/markdown-docs.ts` (gitignored, regenerated in `predev`/`prebuild`).
- **Spacing audit scale:** avoid `p-1.5` (`6px`), `p-2.5` (`10px`), `gap-1.5` (`6px`), `gap-3.5` (`14px`) — stay strictly on multiples of `4px`.

## 13. Still open (`TODO(nicolas)`)

Items explicitly flagged in code with `TODO(nicolas)` awaiting confirmation from Nicolás:
1. Public city: currently unified to `Mar del Plata, Argentina` (`lib/site.ts`, `hero.tsx`, `site-footer.tsx`, `contact.tsx`, `about/page.tsx`, `life.json`).
2. `Mardelplata.dev` community: role, years, and real photo (`data/life.json`, `components/sections/life.tsx`).
3. Real photos for `#vida`: Hackathon Cursor MdP team photo, community photo, music/hobbies beyond Macroblank (`data/life.json`, `components/sections/life.tsx`).
4. PEBa teaching ("IA para Emprendedores"): kept hidden (`visible: false` in `data/life.json`, live only at `/cursos/peba`) until confirmed.
5. Grupo Becon logo: vector SVG or 2× PNG replacement for current JPG (`components/logos/journey-logos.tsx`).
6. Copy confirmation for Trayectoria heading (`"Producto, diseño y código"`).

## 14. Before calling it done

Run `pnpm typecheck && pnpm lint && pnpm build`, start a production server on a separate port (never killing `localhost:3456`), run `dotfn-audit` across all routes at `390x844`, `1024x768`, and `1440x900` (light & dark, normal & `prefers-reduced-motion: reduce`) verifying 0 hard faults, verify LCP/image weight, typography scale, Tab walk, 0 floating CTA overlaps, valid `sitemap-0.xml` and `robots.txt`, and visually inspect desktop & mobile full-page screenshots in both themes.
