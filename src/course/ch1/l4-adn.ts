import type { LessonDefinition } from '../types.ts';
import type { MoleculeMode } from '../../scenes/shared/MoleculeScene.tsx';
import { MoleculeScene } from '../../scenes/shared/MoleculeScene.tsx';
import { PairingScene } from '../../scenes/ch1/l4/PairingScene.tsx';
import { HelixScene } from '../../scenes/ch1/l4/HelixScene.tsx';
import { PackingScene } from '../../scenes/ch1/l4/PackingScene.tsx';
import { ReplicationScene } from '../../scenes/ch1/l4/ReplicationScene.tsx';
import { lesson4Fr } from '../../content/fr/ch1/l4-adn.ts';

const NUCLEOTIDE: MoleculeMode = {
  molecules: ['dAMP'],
  groups: [
    { key: 'all' },
    { key: 'phosphate', color: '#f08c00' },
    { key: 'sucre', color: '#e8b400' },
    { key: 'base', color: '#7a4cc2' },
  ],
};

const FOUR_BASES: MoleculeMode = {
  molecules: ['adenine', 'guanine', 'thymine', 'cytosine'],
};

/* Lesson 4 — structure: which scene each step shows, with which mode and sources. */
export const lesson4: LessonDefinition = {
  id: 'adn',
  scenes: {
    mol3d: MoleculeScene,
    pairing: PairingScene,
    helix: HelixScene,
    pack: PackingScene,
    repl: ReplicationScene,
  },
  steps: [
    { scene: 'mol3d', mode: NUCLEOTIDE },
    { scene: 'mol3d', mode: FOUR_BASES },
    { scene: 'pairing' },
    { scene: 'helix' },
    { scene: 'pack' },
    { scene: 'repl' },
  ],
  content: {
    fr: lesson4Fr,
  },
};
