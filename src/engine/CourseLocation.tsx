import { createContext, useContext } from 'react';
import type { Locale } from '../i18n/locales.ts';

/*
 * The current locale and chapter, for the few scenes that link to other lessons
 * (the chapter map). Provided by CoursePage.
 */
export interface CourseLocation {
  locale: Locale;
  chapterId: string;
}

export const CourseLocationContext = createContext<CourseLocation | null>(null);

export function useCourseLocation(): CourseLocation {
  const location = useContext(CourseLocationContext);
  if (location === null) {
    throw new Error('useCourseLocation must be used inside CoursePage.');
  }
  return location;
}
