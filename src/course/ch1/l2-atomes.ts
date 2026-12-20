import type { LessonDefinition } from '../types.ts';
import type { MoleculeMode } from '../../scenes/shared/MoleculeScene.tsx';
import { MoleculeScene } from '../../scenes/lazy3d.ts';
import { BohrScene } from '../../scenes/ch1/l2/BohrScene.tsx';
import { BondScene } from '../../scenes/ch1/l2/BondScene.tsx';
import { PolarScene } from '../../scenes/ch1/l2/PolarScene.tsx';
import { HydrogenBondScene } from '../../scenes/ch1/l2/HydrogenBondScene.tsx';
import { MeltScene } from '../../scenes/ch1/l2/MeltScene.tsx';
import { lesson2Fr } from '../../content/fr/ch1/l2-atomes.ts';

const MOLECULE_SHAPES: MoleculeMode = {
  molecules: ['methane', 'eau', 'glucose'],
};

/* Lesson 2 — structure: which scene each step shows, with which mode and sources. */
export const lesson2: LessonDefinition = {
  id: 'atomes',
  scenes: {
    bohr: BohrScene,
    bond: BondScene,
    mol3d: MoleculeScene,
    polar: PolarScene,
    hbond: HydrogenBondScene,
    melt: MeltScene,
  },
  steps: [
    { scene: 'bohr', sources: ['openstax-atomic-structure'] },
    { scene: 'bond' },
    { scene: 'mol3d', mode: MOLECULE_SHAPES, sources: ['libretexts-molecular-geometry', 'openstax-carbohydrates'] },
    { scene: 'polar' },
    { scene: 'hbond', sources: ['alberts-chemical-components'] },
    { scene: 'melt', sources: ['openstax-dna-structure', 'sigma-pcr'] },
  ],
  content: {
    fr: lesson2Fr,
  },
};
