import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 6, step 2: six amino acids join by peptide bonds; each junction releases
 * a water molecule; the chain gets an N-terminal and a C-terminal end.
 * Side chains are drawn with a length roughly matching their size.
 */

export type PeptideLabels = {
  ariaLabel: string;
  link: string;
  nTerminal: string;
  cTerminal: string;
  done: string;
};

/* Amino acid (three-letter code), side-chain length in SVG units, colour (hydrophobic, small, basic, acidic). */
const AMINO_ACIDS = [
  { name: 'Met', length: 34, color: 'var(--T)' },
  { name: 'Gly', length: 6, color: 'var(--mut)' },
  { name: 'Ala', length: 14, color: 'var(--T)' },
  { name: 'Lys', length: 42, color: 'var(--C)' },
  { name: 'Val', length: 22, color: 'var(--T)' },
  { name: 'Asp', length: 24, color: 'var(--acc)' },
];

const SPACING = 104;
/* Each peptide bond pulls the following amino acids this far to the left. */
const STEP = 48;

interface PeptideControls {
  link: () => void;
}

export function PeptideScene({ active, stepKey, labels }: SceneProps<object, PeptideLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const endsRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<PeptideControls | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const root = rootRef.current!;
    const aminoAcids = Array.from(root.querySelectorAll('.peptide-amino-acid'));
    const waters = Array.from(root.querySelectorAll('.peptide-water'));
    const ends = endsRef.current!.children;

    function link(): void {
      bag.kill();
      gsap.set(aminoAcids, { x: 0 });
      gsap.set(waters, { opacity: 0, x: 0, y: 0 });
      gsap.set(ends, { opacity: 0 });

      const timeline = bag.timeline({ delay: 0.3 });
      for (let i = 1; i < aminoAcids.length; i++) {
        const water = waters[i - 1];
        timeline
          .to(aminoAcids.slice(i), { x: `-=${STEP}`, duration: reduceMotion ? 0 : 0.4, ease: 'power2.inOut' })
          .set(water, { opacity: 1, x: -i * STEP + 24 })
          .to(water, { y: -120, opacity: 0, duration: 0.7, ease: 'power1.in' }, '>-0.05');
      }
      timeline
        .to(aminoAcids, { x: `+=${((AMINO_ACIDS.length - 1) * STEP) / 2}`, duration: 0.6, ease: 'power2.out' })
        .to(ends, { opacity: 1, duration: 0.4 })
        .add(() => setMessage(labels.done));
    }

    controlsRef.current = { link };
    link();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        {AMINO_ACIDS.map((aminoAcid, index) => (
          <AminoAcidDrawing key={aminoAcid.name} x={60 + index * SPACING} {...aminoAcid} />
        ))}
        {AMINO_ACIDS.slice(1).map((aminoAcid, index) => (
          <WaterDrawing key={aminoAcid.name} x={112 + index * SPACING} />
        ))}
        <g ref={endsRef}>
          <text x="20" y="260" className="lbl2" opacity="0" style={{ fill: 'var(--co)' }}>
            {labels.nTerminal}
          </text>
          <text x="620" y="260" textAnchor="end" className="lbl2" opacity="0" style={{ fill: 'var(--co)' }}>
            {labels.cTerminal}
          </text>
        </g>
        <text x="320" y="290" textAnchor="middle" className="lbl">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.link()}>
          {labels.link}
        </button>
      </div>
    </div>
  );
}

/* Backbone pill (N … C) with the side chain sticking up. */
function AminoAcidDrawing({ x, name, length, color }: { x: number; name: string; length: number; color: string }) {
  return (
    <g className="peptide-amino-acid">
      <line x1={x} y1="150" x2={x} y2={150 - 16 - length} stroke={color} strokeWidth="10" strokeLinecap="round" />
      <circle cx={x} cy={150 - 22 - length} r="9" fill={color} />
      <rect x={x - 26} y="138" width="52" height="24" rx="12" fill="var(--co)" />
      <text x={x - 18} y="155" className="lbl keep-size" style={{ fill: '#fff' }}>
        N
      </text>
      <text x={x + 12} y="155" className="lbl keep-size" style={{ fill: '#fff' }}>
        C
      </text>
      <text x={x} y="196" textAnchor="middle" className="lbl2">
        {name}
      </text>
    </g>
  );
}

function WaterDrawing({ x }: { x: number }) {
  return (
    <g className="peptide-water" opacity="0">
      <circle cx={x} cy="150" r="11" fill="#e03131" />
      <circle cx={x - 9} cy="141" r="6" fill="#eef0f4" stroke="#8b93ad" />
      <circle cx={x + 9} cy="141" r="6" fill="#eef0f4" stroke="#8b93ad" />
    </g>
  );
}
