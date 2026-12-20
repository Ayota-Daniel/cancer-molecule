import type { Locale } from '../i18n/locales.ts';

/* URL of one step. stepNumber starts at 1, as shown to the learner. */
export function stepPath(locale: Locale, chapterId: string, lessonId: string, stepNumber: number): string {
  return `/${locale}/${chapterId}/${lessonId}/${stepNumber}`;
}
