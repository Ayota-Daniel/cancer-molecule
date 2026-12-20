import type { Base } from '../../genetics/geneticCode.ts';

/* Colour of each DNA or RNA base, as CSS custom properties (see tokens.css). */
export const BASE_COLOR: Record<Base, string> = {
  A: 'var(--A)',
  T: 'var(--T)',
  U: 'var(--T)',
  G: 'var(--G)',
  C: 'var(--C)',
};

export const SVG_NAMESPACE = 'http://www.w3.org/2000/svg';
