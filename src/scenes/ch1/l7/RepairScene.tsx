import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { BASE_COLOR, SVG_NAMESPACE } from '../../shared/colors.ts';
import { randomBetween } from '../../shared/random.ts';
import type { DnaBase } from '../../../genetics/geneticCode.ts';

/*
 * Lesson 7, step 4: damage appears on the DNA; two repair enzymes (green) fix it.
 * A damage left unrepaired for a while sometimes becomes a mutation (dark red).
 * "Réparation en panne" stops the enzymes: every damage becomes a mutation.
 * Rates are illustrative, not measured.
 */

export type RepairLabels = {
  ariaLabel: string;
  breakRepair: string;
  damages: string;
  repaired: string;
  mutations: string;
};

const POSITIONS = 30;
const BACKGROUND_BASES: DnaBase[] = ['A', 'T', 'G', 'C'];
/* A damage still open after this time may become a mutation (ms). */
const DAMAGE_PATIENCE = 3800;
const MISSED_PROBABILITY = 0.08;

interface Damage {
  x: number;
  dot: SVGCircleElement;
  state: 'open' | 'taken' | 'fixed' | 'missed';
  born: number;
}

interface Enzyme {
  group: SVGGElement;
  busy: boolean;
}

interface Counts {
  made: number;
  fixed: number;
  missed: number;
}

interface RepairControls {
  toggleBroken: () => void;
}

export function RepairScene({ active, stepKey, labels }: SceneProps<object, RepairLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const damageLayerRef = useRef<SVGGElement>(null);
  const enzymeLayerRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<RepairControls | null>(null);
  const [counts, setCounts] = useState<Counts>({ made: 0, fixed: 0, missed: 0 });
  const [broken, setBroken] = useState(false);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const damageLayer = damageLayerRef.current!;
    const enzymeLayer = enzymeLayerRef.current!;
    const damages: Damage[] = [];
    const tally: Counts = { made: 0, fixed: 0, missed: 0 };
    let isBroken = false;

    damageLayer.replaceChildren();
    enzymeLayer.replaceChildren();
    const enzymes: Enzyme[] = [0, 1].map((k) => {
      const group = document.createElementNS(SVG_NAMESPACE, 'g');
      group.innerHTML = '<path d="M0 0 L22 -14 A26 26 0 1 0 22 14 Z" fill="var(--ok)" transform="scale(-1 1)"/>';
      enzymeLayer.appendChild(group);
      gsap.set(group, { x: 100 + k * 300, y: 60 });
      return { group, busy: false };
    });

    function publish(): void {
      setCounts({ ...tally });
    }

    function addDamage(): void {
      const x = 30 + Math.floor(randomBetween(0, POSITIONS)) * 20;
      const dot = document.createElementNS(SVG_NAMESPACE, 'circle');
      dot.setAttribute('cx', String(x));
      dot.setAttribute('cy', '120');
      dot.setAttribute('r', '10');
      dot.setAttribute('fill', 'var(--acc)');
      damageLayer.appendChild(dot);
      bag.fromTo(dot, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
      damages.push({ x, dot, state: 'open', born: performance.now() });
      tally.made++;
      publish();
    }

    function becomeMutations(): void {
      const patience = isBroken ? 0 : DAMAGE_PATIENCE;
      const now = performance.now();
      for (const damage of damages) {
        const waitedTooLong = damage.state === 'open' && now - damage.born > patience;
        if (waitedTooLong && (isBroken || Math.random() < MISSED_PROBABILITY)) {
          damage.state = 'missed';
          damage.dot.setAttribute('fill', '#7a0a35');
          bag.to(damage.dot, { attr: { r: 7 }, duration: 0.3 });
          tally.missed++;
          publish();
        }
      }
    }

    function sendEnzymes(): void {
      for (const enzyme of enzymes) {
        if (enzyme.busy) {
          continue;
        }
        const target = damages.find((damage) => damage.state === 'open');
        if (target === undefined) {
          return;
        }
        target.state = 'taken';
        enzyme.busy = true;
        bag
          .timeline({
            onComplete: () => {
              enzyme.busy = false;
            },
          })
          .to(enzyme.group, { x: target.x + 2, y: 120, duration: reduceMotion ? 0 : 0.7, ease: 'power2.inOut' })
          .to(enzyme.group, { rotation: 20, duration: 0.12, yoyo: true, repeat: 3 })
          .add(() => {
            bag.to(target.dot, { scale: 0, transformOrigin: '50% 50%', duration: 0.3, onComplete: () => target.dot.remove() });
            target.state = 'fixed';
            tally.fixed++;
            publish();
          })
          .to(enzyme.group, { y: 60, duration: 0.4 });
      }
    }

    publish();
    bag.every(addDamage, reduceMotion ? 500 : 900);
    bag.every(() => {
      becomeMutations();
      if (!isBroken) {
        sendEnzymes();
      }
    }, 300);

    setBroken(false);
    controlsRef.current = {
      toggleBroken() {
        isBroken = !isBroken;
        setBroken(isBroken);
        for (const enzyme of enzymes) {
          bag.to(enzyme.group, { opacity: isBroken ? 0.2 : 1, duration: 0.4 });
        }
      },
    };

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 220" role="img" aria-label={labels.ariaLabel}>
        <line x1="20" y1="90" x2="620" y2="90" stroke="var(--ink)" strokeWidth="5" />
        <line x1="20" y1="150" x2="620" y2="150" stroke="var(--ink)" strokeWidth="5" />
        {Array.from({ length: POSITIONS }, (_, index) => (
          <line
            key={index}
            x1={30 + index * 20}
            y1="92"
            x2={30 + index * 20}
            y2="148"
            stroke={BASE_COLOR[BACKGROUND_BASES[index % 4]]}
            strokeWidth="7"
            opacity=".55"
          />
        ))}
        <g ref={damageLayerRef} />
        <g ref={enzymeLayerRef} />
      </svg>

      <div className="ctl">
        <button type="button" className="btn" aria-pressed={broken} onClick={() => controlsRef.current?.toggleBroken()}>
          {labels.breakRepair}
        </button>
      </div>
      <div className="figs">
        <div>
          <b>{counts.made}</b>
          <span>{labels.damages}</span>
        </div>
        <div>
          <b>{counts.fixed}</b>
          <span>{labels.repaired}</span>
        </div>
        <div>
          <b>{counts.missed}</b>
          <span>{labels.mutations}</span>
        </div>
      </div>
    </div>
  );
}
