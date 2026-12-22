import { useRef, useState, type KeyboardEvent } from 'react';
import { flushSync } from 'react-dom';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import {
  AMINO_ACID_ABBREVIATIONS,
  STOP,
  allRnaCodons,
  translateCodon,
  type Base,
  type CodonMeaning,
} from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';
import { getUi } from '../../../i18n/ui.ts';
import { useCourseLocation } from '../../../engine/CourseLocation.tsx';
import { labelSize } from '../../shared/labelSize.ts';
import './CodonWheelScene.css';

/*
 * Lesson 5, step 4: the genetic code as a wheel, read from the centre outwards
 * (1st, 2nd, 3rd letter). Touching a codon of the third ring translates it.
 * Translation comes from src/genetics (tested), not from the drawing.
 */

export type CodonWheelLabels = {
  ariaLabel: string;
  aminoAcidNames: Record<CodonMeaning, string>;
  stopShort: string;
  stopTitle: string;
  stopNote: (codons: string[]) => string;
  codonsNote: (codons: string[], isStart: boolean) => string;
};

const CENTER = 200;
const ORDER: Base[] = ['U', 'C', 'A', 'G'];
const ALL_CODONS = allRnaCodons();
const DEMO_CODONS = ['AUG', 'GGU', 'UAA'];

/* Start angle of slice `index` out of `count`, starting at the top, clockwise. */
function angle(index: number, count: number): number {
  return -Math.PI / 2 + (index / count) * Math.PI * 2;
}

function point(radius: number, theta: number): string {
  return `${(CENTER + radius * Math.cos(theta)).toFixed(2)},${(CENTER + radius * Math.sin(theta)).toFixed(2)}`;
}

/* A ring slice between two radii and two angles. */
function arc(innerRadius: number, outerRadius: number, startAngle: number, endAngle: number): string {
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  return [
    `M${point(innerRadius, startAngle)}`,
    `L${point(outerRadius, startAngle)}`,
    `A${outerRadius},${outerRadius} 0 ${large} 1 ${point(outerRadius, endAngle)}`,
    `L${point(innerRadius, endAngle)}`,
    `A${innerRadius},${innerRadius} 0 ${large} 0 ${point(innerRadius, startAngle)}`,
    'Z',
  ].join(' ');
}

function labelPosition(radius: number, theta: number): { x: string; y: string } {
  return {
    x: (CENTER + radius * Math.cos(theta)).toFixed(1),
    y: (CENTER + radius * Math.sin(theta) + 4).toFixed(1),
  };
}

/* Consecutive codons that code for the same thing, for the outer ring. */
function meaningGroups(): Array<{ start: number; end: number; meaning: CodonMeaning }> {
  const groups: Array<{ start: number; end: number; meaning: CodonMeaning }> = [];
  ALL_CODONS.forEach((codon, index) => {
    const meaning = translateCodon(codon);
    const last = groups[groups.length - 1];
    if (last !== undefined && last.meaning === meaning) {
      last.end = index + 1;
    } else {
      groups.push({ start: index, end: index + 1, meaning });
    }
  });
  return groups;
}

const MEANING_GROUPS = meaningGroups();

interface WheelControls {
  pick: (codon: string) => void;
}

export function CodonWheelScene({ active, stepKey, labels }: SceneProps<object, CodonWheelLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<HTMLDivElement>(null);
  const ringsRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<WheelControls | null>(null);
  const [codon, setCodon] = useState<string | null>(null);
  const sliceRefs = useRef<Array<SVGPathElement | null>>([]);
  // Keyboard: one tab stop on the third ring; the arrows move it around the ring.
  const [focusIndex, setFocusIndex] = useState(0);
  const { locale } = useCourseLocation();

  useSceneBag(rootRef, active, stepKey, (bag) => {
    function pick(next: string): void {
      flushSync(() => setCodon(next));
      bag.fromTo(tilesRef.current!.children, { scale: 0 }, { scale: 1, stagger: 0.08, ease: 'back.out(3)', duration: 0.4 });
    }

    controlsRef.current = {
      pick(next) {
        bag.kill();
        pick(next);
      },
    };

    const slices = Array.from(ringsRef.current!.querySelectorAll<SVGPathElement>('path'));
    bag.fromTo(
      slices,
      { opacity: 0 },
      {
        opacity: (_: number, target: SVGPathElement) => Number(target.dataset.opacity),
        stagger: 0.004,
        duration: 0.3,
        clearProps: 'opacity',
      },
    );

    const timeline = bag.timeline({ delay: 0.8 });
    for (const demo of [...DEMO_CODONS, 'GGU']) {
      timeline.add(() => pick(demo)).to({}, { duration: 2.2 });
    }

    return () => {
      controlsRef.current = null;
    };
  });

  function moveFocus(index: number): void {
    const wrapped = (index + ALL_CODONS.length) % ALL_CODONS.length;
    setFocusIndex(wrapped);
    sliceRefs.current[wrapped]?.focus();
  }

  /* Arrows go round the ring (and do not change step: preventDefault); Enter or Space translates. */
  function handleSliceKey(event: KeyboardEvent<SVGPathElement>, index: number): void {
    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      moveFocus(index + 1);
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      moveFocus(index - 1);
    } else if (event.key === 'Enter' || event.key === ' ') {
      controlsRef.current?.pick(ALL_CODONS[index]);
    } else {
      return;
    }
    event.preventDefault();
  }

  return (
    <div ref={rootRef} className="codon-wheel">
      <svg viewBox="0 0 400 400" role="group" aria-label={`${labels.ariaLabel}. ${getUi(locale).codonWheelHint}`}>
        <g ref={ringsRef}>
          {ORDER.map((first, i) => (
            <Slice key={first} prefix={first} ring={1} index={i} count={4} selected={codon} />
          ))}
          {ORDER.flatMap((first, i) =>
            ORDER.map((second, j) => (
              <Slice key={first + second} prefix={first + second} ring={2} index={i * 4 + j} count={16} selected={codon} />
            )),
          )}
          {ALL_CODONS.map((full, index) => (
            <Slice
              key={full}
              prefix={full}
              ring={3}
              index={index}
              count={64}
              selected={codon}
              focusable={index === focusIndex}
              sliceRef={(element) => {
                sliceRefs.current[index] = element;
              }}
              onPick={() => controlsRef.current?.pick(full)}
              onKeyDown={(event) => handleSliceKey(event, index)}
            />
          ))}
        </g>
        <RingLetters />
        {MEANING_GROUPS.map((group) => (
          <MeaningSlice key={group.start} group={group} stopShort={labels.stopShort} />
        ))}
      </svg>

      <div>
        <div ref={tilesRef} style={{ display: 'flex', gap: 6 }}>
          {codon?.split('').map((base, index) => (
            <span key={`${codon}-${index}`} className={`base b${base}`} style={{ width: 42, fontSize: 23 }}>
              {base}
            </span>
          ))}
        </div>
        {codon !== null && <CodonDetails codon={codon} labels={labels} />}
        <div className="ctl">
          {DEMO_CODONS.map((demo) => (
            <button key={demo} type="button" className="btn" onClick={() => controlsRef.current?.pick(demo)}>
              {demo}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

const RING_RADII: Record<1 | 2 | 3, [number, number]> = { 1: [0.1, 46], 2: [46, 92], 3: [92, 128] };
const RING_OPACITY: Record<1 | 2 | 3, number> = { 1: 1, 2: 0.75, 3: 0.55 };

interface SliceProps {
  prefix: string;
  ring: 1 | 2 | 3;
  index: number;
  count: number;
  selected: string | null;
  /* Third ring only: the slices are buttons, reachable with the keyboard. */
  focusable?: boolean;
  sliceRef?: (element: SVGPathElement | null) => void;
  onPick?: () => void;
  onKeyDown?: (event: KeyboardEvent<SVGPathElement>) => void;
}

/* One coloured slice of the three inner rings; highlighted when it starts the selected codon. */
function Slice({ prefix, ring, index, count, selected, focusable, sliceRef, onPick, onKeyDown }: SliceProps) {
  const [inner, outer] = RING_RADII[ring];
  const base = prefix[prefix.length - 1] as Base;
  const isOn = selected !== null && selected.startsWith(prefix);
  const normalStroke = ring === 3 ? 1.2 : 2;
  return (
    <path
      d={arc(inner, outer, angle(index, count), angle(index + 1, count))}
      fill={BASE_COLOR[base]}
      opacity={RING_OPACITY[ring]}
      data-opacity={RING_OPACITY[ring]}
      stroke={isOn ? 'var(--ink)' : 'var(--pan)'}
      strokeWidth={isOn ? 3 : normalStroke}
      style={{ opacity: isOn ? 1 : undefined, cursor: onPick ? 'pointer' : undefined }}
      onClick={onPick}
      ref={sliceRef}
      className={onPick ? 'codon-slice' : undefined}
      role={onPick ? 'button' : undefined}
      aria-label={onPick ? prefix : undefined}
      aria-pressed={onPick ? selected === prefix : undefined}
      tabIndex={onPick ? (focusable ? 0 : -1) : undefined}
      onKeyDown={onKeyDown}
    />
  );
}

/* The letters printed on the three inner rings. */
function RingLetters() {
  const letters = [];
  for (let i = 0; i < 4; i++) {
    const first = labelPosition(26, angle(i + 0.5, 4));
    letters.push(
      <text key={`1-${i}`} {...first} textAnchor="middle" className="lbl2" style={{ fill: '#fff', fontSize: labelSize(18) }}>
        {ORDER[i]}
      </text>,
    );
    for (let j = 0; j < 4; j++) {
      const k = i * 4 + j;
      const second = labelPosition(69, angle(k + 0.5, 16));
      letters.push(
        <text key={`2-${k}`} {...second} textAnchor="middle" className="lbl2" style={{ fill: '#fff', fontSize: labelSize(14) }}>
          {ORDER[j]}
        </text>,
      );
      for (let m = 0; m < 4; m++) {
        const n = k * 4 + m;
        const third = labelPosition(110, angle(n + 0.5, 64));
        letters.push(
          <text
            key={`3-${n}`}
            {...third}
            textAnchor="middle"
            className="lbl keep-size"
            style={{ fill: '#fff', fontSize: 10, pointerEvents: 'none' }}
          >
            {ORDER[m]}
          </text>,
        );
      }
    }
  }
  return <>{letters}</>;
}

/* Outer ring: what a run of codons codes for (three-letter abbreviation, or stop in magenta). */
function MeaningSlice({ group, stopShort }: { group: (typeof MEANING_GROUPS)[number]; stopShort: string }) {
  const isStop = group.meaning === STOP;
  const position = labelPosition(158, angle((group.start + group.end) / 2, 64));
  const text = isStop ? stopShort : AMINO_ACID_ABBREVIATIONS[group.meaning as Exclude<CodonMeaning, typeof STOP>];
  return (
    <>
      <path
        d={arc(130, 186, angle(group.start, 64), angle(group.end, 64))}
        fill={isStop ? 'var(--acc)' : 'var(--pan2)'}
        stroke="var(--line)"
        strokeWidth="1"
      />
      <text
        {...position}
        textAnchor="middle"
        className="lbl2"
        style={{ fontSize: group.end - group.start > 1 ? 13 : 10, fill: isStop ? '#fff' : undefined }}
      >
        {text}
      </text>
    </>
  );
}

function CodonDetails({ codon, labels }: { codon: string; labels: CodonWheelLabels }) {
  const meaning = translateCodon(codon);
  const synonyms = ALL_CODONS.filter((candidate) => translateCodon(candidate) === meaning);

  let title = labels.stopTitle;
  let note = labels.stopNote(synonyms);
  if (meaning !== STOP) {
    title = `${labels.aminoAcidNames[meaning]} (${AMINO_ACID_ABBREVIATIONS[meaning]})`;
    note = labels.codonsNote(synonyms, codon === 'AUG');
  }

  return (
    <>
      <p className="big f" style={{ fontSize: 24, margin: '12px 0 4px' }}>
        {title}
      </p>
      <p className="cap" style={{ fontSize: 15 }}>
        {note}
      </p>
    </>
  );
}
