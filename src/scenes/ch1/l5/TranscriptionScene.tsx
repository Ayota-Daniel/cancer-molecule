import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, KRAS_CODONS_1_TO_13, type Base, type DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';
import { escapeHtml } from '../../shared/escapeHtml.ts';

/*
 * Lesson 5, step 2: RNA polymerase slides along the start of KRAS, opens a bubble
 * in the DNA, reads the bottom (template) strand and releases messenger RNA, which
 * curls away to the upper left. Redrawn every frame inside an empty group.
 */

export type TranscriptionLabels = {
  ariaLabel: string;
  templateStrand: string;
  codingStrand: string;
  polymerase: string;
  messengerRna: string;
  caption: string;
};

const CODING_STRAND = KRAS_CODONS_1_TO_13.join('').split('') as DnaBase[];
const X_POSITIONS = CODING_STRAND.map((_, index) => 40 + index * 15);
const LAST_X = X_POSITIONS[X_POSITIONS.length - 1];
/* Half-width of the open bubble around the polymerase, in SVG units. */
const BUBBLE_RADIUS = 46;

interface RnaBead {
  x: number;
  y: number;
  base: Base;
}

export function TranscriptionScene({ active, stepKey, labels }: SceneProps<object, TranscriptionLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const drawingRef = useRef<SVGGElement>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const drawing = drawingRef.current!;
    let polymeraseX = 0;

    function draw(): void {
      if (!reduceMotion) {
        polymeraseX += 0.9;
      }
      if (polymeraseX > LAST_X + 140) {
        polymeraseX = 0;
      }

      const top: string[] = [];
      const bottom: string[] = [];
      let rungs = '';
      const transcribed: Base[] = [];

      X_POSITIONS.forEach((x, index) => {
        const distance = Math.abs(x - polymeraseX);
        const open = distance < BUBBLE_RADIUS ? Math.cos((distance / BUBBLE_RADIUS) * (Math.PI / 2)) : 0;
        const yTop = 160 - open * 34;
        const yBottom = 200 + open * 30;
        const command = index === 0 ? 'M' : 'L';
        top.push(`${command}${x},${yTop.toFixed(1)}`);
        bottom.push(`${command}${x},${yBottom.toFixed(1)}`);

        const base = CODING_STRAND[index];
        const partner = DNA_COMPLEMENT[base];
        if (open < 0.4) {
          const middle = (yTop + yBottom) / 2;
          rungs += line(x, yTop + 3, x, middle, BASE_COLOR[base]);
          rungs += line(x, middle, x, yBottom - 3, BASE_COLOR[partner]);
        } else {
          rungs += line(x, yBottom - 3, x, yBottom - 14, BASE_COLOR[partner]);
        }

        // Behind the polymerase, this base has been copied into RNA (T becomes U).
        if (x < polymeraseX - 6) {
          transcribed.push(base === 'T' ? 'U' : base);
        }
      });

      const rna = curlRna(transcribed, polymeraseX);
      drawing.innerHTML = `${rungs}
        <path d="${top.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="4"/>
        <path d="${bottom.join(' ')}" fill="none" stroke="var(--ink)" stroke-width="4"/>
        ${rnaMarkup(rna)}
        <ellipse cx="${polymeraseX}" cy="180" rx="54" ry="52" fill="var(--co)" opacity=".22"/>
        <ellipse cx="${polymeraseX}" cy="180" rx="54" ry="52" fill="none" stroke="var(--co)" stroke-width="3"/>
        <text x="${polymeraseX}" y="250" text-anchor="middle" class="lbl" style="fill:var(--co)">${escapeHtml(labels.polymerase)}</text>
        ${rnaLabel(rna, labels.messengerRna)}`;
    }

    bag.tick(draw);
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <g ref={drawingRef} />
        <text x="20" y="290" className="lbl">
          {labels.templateStrand}
        </text>
        <text x="20" y="96" className="lbl">
          {labels.codingStrand}
        </text>
      </svg>
      <p className="cap">{labels.caption}</p>
    </div>
  );
}

function line(x1: number, y1: number, x2: number, y2: number, color: string): string {
  return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${color}" stroke-width="5"/>`;
}

/* The newest RNA base sits at the polymerase; older ones curl up and to the left. */
function curlRna(transcribed: Base[], polymeraseX: number): RnaBead[] {
  const newestFirst = transcribed.slice().reverse();
  const beads = newestFirst.map((base, index) => ({
    x: polymeraseX - 18 - index * 13,
    y: 150 - 70 * (1 - Math.exp(-index / 6)) - index * 1.2,
    base,
  }));
  return beads.filter((bead) => bead.x > -10);
}

function rnaMarkup(rna: RnaBead[]): string {
  if (rna.length === 0) {
    return '';
  }
  const path = rna.map((bead, index) => `${index === 0 ? 'M' : 'L'}${bead.x.toFixed(1)},${bead.y.toFixed(1)}`).join(' ');
  const strand = rna.length > 1 ? `<path d="${path}" fill="none" stroke="var(--acc)" stroke-width="4"/>` : '';
  const letters = rna
    .slice(0, 24)
    .map(
      (bead) =>
        `<circle cx="${bead.x.toFixed(1)}" cy="${bead.y.toFixed(1)}" r="6.5" fill="${BASE_COLOR[bead.base]}"/>` +
        `<text x="${bead.x.toFixed(1)}" y="${(bead.y - 11).toFixed(1)}" text-anchor="middle" class="lbl" style="font-size:11px">${bead.base}</text>`,
    )
    .join('');
  return strand + letters;
}

/* "ARN messager" label, placed near the 11th RNA base once a few bases exist. */
function rnaLabel(rna: RnaBead[], text: string): string {
  if (rna.length <= 3) {
    return '';
  }
  const anchor = rna[Math.min(rna.length - 1, 10)];
  return `<text x="${Math.max(30, anchor.x)}" y="${anchor.y - 28}" class="lbl2" style="fill:var(--acc)">${escapeHtml(text)}</text>`;
}
