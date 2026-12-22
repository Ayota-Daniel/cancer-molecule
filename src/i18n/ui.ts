import type { Locale } from './locales.ts';
import { uiFr } from './ui.fr.ts';
import { uiEn } from './ui.en.ts';

/* Interface text that is not lesson content: buttons, box titles, labels. */
export interface UiStrings {
  lessonsNavLabel: string;
  lessonOf: (lessonNumber: number, lessonCount: number) => string;
  stepLabel: (stepNumber: number, stepTitle: string) => string;
  tryItTitle: string;
  keepTitle: string;
  previousStep: string;
  previousLesson: string;
  nextStep: string;
  nextLesson: (lessonTitle: string) => string;
  sourcesTitle: string;
  stepSourcesLabel: string;
  pendingLesson: string;
  noWebGl: string;
  sceneRegion: string;
  rotate3d: string;
  codonWheelHint: string;
}

const UI: Record<Locale, UiStrings> = {
  fr: uiFr,
  en: uiEn,
};

export function getUi(locale: Locale): UiStrings {
  return UI[locale];
}
