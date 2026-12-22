import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { SVG_NAMESPACE } from '../../shared/colors.ts';
import { escapeHtml } from '../../shared/escapeHtml.ts';

/*
 * Lesson 7, step 1: a sentence read in groups of three letters, like codons.
 * Substitution changes one group; insertion and deletion shift every group after it.
 * The sentence and its words are language-specific, so they come from the labels.
 * Letter tiles are kept by identity, so they glide to their new place.
 */

export type SentenceLabels = {
  ariaLabel: string;
  sentence: string;
  words: string[];
  substitution: { index: number; letter: string };
  insertion: { index: number; letter: string };
  deletionIndex: number;
  substitutionButton: string;
  insertionButton: string;
  deletionButton: string;
  originalButton: string;
  originalMessage: string;
  substitutionMessage: string;
  insertionMessage: string;
  deletionMessage: string;
};

interface Letter {
  id: number;
  character: string;
}

type Action = 'original' | 'substitution' | 'insertion' | 'deletion';

/* x of letter i: 40 units per letter, plus a 16-unit gap between groups of three. */
function letterX(index: number): number {
  return 34 + index * 40 + Math.floor(index / 3) * 16;
}

interface SentenceControls {
  apply: (action: Action) => void;
}

export function SentenceScene({ active, stepKey, labels }: SceneProps<object, SentenceLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const tilesRef = useRef<SVGGElement>(null);
  const wordsRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<SentenceControls | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const tilesLayer = tilesRef.current!;
    const wordsLayer = wordsRef.current!;
    const knownWords = new Set(labels.words);
    let nextId = 0;
    let letters: Letter[] = [];

    function makeLetters(text: string): Letter[] {
      return text.split('').map((character) => ({ id: nextId++, character }));
    }

    function drawWords(): void {
      const groups: string[] = [];
      for (let i = 0; i < letters.length; i += 3) {
        groups.push(letters.slice(i, i + 3).map((letter) => letter.character).join(''));
      }
      wordsLayer.innerHTML = groups
        .map((word, k) => {
          const x = letterX(k * 3) - 6;
          const isWord = knownWords.has(word);
          const color = isWord ? 'var(--ok)' : 'var(--acc)';
          const text = escapeHtml(word + (isWord ? '' : ' ?'));
          return (
            `<rect x="${x}" y="40" width="${word.length * 40 - 2}" height="58" rx="10" fill="${color}" opacity=".14"/>` +
            `<text x="${x + (word.length * 40) / 2 - 4}" y="140" text-anchor="middle" class="lbl2" style="fill:${color}">${text}</text>`
          );
        })
        .join('');
      bag.fromTo(wordsLayer.querySelectorAll('text'), { opacity: 0, y: 8 }, { opacity: 1, y: 0, stagger: 0.08, delay: 0.3 });
    }

    /* Moves existing tiles, pops new ones, shrinks removed ones. changed = index drawn in magenta. */
    function drawTiles(changed: number): void {
      const existing = new Map<string, SVGGElement>();
      for (const node of Array.from(tilesLayer.querySelectorAll<SVGGElement>('g.letter-tile'))) {
        existing.set(node.dataset.id ?? '', node);
      }

      letters.forEach((letter, index) => {
        let node = existing.get(String(letter.id));
        if (node === undefined) {
          node = createTile(letter);
          tilesLayer.appendChild(node);
          gsap.set(node, { x: letterX(index), y: 69 });
          bag.fromTo(node, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' });
        } else {
          node.querySelector('text')!.textContent = letter.character;
          bag.to(node, { x: letterX(index), duration: reduceMotion ? 0 : 0.6, ease: 'power2.inOut' });
        }
        node.querySelector('rect')!.setAttribute('fill', index === changed ? 'var(--acc)' : 'var(--co)');
        existing.delete(String(letter.id));
      });

      for (const removed of existing.values()) {
        bag.to(removed, {
          scale: 0,
          opacity: 0,
          y: 30,
          transformOrigin: '50% 50%',
          duration: 0.4,
          onComplete: () => removed.remove(),
        });
      }
      drawWords();
    }

    /* Every mutation starts from the original sentence. */
    function restoreOriginal(): void {
      const current = letters.map((letter) => letter.character).join('');
      if (current !== labels.sentence) {
        tilesLayer.replaceChildren();
        letters = makeLetters(labels.sentence);
        drawTiles(-1);
      }
    }

    function apply(action: Action): void {
      if (action === 'original') {
        tilesLayer.replaceChildren();
        letters = makeLetters(labels.sentence);
        drawTiles(-1);
        setMessage(labels.originalMessage);
        return;
      }

      restoreOriginal();
      if (action === 'substitution') {
        const { index, letter } = labels.substitution;
        letters[index] = { id: nextId++, character: letter };
        drawTiles(index);
        setMessage(labels.substitutionMessage);
      } else if (action === 'insertion') {
        const { index, letter } = labels.insertion;
        letters.splice(index, 0, { id: nextId++, character: letter });
        drawTiles(index);
        setMessage(labels.insertionMessage);
      } else {
        letters.splice(labels.deletionIndex, 1);
        drawTiles(-1);
        setMessage(labels.deletionMessage);
      }
    }

    controlsRef.current = { apply };
    apply('original');

    return () => {
      controlsRef.current = null;
    };
  });

  const buttons: Array<{ action: Action; text: string; primary: boolean }> = [
    { action: 'substitution', text: labels.substitutionButton, primary: false },
    { action: 'insertion', text: labels.insertionButton, primary: false },
    { action: 'deletion', text: labels.deletionButton, primary: false },
    { action: 'original', text: labels.originalButton, primary: true },
  ];

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 230" role="img" aria-label={labels.ariaLabel}>
        <g ref={tilesRef} />
        <g ref={wordsRef} />
      </svg>
      <div className="ctl">
        {buttons.map((button) => (
          <button
            key={button.action}
            type="button"
            className={button.primary ? 'btn pri' : 'btn'}
            onClick={() => controlsRef.current?.apply(button.action)}
          >
            {button.text}
          </button>
        ))}
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}

function createTile(letter: Letter): SVGGElement {
  const tile = document.createElementNS(SVG_NAMESPACE, 'g');
  tile.setAttribute('class', 'letter-tile');
  tile.dataset.id = String(letter.id);
  tile.innerHTML =
    '<rect x="-17" y="-24" width="34" height="48" rx="8" fill="var(--co)"/>' +
    `<text y="9" text-anchor="middle" class="big" style="fill:#fff;font-size:24px">${escapeHtml(letter.character)}</text>`;
  return tile;
}
