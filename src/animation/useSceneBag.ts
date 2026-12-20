import { useEffect, type RefObject } from 'react';
import { createSceneBag, type SceneBag } from './sceneBag.ts';

/*
 * The scene lifecycle, in one hook.
 *
 * `enter` runs when the scene becomes active and again on every step change while
 * it stays active (stepKey changes). It receives a fresh bag. It may return a
 * cleanup function: that is the prototype's `leave`.
 *
 * Before the next enter, when the scene is hidden, or when it unmounts, the hook
 * runs the cleanup and kills the bag.
 *
 * Only `active` and `stepKey` restart the scene. `enter` is read at that moment,
 * so it sees the props (mode, labels) of the current step.
 */
export function useSceneBag(
  scopeRef: RefObject<Element | null>,
  active: boolean,
  stepKey: string,
  enter: (bag: SceneBag) => void | (() => void),
): void {
  useEffect(() => {
    const scope = scopeRef.current;
    if (!active || scope === null) {
      return undefined;
    }

    const bag = createSceneBag(scope);
    const leave = bag.run(() => enter(bag));

    return () => {
      if (typeof leave === 'function') {
        leave();
      }
      bag.kill();
    };
    // Restart only on these two values, see the comment above.
  }, [active, stepKey]);
}
