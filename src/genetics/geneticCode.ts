/*
 * The standard genetic code, as in the prototype's core.js.
 * Pure functions, no DOM: tested in geneticCode.test.ts.
 */

export type DnaBase = 'A' | 'T' | 'G' | 'C';
export type RnaBase = 'A' | 'U' | 'G' | 'C';
export type Base = DnaBase | RnaBase;

export type AminoAcid =
  | 'A' | 'R' | 'N' | 'D' | 'C' | 'E' | 'Q' | 'G' | 'H' | 'I'
  | 'L' | 'K' | 'M' | 'F' | 'P' | 'S' | 'T' | 'W' | 'Y' | 'V';

export const STOP = '*';

/* What a codon codes for: an amino acid (one-letter code) or the stop signal. */
export type CodonMeaning = AminoAcid | typeof STOP;

/*
 * The 64 codons in "TCAG" order: first letter changes slowest, third letter fastest.
 * TTT TTC TTA TTG TCT … GGG. Character i is what codon i codes for.
 */
const TABLE_ORDER = 'TCAG';
const CODE_TABLE = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';

/* Three-letter abbreviations, the same in French and English. Full names are content. */
export const AMINO_ACID_ABBREVIATIONS: Record<AminoAcid, string> = {
  A: 'Ala',
  R: 'Arg',
  N: 'Asn',
  D: 'Asp',
  C: 'Cys',
  E: 'Glu',
  Q: 'Gln',
  G: 'Gly',
  H: 'His',
  I: 'Ile',
  L: 'Leu',
  K: 'Lys',
  M: 'Met',
  F: 'Phe',
  P: 'Pro',
  S: 'Ser',
  T: 'Thr',
  W: 'Trp',
  Y: 'Tyr',
  V: 'Val',
};

export const DNA_COMPLEMENT: Record<DnaBase, DnaBase> = {
  A: 'T',
  T: 'A',
  G: 'C',
  C: 'G',
};

/* Real start of the human KRAS coding sequence, codons 1 to 13. */
export const KRAS_CODONS_1_TO_13 = [
  'ATG', 'ACT', 'GAA', 'TAT', 'AAA', 'CTT', 'GTG', 'GTA', 'GTT', 'GGA', 'GCT', 'GGT', 'GGC',
];

export function toRna(dna: string): string {
  return dna.replace(/T/g, 'U');
}

export function toDna(rna: string): string {
  return rna.replace(/U/g, 'T');
}

/* Accepts a DNA codon (ATG) or an RNA codon (AUG). Throws on anything else. */
export function translateCodon(codon: string): CodonMeaning {
  const dna = toDna(codon.toUpperCase());
  if (!/^[TCAG]{3}$/.test(dna)) {
    throw new Error(`Not a codon: "${codon}"`);
  }

  const first = TABLE_ORDER.indexOf(dna[0]);
  const second = TABLE_ORDER.indexOf(dna[1]);
  const third = TABLE_ORDER.indexOf(dna[2]);
  const index = first * 16 + second * 4 + third;
  return CODE_TABLE[index] as CodonMeaning;
}

/* One-letter protein sequence for a list of codons, for example "MTEYK…". */
export function translateCodons(codons: string[]): string {
  return codons.map(translateCodon).join('');
}

/* All 64 codons, in TCAG order, written in RNA letters. */
export function allRnaCodons(): string[] {
  const rnaOrder = toRna(TABLE_ORDER);
  const codons: string[] = [];
  for (const first of rnaOrder) {
    for (const second of rnaOrder) {
      for (const third of rnaOrder) {
        codons.push(first + second + third);
      }
    }
  }
  return codons;
}
