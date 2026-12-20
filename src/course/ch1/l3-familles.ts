import type { LessonDefinition } from '../types.ts';
import type { MoleculeMode } from '../../scenes/shared/MoleculeScene.tsx';
import { MoleculeScene } from '../../scenes/lazy3d.ts';
import { CellWaterScene } from '../../scenes/ch1/l3/CellWaterScene.tsx';
import { OilWaterScene } from '../../scenes/ch1/l3/OilWaterScene.tsx';
import { PolymerScene } from '../../scenes/ch1/l3/PolymerScene.tsx';
import { MembraneScene } from '../../scenes/ch1/l3/MembraneScene.tsx';
import { FamiliesScene } from '../../scenes/ch1/l3/FamiliesScene.tsx';
import { lesson3Fr } from '../../content/fr/ch1/l3-familles.ts';

const SUGAR_AND_FAT: MoleculeMode = {
  molecules: ['glucose', 'palmitique'],
};

/* Lesson 3 — structure: which scene each step shows, with which mode and sources. */
export const lesson3: LessonDefinition = {
  id: 'familles',
  scenes: {
    cell: CellWaterScene,
    oil: OilWaterScene,
    polymer: PolymerScene,
    mol3d: MoleculeScene,
    membrane: MembraneScene,
    fam: FamiliesScene,
  },
  steps: [
    {
      scene: 'cell',
      sources: ['alberts-cell-chemistry', 'alberts-chemical-components', 'neurohr-amon-2020-cell-composition'],
    },
    { scene: 'oil' },
    { scene: 'polymer' },
    {
      scene: 'mol3d',
      mode: SUGAR_AND_FAT,
      sources: ['nci-radioactive-glucose', 'nist-palmitic-acid', 'openstax-carbohydrates'],
    },
    { scene: 'membrane' },
    { scene: 'fam' },
  ],
  content: {
    fr: lesson3Fr,
  },
};
