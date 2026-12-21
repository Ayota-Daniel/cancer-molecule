import type { LessonDefinition } from '../types.ts';
import type { SignalingRelayMode } from '../../scenes/ch1/shared/SignalingRelayScene.tsx';
import { SentenceScene } from '../../scenes/ch1/l7/SentenceScene.tsx';
import { EffectsScene } from '../../scenes/ch1/l7/EffectsScene.tsx';
import { CausesScene } from '../../scenes/ch1/l7/CausesScene.tsx';
import { RepairScene } from '../../scenes/ch1/l7/RepairScene.tsx';
import { KrasLabScene } from '../../scenes/ch1/l7/KrasLabScene.tsx';
import { HitsScene } from '../../scenes/ch1/l7/HitsScene.tsx';
import { SignalingRelayScene } from '../../scenes/ch1/shared/SignalingRelayScene.tsx';
import { KrasStructureScene } from '../../scenes/lazy3d.ts';
import { lesson7Fr } from '../../content/fr/ch1/l7-mutations.ts';

const STUCK_RELAY: SignalingRelayMode = { stuck: true };

/* Lesson 7 — structure: which scene each step shows, with which mode and sources. */
export const lesson7: LessonDefinition = {
  id: 'mutations',
  scenes: {
    sentence: SentenceScene,
    effects: EffectsScene,
    causes: CausesScene,
    repair: RepairScene,
    lab: KrasLabScene,
    cascade: SignalingRelayScene,
    structure: KrasStructureScene,
    hits: HitsScene,
  },
  steps: [
    { scene: 'sentence' },
    { scene: 'effects' },
    { scene: 'causes', sources: ['acs-genes-and-cancer'] },
    { scene: 'repair', sources: ['nci-brca'] },
    { scene: 'lab', sources: ['clinvar-kras-g12v', 'frontiers-2019-ras-codons', 'medlineplus-kras'] },
    { scene: 'cascade', mode: STUCK_RELAY, sources: ['nci-sotorasib-2021'] },
    // Added in phase 4 (not in the prototype): real KRAS structures from the PDB.
    { scene: 'structure', sources: ['rcsb-4obe', 'rcsb-6oim', 'canon-2019-amg510'] },
    { scene: 'hits' },
  ],
  content: {
    fr: lesson7Fr,
  },
};
