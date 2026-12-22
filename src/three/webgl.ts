/* Whether this device can draw WebGL. In its own module so that checking it does not load three.js. */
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
