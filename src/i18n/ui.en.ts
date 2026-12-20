import type { UiStrings } from './ui.ts';

export const uiEn: UiStrings = {
  lessonsNavLabel: 'Lessons',
  lessonOf: (lessonNumber, lessonCount) => `Lesson ${lessonNumber} of ${lessonCount}`,
  stepLabel: (stepNumber, stepTitle) => `Step ${stepNumber}: ${stepTitle}`,
  tryItTitle: 'Your turn',
  keepTitle: 'Key point',
  previousStep: '← Previous',
  previousLesson: '← Previous lesson',
  nextStep: 'Next →',
  nextLesson: (lessonTitle) => `Next lesson: ${lessonTitle} →`,
  sourcesTitle: 'Sources',
  stepSourcesLabel: 'Sources for this step:',
  pendingLesson: 'This lesson is being ported from the prototype.',
  noWebGl: '3D cannot be shown on this device.',
};
