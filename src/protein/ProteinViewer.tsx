import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { getUi } from '../i18n/ui.ts';
import { useCourseLocation } from '../engine/CourseLocation.tsx';
import { isWebGlAvailable } from '../three/webgl.ts';
import { createProteinViewer, type ProteinStructure, type ProteinViewerHandle } from './proteinViewer.ts';

interface ProteinViewerProps {
  /* Spins only while the scene is on screen. */
  active: boolean;
  structure: ProteinStructure;
}

/*
 * Shows a real protein structure with 3Dmol.js. Owns the viewer: creates it on
 * mount, loads the structure whenever it changes, disposes everything (WebGL
 * context included) on unmount. Without WebGL, shows the same message as the
 * three.js viewer.
 */
export function ProteinViewer({ active, structure }: ProteinViewerProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const viewerRef = useRef<ProteinViewerHandle | null>(null);
  const [supported] = useState(isWebGlAvailable);
  const { locale } = useCourseLocation();

  useLayoutEffect(() => {
    const host = hostRef.current;
    if (!supported || host === null) {
      return undefined;
    }
    const viewer = createProteinViewer(host);
    viewerRef.current = viewer;
    return () => {
      viewer.dispose();
      viewerRef.current = null;
    };
  }, [supported]);

  useEffect(() => {
    viewerRef.current?.show(structure);
  }, [structure]);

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

  return <div ref={hostRef} className="v3d" style={{ position: 'relative' }} />;
}
