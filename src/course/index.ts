import type { Locale } from '../i18n/locales.ts';
import type { ChapterContent, ChapterDefinition, LessonContent, LessonDefinition } from './types.ts';
import { chapter1 } from './ch1/index.ts';

/* Every chapter of the course, in order. Adding a chapter = adding it here. */
export const CHAPTERS: ChapterDefinition[] = [chapter1];

/* Content in the requested locale, or in French while a translation is missing. */
export function lessonContent(lesson: LessonDefinition, locale: Locale): LessonContent {
  const content = lesson.content[locale] ?? lesson.content.fr;
  if (content === undefined) {
    throw new Error(`Lesson "${lesson.id}" has no French content.`);
  }
  return content;
}

export function chapterContent(chapter: ChapterDefinition, locale: Locale): ChapterContent {
  const content = chapter.content[locale] ?? chapter.content.fr;
  if (content === undefined) {
    throw new Error(`Chapter "${chapter.id}" has no French content.`);
  }
  return content;
}
