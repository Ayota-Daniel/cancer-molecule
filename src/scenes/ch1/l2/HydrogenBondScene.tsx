import { useRef } from 'react';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { randomBetween } from '../../shared/random.ts';
import { SVG_NAMESPACE } from '../../shared/colors.ts';

/*
 * Lesson 2, step 5: water molecules drift; a dashed line appears whenever a
 * hydrogen comes close to another molecule's oxygen. Below, two bars compare the
 * strength of a covalent bond and a hydrogen bond (order of magnitude).
 * Molecules and lines are drawn imperatively, every frame, inside empty groups.
 */

export type HydrogenBondLabels = {
  ariaLabel: string;
  strengthTitle: string;
  covalent: string;
  hydrogen: string;
};

interface WaterMolecule {
  x: number;
  y: number;
  angle: number;
  vx: number;
  vy: number;
  spin: number;
  oxygen: SVGCircleElement;
  hydrogen1: SVGCircleElement;
  hydrogen2: SVGCircleElement;
}

/* Distance (SVG units) under which a hydrogen and an oxygen show a hydrogen bond. */
const BOND_DISTANCE = 62;

export function HydrogenBondScene({ active, stepKey, labels }: SceneProps<object, HydrogenBondLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const bondsLayerRef = useRef<SVGGElement>(null);
  const moleculesLayerRef = useRef<SVGGElement>(null);
  const covalentBarRef = useRef<HTMLSpanElement>(null);
  const hydrogenBarRef = useRef<HTMLSpanElement>(null);

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const bondsLayer = bondsLayerRef.current!;
    const molecules = createMolecules(moleculesLayerRef.current!);

    function step(): void {
      let lines = '';
      molecules.forEach((molecule, index) => {
        if (!reduceMotion) {
          drift(molecule);
        }
        const hydrogens = hydrogenPositions(molecule);
        placeMolecule(molecule, hydrogens);

        molecules.forEach((other, otherIndex) => {
          if (index === otherIndex) {
            return;
          }
          for (const [hx, hy] of hydrogens) {
            const distance = Math.hypot(other.x - hx, other.y - hy);
            if (distance < BOND_DISTANCE) {
              const opacity = (1 - distance / BOND_DISTANCE).toFixed(2);
              lines += `<line x1="${hx.toFixed(1)}" y1="${hy.toFixed(1)}" x2="${other.x.toFixed(1)}" y2="${other.y.toFixed(1)}" stroke="var(--co)" stroke-width="2.5" stroke-dasharray="4 4" opacity="${opacity}"/>`;
            }
          }
        });
      });
      bondsLayer.innerHTML = lines;
    }

    step();
    bag.tick(step);
    bag.fromTo(covalentBarRef.current, { width: '0%' }, { width: '100%', duration: 1, ease: 'power2.out' });
    bag.fromTo(hydrogenBarRef.current, { width: '0%' }, { width: '5%', duration: 1, delay: 0.4, ease: 'power2.out' });
  });

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 300" role="img" aria-label={labels.ariaLabel}>
        <g ref={bondsLayerRef} />
        <g ref={moleculesLayerRef} />
      </svg>

      <div style={{ marginTop: 10 }}>
        <div className="cap">{labels.strengthTitle}</div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '110px minmax(0,1fr)',
            gap: '6px 10px',
            alignItems: 'center',
            marginTop: 6,
            fontSize: 15,
          }}
        >
          <span>{labels.covalent}</span>
          <span ref={covalentBarRef} style={{ height: 16, borderRadius: 8, background: 'var(--co)' }} />
          <span>{labels.hydrogen}</span>
          <span ref={hydrogenBarRef} style={{ height: 16, borderRadius: 8, background: 'var(--acc)' }} />
        </div>
      </div>
    </div>
  );
}

/* 18 water molecules on a loose grid, with random orientation and speed. */
function createMolecules(layer: SVGGElement): WaterMolecule[] {
  layer.replaceChildren();
  const molecules: WaterMolecule[] = [];

  for (let row = 0; row < 3; row++) {
    for (let column = 0; column < 6; column++) {
      const group = document.createElementNS(SVG_NAMESPACE, 'g');
      group.innerHTML =
        '<circle r="15" fill="#e03131"/>' +
        '<circle r="9" fill="#eef0f4" stroke="#8b93ad"/>' +
        '<circle r="9" fill="#eef0f4" stroke="#8b93ad"/>';
      layer.appendChild(group);
      const [oxygen, hydrogen1, hydrogen2] = Array.from(group.children) as SVGCircleElement[];

      molecules.push({
        x: 60 + column * 104 + (row % 2) * 40,
        y: 60 + row * 90,
        angle: randomBetween(0, 6.28),
        vx: randomBetween(-0.4, 0.4),
        vy: randomBetween(-0.4, 0.4),
        spin: randomBetween(-0.02, 0.02),
        oxygen,
        hydrogen1,
        hydrogen2,
      });
    }
  }
  return molecules;
}

/* Random walk with friction, kept inside the box. */
function drift(molecule: WaterMolecule): void {
  molecule.vx += randomBetween(-0.08, 0.08);
  molecule.vy += randomBetween(-0.08, 0.08);
  molecule.spin += randomBetween(-0.004, 0.004);
  molecule.vx *= 0.96;
  molecule.vy *= 0.96;
  molecule.spin *= 0.97;
  molecule.x = Math.min(620, Math.max(20, molecule.x + molecule.vx));
  molecule.y = Math.min(280, Math.max(20, molecule.y + molecule.vy));
  molecule.angle += molecule.spin;
}

/* The two hydrogens sit 22 units from the oxygen, ±52° around the molecule's angle. */
function hydrogenPositions(molecule: WaterMolecule): Array<[number, number]> {
  return [52, -52].map((degrees) => {
    const angle = molecule.angle + (degrees * Math.PI) / 180;
    return [molecule.x + 22 * Math.cos(angle), molecule.y + 22 * Math.sin(angle)];
  });
}

function placeMolecule(molecule: WaterMolecule, hydrogens: Array<[number, number]>): void {
  molecule.oxygen.setAttribute('cx', String(molecule.x));
  molecule.oxygen.setAttribute('cy', String(molecule.y));
  molecule.hydrogen1.setAttribute('cx', String(hydrogens[0][0]));
  molecule.hydrogen1.setAttribute('cy', String(hydrogens[0][1]));
  molecule.hydrogen2.setAttribute('cx', String(hydrogens[1][0]));
  molecule.hydrogen2.setAttribute('cy', String(hydrogens[1][1]));
}
