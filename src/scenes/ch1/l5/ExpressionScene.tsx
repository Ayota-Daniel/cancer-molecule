import { useRef, useState } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';

/*
 * Lesson 5, step 6: same DNA, different cells. A grid of lamps shows which genes
 * each cell type switches on; it cycles through the cells, or the learner picks one.
 * Simplified on purpose: real cells switch on thousands of genes.
 */

export type ExpressionLabels = {
  genes: [string, string, string, string, string, string];
  cells: [string, string, string];
  summary: (cell: string, genesOn: string[]) => string;
};

/* For each cell (skin, muscle, neuron): indices of the genes switched on. */
const GENES_ON: number[][] = [
  [0, 3, 4],
  [1, 3, 4],
  [2, 3, 4],
];

const LAMP_ON = '#f2c200';
const LAMP_ON_ELSEWHERE = '#c9a84a';
const LAMP_OFF = 'rgba(140,150,180,.35)';

interface ExpressionControls {
  show: (cellIndex: number) => void;
}

export function ExpressionScene({ active, stepKey, labels }: SceneProps<object, ExpressionLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<ExpressionControls | null>(null);
  const [cell, setCell] = useState(0);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const lamps = Array.from(rootRef.current!.querySelectorAll<HTMLElement>('.expression-lamp'));

    function light(cellIndex: number): void {
      setCell(cellIndex);
      for (const lamp of lamps) {
        const lampCell = Number(lamp.dataset.cell);
        const isOn = lamp.dataset.on === 'true';
        const isShownCell = lampCell === cellIndex;
        let color = LAMP_OFF;
        if (isOn) {
          color = isShownCell ? LAMP_ON : LAMP_ON_ELSEWHERE;
        }
        bag.to(lamp, {
          backgroundColor: color,
          boxShadow: isOn && isShownCell ? '0 0 16px 4px rgba(242,194,0,.7)' : '0 0 0 0 rgba(0,0,0,0)',
          scale: isOn && isShownCell ? 1.15 : 1,
          duration: 0.4,
        });
      }
    }

    let cycled = 0;
    light(0);
    bag.every(() => {
      cycled = (cycled + 1) % GENES_ON.length;
      light(cycled);
    }, 2600);

    controlsRef.current = {
      show(cellIndex) {
        bag.kill();
        light(cellIndex);
      },
    };

    return () => {
      controlsRef.current = null;
    };
  });

  const genesOn = GENES_ON[cell].map((geneIndex) => labels.genes[geneIndex]);

  return (
    <div ref={rootRef}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0,1.2fr) repeat(3,minmax(0,1fr))',
          gap: 6,
          alignItems: 'center',
          fontSize: 15,
        }}
      >
        <span />
        {labels.cells.map((name, index) => (
          <button
            key={name}
            type="button"
            className="btn"
            aria-pressed={index === cell}
            style={{ padding: '0 6px' }}
            onClick={() => controlsRef.current?.show(index)}
          >
            {name}
          </button>
        ))}
        {labels.genes.map((gene, geneIndex) => (
          <GeneRow key={gene} gene={gene} geneIndex={geneIndex} />
        ))}
      </div>
      <p className="msg" aria-live="polite">{labels.summary(labels.cells[cell], genesOn)}</p>
    </div>
  );
}

function GeneRow({ gene, geneIndex }: { gene: string; geneIndex: number }) {
  return (
    <>
      <span style={{ fontSize: 14 }}>{gene}</span>
      {GENES_ON.map((genes, cellIndex) => (
        <span key={cellIndex} style={{ display: 'grid', placeItems: 'center', height: 40 }}>
          <i
            className="expression-lamp"
            data-cell={cellIndex}
            data-on={genes.includes(geneIndex)}
            style={{ width: 26, height: 26, borderRadius: '50%', background: 'var(--line)', display: 'block' }}
          />
        </span>
      ))}
    </>
  );
}
