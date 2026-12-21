import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 2, step 1: a Bohr-style atom. Buttons switch between H, C, N and O.
 * The four atoms are all drawn once; switching shows one and replays its animation.
 */

type ElementKey = 'H' | 'C' | 'N' | 'O';

export type BohrLabels = {
  ariaLabel: string;
  elementNames: Record<ElementKey, string>;
  particles: (protons: number, neutrons: number) => string;
  electrons: (count: number) => string;
  outerShell: (outer: number, capacity: number) => string;
  missing: (count: number) => string;
  caption: string;
};

interface ElementData {
  protons: number;
  neutrons: number;
  /* Electrons per shell, inner first. */
  shells: number[];
  /* Electrons missing from the outer shell = number of bonds. */
  missing: number;
}

const ELEMENTS: Record<ElementKey, ElementData> = {
  H: { protons: 1, neutrons: 0, shells: [1], missing: 1 },
  C: { protons: 6, neutrons: 6, shells: [2, 4], missing: 4 },
  N: { protons: 7, neutrons: 7, shells: [2, 5], missing: 3 },
  O: { protons: 8, neutrons: 8, shells: [2, 6], missing: 2 },
};

const ELEMENT_KEYS: ElementKey[] = ['H', 'C', 'N', 'O'];
const CENTER_X = 230;
const CENTER_Y = 180;
const SHELL_RADII = [78, 140];

function outerShellOf(element: ElementData): { outer: number; capacity: number } {
  const outer = element.shells[element.shells.length - 1];
  const capacity = element.shells.length === 1 ? 2 : 8;
  return { outer, capacity };
}

interface BohrControls {
  show: (key: ElementKey) => void;
}

export function BohrScene({ active, stepKey, labels }: SceneProps<object, BohrLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<BohrControls | null>(null);
  const [shown, setShown] = useState<ElementKey>('C');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const root = rootRef.current!;

    function show(key: ElementKey): void {
      bag.kill();
      setShown(key);

      for (const atom of root.querySelectorAll<SVGGElement>('.bohr-atom')) {
        atom.style.display = atom.dataset.element === key ? '' : 'none';
      }
      const atom = root.querySelector(`.bohr-atom[data-element="${key}"]`)!;
      const nucleus = atom.querySelector('.bohr-nucleus')!;
      const innerShell = atom.querySelector('.bohr-shell-1')!;
      const outerShell = atom.querySelector('.bohr-shell-2');

      bag.fromTo(
        nucleus.children,
        { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.4, stagger: 0.02, ease: 'back.out(3)' },
      );
      bag.fromTo(
        atom.querySelectorAll('.bohr-shell-1 circle, .bohr-shell-2 circle'),
        { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.4, delay: 0.3, stagger: 0.05, ease: 'back.out(3)' },
      );
      bag.fromTo(
        atom.querySelectorAll('.bohr-slots circle'),
        { y: 10, opacity: 0 },
        { y: 0, opacity: 1, stagger: 0.04, delay: 0.5 },
      );

      if (!reduceMotion) {
        const origin = `${CENTER_X} ${CENTER_Y}`;
        bag.to(innerShell, { rotation: 360, svgOrigin: origin, duration: 6, repeat: -1, ease: 'none' });
        if (outerShell !== null) {
          bag.to(outerShell, { rotation: -360, svgOrigin: origin, duration: 11, repeat: -1, ease: 'none' });
        }
        bag.to(nucleus, { x: 1.5, y: -1, duration: 0.08, yoyo: true, repeat: -1 });
      }
    }

    controlsRef.current = { show };
    show('C');

    return () => {
      controlsRef.current = null;
    };
  });

  const element = ELEMENTS[shown];
  const { outer, capacity } = outerShellOf(element);

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 360" role="img" aria-label={labels.ariaLabel}>
        {SHELL_RADII.map((radius) => (
          <circle
            key={radius}
            cx={CENTER_X}
            cy={CENTER_Y}
            r={radius}
            fill="none"
            stroke="var(--line)"
            strokeWidth="2"
          />
        ))}

        {ELEMENT_KEYS.map((key) => (
          <AtomDrawing key={key} elementKey={key} visible={key === 'C'} />
        ))}

        <g className="only-wide">
          <text x="420" y="92" className="big">
            {`${labels.elementNames[shown]} (${shown})`}
          </text>
          <text x="420" y="130" className="lbl2">
            {labels.particles(element.protons, element.neutrons)}
          </text>
          <text x="420" y="160" className="lbl2">
            {labels.electrons(element.protons)}
          </text>
          <text x="420" y="200" className="lbl">
            {labels.outerShell(outer, capacity)}
          </text>
          <text x="420" y="300" className="lbl2" style={{ fill: 'var(--acc)' }}>
            {labels.missing(element.missing)}
          </text>
        </g>
      </svg>

      {/* Phones: the same information as plain text, too long to fit beside the atom. */}
      <div className="only-phone phone-legend">
        <p className="phone-legend-title">{`${labels.elementNames[shown]} (${shown})`}</p>
        <p>{labels.particles(element.protons, element.neutrons)}</p>
        <p>{labels.electrons(element.protons)}</p>
        <p>{labels.outerShell(outer, capacity)}</p>
        <p style={{ color: 'var(--acc)', fontWeight: 700 }}>{labels.missing(element.missing)}</p>
      </div>

      <div className="ctl">
        {ELEMENT_KEYS.map((key) => (
          <button
            key={key}
            type="button"
            className="btn"
            aria-pressed={key === shown}
            onClick={() => controlsRef.current?.show(key)}
          >
            {labels.elementNames[key]}
          </button>
        ))}
      </div>
      <p className="cap">{labels.caption}</p>
    </div>
  );
}

/* Nucleus, electron shells and outer-shell slots of one element, as in the prototype. */
function AtomDrawing({ elementKey, visible }: { elementKey: ElementKey; visible: boolean }) {
  const element = ELEMENTS[elementKey];
  const { outer, capacity } = outerShellOf(element);
  const particleCount = element.protons + element.neutrons;

  const particles = [];
  for (let i = 0; i < particleCount; i++) {
    const radius = particleCount === 1 ? 0 : 5 + 4.2 * Math.sqrt(i);
    const angle = i * 2.4;
    const isProton = i % 2 === 0 || i >= element.neutrons * 2;
    particles.push(
      <circle
        key={i}
        cx={CENTER_X + radius * Math.cos(angle)}
        cy={CENTER_Y + radius * Math.sin(angle)}
        r="8"
        fill={isProton ? 'var(--acc)' : '#8b93ad'}
        stroke="var(--pan)"
        strokeWidth="1.5"
      />,
    );
  }

  const slots = [];
  for (let i = 0; i < capacity; i++) {
    const filled = i < outer;
    slots.push(
      <circle
        key={i}
        cx={i * 24}
        cy="0"
        r="9"
        fill={filled ? 'var(--co)' : 'none'}
        stroke={filled ? 'var(--co)' : 'var(--acc)'}
        strokeWidth="2"
        strokeDasharray={filled ? '0' : '3 3'}
      />,
    );
  }

  return (
    <g className="bohr-atom" data-element={elementKey} style={{ display: visible ? undefined : 'none' }}>
      <g className="bohr-nucleus">{particles}</g>
      <g className="bohr-shell-1">
        <ElectronRing count={element.shells[0]} radius={SHELL_RADII[0]} />
      </g>
      {element.shells[1] !== undefined && (
        <g className="bohr-shell-2">
          <ElectronRing count={element.shells[1]} radius={SHELL_RADII[1]} />
        </g>
      )}
      <g className="bohr-slots" transform="translate(420 220)">
        {slots}
      </g>
    </g>
  );
}

function ElectronRing({ count, radius }: { count: number; radius: number }) {
  const electrons = [];
  for (let i = 0; i < count; i++) {
    const angle = (i / count) * Math.PI * 2;
    electrons.push(
      <circle
        key={i}
        cx={CENTER_X + radius * Math.cos(angle)}
        cy={CENTER_Y + radius * Math.sin(angle)}
        r="9"
        fill="var(--co)"
      />,
    );
  }
  return <>{electrons}</>;
}
