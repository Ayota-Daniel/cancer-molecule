import type { LessonDefinition } from '../types.ts';
import { RecapScene } from '../../scenes/ch1/l8/RecapScene.tsx';
import { QuizScene } from '../../scenes/ch1/l8/QuizScene.tsx';
import { lesson8Fr } from '../../content/fr/ch1/l8-bilan.ts';

/* Lesson 8 — structure: which scene each step shows. */
export const lesson8: LessonDefinition = {
  id: 'bilan',
  scenes: {
    recap: RecapScene,
    quiz: QuizScene,
  },
  steps: [{ scene: 'recap' }, { scene: 'quiz' }],
  content: {
    fr: lesson8Fr,
  },
};
