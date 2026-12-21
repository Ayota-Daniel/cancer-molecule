import { defineConfig } from '@playwright/test';

/*
 * npm run test:e2e      → production build (what learners get), port 4173.
 * npm run test:e2e:dev  → development server, port 5173: React reports more
 *                         mistakes there (such as flushSync during an effect).
 *                         Vite allows one dev server per project, so an already
 *                         running `npm run dev` is reused.
 */
const DEV = process.env.E2E_DEV === '1';
const PORT = DEV ? 5173 : 4173;
const SERVER_COMMAND = DEV
  ? `npx vite --port ${PORT} --strictPort`
  : `npm run build && npx vite preview --port ${PORT} --strictPort`;

/*
 * Smoke test at two widths:
 * - desktop: 1280 × 800;
 * - phone: 360 × 740, the narrowest common Android width.
 */
export default defineConfig({
  testDir: './tests/e2e',
  timeout: 120_000,
  fullyParallel: true,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
  },
  projects: [
    {
      name: 'desktop',
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 } },
    },
    {
      // A learner who asked their system to reduce motion: every scene must still work.
      name: 'reduced-motion',
      grep: /every step opens with/,
      use: { browserName: 'chromium', viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' },
    },
    {
      name: 'phone',
      use: {
        browserName: 'chromium',
        viewport: { width: 360, height: 740 },
        isMobile: true,
        hasTouch: true,
        deviceScaleFactor: 2,
      },
    },
  ],
  webServer: {
    command: SERVER_COMMAND,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: DEV,
    timeout: 120_000,
  },
});
