import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { runInNewContext } from 'node:vm';
import { MOLECULES } from './molecules.ts';

type PrototypeAtom = [string, number, number, number, string];
type PrototypeBond = [number, number, number];

function loadPrototypeMolecules(): Record<string, { a: PrototypeAtom[]; b: PrototypeBond[] }> {
  const url = new URL('../../prototype/js/mols.js', import.meta.url);
  const context: { window: { MOLS?: Record<string, { a: PrototypeAtom[]; b: PrototypeBond[] }> } } = { window: {} };
  runInNewContext(readFileSync(fileURLToPath(url), 'utf8'), context);
  return context.window.MOLS ?? {};
}

/* -0 and 0 are the same position; JavaScript prints -0 as "0", so ignore the sign of zero. */
function withoutNegativeZero(values: unknown[]): unknown[] {
  return values.map((value) => (typeof value === 'number' ? value + 0 : value));
}

describe('molecule data', () => {
  const prototype = loadPrototypeMolecules();

  it('has the same molecules as the prototype', () => {
    expect(Object.keys(MOLECULES).sort()).toEqual(Object.keys(prototype).sort());
  });

  for (const [key, molecule] of Object.entries(MOLECULES)) {
    it(`${key}: same atoms and bonds as the prototype`, () => {
      const atoms = molecule.atoms.map((atom) => [atom.element, atom.x, atom.y, atom.z, atom.group]);
      const bonds = molecule.bonds.map((bond) => [bond.from, bond.to, bond.order]);
      expect(atoms.map(withoutNegativeZero)).toEqual(prototype[key].a.map(withoutNegativeZero));
      expect(bonds).toEqual(prototype[key].b);
    });

    it(`${key}: every bond joins two existing atoms`, () => {
      for (const bond of molecule.bonds) {
        expect(molecule.atoms[bond.from]).toBeDefined();
        expect(molecule.atoms[bond.to]).toBeDefined();
      }
    });
  }
});
