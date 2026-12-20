import * as THREE from 'three';
import type { SceneBag } from '../animation/sceneBag.ts';
import { reduceMotion } from '../animation/reducedMotion.ts';
import type { ChemicalElement, MoleculeData } from './molecules.ts';
import type { ViewerHandle } from './viewer.ts';
import { cylinderBetween, plasticMaterial } from './shapes.ts';

/*
 * Ball-and-stick molecule, port of the prototype's buildMol().
 * Colours: carbon dark grey, hydrogen white, oxygen red, nitrogen blue, phosphorus orange, sulphur yellow.
 */

const ATOM_STYLE: Record<ChemicalElement, { color: string; radius: number }> = {
  H: { color: '#eef0f4', radius: 0.25 },
  C: { color: '#4a5068', radius: 0.4 },
  O: { color: '#e03131', radius: 0.4 },
  N: { color: '#2f74e0', radius: 0.4 },
  P: { color: '#f08c00', radius: 0.46 },
  S: { color: '#f2c200', radius: 0.46 },
};

const BOND_COLOR = '#9aa1b8';

interface AtomMesh {
  mesh: THREE.Mesh<THREE.SphereGeometry, THREE.MeshStandardMaterial>;
  group: string;
  color: string;
}

interface BondMesh {
  mesh: THREE.Mesh;
  groups: [string, string];
}

export interface BuiltMolecule {
  /* Dims every atom outside `group` (null = show all); paints the group in `color` if given. */
  highlight: (group: string | null, color: string | null) => void;
}

/* Builds the molecule in the viewer, replacing what was there. Animations go through the bag. */
export function buildMolecule(viewer: ViewerHandle, data: MoleculeData, bag: SceneBag): BuiltMolecule {
  viewer.clear();

  const atoms: AtomMesh[] = [];
  const bonds: BondMesh[] = [];
  let radius = 1;

  for (const atom of data.atoms) {
    const style = ATOM_STYLE[atom.element];
    const mesh = new THREE.Mesh(new THREE.SphereGeometry(style.radius, 28, 20), plasticMaterial(style.color));
    mesh.position.set(atom.x, atom.y, atom.z);
    viewer.root.add(mesh);
    atoms.push({ mesh, group: atom.group, color: style.color });
    radius = Math.max(radius, Math.hypot(atom.x, atom.y, atom.z) + 0.8);
  }

  for (const bond of data.bonds) {
    const start = atoms[bond.from].mesh.position;
    const end = atoms[bond.to].mesh.position;
    const groups: [string, string] = [atoms[bond.from].group, atoms[bond.to].group];

    // A double bond is two thinner sticks side by side.
    const offsets = bond.order === 2 ? [-0.09, 0.09] : [0];
    const stickRadius = bond.order === 2 ? 0.07 : 0.1;
    const side = sideDirection(start, end);

    for (const offset of offsets) {
      const shift = side.clone().multiplyScalar(offset);
      const mesh = cylinderBetween(start.clone().add(shift), end.clone().add(shift), stickRadius, BOND_COLOR);
      viewer.root.add(mesh);
      bonds.push({ mesh, groups });
    }
  }

  viewer.fit(radius);

  if (!reduceMotion) {
    const meshes = [...atoms.map((atom) => atom.mesh), ...bonds.map((bond) => bond.mesh)];
    meshes.forEach((mesh, index) => {
      mesh.scale.setScalar(0.001);
      bag.to(mesh.scale, { x: 1, y: 1, z: 1, duration: 0.55, delay: index * 0.012, ease: 'back.out(2)' });
    });
    viewer.root.rotation.y = -1.2;
    bag.to(viewer.root.rotation, { y: 0, duration: 1.4, ease: 'power3.out' });
  }

  function paint(mesh: THREE.Mesh, color: string, opacity: number): void {
    const material = mesh.material as THREE.MeshStandardMaterial;
    const target = new THREE.Color(color);
    bag.to(material.color, { r: target.r, g: target.g, b: target.b, duration: 0.5 });
    bag.to(material, { opacity, duration: 0.5 });
  }

  function highlight(group: string | null, color: string | null): void {
    for (const atom of atoms) {
      const inside = group === null || atom.group === group;
      const useGroupColor = inside && group !== null && color !== null;
      paint(atom.mesh, useGroupColor ? color : atom.color, inside ? 1 : 0.14);
    }
    for (const bond of bonds) {
      const inside = group === null || bond.groups.every((bondGroup) => bondGroup === group);
      paint(bond.mesh, BOND_COLOR, inside ? 1 : 0.1);
    }
  }

  return { highlight };
}

/* A direction perpendicular to the bond, to place the two sticks of a double bond. */
function sideDirection(start: THREE.Vector3, end: THREE.Vector3): THREE.Vector3 {
  const side = new THREE.Vector3().subVectors(end, start).cross(new THREE.Vector3(0, 0, 1));
  if (side.length() < 1e-3) {
    return new THREE.Vector3(1, 0, 0);
  }
  return side.normalize();
}
