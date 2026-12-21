import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import {
  AMINO_ACID_ABBREVIATIONS,
  KRAS_CODONS_1_TO_13,
  STOP,
  translateCodon,
  type CodonMeaning,
  type DnaBase,
} from '../../../genetics/geneticCode.ts';
import { classifySubstitution, proteinChangeName, type SubstitutionEffect } from '../../../genetics/mutations.ts';

/*
 * Lesson 7, step 2: the real start of KRAS, codon by codon. Touching a letter cycles
 * it (G → A → T → C); the amino acid under each codon updates, and the last change
 * is classified as silent, missense or nonsense by src/genetics (tested).
 * After a stop codon, the rest of the protein fades: it is never made.
 */

export type EffectsLabels = {
  aminoAcidNames: Record<CodonMeaning, string>;
  stop: string;
  letterLabel: (codonNumber: number, letterNumber: number, base: string) => string;
  silentExample: string;
  missenseExample: string;
  nonsenseExample: string;
  normalSequence: string;
  names: Record<SubstitutionEffect, string>;
  normalMessage: string;
  silentMessage: (before: string, after: string, aminoAcid: string) => string;
  nonsenseMessage: (before: string, after: string, length: number) => string;
  missenseMessage: (before: string, after: string, oldAminoAcid: string, newAminoAcid: string, name: string) => string;
};

const CYCLE: DnaBase[] = ['G', 'A', 'T', 'C'];

/* The three examples: codon index (0-based) and the mutated codon. */
const EXAMPLES = {
  silent: { index: 11, codon: 'GGC' },
  missense: { index: 11, codon: 'GTT' },
  nonsense: { index: 3, codon: 'TAA' },
};

function nextBase(base: string): DnaBase {
  const position = CYCLE.indexOf(base as DnaBase);
  return CYCLE[(position + 1) % CYCLE.length];
}

interface EffectsState {
  codons: string[];
  /* Index of the last codon changed, or null for the normal sequence. */
  last: number | null;
}

const NORMAL: EffectsState = { codons: KRAS_CODONS_1_TO_13, last: null };

interface EffectsControls {
  set: (next: EffectsState) => void;
}

export function EffectsScene({ active, stepKey, labels }: SceneProps<object, EffectsLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nameRef = useRef<HTMLElement>(null);
  const controlsRef = useRef<EffectsControls | null>(null);
  const [state, setState] = useState<EffectsState>(NORMAL);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    // Each visit starts from the real sequence, as in the prototype.
    setState(NORMAL);
    controlsRef.current = {
      set(next) {
        flushSync(() => setState(next));
        if (next.last !== null && next.codons[next.last] !== KRAS_CODONS_1_TO_13[next.last]) {
          bag.fromTo(nameRef.current, { scale: 1.4 }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
        }
      },
    };
    return () => {
      controlsRef.current = null;
    };
  });

  function mutateLetter(codonIndex: number, letterIndex: number): void {
    const letters = state.codons[codonIndex].split('');
    letters[letterIndex] = nextBase(letters[letterIndex]);
    const codons = state.codons.slice();
    codons[codonIndex] = letters.join('');
    controlsRef.current?.set({ codons, last: codonIndex });
  }

  function showExample(example: { index: number; codon: string }): void {
    const codons = KRAS_CODONS_1_TO_13.slice();
    codons[example.index] = example.codon;
    controlsRef.current?.set({ codons, last: example.index });
  }

  const verdict = describe(state, labels);
  let stopReached = false;

  return (
    <div ref={rootRef}>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px 6px' }}>
        {state.codons.map((codon, codonIndex) => {
          const meaning = translateCodon(codon);
          const normalMeaning = translateCodon(KRAS_CODONS_1_TO_13[codonIndex]);
          const afterStop = stopReached;
          if (meaning === STOP) {
            stopReached = true;
          }
          const changed = meaning !== normalMeaning;
          return (
            <div
              key={codonIndex}
              style={{ display: 'grid', justifyItems: 'center', gap: 4, opacity: afterStop ? 0.25 : 1, transition: 'opacity .5s' }}
            >
              <small className="f" style={{ fontSize: 12, color: 'var(--mut)' }}>
                {codonIndex + 1}
              </small>
              <span style={{ display: 'flex', gap: 2 }}>
                {codon.split('').map((base, letterIndex) => {
                  const mutated = base !== KRAS_CODONS_1_TO_13[codonIndex][letterIndex];
                  return (
                    <button
                      key={letterIndex}
                      type="button"
                      className={`base b${base}`}
                      aria-label={labels.letterLabel(codonIndex + 1, letterIndex + 1, base)}
                      onClick={() => mutateLetter(codonIndex, letterIndex)}
                      style={{ width: 24, border: 0, fontSize: 13, outline: mutated ? '3px solid var(--acc)' : 'none' }}
                    >
                      {base}
                    </button>
                  );
                })}
              </span>
              <span
                className="f"
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  padding: '2px 8px',
                  borderRadius: 999,
                  background: changed ? 'var(--acc)' : 'var(--pan2)',
                  color: changed ? '#fff' : 'var(--ink)',
                }}
              >
                {meaning === STOP ? labels.stop : AMINO_ACID_ABBREVIATIONS[meaning]}
              </span>
            </div>
          );
        })}
      </div>

      <div className="ctl">
        <button type="button" className="btn" onClick={() => showExample(EXAMPLES.silent)}>
          {labels.silentExample}
        </button>
        <button type="button" className="btn" onClick={() => showExample(EXAMPLES.missense)}>
          {labels.missenseExample}
        </button>
        <button type="button" className="btn" onClick={() => showExample(EXAMPLES.nonsense)}>
          {labels.nonsenseExample}
        </button>
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.set(NORMAL)}>
          {labels.normalSequence}
        </button>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 12 }}>
        <b ref={nameRef} className="f" style={{ fontSize: 26, color: verdict.harmful ? 'var(--acc)' : 'var(--ok)' }}>
          {verdict.name}
        </b>
        <span style={{ fontSize: 16 }} aria-live="polite">
          {verdict.message}
        </span>
      </div>
    </div>
  );
}

function describe(state: EffectsState, labels: EffectsLabels): { name: string; message: string; harmful: boolean } {
  const { last, codons } = state;
  if (last === null) {
    return { name: labels.names.none, message: labels.normalMessage, harmful: false };
  }

  const before = KRAS_CODONS_1_TO_13[last];
  const after = codons[last];
  const effect = classifySubstitution(before, after);
  const oldMeaning = translateCodon(before);
  const newMeaning = translateCodon(after);

  if (effect === 'none') {
    return { name: labels.names.none, message: labels.normalMessage, harmful: false };
  }
  if (effect === 'silent') {
    return {
      name: labels.names.silent,
      message: labels.silentMessage(before, after, labels.aminoAcidNames[newMeaning]),
      harmful: false,
    };
  }
  if (effect === 'nonsense') {
    // The protein stops after the amino acids before this codon.
    return { name: labels.names.nonsense, message: labels.nonsenseMessage(before, after, last), harmful: true };
  }
  return {
    name: labels.names.missense,
    message: labels.missenseMessage(
      before,
      after,
      labels.aminoAcidNames[oldMeaning],
      labels.aminoAcidNames[newMeaning],
      proteinChangeName(before, after, last + 1),
    ),
    harmful: true,
  };
}
