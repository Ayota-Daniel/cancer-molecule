import type { UiStrings } from '../i18n/ui.ts';

interface PagerProps {
  ui: UiStrings;
  isFirstStepOfLesson: boolean;
  isLastStepOfLesson: boolean;
  nextLessonTitle: string;
  hasPrevious: boolean;
  hasNext: boolean;
  onPrevious: () => void;
  onNext: () => void;
}

/* "Précédent" and "Suivant" buttons. Labels change at the edges of a lesson. */
export function Pager(props: PagerProps) {
  const { ui } = props;
  const previousLabel = props.isFirstStepOfLesson ? ui.previousLesson : ui.previousStep;
  const nextLabel = props.isLastStepOfLesson ? ui.nextLesson(props.nextLessonTitle) : ui.nextStep;

  return (
    <div className="pager">
      {props.hasPrevious && (
        <button type="button" onClick={props.onPrevious}>
          {previousLabel}
        </button>
      )}
      {props.hasNext && (
        <button type="button" className="next" onClick={props.onNext}>
          {nextLabel}
        </button>
      )}
    </div>
  );
}
