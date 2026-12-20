import * as THREE from 'three';
import { gsap } from 'gsap';
import { reduceMotion } from '../animation/reducedMotion.ts';
import { DNA_COMPLEMENT, type DnaBase } from '../genetics/geneticCode.ts';
import type { ViewerHandle } from './viewer.ts';
import { cylinderBetween, plasticMaterial } from './shapes.ts';

/*
 * Procedural B-DNA, port of the prototype's buildHelix().
 * Drawn to scale (1 unit = 1/3 nm): 0.34 nm rise per base pair, radius 1 nm
 * (2 nm wide), 10 base pairs per turn, so 3.4 nm per turn (OpenStax, Alberts).
 * The prototype used 10.5; changed with the lesson 4 text (approved in phase 2).
 * The angular offset between the two strands makes the major and minor grooves.
 *
 * The helix is built once per lesson, so call this through bag.untracked(): its
 * short intro animation must finish even if the learner leaves the step early,
 * instead of leaving rungs half-grown for good.
 */

const SCALE = 3;
const RISE = 0.34 * SCALE;
const RADIUS = 1.0 * SCALE;
const PAIRS_PER_TURN = 10;
const TURN_PER_PAIR = (2 * Math.PI) / PAIRS_PER_TURN;
const GROOVE_OFFSET = 2.3;

const BASE_HEX: Record<DnaBase, string> = {
  A: '#1f9a57',
  T: '#e07a00',
  G: '#7a4cc2',
  C: '#1c7ed6',
};

const STRAND_1_COLOR = '#2b3a6e';
const STRAND_2_COLOR = '#7a86b8';
const PHOSPHATE_COLOR = '#f08c00';

export function buildHelix(viewer: ViewerHandle, sequence: string): void {
  viewer.clear();
  const bases = sequence.split('') as DnaBase[];
  const height = (bases.length - 1) * RISE;

  viewer.root.add(strandTube(bases.length, height, 0, STRAND_1_COLOR));
  viewer.root.add(strandTube(bases.length, height, GROOVE_OFFSET, STRAND_2_COLOR));

  const rungs: THREE.Mesh[] = [];
  bases.forEach((base, index) => {
    const y = index * RISE - height / 2;
    const angle1 = index * TURN_PER_PAIR;
    const angle2 = angle1 + GROOVE_OFFSET;
    const point1 = new THREE.Vector3(RADIUS * Math.cos(angle1), y, RADIUS * Math.sin(angle1));
    const point2 = new THREE.Vector3(RADIUS * Math.cos(angle2), y, RADIUS * Math.sin(angle2));
    const middle = point1.clone().lerp(point2, 0.5);

    // Each base reaches almost to the middle, leaving a small gap between the pair.
    const half1 = cylinderBetween(point1, middle.clone().lerp(point1, 0.06), 0.22, BASE_HEX[base]);
    const half2 = cylinderBetween(point2, middle.clone().lerp(point2, 0.06), 0.22, BASE_HEX[DNA_COMPLEMENT[base]]);

    for (const point of [point1, point2]) {
      const phosphate = new THREE.Mesh(new THREE.SphereGeometry(0.42, 16, 12), plasticMaterial(PHOSPHATE_COLOR));
      phosphate.position.copy(point);
      viewer.root.add(phosphate);
    }

    viewer.root.add(half1, half2);
    rungs.push(half1, half2);
  });

  viewer.fit(height / 2 + 2);
  viewer.camera.position.set(0, 0, viewer.camera.position.z);
  viewer.root.rotation.z = 0.12;

  if (!reduceMotion) {
    rungs.forEach((rung, index) => {
      rung.scale.set(0.001, 0.001, 0.001);
      gsap.to(rung.scale, { x: 1, y: 1, z: 1, duration: 0.4, delay: 0.3 + index * 0.025, ease: 'back.out(2)' });
    });
  }
}

function strandTube(pairCount: number, height: number, angleOffset: number, color: string): THREE.Mesh {
  const points: THREE.Vector3[] = [];
  for (let t = 0; t <= pairCount - 1; t += 0.25) {
    const angle = t * TURN_PER_PAIR + angleOffset;
    points.push(new THREE.Vector3(RADIUS * Math.cos(angle), t * RISE - height / 2, RADIUS * Math.sin(angle)));
  }
  const curve = new THREE.CatmullRomCurve3(points);
  return new THREE.Mesh(new THREE.TubeGeometry(curve, 240, 0.28, 10, false), plasticMaterial(color));
}
