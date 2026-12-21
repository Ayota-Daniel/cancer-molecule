import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { renderToStaticMarkup } from 'react-dom/server';
import { CHAPTERS, lessonContent } from '../course/index.ts';
import { AVAILABLE_LOCALES } from '../i18n/locales.ts';
import { InlineMarkdown, Markdown } from '../markdown/Markdown.tsx';
import { isSourceId } from './sources.ts';
import { ADDED_STEPS, APPROVED_TEXT_CHANGES } from './approvedTextChanges.ts';

/* ---------- structure and content agree ---------- */

describe('every lesson, in every available locale', () => {
  for (const chapter of CHAPTERS) {
    for (const lesson of chapter.lessons) {
      for (const locale of AVAILABLE_LOCALES) {
        const content = lesson.content[locale];

        it(`${chapter.id}/${lesson.id} (${locale}) has content`, () => {
          expect(content).toBeDefined();
        });
        if (content === undefined) {
          continue;
        }

        it(`${chapter.id}/${lesson.id} (${locale}) has one text per step`, () => {
          expect(content.steps).toHaveLength(lesson.steps.length);
          for (const step of content.steps) {
            expect(step.title.trim()).not.toBe('');
            expect(step.body.trim()).not.toBe('');
          }
        });

        it(`${chapter.id}/${lesson.id} (${locale}) has a scene and labels for every step`, () => {
          for (const step of lesson.steps) {
            expect(lesson.scenes[step.scene]).toBeDefined();
            expect(content.scenes).toHaveProperty(step.scene);
          }
        });
      }

      it(`${chapter.id}/${lesson.id} only cites registered sources`, () => {
        for (const step of lesson.steps) {
          for (const id of step.sources ?? []) {
            expect(isSourceId(id)).toBe(true);
          }
        }
      });
    }
  }
});

/* ---------- French text is verbatim from the prototype ---------- */

interface PrototypeStep {
  t: string;
  b: string;
  y?: string;
  k?: string;
}

interface PrototypeLesson {
  id: string;
  title: string;
  steps: PrototypeStep[];
}

const PROTOTYPE_FILES = [
  'l1-cancer.js',
  'l2-atomes.js',
  'l3-familles.js',
  'l4-adn.js',
  'l5-code.js',
  'l6-proteines.js',
  'l7-mutations.js',
  'l8-bilan.js',
];

/*
 * Runs the prototype's lesson files in an isolated context with a fake MC object,
 * to read back their step texts. Scenes are never built, so no DOM is needed.
 */
function loadPrototypeLessons(): PrototypeLesson[] {
  const fakeMC: Record<string, unknown> = {
    lessons: [],
    molScene: () => ({}),
    BASE_COLOR: {},
  };
  const context = { MC: fakeMC };

  for (const file of PROTOTYPE_FILES) {
    const url = new URL(`../../prototype/js/${file}`, import.meta.url);
    const code = readFileSync(fileURLToPath(url), 'utf8');
    runInNewContext(code, context);
  }
  return fakeMC.lessons as PrototypeLesson[];
}

/* Same HTML, whatever the whitespace between tags and the escaping of quotes. */
function normalizeHtml(html: string): string {
  return html
    .replace(/>\s+</g, '><')
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .trim();
}

/* The prototype's step text with the owner-approved changes applied (see approvedTextChanges.ts). */
function withApprovedChanges(lessonId: string, stepNumber: number, step: PrototypeStep): PrototypeStep {
  const changed = { ...step };
  for (const change of APPROVED_TEXT_CHANGES) {
    if (change.lessonId !== lessonId || change.step !== stepNumber) {
      continue;
    }
    const original = changed[change.field] ?? '';
    const occurrences = original.split(change.from).length - 1;
    if (occurrences !== 1) {
      throw new Error(`Approved change not found exactly once in ${lessonId} step ${stepNumber}: "${change.from}"`);
    }
    changed[change.field] = original.replace(change.from, change.to);
  }
  return changed;
}

function renderBlocks(source: string): string {
  return normalizeHtml(renderToStaticMarkup(<Markdown source={source} />));
}

function renderInline(source: string): string {
  return normalizeHtml(renderToStaticMarkup(<InlineMarkdown source={source} />));
}

describe('French text matches the prototype word for word (plus approved changes)', () => {
  const prototypeLessons = loadPrototypeLessons();
  const chapter1 = CHAPTERS[0];

  for (const lesson of chapter1.lessons) {
    const prototype = prototypeLessons.find((candidate) => candidate.id === lesson.id);
    const content = lessonContent(lesson, 'fr');

    it(`${lesson.id}: lesson exists in the prototype with the same title`, () => {
      expect(prototype).toBeDefined();
      expect(content.title).toBe(prototype?.title);
    });

    if (prototype === undefined || lesson.steps.length === 0) {
      continue;
    }

    // Steps added on purpose (not in the prototype) are left out of the comparison.
    const addedStepNumbers = ADDED_STEPS.filter((added) => added.lessonId === lesson.id).map((added) => added.step);
    const portedSteps = content.steps.filter((_, index) => !addedStepNumbers.includes(index + 1));

    it(`${lesson.id}: same number of steps (besides added ones)`, () => {
      expect(portedSteps).toHaveLength(prototype.steps.length);
    });

    prototype.steps.forEach((originalStep, index) => {
      const step = portedSteps[index];
      const prototypeStep = withApprovedChanges(lesson.id, index + 1, originalStep);

      it(`${lesson.id} step ${index + 1}: same title, body, try and keep`, () => {
        expect(step.title).toBe(prototypeStep.t);
        expect(renderBlocks(step.body)).toBe(normalizeHtml(prototypeStep.b));
        expect(step.tryIt === undefined ? undefined : renderInline(step.tryIt)).toBe(
          prototypeStep.y === undefined ? undefined : normalizeHtml(prototypeStep.y),
        );
        expect(step.keep === undefined ? undefined : renderInline(step.keep)).toBe(
          prototypeStep.k === undefined ? undefined : normalizeHtml(prototypeStep.k),
        );
      });
    });
  }
});
