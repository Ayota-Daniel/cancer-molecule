import { createViewer, type GLViewer } from '3dmol';
import { reduceMotion } from '../animation/reducedMotion.ts';

/*
 * A 3Dmol.js viewer for real protein structures (PDB files bundled in public/pdb).
 * Used only through the <ProteinViewer> component, which creates it on mount and
 * disposes it on unmount, like the three.js viewer.
 */

export interface ProteinStructure {
  /* URL of the PDB file, for example /pdb/4obe.pdb. */
  url: string;
  /* Residue number shown as magenta spheres (12 for KRAS). */
  highlightResidue: number;
  /* Residue name of the drug, drawn as yellow sticks, if the structure has one. */
  drugResidue?: string;
}

export interface ProteinViewerHandle {
  show: (structure: ProteinStructure) => Promise<void>;
  /* Turns the protein by `degrees` around the screen's x or y axis (keyboard). */
  rotate: (degrees: number, axis: 'x' | 'y') => void;
  start: () => void;
  stop: () => void;
  dispose: () => void;
}

const RIBBON_COLOR = '#6d8bff';
const HIGHLIGHT_COLOR = '#d10f58';
const NUCLEOTIDE = 'GDP';

/* PDB files are fetched once per page. */
const fileCache = new Map<string, Promise<string>>();

function loadFile(url: string): Promise<string> {
  let file = fileCache.get(url);
  if (file === undefined) {
    file = fetch(url).then((response) => {
      if (!response.ok) {
        throw new Error(`Cannot load ${url}: HTTP ${response.status}`);
      }
      return response.text();
    });
    fileCache.set(url, file);
  }
  return file;
}

export function createProteinViewer(host: HTMLElement): ProteinViewerHandle {
  const viewer: GLViewer = createViewer(host, { backgroundAlpha: 0 });
  const resizeObserver = new ResizeObserver(() => viewer.resize());
  resizeObserver.observe(host);
  let running = false;
  let disposed = false;

  async function show(structure: ProteinStructure): Promise<void> {
    const file = await loadFile(structure.url);
    if (disposed) {
      return;
    }
    viewer.removeAllModels();
    viewer.addModel(file, 'pdb');

    // The protein as a ribbon, residue 12 as spheres, the nucleotide and the drug as sticks.
    viewer.setStyle({}, { cartoon: { color: RIBBON_COLOR } });
    viewer.addStyle({ resi: structure.highlightResidue }, { sphere: { color: HIGHLIGHT_COLOR, radius: 1.1 } });
    viewer.setStyle({ resn: NUCLEOTIDE }, { stick: { colorscheme: 'orangeCarbon', radius: 0.25 } });
    viewer.setStyle({ resn: 'MG' }, { sphere: { color: '#8fd16a', radius: 0.7 } });
    if (structure.drugResidue !== undefined) {
      viewer.setStyle({ resn: structure.drugResidue }, { stick: { colorscheme: 'yellowCarbon', radius: 0.3 } });
    }

    viewer.zoomTo();
    viewer.render();
    if (running) {
      startSpinning();
    }
  }

  function rotate(degrees: number, axis: 'x' | 'y'): void {
    viewer.rotate(degrees, axis);
    viewer.render();
  }

  function startSpinning(): void {
    if (!reduceMotion) {
      viewer.spin('y', 0.4);
    }
  }

  function start(): void {
    running = true;
    startSpinning();
  }

  function stop(): void {
    running = false;
    viewer.spin(false);
  }

  function dispose(): void {
    disposed = true;
    stop();
    resizeObserver.disconnect();
    viewer.clear();
    // Release the WebGL context at once: browsers allow only a few live contexts.
    const canvas = viewer.getCanvas();
    const context = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
    context?.getExtension('WEBGL_lose_context')?.loseContext();
    host.replaceChildren();
  }

  return { show, rotate, start, stop, dispose };
}
