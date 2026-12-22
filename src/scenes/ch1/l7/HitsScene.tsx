import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 7, step 7: a timeline from birth to "years later". Each driver mutation
 * (magenta dot) gives the cell lineage a step further, up to a tumour. With an
 * inherited mutation, the lineage starts one step ahead and reaches the tumour
 * earlier on the timeline. A schematic, not a time scale.
 */

export type HitsLabels = {
  ariaLabel: string;
  birth: string;
  yearsLater: string;
  play: string;
  withInherited: string;
  stages: [string, string, string, string, string];
  inheritedStart: string;
  inheritedEnd: string;
};

/* x positions of the stages on the timeline, without and with an inherited mutation. */
const X_NORMAL = [70, 200, 320, 440, 560];
const X_INHERITED = [70, 175, 280, 385];

interface HitsControls {
  play: () => void;
  toggleInherited: () => void;
}

export function HitsScene({ active, stepKey, labels }: SceneProps<object, HitsLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const markerRef = useRef<SVGCircleElement>(null);
  const stagesRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<HitsControls | null>(null);
  const inheritedRef = useRef(false);
  const [inherited, setInherited] = useState(false);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const marker = markerRef.current!;
    const stagesLayer = stagesRef.current!;

    function play(): void {
      bag.kill();
      const withInherited = inheritedRef.current;
      const stageIndices = withInherited ? [1, 2, 3, 4] : [0, 1, 2, 3, 4];
      const xs = withInherited ? X_INHERITED : X_NORMAL;
      const groups = Array.from(stagesLayer.children);
      gsap.set(groups, { opacity: 0 });

      const timeline = bag.timeline();
      timeline.set(marker, { attr: { cx: 30 } });
      stageIndices.forEach((stage, i) => {
        let text = labels.stages[stage];
        if (i === 0 && withInherited) {
          text = labels.inheritedStart;
        }
        let duration = i === 0 ? 0.3 : 1;
        if (reduceMotion) {
          duration = 0;
        }
        timeline
          .to(marker, { attr: { cx: xs[i] }, duration, ease: 'power1.inOut' })
          .to(groups[i], { opacity: 1, duration: 0.2 })
          .fromTo(groups[i], { scale: 0.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(2)' }, '<')
          .add(() => setMessage(text))
          .to({}, { duration: 1.1 });
      });
      if (withInherited) {
        timeline.add(() => setMessage(labels.inheritedEnd));
      }
    }

    controlsRef.current = {
      play,
      toggleInherited() {
        inheritedRef.current = !inheritedRef.current;
        flushSync(() => setInherited(inheritedRef.current));
        play();
      },
    };
    play();

    return () => {
      controlsRef.current = null;
    };
  });

  const stageIndices = inherited ? [1, 2, 3, 4] : [0, 1, 2, 3, 4];
  const xs = inherited ? X_INHERITED : X_NORMAL;

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <line x1="30" y1="262" x2="610" y2="262" stroke="var(--line)" strokeWidth="4" />
        <path d="M600 254 l12 8 l-12 8" fill="none" stroke="var(--line)" strokeWidth="4" />
        <text x="30" y="290" className="lbl">
          {labels.birth}
        </text>
        <text x="610" y="290" textAnchor="end" className="lbl">
          {labels.yearsLater}
        </text>
        <circle ref={markerRef} cx="30" cy="262" r="9" fill="var(--co)" />
        <g ref={stagesRef} key={inherited ? 'inherited' : 'normal'}>
          {stageIndices.map((stage, i) => (
            <g key={stage} opacity="0">
              <StageDrawing stage={stage} x={xs[i]} />
            </g>
          ))}
        </g>
      </svg>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.play()}>
          {labels.play}
        </button>
        <button type="button" className="btn" aria-pressed={inherited} onClick={() => controlsRef.current?.toggleInherited()}>
          {labels.withInherited}
        </button>
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}

/* Stage 0: a normal cell … stage 4: a tumour. hits = number of driver mutations shown. */
function StageDrawing({ stage, x }: { stage: number; x: number }) {
  if (stage <= 1) {
    return <Cell x={x} y={180} radius={26} hits={stage} />;
  }
  if (stage === 2) {
    const offsets: Array<[number, number]> = [
      [-16, 0],
      [16, 0],
      [0, -26],
    ];
    return (
      <>
        {offsets.map(([dx, dy], k) => (
          <Cell key={k} x={x + dx} y={180 + dy} radius={17} hits={2} />
        ))}
      </>
    );
  }
  if (stage === 3) {
    return (
      <>
        {Array.from({ length: 7 }, (_, k) => (
          <Cell key={k} x={x + 24 * Math.cos(k)} y={175 + 24 * Math.sin(k) * 0.9} radius={14} hits={3} />
        ))}
      </>
    );
  }
  return (
    <>
      {Array.from({ length: 16 }, (_, k) => (
        <Cell key={k} x={x + (k % 4) * 20 - 30} y={130 + Math.floor(k / 4) * 22 + (k % 2) * 6} radius={12} hits={3} />
      ))}
    </>
  );
}

function Cell({ x, y, radius, hits }: { x: number; y: number; radius: number; hits: number }) {
  return (
    <>
      <circle
        cx={x}
        cy={y}
        r={radius}
        fill={hits >= 3 ? 'var(--bad)' : 'var(--cell)'}
        stroke={hits >= 2 ? 'var(--acc)' : '#d98aa8'}
        strokeWidth="2.5"
      />
      {Array.from({ length: hits }, (_, k) => (
        <circle
          key={k}
          cx={x - radius * 0.35 + k * radius * 0.35}
          cy={y - radius * 0.25}
          r={Math.max(3, radius * 0.16)}
          fill="var(--acc)"
        />
      ))}
    </>
  );
}
