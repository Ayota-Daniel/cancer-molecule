import { useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { ProteinViewer } from '../../../protein/ProteinViewer.tsx';
import type { ProteinStructure } from '../../../protein/proteinViewer.ts';

/*
 * Lesson 7 (added in phase 4, not in the prototype): the real KRAS protein from the
 * Protein Data Bank. 4OBE: normal KRAS holding GDP, glycine 12 in magenta.
 * 6OIM: KRAS G12C with the drug sotorasib (residue code MOV) bound to cysteine 12.
 */

type StructureKey = 'normal' | 'g12c';

export type KrasStructureLabels = {
  buttons: Record<StructureKey, string>;
  notes: Record<StructureKey, string>;
  legend: {
    position12: string;
    nucleotide: string;
    drug: string;
  };
  caption: string;
};

const STRUCTURES: Record<StructureKey, ProteinStructure> = {
  normal: { url: '/pdb/4obe.pdb', highlightResidue: 12 },
  g12c: { url: '/pdb/6oim.pdb', highlightResidue: 12, drugResidue: 'MOV' },
};

const KEYS: StructureKey[] = ['normal', 'g12c'];

export function KrasStructureScene({ active, labels }: SceneProps<object, KrasStructureLabels>) {
  const [shown, setShown] = useState<StructureKey>('normal');

  return (
    <div>
      <ProteinViewer active={active} structure={STRUCTURES[shown]} />
      <div className="ctl">
        {KEYS.map((key) => (
          <button key={key} type="button" className="btn" aria-pressed={key === shown} onClick={() => setShown(key)}>
            {labels.buttons[key]}
          </button>
        ))}
      </div>
      <p className="msg" aria-live="polite">{labels.notes[shown]}</p>
      <p className="cap">
        <span style={{ color: 'var(--acc)' }}>●</span> {labels.legend.position12} ·{' '}
        <span style={{ color: '#e07a00' }}>▬</span> {labels.legend.nucleotide}
        {shown === 'g12c' && (
          <>
            {' '}
            · <span style={{ color: '#d6b400' }}>▬</span> {labels.legend.drug}
          </>
        )}
      </p>
      <p className="cap">{labels.caption}</p>
    </div>
  );
}
