import { useLayoutEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import type { DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';

/* Lesson 1, step 1: zoom from the body down to DNA, in five levels. */

interface LevelLabels {
  name: string;
  scale: string;
}

export type ZoomLabels = {
  ariaLabel: string;
  levels: [LevelLabels, LevelLabels, LevelLabels, LevelLabels, LevelLabels];
  nucleus: string;
  replay: string;
};

/* Point each level zooms into, in SVG coordinates. */
const LEVEL_FOCUS: Array<[number, number]> = [
  [383, 186],
  [320, 180],
  [320, 180],
  [262, 150],
  [320, 180],
];

const LEVEL_COUNT = LEVEL_FOCUS.length;

/* The label pill is at least as wide as in the prototype, wider if its text needs it (bigger labels on phones). */
const PILL_MIN_WIDTH = 190;
const PILL_PADDING = 16;

interface ZoomControls {
  goTo: (level: number) => void;
  replay: () => void;
}

export function ZoomScene({ active, stepKey, labels }: SceneProps<object, ZoomLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<SVGGElement | null>>([]);
  const currentLevelRef = useRef(0);
  const controlsRef = useRef<ZoomControls | null>(null);
  const [shownLevel, setShownLevel] = useState(0);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const panels = panelRefs.current;

    function zoom(to: number, timeline?: gsap.core.Timeline): void {
      const from = currentLevelRef.current;
      if (to === from) {
        return;
      }
      const deeper = to > from;
      const [focusX, focusY] = LEVEL_FOCUS[deeper ? from : to];
      const outgoing = panels[from];
      const incoming = panels[to];
      const duration = reduceMotion ? 0 : 0.9;
      const t = timeline ?? bag.timeline();

      t.to(outgoing, {
        scale: deeper ? 5 : 0.25,
        opacity: 0,
        svgOrigin: `${focusX} ${focusY}`,
        duration,
        ease: 'power2.in',
      })
        .fromTo(
          incoming,
          {
            scale: deeper ? 0.25 : 5,
            opacity: 0,
            svgOrigin: deeper ? '320 180' : `${focusX} ${focusY}`,
          },
          { scale: 1, opacity: 1, duration, ease: 'power2.out' },
          '-=0.35',
        )
        .add(() => setShownLevel(to));

      currentLevelRef.current = to;
    }

    function showOnlyCurrentLevel(): void {
      panels.forEach((panel, index) => {
        gsap.set(panel, { opacity: index === currentLevelRef.current ? 1 : 0, scale: 1 });
      });
    }

    function play(): void {
      currentLevelRef.current = 0;
      showOnlyCurrentLevel();
      setShownLevel(0);

      const timeline = bag.timeline({ delay: 0.6 });
      for (let level = 1; level < LEVEL_COUNT; level++) {
        zoom(level, timeline);
        timeline.to({}, { duration: 1.1 });
      }
    }

    controlsRef.current = {
      goTo(level) {
        bag.kill();
        showOnlyCurrentLevel();
        setShownLevel(currentLevelRef.current);
        zoom(level);
      },
      replay() {
        bag.kill();
        play();
      },
    };

    play();

    return () => {
      controlsRef.current = null;
    };
  });

  const pillRef = useRef<SVGRectElement>(null);
  const pillTextRef = useRef<SVGTextElement>(null);

  // Fit the pill to its text after each change of level.
  useLayoutEffect(() => {
    const pill = pillRef.current;
    const text = pillTextRef.current;
    if (pill === null || text === null) {
      return;
    }
    const width = Math.max(PILL_MIN_WIDTH, text.getBBox().width + 2 * PILL_PADDING);
    pill.setAttribute('width', String(width));
  });

  const shown = labels.levels[shownLevel];
  const drawings = [
    <BodyPanel />,
    <TissuePanel />,
    <CellPanel nucleusLabel={labels.nucleus} />,
    <NucleusPanel />,
    <DnaPanel />,
  ];

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 380" role="img" aria-label={labels.ariaLabel}>
        {drawings.map((drawing, index) => (
          <g
            key={index}
            ref={(element) => {
              panelRefs.current[index] = element;
            }}
            opacity={index === 0 ? 1 : 0}
          >
            {drawing}
          </g>
        ))}
        <g>
          <rect ref={pillRef} x="12" y="340" width={PILL_MIN_WIDTH} height="34" rx="17" fill="var(--pan2)" />
          <text ref={pillTextRef} x="28" y="362" className="lbl2">
            {`${shown.name} · ${shown.scale}`}
          </text>
        </g>
      </svg>

      <div className="ctl">
        {labels.levels.map((level, index) => (
          <button
            key={index}
            type="button"
            className="btn"
            aria-pressed={index === shownLevel}
            onClick={() => controlsRef.current?.goTo(index)}
          >
            {level.name}
          </button>
        ))}
      </div>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.replay()}>
          {labels.replay}
        </button>
      </div>
    </div>
  );
}

/* ---------- drawings, copied from the prototype ---------- */

function BodyPanel() {
  return (
    <>
      <circle cx="320" cy="62" r="30" fill="var(--co)" />
      <path
        d="M282 100 Q320 90 358 100 L392 196 Q396 206 386 206 L366 140 L362 226 L374 340 L346 340 L322 236 L298 340 L270 340 L282 226 L278 140 L258 206 Q248 206 252 196 Z"
        fill="var(--co)"
      />
      <rect x="375" y="178" width="16" height="16" fill="none" stroke="var(--acc)" strokeWidth="3" rx="3" />
    </>
  );
}

function TissuePanel() {
  const cells = [];
  for (let row = 0; row < 6; row++) {
    for (let column = 0; column < 11; column++) {
      const x = 22 + column * 60 + (row % 2) * 30;
      const y = 30 + row * 60;
      const isFocus = row === 2 && column === 5;
      cells.push(
        <g key={`${row}-${column}`}>
          <rect
            x={x - 27}
            y={y - 26}
            width="54"
            height="52"
            rx="18"
            fill="var(--cell)"
            stroke={isFocus ? 'var(--acc)' : '#d98aa8'}
            strokeWidth={isFocus ? 4 : 2}
          />
          <circle cx={x} cy={y} r="9" fill="#a04a76" />
        </g>,
      );
    }
  }
  return <>{cells}</>;
}

const ORGANELLES: Array<[number, number, number]> = [
  [200, 120, 20],
  [430, 250, -30],
  [250, 270, 60],
  [440, 110, 10],
];

function CellPanel({ nucleusLabel }: { nucleusLabel: string }) {
  const granules = [];
  for (let i = 0; i < 40; i++) {
    const spread = (i % 5) / 5 + 0.3;
    const x = 320 + 130 * Math.cos(i * 2.4) * spread;
    const y = 180 + 130 * Math.sin(i * 2.4) * spread;
    granules.push(<circle key={i} cx={x} cy={y} r="2.5" fill="#8d5a7a" />);
  }

  return (
    <>
      <circle cx="320" cy="180" r="160" fill="var(--cell)" stroke="#d98aa8" strokeWidth="5" />
      {ORGANELLES.map(([x, y, angle], index) => (
        <ellipse
          key={index}
          cx={x}
          cy={y}
          rx="30"
          ry="13"
          fill="#f4a261"
          transform={`rotate(${angle} ${x} ${y})`}
        />
      ))}
      {granules}
      <circle cx="320" cy="180" r="62" fill="#c9b8f0" stroke="var(--acc)" strokeWidth="4" />
      <text x="320" y="185" textAnchor="middle" className="lbl2">
        {nucleusLabel}
      </text>
    </>
  );
}

const CHROMOSOME_COLORS = ['var(--A)', 'var(--T)', 'var(--G)', 'var(--C)', 'var(--acc)', 'var(--co)'];

function NucleusPanel() {
  const chromosomes = [];
  for (let i = 0; i < 14; i++) {
    const x = 180 + (i % 5) * 70 + (i % 2) * 10;
    const y = 90 + Math.floor(i / 5) * 90;
    const angle = ((i * 37) % 70) - 35;
    chromosomes.push(
      <g
        key={i}
        transform={`rotate(${angle} ${x} ${y})`}
        stroke={CHROMOSOME_COLORS[i % 6]}
        strokeWidth="12"
        strokeLinecap="round"
      >
        <line x1={x - 16} y1={y - 26} x2={x + 16} y2={y + 26} />
        <line x1={x + 16} y1={y - 26} x2={x - 16} y2={y + 26} />
      </g>,
    );
  }

  return (
    <>
      <circle cx="320" cy="180" r="170" fill="#c9b8f0" />
      {chromosomes}
      <rect x="246" y="134" width="32" height="32" rx="6" fill="none" stroke="var(--acc)" strokeWidth="3" />
    </>
  );
}

const DNA_PANEL_BASES = 'ATGACTGAATATAAACTTGTG';

function helixPath(x0: number, x1: number, yMiddle: number, amplitude: number, phase: number): string {
  const points: string[] = [];
  for (let x = x0; x <= x1; x += 4) {
    const y = yMiddle + amplitude * Math.sin((x - x0) / 26 + phase);
    const command = x === x0 ? 'M' : 'L';
    points.push(`${command}${x},${y.toFixed(1)}`);
  }
  return points.join(' ');
}

function DnaPanel() {
  const rungs = DNA_PANEL_BASES.split('').map((base, i) => {
    const x = 70 + i * 24.5;
    const dy = 70 * Math.sin((x - 60) / 26);
    return (
      <line
        key={i}
        x1={x}
        y1={180 - dy}
        x2={x}
        y2={180 + dy}
        stroke={BASE_COLOR[base as DnaBase]}
        strokeWidth="7"
        strokeLinecap="round"
      />
    );
  });

  return (
    <>
      {rungs}
      <path d={helixPath(60, 580, 180, 70, 0)} fill="none" stroke="var(--ink)" strokeWidth="5" />
      <path d={helixPath(60, 580, 180, -70, 0)} fill="none" stroke="var(--ink)" strokeWidth="5" />
    </>
  );
}
