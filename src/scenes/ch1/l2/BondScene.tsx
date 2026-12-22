import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 2, step 2: a covalent bond.
 * - H + H: two hydrogen atoms approach; their electrons move from their own orbits
 *   to a shared one (the dashed ellipse).
 * - CH₄: a carbon and its four shared electron pairs.
 */

export type BondLabels = {
  ariaLabel: string;
  hydrogenButton: string;
  carbonButton: string;
  hydrogenStart: string;
  hydrogenDone: string;
  carbonDone: string;
};

/* Positions of the four hydrogens around the carbon. */
const METHANE_HYDROGENS: Array<[number, number]> = [
  [320, 60],
  [410, 180],
  [320, 300],
  [230, 180],
];

interface BondControls {
  playHydrogen: () => void;
  playCarbon: () => void;
}

export function BondScene({ active, stepKey, labels }: SceneProps<object, BondLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const hydrogenGroupRef = useRef<SVGGElement>(null);
  const methaneRef = useRef<SVGGElement>(null);
  const orbitRef = useRef<SVGEllipseElement>(null);
  const atom1Ref = useRef<SVGCircleElement>(null);
  const atom2Ref = useRef<SVGCircleElement>(null);
  const electron1Ref = useRef<SVGCircleElement>(null);
  const electron2Ref = useRef<SVGCircleElement>(null);
  const symbol1Ref = useRef<SVGTextElement>(null);
  const symbol2Ref = useRef<SVGTextElement>(null);
  const controlsRef = useRef<BondControls | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const hydrogenGroup = hydrogenGroupRef.current!;
    const methane = methaneRef.current!;
    const orbit = orbitRef.current!;
    const atom1 = atom1Ref.current!;
    const atom2 = atom2Ref.current!;
    const electron1 = electron1Ref.current!;
    const electron2 = electron2Ref.current!;
    const symbol1 = symbol1Ref.current!;
    const symbol2 = symbol2Ref.current!;

    /* x1, x2: atom centres. merge: 0 = own orbits, 1 = shared orbit. angle: electron rotation. */
    const atoms = { x1: 160, x2: 480, merge: 0, angle: 0 };

    function placeElectron(dot: SVGCircleElement, atomX: number, angle: number, middle: number): void {
      const ownX = atomX + 50 * Math.cos(angle);
      const ownY = 150 + 50 * Math.sin(angle);
      const sharedX = middle + 95 * Math.cos(angle);
      const sharedY = 150 + 48 * Math.sin(angle);
      dot.setAttribute('cx', String(ownX + (sharedX - ownX) * atoms.merge));
      dot.setAttribute('cy', String(ownY + (sharedY - ownY) * atoms.merge));
    }

    /* Runs on every frame while the H + H animation is shown. */
    function place(): void {
      if (!reduceMotion) {
        atoms.angle += 0.05;
      }
      const middle = (atoms.x1 + atoms.x2) / 2;
      placeElectron(electron1, atoms.x1, atoms.angle, middle);
      placeElectron(electron2, atoms.x2, atoms.angle + Math.PI, middle);

      atom1.setAttribute('cx', String(atoms.x1));
      atom2.setAttribute('cx', String(atoms.x2));
      symbol1.setAttribute('x', String(atoms.x1));
      symbol2.setAttribute('x', String(atoms.x2));
      orbit.setAttribute('cx', String(middle));
      orbit.setAttribute('rx', String(60 + ((atoms.x2 - atoms.x1) / 2) * atoms.merge * 0.6));
      orbit.setAttribute('opacity', String(atoms.merge));
    }

    function playHydrogen(): void {
      bag.kill();
      bag.tick(place);
      gsap.set(hydrogenGroup, { opacity: 1 });
      gsap.set(methane, { opacity: 0 });
      Object.assign(atoms, { x1: 160, x2: 480, merge: 0 });

      bag
        .timeline()
        .add(() => setMessage(labels.hydrogenStart))
        .to(atoms, { x1: 280, x2: 360, duration: reduceMotion ? 0 : 1.6, ease: 'power2.inOut', delay: 0.8 })
        .to(atoms, { merge: 1, duration: reduceMotion ? 0 : 1.2, ease: 'power2.inOut' })
        .add(() => setMessage(labels.hydrogenDone));
    }

    function playCarbon(): void {
      bag.kill();
      const timeline = bag.timeline();
      timeline
        .to(hydrogenGroup, { opacity: 0, duration: 0.3 })
        .set(methane, { opacity: 1 })
        .fromTo(
          methane.querySelector('.methane-carbon'),
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.5, ease: 'back.out(3)' },
        )
        .fromTo(
          methane.querySelectorAll('.methane-arm'),
          { opacity: 0, scale: 0.4, svgOrigin: '320 180' },
          { opacity: 1, scale: 1, stagger: 0.25, duration: 0.5, ease: 'back.out(2)' },
        )
        .fromTo(
          methane.querySelectorAll('.methane-pair'),
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, stagger: 0.06, duration: 0.3, ease: 'back.out(4)' },
        )
        .add(() => setMessage(labels.carbonDone));

      if (reduceMotion) {
        timeline.progress(1);
      }
    }

    controlsRef.current = { playHydrogen, playCarbon };
    playHydrogen();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 340" role="img" aria-label={labels.ariaLabel}>
        <g ref={hydrogenGroupRef}>
          <ellipse
            ref={orbitRef}
            cx="320"
            cy="150"
            rx="60"
            ry="60"
            fill="none"
            stroke="var(--line)"
            strokeWidth="2"
            strokeDasharray="5 5"
          />
          <circle ref={atom1Ref} cx="160" cy="150" r="16" fill="var(--acc)" />
          <circle ref={atom2Ref} cx="480" cy="150" r="16" fill="var(--acc)" />
          <circle ref={electron1Ref} r="9" fill="var(--co)" />
          <circle ref={electron2Ref} r="9" fill="var(--co)" />
          <text ref={symbol1Ref} x="160" y="230" textAnchor="middle" className="lbl2">
            H
          </text>
          <text ref={symbol2Ref} x="480" y="230" textAnchor="middle" className="lbl2">
            H
          </text>
        </g>

        <g ref={methaneRef} opacity="0">
          <g className="methane-carbon">
            <circle cx="320" cy="180" r="30" fill="#4a5068" />
            <text x="320" y="187" textAnchor="middle" className="lbl2" style={{ fill: '#fff' }}>
              C
            </text>
          </g>
          {METHANE_HYDROGENS.map(([x, y], index) => (
            <MethaneArm key={index} x={x} y={y} />
          ))}
        </g>

        <text x="320" y="312" textAnchor="middle" className="lbl2">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.playHydrogen()}>
          {labels.hydrogenButton}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.playCarbon()}>
          {labels.carbonButton}
        </button>
      </div>
    </div>
  );
}

/* One C–H bond of methane: the line, the hydrogen, and the shared electron pair in the middle. */
function MethaneArm({ x, y }: { x: number; y: number }) {
  const middleX = (320 + x) / 2;
  const middleY = (180 + y) / 2;
  return (
    <g className="methane-arm">
      <line x1="320" y1="180" x2={x} y2={y} stroke="var(--line)" strokeWidth="6" />
      <circle cx={x} cy={y} r="20" fill="#eef0f4" stroke="#8b93ad" strokeWidth="2" />
      <text x={x} y={y + 6} textAnchor="middle" className="lbl2" style={{ fill: '#141726' }}>
        H
      </text>
      <circle className="methane-pair" cx={middleX - 7} cy={middleY} r="7" fill="var(--co)" />
      <circle className="methane-pair" cx={middleX + 7} cy={middleY} r="7" fill="var(--co)" />
    </g>
  );
}
