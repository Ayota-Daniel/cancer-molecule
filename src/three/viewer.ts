import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { reduceMotion } from '../animation/reducedMotion.ts';

/*
 * A three.js viewer: renderer, camera, lights, orbit controls, resize, render loop.
 * Port of the prototype's Viewer3D(). Used only through the <Viewer3D> component,
 * which creates it on mount and disposes it on unmount.
 */

/* What scenes and builders may use. */
export interface ViewerHandle {
  root: THREE.Group;
  camera: THREE.PerspectiveCamera;
  controls: OrbitControls;
  /* Callbacks run on every frame, before rendering. Emptied by clear(). */
  onFrame: Array<() => void>;
  /* Places the camera so that a sphere of this radius fits in view. */
  fit: (radius: number) => void;
  /* Removes and disposes everything drawn in root. */
  clear: () => void;
}

export interface Viewer {
  handle: ViewerHandle;
  start: () => void;
  stop: () => void;
  dispose: () => void;
}

/*
 * Light intensities. The prototype used 0.95 and 0.75 with three.js r128. Since r155
 * lights are physical: multiplying by π gives about the same brightness.
 */
const SKY_LIGHT_INTENSITY = 0.95 * Math.PI;
const SUN_LIGHT_INTENSITY = 0.75 * Math.PI;

export function isWebGlAvailable(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    if (context === null) {
      return false;
    }
    // Release this test context at once: browsers allow only a few live WebGL contexts.
    context.getExtension('WEBGL_lose_context')?.loseContext();
    return true;
  } catch {
    return false;
  }
}

export function createViewer(host: HTMLElement, autoRotate: boolean): Viewer {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  host.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 500);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x404860, SKY_LIGHT_INTENSITY));
  const sun = new THREE.DirectionalLight(0xffffff, SUN_LIGHT_INTENSITY);
  sun.position.set(6, 9, 12);
  scene.add(sun);

  const root = new THREE.Group();
  scene.add(root);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enablePan = false;
  controls.enableDamping = true;
  controls.autoRotate = autoRotate && !reduceMotion;
  controls.autoRotateSpeed = 1.4;

  const onFrame: Array<() => void> = [];
  let running = false;
  let frameId = 0;

  function resize(): void {
    const width = host.clientWidth || 300;
    const height = host.clientHeight || 300;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  resize();

  function frame(): void {
    if (!running) {
      return;
    }
    controls.update();
    for (const callback of onFrame) {
      callback();
    }
    renderer.render(scene, camera);
    frameId = requestAnimationFrame(frame);
  }

  function fit(radius: number): void {
    const distance = (radius / Math.sin((camera.fov * Math.PI) / 360)) * 1.1;
    camera.position.set(0, radius * 0.15, distance);
    controls.target.set(0, 0, 0);
    controls.minDistance = distance * 0.45;
    controls.maxDistance = distance * 2.2;
    controls.update();
  }

  function clear(): void {
    onFrame.length = 0;
    root.rotation.set(0, 0, 0);
    root.scale.set(1, 1, 1);
    for (const child of [...root.children]) {
      root.remove(child);
      disposeObject(child);
    }
  }

  function start(): void {
    if (running) {
      return;
    }
    running = true;
    resize();
    frame();
  }

  function stop(): void {
    running = false;
    cancelAnimationFrame(frameId);
  }

  function dispose(): void {
    stop();
    clear();
    resizeObserver.disconnect();
    controls.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    renderer.domElement.remove();
  }

  const handle: ViewerHandle = { root, camera, controls, onFrame, fit, clear };
  return { handle, start, stop, dispose };
}

function disposeObject(object: THREE.Object3D): void {
  object.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      for (const material of materials) {
        material.dispose();
      }
    }
  });
}
