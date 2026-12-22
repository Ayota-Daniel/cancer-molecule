import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type RefObject } from 'react';
import { getUi } from '../i18n/ui.ts';
import { useCourseLocation } from '../engine/CourseLocation.tsx';
import { createViewer, type Viewer, type ViewerHandle } from './viewer.ts';
import { isWebGlAvailable } from './webgl.ts';

interface Viewer3DProps {
  /* The render loop runs only while the scene is on screen. */
  active: boolean;
  /* Filled with the viewer's handle on mount, emptied on unmount. */
  handleRef: RefObject<ViewerHandle | null>;
  autoRotate?: boolean;
}

/*
 * Owns one three.js viewer: creates it on mount, disposes it on unmount
 * (geometries, materials, controls, renderer and its WebGL context).
 *
 * Order matters: React runs a child's effects before its parent's. The viewer is
 * created in a layout effect here, so the handle exists before the parent scene's
 * enter function runs (useSceneBag uses a passive effect, which comes later).
 *
 * Without WebGL, shows a short message instead and leaves handleRef empty.
 */
export function Viewer3D({ active, handleRef, autoRotate = true }: Viewer3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<Viewer | null>(null);
  const [supported] = useState(isWebGlAvailable);
  const { locale } = useCourseLocation();

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!supported || host === null) {
      return undefined;
    }

    const viewer = createViewer(host, autoRotate);
    viewerRef.current = viewer;
    handleRef.current = viewer.handle;

    return () => {
      viewer.dispose();
      viewerRef.current = null;
      handleRef.current = null;
    };
    // Created once per mount; autoRotate is a start-up setting.
  }, [supported]);

  useEffect(() => {
    const viewer = viewerRef.current;
    if (!active || viewer === null) {
      return undefined;
    }
    viewer.start();
    return () => viewer.stop();
  }, [active]);

  if (!supported) {
    return (
      <div className="v3d">
        <p className="cap" style={{ padding: 20 }}>
          {getUi(locale).noWebGl}
        </p>
      </div>
    );
  }

  // Keyboard: the arrows turn the model (and do not change step: preventDefault).
  function handleKeyDown(event: KeyboardEvent<HTMLDivElement>): void {
    const handle = handleRef.current;
    if (handle === null) {
      return;
    }
    const turn = KEYBOARD_TURN[event.key];
    if (turn === undefined) {
      return;
    }
    handle.root.rotation.x += turn.x;
    handle.root.rotation.y += turn.y;
    event.preventDefault();
  }

  return (
    <div
      ref={hostRef}
      className="v3d"
      tabIndex={0}
      role="img"
      aria-label={getUi(locale).rotate3d}
      onKeyDown={handleKeyDown}
    />
  );
}

/* One key press turns the model by 15°. */
const STEP = Math.PI / 12;
const KEYBOARD_TURN: Record<string, { x: number; y: number }> = {
  ArrowLeft: { x: 0, y: -STEP },
  ArrowRight: { x: 0, y: STEP },
  ArrowUp: { x: -STEP, y: 0 },
  ArrowDown: { x: STEP, y: 0 },
};
