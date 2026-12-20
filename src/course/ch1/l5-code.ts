import type { LessonDefinition } from '../types.ts';
import { GeneScene } from '../../scenes/ch1/l5/GeneScene.tsx';
import { TranscriptionScene } from '../../scenes/ch1/l5/TranscriptionScene.tsx';
import { SplicingScene } from '../../scenes/ch1/l5/SplicingScene.tsx';
import { CodonWheelScene } from '../../scenes/ch1/l5/CodonWheelScene.tsx';
import { TranslationScene } from '../../scenes/ch1/l5/TranslationScene.tsx';
import { ExpressionScene } from '../../scenes/ch1/l5/ExpressionScene.tsx';
import { lesson5Fr } from '../../content/fr/ch1/l5-code.ts';

/* Lesson 5 — structure: which scene each step shows, with which mode and sources. */
export const lesson5: LessonDefinition = {
  id: 'code',
  scenes: {
    gene: GeneScene,
    tx: TranscriptionScene,
    splice: SplicingScene,
    wheel: CodonWheelScene,
    tl: TranslationScene,
    expr: ExpressionScene,
  },
  steps: [
    { scene: 'gene', sources: ['genome-gov-genomes-at-work', 'medlineplus-kras'] },
    { scene: 'tx' },
    { scene: 'splice', sources: ['uniprot-kras'] },
    { scene: 'wheel', sources: ['openstax-genetic-code'] },
    { scene: 'tl', sources: ['uniprot-kras'] },
    { scene: 'expr' },
  ],
  content: {
    fr: lesson5Fr,
  },
};
