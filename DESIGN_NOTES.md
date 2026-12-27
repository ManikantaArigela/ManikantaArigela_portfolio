# Design notes — Manikanta Arigela portfolio

Working notes for the “Data in. Useful things out.” portfolio in this folder. They record the brief, the visual thesis and palette shift, how the reference images and videos were translated into sections, how the interaction and motion systems work, what testing changed, and what remains unverified.

## 1. Design read

- **Subject.** Arigela Durga Sai Manikanta (“Manikanta Arigela”), an AI & Data Science undergraduate at KIET (Class of 2028), Junior Developer Intern at C4GT Hub @ KIET and former Data Analyst Intern at Bluestock. He builds across data pipelines, applied AI and full-stack interfaces.
- **Audience.** Recruiters and engineers scanning for evidence of real work: internships, shipped repositories, open-source pull requests, public coding profiles and a working method. They decide in the first screen whether to keep scrolling.
- **Site job.** Make the range legible quickly (“five builds, three layers”: data, logic, interface), let visitors *play* with honest, labelled sketches of how each build works, show verifiable public proof, and make starting an email conversation one step away.
- **Tone.** Precise, warm, quietly confident. A signal desk, not a résumé in a card grid.
- **Constraints carried in.** No invented metrics, posts, testimonials, logos or awards; interactive demos labelled as sketches; static output with no runtime dependencies; responsive to 320 px; keyboard-operable; visible focus; reduced-motion support; contrast-conscious.

## 2. Visual thesis and palette

**Thesis.** Warm paper and midnight ink, sapphire for structure and action, and one amber accent reserved for highlights and key figures. Editorial scale contrast (huge display type against mono captions) with hard offset shadows and thin rules.

### Palette shift (26 Dec 2026)

The first build used cool chalk `#EEF1EC`, ink `#101820`, electric cobalt `#2140E6` and neon lime `#D9FF57`. Neon lime against electric cobalt read toy-like at large areas and the cool chalk felt clinical. The palette was recoloured globally to a warmer, lower-saturation set:

| Role | Before | After |
| --- | --- | --- |
| Paper | `#EEF1EC` | `#F3F0E8` (warm porcelain) |
| Raised surface | `#F8FAF6` | `#FBF9F4` |
| Cool wash | `#DCE3F8` | `#E4E9F4` |
| Ink | `#101820` | `#0F1A2E` (midnight navy) |
| Secondary ink | `#3D4A55` | `#46536A` |
| Muted on dark | `#B9C4CC` | `#A8B5C9` |
| Sapphire accent / buttons | `#2140E6` | `#1F3FC4` (deep `#152C8C`) |
| Highlight accent (`--lime` token) | `#D9FF57` | `#F0BE4F` (amber) |

Decisions:

- **Keep token names, change values.** `--lime` still names the accent so every component, test hook and inline `rgba(...)` tint moved together; the token is documented as amber.
- **Ramp the supporting tints too.** The data-viz surfaces, GitHub heatmap ramp, poster gradients and night-stage glows were remapped by hand rather than only swapping the six main hexes, so no neon-lime or electric-blue leftovers sit on warm paper.
- **Contrast after the shift.** Ink on chalk ≈ 15.3:1, sapphire on chalk ≈ 7.2:1, amber on ink ≈ 10.1:1, ink on amber ≈ 10.1:1, muted chalk-soft on ink ≈ 8.4:1, ink-soft on chalk ≈ 6.8:1. The rose accents on the warm stage were darkened to keep body copy legible.
- **Motion contrast.** Dark bands (reel, vault, contact finale) use navy rather than black, with amber and sapphire accents, so they feel related to the light sections instead of bolted on.

### Typography and devices

- **Bricolage Grotesque** for display and headings; **Instrument Sans** (roman + italic) for body; **JetBrains Mono** for labels, data and captions. All woff2, self-hosted.
- Hard offset shadows (sapphire on light cards, ink on tiles, amber on selection), 2 px radii on editorial surfaces, pill shapes only for the floating header, chips and small status pills.
- Numbered eyebrows (`01`, `02` …) and mono captions make the page read like a working file.

## 3. Reference-driven sections

Two earlier reference images drove the kinetic band and stacked field sheets; three reference videos added the hero deck, floating pill header, poster reel, vault and contact finale.

### From the reference videos

- **Hero deck (v2 energy, contained).** Decorative `aria-hidden` tiles orbit the headline: SQL, arrow, portrait, bars, RAG and a pill, arranged around a rotating dashed ring. Tiles float on their own loops; scrolling drives `--hp` (0 → 1) and lifts the deck by 34 px. The deck is strictly decorative — it is hidden from assistive tech, its image has an empty `alt`, and it disappears below 1000 px so it never crowds the headline.
- **Floating pill header (v2).** At ≥ 900 px the header becomes a fixed, centred, frosted pill (`border-radius: 999px`, `backdrop-filter: blur(18px)`, 66 px tall, 14 px from the top). Anchor targets keep a scroll margin so headings clear it. Below 900 px the sticky bar returns.
- **The reel (`#reel`, v3).** Two lanes of real project posters travel in opposite directions (52 s normal, 64 s reverse), each duplicated so the loop is seamless. Three diagonal ribbons (chalk, amber, sapphire) cross the stage with repeating phrases. Implementation notes:
  - The five lead posters are real links; the duplicates are also real links but sit in `aria-hidden` groups with `tabindex="-1"`, so a pointer user can click whichever copy is under the cursor while keyboard and screen-reader users meet exactly five links.
  - Hovering or focusing `.reel__window` pauses both lanes and all ribbons; touch targets are ≥ 252 × 344 px.
  - `--rp` tilts the whole strip gently with scroll; a spotlight follows the pointer on each poster.
  - Copy is explicit: “Posters are typeset summaries, not screenshots — the links open the real repositories.”
- **The working vault (`#vault`, v1).** Deep navy stage with a mechanical door: three concentric ring SVGs (outer 52 s, mid 34 s reverse, inner 21 s) around a core reading “data in / M. / useful out”. Four glass chips float over the door with real toolkit text. Scroll drives `--vp` (door rotation); on fine pointers the pointer position drives `--vx/--vy` 3D tilt. Below the door, three numbered steps — 01 ingest, 02 reason, 03 ship — carry the actual working method with real tools and projects. On ≤ 680 px the chips hide and the visual narrows to 360 px; columns stack at ≤ 980 px / steps go single-column at ≤ 420 px.
- **Contact finale (v2).** A midnight-navy night grid with radial glows and three slow orbit rings. The heading ends in “useful.” inside an amber pill. The form card keeps its sapphire offset shadow, so the card reads as a physical sheet on the desk.

### From the reference images

- **Kinetic band.** Giant “more” lettering around four real anchor tiles (about, work, signal, stack) on warm paper with dot grid, glow and ticker.
- **Field sheets (`#frames`).** Four stacked dossier sheets (`profile`, `words`, `builds`, `figures`) that pin, dim and settle over one another on desktop; on mobile they unstack to normal flow.

## 4. Interaction and motion rules

- **Interaction first, decoration second.** Every control does something real: tabs switch panels, gesture buttons change the sketch, RAG trace advances, tasks move, repo filters and search narrow 25 repositories, vault/reel links jump or open repositories, the form validates and opens a `mailto:` draft.
- **Scroll-driven values are single CSS custom properties.** `updateBands(y)` runs at the end of `updateScrollUI` and writes `--hp` (hero deck), `--rp` (reel tilt) and `--vp` (vault door). Only the active bands are updated; the pointer handler writes `--vx/--vy` only on fine pointers and only while the vault is on screen.
- **JavaScript is enhancement.** Content, links, headings and the reel posters render without script. Reveal elements only hide when the enhancement class is active.
- **Reduced motion is a full alternate state**, not a speed-up:
  - smooth scrolling off; reveals complete at load; counters at final values; tickers/tiles/glow frozen at a single frame (`.001ms`, 1 iteration);
  - hero deck and its orbit/tiles/pill static and `transform: none`;
  - reel: ribbons, lane B and duplicate groups `display: none`; lane A becomes a static, horizontally scrollable, snap-aligned strip of five real poster links; tilt removed;
  - vault: rings, chips, aura and door pseudo-element have no animation; door rests upright at `translate(-50%, -50%)`; no `--vp/--vx/--vy`;
  - contact: orbit rings and amber pill have no animation; orbit stays visible as a static graphic;
  - JS removes `--hp/--rp/--vp/--vx/--vy` whenever reduced motion matches.
- **Buttons audit.** A scripted real-click pass over every visible control found: all 25 buttons change state (transient status text for the RAG button, pressed states for gestures, selection for tabs, moved tasks, filtered repo counts, form errors/draft status); in-page anchors land below the header; skip link moves focus to `main`; a visible reel poster pauses on hover and opens its repository in a new tab. Moving reel posters are the one class of control that cannot be judged by a static hit-test, so they were verified with a real hover + click instead.

## 5. Content and honesty

- **Sources.** LinkedIn profile export (`Profile (1).pdf`, exported 21 Dec 2026), résumé, and the public GitHub, LeetCode and CodeChef profiles. Numbers are a **26 Dec 2026 snapshot**: 27 repositories, 134 LeetCode solved (86 easy / 39 medium / 9 hard), 360 CodeChef solved, 7 open upstream pull requests, 340 GitHub contributions in a year, 82.58 % diploma. Follow-up links stay live.
- **LinkedIn posts are not shown.** LinkedIn returned a login wall / HTTP 999 to automated access and no posts export was available locally. Rather than invent or paraphrase posts, the page shows only the exported profile fields (headline, summary quote, top skills, experience, education, portrait). Posts can be added verbatim if supplied.
- **Sketches, not screenshots.** The TDL board, gesture canvas and RAG trace are hand-built illustrations with explicit labels. The reel posters are typeset summaries, as stated under the reel.
- **Contact form.** Client-side validation only; opens a `mailto:` draft to `arigelamanikanta2005@gmail.com`; status copy says nothing was sent from the page.

## 6. QA log

Run on 26 December 2026 (Windows Chrome 159.0.8154.113, Node 24.19.0, `playwright-core` 1.66.1, `axe-core` 4.14.1, served at `http://127.0.0.1:4173/`).

- **`npm test` → 140 / 140 passed.** Covers content and all 70 `target="_blank"` links, tracer tabs and keyboard, toolkit tabs, TDL board, gesture buttons, RAG trace, kinetic band, reel (heading, 20 poster links with duplicate-tabindex rules, opposite lanes, ribbons, hover/focus pause, scroll tilt), field sheets, vault (rings, chips, steps, footer links, scroll rotation, pointer tilt), public signal figures, dispatches, repository explorer, scroll UI, hero deck and floating header, contact finale, contact form, skip link, 44 px targets, overflow at 21 widths (320–1920), mobile 390 layout/reel/vault, and reduced motion.
- **`npm run test:axe` → 21 scans, 0 violations.** States include desktop 1440 (initial, explorer filtered and empty, alternate tabs/gesture/RAG/board, reel revealed, vault revealed, contact finale revealed, form errors, valid form), mobile 390 (initial, gesture, explorer, reel, vault, form errors), 320 (initial, reel, vault) and reduced motion 1280 (initial, reel, vault). Each scan reports one “incomplete” color-contrast item for gradient/translucent backgrounds axe cannot compute automatically; those token pairs were checked manually (see §2).
- **`npx html-validate@10 index.html` → 0 errors, 0 warnings.** One deliberate exception is documented inline: `role="list"` on the vault `<ol>` keeps list semantics in Safari/VoiceOver after `list-style` is removed, so the redundant-role/prefer-native warnings are disabled for that single element.
- **Overflow and runtime.** Full-page scroll sampling at 1440, 1280, 1024, 768, 390 and 320 shows zero horizontal overflow and no console errors.
- **Visual review.** Desktop 1440 and mobile 390 screenshots of every section were reviewed after the palette shift; fixes during the build included containing the rotating hero orbit at 1024 px with `overflow-x: clip`, keeping the reel window focusable with `role="group"` and a tabindex, giving the vault steps a list role, and adding the poster spotlight.

## 7. Self-critique and open items

- **Motion volume vs. calm.** The page is intentionally dense with motion, but motion is concentrated in three dark bands and the hero deck. If it feels busy, the first dials to turn down are the ribbon count in `#reel` and the hero tile float; both are single CSS rules.
- **The reel is the heaviest section.** Twenty poster links (ten decorative duplicates) duplicate link semantics for pointer users. The duplicate copies are hidden from assistive tech and removed from tab order, and the links all resolve to real repositories.
- **Two header breakpoints.** 900 px switches header style and 1000 px switches the hero deck. Between 900 and 999 px the layout is valid but the deck appears just below its breakpoint; QA screenshots covered 1024, 768, 390 and 320, and overflow tests covered 21 widths, but a dedicated 900–999 px visual pass would be worthwhile.
- **Axe cannot fully score gradient backgrounds.** The “incomplete” contrast items are reviewed manually above rather than auto-confirmed; real-device VoiceOver/NVDA passes and Firefox/Safari smoke tests remain outstanding.
- **LinkedIn posts.** Still missing pending a data source. Do not add fabricated posts to fill the LinkedIn card.
- **Snapshot drift.** Public counts (LeetCode, CodeChef, GitHub, PRs) will age; update the constants and copy when refreshing the snapshot.

## 8. Files

- `src/index.html`, `src/styles.css`, `src/script.js` — sources; `npm run build` copies them to the root.
- `tests/interactions.mjs`, `tests/audit.mjs` — Playwright and axe suites.
- `README.md` — run/build instructions, section overview, QA results and limits.
