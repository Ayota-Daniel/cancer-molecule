import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import './SignalingRelayScene.css';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * The KRAS signalling relay, shared by lesson 6 (normal) and lesson 7 (stuck).
 *
 * - stuck: false — a growth factor binds the receptor, KRAS swaps GDP for GTP (ON),
 *   the signal runs RAF → MEK → ERK to the nucleus ("divide!"), then GAP helps KRAS
 *   cut its GTP and KRAS goes back to OFF. One signal = one order.
 * - stuck: true — mutated KRAS stays ON without any growth factor; GAP bounces off;
 *   the relay loops for ever.
 *
 * Protein names (KRAS, RAF, MEK, ERK, GAP, GDP, GTP) are the same in every language
 * and stay in the scene; every other word comes from the labels.
 */

export type SignalingRelayMode = {
  stuck: boolean;
};

export type SignalingRelayLabels = {
  ariaLabel: string;
  membrane: string;
  outside: string;
  receptor: string;
  nucleus: string;
  divide: string;
  sendGrowthFactor: string;
  signalsReceived: string;
  divideOrders: string;
  krasState: string;
  atRest: string;
  krasSwitchesOn: string;
  gapSwitchesOff: string;
  stuckOn: string;
};

const RELAY_NODES: Array<{ name: string; x: number }> = [
  { name: 'KRAS', x: 200 },
  { name: 'RAF', x: 300 },
  { name: 'MEK', x: 390 },
  { name: 'ERK', x: 480 },
];

const NODE_Y = 170;
const KRAS_X = RELAY_NODES[0].x;

type KrasState = 'unknown' | 'on' | 'off';

interface RelayControls {
  send: () => void;
}

export function SignalingRelayScene({ active, stepKey, mode, labels }: SceneProps<SignalingRelayMode, SignalingRelayLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef<Array<SVGGElement | null>>([]);
  const growthFactorRef = useRef<SVGCircleElement>(null);
  const receptorRef = useRef<SVGPathElement>(null);
  const gapRef = useRef<SVGGElement>(null);
  const pulseRef = useRef<SVGCircleElement>(null);
  const divideRef = useRef<SVGTextElement>(null);
  const controlsRef = useRef<RelayControls | null>(null);

  const [signals, setSignals] = useState(0);
  const [orders, setOrders] = useState(0);
  const [kras, setKras] = useState<KrasState>('unknown');
  const [showDivide, setShowDivide] = useState(false);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const nodes = nodeRefs.current.filter((node): node is SVGGElement => node !== null);
    const growthFactor = growthFactorRef.current!;
    const receptor = receptorRef.current!;
    const gap = gapRef.current!;
    const pulse = pulseRef.current!;
    const divide = divideRef.current!;
    const stuck = mode.stuck;
    let signalCount = 0;
    let orderCount = 0;

    /* Colours a relay node: active nodes are blue, a stuck KRAS is magenta. */
    function setNode(index: number, on: boolean): void {
      const circle = nodes[index].querySelector('circle')!;
      const text = nodes[index].querySelector('text')!;
      const isStuckKras = stuck && index === 0;
      let fill = 'var(--pan2)';
      if (on) {
        fill = isStuckKras ? 'var(--acc)' : 'var(--co)';
      }
      circle.setAttribute('fill', fill);
      circle.setAttribute('stroke', on ? 'var(--co)' : 'var(--mut)');
      text.style.fill = on ? '#fff' : '';
    }

    function switchKras(on: boolean): void {
      setNode(0, on);
      setKras(on ? 'on' : 'off');
    }

    /* The signal runs from KRAS to the nucleus. */
    function addRelay(timeline: gsap.core.Timeline): void {
      timeline.set(pulse, { attr: { cx: KRAS_X, cy: NODE_Y }, opacity: 1 });
      RELAY_NODES.slice(1).forEach((node, offset) => {
        const index = offset + 1;
        timeline
          .to(pulse, { attr: { cx: node.x }, duration: reduceMotion ? 0 : 0.4, ease: 'power1.inOut' })
          .add(() => setNode(index, true))
          .fromTo(nodes[index], { scale: 1.25, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }, '<');
      });
      timeline
        .to(pulse, { attr: { cx: 580 }, duration: 0.4 })
        .to(pulse, { opacity: 0, duration: 0.2 })
        .add(() => {
          orderCount++;
          setOrders(orderCount);
          setShowDivide(true);
        })
        .fromTo(divide, { scale: 0.4, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.4, ease: 'back.out(3)' })
        .add(() => {
          for (let index = 1; index < nodes.length; index++) {
            setNode(index, false);
          }
        }, '+=0.5');
    }

    function send(): void {
      bag.kill();
      signalCount++;
      setSignals(signalCount);
      setShowDivide(false);

      const timeline = bag.timeline();
      timeline
        .set(growthFactor, { attr: { cx: -30 }, opacity: 1 })
        .to(growthFactor, { attr: { cx: 46 }, duration: reduceMotion ? 0 : 0.7, ease: 'power2.out' })
        .fromTo(receptor, { scaleY: 1 }, { scaleY: 1.15, svgOrigin: '90 170', duration: 0.15, yoyo: true, repeat: 1 })
        .add(() => {
          switchKras(true);
          setMessage(labels.krasSwitchesOn);
        })
        .fromTo(nodes[0], { scale: 1.3, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'elastic.out(1,0.4)' });
      addRelay(timeline);
      timeline
        .set(gap, { x: KRAS_X, y: 300, opacity: 1 })
        .to(gap, { y: 232, duration: 0.6, ease: 'power2.out' })
        .add(() => {
          switchKras(false);
          setMessage(labels.gapSwitchesOff);
        })
        .to(gap, { y: 320, opacity: 0, duration: 0.6 }, '+=0.4')
        .to(growthFactor, { attr: { cx: -30 }, duration: 0.6 }, '<');
    }

    /* Stuck KRAS: the relay restarts as soon as it ends; GAP tries and bounces off. */
    function loopStuck(): void {
      const timeline = bag.timeline({ onComplete: loopStuck });
      addRelay(timeline);
      timeline
        .set(gap, { x: KRAS_X, y: 300, opacity: 1 })
        .to(gap, { y: 236, duration: 0.4 })
        .to(gap, { y: 250, duration: 0.15, yoyo: true, repeat: 1 })
        .to(gap, { y: 320, opacity: 0, duration: 0.4 });
    }

    nodes.forEach((_, index) => setNode(index, false));
    gsap.set(gap, { opacity: 0 });
    gsap.set(growthFactor, { opacity: 0 });
    setSignals(0);
    setOrders(0);
    setShowDivide(false);
    switchKras(false);

    if (stuck) {
      switchKras(true);
      setMessage(labels.stuckOn);
      loopStuck();
    } else {
      setMessage(labels.atRest);
      controlsRef.current = { send };
      bag.later(send, 900);
    }

    return () => {
      controlsRef.current = null;
    };
  });

  let krasStateText = '—';
  if (kras === 'on') {
    krasStateText = 'ON';
  } else if (kras === 'off') {
    krasStateText = 'OFF';
  }

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 330" role="img" aria-label={labels.ariaLabel}>
        <rect x="70" y="20" width="36" height="290" rx="10" fill="#f4a261" opacity=".55" />
        <text x="88" y="324" textAnchor="middle" className="lbl">
          {labels.membrane}
        </text>
        <text x="24" y="60" className="lbl">
          {labels.outside}
        </text>
        <path ref={receptorRef} d="M60 150 h60 v40 h-60 z" fill="var(--G)" />
        <text x="90" y="215" textAnchor="middle" className="lbl">
          {labels.receptor}
        </text>
        <circle ref={growthFactorRef} cx="-30" cy="170" r="14" fill="#f2c200" />

        {RELAY_NODES.map((node, index) => {
          const startX = index === 0 ? 122 : RELAY_NODES[index - 1].x + 32;
          return (
            <line key={node.name} x1={startX} y1={NODE_Y} x2={node.x - 32} y2={NODE_Y} stroke="var(--line)" strokeWidth="4" />
          );
        })}
        <line x1="512" y1={NODE_Y} x2="548" y2={NODE_Y} stroke="var(--line)" strokeWidth="4" />

        {RELAY_NODES.map((node, index) => (
          <g
            key={node.name}
            ref={(element) => {
              nodeRefs.current[index] = element;
            }}
          >
            <circle cx={node.x} cy={NODE_Y} r="32" fill="var(--pan2)" stroke="var(--mut)" strokeWidth="3" />
            <text x={node.x} y={NODE_Y + 6} textAnchor="middle" className="lbl2">
              {node.name}
            </text>
          </g>
        ))}

        <text x={KRAS_X} y="228" textAnchor="middle" className="lbl2">
          {kras === 'on' ? 'GTP · ON' : 'GDP · OFF'}
        </text>
        <g ref={gapRef} opacity="0">
          <ellipse cx="0" cy="0" rx="24" ry="16" fill="var(--A)" />
          <text y="5" textAnchor="middle" className="lbl" style={{ fill: '#fff' }}>
            GAP
          </text>
        </g>

        <path d="M640 40 A150 150 0 0 0 640 300" fill="#c9b8f0" opacity=".6" />
        <text x="600" y="160" textAnchor="middle" className="lbl2">
          {labels.nucleus}
        </text>
        <text ref={divideRef} x="600" y="185" textAnchor="middle" className="lbl2 relay-divide" style={{ fill: 'var(--acc)' }}>
          {showDivide ? labels.divide : ''}
        </text>
        <circle ref={pulseRef} r="9" fill="#f2c200" opacity="0" />
      </svg>

      {!mode.stuck && (
        <div className="ctl">
          <button type="button" className="btn pri" onClick={() => controlsRef.current?.send()}>
            {labels.sendGrowthFactor}
          </button>
        </div>
      )}

      <div className="figs">
        <div>
          <b>{signals}</b>
          <span>{labels.signalsReceived}</span>
        </div>
        <div>
          <b>{orders}</b>
          <span>{labels.divideOrders}</span>
        </div>
        <div>
          <b>{krasStateText}</b>
          <span>{labels.krasState}</span>
        </div>
      </div>
      <p className="msg" aria-live="polite">{message}</p>
    </div>
  );
}
