import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import {
  AMINO_ACID_ABBREVIATIONS,
  KRAS_CODONS_1_TO_13,
  STOP,
  toRna,
  translateCodon,
  type CodonMeaning,
  type RnaBase,
} from '../../../genetics/geneticCode.ts';
import { BASE_COLOR, SVG_NAMESPACE } from '../../shared/colors.ts';

/*
 * Lesson 5, step 5: the ribosome translates the real start of KRAS. For each codon,
 * the mRNA slides one codon, a tRNA with the matching anticodon brings its amino
 * acid, the amino acid joins the growing chain, and the tRNA leaves.
 * The 12th amino acid (glycine) is shown in magenta: lesson 7 comes back to it.
 */

export type TranslationLabels = {
  ariaLabel: string;
  ribosome: string;
  pause: string;
  resume: string;
  restart: string;
  codonLine: (number: number, codon: string, anticodon: string, aminoAcid: string) => string;
  end: string;
  aminoAcidNames: Record<CodonMeaning, string>;
};

const CODONS = KRAS_CODONS_1_TO_13.map(toRna);
const RNA_PAIR: Record<RnaBase, RnaBase> = { A: 'U', U: 'A', G: 'C', C: 'G' };
/* Width of one codon on the mRNA, in SVG units. */
const CODON_WIDTH = 60;
/* mRNA offset that puts codon 0 under the ribosome. */
const MRNA_START_X = 291;
const HIGHLIGHTED_CODON_INDEX = 11;

function anticodonOf(codon: string): string {
  return codon
    .split('')
    .map((base) => RNA_PAIR[base as RnaBase])
    .join('');
}

function abbreviation(meaning: CodonMeaning): string {
  return meaning === STOP ? 'Stop' : AMINO_ACID_ABBREVIATIONS[meaning];
}

function aminoAcidColor(index: number): string {
  return index === HIGHLIGHTED_CODON_INDEX ? 'var(--acc)' : 'var(--co)';
}

interface TranslationControls {
  togglePause: () => void;
  restart: () => void;
}

export function TranslationScene({ active, stepKey, labels }: SceneProps<object, TranslationLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const chainRef = useRef<SVGGElement>(null);
  const mrnaRef = useRef<SVGGElement>(null);
  const transferRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<TranslationControls | null>(null);
  const [paused, setPaused] = useState(false);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const chain = chainRef.current!;
    const mrna = mrnaRef.current!;
    const transfer = transferRef.current!;
    const beads: SVGGElement[] = [];
    const main = bag.timeline();

    function translateOne(index: number): gsap.core.Timeline {
      const codon = CODONS[index];
      const meaning = translateCodon(codon);
      const anticodon = anticodonOf(codon);
      const transferRna = createTransferRna(anticodon, abbreviation(meaning), aminoAcidColor(index));
      transfer.appendChild(transferRna);

      const timeline = gsap.timeline();
      timeline
        .add(() => setMessage(labels.codonLine(index + 1, codon, anticodon, labels.aminoAcidNames[meaning])))
        .add(gsap.to(mrna, { x: MRNA_START_X - index * CODON_WIDTH, duration: 0.6, ease: 'power2.inOut' }))
        .fromTo(transferRna, { x: 560, y: -20, opacity: 0 }, { x: 320, y: 205, opacity: 1, duration: 0.9, ease: 'power2.out' }, '<')
        .add(() => addToChain(index, meaning, transferRna))
        .to(transferRna, { x: 160, y: -40, opacity: 0, duration: 0.8, ease: 'power1.in' }, '+=0.35')
        .add(() => transferRna.remove());
      return timeline;
    }

    /* The new amino acid joins the chain; older ones shift left; the tRNA lets go of it. */
    function addToChain(index: number, meaning: CodonMeaning, transferRna: SVGGElement): void {
      for (const bead of beads) {
        bag.to(bead, { x: '-=24', duration: 0.5, ease: 'power2.out' });
      }
      const bead = createBead(abbreviation(meaning), aminoAcidColor(index));
      chain.appendChild(bead);
      beads.push(bead);
      bag.fromTo(
        bead,
        { x: 320, y: 147, scale: 0.4 },
        { x: 296, y: 70 + 14 * Math.sin(beads.length * 0.9), scale: 1, duration: 0.5, ease: 'back.out(2)' },
      );
      bag.to(transferRna.querySelectorAll('.trna-amino-acid'), { opacity: 0, duration: 0.3 });
    }

    function restart(): void {
      main.clear();
      chain.replaceChildren();
      transfer.replaceChildren();
      beads.length = 0;
      gsap.set(mrna, { x: MRNA_START_X });
      CODONS.forEach((_, index) => {
        main.add(translateOne(index), index === 0 ? '+=0.3' : '-=0.6');
      });
      main.add(() => setMessage(labels.end));
      main.paused(false);
      main.restart();
      setPaused(false);
      if (reduceMotion) {
        main.progress(1);
      }
    }

    controlsRef.current = {
      togglePause() {
        const next = !main.paused();
        main.paused(next);
        setPaused(next);
      },
      restart,
    };
    restart();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 330" role="img" aria-label={labels.ariaLabel}>
        <g ref={chainRef} />
        <path d="M240 150 C240 100 400 100 400 150 L400 205 L240 205 Z" fill="var(--co)" opacity=".2" />
        <path d="M240 150 C240 100 400 100 400 150 L400 205 L240 205 Z" fill="none" stroke="var(--co)" strokeWidth="3" />
        <g ref={mrnaRef}>
          {CODONS.map((codon, index) => (
            <g key={index}>
              {codon.split('').map((base, k) => {
                const x = index * CODON_WIDTH + k * 19;
                return (
                  <g key={k}>
                    <rect x={x} y="228" width="17" height="17" rx="4" fill={BASE_COLOR[base as RnaBase]} />
                    <text x={x + 8.5} y="241" textAnchor="middle" className="lbl keep-size" style={{ fill: '#fff', fontSize: 11 }}>
                      {base}
                    </text>
                  </g>
                );
              })}
            </g>
          ))}
          <line x1="-200" y1="236" x2={CODONS.length * CODON_WIDTH + 200} y2="236" stroke="var(--acc)" strokeWidth="3" opacity=".4" />
        </g>
        <path d="M250 255 L390 255 C390 290 250 290 250 255 Z" fill="var(--co)" opacity=".3" />
        <text x="320" y="315" textAnchor="middle" className="lbl" style={{ fill: 'var(--co)' }}>
          {labels.ribosome}
        </text>
        <g ref={transferRef} />
        <text x="20" y="28" className="lbl2">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.togglePause()}>
          {paused ? labels.resume : labels.pause}
        </button>
        <button type="button" className="btn" onClick={() => controlsRef.current?.restart()}>
          {labels.restart}
        </button>
      </div>
    </div>
  );
}

/* A tRNA: its anticodon at the bottom, its amino acid on top. */
function createTransferRna(anticodon: string, aminoAcid: string, color: string): SVGGElement {
  const group = document.createElementNS(SVG_NAMESPACE, 'g');
  const letters = anticodon
    .split('')
    .map(
      (base, n) =>
        `<text x="${-17 + n * 17}" y="10" text-anchor="middle" class="lbl2" style="font-size:13px">${base}</text>`,
    )
    .join('');
  group.innerHTML =
    '<rect x="-26" y="-40" width="52" height="58" rx="12" fill="var(--pan2)" stroke="var(--G)" stroke-width="3"/>' +
    letters +
    `<circle class="trna-amino-acid" cx="0" cy="-58" r="17" fill="${color}"/>` +
    `<text class="trna-amino-acid lbl2" x="0" y="-53" text-anchor="middle" style="fill:#fff;font-size:12px">${aminoAcid}</text>`;
  return group;
}

/* One amino acid of the growing chain. */
function createBead(aminoAcid: string, color: string): SVGGElement {
  const group = document.createElementNS(SVG_NAMESPACE, 'g');
  group.innerHTML =
    `<circle r="15" fill="${color}"/>` +
    `<text y="4" text-anchor="middle" class="lbl2" style="fill:#fff;font-size:11px">${aminoAcid}</text>`;
  return group;
}
