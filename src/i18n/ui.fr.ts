import type { UiStrings } from './ui.ts';

export const uiFr: UiStrings = {
  lessonsNavLabel: 'Leçons',
  lessonOf: (lessonNumber, lessonCount) => `Leçon ${lessonNumber} sur ${lessonCount}`,
  stepLabel: (stepNumber, stepTitle) => `Étape ${stepNumber} : ${stepTitle}`,
  tryItTitle: 'À toi de jouer',
  keepTitle: 'À retenir',
  previousStep: '← Précédent',
  previousLesson: '← Leçon précédente',
  nextStep: 'Suivant →',
  nextLesson: (lessonTitle) => `Leçon suivante : ${lessonTitle} →`,
  sourcesTitle: 'Sources',
  stepSourcesLabel: 'Sources de cette étape :',
  pendingLesson: 'Cette leçon est en cours de portage depuis le prototype.',
  noWebGl: 'La 3D ne peut pas s’afficher sur cet appareil.',
};
