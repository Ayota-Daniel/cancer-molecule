import type { LessonDefinition } from '../types.ts';
import { ZoomScene } from '../../scenes/ch1/l1/ZoomScene.tsx';
import { TissueScene } from '../../scenes/ch1/l1/TissueScene.tsx';
import { ChainScene } from '../../scenes/ch1/l1/ChainScene.tsx';
import { MapScene } from '../../scenes/ch1/l1/MapScene.tsx';
import { lesson1Fr } from '../../content/fr/ch1/l1-cancer.ts';

/* Lesson 1 — structure: which scene each step shows, with which mode and sources. */
export const lesson1: LessonDefinition = {
  id: 'cancer',
  scenes: {
    zoom: ZoomScene,
    tissue: TissueScene,
    chain: ChainScene,
    map: MapScene,
  },
  steps: [
    {
      scene: 'zoom',
      sources: [
        'sender-fuchs-milo-2016-cell-count',
        'bianconi-2013-cell-count',
        'bionumbers-cell-diameter',
        'nhgri-genomics-guide',
        'openstax-dna-structure',
        'bionumbers-hair-diameter',
        'alberts-dna-packaging',
      ],
    },
    { scene: 'tissue', mode: { kind: 'balance' }, sources: ['sender-milo-2021-turnover'] },
    { scene: 'tissue', mode: { kind: 'cancer' }, sources: ['nci-what-is-cancer'] },
    { scene: 'chain', sources: ['nci-what-is-cancer', 'acs-genes-and-cancer'] },
    { scene: 'map' },
  ],
  content: {
    fr: lesson1Fr,
  },
};
