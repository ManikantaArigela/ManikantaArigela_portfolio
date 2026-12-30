# Manikanta Arigela — portfolio

**“Data in. Useful things out.”** A static, single-page portfolio for **Arigela Durga Sai Manikanta** (“Manikanta Arigela”), an AI & Data Science undergraduate at KIET (Class of 2028) building across data pipelines, applied AI and full-stack interfaces.

The current design is **Superconscious** (V5) with the **Data, Expressed** (V6) data-presentation layer, the **Data, Alive** (V7) motion layer and the **V8** 3D/scroll layer:

- **V5 — Superconscious.** A deep violet, ringed canvas carries near-black inset glass panels with generous rounded corners. White type on near-black, pastel-lilac accents, a rosette brand mark, rippled moiré line-art fields and a dotted torus in a vivid violet hero, concentric arc rings around the canvas, and a giant white→lilac **Manikanta** wordmark closing the footer. Display type is **Instrument Sans** with an **Instrument Serif** italic accent; labels and figures use **JetBrains Mono**.
- **V6 — Data, Expressed.** The same real data is presented in more than one form: a scrolling signal ticker, numbered stat cards with micro-charts, a keyboard-operable sliding window of upstream pull requests, a tile-grid “at a glance” card, data-pill meters, scaled snapshot bars and indexed repository cards. Every new motion has a static reduced-motion equivalent.
- **V7 — Data, Alive.** A motion-only layer over the same markup and numbers: the stat deck and micro-charts rise and pass a light, the heatmap cascades in and twinkles on peak days, the LeetCode ring breathes and carries an orbiting spark, the 91-day chart gets a scanning beam, proof meters grow to their real widths, and the timeline, tiles and filtered repository cards enter in short staggers. Every loop is removed and every element rests at its finished frame under reduced motion.
- **V8 — 3D & scroll.** Decorative WebGL meshes rendered by a tiny hand-written shader — a torus knot behind the hero deck, a torus in the kinetic band and an icosahedron peeking over the contact form — follow the scroll with a smoothed lag, and the repository cards slide left/right in alternating directions while the grid crosses the viewport. The reel section was removed.

Everything is static output. There are no runtime dependencies, frameworks, analytics, trackers or third-party requests.

## View and run

The site is already built. Open `index.html` directly, or serve the folder:

```powershell
python -m http.server 4173 --bind 127.0.0.1
# then visit http://127.0.0.1:4173/
```

`npm run serve` runs the same command. Deployable files are `index.html`, `styles.css`, `script.js` and `assets/`.

## Build

The root `index.html`, `styles.css` and `script.js` are copies of the files under `src/`. Edit `src/` and rebuild:

```powershell
npm run build   # copies src/index.html, src/styles.css, src/script.js to the project root
```

| Path | Role |
| --- | --- |
| `src/index.html` | Page content and semantics (all copy and data embedded as static HTML) |
| `src/styles.css` | Superconscious tokens (top of file), legacy/layout layers, then appended V3, V4, V5, V6, V7, V8 layers with their reduced-motion and high-contrast blocks |
| `src/script.js` | Tabs, gesture sketch, RAG trace, task board, repository explorer, PR sliding window, vault scroll and pointer motion, ambient scene/tilt/aura/magnetic module, reveal + count-up, V7 chart/timeline reveal observer and filter stagger, V8 WebGL meshes / scroll lag / sliding repository cards, form validation and `mailto:` handoff |
| `scripts/build.mjs` | Copies the three source files to the project root and prints their sizes |
| `assets/fonts/` | Self-hosted woff2 files plus SIL OFL licence texts (four faces are loaded; unused Bricolage and Instrument Serif roman files sit beside them) |
| `assets/img/manikanta-portrait.png` | Portrait used in the hero tile and the LinkedIn card |
| `tests/interactions.mjs` | Optional Playwright interaction, layout, focus and reduced-motion checks (160) |
| `tests/audit.mjs` | Optional axe-core accessibility scans across desktop, mobile, 320 px and reduced-motion states (17 scans) |
| `DESIGN_NOTES.md` | Design read, palette history, V5–V8 design decisions, motion system, contrast table, self-critique and QA log |

Editing the generated root files directly is overwritten on the next build. `src/index.template.html` is an earlier unrelated template kept in the repo; the build ignores it.

## What is on the page

Section order: hero → work (TDL) → Hand Gesture Platform → CIEverse + RAG trace → more builds → kinetic band → field sheets → toolkit → **vault** → public signal → dispatches → repository explorer → about / journey → proof → **contact** → footer.

- **Fixed ringed canvas.** Behind the page sits an `aria-hidden` scene with eight layers — violet/indigo aurora washes, a ripple-ring layer (`v5-rings`), a star field, a live dust canvas, grain and vignette. Rounded panels float on this canvas at `min(calc(100% − 2 × inset), 1560px)`. A pointer-following aura (fine pointers only) and a thin violet scrollbar complete the stage. Chapters re-tint the scene as you scroll.
- **Header.** A floating glass pill on desktop (≥ 900 px) with the rosette brand mark and wordmark, section links, a scroll-progress ring and percentage, and a white “Email me” button. Below 900 px it becomes an opaque sticky bar. `aria-current` follows the section in view.
- **Hero.** “Data in. / *Useful* / things out.” on a vivid violet panel (`#2A16A0` gradient) with animated moiré wave fields, a dotted torus halo, a large outlined watermark, a white→lilac **Instrument Serif** italic accent and the floating glass deck of real artefacts (SQL tile, portrait, arrow tile, bar chart, RAG tile, pipeline pill). On desktop the deck tilts with the pointer and drifts with scroll; below 1000 px it gives way to the three-row quick facts. A V8 WebGL torus knot sits behind the deck and lags slightly behind scroll.
- **Project tracer.** Five tabs (TDL, C4GT Portal, Hand Gesture, CIEverse, AI Chatbot) with roving focus, arrow/Home/End keys and a brief signal-beam transition.
- **Work — TDL.** Real description plus an interactive, keyboard-operable task-flow sketch (move tasks between Backlog, In progress and Done). Labelled as a hand-built sketch, not a screenshot.
- **Hand Gesture Platform.** Four gesture buttons (Pinch, Swipe, Fist, Peace) switch a hand-built SVG fruit-slice canvas and a live readout mapping webcam → landmarks → action.
- **CIEverse.** A four-step RAG trace (Documents → Embeddings → FAISS retrieval → Ollama answer) that steps through the flow and announces the finished state.
- **More builds.** C4GT Attendance Management Portal and AI Chatbot Application, with their real stacks and repository links.
- **The reel was removed.** The former `#reel` poster section (two lanes, three ribbons, 20 links) is no longer in the markup or script; the tests assert its absence. Its old CSS stays inert in the stylesheet.
- **Kinetic band.** Giant outlined “more” lettering, four real anchor tiles (about, work, signal, stack), two ticker rows, tile bob/glow motion and a V8 WebGL torus behind the type.
- **Field sheets (`#frames`).** Four dossier sheets stack, stick, tilt slightly and dim as you scroll (desktop), then unstack into normal flow on small screens. Each has its own V5 material: **Profile** in near-black glass, **Toolkit** on violet `#4B24CC` with white text, **Builds** on pastel lilac `#E0C8FF` with dark ink, **Proof & contact** on indigo-violet. Content: profile summary with “Right now” card, 18 toolkit words, five builds with figure tiles, and the proof snapshot with scaled mini-meters (V6).
- **Toolkit (`#stack`).** Six tabs (Data & pipelines, AI & ML, Web & APIs, Languages, Databases, Tools) with keyboard wrapping, counts (8 / 10 / 9 / 3 / 3 / 5) and a pastel-lilac-on-ink selected state.
- **The vault (`#vault`).** A mechanical door (three concentric arc rings rotating at different speeds around a “data in / M. / useful out” core), four floating glass chips (Python · SQL, Apache Airflow, FAISS + RAG, React · FastAPI), scroll-linked rotation (`--vp`) and fine-pointer 3D tilt (`--vx/--vy`). Three numbered “moves” — ingest, reason, ship — carry the real working method, tools and projects.
- **Public signal (`#signal`).** A V6 ticker band opens the panel, followed by the numbered stat deck (four cards with micro-charts), the GitHub contribution heatmap and monthly pulse, the LeetCode difficulty ring and language bars, the 91-day CodeChef submission chart, a LinkedIn card built from the exported profile, the PR dispatch sliding window (`#signal .dispatch`), and the repository explorer.
- **Dispatches.** Seven open upstream pull requests shown as a sliding window of cards with real repository, number, title and date, each linking to the live PR. The sliding carousel is described under “V6 — Data, Expressed”.
- **Repository explorer.** 25 listed repositories (of 27 public GitHub repos: 22 original · 5 working forks) with category filters, live search, an empty state with reset, a live result count and a running `01`–`25` index on each card (V6). Cards slide left/right in alternating directions while the grid crosses the viewport (V8).
- **About / journey / proof.** First-person bio; “at a glance” as a 2-column tile grid (V6); experience and education timeline; and a proof grid (LeetCode bars with pill values, CodeChef, certifications, hackathons).
- **Contact finale.** A deep indigo-violet panel with glow, three slow orbit rings, a headline whose “useful.” sits in a pastel-lilac tile, email/phone/social links and the form, with a V8 WebGL icosahedron peeking over the top of the form card.
- **Contact form.** Visible labels, native validation disabled in favour of scripted validation, a focused error summary linking to each field, inline errors, preserved input, and a `mailto:` draft handoff. It states clearly that nothing is sent or stored from the page.
- **Footer.** Rosette brand mark and nav, a giant gradient **Manikanta** wordmark (`aria-hidden`), back-to-top and plain-language honesty notes.

## V6 — Data, Expressed (how data is presented)

V6 changed presentation, not numbers. All values remain the 26 December 2026 snapshot.

| Pattern | Where | Behaviour |
| --- | --- | --- |
| **Signal ticker** | first child of `#signal` | `aria-hidden` band with two identical groups of 12 real facts (27 public repos, 7 open PRs, 134 LeetCode, 360 CodeChef, 340 contributions, 81 active days, 25-day streak, 22 original repos, 5 working forks, 4 stars, 5 followers, snapshot date). 56 s CSS marquee, pauses on hover, fades at both edges |
| **Numbered stat deck** | `.signal-stats` | four cards carry `01 / 04` … `04 / 04` and decorative micro-charts drawn from real splits: repo split 22 / 5, 7 PRs by org (CKAN 1 · DPG Alliance 1 · Beckn 5), LeetCode difficulty 86 / 39 / 9, and a 25-tick streak strip. Bars scale in on reveal |
| **PR sliding window** | `.dispatch .pulls` | seven PR cards in a horizontal scroll-snap track; two full cards at a time on tablet/desktop, one card plus a peek on phones. A range pager (`01–02 / 07`), progress rail and 44 px previous/next buttons sit underneath. The track is focusable (`tabindex="0"`): ArrowLeft/ArrowRight step one card, Home/End jump to the ends. A `PR 01`–`PR 07` chip labels each card |
| **“At a glance” tiles** | `.glance` | the definition list becomes a 2-column grid of bordered tiles (single column ≤ 520 px) with mono-lilac labels and 13.5 px values |
| **Pill meters** | `.bars` (proof card) | bar values become rounded, tinted, tabular-number pills; tracks are thicker with a hairline inset |
| **Scaled snapshot bars** | `.sheet--contact .sheet__figures` | each figure tile gets a small meter scaled against the 360 CodeChef maximum (134 ≈ 37 %, 360 = 100 %, 7 ≈ 2 % with an 8 px minimum, 340 ≈ 94 %) |
| **Repository index** | `.repo-grid .repo` | each repo card shows a mono `01`–`25` index in the top-right corner |

Reduced-motion equivalents: the ticker becomes a static wrapped strip (second copy hidden, no mask); micro-charts are drawn at full width with no transition; the PR track becomes a static two-column grid (one column on phones) with the pager hidden and no scroll snapping; hover lifts and transitions are removed. Under `prefers-contrast: more` the ticker, glance tiles, micro-charts and PR cards flatten to opaque surfaces with stronger borders and no masks or backdrop filters.

## V7 — Data, Alive (motion layer)

V7 adds motion only. No text, number or data attribute was changed: the heatmap cascade, stat-card rise, ring halo/orbit, CodeChef scan beam, proof meter grow-in, sheet 04 meters, glance/journey staggers and repository filter stagger all animate elements V5/V6 already draw, on decorative pseudo-elements or existing wrappers (`aria-hidden` where it is a new layer). Entry motion is triggered by a four-element `data-live` / `.is-live` observer so the existing `data-reveal` (19 when V7 shipped, 17 after the V8 reel removal) and `data-count-to` (5) counts stayed intact.

| Where | Motion |
| --- | --- |
| `.signal-stats` | top-edge running light, staggered card rise, periodic sheen across each micro-chart, soft breathing glow on the hero figure |
| `.pcard--gh` | 10-column heatmap cascade (column + row delay), twinkle on level-4 days, peak-month bar glow |
| `.pcard--lc` | breathing halo behind the ring, one glowing spark orbiting the segments, staggered language-bar fills with a trailing sheen |
| `.pcard--cc` | vertical beam scanning the 91-day chart, out-of-phase badge pulses |
| `.proof__grid`, `.sheet--contact` | card rise, pill fills growing from `scaleX(0)`, sheen over fills, pulsing badge dot; snapshot meters scaling in from the left |
| `.glance`, `.journey` | tile and entry staggers on first view, tile hover lift and pointer spotlight |
| `.repos` | visible cards restagger (24 ms each) after a filter or reset click |

Reduced motion: all `v7-*` keyframes are set to `animation: none`, decorative sheen/halo/orbit layers are hidden, staggered transitions are disabled, fills are at full width and `data-live` sections are marked live at load, so charts are drawn when the page appears. High contrast: sheens, halo and spotlights are hidden, glow filters and pulses are off, and glance tiles keep the opaque V6 surface.

## V8 — 3D objects, scroll lag, sliding repository cards

V8 is decorative motion over the same data. The three 3D meshes are generated in JS (torus knot, torus, subdivided icosahedron) and drawn with a tiny hand-written WebGL shader — perspective, key light, rim and specular — with no library and no external request.

| Piece | Where | Behaviour |
| --- | --- | --- |
| **3D meshes** | `.hero__decor .b3d--hero` (knot, lilac), `.kinetic .b3d--kinetic` (torus, violet), `.contact .b3d--contact` (icosahedron, periwinkle) | Slow rotation while on screen (~30 fps throttled), paused off-screen by `IntersectionObserver`; wrappers are `aria-hidden`, non-interactive, hidden at ≤ 820 px and in high contrast. If WebGL is missing the canvases stay empty with no error |
| **Scroll lag** | `[data-lag]` on the hero ghost label and the three `.b3d` wrappers | rAF lerp (`0.085`) trails scroll position, clamped to ±160 px and scaled 0.12–0.24 per element, written to `--lag-y`; CSS applies `translate: 0 var(--lag-y)`, independent of `transform` |
| **Sliding repository cards** | `.repo` items inside `[data-repos]` | As the section crosses the viewport, each visible card slides horizontally (`--rx`, alternating ±, 13–25 px amplitude) with the section's progress; hover/focus nudges the card 5 px further along its own direction |

Reduced motion: each canvas paints one still frame and the rAF loop stops; `--lag-y` and `--rx` are never written and `translate` is `none`; the repo hover nudge is off. High contrast: `.b3d` is hidden and the hover nudge is off.

**Reel removal.** The `#reel` section (20 poster links, three ribbons), its script (`reel`, `reelTilt`, `--rp` tilt) and the `.poster` spotlight entry were removed. `[data-reveal]` dropped from 19 to 17, `target="_blank"` links from 70 to 50, and top-level panels from 14 to 13; `[data-count-to]` remains 5.

## Palette and type

Superconscious tokens live at the top of `src/styles.css`; the V5 layer remaps legacy names onto them and is appended after the V3/V4 layers, with V6 after it.

| Role | Token | Value |
| --- | --- | --- |
| Canvas void | `--void` / `--obsidian` | `#07050F` (deepest `#05040B` in the scene) |
| Panels | `--panel` · `--panel-2` · `--panel-3` · `--panel-4` | `#0E0A1B` · `#140E26` · `#1B1333` · `#241A45` |
| Primary text | `--starlight` / `--text` | `#F8F5FF` |
| Secondary text | `--muted` | `#B0A9CC` |
| Electric violet (legacy `--ember`) | `--violet` · `--iris` · deep | `#7C4DFF` · `#7C4DFF` · `#4B24CC` |
| Lavender | `--ember-soft` · `--lavender` | `#C9B2FF` |
| Pastel lilac highlight (legacy `--acid`, focus) | `--acid` / `--lilac` | `#E0C8FF` |
| Iris soft / periwinkle | `--iris-soft` · `--cyan` | `#C4AEFF` · `#9DB7FF` |
| Indigo | `--indigo` | `#2A1B8F` |
| Ink (text on lilac and white pills) | `--ink` | `#07050F` (deep ink `#170C3D` on lilac sheets) |
| Hairline | `--hairline` | `rgba(226, 206, 255, .14)` |
| Focus ring on dark | `--focus` | `var(--acid)` (`#E0C8FF`) |
| Error | `--danger` | `#FF8FA8` |

Design rules:

- **Violet ground, near-black glass, white type.** Surfaces are dark inset panels on a violet canvas; white pills carry primary actions; pastel lilac marks selection, focus and data highlights. Violet `#7C4DFF` / `#8B5CFF` are never used as small text on dark — small accent text uses lilac `#E0C8FF`, lavender `#C9B2FF` or periwinkle `#9DB7FF`; white text sits on violet only up to `#6C3BFF` (5.26:1).
- **Colour carries meaning.** Lilac = live state / selection / focus; violet glow = ambient; the four dossier sheets each keep one material (dark glass, violet, lilac, indigo-violet) with ink or white text matched to it.
- **Type.** **Instrument Sans** (display and body, 400–700, tight tracking on display), **Instrument Serif** italic (single-word accents such as “Useful”), **JetBrains Mono** (labels, data, captions). All self-hosted woff2 under the SIL Open Font License 1.1 with licence texts in `assets/fonts/`. No Google Fonts or CDN requests.
- **Devices.** Rosette brand mark (six intersecting ellipses in an SVG), moiré wave fields (repeating radial gradients masked to soft circles), dotted torus halo, concentric rings on the canvas, inset rounded panels, giant footer wordmark, `text-wrap: balance` on headings, `text-wrap: pretty` on paragraphs, standard `scrollbar-color`.

## Content sources and honesty

- **Profile facts** come from the LinkedIn profile export (`Profile (1).pdf`, exported 21 Dec 2026), the résumé, and the public GitHub, LeetCode and CodeChef profiles. Counts and figures are a **26 December 2026 snapshot**; links go to the live pages.
- **Snapshot figures shown:** 27 public GitHub repositories (22 original + 5 working forks), 4 stars, 5 followers, 340 contributions between 21 Dec 2025 and 26 Dec 2026 with 81 active days (busiest month October, 125; monthly pulse Jan–Dec 2026 `0, 6, 0, 0, 22, 1, 14, 5, 71, 125, 17, 78`); 7 open upstream pull requests (CKAN #9717, DPG Alliance #218, Beckn DEG #507 / #504 / #503, Beckn schemas #81, Beckn agents #12); 134 LeetCode problems solved (86 easy / 39 medium / 9 hard; 298 accepted of 324 submissions; languages MySQL 56, Python3 55, Pandas 16, Python 5, JavaScript 4); 360 CodeChef problems solved (731 submissions, 57 active days, 25-day streak, Problem Solver Silver 250, Daily Streak Silver 25); diploma aggregate 82.58 %. The animated counters count up to these snapshot values.
- **Every external link** (50 `target="_blank"` links) uses `rel="noopener noreferrer"` and points to a real repository, pull request or public profile.
- **Interactive demos are labelled illustrative sketches**, not screenshots. The TDL board, gesture canvas and RAG trace are hand-built to explain each project.
- **The 3D objects are decoration, not data.** The torus knot, torus and icosahedron are generated meshes with no labels, numbers or data mapping; they are `aria-hidden`, non-interactive and hidden on small screens and in high contrast.
- **Micro-charts and ticker facts are derived from the snapshot values above.** They are decorative (`aria-hidden`) because the same numbers are already stated in text beside them; no new metric is introduced.
- **No fabricated proof.** There are no invented testimonials, logos, awards, client results or metrics.
- **LinkedIn posts are not included.** LinkedIn blocked automated access for this build (login wall / HTTP 999). No posts were invented, paraphrased or replaced with mock posts. The LinkedIn card only shows fields present in the exported profile. If a posts export or pasted text is supplied, it can be added as a real section.
- **Contact form:** validates locally, then opens a `mailto:` draft addressed to `arigelamanikanta2005@gmail.com`; nothing is sent or stored from the page. Delivery depends on the visitor having a mail client configured.

## Accessibility and motion

- Target standard: WCAG 2.2 AA for a static, JavaScript-enhanced page.
- Skip link as the first tab stop; landmarks, one `h1` and an ordered heading outline; explicit `role="list"` on the vault steps for Safari/VoiceOver.
- Visible `:focus-visible` rings (`3 px solid #E0C8FF`, 3 px offset on dark; ink rings on bright/pastel surfaces); focus is never removed without a replacement.
- Keyboard support: arrow/Home/End on tab groups and the PR sliding track (ArrowLeft/ArrowRight/Home/End); Enter/Space on buttons; `role="tab"`/`role="tabpanel"` wiring; error-summary focus and movement.
- Touch targets: interactive controls are at least 44 × 44 px at 1440, 768, 390 and 320 px — including the PR pager arrows.
- Contrast is checked against the actual background stops, including gradient ends and glows; measured pairs are listed in `DESIGN_NOTES.md`.
- **Reduced motion (`prefers-reduced-motion: reduce`):** smooth scrolling, reveals, counters, the ambient aurora/rings/stars/dust, cursor aura, tickers, hero tile bobbing and wave fields, sheet stacking transforms, vault rings/chips/door motion, contact orbit and pill animation all stop or collapse to a static frame. Scroll/pointer variables (`--hp`, `--vp`, `--vx/--vy`, `--rx`, `--lag-y`, `--dx/--dy`, `--mag-x/--mag-y`, scene `--scroll`, `data-chapter`) are never written. Field sheets unstack; every reveal is visible at load with final counter values. V6: the signal ticker wraps as a static strip, micro-charts draw at rest and the PR window becomes a static two-column grid with the pager hidden. V8: each WebGL mesh paints one still frame, scroll lag and repo slide are disabled.
- **High contrast (`prefers-contrast: more`):** the canvas scene, cursor aura, hero decoration and V8 3D objects are hidden; surfaces flatten to opaque near-black/violet; secondary text and hairlines lift; masks and backdrop filters are removed; focus rings thicken. V6 surfaces (ticker, glance tiles, PR cards, meters) and V7 glows get the same treatment.
- **Without JavaScript:** all copy, links and sections render, field sheets remain in normal flow, the PR list flows as static cards, and no content depends on script to be visible. The V8 canvases stay empty (decoration only).

## QA

Run on 28 December 2026 with Windows Chrome 159.0.8154.113, Node 24.19.0, `playwright-core` 1.66.1 and `axe-core` 4.14.1 against `http://127.0.0.1:4173/`.

```powershell
npm test            # 160 interaction / layout / focus / reduced-motion checks
npm run test:axe    # axe-core scans (17 states)
npx --yes html-validate@10 index.html
```

| Check | Result |
| --- | --- |
| `npm test` | **160 / 160 passed** — content and link safety (50 blank-target links; reel absent), tracer tabs, toolkit tabs, TDL board, gesture buttons, RAG trace, kinetic band, field sheets, vault (rings, chips, steps, scroll and pointer motion), public signal figures, dispatches, repo explorer, scroll UI, contact form, skip link, touch targets, overflow at 21 widths from 320 to 1920 px, mobile 390 layout, V3/V4 ambient scene and chapter theming, V5 Superconscious palette/type/surfaces/wordmark, V6 ticker, stat micro-charts, PR sliding window and keyboard controls, glance tiles, pill meters, scaled sheet meters, repository indices, and reduced-motion behaviour of all of the above including V6/V7 and the V8 WebGL still frame with no lag or slide variables |
| `npm run test:axe` | **17 scans · 0 violations · 899 passing rule groups** across desktop 1440 (initial, explorer filtered/empty, alternate tabs/gesture/RAG/board, vault revealed, contact finale revealed, form errors, valid form), mobile 390 (initial, gesture, explorer, vault, form errors), 320 px (initial, vault) and reduced motion 1280 (initial, vault). Each scan returns one “incomplete” color-contrast item for gradient/translucent backgrounds that axe cannot compute automatically; those text pairs were reviewed manually (see `DESIGN_NOTES.md`) |
| `npx html-validate@10 index.html` | **0 errors, 0 warnings** |
| Screenshot QA | Playwright captures at 1440, 1024, 768, 390 and 320 px across the V6 surfaces (signal top/stats, GitHub, dispatch, repos, about, proof, sheet 04 snapshots), the V8 3D objects (hero knot, kinetic torus, contact icosahedron) and 1440 reduced-motion and high-contrast passes: zero horizontal overflow, zero console errors |
| High-contrast emulation | `prefers-contrast: more` verified at 1440: flat ticker, opaque glance tiles and PR cards, 3D objects hidden, no masks, no overflow, no console errors |
| Manual click audit | In-page navigation lands below the header; skip link moves focus to `main`; all interactive controls change state; the PR pager and keyboard move the track one card at a time and disable at both ends |

The audit script waits for finite CSS transitions to settle before each axe run, so blended mid-transition colors are never sampled.

`tests/` defaults to Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`; override with `CHROME_PATH` and `SITE_URL`.

## Performance shape

| Asset | Raw | Gzip |
| --- | --- | --- |
| `index.html` | 141.8 kB | 24.3 kB |
| `styles.css` | 264.9 kB | 47.2 kB |
| `script.js` | 55.7 kB | 14.3 kB |
| Fonts loaded (4 woff2: Instrument Sans regular + italic, JetBrains Mono, Instrument Serif italic) | 115.4 kB | n/a (woff2 already compressed) |
| Portrait | 74.2 kB | n/a (PNG) |

No framework, animation library, icon pack or third-party request ships with the page.

## Known limits and assumptions

- Only headless Chrome was exercised automatically. Firefox, Safari and real screen readers were not run; the `role="list"` workaround, `text-wrap` enhancements, `prefers-contrast` rules and reduced-motion rules follow standard practice but deserve a real-device pass.
- `mailto:` depends on a configured mail client. The form deliberately makes no network request.
- The public-signal figures are a point-in-time snapshot and will drift; the links remain live.
- LinkedIn posts remain the one requested content type not represented, because the data could not be retrieved. See “Content sources and honesty”.
- `prefers-contrast: more` has limited OS/browser support and was verified via CDP emulation; high-contrast/forced-colors users on Windows still get the browser's forced-colors handling.
- On touch devices the PR sliding window peeks the next card at the right edge; a horizontal swipe or the 44 px arrow buttons move it. On desktop it shows two full cards per view.
- `src/index.template.html` is an unused earlier template and still carries its original placeholder content; it is not part of the build.
- The V8 3D objects require WebGL; without it they simply stay blank (decoration only). The reel CSS from earlier layers remains inert in `styles.css` until a future cleanup.

See `DESIGN_NOTES.md` for the design read, palette history, V5–V8 design decisions, motion system, contrast table, self-critique and QA log.
