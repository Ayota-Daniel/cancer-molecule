import { lazy } from 'react';

/*
 * The 3D scenes pull in three.js (about 150 KB gzipped). They are loaded the first
 * time a step shows them, so lesson pages without 3D stay light. While a scene
 * loads, Stage shows an empty viewer box (see Stage.tsx).
 *
 * Lesson structure files import the scenes from here; content files may still
 * import their types directly (type imports disappear from the bundle).
 */

export const MoleculeScene = lazy(async () => {
  const module = await import('./shared/MoleculeScene.tsx');
  return { default: module.MoleculeScene };
});

export const HelixScene = lazy(async () => {
  const module = await import('./ch1/l4/HelixScene.tsx');
  return { default: module.HelixScene };
});

export const FoldScene = lazy(async () => {
  const module = await import('./ch1/l6/FoldScene.tsx');
  return { default: module.FoldScene };
});

/* 3Dmol.js (real protein structures) is loaded only for this scene. */
export const KrasStructureScene = lazy(async () => {
  const module = await import('./ch1/l7/KrasStructureScene.tsx');
  return { default: module.KrasStructureScene };
});
