import { describe, expect, it } from 'vitest';
import {
  AMINO_ACID_ABBREVIATIONS,
  KRAS_CODONS_1_TO_13,
  STOP,
  allRnaCodons,
  toRna,
  translateCodon,
  translateCodons,
} from './geneticCode.ts';

describe('translateCodon', () => {
  it('reads AUG as methionine, the start codon', () => {
    expect(translateCodon('AUG')).toBe('M');
    expect(translateCodon('ATG')).toBe('M');
  });

  it('reads the three stop codons', () => {
    expect(translateCodon('UAA')).toBe(STOP);
    expect(translateCodon('UAG')).toBe(STOP);
    expect(translateCodon('UGA')).toBe(STOP);
  });

  it('gives glycine for the four GG_ codons', () => {
    for (const codon of ['GGU', 'GGC', 'GGA', 'GGG']) {
      expect(translateCodon(codon)).toBe('G');
    }
  });

  it('gives valine for GUU (the G12V codon)', () => {
    expect(translateCodon('GTT')).toBe('V');
  });

  it('rejects anything that is not a codon', () => {
    expect(() => translateCodon('AU')).toThrow();
    expect(() => translateCodon('AXG')).toThrow();
  });
});

describe('the whole code', () => {
  const codons = allRnaCodons();
  const meanings = codons.map(translateCodon);

  it('has 64 different codons', () => {
    expect(new Set(codons).size).toBe(64);
  });

  it('has 61 codons for amino acids and 3 stops', () => {
    const stops = meanings.filter((meaning) => meaning === STOP);
    expect(stops).toHaveLength(3);
    expect(meanings.length - stops.length).toBe(61);
  });

  it('codes for exactly the 20 amino acids', () => {
    const aminoAcids = new Set(meanings.filter((meaning) => meaning !== STOP));
    expect(aminoAcids.size).toBe(20);
    expect([...aminoAcids].sort()).toEqual(Object.keys(AMINO_ACID_ABBREVIATIONS).sort());
  });
});

describe('KRAS', () => {
  // Same as the start of the UniProt P01116 sequence (MTEYKLVVVGAGG…), checked in phase 3.
  it('starts with Met-Thr-Glu-Tyr-Lys-Leu-Val-Val-Val-Gly-Ala-Gly-Gly, as lesson 5 says', () => {
    expect(translateCodons(KRAS_CODONS_1_TO_13)).toBe('MTEYKLVVVGAGG');
  });

  it('has GGT at codon 12, a glycine', () => {
    expect(KRAS_CODONS_1_TO_13[11]).toBe('GGT');
    expect(translateCodon(KRAS_CODONS_1_TO_13[11])).toBe('G');
  });

  it('becomes RNA by replacing T with U', () => {
    expect(toRna(KRAS_CODONS_1_TO_13.join(''))).not.toContain('T');
    expect(toRna('ATG')).toBe('AUG');
  });
});
