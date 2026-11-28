---
name: dotfn-design
description: Project design system for dotfn.dev. Load before touching any screen or component, choosing any color, spacing, typography, radius, or motion value, adding a dependency, or calling any UI change finished. When this skill disagrees with dotfn-taste, this skill wins.
---

# dotfn.dev Design System — Product Engineer's Workshop

Source of truth for every screen, component, and token in `dotfn.dev`. Derived from `app/globals.css`, the multi-project visual brief across Nicolás Jiménez's ecosystem (`dotfn.dev`, `BondiMDP`, `lumus-control`, `brewmenu`, `dotwatcher`, `dotfn-library`), and enforced in `dotfn-audit.json`.

## 1. Surfaces

| Route | Purpose | Audience | States |
|---|---|---|---|
| `/` | Conversion-first visual portfolio home: italic-accent Hero + real-product 3D CSS perspective gallery (`HeroProductDeck`) + Nico's face, immediate 2×2 visual project mockups (with looping video previews for `dotphin` & `dotfn-macroblank` + expandable full catalog), Simple Icons tool logo marquee, visual day-timeline process (`Día 1–21`), big-number impact proof, live GitHub activity + Human-in-the-Loop, concise Trayectoria (only Home placement of Grupo Becon), strong quick-form Contact closer + floating/sticky mobile CTA | Founders, clients, CTOs, collaborators | Static SSR + GPU CSS 3D real-product stack (`perspective: 1850px`, zero WebGL dependency) + viewport-gated video loops + client `/api/github` + interactive BondiMDP freshness toggle & day-timeline |
| `/about` | Technical essay (`680px`) + grouped NAP table | People evaluating background & product craft | Static |
| `/cv` | Interactive searchable CV + printable A4 PDF | Hiring teams, recruiters, PDF export | Client search highlight (`/` shortcut, `Enter`/`Shift+Enter`, `Esc`), share/copy feedback, `@media print` A4 mode |
| `/links` | Mobile-first profile hub (`520px`) with grouped rows | Visitors from LinkedIn/X/QR bios | Static |
| `/contact` | Direct channels, copy-email button, NAP | Prospective collaborators | Interactive copy confirmation |
| `/privacy` | Transparent privacy & analytics disclosure | Visitors, compliance | Static |
| `/cursos/peba` | Unindexed (`noindex`) reception card for PEBa course | Mar del Plata course students | Client-computed live/next Tuesday status |
| `*` (`/not-found`) | Friendly 404 with routes + crawler links | Mistyped links, agents | Static |

All core routes (`/`, `/about`, `/cv`, `/links`, `/contact`, `/privacy`) also serve markdown twins via `proxy.ts` when `Accept: text/markdown` is requested.

## 2. Brand gesture

- **Wordmark `●fn`:** a solid Signal Emerald dot (`--accent-fill`) paired with bold `fn` in `Bricolage Grotesque 800`. Lives in `SiteHeader`, `SiteFooter`, and `/cursos/peba`.
- **Editorial numbering (`01 /` .. `05 /`)** in `JetBrains Mono` uppercase (`12px`) anchoring each Home section.
- **Honest live telemetry:** status pills always pair an icon with a label (`En vivo`, `Cacheado`, `Escaneando…`, `Dato sin actualizar`) — never a decorative pulsing dot without real state.

## 3. Color

Every color resolves to an OKLCH CSS custom property in `app/globals.css`. Raw hex or RGB values are forbidden inside components (exception: `@media print` which targets physical ink on white paper).

- **Light (`:root, [data-theme="light"]` — Warm Stone Paper, hue 82°/75°):**
  - Surfaces: `--surface-canvas`, `--surface-raised`, `--surface-subtle`, `--surface-glass`
  - Ink: `--ink-primary` (15.96:1), `--ink-secondary` (7.74:1), `--ink-muted` (≥ 5.2:1)
  - Borders: `--border-subtle`, `--border-strong`, `--border-control` (≥ 3:1 WCAG 1.4.11 on controls/inputs), `--hairline`
  - Primary accent (**Signal Emerald**, hue 158°): `--accent-fill` / `--accent-fill-hov` + `--accent-on-fill` (≥ 5.1:1), `--accent-ink` (≥ 6.2:1 on canvas, ≥ 5.7:1 on `--accent-soft`), `--accent-soft`, `--accent-border`
  - Secondary semantic highlight (**Warm Amber**, hue 68°–78°): `--warm-ink`, `--warm-soft`, `--warm-border` — reserved strictly for editorial badges (`Caso de Éxito`, `Hackathon`) and search highlights; never competes with primary CTAs.
- **Dark (`[data-theme="dark"]` — Warm Obsidian, hue 75°):**
  - Same semantic roles calibrated in OKLCH; primary/secondary/muted inks and accents exceed AA/AAA across every surface.
- **Never used:** secondary lavender/purple accents, multi-color gradient backgrounds, Gruvbox `#b57614` print residues.

## 4. Type and numbers

Loaded via `next/font/google` in `app/layout.tsx`:
- **Display (`--font-display`):** `Bricolage Grotesque` (`600, 700, 800`) — headings only, `text-wrap: balance`.
- **Body & UI (`--font-sans`):** `Inter` variable with OpenType `'cv01' 1, 'cv05' 1, 'cv11' 1` for unambiguous glyphs — running text `16px` (`15px` dense CV), `max-w-[62ch]`, `text-wrap: pretty`.
- **Mono (`--font-mono`):** `JetBrains Mono` (`400, 500, 600, 700`) — section indices, dates, metrics, stack tags, code.
- **Hard floor:** no readable text below `12px` (`0.75rem`), enforced in `dotfn-audit.json` (`minText: 12`).
- **Numbers:** every metric, count, and date uses `.tabular-nums` (`font-variant-numeric: tabular-nums`).

## 5. Space, shape, depth

- **Spacing scale:** strict `4px` grid (`0, 4, 8, 12, 16, 20, 24, 28, 32, 40, 48, 56, 64, 72, 80, 96, 112`), enforced in `dotfn-audit.json`. Avoid `6px`/`10px`/`14px` margin/padding/gap values.
- **Containers:** Home `1160px`, `/about`/`/contact`/`/privacy` `680px`, `/cv` `780px`, `/links` `520px`.
- **Concentric radii (`inner = outer - padding`):** `--radius-xs: 6px`, `--radius-sm: 10px`, `--radius-md: 14px`, `--radius-lg: 20px`, `--radius-pill: 999px`.
- **Depth, texture & glass discipline:**
  - Static cards on the page have **no `box-shadow`** — separation comes from `--surface-raised` + `1px solid var(--border-subtle)`.
  - **Workshop textures (pure CSS + inline SVG, 0 KB network):** page canvas carries subtle `feTurbulence` paper/obsidian grain (`--bg-grain`, `3.2%` light / `4.5%` dark) + `24px` architectural dot matrix (`--bg-dots`, ~`6%` opacity); interactive 3D/workshop stages carry `.surface-grid-subtle` (`28px` hairline grid). Stripped cleanly in `@media print`.
  - `--shadow-float` and `backdrop-filter` (`--surface-glass`) are reserved strictly for floating chrome (`SiteHeader`, `CVToolbar`, `FloatingContactCTA`, mobile `Dialog`). Zero glass on content cards.
  - Grouped lists (`.grouped-list` / `.grouped-row`) use `1px` inset hairlines (`left: 16px; right: 16px`).

## 6. Motion, 3D & Micro-audio

Creative-developer craft is part of `dotfn.dev`'s identity — every motion layer has a strict job, never overlapping runtimes or animating as wallpaper.

### Curves & Durations (Motion Token System — `app/globals.css` + `lib/motion.ts`)
- **CSS easing:**
  - `--ease-out`: `cubic-bezier(0.22, 1, 0.36, 1)` — microinteractions (buttons, chips, cards, links), spotlight fade, dialogs, directional View Transitions.
  - `--ease-editorial`: `cubic-bezier(0.2, 0.9, 0.3, 1)` — step-rail disclosures, expandable grids, image hover scale.
  - `--ease-tactile`: `cubic-bezier(0.3, 0.7, 0.3, 1)` — tactile switches and controls.
  - `--ease-spring`: `cubic-bezier(0.34, 1.32, 0.64, 1)` — subtle spring micro-settles.
- **Durations:**
  - `--dur-instant: 100ms` (`active:scale-[0.98]`)
  - `--dur-micro: 160ms` (120–200 ms tier: hover/focus/active/disabled on buttons, chips, links, cards, icon crossfades in `ThemeToggle`/`SoundToggle`/`CopyEmailButton`, toast notifications)
  - `--dur-base: 260ms` (tabs, spotlight fade, Radix Dialog open/close via `.dialog-overlay`/`.dialog-sheet`, chevron rotation)
  - `--dur-layout: 360ms` / `--dur-editorial: 440ms` (250–440 ms layout tier: `ExpandableGrid` smooth `height: 0 ↔ auto` disclosure with `70ms` staggered `ExpandableItem` fade/lift/blur-to-sharp + `notifyLayoutSettled()` refreshing Lenis & ScrollTrigger, scoped `.theme-transitioning` 280 ms dark↔light color glide)
- **Motion JS tokens (`lib/motion.ts`):** `MOTION_DUR`, `MOTION_EASE`, `MOTION_SPRING` (`snappy`, `tactile`, `deck`) consumed directly inside `components/ui/*` so interactive transitions never rely on ad-hoc inline numbers.
- **GSAP defaults:** `power3.out` (`0.55s`–`0.75s`) for section/card entrances, `power2.out` (`0.45s`–`1.05s`) for chips and tabular metric count-ups, `scrub: 0.35`–`0.4` for scroll-linked rails and parallax.
- **Motion springs:**
  - Navigation & step-rail `layoutId` indicators: `{ type: "spring", stiffness: 420, damping: 36, mass: 0.9 }`.
  - Magnetic primary CTAs (`Magnetic`, fine pointers only, max `±6px`): `{ stiffness: 260, damping: 20, mass: 0.5 }`.
- **Lenis smooth scroll:** `lerp: 0.12`, `smoothWheel: true`, `wheelMultiplier: 0.95`, driven by `gsap.ticker` (`lagSmoothing(0)`) and bridged directly to `ScrollTrigger.update`.

### When to use each library
| Layer | Use for | Never use for |
|---|---|---|
| **CSS transitions & keyframes** | Hover/focus states, `active:scale-[0.98]`, `.spotlight-card` radial sheen, OKLCH shimmer, `grid-template-rows` disclosures, View Transition animations | Scroll-linked scrubbing or 3D |
| **Motion for React (`LazyMotion` + `m`)** | Shared-layout spring pills (`nav-active-pill`, `method-active-bar`), `AnimatePresence` stage swaps (`Focus`), `Magnetic` CTA spring pull | Page-wide scroll triggers or WebGL |
| **GSAP + ScrollTrigger (`@gsap/react`)** | Scroll-choreographed reveals (`Projects`, `CurrentFocus`, `Contact`), BondiMDP image scrub parallax & metric count-up, desktop pinned/scrubbed Step-Rail (`Focus`), scrubbed vertical rail & milestone tracking (`Journey`) | Simple CSS hover transitions or hiding LCP headings before hydration |
| **Lenis** | Smooth wheel scroll on desktop synced to GSAP ticker + smooth same-page anchor navigation | Touch-only scroll hijacking or `prefers-reduced-motion: reduce` |
| **GPU CSS 3D + Motion springs (`HeroProductDeck`)** | Unboxed diagonal 3D real-product deck (`perspective: 1850px`, `preserve-3d`) showcasing 5 shipped UI screens (`BondiMDP`, `dotfn-macroblank`, `dotphin`, `lumus-control`, `brewmenu`) with `Hero3DStack`-style hover lift, pointer parallax + specular sheen, chromatic bounce-light halo, scroll-linked un-tilt handoff into `#proyectos`, and zero WebGL/`CARGANDO…` dependency | Abstract decorative 3D primitives or blocking WebGL canvases |
| **React 19 `<ViewTransition>` + CSS** | Directional route transitions (`nav-forward` / `nav-back`, `translateX` + `opacity`, `150ms` out / `280ms` in, zero `blur()`) | Heavy layout reflows |
| **Web Audio (`lib/sound.ts`)** | Opt-in synthesized tactile cues (**OFF by default**, persisted in `localStorage`, zero audio assets): soft tick, mechanical click, two-note confirmation blip | Autoplay audio or unrequested background loops |

### Hard performance & accessibility rules
- **LCP & zero-WebGL resilience:** Hero `<h1>` and the front `BondiMDP` screen (`priority`) render immediately at `opacity: 1` in SSR HTML with zero `CARGANDO…` state and zero WebGL context dependency (identical crisp output in Safari, Chrome, mobile, and embedded webviews with zero CLS).
- **Mobile budget:** `HeroProductDeck` scales smoothly to `78%` viewport width with compact 3D offsets (`overflow-x-clip`), `Focus` Step-Rail never pins on `< 1024px`, and deck autoplay pauses via `IntersectionObserver` once scrolled out of viewport.
- **Reduced motion (`prefers-reduced-motion: reduce`):**
  - `HeroProductDeck` renders as a static sculptural 3D fan — zero autoplay, zero pointer tilt, zero scroll scrub, instant tab switching.
  - Lenis is never instantiated.
  - All GSAP animations and ScrollTrigger pins live inside `gsap.matchMedia('(prefers-reduced-motion: no-preference)')` so nothing hides, pins, or tweens.
  - `MotionConfig reducedMotion="user"`, CSS `@media (prefers-reduced-motion: reduce)` clamps all transitions/animations/view-transitions, and `GitHubActivity` skips the 900ms radar sweep.
- **Signature interaction retained:** `GitHubActivity` 900ms radar sweep (40ms ticks) on viewport entry.

## 7. Navigation & Conversion Hierarchy

- **Persistent sticky `SiteHeader`** (`●fn`, `Proyectos`, `Sobre mí`, `CV`, `Links`, `Contacto`, `SoundToggle` [opt-in, off by default], `ThemeToggle`, plus a persistent solid Signal Emerald `Hablemos →` CTA on desktop and drawer-bottom `Escribime · <24h` CTA on mobile).
- **Floating / Sticky Contact CTA (`FloatingContactCTA`):** appears after scrolling past the Hero (`> 320px`) and auto-hides via `IntersectionObserver` once `#contacto` enters the viewport (desktop: bottom-right floating pill with Nico's mini portrait; mobile `< md`: sticky bottom bar with `Hablemos · <24h`). Never duplicates `#contacto` and never traps keyboard focus when hidden (`aria-hidden` + `tabIndex={-1}`).
- **Contact CTA honesty & visual weight:** the primary Signal Emerald CTA (`Hablemos` / `Escribime` / `Escribime por LinkedIn`) carries the highest visual weight on every view and never promises a fake calendar booking (`Agendar llamada` is retired). `#contacto` leads with 1-tap intent chips (`Tengo un proyecto`, `Quiero contratarte`, `Solo saludar`) + side-by-side LinkedIn (clipboard copy + toast) & prefilled X DM (`recipient_id=2050586767380643840`) primary buttons, with Email (copy + prefilled `mailto:`), CV, and GitHub cleanly positioned in the secondary bar.
- Mobile (`< md`): Radix `@radix-ui/react-dialog` sheet with focus trap, `Escape` close, `.grouped-list` rows (`min-h-14`), and full-width primary CTA.
- `/cv` replaces `SiteHeader` with sticky `CVToolbar` (back link, search input, result nav, Print/PDF, Share, `ThemeToggle`), hidden in `@media print`.

## 8. States

- `GitHubActivity`: OKLCH directional shimmer skeleton (`105deg`, `1.55s`) while loading → `En vivo` (icon + accent pill) when GitHub API returns live data → `Cacheado` (icon + neutral pill) on fallback or missing token.
- `CopyEmailButton` and `CVToolbar` share button: inline `"¡Copiado!"` confirmation for 2s with `aria-live="polite"`.
- `BondiMDP` preview: interactive toggle between `GPS en vivo` and `Dato sin actualizar` illustrating the product's core UX decision.

## 9. Focus, keyboard, touch

- `:focus-visible { outline: 2px solid var(--focus-ring); outline-offset: 3px; }` across every interactive element.
- Touch targets (`< 1024px`): `>= 44×44px` (`min-h-11`, `min-w-11` on icon buttons). Pointer viewports: `>= 36px` (`>= 24px` hard floor).
- Search input in `CVToolbar` uses `text-base` (`16px`) on mobile to prevent iOS Safari auto-zoom. Zoom is never locked.

## 10. Writing, Imagery & Brand Assets

- Río de la Plata Spanish (`vos`: *escribime*, *hablemos*, *podés*, *tenés*).
- **Conversion-first brevity:** max 1–2 lines per text block on marketing surfaces; every block pushes toward inspecting a project or contacting Nicolás. Never write essays where a large visual mockup, metric, or timeline communicates faster.
- **Grupo Becon placement rule:** current employment at Grupo Becon appears **only** in `05 / Trayectoria` and `/cv` (plus structured JSON-LD `worksFor`) — never in the Hero, meta descriptions, or prominent headers.
- **Founder portrait (`/contact-profile.jpg`):** rendered via `next/image` alongside the Hero trust strip and the Contact closer (`"Hablá directo conmigo · Respondo en menos de 24 h"`) and mini avatar in `FloatingContactCTA`.
- **Tool logos (`ToolLogos`):** authentic Simple Icons SVG paths (`data/tool-logos.ts`, zero invented icons) resting monochrome (`--ink-muted`) and shifting to brand hue on hover (monochrome brands shift to `--ink-primary` so contrast holds across light & dark). Marquee pauses on hover and degrades to a static centered flex-wrap grid under `prefers-reduced-motion: reduce`.
- **Trayectoria institutional & brand logos (`components/logos/journey-logos.tsx`):** `05 / Trayectoria` pairs its scrubbed emerald rail with an animated sticky Logo Stage (desktop) and inline 32px badges (mobile + desktop) featuring real recovered emblems: `Grupo Becon` (`/assets/grupo-becon-logo.jpg`), `BondiMDP` (`/assets/bondimdp-icono.jpg`), `●fn` (`DotfnEmblem` for Productos propios), `UTN` (`UtnLogo` exact SVG), `UNLP · Facultad de Artes` (`FdaLogo` Multimedial `#8e3aad` & Audiovisuales `#c62828`), and `UNLP · Facultad de Informática` (`/assets/logo-facultada-de-informatica.svg`).
- Copy in `data/*.json` and `content/*.md` is the source of truth.

## 11. Reusable UI Component System (`components/ui/*`)

Never write ad-hoc button, chip, section-header, stat, CTA-band, project-card, or logo-container classes inside sections or pages. Every interactive or repeated visual primitive imports from `components/ui/*`:

| Component | Path | Variants & Sizes | When to use |
|---|---|---|---|
| **`Button`** | `components/ui/button.tsx` (`components/button.tsx` re-export) | `variant`: `'primary' \| 'secondary' \| 'ghost' \| 'link'` · `size`: `'sm' \| 'md' \| 'lg'` · `shape`: `'default' \| 'pill'` · `iconOnly` · `active` · `magnetic` · `href` | `primary`: single main conversion action per view (`Hablemos`, `Escribime por LinkedIn`, `Curriculum Vitae`). `secondary`: supporting actions, `Mandame un DM en X`, bordered icon toggles (`iconOnly`), `CopyEmailButton`, `CVToolbar` actions, Akila-style `shape="pill"` expanders. `ghost`: low-emphasis inline controls (e.g. search clear). `link`: inline navigation (`Web ↗`, `GitHub ↗`, `@dotfn`, `Abrir email`). Enforces `min-h-11` touch floor on `< lg`, `--border-control` on bordered controls, `--dur-micro` transitions, and `disabled` state automatically. |
| **`Chip` / `InteractiveChip`** | `components/ui/chip.tsx` | `variant`: `'neutral' \| 'accent' \| 'warm'` · `shape`: `'tag' \| 'pill'` · `size`: `'sm' \| 'md'` · `selected` (interactive) | `Chip` (`shape="tag"` for tech stacks, `shape="pill"` for live status/badges). `InteractiveChip`: selectable 1-tap intent buttons (`Tengo un proyecto`, `Quiero contratarte`, `Solo saludar`) with `aria-pressed`, `min-h-11 lg:min-h-9`, and `--dur-micro` transitions. |
| **`ExpandableGrid` / `ExpandableItem`** | `components/ui/expandable-grid.tsx` | `open`, `onSettled`, `index` | Smooth `height: 0 ↔ auto` disclosure (`--dur-editorial`) with `70ms` staggered fade/lift/blur-to-sharp item reveals and automatic `notifyLayoutSettled()` refresh for Lenis & ScrollTrigger (short opacity fade only under reduced motion). |
| **`SectionHeader`** | `components/ui/section-header.tsx` | `size`: `'default' \| 'compact'` · `index`, `title`, `description`, `action` | Every numbered Home section (`01 / Proyectos` through `05 / Trayectoria`). Enforces uniform `12px` mono uppercase accent index, display `<h2>` scale, and split action baseline. |
| **`StatItem`** | `components/ui/stat-item.tsx` | `variant`: `'inline' \| 'compact' \| 'card'` | `inline`: Hero proof strip (`21k+ usuarios en BondiMDP`). `compact`: `<dl>` telemetry strip inside `ProjectCard`. `card`: `ImpactProof` 4-column metric tiles with GSAP count-up hooks. |
| **`CtaBlock`** | `components/ui/cta-block.tsx` | `kicker`, `title`, `description`, `actions` | Editorial conversion band between major showcase sections (e.g. under `Trabajo seleccionado`) featuring top emerald accent bar, availability kicker, display headline, and primary + secondary `Button` pair. |
| **`ProjectCard`** | `components/ui/project-card.tsx` | `project`, `freshnessDemo`, `onFreshnessChange`, `animateAttr` | Equal-height (`h-full`) 2-column showcase cards combining concentric bezel media/video stage, `Chip`, `StatItem`, and `Button variant="link"`. |
| **`LogoItem`** | `components/ui/logo-item.tsx` | `variant`: `'marquee' \| 'badge' \| 'stage'` | `marquee`: monochrome-to-brand Simple Icons items in `ToolLogos`. `badge`: `32×32` inline emblems in `Trayectoria`. `stage`: `96×96` spotlight emblem frame in desktop `Etapa en foco`. |

## 12. Rejected on sight

- **Blurred ambient blobs and multi-layer hero gradients:** decoration for its own sake; replaced by clean warm paper/obsidian surfaces and typographic hierarchy.
- **Four 500px 3D flip cards with stock illustrations (`Focus`):** hid real content behind clicks and repeated identical cards; replaced by the editorial Step-Rail.
- **Infinite 3-row logo marquee (`CurrentFocus`) and external devicon CDN calls:** motion as wallpaper + runtime CDN dependency; replaced by a quiet, grouped tool matrix.
- **Motion as wallpaper (generic fade-ups on every element without choreography, hiding LCP headlines before hydration, or un-gated WebGL/video loops):** creative-developer motion must have clear cause-and-effect, zero CLS, and strict `prefers-reduced-motion` shutdown. Marquee is used exclusively for the real Simple Icons production-stack bar (`ToolLogos`) with static reduced-motion fallback — never for generic 3-row devicon CDN wallpaper.
- **Gruvbox print colors (`#b57614`, `#d5c4a1`):** legacy drift from old `DESIGN.md`; replaced by clean charcoal + printed emerald `#006636`.
- **Hover-only tooltips on mobile (`/links`):** inaccessible on touch devices; replaced by readable grouped rows.

## 13. Known traps

- **WCAG 1.4.11 control contrast:** `--border-subtle` is too light for icon-only buttons and inputs. Always use `--border-control` on bordered interactive controls so they clear `>= 3:1` against both canvas and raised surfaces.
- **Dimming inactive tabs/steps with `opacity`:** breaks WCAG AA contrast checks. Always dim inactive items via `--ink-muted` (which is calibrated to `>= 5.2:1`), never via `opacity`.
- **Next.js 16 `proxy.ts`:** replaces `middleware.ts`. Markdown twins are bundled via `pnpm sync:markdown` into `lib/markdown-docs.ts` (gitignored, regenerated in `predev`/`prebuild`).

## 14. Confirmed product decisions

All five open decisions from the visual brief were confirmed by Nicolás:
1. **Default theme on first visit:** follows `prefers-color-scheme` via `next-themes` (`defaultTheme="system"`, light Warm Stone Paper fallback) with manual toggle.
2. **Primary accent:** Signal Emerald with Warm Amber strictly for editorial badges (`Caso de Éxito`, `Hackathon`).
3. **Body typeface:** `Inter` Variable (`cv01, cv05, cv11`) + `tabular-nums`, paired with `Bricolage Grotesque` display and `JetBrains Mono`.
4. **Opt-in micro-audio & creative-developer motion:** Three.js (`@react-three/fiber` + `@react-three/drei`) hero sculpture, GSAP + ScrollTrigger choreography, Lenis smooth scroll (`lerp: 0.12`), and opt-in synthesized Web Audio (**off by default**, toggled in `SiteHeader`) are active across the site, all strictly gated by `prefers-reduced-motion`.
5. **Hero & Contact positioning:** Hero leads with the Forward Deployed Full Stack Engineer positioning (`italic` Signal Emerald accent keyword), concise 1-line subhead, magnetic primary Contact CTA, Nico's portrait + proof strip, and the interactive Three.js 3D workshop stack — with zero Grupo Becon callout (Becon lives strictly in `Trayectoria` and `/cv`). Contact closes with Nico's portrait, quick 1-sentence message form (`mailto:`), copy-email button, and `<24 h` promise.
6. **Projects showcase:** Visual-first 2×2 grid immediately below Hero featuring `BondiMDP`, `dotfn-macroblank` (video loop), `dotphin` (video loop), and `lumus-control`, with expandable toggle for `brewmenu`, `Hackathon Cursor MdP`, and archive.

## 15. Still open

None — all visual brief decisions are settled and reflected in code.

## 16. Before calling it done

Run `pnpm typecheck && pnpm lint && pnpm build`, then run `dotfn-audit` against the production build (`pnpm start`) using `dotfn-audit.json` across `/`, `/about`, `/cv`, `/links` at `390x844` and `1440x900` (both light and dark themes), and visually inspect every generated screenshot. Also verify `/cv` print preview (`⌘P` → A4) and `Accept: text/markdown` responses.
