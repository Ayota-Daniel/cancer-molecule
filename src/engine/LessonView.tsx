import type { ChapterDefinition, LessonDefinition } from '../course/types.ts';
import { lessonContent } from '../course/index.ts';
import type { Locale } from '../i18n/locales.ts';
import { getUi } from '../i18n/ui.ts';
import type { StepPosition } from './neighbours.ts';
import { stepPath } from './paths.ts';
import { Stage } from './Stage.tsx';
import { StepDots } from './StepDots.tsx';
import { StepText } from './StepText.tsx';
import { Pager } from './Pager.tsx';

interface LessonViewProps {
  locale: Locale;
  chapter: ChapterDefinition;
  lesson: LessonDefinition;
  lessonIndex: number;
  stepIndex: number;
  seen: Set<string>;
  previous: StepPosition | null;
  next: StepPosition | null;
  onPrevious: () => void;
  onNext: () => void;
}

/*
 * One lesson: the stage on the left, the step text on the right.
 * CoursePage gives it key={lesson.id}, so changing lesson unmounts it entirely:
 * every scene of the old lesson is cleaned up, like the prototype's openLesson().
 */
export function LessonView(props: LessonViewProps) {
  const { locale, chapter, lesson, lessonIndex, stepIndex, seen } = props;
  const ui = getUi(locale);
  const content = lessonContent(lesson, locale);
  const step = lesson.steps[stepIndex];
  const stepContent = content.steps[stepIndex];
  const stepKey = stepPath(locale, chapter.id, lesson.id, stepIndex + 1);
  const nextLessonTitle = nextLessonTitleFor(props);

  return (
    <div className="wrap lesson">
      <div className="stagewrap">
        <section className="stage" aria-label={ui.sceneRegion}>
          {step === undefined ? (
            <p className="pending-lesson">{ui.pendingLesson}</p>
          ) : (
            <Stage lesson={lesson} content={content} step={step} stepKey={stepKey} />
          )}
        </section>
      </div>

      <article>
        <div className="kick">{ui.lessonOf(lessonIndex + 1, chapter.lessons.length)}</div>
        <h2 className="lesson-title">{content.title}</h2>
        <StepDots
          locale={locale}
          chapterId={chapter.id}
          lessonId={lesson.id}
          steps={content.steps}
          currentStepIndex={stepIndex}
          seen={seen}
        />
        {stepContent !== undefined && (
          <p className="sr-only" aria-live="polite">
            {ui.stepLabel(stepIndex + 1, stepContent.title)}
          </p>
        )}
        {step !== undefined && stepContent !== undefined && (
          <StepText locale={locale} stepIndex={stepIndex} content={stepContent} sourceIds={step.sources ?? []} />
        )}
        <Pager
          ui={ui}
          isFirstStepOfLesson={stepIndex === 0}
          isLastStepOfLesson={stepIndex >= lesson.steps.length - 1}
          nextLessonTitle={nextLessonTitle}
          hasPrevious={props.previous !== null}
          hasNext={props.next !== null}
          onPrevious={props.onPrevious}
          onNext={props.onNext}
        />
      </article>
    </div>
  );
}

function nextLessonTitleFor({ chapter, lessonIndex, locale }: LessonViewProps): string {
  const nextLesson = chapter.lessons[lessonIndex + 1];
  if (nextLesson === undefined) {
    return '';
  }
  return lessonContent(nextLesson, locale).title;
}
