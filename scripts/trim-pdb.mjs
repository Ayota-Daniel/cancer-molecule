/*
 * Keeps what the course displays from a PDB file downloaded from files.rcsb.org:
 * the header and title, the secondary-structure records (HELIX, SHEET) used for
 * the ribbon, and the atoms of chain A without water molecules. Coordinates are
 * copied unchanged.
 * Usage: node scripts/trim-pdb.mjs <input.pdb> <output.pdb>
 */
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output] = process.argv.slice(2);
const KEPT_RECORDS = ['HEADER', 'TITLE ', 'HELIX ', 'SHEET '];

const kept = readFileSync(input, 'utf8')
  .split('\n')
  .filter((line) => {
    const record = line.slice(0, 6);
    if (KEPT_RECORDS.includes(record)) {
      return true;
    }
    if (record !== 'ATOM  ' && record !== 'HETATM') {
      return false;
    }
    const residueName = line.slice(17, 20);
    const chain = line.slice(21, 22);
    return chain === 'A' && residueName !== 'HOH';
  });

writeFileSync(output, `${kept.join('\n')}\nEND\n`);
console.log(`${input}: ${kept.length} lines kept`);
