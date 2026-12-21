import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import type { Base } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';

/*
 * Lesson 1, step 4: the chain DNA → RNA → protein → cell → tissue.
 * "Introduce an error" sends a pulse along the chain and turns each link red.
 */

export type ChainLabels = {
  ariaLabel: string;
  stages: [string, string, string, string, string];
  introduceError: string;
  repair: string;
  normalMessage: string;
  errorMessages: {
    dnaLetterChanges: string;
    rnaCopiesError: string;
    proteinMisbuilt: string;
    cellMissesMessage: string;
    tissueInvaded: string;
  };
};

interface ChainControls {
  introduceError: () => void;
  repair: () => void;
}

export function ChainScene({ active, stepKey, labels }: SceneProps<object, ChainLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const dnaErrorRef = useRef<SVGLineElement>(null);
  const rnaErrorRef = useRef<SVGLineElement>(null);
  const proteinRef = useRef<SVGGElement>(null);
  const cellRef = useRef<SVGGElement>(null);
  const tissueRef = useRef<SVGGElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const controlsRef = useRef<ChainControls | null>(null);
  const [broken, setBroken] = useState(false);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const dnaError = dnaErrorRef.current!;
    const rnaError = rnaErrorRef.current!;
    const protein = proteinRef.current!;
    const cell = cellRef.current!;
    const tissue = tissueRef.current!;
    const pulse = pulseRef.current!;
    const healthyTissueCells = tissue.querySelectorAll('.ok');
    const invadingCells = tissue.querySelectorAll('.ko');
    const proteinBeads = protein.querySelectorAll('.protein-bead');

    function showNormal(): void {
      setBroken(false);
      gsap.set(invadingCells, { opacity: 0, scale: 0 });
      gsap.set(healthyTissueCells, { opacity: 1 });
      dnaError.setAttribute('stroke', BASE_COLOR.A);
      rnaError.setAttribute('stroke', BASE_COLOR.C);
      proteinBeads.forEach((bead) => bead.setAttribute('fill', 'var(--co)'));
      cell.style.color = 'var(--co)';
      tissue.style.color = 'var(--co)';
      setMessage(labels.normalMessage);
    }

    function propagateError(): void {
      setBroken(true);
      const steps = labels.errorMessages;
      const say = (text: string) => () => setMessage(text);
      const t = bag.timeline();

      t.add(say(steps.dnaLetterChanges))
        .add(() => dnaError.setAttribute('stroke', 'var(--acc)'))
        .fromTo(
          dnaError,
          { scale: 2, transformOrigin: '50% 50%' },
          { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' },
        )
        .set(pulse, { attr: { cx: 66, cy: 140 }, opacity: 1 })
        .to(pulse, { attr: { cx: 200 }, duration: 0.7, ease: 'power1.inOut' })
        .add(say(steps.rnaCopiesError))
        .add(() => rnaError.setAttribute('stroke', 'var(--acc)'))
        .to(pulse, { attr: { cx: 318 }, duration: 0.7, ease: 'power1.inOut' })
        .add(say(steps.proteinMisbuilt))
        .add(() => proteinBeads.forEach((bead) => bead.setAttribute('fill', 'var(--acc)')))
        .to(protein, { rotation: 25, svgOrigin: '318 140', duration: 0.12, yoyo: true, repeat: 5 })
        .to(pulse, { attr: { cx: 452 }, duration: 0.7, ease: 'power1.inOut' })
        .add(say(steps.cellMissesMessage))
        .add(() => {
          cell.style.color = 'var(--acc)';
        })
        .to(cell, { scale: 1.15, svgOrigin: '452 140', duration: 0.25, yoyo: true, repeat: 3 })
        .to(pulse, { attr: { cx: 578 }, duration: 0.7, ease: 'power1.inOut' })
        .to(pulse, { opacity: 0, duration: 0.2 })
        .add(() => {
          tissue.style.color = 'var(--acc)';
        })
        .to(healthyTissueCells, { opacity: 0, duration: 0.3 })
        .to(invadingCells, {
          opacity: 1,
          scale: 1,
          transformOrigin: '50% 50%',
          stagger: 0.08,
          duration: 0.4,
          ease: 'back.out(3)',
        })
        .add(say(steps.tissueInvaded));

      if (reduceMotion) {
        t.progress(1);
      }
    }

    controlsRef.current = {
      introduceError() {
        bag.kill();
        propagateError();
      },
      repair() {
        bag.kill();
        showNormal();
      },
    };

    showNormal();

    return () => {
      controlsRef.current = null;
    };
  });

  function handleButton(): void {
    if (broken) {
      controlsRef.current?.repair();
    } else {
      controlsRef.current?.introduceError();
    }
  }

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 290" role="img" aria-label={labels.ariaLabel}>
        <polyline points={DNA_STRAND_1} fill="none" stroke="var(--ink)" strokeWidth="3" />
        <polyline points={DNA_STRAND_2} fill="none" stroke="var(--ink)" strokeWidth="3" />
        {DNA_RUNGS.map((rung) => (
          <line
            key={rung.index}
            ref={rung.index === DNA_ERROR_RUNG ? dnaErrorRef : undefined}
            x1={rung.x1}
            y1={rung.y}
            x2={rung.x2}
            y2={rung.y}
            stroke={BASE_COLOR[rung.base]}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}

        <Arrow x={112} />
        <polyline points={RNA_POINTS} fill="none" stroke="var(--ink)" strokeWidth="3" />
        {RNA_TICKS.map((tick) => (
          <line
            key={tick.index}
            ref={tick.index === RNA_ERROR_TICK ? rnaErrorRef : undefined}
            x1={tick.x}
            y1={tick.y}
            x2={tick.x + 18}
            y2={tick.y}
            stroke={BASE_COLOR[tick.base]}
            strokeWidth="5"
            strokeLinecap="round"
          />
        ))}

        <Arrow x={240} />
        <g ref={proteinRef}>
          <polyline points={PROTEIN_POINTS} fill="none" stroke="var(--mut)" strokeWidth="3" />
          {PROTEIN_BEADS.map(([x, y], index) => (
            <circle key={index} className="protein-bead" cx={x} cy={y} r="8" fill="var(--co)" />
          ))}
        </g>

        <Arrow x={370} />
        <g ref={cellRef} style={{ color: 'var(--co)' }}>
          <CellDrawing x={452} y={140} radius={46} />
        </g>

        <Arrow x={504} />
        <g ref={tissueRef} style={{ color: 'var(--co)' }}>
          {HEALTHY_TISSUE_CELLS.map(([x, y], index) => (
            <CellDrawing key={`ok-${index}`} className="ok" x={x} y={y} radius={20} />
          ))}
          {INVADING_CELLS.map(([x, y], index) => (
            <CellDrawing key={`ko-${index}`} className="ko" x={x} y={y} radius={16} />
          ))}
        </g>

        <circle ref={pulseRef} r="9" fill="var(--acc)" opacity="0" />

        {STAGE_LABEL_X.map((x, index) => (
          <text key={index} className="lbl2" x={x} y="278" textAnchor="middle">
            {labels.stages[index]}
          </text>
        ))}
      </svg>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={handleButton}>
          {broken ? labels.repair : labels.introduceError}
        </button>
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}

/* ---------- drawings and geometry, copied from the prototype ---------- */

function Arrow({ x }: { x: number }) {
  return (
    <path
      d={`M${x} 140 h28 m-8 -7 l8 7 l-8 7`}
      fill="none"
      stroke="var(--mut)"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  );
}

interface CellDrawingProps {
  x: number;
  y: number;
  radius: number;
  className?: string;
}

function CellDrawing({ x, y, radius, className }: CellDrawingProps) {
  return (
    <g className={className}>
      <circle cx={x} cy={y} r={radius} fill="var(--pan2)" stroke="currentColor" strokeWidth="3" />
      <circle cx={x} cy={y} r={radius * 0.3} fill="currentColor" />
    </g>
  );
}

/* DNA: two wavy strands with 12 coloured rungs. Rung 6 is the one that mutates. */
const DNA_BASES: Base[] = ['A', 'T', 'G', 'C', 'G', 'A', 'T', 'C', 'G', 'G', 'A', 'T'];
const DNA_ERROR_RUNG = 6;

function dnaStrandPoints(side: 1 | -1): string {
  const points: string[] = [];
  for (let y = 30; y <= 238; y += 4) {
    const dx = 24 * Math.sin(y / 22);
    points.push(`${(66 + side * dx).toFixed(1)},${y}`);
  }
  return points.join(' ');
}

const DNA_STRAND_1 = dnaStrandPoints(1);
const DNA_STRAND_2 = dnaStrandPoints(-1);

const DNA_RUNGS = DNA_BASES.map((base, index) => {
  const y = 40 + index * 17;
  const dx = 24 * Math.sin(y / 22);
  return { index, base, y, x1: (66 - dx).toFixed(1), x2: (66 + dx).toFixed(1) };
});

/* RNA: one strand with 9 ticks. Tick 4 is the copied error. */
const RNA_BASES: Base[] = ['A', 'U', 'G', 'C', 'A', 'G', 'C', 'U', 'A'];
const RNA_ERROR_TICK = 4;

const RNA_TICKS = RNA_BASES.map((base, index) => {
  const y = 50 + index * 22;
  const x = 190 + 10 * Math.sin(index);
  return { index, base, x, y };
});

const RNA_POINTS = RNA_TICKS.map((tick) => `${tick.x},${tick.y}`).join(' ');

/* Protein: 13 beads on a spiral. */
const PROTEIN_BEADS: Array<[string, string]> = [];
for (let k = 0; k < 13; k++) {
  const angle = k * 0.95;
  const radius = 10 + k * 3.6;
  const x = 318 + radius * Math.cos(angle);
  const y = 140 + radius * Math.sin(angle);
  PROTEIN_BEADS.push([x.toFixed(1), y.toFixed(1)]);
}

const PROTEIN_POINTS = PROTEIN_BEADS.map(([x, y]) => `${x},${y}`).join(' ');

const HEALTHY_TISSUE_CELLS: Array<[number, number]> = [
  [548, 118],
  [598, 118],
  [573, 160],
];

const INVADING_CELLS: Array<[number, number]> = [
  [545, 80],
  [580, 92],
  [612, 78],
  [530, 118],
  [566, 126],
  [604, 120],
  [548, 160],
  [586, 162],
  [620, 154],
  [566, 196],
  [604, 198],
  [534, 196],
];

const STAGE_LABEL_X = [66, 200, 318, 452, 578];
