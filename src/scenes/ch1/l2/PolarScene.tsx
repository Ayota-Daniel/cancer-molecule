import { useId, useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/* Lesson 2, step 4: the electron cloud of water slides towards the oxygen; δ− and δ+ appear. */

export type PolarLabels = {
  ariaLabel: string;
  electronsMove: string;
  electronsNearOxygen: string;
  replay: string;
};

interface PolarControls {
  play: () => void;
}

export function PolarScene({ active, stepKey, labels }: SceneProps<object, PolarLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cloudRef = useRef<SVGEllipseElement>(null);
  const chargesRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<PolarControls | null>(null);
  const [message, setMessage] = useState('');
  // React ids contain characters that url(#…) does not accept: keep letters and digits only.
  const gradientId = `cloud-${useId().replace(/[^a-zA-Z0-9]/g, '')}`;

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const cloud = cloudRef.current!;
    const charges = chargesRef.current!;

    function play(): void {
      bag.kill();
      bag
        .timeline()
        .set(cloud, { attr: { cx: 320, cy: 210, rx: 160, ry: 100 } })
        .set(charges, { opacity: 0 })
        .add(() => setMessage(labels.electronsMove))
        .to(cloud, {
          attr: { cy: 150, rx: 95, ry: 85 },
          duration: reduceMotion ? 0 : 2,
          ease: 'power2.inOut',
          delay: 0.6,
        })
        .add(() => setMessage(labels.electronsNearOxygen))
        .to(charges, { opacity: 1, duration: 0.6 })
        .fromTo(
          charges.children,
          { scale: 0, transformOrigin: '50% 50%' },
          { scale: 1, stagger: 0.2, ease: 'back.out(3)', duration: 0.5 },
          '<',
        )
        .to(cloud, { attr: { rx: 105, ry: 92 }, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut' });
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
          <radialGradient id={gradientId}>
            <stop offset="0" stopColor="var(--co)" stopOpacity=".55" />
            <stop offset="1" stopColor="var(--co)" stopOpacity="0" />
          </radialGradient>
        </defs>
        <ellipse ref={cloudRef} cx="320" cy="200" rx="150" ry="110" fill={`url(#${gradientId})`} />

        <line x1="320" y1="150" x2="220" y2="230" stroke="var(--line)" strokeWidth="10" />
        <line x1="320" y1="150" x2="420" y2="230" stroke="var(--line)" strokeWidth="10" />
        <circle cx="320" cy="150" r="54" fill="#e03131" />
        <text x="320" y="158" textAnchor="middle" className="big" style={{ fill: '#fff' }}>
          O
        </text>
        <circle cx="220" cy="230" r="32" fill="#eef0f4" stroke="#8b93ad" strokeWidth="2" />
        <text x="220" y="238" textAnchor="middle" className="big" style={{ fill: '#141726' }}>
          H
        </text>
        <circle cx="420" cy="230" r="32" fill="#eef0f4" stroke="#8b93ad" strokeWidth="2" />
        <text x="420" y="238" textAnchor="middle" className="big" style={{ fill: '#141726' }}>
          H
        </text>

        <g ref={chargesRef} opacity="0">
          <text x="320" y="72" textAnchor="middle" className="big" style={{ fill: 'var(--acc)' }}>
            δ−
          </text>
          <text x="180" y="296" textAnchor="middle" className="big" style={{ fill: 'var(--co)' }}>
            δ+
          </text>
          <text x="460" y="296" textAnchor="middle" className="big" style={{ fill: 'var(--co)' }}>
            δ+
          </text>
        </g>

        <text x="320" y="330" textAnchor="middle" className="lbl">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.play()}>
          {labels.replay}
        </button>
      </div>
    </div>
  );
}
