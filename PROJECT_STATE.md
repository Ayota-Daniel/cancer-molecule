# Project state

Memory of the project. Read at the start of every session; update at the end of every phase.
Last update: 2026-12-20, end of phase 1 (branch `phase-1-engine`).

## DECIDED

- **Stack:** Vite + React + TypeScript, static build, deployed on Vercel. React Router (declarative mode), GSAP, three.js later (phase 2). Vitest + Playwright.
  Versions at phase 1: React 19.3, React Router 8.5, Vite 8.4, TypeScript 7.1, GSAP 3.15, Vitest 5.1, Playwright 1.66.
- **URLs:** `/:locale/:chapterId/:lessonId/:step`, step counted from 1. Lesson slugs = prototype ids, identical in every locale.
- **Structure vs content:** structure in `src/course/` (scenes, modes, sources), words in `src/content/<locale>/` (Markdown texts, scene labels). Scenes contain no prose.
- **Markdown:** own small renderer (paragraphs, bold, italic, bulleted and numbered lists), no HTML. `markdown-to-jsx` rejected as an unnecessary dependency.
- **Scene lifecycle:** visited scenes stay mounted for the whole lesson; `useSceneBag` = prototype's `enter`/`leave` + `makeBag`, built on `gsap.context()` plus timers. `useGSAP` rejected (tweens only).
- **Router transitions off** (`useTransitions={false}`): the URL and the page change together.
- **English:** `/en/...` redirects to the same step in French until English content exists (phase 5).
- **Fonts:** self-hosted with `@fontsource` (Outfit 500/600/700, Atkinson Hyperlegible 400/700) instead of the Google Fonts CDN.
- **Unported lessons** (2–8) appear in the lesson bar and show a "port in progress" notice.
- **Per-step sources:** a small "Sources de cette étape" line under the step text, in addition to the footer list (new compared to the prototype; approved with the phase 1 plan).
- **Prototype behaviours kept on purpose:** "Previous" from a lesson's first step goes to the *first* step of the previous lesson; the stage has `aria-live="polite"`.

## IMPLEMENTED

- Project scaffold, prototype CSS (light and dark tokens) reformatted into `src/styles/`.
- Step engine: route resolution and redirects, lesson bar, step dots, step text with slide transition, pager, arrow keys, progress in localStorage, scene fade-in, sources footer.
- Animation: `createSceneBag`, `useSceneBag`, `reduceMotion`.
- Lesson 1 "Le cancer, une maladie des molécules": 5 steps, 4 scenes (`ZoomScene`, `TissueScene`, `ChainScene`, `MapScene`), French text verbatim.
- Sources registry with the prototype's 10 sources; chapter 1 footer lists them in the prototype's order.
- Genetic code (`translateCodon`, KRAS codons 1–13, complements) and mutation classification (`classifySubstitution`, `proteinChangeName`), not yet used by a scene.
- Vitest suite, Playwright smoke test, `vercel.json` (SPA rewrite), `CLAUDE.md`, `docs/ARCHITECTURE.md`.

## VERIFIED

- `npm run build`: passes (type-check + Vite build).
- `npm test`: 86 tests pass. The verbatim test was checked by changing one word on purpose: it fails, then passes again once restored.
- `npm run test:e2e`: 8 tests × 2 widths (1280 px, 360 px) pass, run 5 times in a row (40/40). Covers every lesson 1 step via "Suivant" and via direct URL, the 7 placeholder lessons, arrow keys and redirects. No console error, no horizontal overflow. The overflow detector was checked by adding a 3000 px element on purpose.
- In the browser (dev server): every lesson 1 scene was played (zoom sequence, tissue balance and cancer clone, error propagation along the chain, chapter map links). Step 4 compared side by side with the prototype: identical at a glance.

## OPEN

- **Numbers without a source in the registry (lesson 1)** — text unchanged, decision needed:
  - "30 000 à 37 000 milliards" cells: 37 000 is Bianconi et al. 2013 (in the registry). The 30 000 figure likely comes from Sender, Fuchs & Milo 2016 (PLoS Biology), which is not in the registry.
  - "entre 10 et 30 micromètres" (cell size): no registry source.
  - "50 000 côte à côte pour couvrir l'épaisseur d'un cheveu": a calculation (hair ≈ 100 µm ÷ 2 nm); the hair width needs a source.
  - Zoom labels "≈ 1,7 m", "≈ 1 mm", "≈ 20 µm", "≈ 6 µm": no registry source (nucleus size is probably covered by Alberts, not checked).
- **Sources attached to lesson 1 steps were chosen from their titles, not checked against the pages.** To verify: "46 chromosomes" and "2 nm" in the NHGRI guide; 37.2 trillion in the Smithsonian article; 330 billion/day in the Weizmann article; NCI definition sentence.
- **For phase 2 (lesson 4):** the text says one turn takes "10,5 paires de bases environ, soit à peu près 3,4 nanomètres". 10.5 × 0.34 nm ≈ 3.6 nm; 3.4 nm goes with the classic 10 bp/turn model. To flag with a source when porting.
- **Accessibility (phase 4):** the stage's `aria-live="polite"` announces the tissue counters every 0.65 s; map stops are `<g role="link">` rather than real links; scenes have no text alternative beyond their `aria-label`.
- **Not done yet:** deployment to Vercel (needs the owner's account); no GitHub remote, so no pull request; English content (phase 5).
- The keyboard test waits 200 ms after the first render because React attaches the listener just after it; a human cannot press that fast.
