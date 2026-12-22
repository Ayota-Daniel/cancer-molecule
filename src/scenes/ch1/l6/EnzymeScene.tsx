import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 6, step 5: an enzyme cuts substrates in its active site, one after the
 * other. "Déformer la poche" changes the pocket's shape (a mutation): the
 * substrate no longer fits and bounces off.
 */

export type EnzymeLabels = {
  ariaLabel: string;
  enzyme: string;
  reactions: string;
  deformPocket: string;
  substrateFits: string;
  substrateCut: string;
  pocketDeformed: string;
};

const POCKET_OK =
  'M200 250 C120 250 110 120 190 80 C240 55 300 70 330 110 L300 140 L340 170 L330 190 C320 250 260 250 200 250 Z';
const POCKET_DEFORMED =
  'M200 250 C120 250 110 120 190 80 C240 55 300 70 330 110 L345 140 L345 170 L330 190 C320 250 260 250 200 250 Z';

interface EnzymeControls {
  toggleDeformed: () => void;
}

export function EnzymeScene({ active, stepKey, labels }: SceneProps<object, EnzymeLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const enzymeRef = useRef<SVGPathElement>(null);
  const substrateRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<EnzymeControls | null>(null);
  const [reactions, setReactions] = useState(0);
  const [deformed, setDeformed] = useState(false);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const enzyme = enzymeRef.current!;
    const substrate = substrateRef.current!;
    const [productA, productB, bond] = Array.from(substrate.children);
    let count = 0;
    let isDeformed = false;

    /* One substrate arrives; it is cut (normal pocket) or bounces off (deformed). Then the next one. */
    function cycle(): void {
      const timeline = bag.timeline({ onComplete: cycle });
      gsap.set(substrate, { x: 600, y: 140, rotation: 0, opacity: 1 });
      gsap.set(substrate.children, { x: 0, y: 0, opacity: 1 });
      timeline.to(substrate, { x: 360, y: 155, duration: reduceMotion ? 0 : 1.1, ease: 'power2.out' });

      if (isDeformed) {
        timeline
          .add(() => setMessage(labels.pocketDeformed))
          .to(substrate, { x: 400, duration: 0.25, ease: 'power2.out' })
          .to(substrate, { x: 372, duration: 0.25, yoyo: true, repeat: 2 })
          .to(substrate, { x: 640, y: 60, opacity: 0, duration: 0.8 });
        return;
      }

      timeline
        .to(substrate, { x: 322, duration: 0.35, ease: 'back.out(2)' })
        .add(() => setMessage(labels.substrateFits))
        .to(enzyme, { scaleY: 0.94, scaleX: 1.03, svgOrigin: '230 160', duration: 0.2, yoyo: true, repeat: 1 })
        .add(() => {
          count++;
          setReactions(count);
          setMessage(labels.substrateCut);
        })
        .to(productA, { x: 260, y: -120, opacity: 0, duration: 0.9, ease: 'power1.in' })
        .to(productB, { x: 260, y: 110, opacity: 0, duration: 0.9, ease: 'power1.in' }, '<')
        .to(bond, { opacity: 0, duration: 0.2 }, '<');
    }

    controlsRef.current = {
      toggleDeformed() {
        isDeformed = !isDeformed;
        setDeformed(isDeformed);
        bag.to(enzyme, {
          attr: { d: isDeformed ? POCKET_DEFORMED : POCKET_OK },
          duration: 0.6,
          ease: 'elastic.out(1,0.5)',
        });
      },
    };

    setReactions(0);
    setDeformed(false);
    enzyme.setAttribute('d', POCKET_OK);
    cycle();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <path ref={enzymeRef} d={POCKET_OK} fill="var(--co)" />
        <text x="210" y="200" className="lbl2" style={{ fill: '#fff' }}>
          {labels.enzyme}
        </text>
        <g ref={substrateRef}>
          <circle cx="0" cy="-14" r="16" fill="var(--T)" />
          <circle cx="0" cy="16" r="16" fill="var(--A)" />
          <line x1="0" y1="-2" x2="0" y2="4" stroke="var(--ink)" strokeWidth="5" />
        </g>
        <text x="560" y="40" textAnchor="end" className="lbl2">
          {labels.reactions} {reactions}
        </text>
        <text x="320" y="290" textAnchor="middle" className="lbl">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button
          type="button"
          className="btn"
          aria-pressed={deformed}
          onClick={() => controlsRef.current?.toggleDeformed()}
        >
          {labels.deformPocket}
        </button>
      </div>
    </div>
  );
}
