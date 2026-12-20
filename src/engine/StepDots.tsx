import { Link } from 'react-router';
import type { StepContent } from '../course/types.ts';
import type { Locale } from '../i18n/locales.ts';
import { getUi } from '../i18n/ui.ts';
import { stepPath } from './paths.ts';
import { seenKey } from './progress.ts';

interface StepDotsProps {
  locale: Locale;
  chapterId: string;
  lessonId: string;
  steps: StepContent[];
  currentStepIndex: number;
  seen: Set<string>;
}

/* The numbered circles under the lesson title, one per step. */
export function StepDots({ locale, chapterId, lessonId, steps, currentStepIndex, seen }: StepDotsProps) {
  const ui = getUi(locale);

  return (
    <div className="dots">
      {steps.map((step, index) => {
        const isCurrent = index === currentStepIndex;
        let className = '';
        if (isCurrent) {
          className = 'on';
        } else if (seen.has(seenKey(chapterId, lessonId, index))) {
          className = 'seen';
        }

        return (
          <Link
            key={index}
            to={stepPath(locale, chapterId, lessonId, index + 1)}
            className={className}
            aria-label={ui.stepLabel(index + 1, step.title)}
            aria-current={isCurrent ? 'step' : undefined}
          >
            {index + 1}
          </Link>
        );
      })}
    </div>
  );
}
