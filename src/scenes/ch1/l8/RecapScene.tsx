import { useRef, type ReactNode } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { labelSize } from '../../shared/labelSize.ts';
import './RecapScene.css';

/* Lesson 8, step 1: the whole chain in one picture, from atoms to the cell, with a pulse running along it. */

interface StageLabels {
  name: string;
  detail: string;
}

export type RecapLabels = {
  ariaLabel: string;
  stages: [StageLabels, StageLabels, StageLabels, StageLabels, StageLabels, StageLabels];
  replay: string;
};

const PATH_LENGTH = 520;

function stageX(index: number): number {
  return 60 + index * 104;
}

/* Small icons drawn around (0, 0), from the prototype. */
const ICONS: ReactNode[] = [
  <>
    <circle r="9" fill="var(--acc)" />
    <circle r="22" fill="none" stroke="var(--line)" strokeWidth="2" />
    <circle cx="22" r="5" fill="var(--co)" />
  </>,
  <>
    <circle cx="-10" r="11" fill="#e03131" />
    <circle cx="10" cy="-10" r="7" fill="#eef0f4" stroke="#8b93ad" />
    <circle cx="10" cy="10" r="7" fill="#eef0f4" stroke="#8b93ad" />
  </>,
  <>
    <path d="M-14 -24 C14 -12 -14 12 14 24 M14 -24 C-14 -12 14 12 -14 24" fill="none" stroke="var(--ink)" strokeWidth="3" />
    <line x1="-8" y1="-14" x2="8" y2="-14" stroke="var(--A)" strokeWidth="4" />
    <line x1="-8" y1="14" x2="8" y2="14" stroke="var(--G)" strokeWidth="4" />
  </>,
  <path d="M-20 0 Q-10 -14 0 0 T20 0" fill="none" stroke="var(--acc)" strokeWidth="4" />,
  <>
    {[0, 1, 2, 3, 4, 5].map((k) => (
      <circle key={k} cx={14 * Math.cos(k)} cy={14 * Math.sin(k * 1.3)} r="7" fill="var(--co)" />
    ))}
  </>,
  <>
    <circle r="24" fill="var(--cell)" stroke="#d98aa8" strokeWidth="3" />
    <circle r="8" fill="#a04a76" />
  </>,
];

interface RecapControls {
  play: () => void;
}

export function RecapScene({ active, stepKey, labels }: SceneProps<object, RecapLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const nodesRef = useRef<SVGGElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const controlsRef = useRef<RecapControls | null>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    function play(): void {
      bag.kill();
      const timeline = bag.timeline();
      timeline
        .fromTo(
          pathRef.current,
          { attr: { 'stroke-dasharray': `${PATH_LENGTH} ${PATH_LENGTH}` }, strokeDashoffset: PATH_LENGTH },
          { strokeDashoffset: 0, duration: reduceMotion ? 0 : 2.2, ease: 'none' },
        )
        .fromTo(
          nodesRef.current!.children,
          { scale: 0, transformOrigin: '50% 30%' },
          { scale: 1, stagger: 0.37, duration: 0.5, ease: 'back.out(2.5)' },
          0,
        );
      if (!reduceMotion) {
        timeline
          .set(pulseRef.current, { opacity: 1, attr: { cx: 60 } })
          .to(pulseRef.current, { attr: { cx: 580 }, duration: 2, ease: 'power1.inOut', repeat: -1, repeatDelay: 0.6 });
      }
    }

    controlsRef.current = { play };
    play();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <path ref={pathRef} d="M60 120 L580 120" stroke="var(--co)" strokeWidth="4" fill="none" />
        <g ref={nodesRef}>
          {labels.stages.map((stage, index) => (
            <g key={stage.name}>
              <circle cx={stageX(index)} cy="120" r="38" fill="var(--pan2)" stroke="var(--co)" strokeWidth="3" />
              <g transform={`translate(${stageX(index)} 120)`}>{ICONS[index]}</g>
              <text x={stageX(index)} y="186" textAnchor="middle" className="lbl2 recap-name">
                {stage.name}
              </text>
              <text
                x={stageX(index)}
                y={index % 2 === 1 ? 230 : 208}
                textAnchor="middle"
                className="lbl only-wide"
                style={{ fontSize: labelSize(12) }}
              >
                {stage.detail}
              </text>
            </g>
          ))}
        </g>
        <circle ref={pulseRef} cx="60" cy="120" r="8" fill="var(--acc)" opacity="0" />
      </svg>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.play()}>
          {labels.replay}
        </button>
      </div>
    </div>
  );
}
