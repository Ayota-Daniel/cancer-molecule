import { Suspense, useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import type { LessonContent, LessonDefinition, StepDefinition } from '../course/types.ts';
import { reduceMotion } from '../animation/reducedMotion.ts';

interface StageProps {
  lesson: LessonDefinition;
  content: LessonContent;
  step: StepDefinition;
  stepKey: string;
}

const NO_MODE = {};

/* A scene already shown in this lesson, with the mode of the last step that showed it. */
interface VisitedScene {
  scene: string;
  mode: object;
}

/*
 * The left panel. Every scene visited in this lesson stays mounted (hidden when it
 * is not the current one), so it is built once and keeps its state, like the
 * prototype. Each scene restarts itself on step change through useSceneBag.
 *
 * A hidden scene keeps the mode of the last step that showed it, so a scene always
 * receives a real mode and can render from it.
 */
export function Stage({ lesson, content, step, stepKey }: StageProps) {
  const currentMode = step.mode ?? NO_MODE;
  const [visitedScenes, setVisitedScenes] = useState<VisitedScene[]>([
    { scene: step.scene, mode: currentMode },
  ]);
  const layersRef = useRef(new Map<string, HTMLDivElement>());

  // Adjusting state during render is React's documented way to react to a prop change.
  const current = visitedScenes.find((visited) => visited.scene === step.scene);
  if (current === undefined || current.mode !== currentMode) {
    setVisitedScenes(rememberMode(visitedScenes, step.scene, currentMode));
  }

  // When the scene changes, the new one fades in. This runs after the scene's own enter.
  useEffect(() => {
    const layer = layersRef.current.get(step.scene);
    if (reduceMotion || layer === undefined) {
      return undefined;
    }
    const tween = gsap.fromTo(
      layer,
      { opacity: 0, scale: 0.97, y: 10 },
      { opacity: 1, scale: 1, y: 0, duration: 0.5, ease: 'power2.out' },
    );
    return () => {
      tween.kill();
    };
  }, [step.scene]);

  return (
    <>
      {visitedScenes.map(({ scene: sceneKey, mode }) => {
        const SceneComponent = lesson.scenes[sceneKey];
        const isActive = sceneKey === step.scene;
        const labels = content.scenes[sceneKey];

        return (
          <div
            key={sceneKey}
            className={isActive ? 'layer on' : 'layer'}
            ref={(element) => {
              if (element === null) {
                layersRef.current.delete(sceneKey);
              } else {
                layersRef.current.set(sceneKey, element);
              }
            }}
          >
            <Suspense fallback={<div className="v3d" />}>
              <SceneComponent active={isActive} stepKey={stepKey} mode={mode} labels={labels} />
            </Suspense>
          </div>
        );
      })}
    </>
  );
}

function rememberMode(visited: VisitedScene[], scene: string, mode: object): VisitedScene[] {
  const alreadyVisited = visited.some((entry) => entry.scene === scene);
  if (!alreadyVisited) {
    return [...visited, { scene, mode }];
  }
  return visited.map((entry) => (entry.scene === scene ? { scene, mode } : entry));
}
