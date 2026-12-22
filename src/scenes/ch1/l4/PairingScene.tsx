import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, type DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';

/*
 * Lesson 4, step 3: a puzzle. The top strand is the start of KRAS; the learner
 * builds the bottom strand one base at a time. Purines are long pieces,
 * pyrimidines short ones, so only a purine facing a pyrimidine fits.
 * The answer is kept for the whole lesson, as in the prototype.
 */

export type PairingLabels = {
  ariaLabel: string;
  undo: string;
  solution: string;
  intro: string;
  correct: (top: DnaBase, bottom: DnaBase, bonds: number) => string;
  complete: string;
  twoPurines: (tried: DnaBase, top: DnaBase) => string;
  twoPyrimidines: (tried: DnaBase, top: DnaBase) => string;
  misaligned: (tried: DnaBase, top: DnaBase) => string;
  wrong: (why: string, top: DnaBase, wanted: DnaBase) => string;
  solutionShown: string;
};

const TOP_STRAND: DnaBase[] = ['A', 'T', 'G', 'A', 'C', 'T', 'G', 'A'];
const CHOICES: DnaBase[] = ['A', 'T', 'G', 'C'];

const FIRST_X = 60;
const SPACING = 74;
const PURINE_LENGTH = 98;
const PYRIMIDINE_LENGTH = 62;
const TOP_STRAND_START = 66;
const BOTTOM_STRAND_START = 244;

function isPurine(base: DnaBase): boolean {
  return base === 'A' || base === 'G';
}

function pieceLength(base: DnaBase): number {
  return isPurine(base) ? PURINE_LENGTH : PYRIMIDINE_LENGTH;
}

function hydrogenBondCount(base: DnaBase): number {
  return base === 'G' || base === 'C' ? 3 : 2;
}

function pieceX(index: number): number {
  return FIRST_X + index * SPACING;
}

/* A wrong piece shown briefly. id lets a quick second mistake replace the first cleanly. */
interface Ghost {
  id: number;
  base: DnaBase;
  index: number;
}

interface PairingControls {
  add: (base: DnaBase) => void;
  undo: () => void;
  showSolution: () => void;
}

export function PairingScene({ active, stepKey, labels }: SceneProps<object, PairingLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const topStrandRef = useRef<SVGGElement>(null);
  const bottomStrandRef = useRef<SVGGElement>(null);
  const bondsRef = useRef<SVGGElement>(null);
  const ghostRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<PairingControls | null>(null);
  const filledRef = useRef<DnaBase[]>([]);
  const [filled, setFilled] = useState<DnaBase[]>([]);
  const [ghost, setGhost] = useState<Ghost | null>(null);
  const ghostCountRef = useRef(0);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    /* Updates the answer and the DOM at once, so the new piece can be animated right after. */
    function updateFilled(next: DnaBase[]): void {
      filledRef.current = next;
      flushSync(() => setFilled(next));
    }

    function explainMistake(tried: DnaBase, top: DnaBase): string {
      if (isPurine(tried) !== isPurine(top)) {
        return labels.misaligned(tried, top);
      }
      if (isPurine(tried)) {
        return labels.twoPurines(tried, top);
      }
      return labels.twoPyrimidines(tried, top);
    }

    function acceptPiece(index: number, base: DnaBase): void {
      updateFilled([...filledRef.current, base]);
      const newPiece = bottomStrandRef.current!.children[index];
      bag.fromTo(newPiece, { y: 90, opacity: 0 }, { y: 0, opacity: 1, duration: reduceMotion ? 0 : 0.5, ease: 'back.out(2)' });
      const lines = Array.from(bondsRef.current!.querySelectorAll('line'));
      bag.fromTo(lines.slice(-hydrogenBondCount(base)), { opacity: 0 }, { opacity: 1, delay: 0.4, stagger: 0.1 });

      if (index + 1 === TOP_STRAND.length) {
        setMessage(labels.complete);
      } else {
        setMessage(labels.correct(TOP_STRAND[index], base, hydrogenBondCount(base)));
      }
    }

    function rejectPiece(index: number, base: DnaBase, wanted: DnaBase): void {
      const top = TOP_STRAND[index];
      setMessage(labels.wrong(explainMistake(base, top), top, wanted));
      ghostCountRef.current += 1;
      const id = ghostCountRef.current;
      flushSync(() => setGhost({ id, base, index }));

      const removeThisGhost = () => setGhost((current) => (current?.id === id ? null : current));
      bag
        .timeline({ onComplete: removeThisGhost })
        .fromTo(ghostRef.current, { y: 90, opacity: 0 }, { y: 0, opacity: 0.9, duration: 0.35 })
        .to(ghostRef.current, { x: 6, duration: 0.05, yoyo: true, repeat: 5 })
        .to(ghostRef.current, { y: 90, opacity: 0, duration: 0.35 });
    }

    function add(base: DnaBase): void {
      const index = filledRef.current.length;
      if (index >= TOP_STRAND.length) {
        return;
      }
      const wanted = DNA_COMPLEMENT[TOP_STRAND[index]];
      if (base === wanted) {
        acceptPiece(index, base);
      } else {
        rejectPiece(index, base, wanted);
      }
    }

    function undo(): void {
      updateFilled(filledRef.current.slice(0, -1));
      setMessage('');
    }

    function showSolution(): void {
      updateFilled(TOP_STRAND.map((base) => DNA_COMPLEMENT[base]));
      setMessage(labels.solutionShown);
    }

    controlsRef.current = { add, undo, showSolution };
    bag.fromTo(
      topStrandRef.current!.children,
      { y: -40, opacity: 0 },
      { y: 0, opacity: 1, stagger: 0.06, duration: 0.5, ease: 'back.out(2)' },
    );
    setMessage(labels.intro);

    return () => {
      controlsRef.current = null;
      setGhost(null);
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <line x1="30" y1="40" x2="610" y2="40" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
        <line x1="30" y1="250" x2="610" y2="250" stroke="var(--ink)" strokeWidth="6" strokeLinecap="round" />
        <text x="14" y="45" className="lbl">
          5′
        </text>
        <text x="616" y="45" className="lbl">
          3′
        </text>
        <text x="14" y="255" className="lbl">
          3′
        </text>
        <text x="616" y="255" className="lbl">
          5′
        </text>

        <g ref={topStrandRef}>
          {TOP_STRAND.map((base, index) => (
            <BasePiece key={index} base={base} x={pieceX(index)} start={TOP_STRAND_START} pointsDown />
          ))}
        </g>

        <g ref={bondsRef}>
          {filled.map((base, index) => (
            <HydrogenBonds key={index} top={TOP_STRAND[index]} bottom={base} x={pieceX(index)} />
          ))}
        </g>

        <g ref={bottomStrandRef}>
          {filled.map((base, index) => (
            <BasePiece key={index} base={base} x={pieceX(index)} start={BOTTOM_STRAND_START} pointsDown={false} />
          ))}
        </g>

        {TOP_STRAND.map((_, index) => (
          <rect
            key={index}
            x={pieceX(index) - 22}
            y="160"
            width="44"
            height="66"
            rx="9"
            fill="none"
            stroke={index === filled.length ? 'var(--co)' : 'var(--line)'}
            strokeWidth="2"
            strokeDasharray="5 5"
            style={{ display: index < filled.length ? 'none' : undefined }}
          />
        ))}

        {ghost !== null && (
          <g key={ghost.id} ref={ghostRef}>
            <BasePiece base={ghost.base} x={pieceX(ghost.index)} start={BOTTOM_STRAND_START} pointsDown={false} />
          </g>
        )}
      </svg>

      <div className="ctl">
        {CHOICES.map((base) => (
          <button
            key={base}
            type="button"
            className="btn"
            onClick={() => controlsRef.current?.add(base)}
            style={{ background: BASE_COLOR[base], color: '#fff', border: 0, width: 56, fontSize: 20 }}
          >
            {base}
          </button>
        ))}
        <button type="button" className="btn" onClick={() => controlsRef.current?.undo()}>
          {labels.undo}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.showSolution()}>
          {labels.solution}
        </button>
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}

interface BasePieceProps {
  base: DnaBase;
  x: number;
  /* y where the piece is attached to its strand. */
  start: number;
  pointsDown: boolean;
}

/* One base as a coloured bar: long with two rings (purine) or short with one ring (pyrimidine). */
function BasePiece({ base, x, start, pointsDown }: BasePieceProps) {
  const length = pieceLength(base);
  const top = pointsDown ? start : start - length;
  const freeEndY = pointsDown ? top + length : top;
  const middle = top + length / 2;
  const bondCount = hydrogenBondCount(base);

  const bondDots = [];
  for (let k = 0; k < bondCount; k++) {
    const dotX = x - 12 + (k * 24) / (bondCount - 1);
    bondDots.push(<circle key={k} cx={dotX} cy={freeEndY} r="4.5" fill="var(--pan2)" />);
  }

  const labelY = pointsDown ? top - 6 : top + length + 18;

  return (
    <g>
      <rect x={x - 22} y={top} width="44" height={length} rx="9" fill={BASE_COLOR[base]} />
      {isPurine(base) ? (
        <>
          <Ring centerX={x} centerY={middle - 10} />
          <Ring centerX={x} centerY={middle + 8} />
        </>
      ) : (
        <Ring centerX={x} centerY={middle} />
      )}
      {bondDots}
      <text x={x} y={labelY} textAnchor="middle" className="lbl2">
        {base}
      </text>
    </g>
  );
}

function Ring({ centerX, centerY }: { centerX: number; centerY: number }) {
  const corners = [];
  for (let k = 0; k < 6; k++) {
    const angle = (k * Math.PI) / 3 + Math.PI / 6;
    corners.push(`${(centerX + 9 * Math.cos(angle)).toFixed(1)},${(centerY + 9 * Math.sin(angle)).toFixed(1)}`);
  }
  return <polygon points={corners.join(' ')} fill="none" stroke="rgba(255,255,255,.75)" strokeWidth="2" />;
}

/* The dashed hydrogen bonds between a top base and the bottom base facing it. */
function HydrogenBonds({ top, bottom, x }: { top: DnaBase; bottom: DnaBase; x: number }) {
  const count = hydrogenBondCount(top);
  const topEnd = TOP_STRAND_START + pieceLength(top);
  const bottomEnd = BOTTOM_STRAND_START - pieceLength(bottom);

  const lines = [];
  for (let k = 0; k < count; k++) {
    const lineX = x - 12 + (k * 24) / (count - 1);
    lines.push(
      <line
        key={k}
        x1={lineX}
        y1={topEnd}
        x2={lineX}
        y2={bottomEnd}
        stroke="var(--ink)"
        strokeWidth="2.5"
        strokeDasharray="3 3"
      />,
    );
  }
  return <>{lines}</>;
}
