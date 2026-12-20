/*
 * Read once at start-up, like the prototype. When true, scenes jump to the end
 * state of their animations instead of playing them.
 */
function readReducedMotion(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const reduceMotion = readReducedMotion();
