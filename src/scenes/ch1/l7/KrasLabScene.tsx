import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import {
  AMINO_ACID_ABBREVIATIONS,
  KRAS_CODONS_1_TO_13,
  STOP,
  translateCodon,
  type AminoAcid,
  type CodonMeaning,
  type DnaBase,
} from '../../../genetics/geneticCode.ts';
import { proteinChangeName } from '../../../genetics/mutations.ts';
import './KrasLabScene.css';

/*
 * Lesson 7, step 5: the KRAS codon 12 lab. Codons 10 to 14 are shown; the three
 * letters of codon 12 can be changed. A missense change locks the KRAS switch ON
 * and cells start piling up; a silent change does nothing; a stop codon gives a
 * truncated protein. The codon is kept for the whole lesson, as in the prototype.
 */

export type KrasLabLabels = {
  aminoAcidNames: Record<CodonMeaning, string>;
  caption: string;
  letterLabel: (letterNumber: number, base: string) => string;
  presets: Record<string, string>;
  normal: string;
  silent: (codon: string) => string;
  stop: string;
  observedInCancers: (aminoAcid: string) => string;
  otherSubstitution: (aminoAcid: string) => string;
  switchStuck: string;
  switchNormal: string;
};

const CYCLE: DnaBase[] = ['G', 'A', 'T', 'C'];
const NORMAL_CODON_12 = 'GGT';
const PRESETS = ['GGT', 'GTT', 'GAT', 'TGT', 'GGC'];

/* Neighbouring codons of the human KRAS coding sequence (codon 14, GTA = valine, is not in KRAS_CODONS_1_TO_13). */
const NEIGHBOUR_CODONS: Record<number, string> = {
  10: KRAS_CODONS_1_TO_13[9],
  11: KRAS_CODONS_1_TO_13[10],
  13: KRAS_CODONS_1_TO_13[12],
  14: 'GTA',
};
const EDGE_POSITIONS = [10, 14];

/*
 * Amino acids found at KRAS position 12 in cancers (G12A, G12C, G12D, G12R, G12S, G12V),
 * as in the prototype; sources: Frontiers in Oncology 2019, ClinVar.
 */
const OBSERVED_IN_CANCERS: AminoAcid[] = ['A', 'C', 'D', 'R', 'S', 'V'];

/* Cells drawn in the dish: 6 at first, up to 90 while KRAS is stuck ON. */
const START_CELLS = 6;
const MAX_CELLS = 90;

function nextBase(base: DnaBase): DnaBase {
  return CYCLE[(CYCLE.indexOf(base) + 1) % CYCLE.length];
}

interface LabControls {
  setCodon: (codon: string) => void;
}

export function KrasLabScene({ active, stepKey, labels }: SceneProps<object, KrasLabLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const dishRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<LabControls | null>(null);
  const [codon, setCodon] = useState(NORMAL_CODON_12);
  const [cellCount, setCellCount] = useState(START_CELLS);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    /* Pops the mutation name and, if KRAS is locked ON, lets cells pile up in the dish. */
    function animate(shown: string): void {
      bag.fromTo(nameRef.current, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
      if (!isLocked(shown)) {
        return;
      }
      let count = START_CELLS;
      bag.every(
        () => {
          if (count >= MAX_CELLS) {
            return;
          }
          count++;
          flushSync(() => setCellCount(count));
          const newest = dishRef.current!.lastElementChild;
          bag.fromTo(newest, { scale: 0 }, { scale: 1, duration: 0.3, ease: 'back.out(3)' });
        },
        reduceMotion ? 60 : 220,
      );
    }

    controlsRef.current = {
      // After a click: update the page at once (flushSync), then animate the new state.
      setCodon(next) {
        bag.kill();
        flushSync(() => {
          setCodon(next);
          setCellCount(START_CELLS);
        });
        animate(next);
      },
    };

    // On entering the step: React is still committing, so a plain update (no flushSync).
    setCellCount(START_CELLS);
    animate(codon);

    return () => {
      controlsRef.current = null;
    };
  });

  function changeLetter(letterIndex: number): void {
    const letters = codon.split('') as DnaBase[];
    letters[letterIndex] = nextBase(letters[letterIndex]);
    controlsRef.current?.setCodon(letters.join(''));
  }

  const verdict = describe(codon, labels);

  return (
    <div ref={rootRef}>
      <div className="kras-lab-codons">
        <CodonBox position={10} />
        <CodonBox position={11} />
        <div className="kras-lab-box" style={{ outline: '2px solid var(--acc)' }}>
          <small className="f" style={{ fontSize: 12, color: 'var(--mut)' }}>
            12
          </small>
          <span style={{ display: 'flex', gap: 2 }}>
            {codon.split('').map((base, letterIndex) => (
              <button
                key={letterIndex}
                type="button"
                className={`base b${base}`}
                aria-label={labels.letterLabel(letterIndex + 1, base)}
                onClick={() => changeLetter(letterIndex)}
                style={{ width: 32, border: 0, fontSize: 16 }}
              >
                {base}
              </button>
            ))}
          </span>
          <b className="f" style={{ fontSize: 14 }}>
            {abbreviation(translateCodon(codon))}
          </b>
        </div>
        <CodonBox position={13} />
        <CodonBox position={14} />
      </div>
      <p className="cap">{labels.caption}</p>

      <div className="ctl">
        {PRESETS.map((preset) => (
          <button key={preset} type="button" className="btn" onClick={() => controlsRef.current?.setCodon(preset)}>
            {labels.presets[preset]}
          </button>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'auto minmax(0,1fr)', gap: '4px 16px', alignItems: 'center', marginTop: 12 }}>
        <b ref={nameRef} className="f" style={{ fontSize: 'clamp(30px,4vw,42px)', color: verdict.locked || verdict.stop ? 'var(--acc)' : 'var(--ok)' }}>
          {verdict.name}
        </b>
        <span style={{ fontSize: 16 }} aria-live="polite">
          {verdict.message}
        </span>
      </div>

      <span
        style={{
          display: 'inline-block',
          marginTop: 10,
          padding: '6px 14px',
          borderRadius: 999,
          font: '600 14px Outfit, sans-serif',
          background: verdict.locked ? 'var(--acc)' : 'var(--pan2)',
          color: verdict.locked ? '#fff' : undefined,
        }}
      >
        {verdict.locked ? labels.switchStuck : labels.switchNormal}
      </span>

      <div ref={dishRef} style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 12, minHeight: 60, alignContent: 'flex-start' }}>
        {Array.from({ length: cellCount }, (_, index) => (
          <i
            key={index}
            style={{
              width: 16,
              height: 16,
              borderRadius: '50%',
              background: verdict.locked ? 'var(--acc)' : 'var(--co)',
              display: 'block',
            }}
          />
        ))}
      </div>
    </div>
  );
}

/* A neighbouring codon of KRAS, read-only. Codons 10 and 14 hide on narrow screens. */
function CodonBox({ position }: { position: number }) {
  const codon = NEIGHBOUR_CODONS[position];
  const isEdge = EDGE_POSITIONS.includes(position);
  return (
    <div className={isEdge ? 'kras-lab-box edge' : 'kras-lab-box'}>
      <small className="f" style={{ fontSize: 12, color: 'var(--mut)' }}>
        {position}
      </small>
      <span style={{ display: 'flex', gap: 2 }}>
        {codon.split('').map((base, index) => (
          <span key={index} className={`base b${base}`} style={{ width: 22, fontSize: 12 }}>
            {base}
          </span>
        ))}
      </span>
      <b className="f" style={{ fontSize: 14 }}>
        {abbreviation(translateCodon(codon))}
      </b>
    </div>
  );
}

function abbreviation(meaning: CodonMeaning): string {
  return meaning === STOP ? 'Stop' : AMINO_ACID_ABBREVIATIONS[meaning];
}

/* A missense change at codon 12 (any amino acid but glycine, not a stop) locks KRAS ON. */
function isLocked(codon: string): boolean {
  const meaning = translateCodon(codon);
  return meaning !== 'G' && meaning !== STOP;
}

function describe(codon: string, labels: KrasLabLabels): { name: string; message: string; locked: boolean; stop: boolean } {
  const meaning = translateCodon(codon);
  if (meaning === 'G') {
    const isNormal = codon === NORMAL_CODON_12;
    return {
      name: isNormal ? 'G12' : 'G12G',
      message: isNormal ? labels.normal : labels.silent(codon),
      locked: false,
      stop: false,
    };
  }
  if (meaning === STOP) {
    return { name: proteinChangeName(NORMAL_CODON_12, codon, 12), message: labels.stop, locked: false, stop: true };
  }
  const name = labels.aminoAcidNames[meaning];
  const message = OBSERVED_IN_CANCERS.includes(meaning) ? labels.observedInCancers(name) : labels.otherSubstitution(name);
  return { name: proteinChangeName(NORMAL_CODON_12, codon, 12), message, locked: true, stop: false };
}
