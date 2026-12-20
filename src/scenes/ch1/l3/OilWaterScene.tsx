import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { randomBetween } from '../../shared/random.ts';

/*
 * Lesson 3, step 2: the hydrophobic effect. Hydrophilic particles (blue) wander;
 * hydrophobic ones (orange) drift towards their nearest orange neighbours and clump.
 * A toy model of the effect, not a physical simulation.
 */

export type OilWaterLabels = {
  ariaLabel: string;
  mix: string;
  hydrophilic: string;
  hydrophobic: string;
};

const PARTICLE_COUNT = 44;

/* Every other particle is hydrophobic. */
const IS_HYDROPHOBIC = Array.from({ length: PARTICLE_COUNT }, (_, index) => index % 2 === 0);

interface Particle {
  hydrophobic: boolean;
  x: number;
  y: number;
}

interface OilWaterControls {
  mix: () => void;
}

export function OilWaterScene({ active, stepKey, labels }: SceneProps<object, OilWaterLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const particlesRef = useRef<SVGGElement>(null);
  const controlsRef = useRef<OilWaterControls | null>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const dots = Array.from(particlesRef.current!.children);
    const particles: Particle[] = IS_HYDROPHOBIC.map((hydrophobic) => ({ hydrophobic, x: 0, y: 0 }));
    const hydrophobicParticles = particles.filter((particle) => particle.hydrophobic);

    function scatter(): void {
      for (const particle of particles) {
        particle.x = randomBetween(30, 610);
        particle.y = randomBetween(30, 290);
      }
    }

    /* Each hydrophobic particle is pulled towards its 4 nearest hydrophobic neighbours, but not onto them. */
    function clump(particle: Particle): void {
      const neighbours = hydrophobicParticles
        .filter((other) => other !== particle)
        .sort((a, b) => distance(a, particle) - distance(b, particle))
        .slice(0, 4);

      for (const other of neighbours) {
        const gap = distance(other, particle) || 1;
        const pull = gap > 23 ? 0.012 : -0.05;
        particle.x += (other.x - particle.x) * pull;
        particle.y += (other.y - particle.y) * pull;
      }
    }

    function step(): void {
      particles.forEach((particle, index) => {
        if (!reduceMotion) {
          particle.x += randomBetween(-1.6, 1.6);
          particle.y += randomBetween(-1.6, 1.6);
          if (particle.hydrophobic) {
            clump(particle);
          }
        }
        particle.x = Math.min(615, Math.max(25, particle.x));
        particle.y = Math.min(295, Math.max(25, particle.y));
        dots[index].setAttribute('cx', particle.x.toFixed(1));
        dots[index].setAttribute('cy', particle.y.toFixed(1));
      });
    }

    function mix(): void {
      scatter();
      bag.fromTo(
        dots,
        { scale: 0.3, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.5, stagger: 0.005, ease: 'back.out(3)' },
      );
    }

    scatter();
    bag.tick(step);
    controlsRef.current = { mix };

    return () => {
      controlsRef.current = null;
    };
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 320" role="img" aria-label={labels.ariaLabel}>
        <rect x="10" y="10" width="620" height="300" rx="18" fill="var(--water)" />
        <g ref={particlesRef}>
          {IS_HYDROPHOBIC.map((hydrophobic, index) => (
            <circle key={index} r={hydrophobic ? 11 : 8} fill={hydrophobic ? 'var(--T)' : 'var(--C)'} />
          ))}
        </g>
      </svg>

      <div className="ctl">
        <button type="button" className="btn pri" onClick={() => controlsRef.current?.mix()}>
          {labels.mix}
        </button>
        <span className="cap" style={{ margin: 0 }}>
          <span style={{ color: 'var(--C)' }}>●</span> {labels.hydrophilic} ·{' '}
          <span style={{ color: 'var(--T)' }}>●</span> {labels.hydrophobic}
        </span>
      </div>
    </div>
  );
}

function distance(a: Particle, b: Particle): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}
