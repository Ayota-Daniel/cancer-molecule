import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import './QuizScene.css';

/*
 * Lesson 8, step 2: a 12-question quiz. Each question can be answered once; the
 * right answer is then shown with an explanation. Options are shuffled on every try.
 * In the labels, the first option of each question is the right one.
 */

interface QuizQuestion {
  question: string;
  options: string[];
  explanation: string;
}

export type QuizLabels = {
  restart: string;
  score: (right: number, total: number) => string;
  finalScore: (right: number, total: number, passed: boolean) => string;
  rightPrefix: string;
  wrongPrefix: string;
  questions: QuizQuestion[];
};

const RIGHT_OPTION = 0;
/* The lesson text asks for at least 10 right answers out of 12. */
const PASS_SCORE = 10;

function shuffledIndices(count: number): number[] {
  const indices = Array.from({ length: count }, (_, index) => index);
  for (let i = indices.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [indices[i], indices[j]] = [indices[j], indices[i]];
  }
  return indices;
}

interface QuizState {
  /* For each question, the order in which its options are shown. */
  orders: number[][];
  /* For each answered question, the option chosen. */
  answers: Record<number, number>;
}

function freshQuiz(questions: QuizQuestion[]): QuizState {
  return { orders: questions.map((question) => shuffledIndices(question.options.length)), answers: {} };
}

interface QuizControls {
  answer: (questionIndex: number, optionIndex: number) => void;
  restart: () => void;
}

export function QuizScene({ active, stepKey, labels }: SceneProps<object, QuizLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const controlsRef = useRef<QuizControls | null>(null);
  const [quiz, setQuiz] = useState<QuizState>(() => freshQuiz(labels.questions));

  useSceneBag(rootRef, active, stepKey, (bag) => {
    function revealList(): void {
      bag.fromTo(listRef.current!.children, { opacity: 0, y: 14 }, { opacity: 1, y: 0, stagger: 0.05, duration: 0.4 });
    }

    controlsRef.current = {
      answer(questionIndex, optionIndex) {
        flushSync(() =>
          setQuiz((current) => {
            if (questionIndex in current.answers) {
              return current;
            }
            return { ...current, answers: { ...current.answers, [questionIndex]: optionIndex } };
          }),
        );
        bag.fromTo(listRef.current!.children[questionIndex], { scale: 0.98 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' });
      },
      restart() {
        bag.kill();
        flushSync(() => setQuiz(freshQuiz(labels.questions)));
        revealList();
      },
    };

    // A new try on every visit, as in the prototype (plain update: React is still committing).
    setQuiz(freshQuiz(labels.questions));
    revealList();

    return () => {
      controlsRef.current = null;
    };
  });

  const total = labels.questions.length;
  const answered = Object.keys(quiz.answers).length;
  const right = Object.values(quiz.answers).filter((option) => option === RIGHT_OPTION).length;
  const scoreText = answered === total ? labels.finalScore(right, total, right >= PASS_SCORE) : labels.score(right, total);

  return (
    <div ref={rootRef}>
      <p className="big f" style={{ margin: '0 0 12px' }}>
        {scoreText}
      </p>
      <div ref={listRef}>
        {labels.questions.map((question, questionIndex) => (
          <QuestionCard
            key={questionIndex}
            number={questionIndex + 1}
            question={question}
            order={quiz.orders[questionIndex] ?? []}
            chosen={quiz.answers[questionIndex]}
            labels={labels}
            onAnswer={(optionIndex) => controlsRef.current?.answer(questionIndex, optionIndex)}
          />
        ))}
      </div>
      <div className="ctl">
        <button type="button" className="btn" onClick={() => controlsRef.current?.restart()}>
          {labels.restart}
        </button>
      </div>
    </div>
  );
}

interface QuestionCardProps {
  number: number;
  question: QuizQuestion;
  order: number[];
  chosen: number | undefined;
  labels: QuizLabels;
  onAnswer: (optionIndex: number) => void;
}

function QuestionCard({ number, question, order, chosen, labels, onAnswer }: QuestionCardProps) {
  const isAnswered = chosen !== undefined;

  function optionClass(optionIndex: number): string | undefined {
    if (!isAnswered) {
      return undefined;
    }
    if (optionIndex === RIGHT_OPTION) {
      return 'right';
    }
    if (optionIndex === chosen) {
      return 'wrong';
    }
    return undefined;
  }

  return (
    <div className="quiz-card">
      <p>
        {number}. {question.question}
      </p>
      <div className="quiz-options">
        {order.map((optionIndex) => (
          <button key={optionIndex} type="button" className={optionClass(optionIndex)} onClick={() => onAnswer(optionIndex)}>
            {question.options[optionIndex]}
          </button>
        ))}
      </div>
      {isAnswered && (
        <p className="quiz-explanation">
          {chosen === RIGHT_OPTION ? labels.rightPrefix : labels.wrongPrefix}
          {question.explanation}
        </p>
      )}
    </div>
  );
}
