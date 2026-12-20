import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { Figures, type Figure } from '../../shared/Figures.tsx';

/*
 * Lesson 4, step 5: four levels of DNA packing (naked DNA, nucleosomes, fibre,
 * chromosome), played one after the other; buttons jump to a level.
 * The pressed button follows the animation (in the prototype it jumped to the last
 * level as soon as the sequence started).
 */

export type PackingLabels = {
  ariaLabel: string;
  levels: [string, string, string, string];
  nakedThickness: string;
  beads: string;
  fibre: string;
  twoCopies: string;
  chromatids: string;
  centromere: string;
  figures: [Figure, Figure, Figure];
};

const LEVEL_COUNT = 4;
const ORIGIN = '320 170';

interface PackingControls {
  goTo: (level: number) => void;
}

export function PackingScene({ active, stepKey, labels }: SceneProps<object, PackingLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const panelRefs = useRef<Array<SVGGElement | null>>([]);
  const currentLevelRef = useRef(0);
  const controlsRef = useRef<PackingControls | null>(null);
  const [shownLevel, setShownLevel] = useState(0);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const panels = panelRefs.current;

    function showLevel(to: number, timeline = bag.timeline()): void {
      const from = currentLevelRef.current;
      timeline
        .add(() => setShownLevel(to))
        .to(panels[from], { opacity: 0, scale: 0.85, svgOrigin: ORIGIN, duration: reduceMotion ? 0 : 0.5 })
        .fromTo(
          panels[to],
          { opacity: 0, scale: 1.25, svgOrigin: ORIGIN },
          { opacity: 1, scale: 1, duration: reduceMotion ? 0 : 0.6, ease: 'power2.out' },
        )
        .fromTo(panels[to]!.children, { opacity: 0 }, { opacity: 1, stagger: 0.03, duration: 0.3 }, '<');
      currentLevelRef.current = to;
    }

    function showOnlyCurrentLevel(): void {
      panels.forEach((panel, index) => {
        gsap.set(panel, { opacity: index === currentLevelRef.current ? 1 : 0, scale: 1 });
      });
    }

    controlsRef.current = {
      goTo(level) {
        bag.kill();
        showOnlyCurrentLevel();
        showLevel(level);
      },
    };

    currentLevelRef.current = 0;
    showOnlyCurrentLevel();
    setShownLevel(0);
    const timeline = bag.timeline({ delay: 0.8 });
    for (let level = 1; level < LEVEL_COUNT; level++) {
      showLevel(level, timeline);
      timeline.to({}, { duration: 1.4 });
    }

    return () => {
      controlsRef.current = null;
    };
  });

  const drawings = [
    <NakedDna caption={labels.nakedThickness} />,
    <Nucleosomes caption={labels.beads} />,
    <Fibre caption={labels.fibre} />,
    <Chromosome labels={labels} />,
  ];

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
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
      </svg>

      <div className="ctl">
        {labels.levels.map((name, index) => (
          <button
            key={index}
            type="button"
            className="btn"
            aria-pressed={index === shownLevel}
            onClick={() => controlsRef.current?.goTo(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <Figures figures={labels.figures} />
    </div>
  );
}

/* ---------- drawings, copied from the prototype ---------- */

function Caption({ text }: { text: string }) {
  return (
    <text x="320" y="250" textAnchor="middle" className="lbl2">
      {text}
    </text>
  );
}

function NakedDna({ caption }: { caption: string }) {
  const points = ['M20,170'];
  for (let x = 20; x <= 620; x += 10) {
    points.push(`L${x},${(170 + 18 * Math.sin(x / 14)).toFixed(1)}`);
  }
  return (
    <>
      <path d={points.join(' ')} fill="none" stroke="var(--ink)" strokeWidth="4" />
      <Caption text={caption} />
    </>
  );
}

function Nucleosomes({ caption }: { caption: string }) {
  const beads = [];
  const linker = ['M10,170'];
  for (let i = 0; i < 6; i++) {
    const x = 70 + i * 100;
    beads.push(
      <g key={i}>
        <circle cx={x} cy="170" r="28" fill="#f4a261" />
        <ellipse cx={x} cy="170" rx="31" ry="31" fill="none" stroke="var(--ink)" strokeWidth="4" strokeDasharray="150 45" />
      </g>,
    );
    linker.push(`L${x - 30},${170 + (i % 2 === 1 ? 20 : -20)} M${x + 30},170`);
  }
  return (
    <>
      <path d={`${linker.join(' ')} L630,170`} fill="none" stroke="var(--ink)" strokeWidth="4" />
      {beads}
      <Caption text={caption} />
    </>
  );
}

function Fibre({ caption }: { caption: string }) {
  const beads = [];
  for (let i = 0; i < 26; i++) {
    const x = 50 + i * 21.5;
    const y = 170 + (i % 2 === 1 ? 22 : -22) + 6 * Math.sin(i);
    beads.push(<circle key={i} cx={x} cy={y} r="20" fill="#f4a261" stroke="var(--ink)" strokeWidth="3" />);
  }
  return (
    <>
      {beads}
      <Caption text={caption} />
    </>
  );
}

function Chromosome({ labels }: { labels: PackingLabels }) {
  return (
    <>
      <g stroke="var(--G)" strokeWidth="46" strokeLinecap="round">
        <line x1="270" y1="60" x2="370" y2="280" />
        <line x1="370" y1="60" x2="270" y2="280" />
      </g>
      <circle cx="320" cy="170" r="16" fill="var(--acc)" />
      <text x="460" y="120" className="lbl2">
        {labels.twoCopies}
      </text>
      <text x="460" y="142" className="lbl">
        {labels.chromatids}
      </text>
      <text x="460" y="200" className="lbl2" style={{ fill: 'var(--acc)' }}>
        {labels.centromere}
      </text>
    </>
  );
}
