# Molécules du cancer — rules for every session

Interactive course on the molecular biology of cancer, for adult beginners. French first, English later.
Read `PROJECT_STATE.md` first: it records what is decided, done, verified and open. Do not re-decide what it lists as DECIDED.
The architecture is explained in `docs/ARCHITECTURE.md`. The original brief is `PROMPT_CLAUDE_CODE.md`.

## How we work

- **Plan before changing anything.** At the start of a phase: inspect, then present a short plan (files, decisions, risks). Wait for "go".
- **Explain before implementing** any component the owner has not seen yet: what it does, why this design, which alternatives were rejected.
- **Small, reversible steps.** One branch per phase (`phase-2-lessons-2-4`, …). Small commits with clear messages. Never merge without explicit agreement.
- **Report honestly.** At the end of a phase: what is done, what was verified and how, what is open. Never claim something works without running it.
- **Update `PROJECT_STATE.md`** at the end of every phase (DECIDED, IMPLEMENTED, VERIFIED, OPEN).
- **The prototype is the specification.** `prototype/` was reviewed and approved. Port its content, look and interactions faithfully. Propose improvements separately, never silently. Never edit `prototype/`.
- **Scientific text is ported verbatim.** If a sentence seems wrong or unclear, flag it in the report with the reason and a source; do not change it.
- **Every number shown to the learner** must come from a source in `src/content/sources.ts`.

## Code rules

- Human-readable code, always: clean, consistent indentation; explicit names; short functions; simple structure.
- No condensed JSX, no several operations on one line, no clever one-liners, no useless abstractions.
- Comments only when they add information (why, units, links to the prototype), not to repeat the code.
- TypeScript strict. No `any` except where `src/course/types.ts` explains why.
- No state library, no data-fetching library, no CSS framework unless a real need appears (discuss first).
- Scenes never contain prose: every visible word comes from the lesson's content file as `labels`.
- CSS: plain CSS files, one declaration per line, design tokens from `src/styles/tokens.css`.

## Commands

```bash
npm install            # once
npm run dev            # dev server, also reachable from a phone on the same network (see "Network" URL)
npm test               # Vitest: pure logic and content checks
npm run test:e2e       # Playwright smoke test on the production build (desktop, phone, reduced motion, axe audit)
npm run test:e2e:dev   # the same against the dev server (reuses a running `npm run dev`): React reports more mistakes there
npm run build          # type-check + production build into dist/
```

Definition of done for a phase: `npm run build`, `npm test`, `npm run test:e2e` and `npm run test:e2e:dev` pass, `PROJECT_STATE.md` updated.
Steps added on purpose (not in the prototype) are listed in `ADDED_STEPS` (`src/content/approvedTextChanges.ts`); owner-approved text changes in `APPROVED_TEXT_CHANGES`.

## Where things are

```
src/course/            structure: chapters, lessons, steps → scene + mode + sources (no prose)
src/course/ch1/        chapter 1 structure, one file per lesson
src/content/<locale>/  words: step texts (Markdown) and scene labels, one file per lesson per locale
src/content/sources.ts sources registry
src/scenes/            scene components, grouped by chapter and lesson; shared helpers in scenes/shared
src/engine/            routing, page layout, stage, step text, navigation, progress
src/animation/         scene bag (GSAP + timers cleanup) and the useSceneBag hook
src/three/             3D: Viewer3D component, viewer, builders, molecule coordinates
src/protein/           real protein structures: ProteinViewer (3Dmol.js); PDB files in public/pdb
scripts/               dev tools: measure-labels, stage-shots (phone readability), trim-pdb
src/markdown/          the small Markdown renderer
src/genetics/          genetic code and mutation logic (pure, tested)
src/i18n/              locales and interface strings
tests/e2e/             Playwright smoke test
```

## How to add a lesson

1. **Scenes** — one component per scene in `src/scenes/<chapter>/<lesson>/`. Each scene:
   - takes `SceneProps<Mode, Labels>` and exports its `Labels` type (and `Mode` if it has one), declared with `type`, not `interface`;
   - renders its static drawing in JSX, with geometry copied from the prototype;
   - puts all motion in `useSceneBag(rootRef, active, stepKey, (bag) => { … })`: this function is the prototype's `enter(mode)`; its returned cleanup is `leave`;
   - creates tweens, timelines and timers through `bag` (or plain `gsap` calls made synchronously inside the enter function), so everything stops on step change;
   - exposes button actions through a `controlsRef` set inside enter (see `ZoomScene`);
   - may render from `mode` (a hidden scene keeps the mode of the last step that showed it);
   - for 3D: renders `<Viewer3D active={active} handleRef={viewerRef} />` and draws with the builders in `src/three/` (`buildMolecule`, `buildHelix`). A 3D scene is registered in `src/scenes/lazy3d.ts` and imported from there, so three.js loads only when needed;
   - uses `bag.untracked(...)` only for an animation that must finish even if the step changes (see `HelixScene`);
   - stays readable on a 360 px phone: drawing labels use the `lbl`, `lbl2`, `big` classes or `labelSize(units)`, which grow 1.6× on phones (`--label-boost`); letters inside a shape get `keep-size`; labels that would collide or be cut move below the drawing with `only-wide` / `only-phone` (see `BohrScene`). Check with `node scripts/measure-labels.mjs` and `node scripts/stage-shots.mjs <dir>` (dev server running).
2. **Content** — `src/content/fr/<chapter>/<lesson>.ts`: `LessonContent<{ sceneKey: SceneLabels; … }>` with the title, the steps (`title`, `body` in Markdown, optional `tryIt` and `keep`) and the labels of each scene. Copy French text verbatim from the prototype.
3. **Structure** — `src/course/<chapter>/<lesson>.ts`: the lesson id (URL slug, same in all locales), its scenes, and its steps (`scene`, optional `mode`, `sources`).
4. **Register it** in `src/course/<chapter>/index.ts`, replacing its `pendingLesson(...)` entry.
5. Run `npm test`: the content test checks step counts, scenes, labels, source ids, and that the French text renders exactly like the prototype's HTML.
6. Run `npm run test:e2e`: the smoke test discovers the new lesson by itself.

## How to add a chapter

Create `src/course/<chapterId>/index.ts` (a `ChapterDefinition`) and `src/content/fr/<chapterId>/chapter.ts` (header and footer text), then add the chapter to `CHAPTERS` in `src/course/index.ts`. No engine change is needed.
