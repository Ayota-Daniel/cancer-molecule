import { STOP, translateCodon } from './geneticCode.ts';

/*
 * Effect of a single-codon substitution, as the prototype's lesson 7 classifies it:
 * - none: the codon did not change;
 * - silent: different codon, same amino acid;
 * - nonsense: the new codon is a stop codon;
 * - missense: a different amino acid.
 */
export type SubstitutionEffect = 'none' | 'silent' | 'missense' | 'nonsense';

export function classifySubstitution(originalCodon: string, mutatedCodon: string): SubstitutionEffect {
  if (originalCodon === mutatedCodon) {
    return 'none';
  }

  const before = translateCodon(originalCodon);
  const after = translateCodon(mutatedCodon);
  if (after === before) {
    return 'silent';
  }
  if (after === STOP) {
    return 'nonsense';
  }
  return 'missense';
}

/*
 * Protein-level name of a substitution: amino acid before, position, amino acid after.
 * Example: codon 12 of KRAS, GGT → GTT, gives "G12V". A stop is written "*" (G12*).
 */
export function proteinChangeName(originalCodon: string, mutatedCodon: string, position: number): string {
  const before = translateCodon(originalCodon);
  const after = translateCodon(mutatedCodon);
  return `${before}${position}${after}`;
}
