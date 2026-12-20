import { describe, expect, it } from 'vitest';
import { classifySubstitution, proteinChangeName } from './mutations.ts';

/* The examples are the ones the prototype's lesson 7 shows. */
describe('classifySubstitution', () => {
  it('says "none" when the codon is unchanged', () => {
    expect(classifySubstitution('GGT', 'GGT')).toBe('none');
  });

  it('finds a silent mutation: GGT → GGC is still glycine', () => {
    expect(classifySubstitution('GGT', 'GGC')).toBe('silent');
  });

  it('finds a missense mutation: GGT → GTT, glycine → valine', () => {
    expect(classifySubstitution('GGT', 'GTT')).toBe('missense');
  });

  it('finds a nonsense mutation: TAT → TAA at codon 4 becomes a stop', () => {
    expect(classifySubstitution('TAT', 'TAA')).toBe('nonsense');
  });

  it('accepts RNA letters too', () => {
    expect(classifySubstitution('GGU', 'GUU')).toBe('missense');
  });
});

describe('proteinChangeName', () => {
  it('names the KRAS hotspot mutations', () => {
    expect(proteinChangeName('GGT', 'GTT', 12)).toBe('G12V');
    expect(proteinChangeName('GGT', 'GAT', 12)).toBe('G12D');
    expect(proteinChangeName('GGT', 'TGT', 12)).toBe('G12C');
  });

  it('writes a stop as *', () => {
    expect(proteinChangeName('GGT', 'TGA', 12)).toBe('G12*');
  });
});
