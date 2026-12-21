# Project state

Memory of the project. Read at the start of every session; update at the end of every phase.
Last update: 2026-12-21, end of phase 4 (branch `phase-4-polish`, from `main`; phases 1–3 are merged into `main` and pushed to GitHub).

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
- **Shared KRAS relay:** one `SignalingRelayScene` for lessons 6 and 7, `mode.stuck` (phase 3).
- **Language-specific scene data is content:** amino-acid names (`src/content/fr/aminoAcids.ts`), the "TON AMI VIT ICI" sentence and its words, quiz questions.
- **Per-step sources line** under the step text, in addition to the footer list.
- **Prototype behaviours kept on purpose:** "Previous" from a lesson's first step goes to the *first* step of the previous lesson; the stage has `aria-live="polite"`.

- **Phone readability (phase 4):** labels 1.6× bigger in drawings under 560 px; simplified layouts (labels below the drawing) only where they would collide or be cut. Desktop unchanged.
- **Protein viewer: 3Dmol.js** (BSD-3), lazy-loaded; NGL and Mol* rejected (heavier, harder to read). PDB files bundled in `public/pdb`, trimmed by `scripts/trim-pdb.mjs`.
- **Steps added on purpose** are listed in `ADDED_STEPS`; their text is new (not from the prototype) and needs the owner's approval.
- **Lesson 7, step 7 "KRAS en vrai"**: text approved as is by the owner (2026-12-21).

## IMPLEMENTED

- Phase 1: scaffold, styles, step engine, lesson 1, Vitest, Playwright smoke test, `vercel.json`, docs.
- Phase 2:
  - 3D: `Viewer3D`, `viewer.ts`, `buildMolecule`, `buildHelix`, `molecules.ts` (12 molecules converted from `mols.js` by a script), `MoleculeScene`.
  - Lesson 2 "Atomes et liaisons": 6 steps; scenes Bohr, Bond, Polar, HydrogenBond, Melt + shared 3D molecules.
  - Lesson 3 "L'eau et les quatre familles": 6 steps; scenes CellWater, OilWater, Polymer, Membrane, Families + shared 3D molecules.
  - Lesson 4 "L'ADN": 6 steps; scenes Pairing, Helix (3D), Packing, Replication + shared 3D molecules (nucleotide with groups, four bases).
  - `Figures` shared component; lazy loading of 3D scenes; sources confirmed on their pages attached to steps.
  - Small deviation from the prototype: in the packing scene the pressed level button now follows the animation (the prototype pressed the last level as soon as the sequence started). The prototype's unused `paint` and `start` options of the molecule scene were not ported.

- Phase 3:
  - `buildChain` (3D bead chain) and `FoldScene` (lazy), `SignalingRelayScene` (shared, stuck mode).
  - Lesson 5 "Du gène à la protéine": 6 steps (gene, transcription, splicing, codon wheel, ribosome, expression). The wheel and the ribosome translate with `src/genetics`.
  - Lesson 6 "Les protéines": 6 steps (3D amino acids, peptide bond, 3D folding ×2, enzyme, relay).
  - Lesson 7 "Les mutations": 7 steps (sentence, effects classified by `src/genetics`, causes, repair, KRAS codon 12 lab, stuck relay, accumulation).
  - Lesson 8 "Bilan et quiz": recap and 12-question quiz. **Chapter 1 is complete (44 steps)**; the "port in progress" placeholders are removed.
  - 9 more verified sources for lessons 5–8; ClinVar and Frontiers 2019 now cited by the KRAS lab.
  - Small fixes of prototype defects (invisible to the learner except the first two): exon labels and tRNA letters get their intended `lbl2` style (a duplicated `class` attribute dropped it); repair enzymes no longer pile up when the repair step is re-entered; the enzyme pocket resets with its button; the codon of the effects scene resets on each visit, as in the prototype.

- Phase 4:
  - Phone readability: `--label-boost`, `labelSize()`, `keep-size`, `only-wide` / `only-phone`; phone layouts for the Bohr atom, DNA melting, gene structure, cell composition; less boost for map and recap names; re-anchored "Divise-toi !" and "chromosome 12"; zoom pill fits its text. `docs/phone-before-after.png` shows 12 scenes before/after.
  - Real KRAS: `ProteinViewer`, PDB 4OBE (KRAS–GDP) and 6OIM (KRAS G12C + sotorasib), new lesson 7 step 7 "KRAS en vrai : la protéine en 3D" (new text, approved by the owner on 2026-12-21), sources RCSB 4OBE, RCSB 6OIM, Canon et al. 2019.
  - Accessibility: keyboard for 3D views and the codon wheel, arrow keys owned by focused scene elements, step announcements, live scene messages, group roles, reduced-motion fix in the recap.
  - Tests: axe on every step, keyboard test, reduced-motion walk, `test:e2e:dev`.

## VERIFIED

- Phase 4: `npm run build`, `npm test` (157) pass; `npm run test:e2e` 13 passed (desktop, phone, reduced-motion walk, axe on every step: 0 violations, keyboard test) and the same 13 against the dev server. Phone labels measured on every step at 360 px: free labels 9.8–11.3 px (were 5–7 px); map and recap names 8.8–8.9 px; letters inside shapes unchanged on purpose. Desktop label sizes checked unchanged (13/15 px). PDB IDs checked with the RCSB API (titles, ligands; residue 12 = Gly in 4OBE, Cys in 6OIM; Cys12–drug 1.8 Å, Gly12–GDP 3.2 Å computed from the files). KRAS step captured on desktop and phone with both structures, no console error.
- Phase 3: `npm run build` passes; `npm test` 157 tests pass (verbatim French text of all 8 lessons included); `npm run test:e2e` 10/10 on desktop and phone over all 44 steps. Every lesson 5–8 scene captured with Playwright, no console error (a dev-only `flushSync` error in the KRAS lab was found this way and fixed). Lesson 7 interactions and the full quiz played by script (insertion, nonsense, G12D, G12V cells growing, silent reset, repair broken, inherited timeline, 11/12 final score, restart). Prototype vs port captures of 7 key scenes: identical.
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
| 1 | cellules de 10 à 20 µm (was 30) | bionumbers-cell-diameter: 15 µm, range 10–20 µm | confirmed after change |
| 1 | 46 chromosomes | nhgri-genomics-guide, alberts-dna-packaging | confirmed |
| 1 | ADN de 2 nm de large | openstax-dna-structure | confirmed |
| 1 | plusieurs dizaines de milliers de largeurs d'ADN dans un cheveu (was 50 000) | bionumbers-hair-diameter: 60–80 µm (nano.gov: 80–100 µm) ÷ 2 nm | confirmed after change |
| 1 | 330 milliards/jour, ≈ 4 millions/s, surtout sang et intestin | sender-milo-2021-turnover (0.33·10¹²/day, ~90 % blood; 330·10⁹ ÷ 86 400 s ≈ 3.8·10⁶/s) | confirmed |
| 1 | zoom: ≈ 1,7 m / ≈ 20 µm / ≈ 6 µm | Sender 2016 (reference man 1.70 m), BioNumbers (10–20 µm), Alberts (nucleus ≈ 6 µm) | confirmed |
| 1 | zoom: tissu ≈ 0,2 mm (was 1 mm) | derived from the drawing: ≈ 11 cells of ≈ 20 µm (BioNumbers) | derived |
| 2 | atome ≈ un dixième de milliardième de mètre | openstax-atomic-structure ("on the order of 10⁻¹⁰ m") | confirmed |
| 2 | liaison H plus de 20 fois plus faible | alberts-chemical-components, Table 2-2: covalent 90, hydrogen 4 (vacuum) / 1 (water) kcal/mol | confirmed |
| 2 | angles ≈ 109° et ≈ 104° | libretexts-molecular-geometry (109.5°, 104.5°) | confirmed |
| 2, 4 | A–T 2 liaisons, G–C 3 | openstax-dna-structure | confirmed |
| 2 | brins séparés vers 90–95 °C, PCR vers 95 °C | sigma-pcr (denaturation at 95 °C breaks the hydrogen bonds) | confirmed (95 °C) |
| 3 | 70 % d'eau | alberts-cell-chemistry, alberts-chemical-components | confirmed |
| 3 | protéines = la plus grande part du reste | neurohr-amon-2020-cell-composition (protein 60 %, lipids 16 %, carbohydrates 7 %, RNA + DNA 5 % of dry mass) | confirmed |
| 3 | acide palmitique 16 carbones; glucose C₆H₁₂O₆, anneau 5 C + 1 O; TEP-scan | nist-palmitic-acid, openstax-carbohydrates, nci-radioactive-glucose | confirmed |
| 4 | 2 nm, 0,34 nm par paire, 3,4 nm par tour | openstax-dna-structure | confirmed |
| 4 | 10 paires par tour (was 10,5) | openstax-dna-structure (10), alberts-dna-structure ("every ten base pairs") | confirmed after change |
| 4 | 1953, Watson & Crick, Franklin | openstax-dna-structure (Franklin's data), kcl-photograph-51 (25 April 1953) | confirmed |
| 4 | ≈ 2 m d'ADN, noyau de quelques µm | alberts-dna-packaging | confirmed |
| 4 | un peu moins de deux tours autour des histones (was environ deux) | alberts-dna-packaging (1.65 turns) | confirmed after change |
| 4 | 6 milliards de bases, < 1 erreur par milliard | nhgri-genomics-guide (3 billion), ganai-johansson-dna-fidelity (< 10⁻⁹) | confirmed |

The Weizmann Institute page (prototype source) was removed: it no longer loads (expired TLS certificate). Sender & Milo 2021 replaces it.

### Lessons 5–8: sources (phase 3)

All numbers of lessons 5–8 were found on a source page: ≈ 20 000 genes and < 2 % (genome.gov), KRAS on chromosome 12 (MedlinePlus), ≈ 190 amino acids = 189 and KRAS4A/4B (UniProt P01116, sequence start MTEYKLVVVGAGG matches the course), titin > 30 000 = 34 350 (UniProt), 64 / 61 / 3 codons and AUG (OpenStax), 20 amino acids, 3.6 per helix turn, hemoglobin 4 chains (OpenStax), "millions de fois" (OpenStax organic chemistry), codons 12, 13, 61 and the G12 substitutions A, C, D, R, S, V (Frontiers 2019), G12V = c.35G>T (ClinVar), BRCA1/2 (NCI), sotorasib 2021 for KRAS G12C (NCI). No text change proposed.
Not sourced, qualitative: "p53, la gardienne du génome" (a nickname), "des milliards de cellules" in a tumour (lesson 7, step 7).

### Content changes (approved by the owner and applied in phase 2)

All listed in `src/content/approvedTextChanges.ts` with their reasons; the verbatim test applies them to the prototype's text, so any other difference still fails.

1. Lesson 4, step 4: "tous les 10,5 paires" → "toutes les 10 paires" (body and "À retenir"); helix figure "≈ 10"; the 3D helix now has 10 base pairs per turn (3.4 nm). Also fixes the agreement "toutes les … paires".
2. Lesson 1, step 1: cells "entre 10 et 20 micromètres" (was 30).
3. Lesson 1, step 1: "plusieurs dizaines de milliers" DNA widths per hair (was "environ 50 000").
4. Lesson 1, zoom label: "Tissu · ≈ 0,2 mm" (was ≈ 1 mm; the drawing shows about 11 cells of ≈ 20 µm).
5. Lesson 4, step 5: "un peu moins de deux tours" around the histones (was "environ deux tours"; Alberts: 1.65 turns).
6. Lesson 4, step 6: the replication caption now says errors are greatly exaggerated.
7. Lesson 3, step 1: "les protéines (la part la plus importante)" is now sourced (Neurohr & Amon 2020: 60 % of a mammalian cell's dry mass); no text change.

### Phase 4 — waiting for the owner

- ~~Draft text to approve~~ **Approved as is by the owner on 2026-12-21:** lesson 7, step 7 "KRAS en vrai : la protéine en 3D" (body, À toi de jouer, À retenir, scene notes and caption). Written in phase 4, not from the prototype. Claims checked: Gly12 within 0.32 nm of GDP and Cys12 bound to the drug (computed from the PDB files), covalent inhibitor of the G12C cysteine (Canon et al. 2019 abstract), "KRAS tient un GDP" in 6OIM (ligands listed by RCSB). Not claimed: "the drug locks KRAS OFF" (no source read says it in those words).
- Per-scene text descriptions for screen readers (one sentence per scene, new prose) are not written: scenes have their `aria-label` and their live messages. Proposal for later if wanted.
- Phone legends replace the slide-in animation of the cell-composition list on phones (static list).
- On phones, the transcription scene's "brin codant" label can be crossed by the curling RNA for a moment (as in the prototype, more visible with bigger labels).

### Other

- Merged into `main` and pushed: phases 1–3. Phase 4 is on `phase-4-polish`, for a pull request.
- The brief says chapter 1 has 45 steps; the prototype has 44 (5 + 6 + 6 + 6 + 6 + 6 + 7 + 2), and the port follows the prototype.
- The smoke test runs the production build, where React does not report dev-only mistakes (such as `flushSync` during an effect). Proposal: also run it once against the dev server in phase 4. No GitHub remote, so no pull request. Not deployed to Vercel.
- The keyboard test waits 200 ms after the first render (React attaches the listener just after it).
- The smoke suite takes about 1.2 minutes (WebGL test ≈ 40 s per width).
