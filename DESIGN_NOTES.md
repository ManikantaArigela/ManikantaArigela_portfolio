# Design notes — Manikanta Arigela portfolio

Working notes for the “Data in. Useful things out.” portfolio in this folder. They record the brief, the visual thesis and palette history, how the current **Superconscious** (V5) theme, the **Data, Expressed** (V6) presentation layer, the **Data, Alive** (V7) motion layer and the **V8** 3D/scroll layer work, measured contrast, what QA changed, and what remains unverified.

## 1. Design read

- **Subject.** Arigela Durga Sai Manikanta (“Manikanta Arigela”), an AI & Data Science undergraduate at KIET (Class of 2028), Junior Developer Intern at C4GT Hub @ KIET and former Data Analyst Intern at Bluestock. He builds across data pipelines, applied AI and full-stack interfaces.
- **Audience.** Recruiters and engineers scanning for evidence of real work: internships, shipped repositories, open-source pull requests, public coding profiles and a working method. They decide in the first screen whether to keep scrolling.
- **Site job.** Make the range legible quickly (“five builds, three layers”: data, logic, interface), let visitors *play* with honest, labelled sketches of how each build works, show verifiable public proof in more than one visual form, and make starting an email conversation one step away.
- **Tone.** Precise, quietly confident, nocturnal and engineered. A signal console crossed with an editorial dossier, now dressed in a deep violet, rosette-marked “Superconscious” identity.
- **Constraints carried in.** No invented metrics, posts, testimonials, logos or awards; interactive demos labelled as sketches; static output with no runtime dependencies; responsive to 320 px; keyboard-operable; visible focus; reduced-motion support; contrast-conscious (WCAG 2.2 AA).

## 2. Visual thesis and palette history

**Current thesis (Superconscious, V5; Data, Expressed, V6; Data, Alive, V7; Blender-style 3D, V8).** A deep violet ground (`#05040B`–`#07050F`) carries a fixed, ringed, rippling ambient scene. Content floats in near-black inset glass panels with generous rounded corners and fine lavender hairlines. Type is white (`#F8F5FF`); pastel lilac (`#E0C8FF`) marks selection, focus and data highlights; lavender (`#C9B2FF`) and periwinkle (`#9DB7FF`) are secondary accents; electric violet (`#7C4DFF` / `#4B24CC`) is used for panels and ambient glow rather than small text. The hero is a vivid violet field (`#2A16A0` gradient) with animated moiré wave fields and a dotted torus. A six-ellipse rosette is the brand mark and a giant white→lilac **Manikanta** wordmark closes the page.

### Palette timeline

| Version | Ground | Primary | Accent(s) | Outcome |
| --- | --- | --- | --- | --- |
| V1 | Cool chalk `#EEF1EC`, ink `#101820` | Electric cobalt `#2140E6` | Neon lime `#D9FF57` | Felt clinical; lime next to cobalt read toy-like |
| V2 | Warm porcelain `#F3F0E8`, navy ink `#0F1A2E` | Sapphire `#1F3FC4` | Amber `#F0BE4F` | Warmer but still conventional; rejected as “not impressive” |
| V3 — Obsidian Signal | `#05060A` void, panels `#0E1119` → `#1B2133` | Ember `#FF6B3D` | Acid `#D7FF4F`, iris `#7C6CFF`, cyan `#5AE0E6` | High-contrast nocturnal stage, glass, chromatic sheets |
| V4 — polish | unchanged | unchanged | unchanged | Contrast hardening, typographic ragging, scrollbar, `prefers-contrast` |
| **V5 — Superconscious** | `#05040B` / `#07050F`, panels `#0E0A1B` → `#241A45` | White `#F8F5FF`, pastel lilac `#E0C8FF` | Electric violet `#7C4DFF` / `#4B24CC`, lavender `#C9B2FF`, periwinkle `#9DB7FF` | Current theme: inset rounded near-black panels on a violet ringed canvas, rosette mark, moiré hero, giant footer wordmark |
| **V6 — Data, Expressed** | unchanged | unchanged | unchanged | Presentation layer: ticker, numbered stat cards with micro-charts, PR sliding window, tile grid, pill meters, scaled snapshot bars, repository indices |
| **V7 — Data, Alive** | unchanged | unchanged | unchanged | Motion-only layer: staged chart draw-ins, running deck light, heatmap wave-in, ring halo/orbit, scan sweep, meter grow-in, timeline and tile rises, repo filter stagger |
| **V8 — 3D & scroll** | unchanged | unchanged | unchanged | Self-contained WebGL meshes (torus knot, torus, icosahedron) on `aria-hidden` canvases, smoothed scroll lag (`--lag-y`), sliding repository cards (`--rx`); reel section removed |

### V5 tokens (top of `src/styles.css`)

| Role | Token | Value |
| --- | --- | --- |
| Canvas void | `--void` / `--obsidian` | `#07050F` (scene deepest `#05040B`) |
| Panels | `--panel` / `--panel-2` / `--panel-3` / `--panel-4` | `#0E0A1B` / `#140E26` / `#1B1333` / `#241A45` |
| Text | `--starlight` / `--text` | `#F8F5FF` |
| Secondary text | `--muted` | `#B0A9CC` |
| Electric violet | `--violet` / `--iris` / `--violet-deep` | `#7C4DFF` / `#7C4DFF` / `#4B24CC` |
| Lavender | `--lavender` / `--ember-soft` | `#C9B2FF` |
| Pastel lilac highlight | `--lilac` / `--acid` | `#E0C8FF` |
| Iris soft / periwinkle | `--iris-soft` / `--cyan` | `#C4AEFF` / `#9DB7FF` |
| Indigo | `--indigo` | `#2A1B8F` |
| Ink (on bright/pastel washes) | `--ink` | `#07050F` (deep ink `#170C3D` on lilac sheets) |
| Hairline | `--hairline` | `rgba(226, 206, 255, .14)` |
| Focus | `--focus` | `var(--acid)` on dark; ink rings on bright washes |
| Error | `--danger` | `#FF8FA8` |

Legacy token names (`--chalk`, `--cobalt`, `--lime`, `--ember`, `--acid`, …) stay remapped in the V5 layer so older component rules keep working without a second full rewrite. The V5 layer is appended at the end of `src/styles.css` (`/* ===== V5: SUPERCONSCIOUS ===== */`), followed by its reduced-motion and `prefers-contrast: more` blocks; V6 continues after it (`/* ===== V6: DATA, EXPRESSED … */`).

### Typography and devices

- **Instrument Sans** (400–700) for display and body; **Instrument Serif** italic for single-word accents (“Useful”, “the part”); **JetBrains Mono** (400–700) for labels, data, indices and captions. All woff2, self-hosted with OFL texts. `bricolage-grotesque-latin.woff2` and `instrument-serif-latin.woff2` remain on disk with an `@font-face` declaration but are no longer loaded by the page.
- Hero display: `font-weight: 700`, `font-stretch: 100%`, `letter-spacing: -.055em`, `line-height: .9`, size `clamp(2.9rem, 11.4vw, 8.7rem)`; accent line is Instrument Serif italic with a white→lilac gradient clipped to text.
- Rounded geometry: inset panels use radius `clamp(22px, 2.3vw, 40px)` at width `min(calc(100% − 2 × inset), 1560px)`; PR cards use 22 px, glance tiles 14 px, pills 999 px; hairlines at 14 % lavender.
- V5 signature devices: rosette SVG brand mark (six intersecting ellipses), moiré wave fields (paired repeating-radial gradients masked to soft circles, animated `v5-wave-a/b`), dotted torus halo behind the hero, ripple rings on the fixed canvas (`v5-rings`), and the giant `aria-hidden` **Manikanta** footer wordmark in Instrument Sans 700 with a white→lilac gradient.
- Editorial motifs kept from earlier versions: mono labels and data, diamond eyebrow markers, “sheet 04 / 04” folios, numbered sequences only where the order is real (RAG steps, vault moves, and now V6 card indices).
- Text wrapping: `text-wrap: balance` on headings and `text-wrap: pretty` on paragraphs as progressive enhancement.

## 3. Design inputs

The earlier redesign rounds fetched the linked skill repositories and read them as **text guidance only**; no skill scripts, hooks or installers were run. V5 and V6 were built with direct senior UI/UX judgement — no UI skill was present in the tool catalog — keeping the accessibility and motion-discipline rules those inputs established:

| Source | Rule kept |
| --- | --- |
| `anthropics/skills` → `frontend-design` | Visual thesis before code; the hero is the signature moment; deliberate palette and type pairing; boldness concentrated, later sections disciplined |
| `obra/superpowers` → `brainstorming` | Brief framing: audience, site job, tone, constraints |
| `nextlevelbuilder/ui-ux-pro-max-skill` → `ui-styling` | Explicit hover / pressed / disabled / focus states; dark-mode token layering; no state left to colour alone |
| `emilkowalski/skills` → `emil-design-eng` | Zero `transition: all`; short targeted transitions; press/hover feedback; pointer effects gated to fine pointers; every ambient loop disabled under reduced motion |
| `Dammyjay93/interface-design` | One material recipe per surface family (inset panel gradient, lavender hairline, inset top highlight, deep shadow); pastel sheets use ink text |
| `plugin87/ux-ui-agent-skills` → `redesign` + accessibility rules | Contrast computed against gradient stops; visible focus; keyboard and target-size guarantees; high-contrast fallback |

## 4. Section design

- **Canvas (`.v3-scene`).** One fixed, `aria-hidden` layer with eight children: three aurora washes (violet/indigo re-tinted by the V5 layer), a ripple-ring layer (`v3-scene__rings`, animated `v5-rings`), a star field, a live dust canvas (`[data-dust]`), grain and vignette. Chapters switch the scene’s `data-chapter` (`work`, `signal`, `frames`, `contact`) as sections enter view; scroll progress is written to `--scroll`.
- **Cursor aura (`[data-cursor-aura]`).** A soft violet spotlight on fine pointers that lerps toward the pointer (factor 0.12) in a rAF loop, hides on leave/blur and is removed under reduced motion.
- **Panels.** `main > section` and the footer are inset rounded panels on the violet canvas with per-section violet radial glows; `.hero` is the vivid violet field; `.contact` is deep indigo-violet (`#120A3C`).
- **Header.** Floating glass pill ≥ 900 px (`rgba(22, 13, 56, .7)`, scrolled `rgba(11, 8, 27, .9)`) with rosette mark, nav pills, progress ring + percentage and a white “Email me” pill; opaque sticky bar below 900 px. `aria-current` follows the section in view.
- **Hero.** Vivid violet panel, moiré wave fields via `.hero__decor::before/::after`, dotted torus halo, outlined watermark, gradient serif accent and the deck of real artefacts. At ≥ 1000 px with a fine pointer the deck tilts in 3D toward the pointer and lifts with scroll; its transform is a single composited `transform: perspective(1200px) rotateX(...) rotateY(...) translate3d(...)`. A WebGL torus-knot mesh (V8) sits behind the deck and lags behind scroll.
- **Field sheets (`#frames`).** Four stacked dossier sheets: **Profile** (near-black glass), **Toolkit** (violet `#4B24CC`, white text), **Builds** (pastel lilac `#E0C8FF`, ink text), **Proof & contact** (indigo-violet, light text). Desktop pins, tilts and dims covered sheets via scroll-driven `--p` / `--rot`; below 680 px and under reduced motion they unstack.
- **Reel (removed in V8).** The former `#reel` section (two poster lanes, three ribbons, scroll-linked `--rp` tilt) was removed from the markup and script at the owner's request. Its V3–V7 CSS rules remain inert in the stylesheet; nothing in the page references them.
- **Kinetic band.** Giant outlined “more”, four real anchor tiles (violet, lilac and glass treatments), two ticker rows, tile bob/glow, and a V8 WebGL torus behind the lettering.
- **Vault (`#vault`).** Three concentric ring SVGs, a centre core and four glass chips; scroll drives `--vp`, fine-pointer movement drives `--vx/--vy` tilt.
- **Public signal (`#signal`).** See §5 for the V6 layer on top of the real GitHub, LeetCode, CodeChef and LinkedIn cards.
- **Proof.** LeetCode difficulty bars with pill values, CodeChef, certifications, hackathons.
- **Contact finale.** Indigo-violet panel, violet glow, three slow orbit rings, “useful.” in a pastel-lilac tile with ink text and the white/lilac CTA. A V8 WebGL icosahedron peeks over the form card, lagging on scroll.
- **Footer.** Rosette mark, nav, giant gradient **Manikanta** wordmark (`aria-hidden`), back-to-top and two plain-language honesty notes.

## 5. V6 — Data, Expressed

The brief: change how the data is *presented* using cards, scrolling, sliding windows and varied data forms, in the V5 language, without inventing or altering any value. The guiding rule was **augment, do not replace**: every existing selector, text figure and test-visible structure stayed, and new decoration was added as `aria-hidden` pseudo-elements or sibling elements so assistive technology still reads each figure once.

| Pattern | Design decision | Reduced motion | High contrast |
| --- | --- | --- | --- |
| **Signal ticker** | Opens the Signal panel as a thin full-bleed readout: mono uppercase lilac facts, rotated violet diamond bullets, edge mask, 56 s loop, paused on hover (inherited `.ticker:hover`). Two identical groups of 12 real snapshot facts make the loop seamless; the whole band is `aria-hidden` because every fact is repeated in visible text below | Two static wrapped rows of the 12 facts (second group hidden, mask removed, animation off) | Opaque `#0E0A22` strip, white text, no mask |
| **Stat deck micro-charts** | Each of the four stat cards gains a `01 / 04` counter (CSS counter on `::before`), a hover glow (`::after`, free because `::before` was unused) and a small bar visual `margin-top: auto` pinned to the card bottom. Widths come straight from the real splits: 22 / 5 repos, 7 PRs by org (1 / 1 / 5), LeetCode 86 / 39 / 9. Bars are flex children with `flex: 0 1 var(--w)` so gaps never cause overflow; they scale in `scaleX(0→1)` with staggered delays when `.signal-stats.is-revealed`; the 25-day streak is 25 ticks drawn with `background-size: calc(100% / 25) 100%` and a hard-stop gradient | Bars drawn at full width with no transition; streak ticks visible | Solid palette fills with stronger tracks and white index text |
| **PR sliding window** | The seven-row PR list becomes a horizontal scroll-snap track of glass cards (`flex: 0 0 calc(50% - 7px)` → exactly two full cards per view at ≥ 760 px; below 760 px `clamp(230px, 82%, 320px)` so the next card peeks). Each `li > a.pull__link` stays untouched: the link becomes a flex-column card with a `PR 01`–`PR 07` chip via `::before`, title, and meta row pushed to the bottom above a hairline. Under the track a `.pulls__ui` bar carries a `01–02 / 07` range pager, a progress thumb (computed width/left from `clientWidth / scrollWidth`) and two 44 px chevron buttons (`aria-label`, disabled at the ends). The track itself is `tabindex="0"` with `aria-label`: ArrowRight / ArrowLeft step `pullLead ± 1`, Home / End jump to the ends; `scroll` is handled through rAF, and resize / reduced-motion changes re-measure. The range uses the first and last *fully visible* cards, computed against the track’s content box (padding subtracted) | Track becomes a static grid (2 columns ≥ 760 px, 1 column below), pager hidden, no snap, no overflow; all seven cards visible in flow | Opaque `#0C0919` cards with no gradient/shadow, stronger borders, white chip labels |
| **At a glance tiles** | The eight-item `<dl>` becomes a 2-column grid of bordered tiles (single column ≤ 520 px), mono lilac `dt` over 13.5 px `dd`, hover lift via border/background only | Tile transitions off | Opaque tiles, white labels, stronger borders |
| **Proof pill meters** | Bar values become lilac-tinted rounded pills with tabular numerals; tracks thicken to 12 px with a hairline inset; fills use the violet→lilac gradient | Static bars unchanged | Stronger track and pill border, transparent pill background |
| **Sheet 04 scaled bars** | Each of the four proof figures gets a mini meter via `::before` (fill) and `::after` (track), scaled against the 360 maximum with an 8 px floor for the small 7. `overflow: hidden` keeps fills inside the tile | No transition involved; bars are static | Stronger track alpha |
| **Repository indices** | `.repo-grid` gets `counter-reset: repo`; each `.repo` increments it and `.repo-card__top::after` prints `01`–`25` in mono muted type (top-right) | Static | Unchanged; inherits lifted muted text |

Keyboard and focus details for the PR window: the track has its own `:focus-visible` ring (3 px lilac, 4 px offset, 22 px radius), the arrow buttons are true `<button>` elements with `disabled` at the ends and a hover fill inversion, and the range pager is `aria-hidden` because the cards themselves carry the numbers. No new `data-reveal` or `data-count-to` attributes were added, so reveal/counter counts stayed at 19 and 5 (17 and 5 after the V8 reel removal).

## 5b. V7 — Data, Alive

The brief: more animation, especially around data presentation, with freedom to restyle how the data is expressed. V7 is a **motion-only layer** appended to `src/styles.css` plus small JS enhancements: every existing selector, text value, data attribute and test-visible structure is unchanged, so the 165 interaction checks and 21 axe scans passed at the time. Entry motions are gated by a `data-live` / `.is-live` class toggled by a dedicated `IntersectionObserver` (not `data-reveal`, which stays at 17 after V8; `data-count-to` stays at 5). Looping lights sit on `aria-hidden` pseudo-elements so text stays readable once.

| Element | Motion | Reduced motion | High contrast |
| --- | --- | --- | --- |
| **Stat deck** (`.signal-stats`) | Running light along the top edge (`::before` background-position), cards rise in 70 ms steps on reveal, a soft sheen crosses each `.signal-stat__viz` every 5.8 s (staggered 1.05 s), number text gets a faint breathing glow | Sheen removed, rise and glow off, cards at rest | Sheen removed, deck light frozen, no glow |
| **GitHub heatmap** (`.pcard--gh`) | Cells cascade in diagonally (11 ms × column + 9 ms × row, 0.5 s — final cell lands at ~1.76 s) with `scale(.25)→1`; level-4 days twinkle with a lilac box-shadow; the peak month bar glows; the big contribution number breathes | Cells at `opacity: 1`, no animations, no glow | Twinkle removed, glow off |
| **LeetCode card** (`.pcard--lc`) | Ring gets a breathing radial halo (`::before`) and a single glowing spark orbiting on `::after` (9 s); language bars keep the V6 `scaleX` draw with 70 ms stagger and a light sheen after they fill | Halo/spark/sheen hidden, bars at final width, number at rest | Halo/spark/sheen removed, no glow |
| **CodeChef card** (`.pcard--cc`) | A narrow vertical beam scans the 91-day chart every 6.6 s; the two badge squares pulse their glow out of phase; the solved count breathes | Beam hidden, pulsing and glow off | Beam hidden, pulse/glow off |
| **Proof grid** (`.proof__grid`) | Cards rise in sequence (0 / 0.1 / 0.2 s); pill fills grow from `scaleX(0)` to their real widths with a stepped sheen; the LeetCode figure breathes and the badge dot pulses | Cards visible, fills at full width, sheen hidden, no transitions | Sheen hidden, glow off |
| **Sheet 04 meters** (`.sheet--contact`) | The four snapshot `::before` fills scale in from the left with 120 ms stagger when the sheet enters view | Fills at final scale, no transition | Unchanged |
| **At a glance** (`.glance`) | Tiles rise in with a 50 ms stagger; hover lifts 2 px with a lilac border/background; pointer-following spotlight via `--mx`/`--my` (same fine-pointer handler as `.pcard` / `.repo-card`) | Tiles visible at rest, spotlight hidden, no hover lift | Opaque tiles restored, spotlight removed, no lift |
| **Journey** (`.journey`) | Experience and education entries settle in with a short stagger when the section enters view | Visible at rest, no transition | Unchanged |
| **Repository explorer** | Filter/reset clicks replay a 24 ms-per-card entry rise on the visible results (capped at 10 steps) | Stagger skipped | Unchanged |

No new numbers, labels or DOM nodes were added; the only markup change is four `data-live` attributes (`.journey`, `.proof__grid`, `.glance`, `.sheet--contact`) and heatmap cells gain `--hm-c` / `--hm-r` custom properties used solely for delay math. The LeetCode ring's draw timing was left untouched so computed `strokeDasharray` still matches `--dash` within the 1.55 s assertion window.

## 5c. V8 — 3D objects, scroll lag, sliding repository cards

The brief: add 3D “Blender” elements, a little scroll lag going down and up, repository cards that slide left/right like moving cards, and remove the reel section. V8 is another appended layer (`/* ===== V8: 3D BLENDER-STYLE OBJECTS, SCROLL LAG AND SLIDING REPO CARDS ===== */` at the end of `src/styles.css`, plus the `V8:` blocks in `src/script.js`). No real data values changed.

| Piece | Implementation | Reduced motion | High contrast |
| --- | --- | --- | --- |
| **3D meshes** | Three decorative canvases (`canvas[data-b3d]` inside `.b3d` wrappers, `aria-hidden="true"`, `pointer-events: none`): a torus knot in `.hero__decor`, a torus in `.kinetic`, an icosahedron in `.contact`. Geometry is generated in JS (torus knot 56 × 5, torus 22 × 8, icosahedron subdivided once) and drawn with a tiny hand-written **WebGL** shader: perspective vertex rotation, a key light, rim light and specular highlight in the violet / lilac / periwinkle palette. No library, no texture, no external request | One static frame at load and on resize; the rAF loop is cancelled | `.b3d` hidden |
| **Scroll lag** | `[data-lag]` on the hero ghost label and the three `.b3d` wrappers (`0.12–0.24` speed). A scroll listener starts a rAF lerp (`lagSmooth += (scrollY − lagSmooth) × 0.085`), clamps the lead to ±160 px and writes `--lag-y`; the page applies `translate: 0 var(--lag-y, 0px)`. Because it uses the independent `translate` property, it never fights `transform`-based reveals or deck tilt | `--lag-y` is cleared and never written; CSS forces `translate: none` | Objects hidden; ghost translate reset |
| **Sliding repository cards** | `updateBands(y)` measures the `.repos` viewport progress and writes `--rx` per visible `.repo` card: alternating direction with an amplitude of 13–25 px, crossing the viewport width as the section scrolls (up and down). CSS applies `translate: var(--rx, 0px) 0`; the section's `overflow: clip` keeps the slide inside the panel. Hover/focus nudges the inner card 5 px along its own `--rdir` | `--rx` / `--rdir` cleared, `translate: none`, hover transform off | Hover transform off |

The canvases are sized by CSS (`clamp`), hidden at ≤ 820 px (the right-hand hero region becomes the quick-facts list on mobile), and paused by an `IntersectionObserver` with a 140 px root margin when off-screen. Rendering is throttled to ~30 fps. If WebGL is unavailable the renderer quietly returns `null` and the canvases stay empty — no error, no layout effect. The V7 `data-live`/`data-count-to` counts are unchanged.

**Reel removal.** `src/index.html` lost the whole `#reel` section (20 poster links, three ribbons, head and foot reveals), `src/script.js` lost `reel`, `reelTilt`, the `--rp` cleanup and tilt block in `updateBands` and the `.poster` pointer-spotlight entry. Counts after removal: `[data-reveal]` 17 (was 19), `[data-count-to]` 5, `target="_blank"` links 50 (was 70), top-level panels 13 (was 14). Reel CSS rules from earlier layers remain inert in `src/styles.css`; tests now assert the section, its posters and its copy are absent.

## 6. Interaction and motion rules

- **Interaction first, decoration second.** Every control does something real: tabs switch panels, gesture buttons change the sketch, the RAG trace advances, tasks move, repo filters/search narrow 25 repositories, PR cards open real pull requests, the pager slides the window, and the form validates locally then opens a `mailto:` draft.
- **Scroll-driven values are single CSS custom properties.** `updateBands(y)` writes `--hp` (hero lift), `--vp` (vault door), repo `--rx`/`--rdir`, sheet `--p` / `--rot`; pointer handlers write `--vx/--vy` only on fine pointers; the V3 module writes scene `--scroll`, `data-chapter`, hero `--dx/--dy` and button `--mag-x/--mag-y`; the V8 lag loop writes `--lag-y` on `[data-lag]` elements.
- **Ambient module.** Dust canvas (DPR capped at 2, 24–84 particles by viewport area, paused when hidden, one static frame under reduced motion); cursor aura lerp 0.12; hero tilt clamped −1…1; magnetic buttons move up to 5 px horizontally / 4 px vertically with the individual `translate` property; V8 WebGL meshes spin slowly while on-screen and stop off-screen.
- **JavaScript is enhancement.** Content, links and headings render without script. Reveal elements only hide when the enhancement class is active, `.pulls__ui` is only shown under `.js`, and the V8 canvases are purely decorative.
- **Reduced motion is a full alternate state.**
  - Smooth scrolling off; reveals complete at load (17 reveals, 5 counters at final values); tickers and ambient loops frozen at a single frame;
  - ambient scene static, cursor aura hidden, hero decoration at reduced presence, hero deck transform none, V5 wave fields and canvas rings frozen;
  - no scene `data-chapter`, `--scroll`, `--dx/--dy`, `--mag-x/--mag-y` written;
  - vault: ring/door/chip/aura animations off, door upright, all three steps visible;
  - contact: orbit rings and pill static;
  - field sheets unstack; charts at finished state;
  - V6: ticker static two-row wrap, micro-charts full width, PR cards static grid without pager, PR track scrolled back to 0 on runtime change;
  - V7: all loops (`v7-*` sheens, sweeps, orbits, halo, breathe, twinkle, pulse) are `animation: none`, decorative sheen/orbit layers are `display: none`, staggered rises/transitions off, fills and cards at their finished state, repo filter stagger skipped, and `data-live` elements are marked `.is-live` at load;
  - V8: each WebGL canvas renders one still frame, `[data-lag]` and `.repo` keep `translate: none` with `--lag-y` / `--rx` never written, repo hover transform is off.
- **High contrast (`prefers-contrast: more`).** V5 flattens the canvas: scene, cursor aura and hero decoration hidden; body solid `#07050F`; non-hero/contact panels solid `#07050F`; hero `#1E1158`; contact `#120A3C`; header `#0E0A22`; muted `#E6E0F8`; hairlines 44 %; gradient text replaced with solid colours; backdrop filters and masks removed; buttons/nav/tabs get stronger borders. V6 adds opaque ticker, glance tiles and PR cards, stronger meter tracks and white index text, no ticker mask or card shadows. V7 removes sheens, halos and spotlights and keeps glance tiles opaque. V8 hides the 3D objects and turns off the repo hover nudge.

## 7. Contrast review (V5 / V6)

Ratios use WCAG 2.x relative luminance. Axe reports one “incomplete” colour-contrast item per scan because many surfaces are gradients or translucent; these pairs were computed directly from the design tokens, gradient stops and overlay alphas.

| Pair | Ratio | Note |
| --- | --- | --- |
| Starlight `#F8F5FF` on canvas `#07050F` | 18.79 | Primary text on the ground |
| Starlight on panels `#0E0A1B` / `#140E26` / `#1B1333` / `#241A45` | 18.09 / 17.40 / 16.42 / 14.90 | Panel text across the depth scale |
| Muted `#B0A9CC` on canvas / panels `#0E0A1B` / `#241A45` | 9.05 / 8.71 / 7.18 | Secondary text, worst case on the lightest panel |
| Lilac `#E0C8FF` on canvas / `#0E0A1B` | 13.37 / 12.87 | Accent text, ticker, focus ring |
| Lavender `#C9B2FF` / iris-soft `#C4AEFF` on `#0E0A1B` | 10.48 / 10.06 | Secondary accents |
| Periwinkle `#9DB7FF` on canvas | 10.26 | Tertiary accent text |
| Ink `#07050F` on lilac `#E0C8FF` / lavender `#C9B2FF` | 13.37 / 10.89 | Pastel pills, lilac sheet, selected chips |
| Deep ink `#170C3D` on lilac `#E0C8FF` | 12.00 | Builds sheet caption/body |
| White `#F8F5FF` on violet stops `#8B5CFF` / `#6C3BFF` / `#5B2BD6` / `#4B24CC` | 3.84 / 5.26 / 7.06 / 8.04 | `#8B5CFF` and `#7C4DFF` are never used behind small white text; panels use `#4B24CC` (8.04) or darker |
| White on hero panel `#2A16A0` | 11.33 | Hero copy |
| Hero side label `rgba(244,236,255,.82)` over `#2A16A0` (blended `#D3CDEE`) | 7.98 | Was lower before V5 |
| Danger `#FF8FA8` on canvas | 9.39 | Form errors |
| Muted `#B0A9CC` on contact panel `#120A2E` | 8.47 | Contact copy |
| V6 index text `rgba(224,200,255,.78)` on `#0E0A1B` (blended `#B29ECD`) | 8.04 | `01 / 04`, `PR 01`, repo indices |
| V6 muted footer/panel copy on glow panels | ≥ 7.18 | Muted token never drops below 7.18 on the panel scale |

Rules applied:

- Electric violet `#7C4DFF` / `#8B5CFF` is used only for fills, glows, gradients and large decorative shapes — never for small text on dark.
- White on violet only at `#6C3BFF` or darker (5.26:1 minimum); the V5 toolkit sheet uses `#4B24CC` (8.04:1).
- Pill values in the proof card use ink on lilac tint (`rgba(224,200,255,.1)` over dark = high contrast) or plain lilac on dark (12.87:1).
- `.sheet::after` dims a covered sheet during the desktop stack scroll transition; reduced motion and small screens remove that state.
- V6 micro-charts are purely decorative and duplicate text figures, so they are `aria-hidden` and exempt from text-contrast rules; they still use the same lilac/lavender palette against a `rgba(238,230,255,.08)`–`.24` track.

## 8. Content and honesty

- **Sources.** LinkedIn profile export (`Profile (1).pdf`, exported 21 Dec 2026), résumé, and the public GitHub, LeetCode and CodeChef profiles. Numbers are a **26 Dec 2026 snapshot**: 27 public GitHub repositories (22 original + 5 working forks), 4 stars, 5 followers, 340 contributions 21 Dec 2025 – 26 Dec 2026 with 81 active days (monthly pulse `0, 6, 0, 0, 22, 1, 14, 5, 71, 125, 17, 78`, busiest October 125), 134 LeetCode solved (86 easy / 39 medium / 9 hard, 298 accepted of 324 submissions; languages MySQL 56, Python3 55, Pandas 16, Python 5, JavaScript 4), 360 CodeChef solved (731 submissions, 57 active days, 25-day streak), 7 open upstream PRs, diploma aggregate 82.58 %. Follow-up links stay live.
- **LinkedIn posts are not shown.** LinkedIn returned a login wall / HTTP 999 to automated access and no posts export was available locally. Rather than invent or paraphrase posts, the page shows only the exported profile fields (headline, summary quote, top skills, experience, education, portrait). Posts can be added verbatim if supplied.
- **Sketches, not screenshots.** The TDL board, gesture canvas, RAG trace and hero tiles are hand-built illustrations with explicit labels. (The former reel's typeset poster summaries were removed with the reel section in V8.)
- **Contact form.** Client-side validation only; opens a `mailto:` draft to `arigelamanikanta2005@gmail.com`; status copy says nothing was sent from the page.
- **V6 derives, never invents.** Every ticker item, micro-chart width and meter ratio maps onto a value already displayed in text.
- **V7 animates only what V5/V6 already draw.** Motion reuses existing bars, cells, ring and fills; nothing new is computed or claimed, and the motion layer reads nothing users must perceive to get a figure.
- **V8 3D objects are decorative.** The torus knot, torus and icosahedron are generated meshes with no labels, numbers or data mapping; they are `aria-hidden`, non-interactive, hidden at ≤ 820 px and in high contrast, and paint one still frame under reduced motion.

## 9. QA log

Run on 28 December 2026 (Windows Chrome 159.0.8154.113, Node 24.19.0, `playwright-core` 1.66.1, `axe-core` 4.14.1, served at `http://127.0.0.1:4173/`).

- **`npm test` → 165 / 165 passed.** Covers content and all 70 `target="_blank"` links, tracer tabs and keyboard, toolkit tabs, TDL board, gesture buttons, RAG trace, kinetic band, reel, field sheets, vault, public signal figures, dispatches, repository explorer, scroll UI, hero deck and floating header, contact finale, contact form, skip link, 44 px targets, overflow at 21 widths (320–1920), mobile 390 layout, V3/V4/V5 sections (ambient scene, type, palette, tonal tiles/sheets, action colours, footer wordmark) and reduced motion. V6 adds six checks: ticker content/animation, stat-deck micro-chart ratios and counters, PR sliding-window base state, pager/keyboard stepping and end states, glance tiles/pill meters/sheet scales/repo indices, and V6 reduced-motion static states.
- **`npm run test:axe` → 21 scans, 0 violations, 1113 passing rule groups.** States include desktop 1440 (initial, explorer filtered and empty, alternate tabs/gesture/RAG/board, reel revealed, vault revealed, contact finale revealed, form errors, valid form), mobile 390 (initial, gesture, explorer, reel, vault, form errors), 320 (initial, reel, vault) and reduced motion 1280 (initial, reel, vault). Each scan reports one “incomplete” colour-contrast item for gradient/translucent backgrounds, reviewed manually in §7.
- **`npx html-validate@10 index.html` → 0 errors, 0 warnings.** One deliberate exception is documented inline for the vault list’s `role="list"`.
- **Screenshot QA.** V6 captures at 1440, 1024, 768, 390 and 320 px across signal top/stats, GitHub card, dispatch (start, after two next clicks, end), repository explorer, about/glance, proof, sheet 04 snapshots, plus 1440 reduced-motion and high-contrast passes: zero horizontal overflow, zero console errors. After the first pass the PR window was changed from a peeking 54 % card width (which cut the second card’s title) to an exact two-up desktop window (`calc(50% − 7px)` with a 14 px gap) while keeping a deliberate peek on phones; the JS range calculation was also corrected to subtract the track’s horizontal padding so the pager never counts a card hidden in the padding edge.
- **High-contrast emulation.** `prefers-contrast: more` at 1440 confirmed: flat ticker, opaque glance tiles and PR cards, no masks, no overflow, no console errors.
- **Audit determinism.** The axe script now waits for finite CSS animations/transitions to settle before each scan and lengthens the settle pause after filter clicks. A mid-transition filter button (`.repo-filter`) and a mid-fade hero CTA had intermittently produced false contrast violations; both were sampling artefacts, not steady-state colors. The interaction suite received slightly longer settle waits for the toolkit tab colour and kinetic tile fade for the same reason.
- **V7 follow-up (30 December 2026).** After layering V7, `npm test` passed 165 / 165, `npm run test:axe` reported 21 scans with 0 violations / 1113 passing groups, and `npx html-validate@10 index.html` returned 0 errors and 0 warnings. Desktop 1440 captures of the stat deck, GitHub, LeetCode, CodeChef, proof and glance sections showed no overflow and no console errors.
- **V8 follow-up (30 December 2026).** After removing the reel and adding the 3D canvases, scroll lag and repo card slide: `npm test` → **160 / 160 passed** (the seven reel interaction checks were replaced by one absence check, the mobile 390 reel assertions became a no-reel check, and a new reduced-motion V8 check asserts three WebGL canvases, `translate: none`, and empty `--lag-y` / `--rx`), `npm run test:axe` → **17 scans, 0 violations, 899 passing rule groups** (four reel states removed from the audit script), `npx html-validate@10 index.html` → 0 errors, 0 warnings. Desktop 1440 captures of the hero knot, kinetic torus, contact icosahedron and repository grid showed no horizontal overflow or console errors. During the pass the first Canvas 2D renderer was found to stall the headless test loop; it was replaced with the hand-written WebGL shader, which restored rAF cadence (~50–60 fps headless) and keeps the shapes crisp at DPR 2.
- **Earlier rounds.** V5 built from the shared V3/V4 structure with all 159 prior interaction checks green and axe clean before V6 was layered on; V3/V4 history is in git commits `dd80326`, `7f8f623`, `43aa4b3`.

## 10. Self-critique and open items

- **Motion volume vs. calm.** The page is dense with motion: ambient rings and aurora, moiré waves, two tickers (kinetic and signal), three spinning WebGL objects and the sliding repository grid, plus the signal ticker. Everything is gated by reduced motion, but if it feels busy the first dials to turn down are the dust particle count, the signal ticker speed (56 s), the WebGL spin rate and the aurora drift.
- **Ticker duplication is decorative.** The signal ticker repeats facts already visible below and is hidden from assistive technology; it is a visual rhythm, not an information source. Keep it in sync when snapshot figures change.
- **The PR carousel is a real interaction, not decoration.** It needs its JS to offer buttons; without JS the track remains a horizontally scrollable list with native scrollbars, which is acceptable but less polished. Under reduced motion the grid replaces it entirely.
- **Editorial motif vs. AI tells.** Mono uppercase labels and arrow-suffixed links are common across the page; they are kept as a consistent “working file” motif.
- **The reel was removed at the owner's request.** Its rules still sit inert in `src/styles.css` (V3–V7 layers), costing bytes but keeping history reversible; `src/index.html` and `src/script.js` no longer reference it. The three V8 canvases need WebGL for their motion; without it they stay blank (the 3D layer is decoration and never carries content).
- **Axe cannot fully score gradient backgrounds.** The “incomplete” items are reviewed manually above rather than auto-confirmed; real-device VoiceOver/NVDA passes and Firefox/Safari smoke tests remain outstanding.
- **High-contrast coverage.** Verified via CDP emulation only; forced-colors mode on Windows was not separately verified.
- **LinkedIn posts.** Still missing pending a data source. Do not add fabricated posts to fill the LinkedIn card.
- **Snapshot drift.** Public counts (LeetCode, CodeChef, GitHub, PRs) will age; update the constants, ticker copy, micro-chart `--w` values, sheet bar ratios and text when refreshing the snapshot.
- **Legacy layers.** `src/styles.css` still carries the V1–V4 layers under the V5 remap, V6 overrides and the inert reel rules, which adds bytes (≈ 265 kB raw / 47 kB gzip) but keeps history reversible. A future cleanup could collapse the unused Bricolage declaration, old sheet washes and reel CSS.
- **Unused sources.** `src/index.template.html` is an unrelated earlier template kept in the repository and is ignored by the build.

## 11. Files

- `src/index.html`, `src/styles.css`, `src/script.js` — sources; `npm run build` copies them to the root.
- `tests/interactions.mjs`, `tests/audit.mjs` — Playwright and axe suites.
- `README.md` — run/build instructions, section overview, V6/V7/V8 summaries, QA results and limits.
