import { useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';

/*
 * Lesson 5, step 3: splicing. The introns loop out and leave, the exons join,
 * then a cap and a poly-A tail are added.
 */

export type SplicingLabels = {
  ariaLabel: string;
  exon: (number: number) => string;
  preMessenger: string;
  intronsLoop: string;
  intronsCut: string;
  ready: string;
  replay: string;
};

const EXONS = [
  { x: 40, width: 90 },
  { x: 240, width: 80 },
  { x: 470, width: 110 },
];

const INTRON_FLAT = ['M130 153 Q185 153 240 153', 'M320 153 Q395 153 470 153'];
const INTRON_LOOP = ['M130 153 Q185 20 240 153', 'M320 153 Q395 20 470 153'];
const EXON_LABEL_X = [85, 280, 525];

interface SplicingControls {
  play: () => void;
}

export function SplicingScene({ active, stepKey, labels }: SceneProps<object, SplicingLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const capRef = useRef<SVGCircleElement>(null);
  const tailRef = useRef<SVGTextElement>(null);
  const controlsRef = useRef<SplicingControls | null>(null);
  const [message, setMessage] = useState('');

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const root = rootRef.current!;
    const exons = Array.from(root.querySelectorAll('.splice-exon'));
    const introns = Array.from(root.querySelectorAll<SVGPathElement>('.splice-intron'));
    const exonLabels = Array.from(root.querySelectorAll('.splice-label'));
    const cap = capRef.current!;
    const tail = tailRef.current!;
    const say = (text: string) => () => setMessage(text);

    function play(): void {
      bag.kill();
      gsap.set(exons, { x: 0 });
      gsap.set(exonLabels, { x: 0 });
      gsap.set(introns, { opacity: 1, y: 0 });
      introns.forEach((intron, index) => intron.setAttribute('d', INTRON_FLAT[index]));
      gsap.set([cap, tail], { opacity: 0 });

      const timeline = bag.timeline({ delay: 0.5 });
      timeline
        .add(say(labels.preMessenger))
        .to(introns[0], { attr: { d: INTRON_LOOP[0] }, duration: 0.8, ease: 'power2.inOut' }, '+=0.6')
        .to(introns[1], { attr: { d: INTRON_LOOP[1] }, duration: 0.8, ease: 'power2.inOut' }, '<')
        .add(say(labels.intronsLoop))
        .to(introns, { y: -60, opacity: 0, duration: 0.7, ease: 'power1.in' }, '+=0.4')
        .add(say(labels.intronsCut))
        .to([exons[1], exonLabels[1]], { x: -110, duration: 0.7, ease: 'back.out(1.5)' })
        .to([exons[2], exonLabels[2]], { x: -260, duration: 0.7, ease: 'back.out(1.5)' }, '<0.1')
        .to(cap, { opacity: 1, duration: 0.4 })
        .fromTo(cap, { scale: 0, transformOrigin: '50% 50%' }, { scale: 1, duration: 0.5, ease: 'back.out(3)' }, '<')
        .to(tail, { opacity: 1, x: -260, duration: 0.6 })
        .add(say(labels.ready));

      if (reduceMotion) {
        timeline.progress(1);
      }
    }

    controlsRef.current = { play };
    play();

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 260" role="img" aria-label={labels.ariaLabel}>
        {EXONS.map((exon, index) => (
          <rect key={`exon-${index}`} className="splice-exon" x={exon.x} y="140" width={exon.width} height="26" rx="6" fill="var(--co)" />
        ))}
        {INTRON_FLAT.map((d, index) => (
          <path key={`intron-${index}`} className="splice-intron" d={d} fill="none" stroke="var(--mut)" strokeWidth="5" />
        ))}
        <circle ref={capRef} cx="30" cy="153" r="13" fill="var(--acc)" opacity="0" />
        <text ref={tailRef} x="585" y="160" className="lbl2" opacity="0" style={{ fill: 'var(--T)' }}>
          AAAAAAA
        </text>
        {EXON_LABEL_X.map((x, index) => (
          <text key={`label-${index}`} className="splice-label lbl2" x={x} y="200" textAnchor="middle">
            {labels.exon(index + 1)}
          </text>
        ))}
        <text x="320" y="245" textAnchor="middle" className="lbl2">
          {message}
        </text>
      </svg>
      {/* The message above is drawn inside the image; this copy is for screen readers. */}
      <p className="sr-only" aria-live="polite">
        {message}
      </p>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.play()}>
          {labels.replay}
        </button>
      </div>
    </div>
  );
}
