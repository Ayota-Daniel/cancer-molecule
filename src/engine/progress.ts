import { useCallback, useState } from 'react';

/*
 * Steps the learner has already opened, saved in localStorage.
 * Key of one step: "<chapterId>/<lessonId>/<stepIndex>".
 */

const STORAGE_KEY = 'mc-seen-v2';

export function seenKey(chapterId: string, lessonId: string, stepIndex: number): string {
  return `${chapterId}/${lessonId}/${stepIndex}`;
}

function loadSeen(): Set<string> {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === null) {
      return new Set();
    }
    return new Set(JSON.parse(saved) as string[]);
  } catch {
    // Private mode or corrupted value: start with nothing seen.
    return new Set();
  }
}

function saveSeen(seen: Set<string>): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...seen]));
  } catch {
    // Private mode: progress is simply not kept.
  }
}

export function useProgress() {
  const [seen, setSeen] = useState(loadSeen);

  const markSeen = useCallback((key: string) => {
    setSeen((previous) => {
      if (previous.has(key)) {
        return previous;
      }
      const next = new Set(previous);
      next.add(key);
      saveSeen(next);
      return next;
    });
  }, []);

  return { seen, markSeen };
}
