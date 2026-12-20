import { DEFAULT_LOCALE, isAvailableLocale, isLocale, type Locale } from '../i18n/locales.ts';
import type { ChapterDefinition, LessonDefinition } from '../course/types.ts';
import { stepPath } from './paths.ts';

export interface RouteParams {
  locale?: string;
  chapterId?: string;
  lessonId?: string;
  step?: string;
}

export type ResolvedRoute =
  | {
      kind: 'page';
      locale: Locale;
      chapter: ChapterDefinition;
      lesson: LessonDefinition;
      lessonIndex: number;
      stepIndex: number;
    }
  | { kind: 'redirect'; to: string };

/*
 * Turns URL parameters into the page to show, or into a redirect when the URL is
 * incomplete or wrong. Rules:
 * - unknown or not yet available locale → default locale, same lesson and step;
 * - unknown chapter → first chapter;
 * - unknown lesson → first lesson of the chapter;
 * - missing, invalid or out-of-range step → nearest valid step.
 * stepIndex counts from 0; the URL counts from 1.
 */
export function resolveRoute(params: RouteParams, chapters: ChapterDefinition[]): ResolvedRoute {
  const chapter = chapters.find((candidate) => candidate.id === params.chapterId) ?? chapters[0];
  let lessonIndex = chapter.lessons.findIndex((candidate) => candidate.id === params.lessonId);
  if (lessonIndex < 0) {
    lessonIndex = 0;
  }
  const lesson = chapter.lessons[lessonIndex];
  const stepIndex = clampStepIndex(params.step, lesson);

  const locale = pickLocale(params.locale);
  const canonicalPath = stepPath(locale, chapter.id, lesson.id, stepIndex + 1);
  const requestedPath = `/${params.locale}/${params.chapterId}/${params.lessonId}/${params.step}`;

  if (requestedPath !== canonicalPath) {
    return { kind: 'redirect', to: canonicalPath };
  }
  return { kind: 'page', locale, chapter, lesson, lessonIndex, stepIndex };
}

function pickLocale(requested: string | undefined): Locale {
  if (isLocale(requested) && isAvailableLocale(requested)) {
    return requested;
  }
  return DEFAULT_LOCALE;
}

function clampStepIndex(step: string | undefined, lesson: LessonDefinition): number {
  const lastIndex = Math.max(lesson.steps.length - 1, 0);
  const stepNumber = Number.parseInt(step ?? '', 10);
  if (Number.isNaN(stepNumber)) {
    return 0;
  }
  return Math.min(Math.max(stepNumber - 1, 0), lastIndex);
}
