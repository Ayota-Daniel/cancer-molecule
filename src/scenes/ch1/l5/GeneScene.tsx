import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { Figures, type Figure } from '../../shared/Figures.tsx';
import './GeneScene.css';

/* Lesson 5, step 1: zoom from chromosome 12 to the KRAS gene: promoter, exons and introns (schematic). */

export type GeneLabels = {
  ariaLabel: string;
  chromosome: string;
  promoter: string;
  exon: string;
  intron: string;
  geneTitle: string;
  figures: [Figure, Figure, Figure];
};

type GenePart = { kind: 'promoter' | 'exon' | 'intron'; x: number; width: number };

/* Schematic layout, not to scale. */
const GENE_PARTS: GenePart[] = [
  { kind: 'promoter', x: 120, width: 40 },
  { kind: 'exon', x: 170, width: 60 },
  { kind: 'intron', x: 236, width: 70 },
  { kind: 'exon', x: 312, width: 50 },
  { kind: 'intron', x: 368, width: 90 },
  { kind: 'exon', x: 464, width: 80 },
];

export function GeneScene({ active, stepKey, labels }: SceneProps<object, GeneLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const chromosomeRef = useRef<SVGGElement>(null);
  const zoomLinesRef = useRef<SVGGElement>(null);
  const titleRef = useRef<SVGTextElement>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const parts = rootRef.current!.querySelectorAll('.gene-part');
    const timeline = bag.timeline();
    timeline
      .fromTo(
        chromosomeRef.current,
        { scale: 0.6, opacity: 0, svgOrigin: '65 95' },
        { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' },
      )
      .fromTo(
        zoomLinesRef.current!.children,
        { strokeDashoffset: 600, attr: { 'stroke-dasharray': '600 600' } },
        { strokeDashoffset: 0, duration: 0.9 },
      )
      .fromTo(parts, { y: 30, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.18, duration: 0.5, ease: 'back.out(2)' })
      .fromTo(titleRef.current, { opacity: 0 }, { opacity: 1 });

    if (reduceMotion) {
      timeline.progress(1);
    }
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 320" role="img" aria-label={labels.ariaLabel}>
        <g ref={chromosomeRef}>
          <g stroke="var(--G)" strokeWidth="22" strokeLinecap="round">
            <line x1="40" y1="40" x2="90" y2="150" />
            <line x1="90" y1="40" x2="40" y2="150" />
          </g>
          <rect x="70" y="112" width="16" height="12" fill="var(--acc)" rx="3" />
          <text x="65" y="182" textAnchor="middle" className="lbl gene-chromosome-label">
            {labels.chromosome}
          </text>
        </g>

        <g ref={zoomLinesRef}>
          <path d="M86 112 L110 220" stroke="var(--acc)" strokeWidth="2" fill="none" strokeDasharray="4 4" />
          <path d="M86 124 L600 220" stroke="var(--acc)" strokeWidth="2" fill="none" strokeDasharray="4 4" />
        </g>

        <line x1="100" y1="250" x2="600" y2="250" stroke="var(--line)" strokeWidth="4" />
        {GENE_PARTS.map((part, index) => (
          <GenePartDrawing key={index} part={part} labels={labels} />
        ))}

        <text ref={titleRef} x="350" y="214" textAnchor="middle" className="lbl2">
          {labels.geneTitle}
        </text>
      </svg>

      {/* Phones: the part names would collide under the gene, so they become a legend. */}
      <p className="only-phone phone-legend">
        <span style={{ color: 'var(--ok)' }}>↱</span> {labels.promoter} · <span style={{ color: 'var(--co)' }}>■</span>{' '}
        {labels.exon} · <span style={{ color: 'var(--mut)' }}>⌃</span> {labels.intron}
      </p>
      <Figures figures={labels.figures} />
    </div>
  );
}

function GenePartDrawing({ part, labels }: { part: GenePart; labels: GeneLabels }) {
  const { x, width } = part;

  if (part.kind === 'intron') {
    return (
      <g className="gene-part">
        <path d={`M${x} 250 L${x + width / 2} 236 L${x + width} 250`} fill="none" stroke="var(--mut)" strokeWidth="3" />
        <text x={x + width / 2} y="290" textAnchor="middle" className="lbl only-wide">
          {labels.intron}
        </text>
      </g>
    );
  }

  if (part.kind === 'promoter') {
    return (
      <g className="gene-part">
        <path d={`M${x} 250 v-34 h30 m-8 -7 l8 7 l-8 7`} fill="none" stroke="var(--ok)" strokeWidth="3.5" />
        <text x={x + 10} y="290" textAnchor="middle" className="lbl only-wide">
          {labels.promoter}
        </text>
      </g>
    );
  }

  return (
    <g className="gene-part">
      <rect x={x} y="236" width={width} height="28" rx="6" fill="var(--co)" />
      <text x={x + width / 2} y="290" textAnchor="middle" className="lbl2 only-wide">
        {labels.exon}
      </text>
    </g>
  );
}
