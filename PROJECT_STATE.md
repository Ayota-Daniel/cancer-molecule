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
- **Sources:** a source is attached to a step only when the number was found on the source page. Unconfirmed numbers are listed in OPEN. Phase 2: the owner asked me to search for sources myself; 15 verified sources were added.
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

Every source below was read on its page; the step that shows the number cites it.

| Lesson | Number in the text | Source (registry id) | Status |
|---|---|---|---|
| 1 | 30 000 à 37 000 milliards de cellules | sender-fuchs-milo-2016-cell-count (3.0·10¹³), bianconi-2013-cell-count (37.2 trillion) | confirmed |
| 1 | cellules de 10 à 30 µm | bionumbers-cell-diameter: 15 µm, range 10–20 µm (cultured mammalian cells) | **source says 10–20 µm** |
| 1 | 46 chromosomes | nhgri-genomics-guide, alberts-dna-packaging | confirmed |
| 1 | ADN de 2 nm de large | openstax-dna-structure | confirmed |
| 1 | 50 000 largeurs d'ADN dans un cheveu | bionumbers-hair-diameter: scalp hair 60–80 µm (nano.gov: 80–100 µm) → 30 000 to 50 000 | **upper end only** |
| 1 | 330 milliards/jour, ≈ 4 millions/s, surtout sang et intestin | sender-milo-2021-turnover (0.33·10¹²/day, ~90 % blood; 330·10⁹ ÷ 86 400 s ≈ 3.8·10⁶/s) | confirmed |
| 1 | zoom: ≈ 1,7 m / ≈ 20 µm / ≈ 6 µm | Sender 2016 (reference man 1.70 m), BioNumbers (10–20 µm), Alberts (nucleus ≈ 6 µm) | confirmed |
| 1 | zoom: tissu ≈ 1 mm | none — illustrative field of view (the drawing shows ≈ 11 cells across, ≈ 0.2 mm) | **no source** |
| 2 | atome ≈ un dixième de milliardième de mètre | openstax-atomic-structure ("on the order of 10⁻¹⁰ m") | confirmed |
| 2 | liaison H plus de 20 fois plus faible | alberts-chemical-components, Table 2-2: covalent 90, hydrogen 4 (vacuum) / 1 (water) kcal/mol | confirmed |
| 2 | angles ≈ 109° et ≈ 104° | libretexts-molecular-geometry (109.5°, 104.5°) | confirmed |
| 2, 4 | A–T 2 liaisons, G–C 3 | openstax-dna-structure | confirmed |
| 2 | brins séparés vers 90–95 °C, PCR vers 95 °C | sigma-pcr (denaturation at 95 °C breaks the hydrogen bonds) | confirmed (95 °C) |
| 3 | 70 % d'eau | alberts-cell-chemistry, alberts-chemical-components | confirmed |
| 3 | protéines = la plus grande part du reste | none read yet (a 2020 review gives ≈ 60 % of dry mass, not checked) | **no source** |
| 3 | acide palmitique 16 carbones; glucose C₆H₁₂O₆, anneau 5 C + 1 O; TEP-scan | nist-palmitic-acid, openstax-carbohydrates, nci-radioactive-glucose | confirmed |
| 4 | 2 nm, 0,34 nm par paire, 3,4 nm par tour | openstax-dna-structure | confirmed |
| 4 | **10,5 paires par tour** | openstax-dna-structure says **10**; alberts-dna-structure text says "every ten base pairs" (figure legend 10.4) | **text inconsistent, see flags** |
| 4 | 1953, Watson & Crick, Franklin | openstax-dna-structure (Franklin's data), kcl-photograph-51 (25 April 1953) | confirmed |
| 4 | ≈ 2 m d'ADN, noyau de quelques µm | alberts-dna-packaging | confirmed |
| 4 | ≈ deux tours autour des histones | alberts-dna-packaging says **1.65 turns** | **approximate, see flags** |
| 4 | 6 milliards de bases, < 1 erreur par milliard | nhgri-genomics-guide (3 billion), ganai-johansson-dna-fidelity (< 10⁻⁹) | confirmed |

The Weizmann Institute page (prototype source) was removed: it no longer loads (expired TLS certificate). Sender & Milo 2021 replaces it.

### Content flags (proposed text changes, waiting for the owner)

1. **Lesson 4, step 4 (strong):** "un tour complet tous les 10,5 paires de bases environ, soit à peu près 3,4 nanomètres" → "tous les **10** paires de bases environ, soit à peu près 3,4 nanomètres" (10 × 0.34 nm = 3.4 nm, as OpenStax and Alberts). Same change in the "À retenir" box and the "≈ 10,5" figure; the 3D helix would then use 10 pairs per turn.
2. **Lesson 1, step 1:** "entre 10 et 30 micromètres" → "entre 10 et 20 micromètres" (BioNumbers).
3. **Lesson 1, step 1:** "environ 50 000" DNA widths per hair → "plusieurs dizaines de milliers" (hair 60–100 µm ÷ 2 nm = 30 000–50 000).
4. **Lesson 1, zoom label:** "Tissu · ≈ 1 mm" → "≈ 0,2 mm" (what the drawing shows) or no scale.
5. **Lesson 4, step 5:** "environ deux tours" → "un peu moins de deux tours" (1.65 turns, Alberts).
6. **Lesson 4, step 6:** add to the replication caption that errors are greatly exaggerated (one in ten in the animation, less than one per billion in reality).
7. **Lesson 3, step 1:** "les protéines (la part la plus importante)" still needs a source.

### Accessibility (phase 4)

- The stage's `aria-live="polite"` announces fast-changing counters (tissue, replication).
- Map stops are `<g role="link">`; the pairing pieces, the 3D molecules and the oil/water particles have no keyboard interaction beyond their buttons; scenes have no text alternative beyond their `aria-label`.
- The temperature slider's accessible name is "Température :" without the value.

### Other

- Not merged: `phase-1-engine` and `phase-2-lessons-2-4` wait for the owner's review. No GitHub remote, so no pull request. Not deployed to Vercel.
- The keyboard test waits 200 ms after the first render (React attaches the listener just after it).
- The smoke suite takes about 1.2 minutes (WebGL test ≈ 40 s per width).
