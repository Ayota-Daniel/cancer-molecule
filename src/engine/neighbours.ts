import type { ChapterDefinition } from '../course/types.ts';

export interface StepPosition {
  lessonIndex: number;
  stepIndex: number;
}

/*
 * Where "Previous" and "Next" lead, as in the prototype:
 * - next: following step, or first step of the next lesson;
 * - previous: preceding step, or FIRST step of the previous lesson.
 * null at the very start or end of the chapter.
 */
export function nextPosition(chapter: ChapterDefinition, current: StepPosition): StepPosition | null {
  const stepCount = chapter.lessons[current.lessonIndex].steps.length;
  if (current.stepIndex < stepCount - 1) {
    return { lessonIndex: current.lessonIndex, stepIndex: current.stepIndex + 1 };
  }
  if (current.lessonIndex < chapter.lessons.length - 1) {
    return { lessonIndex: current.lessonIndex + 1, stepIndex: 0 };
  }
  return null;
}

export function previousPosition(current: StepPosition): StepPosition | null {
  if (current.stepIndex > 0) {
    return { lessonIndex: current.lessonIndex, stepIndex: current.stepIndex - 1 };
  }
  if (current.lessonIndex > 0) {
    return { lessonIndex: current.lessonIndex - 1, stepIndex: 0 };
  }
  return null;
}
