<<<<<<< HEAD
# Manikanta Arigela — portfolio

**“Data in. Useful things out.”** A static, single-page portfolio for **Arigela Durga Sai Manikanta** (“Manikanta Arigela”), an AI & Data Science undergraduate at KIET building across data pipelines, applied AI and full-stack interfaces.

The page is a *signal desk*: warm porcelain paper, midnight-navy ink, sapphire blue for structure and interactions, and a single warm amber accent. It mixes editorial typography, hand-built interactive sketches of real projects, public-profile snapshots and motion sections (a moving poster reel, a mechanical vault door, a stacked dossier and a night-grid contact finale).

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
| `src/styles.css` | Tokens, typography, layout, responsive rules, motion and focus styles |
| `src/script.js` | Tabs, gesture sketch, RAG trace, task board, repository explorer, reel/vault scroll and pointer motion, reveal + count-up, form validation and `mailto:` handoff |
| `scripts/build.mjs` | Copies the three source files to the project root and prints their sizes |
| `assets/fonts/` | Four self-hosted woff2 files plus SIL OFL licence texts |
| `assets/img/manikanta-portrait.png` | Portrait used in the LinkedIn card and hero tile |
| `tests/interactions.mjs` | Optional Playwright interaction, layout, focus and reduced-motion checks |
| `tests/audit.mjs` | Optional axe-core accessibility scans across desktop, mobile, 320 px and reduced-motion states |
| `DESIGN_NOTES.md` | Design decisions, palette shift, motion system, self-critique and QA log |

Editing the generated root files directly is overwritten on the next build.

## What is on the page

Section order: hero → project tracer → work (TDL) → Hand Gesture Platform → CIEverse + RAG trace → more builds → **reel** → kinetic band → field sheets → toolkit → **vault** → public signal → dispatches → repository explorer → about / journey → proof → **contact** → footer.

- **Hero.** “Data in. Useful things out.” with a portrait tile and a decorative desktop deck (SQL, arrow, portrait, bars, RAG and a “data in → useful things out” pill) orbiting a dashed ring. The deck drifts with scroll via `--hp` and is hidden below 1000 px.
- **Header.** A fixed floating frosted pill on desktop (≥ 900 px), centred with a backdrop blur; the existing sticky header returns on mobile/tablet. Scroll progress, a percentage readout and `aria-current` follow the section in view.
- **Project tracer.** Five tabs (TDL, C4GT Portal, Hand Gesture, CIEverse, AI Chatbot) with roving focus, arrow/Home/End keys and a brief signal-beam transition.
- **Work — TDL.** A static description plus an interactive, keyboard-operable task-flow sketch (move tasks between Backlog, In progress and Done). Labelled as a hand-built sketch, not a screenshot.
- **Hand Gesture Platform.** Four gesture buttons (Pinch, Swipe, Fist, Peace) switch a small SVG canvas illustration and a live readout.
- **CIEverse.** A four-step RAG trace (embed → retrieve → ground → draft) that highlights each step in turn and announces the finished state.
- **More builds.** C4GT Attendance Management Portal and AI Chatbot Application, with their real stacks and repository links.
- **The reel (`#reel`).** A dark stage with two looping lanes of five project posters (TDL, Hand Gesture Platform, CIEverse, C4GT Attendance Portal, AI Chatbot). Every poster — including the decorative duplicate copies — is a real link to the correct repository; duplicates are `aria-hidden` and removed from the tab order. Three diagonal marquee ribbons (chalk, amber, sapphire) cross the stage. Lanes and ribbons pause on hover or focus within; `--rp` adds a scroll-linked tilt. Under reduced motion the reel collapses to one static, horizontally scrollable strip of five links.
- **Kinetic band.** Giant “more” lettering around four real anchor tiles, a looping ticker, bob and glow animations. Clicking the toolkit tile jumps to `#stack` below the sticky header.
- **Field sheets (`#frames`).** Four dossier sheets stack, stick and dim as you scroll (desktop), then unstack into normal flow on small screens. Content: profile, 18 toolkit words, five builds and four live-updating figures.
- **Toolkit (`#stack`).** Six vertical tabs (Data & pipelines, AI & ML, Web & APIs, Languages, Databases, Tools) with keyboard wrapping and an amber-on-navy selected state.
- **The vault (`#vault`).** A deep-navy band with a mechanical door (three concentric ring SVGs rotating at different speeds around a “data in / M. / useful out” core), four floating glass chips (Python · SQL, Apache Airflow, FAISS + RAG, React · FastAPI), scroll-linked rotation (`--vp`) and fine-pointer 3D tilt (`--vx/--vy`). Three numbered “moves” — ingest, reason, ship — describe the working method with real tools and projects.
- **Public signal (`#signal`).** Count-up counters, a GitHub contribution heatmap, a LeetCode difficulty ring and language bars, a 91-day CodeChef submission chart and a LinkedIn card built from the exported profile.
- **Dispatches.** Seven open upstream pull requests listed with real repository, number, title and date, each linking to the live PR.
- **Repository explorer.** 25 listed repositories (of 27 public GitHub repos: 22 original · 5 working forks) with category filters, live search, an empty state with reset and live result count.
- **About / journey / proof.** First-person bio, experience and education timeline, and a proof grid (LeetCode, CodeChef, certifications, hackathons, LinkedIn).
- **Contact finale.** A midnight-navy night grid with three decorative orbit rings, a heading whose “useful.” sits in an amber tile, contact links and the form.
- **Contact form.** Visible labels, native validation disabled in favour of scripted validation, a focused error summary linking to each field, inline errors, preserved input, and a `mailto:` draft handoff. It states clearly that nothing is sent or stored from the page.

## Palette and type

Tokens live at the top of `src/styles.css`.

| Role | Token | Hex |
| --- | --- | --- |
| Paper | `--chalk` | `#F3F0E8` (warm porcelain) |
| Raised surface | `--surface` | `#FBF9F4` |
| Cool wash | `--wash` | `#E4E9F4` |
| Text | `--ink` | `#0F1A2E` (midnight navy) |
| Secondary text | `--ink-soft` | `#46536A` |
| Light-on-dark secondary | `--chalk-soft` | `#A8B5C9` |
| Sapphire (links, buttons, focus, structure) | `--cobalt` / `--cobalt-deep` | `#1F3FC4` / `#152C8C` |
| Amber accent | `--lime` | `#F0BE4F` |
| Error | `--danger` | `#B3261E` |

The `--lime` token name is kept for continuity even though the accent is now amber; its role (highlight, focus-on-dark, selection, key figures) is unchanged. The earlier palette (chalk/ink/cobalt/neon lime) was replaced in December 2026 with the warmer, lower-saturation set above.

Typefaces: **Bricolage Grotesque** (display), **Instrument Sans** roman + italic (body), **JetBrains Mono** (labels, data, captions). All are self-hosted woff2 files under the SIL Open Font License 1.1, with licence texts in `assets/fonts/`.

## Content sources and honesty

- **Profile facts** come from the LinkedIn profile export (`Profile (1).pdf`, exported 21 Dec 2026), the résumé, and the public GitHub, LeetCode and CodeChef profiles. Counts and figures are a **26 December 2026 snapshot**; links go to the live pages.
- **Every external link** (70 `target="_blank"` links in total) uses `rel="noopener noreferrer"` and points to a real repository, pull request or public profile.
- **Interactive demos are labelled illustrative sketches**, not screenshots. The TDL board, gesture canvas and RAG trace are hand-built to explain each project; the posters in the reel are typeset summaries, not product screenshots.
- **No fabricated proof.** There are no invented testimonials, logos, awards, client results or metrics. Figures shown on the page are the snapshot values above.
- **LinkedIn posts are not included.** LinkedIn blocked automated access for this build (login wall / HTTP 999). No posts were invented, paraphrased or replaced with mock posts. The LinkedIn card only shows fields present in the exported profile. If you export your posts (or paste the text), they can be added as a real section.
- **Contact form:** validates locally, then opens a `mailto:` draft addressed to `arigelamanikanta2005@gmail.com`; nothing is sent or stored from the page. Delivery depends on the visitor having a mail client configured.

## Accessibility and motion

- Target standard: WCAG 2.2 AA for a static, JavaScript-enhanced page.
- Skip link as the first tab stop; landmarks, one `h1` and an ordered heading outline; explicit `role="list"` on the vault steps for Safari/VoiceOver.
- Visible `:focus-visible` rings (3 px sapphire on light, 3 px amber on dark); focus is never removed without a replacement.
- Keyboard support: arrow/Home/End on tab groups, Enter/Space on buttons, `role="tab"`/`role="tabpanel"` wiring, focusable reel window (`role="group"`) with pause instructions, error-summary focus and movement.
- Touch targets: interactive controls are at least 44 × 44 px at 1440, 768, 390 and 320 px.
- Body colours are checked against their actual surfaces (ink on chalk ≈ 15:1; sapphire on chalk ≈ 7:1; amber on ink ≈ 10:1; ink on amber ≈ 10:1).
- **Reduced motion (`prefers-reduced-motion: reduce`):** smooth scrolling, reveals, counters, tickers, tile bobbing, glow drift, orbit/deck/tile motion, reel lanes and ribbons, vault rings/chips/door motion, contact orbit and pill animation all stop or collapse to a frame. Scroll/pointer variables (`--hp`, `--rp`, `--vp`, `--vx`, `--vy`) are removed. The reel becomes one horizontally swipeable lane of five real links; field sheets unstack; every reveal is visible at load with final counter values.
- **Without JavaScript:** all copy, links and sections render; the reel shows its posters, field sheets remain in normal flow, and no content depends on script to be visible.

## QA

Run on 26 December 2026 with Windows Chrome 159.0.8154.113, Node 24.19.0, `playwright-core` 1.66.1 and `axe-core` 4.14.1 against `http://127.0.0.1:4173/`.

```powershell
npm test            # 140 interaction / layout / focus / reduced-motion checks
npm run test:axe    # axe-core scans (21 states)
npx --yes html-validate@10 index.html
```

| Check | Result |
| --- | --- |
| `npm test` | **140 / 140 passed** — content and link safety (70 blank-target links), tracer tabs, toolkit tabs, TDL board, gesture buttons, RAG trace, kinetic band, reel (lanes, clickable poster links, ribbons, pause on hover/focus, tilt), field sheets, vault (rings, chips, steps, scroll and pointer motion), public signal figures, dispatches, repo explorer, scroll UI, contact form, skip link, touch targets, overflow at 21 widths from 320 to 1920 px, mobile 390 layout, reduced motion |
| `npm run test:axe` | **21 scans · 0 violations** across desktop 1440 (initial, explorer filtered/empty, alternate tabs/gesture/RAG/board, reel revealed, vault revealed, contact finale revealed, form errors, valid form), mobile 390 (initial, gesture, explorer, reel, vault, form errors), 320 px (initial, reel, vault) and reduced motion 1280 (initial, reel, vault). Each scan returns one “incomplete” color-contrast item for gradient/translucent backgrounds that axe cannot compute automatically; the affected text pairs were reviewed against the token values above. |
| `npx html-validate@10 index.html` | **0 errors, 0 warnings** |
| Manual click audit | In-page navigation works: the skip link moves focus to `main`; `#top` returns to the top (y=0) and `#work`, `#stack`, `#signal`, `#about`, `#contact` land below the floating header. All 25 visible buttons produce a state change or a visible in-progress status; a visible reel poster pauses its lanes on hover and opens its real repository in a new tab. |
| Overflow audit | No horizontal overflow at 320, 390, 768, 1024, 1280 or 1440 px; no console errors. |

QA screenshots are written to `<os.tmpdir>/manikanta-portfolio-qa/`. `tests/` defaults to Chrome at `C:/Program Files/Google/Chrome/Application/chrome.exe`; override with `CHROME_PATH` and `SITE_URL`.

## Performance shape

| Asset | Raw | Gzip |
| --- | --- | --- |
| `index.html` | 168.7 kB | 25.8 kB |
| `styles.css` | 122.2 kB | 22.5 kB |
| `script.js` | 25.9 kB | 7.4 kB |
| Fonts (4 woff2 files) + portrait | 299.8 kB | n/a (woff2 already compressed) |

No framework, animation library, icon pack or third-party request ships with the page.

## Known limits and assumptions

- Only headless Chrome was exercised automatically. Firefox, Safari and real screen readers were not run; the `role="list"` workaround and reduced-motion rules follow standard practice but deserve a real-device pass.
- `mailto:` depends on a configured mail client. The form deliberately makes no network request.
- The floating-vs-sticky header and the hero deck switch at CSS breakpoints (900 px and 1000 px); very narrow desktop windows between those widths use the sticky header with the deck visible.
- The public-signal figures are a point-in-time snapshot and will drift; the links remain live.
- LinkedIn posts remain the one requested content type not represented, because the data could not be retrieved. See “Content sources and honesty”.

See `DESIGN_NOTES.md` for the design read, palette shift, motion system, self-critique and QA log.
=======
# ManikantaArigela_portfolio
>>>>>>> f61e359baddd026e7d2b4c3087178f85becfc1e9
