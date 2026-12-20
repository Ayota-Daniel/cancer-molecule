import { useCallback, useEffect, useRef } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router';
import { CHAPTERS, chapterContent } from '../course/index.ts';
import type { ChapterDefinition, LessonDefinition } from '../course/types.ts';
import { getUi } from '../i18n/ui.ts';
import type { Locale } from '../i18n/locales.ts';
import { reduceMotion } from '../animation/reducedMotion.ts';
import { resolveRoute } from './resolveRoute.ts';
import { nextPosition, previousPosition, type StepPosition } from './neighbours.ts';
import { stepPath } from './paths.ts';
import { seenKey, useProgress } from './progress.ts';
import { useArrowKeys } from './useArrowKeys.ts';
import { CourseLocationContext } from './CourseLocation.tsx';
import { ChapterHeader } from './ChapterHeader.tsx';
import { LessonNav } from './LessonNav.tsx';
import { LessonView } from './LessonView.tsx';
import { SourcesFooter } from './SourcesFooter.tsx';

/* Entry point of every course URL: resolves the URL, then shows the chapter page or redirects. */
export function CoursePage() {
  const params = useParams();
  const route = resolveRoute(params, CHAPTERS);

  if (route.kind === 'redirect') {
    return <Navigate to={route.to} replace />;
  }

  return (
    <ChapterPage
      locale={route.locale}
      chapter={route.chapter}
      lesson={route.lesson}
      lessonIndex={route.lessonIndex}
      stepIndex={route.stepIndex}
    />
  );
}

interface ChapterPageProps {
  locale: Locale;
  chapter: ChapterDefinition;
  lesson: LessonDefinition;
  lessonIndex: number;
  stepIndex: number;
}

function ChapterPage({ locale, chapter, lesson, lessonIndex, stepIndex }: ChapterPageProps) {
  const navigate = useNavigate();
  const { seen, markSeen } = useProgress();
  const navRef = useRef<HTMLElement>(null);
  const shownLessonRef = useRef<string | null>(null);

  const ui = getUi(locale);
  const content = chapterContent(chapter, locale);
  const current: StepPosition = { lessonIndex, stepIndex };
  const previous = previousPosition(current);
  const next = nextPosition(chapter, current);

  const goTo = useCallback(
    (position: StepPosition | null) => {
      if (position === null) {
        return;
      }
      const target = chapter.lessons[position.lessonIndex];
      navigate(stepPath(locale, chapter.id, target.id, position.stepIndex + 1));
    },
    [navigate, locale, chapter],
  );

  const goPrevious = useCallback(() => goTo(previous), [goTo, previous]);
  const goNext = useCallback(() => goTo(next), [goTo, next]);
  useArrowKeys(goPrevious, goNext);

  useEffect(() => {
    if (lesson.steps.length > 0) {
      markSeen(seenKey(chapter.id, lesson.id, stepIndex));
    }
  }, [markSeen, chapter.id, lesson.id, lesson.steps.length, stepIndex]);

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  // When the lesson changes (not on first load), bring the lesson bar to the top.
  useEffect(() => {
    const firstLoad = shownLessonRef.current === null;
    const lessonChanged = shownLessonRef.current !== lesson.id;
    shownLessonRef.current = lesson.id;
    if (!firstLoad && lessonChanged && navRef.current !== null) {
      navRef.current.scrollIntoView({ block: 'start', behavior: reduceMotion ? 'auto' : 'smooth' });
    }
  }, [lesson.id]);

  return (
    <CourseLocationContext.Provider value={{ locale, chapterId: chapter.id }}>
      <ChapterHeader content={content} />
      <LessonNav
        ref={navRef}
        locale={locale}
        chapter={chapter}
        currentLessonIndex={lessonIndex}
        seen={seen}
        label={ui.lessonsNavLabel}
      />
      <main className="band lesson-main">
        <LessonView
          key={lesson.id}
          locale={locale}
          chapter={chapter}
          lesson={lesson}
          lessonIndex={lessonIndex}
          stepIndex={stepIndex}
          seen={seen}
          previous={previous}
          next={next}
          onPrevious={goPrevious}
          onNext={goNext}
        />
      </main>
      <SourcesFooter locale={locale} sourceIds={chapter.sources} note={content.footerNote} />
    </CourseLocationContext.Provider>
  );
}
