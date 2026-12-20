import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { randomBetween } from '../../shared/random.ts';

/*
 * Lesson 3, step 5: 44 phospholipids (a hydrophilic head and two hydrophobic tails)
 * scatter, line up into a bilayer, or close into a round cell.
 */

export type MembraneLabels = {
  ariaLabel: string;
  scatter: string;
  bilayer: string;
  closeCell: string;
  head: string;
  tails: string;
};

const LIPID_COUNT = 44;
const HALF = LIPID_COUNT / 2;

/* Position of one lipid: its head (local 0,0) is also its rotation centre. r is in degrees. */
interface Pose {
  x: number;
  y: number;
  r: number;
}

interface MembraneControls {
  scatter: () => void;
  bilayer: () => void;
  closeCell: () => void;
}

export function MembraneScene({ active, stepKey, labels }: SceneProps<object, MembraneLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const lipidsRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<MembraneControls | null>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const lipids = Array.from(lipidsRef.current!.children);
    const poses: Pose[] = lipids.map(() => randomPose());

    function apply(index: number): void {
      const pose = poses[index];
      lipids[index].setAttribute(
        'transform',
        `translate(${pose.x.toFixed(1)} ${pose.y.toFixed(1)}) rotate(${pose.r.toFixed(1)})`,
      );
    }

    function moveTo(target: (index: number) => Pose, duration = 1.6): void {
      lipids.forEach((_, index) => {
        bag.to(poses[index], {
          ...target(index),
          duration: reduceMotion ? 0 : duration,
          delay: reduceMotion ? 0 : index * 0.015,
          ease: 'power3.inOut',
          overwrite: true,
          onUpdate: () => apply(index),
        });
      });
    }

    function scatter(): void {
      moveTo(() => randomPose(), 1);
    }

    /* Two rows: the top row's tails point down, the bottom row's tails point up. */
    function bilayer(): void {
      moveTo((index) => {
        const top = index < HALF;
        const column = top ? index : index - HALF;
        return { x: 32 + column * 26.5, y: top ? 128 : 220, r: top ? 0 : 180 };
      });
    }

    /* Two circles: outer heads face out, inner heads face in, tails meet in between. */
    function closeCell(): void {
      moveTo((index) => {
        const outer = index < HALF;
        const position = outer ? index : index - HALF;
        const angle = (position / HALF) * Math.PI * 2;
        const radius = outer ? 150 : 60;
        return {
          x: 320 + radius * Math.cos(angle),
          y: 170 + radius * Math.sin(angle),
          r: (angle * 180) / Math.PI + (outer ? 90 : -90),
        };
      });
    }

    lipids.forEach((_, index) => apply(index));
    controlsRef.current = { scatter, bilayer, closeCell };
    bag.later(bilayer, 700);

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 340" role="img" aria-label={labels.ariaLabel}>
        <rect x="10" y="10" width="620" height="320" rx="18" fill="var(--water)" />
        <g ref={lipidsRef}>
          {Array.from({ length: LIPID_COUNT }, (_, index) => (
            <g key={index}>
              <path
                d="M-4 6 C-6 20 -2 30 -5 42 M4 6 C6 20 2 30 5 42"
                fill="none"
                stroke="var(--T)"
                strokeWidth="4"
                strokeLinecap="round"
              />
              <circle r="9" fill="var(--C)" />
            </g>
          ))}
        </g>
      </svg>

      <div className="ctl">
        <button type="button" className="btn" onClick={() => controlsRef.current?.scatter()}>
          {labels.scatter}
        </button>
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.bilayer()}>
          {labels.bilayer}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.closeCell()}>
          {labels.closeCell}
        </button>
      </div>
      <p className="cap">
        <span style={{ color: 'var(--C)' }}>●</span> {labels.head} · <span style={{ color: 'var(--T)' }}>〰</span>{' '}
        {labels.tails}
      </p>
    </div>
  );
}

function randomPose(): Pose {
  return { x: randomBetween(40, 600), y: randomBetween(40, 300), r: randomBetween(0, 360) };
}
