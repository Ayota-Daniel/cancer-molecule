# Project state

Memory of the project. Read at the start of every session; update at the end of every phase.
Last update: 2026-12-20, end of phase 2 (branch `phase-2-lessons-2-4`, started from `phase-1-engine` because phase 1 was not merged yet).

## DECIDED

- **Stack:** Vite + React + TypeScript, static build, deployed on Vercel. React Router (declarative mode), GSAP, three.js. Vitest + Playwright.
  Versions: React 19.3, React Router 8.5, Vite 8.4, TypeScript 7.1, GSAP 3.15, three.js 0.187 (r187), Vitest 5.1, Playwright 1.66.
- **URLs:** `/:locale/:chapterId/:lessonId/:step`, step counted from 1. Lesson slugs = prototype ids, identical in every locale.
- **Structure vs content:** structure in `src/course/` (scenes, modes, sources), words in `src/content/<locale>/` (Markdown texts, scene labels). Scenes contain no prose. Labels may be functions when wording depends on numbers (plurals).
- **Markdown:** own small renderer (paragraphs, bold, italic, bulleted and numbered lists), no HTML.
- **Scene lifecycle:** visited scenes stay mounted for the whole lesson; `useSceneBag` = prototype's `enter`/`leave` + `makeBag`, built on `gsap.context()` plus timers. `bag.untracked()` for the rare animation that must finish even if the step changes.
- **A hidden scene keeps the mode of the last step that showed it** (phase 2), so scenes can render from their mode.
- **3D:** one `<Viewer3D>` component owns renderer, camera, controls, resize and disposal (WebGL context included); scenes draw through builders (`buildMolecule`, `buildHelix`). react-three-fiber and a shared renderer rejected.
- **3D look:** three.js r187 defaults (colour management on), light intensities × π to keep the prototype's brightness (owner's choice, phase 2).
- **Shared 3D molecule scene:** labels keyed by molecule and by group, mode lists molecule keys and group colours.
- **Lazy 3D:** 3D scenes are loaded with `React.lazy` (`src/scenes/lazy3d.ts`), because the first load passed 250 KB gzipped with three.js (agreed threshold).
- **Sources:** a source is attached to a step only when the number was found on the source page. Unconfirmed numbers are listed in OPEN; new sources are added only with the owner's approval.
- **Router transitions off** (`useTransitions={false}`).
- **English:** `/en/...` redirects to the same step in French until English content exists (phase 5).
- **Fonts:** self-hosted with `@fontsource`.
- **Unported lessons** (5–8) appear in the lesson bar and show a "port in progress" notice.
- **Per-step sources line** under the step text, in addition to the footer list.
- **Prototype behaviours kept on purpose:** "Previous" from a lesson's first step goes to the *first* step of the previous lesson; the stage has `aria-live="polite"`.

## IMPLEMENTED

- Phase 1: scaffold, styles, step engine, lesson 1, Vitest, Playwright smoke test, `vercel.json`, docs.
- Phase 2:
  - 3D: `Viewer3D`, `viewer.ts`, `buildMolecule`, `buildHelix`, `molecules.ts` (12 molecules converted from `mols.js` by a script), `MoleculeScene`.
  - Lesson 2 "Atomes et liaisons": 6 steps; scenes Bohr, Bond, Polar, HydrogenBond, Melt + shared 3D molecules.
  - Lesson 3 "L'eau et les quatre familles": 6 steps; scenes CellWater, OilWater, Polymer, Membrane, Families + shared 3D molecules.
  - Lesson 4 "L'ADN": 6 steps; scenes Pairing, Helix (3D), Packing, Replication + shared 3D molecules (nucleotide with groups, four bases).
  - `Figures` shared component; lazy loading of 3D scenes; sources confirmed on their pages attached to steps.
  - Small deviation from the prototype: in the packing scene the pressed level button now follows the animation (the prototype pressed the last level as soon as the sequence started). The prototype's unused `paint` and `start` options of the molecule scene were not ported.

## VERIFIED

- `npm run build` passes. First load 140.6 KB gzipped; three.js chunk 140.7 KB, loaded on the first 3D step (before lazy loading: 286.5 KB).
- `npm test`: 132 tests pass, including the verbatim French text of lessons 1–4 against the prototype and the molecule coordinates against `mols.js`.
- `npm run test:e2e`: 10 tests pass (5 × desktop 1280 px and phone 360 px): every step of lessons 1–4 and the 4 placeholders via "Suivant" and by URL, no console error, no horizontal overflow, every 3D step draws a canvas, arrow keys, redirects, and 12 back-and-forth switches between 3D lessons without exceeding the WebGL context limit. That last test was checked by disabling disposal on purpose: it fails with "Too many active WebGL contexts", then passes again once restored.
- In the browser (dev server): every scene of lessons 2–4 played, buttons and slider used (Bohr elements, H₂ and CH₄, polarity, hydrogen bonds, melting at 95 °C, water filling, oil/water, polymer, fatty acid, membrane bilayer and cell, families, nucleotide groups, pairing puzzle with a wrong and right pieces, helix top view, packing, replication). No console errors.
- Prototype vs port screenshots, light theme, reduced motion (Bohr, methane, membrane, nucleotide, helix, packing): same layout, same 3D shapes and brightness.
- Source pages read (by a page-reading agent, and in the browser for Smithsonian and Alberts): see OPEN for what they confirm or not.

## OPEN

### Numbers and sources (text unchanged; decisions needed)

Confirmed on the source pages and attached: 37.2 trillion cells (Smithsonian), 23 chromosome pairs (NHGRI, ACS), NCI's definition of cancer and "genetic disease", 3 billion base pairs and A–T / C–G pairing (NHGRI), cells are 70 % water (Alberts chapter page), mutation rate below 10⁻⁹ after proofreading and repair (Ganai & Johansson).

Not found on any registry page (need a source, or a change of text that you decide):
- Lesson 1: 30 000 milliards of cells (probably Sender, Fuchs & Milo 2016, not in the registry); cells of 10–30 µm; DNA 2 nm wide; 50 000 DNA widths per hair (calculation, hair width unsourced); zoom labels ≈ 1,7 m, ≈ 1 mm, ≈ 20 µm, ≈ 6 µm.
- Lesson 1: 330 milliards cells/day, ≈ 4 million/s, mostly blood and gut — the cited Weizmann page **cannot be loaded: its TLS certificate has expired** (also a broken link for learners). The underlying paper (Sender & Milo, Nature Medicine 2021) could replace it.
- Lesson 2: atom ≈ 0.1 nm; hydrogen bond "plus de 20 fois plus faible"; angles ≈ 109° and ≈ 104°; strands separate at 90–95 °C; PCR at ≈ 95 °C; A–T 2 and G–C 3 hydrogen bonds.
- Lesson 3: proteins are the largest part of the dry mass.
- Lesson 4: 2 nm diameter; 10.5 base pairs per turn; 3.4 nm per turn; 1953, Watson & Crick, Franklin's X-ray images; ≈ 2 m of DNA per cell; ≈ 6 µm nucleus; ≈ 2 turns around histones.
- The Alberts chapter page (NBK21068) is only the chapter's introduction; its sections (bond energies, geometry) would cover several lesson 2 numbers. Proposal: cite the section pages.

### Content flags (to decide; text unchanged)

- **Lesson 4, step 4:** "un tour complet tous les 10,5 paires de bases environ, soit à peu près 3,4 nanomètres", plus the "≈ 3,4 nm par tour" figure. 10.5 × 0.34 nm ≈ 3.6 nm; 3.4 nm corresponds to the classic 10 bp/turn fibre model (Watson & Crick 1953), 10.5 bp/turn to DNA in solution (Wang 1979). Either "10 paires… 3,4 nm" or "10,5 paires… 3,6 nm" would be consistent. The 3D helix is drawn with 10.5 bp/turn and 0.34 nm per pair, so 3.6 nm per turn.
- **Lesson 4, step 5:** "environ deux tours autour… des histones": a nucleosome core wraps about 1.65 turns (147 bp). Acceptable as "environ", flagged for information.
- **Lesson 4, step 6:** the replication scene shows one error in ten copied bases (a visual exaggeration); its caption does not say so. Brief rule: "never present a simplification as exact". Proposal: add "(erreurs très exagérées)" or similar to the caption.

### Accessibility (phase 4)

- The stage's `aria-live="polite"` announces fast-changing counters (tissue, replication).
- Map stops are `<g role="link">`; the pairing pieces, the 3D molecules and the oil/water particles have no keyboard interaction beyond their buttons; scenes have no text alternative beyond their `aria-label`.
- The temperature slider's accessible name is "Température :" without the value.

### Other

- Not merged: `phase-1-engine` and `phase-2-lessons-2-4` wait for the owner's review. No GitHub remote, so no pull request. Not deployed to Vercel.
- The keyboard test waits 200 ms after the first render (React attaches the listener just after it).
- The smoke suite takes about 1.2 minutes (WebGL test ≈ 40 s per width).
