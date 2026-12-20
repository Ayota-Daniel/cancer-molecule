import { useEffect, useEffectEvent } from 'react';

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

/*
 * Left and right arrows move between steps, except while the learner types or uses a slider.
 *
 * The listener is attached once. It reads onPrevious and onNext through useEffectEvent,
 * which always sees the latest props, even when a key is pressed right after a step change.
 */
export function useArrowKeys(onPrevious: () => void, onNext: () => void): void {
  const handleKeyDown = useEffectEvent((event: KeyboardEvent) => {
    const focused = document.activeElement;
    if (focused !== null && TYPING_TAGS.includes(focused.tagName)) {
      return;
    }
    if (event.key === 'ArrowRight') {
      onNext();
    }
    if (event.key === 'ArrowLeft') {
      onPrevious();
    }
  });

  useEffect(() => {
    function listener(event: KeyboardEvent) {
      handleKeyDown(event);
    }

    window.addEventListener('keydown', listener);
    return () => window.removeEventListener('keydown', listener);
  }, []);
}
