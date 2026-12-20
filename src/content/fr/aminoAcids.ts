import type { CodonMeaning } from '../../genetics/geneticCode.ts';

/*
 * French names of the 20 amino acids and of the stop signal, from the prototype's
 * core.js. Three-letter abbreviations (Gly, Val…) are language-neutral and live in
 * src/genetics/geneticCode.ts.
 */
export const AMINO_ACID_NAMES_FR: Record<CodonMeaning, string> = {
  A: 'alanine',
  R: 'arginine',
  N: 'asparagine',
  D: 'acide aspartique',
  C: 'cystéine',
  E: 'acide glutamique',
  Q: 'glutamine',
  G: 'glycine',
  H: 'histidine',
  I: 'isoleucine',
  L: 'leucine',
  K: 'lysine',
  M: 'méthionine',
  F: 'phénylalanine',
  P: 'proline',
  S: 'sérine',
  T: 'thréonine',
  W: 'tryptophane',
  Y: 'tyrosine',
  V: 'valine',
  '*': 'codon stop',
};
