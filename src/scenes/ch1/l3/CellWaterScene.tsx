import { useId, useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { labelSize } from '../../shared/labelSize.ts';

/*
 * Lesson 3, step 1: a cell fills with water up to 70 %, then the families of
 * molecules that make up the remaining 30 % slide in.
 */

export type CellWaterLabels = {
  ariaLabel: string;
  percent: (value: number) => string;
  ofWater: string;
  remainderTitle: string;
  families: [string, string, string, string, string];
  replay: string;
};

/* Share of a cell's mass that is water, in %. */
const WATER_PERCENT = 70;

const FAMILY_COLORS = ['var(--co)', 'var(--G)', 'var(--C)', 'var(--T)', 'var(--mut)'];

interface CellWaterControls {
  play: () => void;
}

export function CellWaterScene({ active, stepKey, labels }: SceneProps<object, CellWaterLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const waveRef = useRef<SVGPathElement>(null);
  const familiesRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<CellWaterControls | null>(null);
  const [percent, setPercent] = useState(0);
  // React ids contain characters that url(#…) does not accept: keep letters and digits only.
  const clipId = `cell-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const wave = waveRef.current!;
    const families = familiesRef.current!;
    const water = { level: 0, phase: 0 };

    /* Redraws the wavy water surface; runs on every frame. */
    function draw(): void {
      if (!reduceMotion) {
        water.phase += 0.06;
      }
      const top = 310 - water.level * 2.8;
      const points = [`M40,${top}`];
      for (let x = 40; x <= 340; x += 10) {
        points.push(`L${x},${(top + 6 * Math.sin(x / 22 + water.phase)).toFixed(1)}`);
      }
      wave.setAttribute('d', `${points.join(' ')} L340,320 L40,320 Z`);
      setPercent(Math.round(water.level));
    }

    function play(): void {
      bag.kill();
      bag.tick(draw);
      water.level = 0;
      bag
        .timeline()
        .to(water, { level: WATER_PERCENT, duration: reduceMotion ? 0 : 2.4, ease: 'power2.out', delay: 0.3 })
        .fromTo(
          families.children,
          { opacity: 0, x: 30 },
          { opacity: 1, x: 0, stagger: 0.15, duration: 0.5, ease: 'back.out(2)' },
        );
    }

    controlsRef.current = { play };
    play();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 340" role="img" aria-label={labels.ariaLabel}>
        <defs>
          <clipPath id={clipId}>
            <circle cx="190" cy="170" r="140" />
          </clipPath>
        </defs>
        <circle cx="190" cy="170" r="140" fill="var(--pan2)" />
        <g clipPath={`url(#${clipId})`}>
          <path ref={waveRef} fill="var(--water)" />
        </g>
        <circle cx="190" cy="170" r="140" fill="none" stroke="#d98aa8" strokeWidth="6" />
        <text x="190" y="186" textAnchor="middle" className="big" style={{ fontSize: labelSize(44) }}>
          {labels.percent(percent)}
        </text>
        <text x="190" y="218" textAnchor="middle" className="lbl2">
          {labels.ofWater}
        </text>

        <g ref={familiesRef} className="only-wide">
          {labels.families.map((name, index) => (
            <g key={index}>
              <circle cx="390" cy={70 + index * 52} r="14" fill={FAMILY_COLORS[index]} />
              <text x="414" y={76 + index * 52} className="lbl2">
                {name}
              </text>
            </g>
          ))}
        </g>
        <text x="390" y="34" className="lbl only-wide">
          {labels.remainderTitle}
        </text>
      </svg>

      {/* Phones: the longest family name would be cut by the right edge, so the list moves below. */}
      <div className="only-phone phone-legend">
        <p>{labels.remainderTitle}</p>
        <p style={{ display: 'flex', flexWrap: 'wrap', gap: '2px 12px' }}>
          {labels.families.map((name, index) => (
            <span key={name} style={{ whiteSpace: 'nowrap' }}>
              <span style={{ color: FAMILY_COLORS[index] }}>●</span> {name}
            </span>
          ))}
        </p>
      </div>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.play()}>
          {labels.replay}
        </button>
      </div>
    </div>
  );
}
