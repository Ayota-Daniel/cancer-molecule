import type { LessonDefinition } from '../types.ts';
import type { MoleculeMode } from '../../scenes/shared/MoleculeScene.tsx';
import type { FoldMode } from '../../scenes/ch1/l6/FoldScene.tsx';
import type { SignalingRelayMode } from '../../scenes/ch1/shared/SignalingRelayScene.tsx';
import { FoldScene, MoleculeScene } from '../../scenes/lazy3d.ts';
import { PeptideScene } from '../../scenes/ch1/l6/PeptideScene.tsx';
import { EnzymeScene } from '../../scenes/ch1/l6/EnzymeScene.tsx';
import { SignalingRelayScene } from '../../scenes/ch1/shared/SignalingRelayScene.tsx';
import { lesson6Fr } from '../../content/fr/ch1/l6-proteines.ts';

const THREE_AMINO_ACIDS: MoleculeMode = {
  molecules: ['glycine', 'alanine', 'valine'],
  groups: [{ key: 'all' }, { key: 'chaine', color: '#1b3db4' }, { key: 'laterale', color: '#d10f58' }],
};

const HELIX: FoldMode = { shape: 'helix' };
const GLOBULE: FoldMode = { shape: 'globule' };
const NORMAL_RELAY: SignalingRelayMode = { stuck: false };

/* Lesson 6 — structure: which scene each step shows, with which mode and sources. */
export const lesson6: LessonDefinition = {
  id: 'proteines',
  scenes: {
    mol3d: MoleculeScene,
    peptide: PeptideScene,
    fold: FoldScene,
    enzyme: EnzymeScene,
    cascade: SignalingRelayScene,
  },
  steps: [
    { scene: 'mol3d', mode: THREE_AMINO_ACIDS },
    { scene: 'peptide' },
    { scene: 'fold', mode: HELIX },
    { scene: 'fold', mode: GLOBULE },
    { scene: 'enzyme' },
    { scene: 'cascade', mode: NORMAL_RELAY },
  ],
  content: {
    fr: lesson6Fr,
  },
};
