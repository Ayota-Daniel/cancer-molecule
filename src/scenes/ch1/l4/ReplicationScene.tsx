import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, type DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';
import { randomBetween } from '../../shared/random.ts';
import type { Figure } from '../../shared/Figures.tsx';

/*
 * Lesson 4, step 6: a replication fork moves along the DNA. Behind it, each old
 * strand gets a new partner. One copied base in ten is shown as an error (red)
 * and corrected 0.7 s later: a visual exaggeration, the real rate is far lower.
 * Redrawn on every frame inside an empty group.
 */

export type ReplicationLabels = {
  ariaLabel: string;
  copied: string;
  notCopied: string;
  helicase: string;
  polymerase: string;
  basesCopied: string;
  errorsFixed: string;
  errorRate: Figure;
  caption: string;
};

const BASE_COUNT = 30;
const X_POSITIONS = Array.from({ length: BASE_COUNT }, (_, index) => 20 + index * 20.7);
const SHOWN_ERROR_SHARE = 0.1;

function randomBases(): DnaBase[] {
  const bases: DnaBase[] = ['A', 'T', 'G', 'C'];
  return X_POSITIONS.map(() => bases[Math.floor(randomBetween(0, 4))]);
}

function lerp(from: number, to: number, amount: number): number {
  return from + (to - from) * amount;
}

export function ReplicationScene({ active, stepKey, labels }: SceneProps<object, ReplicationLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const forkLayerRef = useRef<SVGGElement>(null);
  const copiedCountRef = useRef<HTMLElement>(null);
  const fixedCountRef = useRef<HTMLElement>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const forkLayer = forkLayerRef.current!;
    const copiedCount = copiedCountRef.current!;
    const fixedCount = fixedCountRef.current!;
    let bases = randomBases();
    let fork = 0;
    let copied = 0;
    let fixed = 0;
    /* For each copied position: 'bad' while an error is shown, then 'ok'. */
    const copyState = new Map<number, 'ok' | 'bad'>();

    function recordCopy(index: number): void {
      const isError = Math.random() < SHOWN_ERROR_SHARE;
      copyState.set(index, isError ? 'bad' : 'ok');
      copied++;
      if (isError) {
        bag.later(
          () => {
            copyState.set(index, 'ok');
            fixed++;
            fixedCount.textContent = String(fixed);
          },
          reduceMotion ? 0 : 700,
        );
      }
    }

    function draw(): void {
      if (!reduceMotion) {
        fork += 0.9;
      }
      if (fork > 700) {
        fork = 0;
        bases = randomBases();
        copyState.clear();
      }

      const oldTop: string[] = [];
      const oldBottom: string[] = [];
      const newTop: string[] = [];
      const newBottom: string[] = [];
      let rungs = '';

      X_POSITIONS.forEach((x, index) => {
        // 0 before the fork, 1 well behind it.
        const opened = Math.max(0, Math.min(1, (fork - x) / 60));
        const yOldTop = lerp(140, 70, opened);
        const yOldBottom = lerp(160, 230, opened);
        oldTop.push(`${x},${yOldTop.toFixed(1)}`);
        oldBottom.push(`${x},${yOldBottom.toFixed(1)}`);
        const base = bases[index];

        if (opened < 0.15) {
          rungs += `<line x1="${x}" y1="${yOldTop}" x2="${x}" y2="${yOldBottom}" stroke="${BASE_COLOR[base]}" stroke-width="5"/>`;
        } else if (opened > 0.8) {
          if (!copyState.has(index)) {
            recordCopy(index);
          }
          newTop.push(`${x},90`);
          newBottom.push(`${x},210`);
          rungs += `<line x1="${x}" y1="70" x2="${x}" y2="90" stroke="${BASE_COLOR[base]}" stroke-width="5"/>`;
          rungs += `<line x1="${x}" y1="210" x2="${x}" y2="230" stroke="${BASE_COLOR[DNA_COMPLEMENT[base]]}" stroke-width="5"/>`;
          if (copyState.get(index) === 'bad') {
            rungs += `<circle cx="${x}" cy="88" r="9" fill="var(--acc)"/>`;
          }
        }
      });

      const forkX = Math.min(Math.max(fork, 20), 640);
      forkLayer.innerHTML = `${rungs}
        ${polyline(oldTop, 'var(--ink)')}
        ${polyline(oldBottom, 'var(--ink)')}
        ${newTop.length > 1 ? polyline(newTop, 'var(--co)') : ''}
        ${newBottom.length > 1 ? polyline(newBottom, 'var(--co)') : ''}
        <path d="M${forkX - 34},150 l40,-26 l0,52 z" fill="var(--acc)" opacity=".85"/>
        <text x="${forkX - 10}" y="200" class="lbl" text-anchor="middle">${escapeText(labels.helicase)}</text>
        <ellipse cx="${forkX - 70}" cy="80" rx="24" ry="17" fill="var(--co)" opacity=".35"/>
        <ellipse cx="${forkX - 70}" cy="220" rx="24" ry="17" fill="var(--co)" opacity=".35"/>
        <text x="${forkX - 70}" y="50" class="lbl" text-anchor="middle">${escapeText(labels.polymerase)}</text>`;
      copiedCount.textContent = String(copied);
    }

    copiedCount.textContent = '0';
    fixedCount.textContent = '0';
    bag.tick(draw);
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <g ref={forkLayerRef} />
        <text x="20" y="30" className="lbl">
          {labels.copied}
        </text>
        <text x="620" y="30" textAnchor="end" className="lbl">
          {labels.notCopied}
        </text>
      </svg>

      <div className="figs">
        <div>
          <b ref={copiedCountRef}>0</b>
          <span>{labels.basesCopied}</span>
        </div>
        <div>
          <b ref={fixedCountRef}>0</b>
          <span>{labels.errorsFixed}</span>
        </div>
        <div>
          <b>{labels.errorRate.value}</b>
          <span>{labels.errorRate.label}</span>
        </div>
      </div>
      <p className="cap">{labels.caption}</p>
    </div>
  );
}

function polyline(points: string[], color: string): string {
  return `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="4"/>`;
}

/* Labels go into innerHTML here, so escape the characters HTML treats specially. */
function escapeText(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
