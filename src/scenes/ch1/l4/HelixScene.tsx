import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { Viewer3D } from '../../../three/Viewer3D.tsx';
import type { ViewerHandle } from '../../../three/viewer.ts';
import { buildHelix } from '../../../three/helix.ts';
import { KRAS_CODONS_1_TO_13 } from '../../../genetics/geneticCode.ts';
import { Figures, type Figure } from '../../shared/Figures.tsx';

/* Lesson 4, step 4: the double helix in 3D, with side and top views and a pause button. */

export type HelixLabels = {
  sideView: string;
  topView: string;
  pause: string;
  figures: [Figure, Figure, Figure];
  caption: string;
};

/* The first 21 bases of KRAS (codons 1 to 7), as in the prototype. */
const HELIX_SEQUENCE = KRAS_CODONS_1_TO_13.slice(0, 7).join('');

interface HelixControls {
  sideView: () => void;
  topView: () => void;
  togglePause: () => void;
}

export function HelixScene({ active, stepKey, labels }: SceneProps<object, HelixLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerHandle | null>(null);
  /* The viewer the helix was built in. A new viewer (after a remount) needs a new build. */
  const builtInRef = useRef<ViewerHandle | null>(null);
  const controlsRef = useRef<HelixControls | null>(null);
  const [paused, setPaused] = useState(false);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const viewer = viewerRef.current;
    if (viewer === null) {
      return undefined;
    }

    // Built once for the whole lesson, like the prototype.
    if (builtInRef.current !== viewer) {
      bag.untracked(() => buildHelix(viewer, HELIX_SEQUENCE));
      builtInRef.current = viewer;
    }
    const distance = viewer.camera.position.length();

    controlsRef.current = {
      sideView() {
        bag.to(viewer.camera.position, { x: 0, y: 0, z: distance, duration: 1.2, ease: 'power2.inOut' });
      },
      topView() {
        bag.to(viewer.camera.position, { x: 0, y: distance, z: 0.01, duration: 1.2, ease: 'power2.inOut' });
      },
      togglePause() {
        viewer.controls.autoRotate = !viewer.controls.autoRotate;
        setPaused(!viewer.controls.autoRotate);
      },
    };

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <Viewer3D active={active} handleRef={viewerRef} />
      <div className="ctl">
        <button type="button" className="btn" onClick={() => controlsRef.current?.sideView()}>
          {labels.sideView}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.topView()}>
          {labels.topView}
        </button>
        <button
          type="button"
          className="btn"
          aria-pressed={paused}
          onClick={() => controlsRef.current?.togglePause()}
        >
          {labels.pause}
        </button>
      </div>
      <Figures figures={labels.figures} />
      <p className="cap">{labels.caption}</p>
    </div>
  );
}
