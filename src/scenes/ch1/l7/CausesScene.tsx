import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, type DnaBase } from '../../../genetics/geneticCode.ts';
import { BASE_COLOR } from '../../shared/colors.ts';
import { randomBetween } from '../../shared/random.ts';

/*
 * Lesson 7, step 3: four causes of mutation acting on a piece of DNA:
 * a copying error, UV light (two neighbouring T fused), a tobacco-smoke chemical
 * stuck on a G, and an inherited mutation present in every cell.
 * Each cause draws its own effects in an empty group.
 */

export type CausesLabels = {
  ariaLabel: string;
  copyButton: string;
  uvButton: string;
  smokeButton: string;
  inheritedButton: string;
  choose: string;
  copyMessage: string;
  uvMessage: string;
  smokeMessage: string;
  inheritedMessage: string;
};

type Cause = 'copy' | 'uv' | 'smoke' | 'inherited';

const SEQUENCE = 'GATTACAGGTTCAGTA'.split('') as DnaBase[];

function rungX(index: number): number {
  return 50 + index * 36;
}

/* Which rung each cause damages (indices in SEQUENCE). */
const COPY_ERROR = 9;
const UV_DIMER = [2, 3];
const SMOKE_ADDUCT = 8;
const INHERITED = 5;

interface CausesControls {
  trigger: (cause: Cause) => void;
}

export function CausesScene({ active, stepKey, labels }: SceneProps<object, CausesLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const effectsRef = useRef<SVGGElement>(null);
  const rungRefs = useRef<Array<SVGGElement | null>>([]);
  const controlsRef = useRef<CausesControls | null>(null);
  const [cause, setCause] = useState<Cause | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const effects = effectsRef.current!;
    const rungs = rungRefs.current.filter((rung): rung is SVGGElement => rung !== null);

    function upperBar(index: number): Element {
      return rungs[index].querySelector('.cause-upper')!;
    }

    function reset(): void {
      bag.kill();
      effects.replaceChildren();
      rungs.forEach((rung, index) => {
        gsap.set(rung, { x: 0, rotation: 0 });
        upperBar(index).setAttribute('stroke', BASE_COLOR[SEQUENCE[index]]);
      });
    }

    function copyError(): void {
      effects.innerHTML = '<ellipse class="cause-polymerase" cx="-60" cy="190" rx="34" ry="26" fill="var(--co)" opacity=".35"/>';
      const polymerase = effects.querySelector('.cause-polymerase');
      bag
        .timeline()
        .to(polymerase, { attr: { cx: 374 }, duration: reduceMotion ? 0 : 1.6, ease: 'none' })
        .add(() => {
          upperBar(COPY_ERROR).setAttribute('stroke', 'var(--acc)');
          setMessage(labels.copyMessage);
        })
        .fromTo(rungs[COPY_ERROR], { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' })
        .to(polymerase, { attr: { cx: 700 }, duration: 1.2, ease: 'none' });
    }

    function ultraviolet(): void {
      const rays = [0, 1, 2]
        .map((k) => `<line class="cause-ray" x1="${150 + k * 12}" y1="70" x2="${150 + k * 12}" y2="70" stroke="#f2c200" stroke-width="4" stroke-linecap="round"/>`)
        .join('');
      effects.innerHTML = `<circle cx="140" cy="40" r="26" fill="#f2c200"/>${rays}`;
      const [first, second] = UV_DIMER;
      bag
        .timeline()
        .to(effects.querySelectorAll('.cause-ray'), { attr: { x2: 132, y2: 146 }, stagger: 0.12, duration: 0.5 })
        .add(() => {
          for (const index of UV_DIMER) {
            upperBar(index).setAttribute('stroke', 'var(--acc)');
          }
        })
        .to(rungs[first], { rotation: 14, svgOrigin: `${rungX(first)} 190`, duration: 0.4 })
        .to(rungs[second], { rotation: -14, svgOrigin: `${rungX(second)} 190`, duration: 0.4 }, '<')
        .add(() => setMessage(labels.uvMessage));
    }

    function smoke(): void {
      let puffs = '';
      for (let k = 0; k < 14; k++) {
        const cx = 560 + randomBetween(-30, 30);
        const cy = 40 + randomBetween(-20, 20);
        puffs += `<circle class="cause-smoke" cx="${cx}" cy="${cy}" r="${randomBetween(5, 10)}" fill="var(--mut)" opacity=".5"/>`;
      }
      effects.innerHTML =
        puffs +
        '<g class="cause-adduct" opacity="0"><circle cx="338" cy="110" r="16" fill="#5c5f6e"/><circle cx="356" cy="100" r="11" fill="#5c5f6e"/><circle cx="322" cy="98" r="10" fill="#5c5f6e"/></g>';
      bag
        .timeline()
        .to(effects.querySelectorAll('.cause-smoke'), {
          attr: { cx: () => randomBetween(200, 500), cy: () => randomBetween(60, 120) },
          opacity: 0.25,
          duration: 1.6,
          stagger: 0.04,
          ease: 'sine.inOut',
        })
        .to(effects.querySelector('.cause-adduct'), { opacity: 1, duration: 0.4 })
        .add(() => upperBar(SMOKE_ADDUCT).setAttribute('stroke', 'var(--acc)'))
        .to(rungs[SMOKE_ADDUCT], { x: 6, duration: 0.06, yoyo: true, repeat: 5 })
        .add(() => setMessage(labels.smokeMessage));
    }

    function inherited(): void {
      let cells = '';
      for (let k = 0; k < 5; k++) {
        const x = 90 + k * 115;
        cells +=
          `<g class="cause-cell"><circle cx="${x}" cy="60" r="34" fill="var(--cell)" stroke="#d98aa8" stroke-width="3"/>` +
          `<circle cx="${x}" cy="60" r="12" fill="#a04a76"/>` +
          `<circle class="cause-mark" cx="${x + 10}" cy="52" r="7" fill="var(--acc)"/></g>`;
      }
      effects.innerHTML = cells;
      upperBar(INHERITED).setAttribute('stroke', 'var(--acc)');
      bag
        .timeline()
        .fromTo(effects.querySelectorAll('.cause-cell'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.12, duration: 0.5, ease: 'back.out(2)' })
        .fromTo(effects.querySelectorAll('.cause-mark'), { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, stagger: 0.08, duration: 0.3, ease: 'back.out(4)' })
        .add(() => setMessage(labels.inheritedMessage));
    }

    const actions: Record<Cause, () => void> = { copy: copyError, uv: ultraviolet, smoke, inherited };

    controlsRef.current = {
      trigger(next) {
        setCause(next);
        reset();
        actions[next]();
      },
    };

    reset();
    setCause(null);
    setMessage(labels.choose);
    bag.later(() => controlsRef.current?.trigger('uv'), 600);

    return () => {
      controlsRef.current = null;
    };
  });

  const buttons: Array<{ cause: Cause; text: string }> = [
    { cause: 'copy', text: labels.copyButton },
    { cause: 'uv', text: labels.uvButton },
    { cause: 'smoke', text: labels.smokeButton },
    { cause: 'inherited', text: labels.inheritedButton },
  ];

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <line x1="30" y1="150" x2="610" y2="150" stroke="var(--ink)" strokeWidth="5" />
        <line x1="30" y1="230" x2="610" y2="230" stroke="var(--ink)" strokeWidth="5" />
        {SEQUENCE.map((base, index) => (
          <g
            key={index}
            ref={(element) => {
              rungRefs.current[index] = element;
            }}
          >
            <line className="cause-upper" x1={rungX(index)} y1="152" x2={rungX(index)} y2="188" stroke={BASE_COLOR[base]} strokeWidth="9" />
            <line x1={rungX(index)} y1="192" x2={rungX(index)} y2="228" stroke={BASE_COLOR[DNA_COMPLEMENT[base]]} strokeWidth="9" />
            <text x={rungX(index)} y="140" textAnchor="middle" className="lbl">
              {base}
            </text>
          </g>
        ))}
        <g ref={effectsRef} />
      </svg>

      <div className="ctl">
        {buttons.map((button) => (
          <button
            key={button.cause}
            type="button"
            className="btn"
            aria-pressed={cause === button.cause}
            onClick={() => controlsRef.current?.trigger(button.cause)}
          >
            {button.text}
          </button>
        ))}
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}
