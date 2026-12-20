# Project brief for Claude Code — "Molécules du cancer"

## 0. How to work with me (read first, applies to every phase)

I am the architect and main developer of this project. You are my pair-programmer.

- **Plan before changing anything.** At the start of each phase: inspect what exists, then present a short plan (files you will create or touch, decisions, risks). Wait for my "go" before writing code.
- **Explain before implementing.** Before building a component I have not seen yet (step engine, GSAP timelines, three.js viewer, routing, i18n), explain in a few paragraphs what it does, why this design, and the alternatives you rejected. I want to learn and understand the code, not just receive it.
- **Small, reversible steps.** One branch per phase (`phase-1-engine`, `phase-2-lessons-1-4`, …). Small commits with clear messages. Never merge a pull request without my explicit agreement.
- **Human-readable code, always.** Clean and consistent indentation, explicit names, short functions, simple structure. No condensed JSX, no several operations on one line, no clever one-liners, no useless abstractions. Comments only when they add information. Write these rules into `CLAUDE.md` in phase 1 so they apply to every future session.
- **Report honestly.** At the end of each phase, give an explicit report: what is done, what you verified and how, what is still open. Never claim something works if you did not run it.
- **Keep a project state file.** Maintain `PROJECT_STATE.md` with four sections: DECIDED, IMPLEMENTED, VERIFIED, OPEN. Update it at the end of every phase. It is the memory of the project: read it at the start of every session instead of re-deciding things.
- **Do not rebuild what is already validated.** The prototype in `prototype/` has been reviewed and approved by me. Its content, look and interactions are the specification. Port it faithfully; propose improvements separately, never silently.

## 1. What we are building

An interactive, beginner-friendly website to learn the **molecular biology of cancer from zero**, in the spirit of OS Visualized (https://os-visualized.vercel.app). The learner is an adult with a high-school biology and chemistry background from years ago and no medical training.

- Content is organised in **chapters → lessons → steps**. Each step = one animated scene on the left + short text on the right (title, body, "À toi de jouer" box, "À retenir" box).
- Scenes are **animated and interactive**: transitions between steps, GSAP timelines, and real 3D molecules where it helps understanding.
- **French first**, English second. Both languages must be supported by the architecture from day one, even if English text arrives later.
- Chapter 1 ("De l'atome à la protéine", 8 lessons, 45 steps) already exists as a working prototype. Future chapters: 2 — the cell and its cycle (checkpoints, p53); 3 — oncogenes and tumour suppressor genes; 4 — the hallmarks of cancer; 5 — how treatments work (chemotherapy, targeted therapy, immunotherapy). Do **not** write these chapters now, but the architecture must make adding one a content task, not an engineering task.

## 2. The prototype (source of truth for chapter 1)

`prototype/` contains a static site (plain HTML + JS, no build step):

- `index.html` — layout, design tokens (CSS custom properties, light and dark), fonts, sources list.
- `js/core.js` — helpers: animation "bags" (kill everything a scene started), genetic code (`translate`, amino-acid table, the real start of the human KRAS coding sequence), three.js viewers (`Viewer3D`, `buildMol`, `buildHelix`, `buildChain`), a generic 3D molecule scene.
- `js/app.js` — the step engine: hash routing (`#lessonId-step`), lesson and scene lifecycle (`build` once, `enter(mode)` on every step, `leave`), text transitions, prev/next, keyboard arrows, progress saved in localStorage.
- `js/l1-cancer.js` … `js/l8-bilan.js` — one file per lesson: scenes + step texts.
- `js/mols.js` — 3D coordinates of small molecules generated with RDKit (ETKDG + MMFF).

Libraries: GSAP 3.12.5, three.js r128 + OrbitControls. Fonts: Outfit (titles) and Atkinson Hyperlegible (body).

**Scientific content:** all step texts in the prototype were written carefully and checked against sources (listed in the footer of `index.html`). Port the French text **verbatim**. If you think a sentence is wrong or unclear, flag it in your report with the reason and a source; do not change it on your own.

## 3. Target stack (decided — discuss with me before deviating)

- **Vite + React + TypeScript**, static build, deployed on **Vercel**.
- **React Router** with real paths: `/:locale/:chapter/:lesson/:step` (for example `/fr/ch1/adn/3`), so every step can be bookmarked and shared.
- **GSAP** for 2D animations and transitions. Use it directly, wrapped in small hooks (for example `useSceneTimeline`) that guarantee cleanup on unmount and on step change. Explain the cleanup strategy to me.
- **three.js** (current version) for 3D, wrapped in one plain React component that owns the renderer, camera, controls, resize and disposal. No react-three-fiber unless you convince me it makes the code simpler to read.
- **Content as typed data**: one TypeScript file per lesson per locale (`src/content/fr/ch1/l4-adn.ts`) holding step titles and texts as Markdown strings, rendered with a small Markdown renderer. Scenes live in `src/scenes/…` and never contain prose; they receive the locale's labels as props.
- **Sources registry**: `src/content/sources.ts` with an id per source; steps can reference source ids, and a sources panel shows them. Every number shown to the learner must come from a source in this registry.
- **Tests**: Vitest for pure logic (genetic code, codon translation, mutation classification). One Playwright smoke test that opens every step of every lesson, on desktop and phone widths, and fails on any console error or horizontal overflow.
- No state library, no data-fetching library, no CSS framework unless a real need appears — tell me if it does and why.

## 4. Phases

### Phase 1 — Foundations (branch `phase-1-engine`)
1. Read `prototype/` entirely and this brief. Present the plan and the folder structure. Wait for my go.
2. Explain the step engine design (routing → lesson → scene lifecycle → transitions), then implement it with **lesson 1 only** ported, to prove the architecture.
3. Create `CLAUDE.md` (code rules above, workflow rules, how to add a lesson) and `PROJECT_STATE.md`.
4. Set up Vitest, the Playwright smoke test and the Vercel config. Report.

### Phase 2 — Port lessons 2 to 4 (branch `phase-2-lessons-2-4`)
Faithful port: same text, same interactions, same animations. The 3D viewer component is created here (atoms, molecules, double helix). One commit per lesson.

### Phase 3 — Port lessons 5 to 8 (branch `phase-3-lessons-5-8`)
Same rule. The KRAS signalling relay is shared between lessons 6 and 7: make it one reusable scene with a `stuck` mode.

### Phase 4 — Improvements I already know I want (branch `phase-4-polish`)
- **Readable on phones**: some SVG labels become too small at 360 px wide. Propose a solution (larger labels or simplified layouts below a breakpoint) and show me before/after screenshots.
- **Real protein structures**: the prototype could not load data from the Protein Data Bank. In this repo we can bundle PDB files (PDB data is free to reuse). Add a cartoon view of KRAS (for example PDB 4OBE, KRAS bound to GDP, and 6OIM, KRAS G12C bound to sotorasib — verify these IDs on rcsb.org before using them) with the glycine 12 position highlighted. Propose the viewer library (3Dmol.js, NGL or Mol*) with pros and cons before choosing.
- **Accessibility**: keyboard access to every interactive scene element, `prefers-reduced-motion` respected everywhere (the prototype already does this), text alternatives for scenes.

### Phase 5 — English (branch `phase-5-english`)
Translate chapter 1 to English. Keep the scientific vocabulary precise. Add a language switch that keeps the current step.

## 5. Design rules (keep the prototype's identity)

- Colours: cobalt `#1b3db4` (main), magenta `#d10f58` (accent, mutations, danger), DNA bases A `#1f9a57`, T/U `#e07a00`, G `#7a4cc2`, C `#1c7ed6`. Light and dark themes via CSS custom properties, as in the prototype.
- Animations explain a mechanism; they never decorate. Every step's scene must show the idea of that step moving.
- One idea per step. Text stays short: 2–4 paragraphs.
- Never present a simplification as exact: scenes that are not to scale say so in a caption.
- This is educational content, not medical advice: keep the footer notice.

## 6. Definition of done for each phase

- `npm run build` passes, `npm test` passes, the Playwright smoke test passes on desktop and phone widths.
- I can run it locally with one command and test it on my phone.
- `PROJECT_STATE.md` is updated and the report lists what was verified and how.
