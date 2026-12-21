import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 3, step 3: six monomers join into a polymer, releasing one water molecule
 * per junction (condensation); "Découper" puts the water back (hydrolysis).
 */

export type PolymerLabels = {
  ariaLabel: string;
  join: string;
  split: string;
  condensation: string;
  polymerDone: string;
  hydrolysis: string;
};

const MONOMER_COUNT = 6;
/* Each junction moves the following monomers this far to the left. */
const STEP = 48;

interface PolymerControls {
  join: () => void;
  split: () => void;
}

export function PolymerScene({ active, stepKey, labels }: SceneProps<object, PolymerLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<PolymerControls | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const root = rootRef.current!;
    const monomers = Array.from(root.querySelectorAll('.polymer-monomer'));
    const waters = Array.from(root.querySelectorAll('.polymer-water'));

    function join(): void {
      bag.kill();
      gsap.set(monomers, { x: 0 });
      gsap.set(waters, { opacity: 0, x: 0, y: 0 });

      const timeline = bag.timeline();
      timeline.add(() => setMessage(labels.condensation));
      for (let i = 1; i < monomers.length; i++) {
        const water = waters[i - 1];
        timeline
          .to(monomers.slice(i), { x: `-=${STEP}`, duration: reduceMotion ? 0 : 0.45, ease: 'power2.inOut' })
          .set(water, { opacity: 1, x: -(i * STEP) + 24 })
          .fromTo(water, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.25, ease: 'back.out(3)' })
          .to(water, { y: -110, opacity: 0, duration: 0.8, ease: 'power1.in' }, '>-0.05');
      }
      timeline.add(() => setMessage(labels.polymerDone));
    }

    function split(): void {
      bag.kill();
      gsap.set(monomers, { x: (index: number) => -index * STEP });

      const timeline = bag.timeline();
      timeline.add(() => setMessage(labels.hydrolysis));
      waters.forEach((water, i) => {
        timeline
          .set(water, { x: -((i + 1) * STEP) + 24, y: -110, opacity: 0, scale: 1 })
          .to(water, { y: 0, opacity: 1, duration: 0.5, ease: 'power1.out' })
          .to(water, { scale: 0, transformOrigin: '50% 50%', duration: 0.2 })
          .to(monomers.slice(i + 1), { x: `+=${STEP}`, duration: reduceMotion ? 0 : 0.35, ease: 'back.out(2)' });
      });
    }

    controlsRef.current = { join, split };
    join();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 260" role="img" aria-label={labels.ariaLabel}>
        {Array.from({ length: MONOMER_COUNT }, (_, index) => (
          <g key={index} className="polymer-monomer">
            <polygon
              points={hexagonPoints(70 + index * 100, 150)}
              fill="var(--T)"
              stroke="var(--pan2)"
              strokeWidth="3"
            />
          </g>
        ))}
        {Array.from({ length: MONOMER_COUNT - 1 }, (_, index) => (
          <WaterMolecule key={index} x={120 + index * 100} />
        ))}
        <text x="320" y="240" textAnchor="middle" className="lbl2">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.join()}>
          {labels.join}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.split()}>
          {labels.split}
        </button>
      </div>
    </div>
  );
}

function hexagonPoints(centerX: number, centerY: number): string {
  const corners = [];
  for (let k = 0; k < 6; k++) {
    const angle = (k * Math.PI) / 3;
    corners.push(`${(centerX + 26 * Math.cos(angle)).toFixed(1)},${(centerY + 26 * Math.sin(angle)).toFixed(1)}`);
  }
  return corners.join(' ');
}

function WaterMolecule({ x }: { x: number }) {
  return (
    <g className="polymer-water" opacity="0">
      <circle cx={x} cy="150" r="12" fill="#e03131" />
      <circle cx={x - 10} cy="140" r="7" fill="#eef0f4" stroke="#8b93ad" />
      <circle cx={x + 10} cy="140" r="7" fill="#eef0f4" stroke="#8b93ad" />
    </g>
  );
}
