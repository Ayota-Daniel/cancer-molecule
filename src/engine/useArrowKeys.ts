import { useEffect } from 'react';

const TYPING_TAGS = ['INPUT', 'TEXTAREA', 'SELECT'];

/* Left and right arrows move between steps, except while the learner types or uses a slider. */
export function useArrowKeys(onPrevious: () => void, onNext: () => void): void {
  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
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
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onPrevious, onNext]);
}
