import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import type { SceneBag } from '../../../animation/sceneBag.ts';
import { pickOne, randomBetween } from '../../shared/random.ts';
import { SVG_NAMESPACE } from '../../shared/colors.ts';
import './TissueScene.css';

/*
 * Lesson 1, steps 2 and 3: a living tissue.
 * - mode "balance": a random cell dies, a neighbour divides to replace it.
 * - mode "cancer": one cell turns red and its clone divides without stopping.
 * Cells are created and removed imperatively inside an empty <g> that React leaves alone.
 */

export type TissueMode = {
  kind: 'balance' | 'cancer';
};

export type TissueLabels = {
  ariaLabel: string;
  divisions: string;
  deaths: string;
  total: string;
  restart: string;
};

interface Cell {
  group: SVGGElement;
  x: number;
  y: number;
  bad: boolean;
  alive: boolean;
}

interface Counts {
  divisions: number;
  deaths: number;
  total: number;
}

const START_COUNTS: Counts = { divisions: 0, deaths: 0, total: 0 };

export function TissueScene({ active, stepKey, mode, labels }: SceneProps<TissueMode, TissueLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const cellsLayerRef = useRef<SVGGElement>(null);
  const restartRef = useRef<(() => void) | null>(null);
  const [counts, setCounts] = useState<Counts>(START_COUNTS);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const layer = cellsLayerRef.current;
    if (layer === null) {
      return undefined;
    }
    const cellsLayer: SVGGElement = layer;

    function start(): void {
      const tissue = createTissue(cellsLayer, bag, setCounts);
      if (mode.kind === 'balance') {
        runBalance(tissue, bag);
      } else {
        runCancer(tissue, bag);
      }
    }

    restartRef.current = () => {
      bag.kill();
      start();
    };
    start();

    return () => {
      restartRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 350" role="img" aria-label={labels.ariaLabel}>
        <g ref={cellsLayerRef} />
      </svg>

      <div className="figs">
        <div>
          <b>{counts.divisions}</b>
          <span>{labels.divisions}</span>
        </div>
        <div>
          <b>{counts.deaths}</b>
          <span>{labels.deaths}</span>
        </div>
        <div>
          <b>{counts.total}</b>
          <span>{labels.total}</span>
        </div>
      </div>

      <div className="ctl">
        <button type="button" className="btn" onClick={() => restartRef.current?.()}>
          {labels.restart}
        </button>
      </div>
    </div>
  );
}

/* ---------- the tissue model ---------- */

interface Tissue {
  cellAt: (index: number) => Cell;
  divideInto: (parent: Cell, x: number, y: number, bad: boolean) => Cell;
  kill: (cell: Cell) => void;
  aliveCells: () => Cell[];
  forgetRemoved: (keep: (cell: Cell) => boolean) => void;
  updateCounts: () => void;
}

function createTissue(layer: SVGGElement, bag: SceneBag, setCounts: (counts: Counts) => void): Tissue {
  layer.replaceChildren();
  let cells: Cell[] = [];
  let divisions = 0;
  let deaths = 0;

  function makeCell(x: number, y: number, bad: boolean): Cell {
    const group = document.createElementNS(SVG_NAMESPACE, 'g');
    group.setAttribute('class', bad ? 'tissue-cell bad' : 'tissue-cell');
    group.innerHTML =
      '<g class="tissue-body"><circle class="tissue-membrane" r="25"/><circle class="tissue-nucleus" r="8"/></g>';
    layer.appendChild(group);
    gsap.set(group, { x, y });

    const cell: Cell = { group, x, y, bad, alive: true };
    cells.push(cell);
    return cell;
  }

  function bodyOf(cell: Cell): Element {
    return cell.group.querySelector('.tissue-body')!;
  }

  function aliveCells(): Cell[] {
    return cells.filter((cell) => cell.alive);
  }

  function updateCounts(): void {
    setCounts({ divisions, deaths, total: aliveCells().length });
  }

  function divideInto(parent: Cell, x: number, y: number, bad: boolean): Cell {
    const child = makeCell(parent.x, parent.y, bad);
    child.x = x;
    child.y = y;
    divisions++;

    bag.fromTo(
      bodyOf(child),
      { scaleX: 1.5, scaleY: 0.7, transformOrigin: '50% 50%' },
      { scaleX: 1, scaleY: 1, duration: 0.6, ease: 'elastic.out(1,0.5)' },
    );
    bag.to(child.group, { x, y, duration: reduceMotion ? 0 : 0.7, ease: 'power2.out' });
    bag.fromTo(
      bodyOf(parent),
      { scale: 0.85, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.5, ease: 'back.out(3)' },
    );
    return child;
  }

  /* Apoptosis: the cell shrinks and breaks into small pieces. */
  function kill(cell: Cell): void {
    cell.alive = false;
    deaths++;

    for (let k = 0; k < 4; k++) {
      const piece = document.createElementNS(SVG_NAMESPACE, 'circle');
      piece.setAttribute('r', '6');
      piece.setAttribute('fill', '#d98aa8');
      cell.group.appendChild(piece);
      bag.to(piece, {
        x: 30 * Math.cos(k * 1.6),
        y: 30 * Math.sin(k * 1.6),
        opacity: 0,
        duration: 0.8,
        delay: 0.35,
      });
    }
    bag.to(bodyOf(cell), {
      scale: 0.4,
      opacity: 0,
      transformOrigin: '50% 50%',
      duration: 0.5,
      ease: 'power2.in',
    });
    bag.later(() => cell.group.remove(), 1300);
  }

  function forgetRemoved(keep: (cell: Cell) => boolean): void {
    cells = cells.filter(keep);
  }

  for (let row = 0; row < 5; row++) {
    for (let column = 0; column < 9; column++) {
      makeCell(48 + column * 66 + (row % 2) * 33, 50 + row * 62, false);
    }
  }
  updateCounts();

  function cellAt(index: number): Cell {
    return cells[index];
  }

  return {
    cellAt,
    divideInto,
    kill,
    aliveCells,
    forgetRemoved,
    updateCounts,
  };
}

function nearest(from: Cell, candidates: Cell[]): { cell: Cell; distance: number } | null {
  let best: { cell: Cell; distance: number } | null = null;
  for (const cell of candidates) {
    const distance = Math.hypot(cell.x - from.x, cell.y - from.y);
    if (best === null || distance < best.distance) {
      best = { cell, distance };
    }
  }
  return best;
}

/* Every 1.5 s a random cell dies; shortly after, its nearest neighbour divides into the gap. */
function runBalance(tissue: Tissue, bag: SceneBag): void {
  bag.every(() => {
    const alive = tissue.aliveCells();
    const victim = pickOne(alive);
    tissue.kill(victim);

    const neighbour = nearest(
      victim,
      alive.filter((cell) => cell !== victim),
    );
    bag.later(
      () => {
        if (neighbour !== null) {
          tissue.divideInto(neighbour.cell, victim.x, victim.y, false);
        }
        tissue.forgetRemoved((cell) => cell.alive);
        tissue.updateCounts();
      },
      reduceMotion ? 0 : 900,
    );
    tissue.updateCounts();
  }, 1500);
}

/* Cell 22 turns cancerous; its clone divides, pushing out normal neighbours. */
function runCancer(tissue: Tissue, bag: SceneBag): void {
  const seed = tissue.cellAt(22);
  seed.bad = true;

  bag.later(() => {
    seed.group.classList.add('bad');
    bag.fromTo(
      seed.group.querySelector('.tissue-body'),
      { scale: 1.4, transformOrigin: '50% 50%' },
      { scale: 1, duration: 0.8, ease: 'elastic.out(1,0.4)' },
    );
  }, 500);

  bag.every(
    () => {
      const alive = tissue.aliveCells();
      const badCells = alive.filter((cell) => cell.bad);
      if (badCells.length > 80) {
        return;
      }

      const parent = pickOne(badCells);
      const normals = alive.filter((cell) => !cell.bad);
      const target = nearest(parent, normals);

      if (target !== null && target.distance < 90) {
        tissue.kill(target.cell);
        tissue.divideInto(parent, target.cell.x, target.cell.y, true);
      } else {
        const angle = randomBetween(0, Math.PI * 2);
        const x = Math.min(610, Math.max(30, parent.x + 26 * Math.cos(angle)));
        const y = Math.min(320, Math.max(30, parent.y + 26 * Math.sin(angle)));
        tissue.divideInto(parent, x, y, true);
      }

      tissue.forgetRemoved((cell) => cell.alive || cell.group.isConnected);
      tissue.updateCounts();
    },
    reduceMotion ? 300 : 650,
  );
}
