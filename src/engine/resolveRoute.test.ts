import { describe, expect, it } from 'vitest';
import type { ChapterDefinition, LessonDefinition } from '../course/types.ts';
import { resolveRoute } from './resolveRoute.ts';
import { nextPosition, previousPosition } from './neighbours.ts';

function fakeLesson(id: string, stepCount: number): LessonDefinition {
  const steps = Array.from({ length: stepCount }, () => ({ scene: 'any' }));
  return { id, scenes: {}, steps, content: {} };
}

const CHAPTER: ChapterDefinition = {
  id: 'ch1',
  number: 1,
  lessons: [fakeLesson('cancer', 5), fakeLesson('atomes', 6), fakeLesson('bilan', 2)],
  sources: [],
  content: {},
};

const CHAPTERS = [CHAPTER];

describe('resolveRoute', () => {
  it('shows a valid step', () => {
    const route = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'atomes', step: '3' }, CHAPTERS);
    expect(route).toMatchObject({ kind: 'page', locale: 'fr', lessonIndex: 1, stepIndex: 2 });
  });

  it('sends the home page to the first step', () => {
    expect(resolveRoute({}, CHAPTERS)).toEqual({ kind: 'redirect', to: '/fr/ch1/cancer/1' });
  });

  it('completes a URL without a step', () => {
    const route = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'atomes' }, CHAPTERS);
    expect(route).toEqual({ kind: 'redirect', to: '/fr/ch1/atomes/1' });
  });

  it('clamps a step number that is too large or too small', () => {
    const tooLarge = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'cancer', step: '99' }, CHAPTERS);
    expect(tooLarge).toEqual({ kind: 'redirect', to: '/fr/ch1/cancer/5' });

    const tooSmall = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'cancer', step: '0' }, CHAPTERS);
    expect(tooSmall).toEqual({ kind: 'redirect', to: '/fr/ch1/cancer/1' });
  });

  it('sends an unknown lesson to the first lesson', () => {
    const route = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'nope', step: '2' }, CHAPTERS);
    expect(route).toEqual({ kind: 'redirect', to: '/fr/ch1/cancer/2' });
  });

  it('keeps the step but switches to French while English is not available', () => {
    const route = resolveRoute({ locale: 'en', chapterId: 'ch1', lessonId: 'atomes', step: '4' }, CHAPTERS);
    expect(route).toEqual({ kind: 'redirect', to: '/fr/ch1/atomes/4' });
  });

  it('normalises a step written with a leading zero', () => {
    const route = resolveRoute({ locale: 'fr', chapterId: 'ch1', lessonId: 'cancer', step: '03' }, CHAPTERS);
    expect(route).toEqual({ kind: 'redirect', to: '/fr/ch1/cancer/3' });
  });
});

describe('next and previous', () => {
  it('moves to the following step inside a lesson', () => {
    expect(nextPosition(CHAPTER, { lessonIndex: 0, stepIndex: 1 })).toEqual({ lessonIndex: 0, stepIndex: 2 });
  });

  it('moves from the last step to the next lesson', () => {
    expect(nextPosition(CHAPTER, { lessonIndex: 0, stepIndex: 4 })).toEqual({ lessonIndex: 1, stepIndex: 0 });
  });

  it('stops at the end of the chapter', () => {
    expect(nextPosition(CHAPTER, { lessonIndex: 2, stepIndex: 1 })).toBeNull();
  });

  it('goes back from a first step to the FIRST step of the previous lesson, like the prototype', () => {
    expect(previousPosition({ lessonIndex: 1, stepIndex: 0 })).toEqual({ lessonIndex: 0, stepIndex: 0 });
  });

  it('stops at the start of the chapter', () => {
    expect(previousPosition({ lessonIndex: 0, stepIndex: 0 })).toBeNull();
  });
});
