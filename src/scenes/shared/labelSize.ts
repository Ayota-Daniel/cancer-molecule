/*
 * Font size for a label written directly in a scene drawing (instead of the lbl,
 * lbl2 or big classes). It follows --label-boost, so it grows on phones like the
 * class-based labels. units: the size in drawing units, as in the prototype.
 */
export function labelSize(units: number): string {
  return `calc(${units}px * var(--label-boost, 1))`;
}
