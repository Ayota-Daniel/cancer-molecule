# Architecture

How the course works, from the URL to the moving scene. Written for the project owner, to understand and extend the code.

## 1. Routing: the URL is the only state

Every step has a real address: `/:locale/:chapterId/:lessonId/:step`, for example `/fr/ch1/cancer/3`.
The step number starts at 1. Lesson slugs are the prototype's ids (`cancer`, `atomes`, `familles`, `adn`, `code`, `proteines`, `mutations`, `bilan`) and are the same in every language, so a language switch only replaces the first segment.

`src/App.tsx` sends every URL to `CoursePage`. `CoursePage` calls `resolveRoute()` (`src/engine/resolveRoute.ts`), a pure function that returns either the page to show or a redirect:

- incomplete URL (`/`, `/fr`, `/fr/ch1/adn`) → first step;
- unknown lesson → first lesson; step out of range → nearest step;
- locale not available yet (English) → same step in French.

"Next", "Previous", arrow keys, step dots, lesson chips and the chapter map all just navigate to another URL.
Nothing else stores the current position, so the URL and the screen cannot disagree.

Navigations render immediately (`<BrowserRouter useTransitions={false}>` in `main.tsx`).
With React Router's default transitions, the URL could change slightly before the page, and an arrow key pressed in between acted on the previous step.

*Rejected:* keeping the current step in React state (two sources of truth); hash routing like the prototype (steps could not be real, shareable paths).

## 2. Structure and content are separate

- `src/course/` holds the **structure**, which does not depend on language: for each lesson, its scene components and, for each step, `{ scene, mode?, sources? }`.
- `src/content/<locale>/` holds the **words**: lesson title, step texts as Markdown, and every label a scene displays.

Each scene exports a `Labels` type; a lesson's content file is typed `LessonContent<{ zoom: ZoomLabels; … }>`, so TypeScript refuses a translation that forgets a label.
`src/content/content.test.tsx` checks that structure and content agree (number of steps, scenes, labels, source ids). It also checks that the French text renders to exactly the prototype's HTML.

## 3. Lesson → stage → scenes

`CoursePage` → `ChapterPage` (header, lesson bar, footer) → `LessonView`, with `key={lesson.id}`.
Changing lesson therefore unmounts the whole `LessonView`. That's the prototype's `openLesson()`: every scene of the old lesson is cleaned up.

Inside, `Stage` keeps the list of scenes already visited in this lesson. It renders all of them in `.layer` wrappers and shows only the current one (`.layer.on`).
A scene is therefore built once and keeps its DOM and state while the learner moves between steps of the same lesson, exactly as in the prototype (`build` once, `enter` on every step).

When the current scene changes, `Stage` fades the new layer in (`opacity 0, scale .97, y 10` → normal, 0.5 s), the prototype's values.

*Rejected:* mounting only the current scene. It would be simpler, but state the prototype keeps on purpose would be lost (the pairing puzzle, an already built 3D viewer).

## 4. The scene lifecycle and the bag

Every scene receives `active`, `stepKey` (changes on every step), `mode` and `labels`, and calls:

```ts
useSceneBag(rootRef, active, stepKey, (bag) => {
  // enter(mode): start animations, timers, loops
  return () => {
    // optional leave
  };
});
```

`useSceneBag` (`src/animation/useSceneBag.ts`) runs the enter function when the scene becomes active, and again at every step change while it stays active.
It gives each run a fresh **bag** (`src/animation/sceneBag.ts`), the React version of the prototype's `makeBag()`:

- a `gsap.context()` limited to the scene's root element records every tween and timeline created inside enter or through `bag.timeline / to / fromTo / run`;
- `bag.every`, `bag.later`, `bag.tick` and `bag.add` keep intervals, timeouts, ticker callbacks and any custom stopper.

When the step changes, when the scene is hidden, or when it unmounts, the hook calls `leave` and then `bag.kill()`.
`kill` stops everything where it is (it does not revert), as in the prototype; the next enter resets what it needs.
The bag stays usable after `kill`, so a "Replay" button can do `bag.kill(); play();`.

Buttons inside a scene call actions that enter installs in a `controlsRef` (see `ZoomScene`, `ChainScene`), so they always use the current bag.
React renders the static drawing. Imperative DOM is only used inside elements React leaves empty (the cells of `TissueScene`).

React's StrictMode runs effects twice in development, which checks that every enter can be undone by its cleanup.

*Rejected:* `@gsap/react`'s `useGSAP`, which only covers tweens; this course also needs timers and ticker callbacks cleaned up the same way.

## 5. 3D

`<Viewer3D>` (`src/three/Viewer3D.tsx`) owns one three.js viewer (`src/three/viewer.ts`): renderer, camera, lights, orbit controls, resize observer.
It creates them in a layout effect, so the handle exists before the parent scene's enter runs (React runs a child's effects before its parent's), and disposes everything on unmount, including the WebGL context (`forceContextLoss`): browsers allow only about 16 live contexts.
The render loop runs only while `active`.

Scenes draw through builders: `buildMolecule` (ball-and-stick from the RDKit coordinates in `molecules.ts`, with `highlight(group)`) and `buildHelix` (procedural B-DNA, to scale).
`MoleculeScene` is the shared 3D scene of lessons 2, 3, 4 (and later 6): the mode lists molecule keys and group colours, the labels give each molecule and group its button text and note.

three.js r187 uses its default colour management; light intensities are the prototype's multiplied by π (physical lights since r155).
The 3D scenes are loaded lazily (`src/scenes/lazy3d.ts`): three.js (about 140 KB gzipped) is downloaded the first time a 3D step is shown.

*Rejected:* react-three-fiber (a rewrite of the builders for no readability gain); one shared renderer (complexity not needed at 2 viewers per lesson).

### Shared scenes and the 3D chain (phase 3)

- `SignalingRelayScene` (`src/scenes/ch1/shared/`) is the KRAS relay of lessons 6 and 7. `mode.stuck` switches between the normal relay (a growth factor starts one signal: KRAS ON, RAF → MEK → ERK, then GAP switches KRAS OFF) and the stuck loop (a timeline that restarts itself in `onComplete`, GAP bouncing off). Its words are written once, in `src/content/fr/ch1/shared.ts`.
- `buildChain` (`src/three/chain.ts`) draws a protein as 30 beads with three shapes (stretched, helix, globule); `morph(shape, bag)` moves the beads through the scene's bag and the links follow on every frame. `FoldScene` builds it once per viewer.
- Scenes that must update the page before animating it (puzzle pieces, quiz cards, mutation lab) call `flushSync` **only after a click**: React forbids it while it runs effects, so on entering a step they use a plain state update.

### Phones, real proteins, accessibility (phase 4)

- **Phone readability.** A drawing 640 units wide is shown about 300 px wide on a 360 px phone, so its labels shrank to 5–7 px. Under 560 px, `--label-boost` (1.6, on `.stage svg` only) multiplies the label classes and `labelSize()`; letters inside a shape keep their size (`keep-size`); where enlarged labels would collide or be cut, a scene shows them below the drawing instead (`only-wide` / `only-phone`). `scripts/measure-labels.mjs` measures every label of every step at a given width.
- **Real proteins.** `ProteinViewer` (`src/protein/`) wraps one 3Dmol.js viewer, like `Viewer3D` wraps three.js: created on mount, structure loaded from `public/pdb/`, spinning only while visible, disposed with its WebGL context on unmount. 3Dmol.js loads lazily with the scene that needs it.
- **Keyboard.** 3D views are focusable and turn with the arrow keys; the codon wheel has one tab stop and arrow keys go round it. A scene element that uses the arrows calls `preventDefault()`, and `useArrowKeys` then leaves the step alone.
- **Screen readers.** The stage is a labelled region (no longer a live region announcing counters); a hidden live region announces each step; scene messages are live regions; drawings with clickable parts are `role="group"`, not `role="img"`.

## 6. Step text

`StepText` renders the title, the Markdown body, the "À toi de jouer" and "À retenir" boxes and the step's sources.
On every step change the blocks slide in: from the right when going forward, from the left when going back (0.45 s, stagger 0.06 s, prototype values).

The Markdown renderer (`src/markdown/`) supports only what the texts use: paragraphs, `**bold**`, `*italic*`, `- ` and `1. ` lists.
It builds React elements and never interprets HTML.

## 7. Reduced motion

`src/animation/reducedMotion.ts` reads `prefers-reduced-motion` once, like the prototype.
Scenes use `reduceMotion` to set durations to 0 or jump timelines to the end; the engine skips text and scene transitions.
`global.css` also disables CSS transitions and animations.

## 8. Progress

`src/engine/progress.ts` keeps the steps already opened in `localStorage` (key `mc-seen-v2`, entries `ch1/cancer/0`).
They colour the step dots (`seen`) and mark finished lessons in the lesson bar (`done`).

## 9. Tests

- `npm test` (Vitest): genetic code and mutation classification, Markdown, route resolution and next/previous, content consistency and verbatim French text.
- `npm run test:e2e` (Playwright, production build): every step of every lesson, reached with "Suivant" and by direct URL, at 1280 px and 360 px wide. It fails on any console error, uncaught exception or element sticking out horizontally. It also tests arrow keys and redirects, checks that every 3D step really draws a canvas, and that switching 12 times between 3D lessons never exceeds the browser's WebGL context limit. Since phase 4 it also runs axe (WCAG 2.1 A/AA) on every step, a keyboard test, and a walk through every step with reduced motion; `npm run test:e2e:dev` runs it against the development server.
