import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { Viewer3D } from '../../../three/Viewer3D.tsx';
import type { ViewerHandle } from '../../../three/viewer.ts';
import { buildChain, type BuiltChain, type ChainShape } from '../../../three/chain.ts';

/*
 * Lesson 6, steps 3 and 4: a protein chain in 3D, one bead per amino acid.
 * The step's mode chooses the shape it folds into (helix, then globule);
 * buttons switch between stretched, helix and folded.
 */

export type FoldMode = {
  shape: ChainShape;
};

export type FoldLabels = {
  shapes: Record<ChainShape, string>;
  hydrophobic: string;
  hydrophilic: string;
  caption: string;
};

/* 30 amino acids: H hydrophobic, P hydrophilic, as in the prototype. */
const CHAIN_PATTERN = 'PHPPHHPHPPHHPHPPHPHHPPHPHPPHHP';
const SHAPES: ChainShape[] = ['line', 'helix', 'globule'];

interface FoldControls {
  fold: (shape: ChainShape) => void;
}

export function FoldScene({ active, stepKey, mode, labels }: SceneProps<FoldMode, FoldLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerHandle | null>(null);
  const chainRef = useRef<{ viewer: ViewerHandle; chain: BuiltChain } | null>(null);
  const controlsRef = useRef<FoldControls | null>(null);
  const [shape, setShape] = useState<ChainShape>('line');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const viewer = viewerRef.current;
    if (viewer === null) {
      return undefined;
    }

    // Built once per viewer, so the chain keeps its shape between the two steps.
    if (chainRef.current?.viewer !== viewer) {
      chainRef.current = { viewer, chain: buildChain(viewer, CHAIN_PATTERN) };
    }
    const chain = chainRef.current.chain;

    function fold(target: ChainShape): void {
      chain.morph(target, bag);
      setShape(target);
    }

    controlsRef.current = { fold };
    bag.later(() => fold(mode.shape), 400);

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <Viewer3D active={active} handleRef={viewerRef} />
      <div className="ctl">
        {SHAPES.map((option) => (
          <button
            key={option}
            type="button"
            className="btn"
            aria-pressed={option === shape}
            onClick={() => controlsRef.current?.fold(option)}
          >
            {labels.shapes[option]}
          </button>
        ))}
      </div>
      <p className="cap">
        <span style={{ color: 'var(--T)' }}>●</span> {labels.hydrophobic} ·{' '}
        <span style={{ color: 'var(--C)' }}>●</span> {labels.hydrophilic}. {labels.caption}
      </p>
    </div>
  );
}
