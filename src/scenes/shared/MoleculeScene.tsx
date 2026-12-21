import { useRef, useState } from 'react';
import type { SceneProps } from '../../course/types.ts';
import { useSceneBag } from '../../animation/useSceneBag.ts';
import { Viewer3D } from '../../three/Viewer3D.tsx';
import type { ViewerHandle } from '../../three/viewer.ts';
import { buildMolecule, type BuiltMolecule } from '../../three/molecule.ts';
import { MOLECULES, type MoleculeKey } from '../../three/molecules.ts';

/*
 * Generic 3D molecule scene, port of the prototype's molScene().
 * Buttons switch between molecules; optional group buttons isolate part of a
 * molecule (for example the phosphate of a nucleotide).
 */

export interface MoleculeGroupMode {
  /* Atom group as named in molecules.ts. "all" shows the whole molecule. */
  key: string;
  /* Colour that paints the isolated group; omitted = keep atom colours. */
  color?: string;
}

export type MoleculeMode = {
  molecules: MoleculeKey[];
  groups?: MoleculeGroupMode[];
};

interface ButtonLabels {
  button: string;
  note: string;
}

export type MoleculeLabels = {
  caption: string;
  molecules: Partial<Record<MoleculeKey, ButtonLabels>>;
  groups?: Record<string, ButtonLabels>;
};

const ALL_GROUPS = 'all';

interface MoleculeControls {
  show: (key: MoleculeKey) => void;
  isolate: (group: MoleculeGroupMode) => void;
}

export function MoleculeScene({ active, stepKey, mode, labels }: SceneProps<MoleculeMode, MoleculeLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ViewerHandle | null>(null);
  const controlsRef = useRef<MoleculeControls | null>(null);
  const [shownMolecule, setShownMolecule] = useState<MoleculeKey | null>(null);
  const [pressedGroup, setPressedGroup] = useState<string | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    let molecule: BuiltMolecule | null = null;

    function show(key: MoleculeKey): void {
      setShownMolecule(key);
      setPressedGroup(null);
      setMessage(labels.molecules[key]?.note ?? '');

      const viewer = viewerRef.current;
      if (viewer !== null) {
        molecule = buildMolecule(viewer, MOLECULES[key], bag);
      }
    }

    function isolate(group: MoleculeGroupMode): void {
      if (molecule === null) {
        return;
      }
      const groupKey = group.key === ALL_GROUPS ? null : group.key;
      molecule.highlight(groupKey, group.color ?? null);
      setPressedGroup(group.key);
      if (labels.groups !== undefined) {
        setMessage(labels.groups[group.key]?.note ?? '');
      }
    }

    controlsRef.current = { show, isolate };
    show(mode.molecules[0]);

    return () => {
      controlsRef.current = null;
    };
  });

  const showMoleculeButtons = mode.molecules.length > 1;
  const groups = mode.groups ?? [];

  return (
    <div ref={rootRef}>
      <Viewer3D active={active} handleRef={viewerRef} />

      <div className="ctl">
        {showMoleculeButtons &&
          mode.molecules.map((key) => (
            <button
              key={key}
              type="button"
              className="btn"
              aria-pressed={key === shownMolecule}
              onClick={() => controlsRef.current?.show(key)}
            >
              {labels.molecules[key]?.button}
            </button>
          ))}
      </div>

      <div className="ctl">
        {groups.map((group) => (
          <button
            key={group.key}
            type="button"
            className="btn"
            aria-pressed={group.key === pressedGroup}
            onClick={() => controlsRef.current?.isolate(group)}
          >
            {labels.groups?.[group.key]?.button}
          </button>
        ))}
      </div>

      <p className="msg" aria-live="polite">{message}</p>
      <p className="cap">{labels.caption}</p>
    </div>
  );
}
