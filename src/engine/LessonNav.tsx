import { useEffect, useRef, type Ref } from 'react';
import { Link } from 'react-router';
import type { ChapterDefinition, LessonDefinition } from '../course/types.ts';
import { lessonContent } from '../course/index.ts';
import type { Locale } from '../i18n/locales.ts';
import { stepPath } from './paths.ts';
import { seenKey } from './progress.ts';

interface LessonNavProps {
  ref: Ref<HTMLElement>;
  locale: Locale;
  chapter: ChapterDefinition;
  currentLessonIndex: number;
  seen: Set<string>;
  label: string;
}

/* The sticky bar of lesson chips at the top of the page. */
export function LessonNav({ ref, locale, chapter, currentLessonIndex, seen, label }: LessonNavProps) {
  const currentChipRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    currentChipRef.current?.scrollIntoView({ block: 'nearest', inline: 'center' });
  }, [currentLessonIndex]);

  return (
    <nav ref={ref} className="lessons scroll" aria-label={label}>
      <div className="row">
        {chapter.lessons.map((lesson, index) => {
          const isCurrent = index === currentLessonIndex;
          const isDone = !isCurrent && isLessonDone(chapter.id, lesson, seen);
          const classNames = ['chip'];
          if (isCurrent) {
            classNames.push('on');
          }
          if (isDone) {
            classNames.push('done');
          }

          return (
            <Link
              key={lesson.id}
              ref={isCurrent ? currentChipRef : undefined}
              className={classNames.join(' ')}
              to={stepPath(locale, chapter.id, lesson.id, 1)}
              aria-current={isCurrent ? 'page' : undefined}
            >
              <b>{index + 1}</b>
              {lessonContent(lesson, locale).title}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}

function isLessonDone(chapterId: string, lesson: LessonDefinition, seen: Set<string>): boolean {
  if (lesson.steps.length === 0) {
    return false;
  }
  return lesson.steps.every((_, stepIndex) => seen.has(seenKey(chapterId, lesson.id, stepIndex)));
}
