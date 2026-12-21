import { useRef, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import type { SceneProps } from '../../../course/types.ts';
import { useSceneBag } from '../../../animation/useSceneBag.ts';
import { reduceMotion } from '../../../animation/reducedMotion.ts';
import { useCourseLocation } from '../../../engine/CourseLocation.tsx';
import { stepPath } from '../../../engine/paths.ts';
import { labelSize } from '../../shared/labelSize.ts';
import './MapScene.css';

/* Lesson 1, step 5: map of the chapter. Each stop links to its lesson. */

export type MapLabels = {
  ariaLabel: string;
  stops: [string, string, string, string, string, string, string];
};

/* Lessons 2 to 8, in order. */
const STOP_LESSON_IDS = ['atomes', 'familles', 'adn', 'code', 'proteines', 'mutations', 'bilan'];

const STOP_POINTS = STOP_LESSON_IDS.map((_, index) => {
  const x = 60 + index * 86;
  const y = index % 2 === 1 ? 230 : 110;
  return { x, y };
});

const PATH_D = STOP_POINTS.map(({ x, y }, index) => {
  if (index === 0) {
    return `M${x},${y}`;
  }
  return `S${x - 43},${y} ${x},${y}`;
}).join(' ');

export function MapScene({ active, stepKey, labels }: SceneProps<object, MapLabels>) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const navigate = useNavigate();
  const { locale, chapterId } = useCourseLocation();

  useSceneBag(rootRef, active, stepKey, (bag) => {
    const path = pathRef.current!;
    const length = path.getTotalLength();
    const stops = rootRef.current!.querySelectorAll('.map-stop');

    bag
      .timeline()
      .fromTo(
        path,
        { attr: { 'stroke-dasharray': `${length} ${length}` }, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: reduceMotion ? 0 : 1.8, ease: 'power2.inOut' },
      )
      .fromTo(
        stops,
        { scale: 0, transformOrigin: '50% 50%' },
        { scale: 1, duration: 0.4, stagger: 0.12, ease: 'back.out(3)' },
        0.2,
      );
  });

  function openLesson(lessonId: string): void {
    navigate(stepPath(locale, chapterId, lessonId, 1));
  }

  function handleKeyDown(event: KeyboardEvent, lessonId: string): void {
    if (event.key === 'Enter') {
      openLesson(lessonId);
    }
  }

  return (
    <div ref={rootRef}>
      <svg viewBox="0 0 640 330" role="img" aria-label={labels.ariaLabel}>
        <path
          ref={pathRef}
          d={PATH_D}
          fill="none"
          stroke="var(--co)"
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray="4 0"
        />
        {STOP_LESSON_IDS.map((lessonId, index) => {
          const { x, y } = STOP_POINTS[index];
          const labelY = index % 2 === 1 ? y + 52 : y - 40;
          return (
            <g
              key={lessonId}
              className="map-stop"
              style={{ cursor: 'pointer' }}
              tabIndex={0}
              role="link"
              aria-label={labels.stops[index]}
              onClick={() => openLesson(lessonId)}
              onKeyDown={(event) => handleKeyDown(event, lessonId)}
            >
              <circle cx={x} cy={y} r="26" fill="var(--pan2)" stroke="var(--co)" strokeWidth="4" />
              <text x={x} y={y + 6} textAnchor="middle" className="big" style={{ fontSize: labelSize(18) }}>
                {index + 2}
              </text>
              <text x={x} y={labelY} textAnchor="middle" className="lbl2 map-stop-name" style={{ fontSize: labelSize(14) }}>
                {labels.stops[index]}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
