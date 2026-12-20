import * as THREE from 'three';
import type { SceneBag } from '../animation/sceneBag.ts';
import { reduceMotion } from '../animation/reducedMotion.ts';
import type { ViewerHandle } from './viewer.ts';
import { plasticMaterial } from './shapes.ts';

/*
 * A protein as a chain of beads, one per amino acid, port of the prototype's
 * buildChain(). A simplified model: orange beads are hydrophobic, blue ones
 * hydrophilic. morph() moves the beads between three shapes; the links follow
 * the beads on every frame.
 *
 * pattern: one letter per bead, "H" hydrophobic, "P" hydrophilic (polar).
 */

export type ChainShape = 'line' | 'helix' | 'globule';

export interface BuiltChain {
  morph: (shape: ChainShape, bag: SceneBag) => void;
}

const HYDROPHOBIC_COLOR = '#e07a00';
const HYDROPHILIC_COLOR = '#1c7ed6';
const LINK_COLOR = '#9aa1b8';

/* Whole-chain zoom for each shape, so the compact shapes are not tiny. */
const ZOOM: Record<ChainShape, number> = { line: 1, helix: 1.45, globule: 2.4 };

export function buildChain(viewer: ViewerHandle, pattern: string): BuiltChain {
  viewer.clear();
  const types = pattern.split('');
  const shapes: Record<ChainShape, THREE.Vector3[]> = {
    line: types.map((_, index) => linePosition(index, types.length)),
    helix: types.map((_, index) => helixPosition(index, types.length)),
    globule: types.map((type, index) => globulePosition(index, types.length, type === 'H')),
  };

  const beads = types.map((type, index) => {
    const color = type === 'H' ? HYDROPHOBIC_COLOR : HYDROPHILIC_COLOR;
    const bead = new THREE.Mesh(new THREE.SphereGeometry(0.42, 20, 14), plasticMaterial(color));
    bead.position.copy(shapes.line[index]);
    viewer.root.add(bead);
    return bead;
  });

  // A unit-height cylinder per link; syncLinks() stretches and turns it between two beads.
  const links = beads.slice(1).map(() => {
    const link = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 1, 8), plasticMaterial(LINK_COLOR));
    viewer.root.add(link);
    return link;
  });

  const up = new THREE.Vector3(0, 1, 0);
  function syncLinks(): void {
    links.forEach((link, index) => {
      const start = beads[index].position;
      const end = beads[index + 1].position;
      const direction = new THREE.Vector3().subVectors(end, start);
      link.position.copy(start).addScaledVector(direction, 0.5);
      link.scale.set(1, direction.length(), 1);
      link.quaternion.setFromUnitVectors(up, direction.normalize());
    });
  }

  syncLinks();
  viewer.onFrame.push(syncLinks);
  viewer.fit(types.length * 0.55);

  function morph(shape: ChainShape, bag: SceneBag): void {
    const zoom = ZOOM[shape];
    bag.to(viewer.root.scale, { x: zoom, y: zoom, z: zoom, duration: reduceMotion ? 0 : 1.6, ease: 'power2.inOut' });
    beads.forEach((bead, index) => {
      const target = shapes[shape][index];
      bag.to(bead.position, {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: reduceMotion ? 0 : 1.6,
        delay: reduceMotion ? 0 : index * 0.02,
        ease: 'power2.inOut',
      });
    });
  }

  return { morph };
}

/* Stretched, with a slight wave. */
function linePosition(index: number, count: number): THREE.Vector3 {
  return new THREE.Vector3((index - count / 2) * 1.05, Math.sin(index * 0.9) * 0.35, 0);
}

/* An alpha-helix-like spring: 100° per bead, so 3.6 beads per turn. */
function helixPosition(index: number, count: number): THREE.Vector3 {
  const angle = (index * 100 * Math.PI) / 180;
  return new THREE.Vector3(1.6 * Math.cos(angle), (index - count / 2) * 0.38, 1.6 * Math.sin(angle));
}

/* A ball: hydrophobic beads on an inner sphere, hydrophilic ones on the outer surface. */
function globulePosition(index: number, count: number, hydrophobic: boolean): THREE.Vector3 {
  const longitude = index * 1.15;
  const latitude = -1.25 + (2.5 * index) / (count - 1);
  const radius = hydrophobic ? 1.35 : 2.7;
  return new THREE.Vector3(
    radius * Math.cos(latitude) * Math.cos(longitude),
    radius * Math.sin(latitude),
    radius * Math.cos(latitude) * Math.sin(longitude),
  );
}
