import { expect, test, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

/*
 * Opens every step of every lesson and fails on:
 * - any console error or uncaught exception;
 * - any element sticking out of the page horizontally.
 * Lessons and steps are discovered from the page itself (lesson bar and step dots),
 * so a new lesson is covered without changing this file.
 */

const FIRST_STEP = '/fr/ch1/cancer/1';

/* Time for the scene's first animations to run, so late errors show up. */
const SETTLE_MS = 900;

function collectErrors(page: Page): string[] {
  const errors: string[] = [];
  page.on('console', (message) => {
    if (message.type() === 'error') {
      errors.push(`console: ${message.text()}`);
    }
  });
  page.on('pageerror', (error) => {
    errors.push(`exception: ${error.message}`);
  });
  return errors;
}

/*
 * Elements whose right edge passes the window's width. Elements inside a container
 * that scrolls or clips horizontally (the lesson bar, the stage) are allowed to.
 */
async function findOverflowingElements(page: Page): Promise<string[]> {
  return page.evaluate(() => {
    const limit = document.documentElement.clientWidth + 1;
    const insideHorizontalContainer = (element: Element): boolean => {
      let parent = element.parentElement;
      while (parent !== null && parent !== document.body) {
        const overflowX = getComputedStyle(parent).overflowX;
        if (overflowX !== 'visible') {
          return true;
        }
        parent = parent.parentElement;
      }
      return false;
    };

    const offenders: string[] = [];
    for (const element of document.body.querySelectorAll('*')) {
      const box = element.getBoundingClientRect();
      if (box.width === 0 || box.right <= limit) {
        continue;
      }
      if (insideHorizontalContainer(element)) {
        continue;
      }
      const name = element.tagName.toLowerCase();
      const className = element.getAttribute('class') ?? '';
      offenders.push(`${name}.${className} right=${Math.round(box.right)}`);
    }
    return offenders;
  });
}

async function lessonPaths(page: Page): Promise<string[]> {
  await page.goto(FIRST_STEP);
  const hrefs = await page
    .locator('nav.lessons a')
    .evaluateAll((links) => links.map((link) => link.getAttribute('href') ?? ''));
  expect(hrefs.length).toBeGreaterThan(0);
  return hrefs;
}

test('every step opens with "Suivant", without errors or horizontal overflow', async ({ page }) => {
  const errors = collectErrors(page);

  for (const lessonPath of await lessonPaths(page)) {
    await page.goto(lessonPath);
    const stepCount = Math.max(await page.locator('.dots a').count(), 1);

    for (let step = 1; step <= stepCount; step++) {
      if (step > 1) {
        await page.getByRole('button', { name: 'Suivant →' }).click();
      }
      const expectedPath = lessonPath.replace(/\/\d+$/, `/${step}`);
      await expect(page).toHaveURL(expectedPath);
      await page.waitForTimeout(SETTLE_MS);

      const overflowing = await findOverflowingElements(page);
      expect(overflowing, `overflow at ${expectedPath}`).toEqual([]);
      await expectThreeDimensionalSceneDrawn(page, expectedPath);
    }
  }

  expect(errors).toEqual([]);
});

/*
 * A 3D scene must really draw (a canvas inside its viewer), not fall back to the
 * "3D unavailable" message: headless Chromium has WebGL through SwiftShader.
 */
async function expectThreeDimensionalSceneDrawn(page: Page, path: string): Promise<void> {
  const viewers = page.locator('.layer.on .v3d');
  if ((await viewers.count()) === 0) {
    return;
  }
  await expect(page.locator('.layer.on .v3d canvas'), `3D canvas at ${path}`).toHaveCount(await viewers.count());
}

test('every step also opens directly from its URL', async ({ page }) => {
  const errors = collectErrors(page);

  for (const lessonPath of await lessonPaths(page)) {
    await page.goto(lessonPath);
    const stepCount = Math.max(await page.locator('.dots a').count(), 1);

    for (let step = 1; step <= stepCount; step++) {
      const path = lessonPath.replace(/\/\d+$/, `/${step}`);
      await page.goto(path);
      await expect(page.locator('h2.lesson-title')).toBeVisible();
      await page.waitForTimeout(SETTLE_MS / 3);
    }
  }

  expect(errors).toEqual([]);
});

test('arrow keys move between steps', async ({ page }) => {
  await page.goto(FIRST_STEP);
  // React attaches the keyboard listener just after the first render.
  await expect(page.locator('h3.step-title')).toBeVisible();
  await page.waitForTimeout(200);
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL('/fr/ch1/cancer/2');
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL('/fr/ch1/cancer/1');
});

test('incomplete or unknown URLs land on a valid step', async ({ page }) => {
  await page.goto('/');
  await expect(page).toHaveURL(FIRST_STEP);

  await page.goto('/fr/ch1/cancer/42');
  await expect(page).toHaveURL('/fr/ch1/cancer/5');

  await page.goto('/en/ch1/cancer/3');
  await expect(page).toHaveURL('/fr/ch1/cancer/3');
});

test('going back and forth between 3D lessons releases WebGL contexts', async ({ page }) => {
  const warnings: string[] = [];
  page.on('console', (message) => {
    const text = message.text();
    // Chrome's messages when too many contexts are alive. three.js also logs "Context Lost"
    // when a viewer is disposed on purpose: that one is expected and ignored.
    const contextTrouble = /too many active webgl contexts|context lost|context_lost/i.test(text);
    if (contextTrouble && !text.includes('THREE.WebGLRenderer')) {
      warnings.push(text);
    }
  });

  /*
   * Client-side navigation only (a reload would free every context anyway).
   * Each round opens three 3D viewers; without disposal, 12 rounds would pass the
   * browser's limit of about 16 live contexts and Chrome would warn.
   */
  await page.goto('/fr/ch1/atomes/3');
  await expect(page.locator('.layer.on .v3d canvas')).toHaveCount(1);

  for (let round = 0; round < 12; round++) {
    await page.locator('nav.lessons a', { hasText: 'L’ADN' }).click();
    await expect(page).toHaveURL('/fr/ch1/adn/1');
    await expect(page.locator('.layer.on .v3d canvas')).toHaveCount(1);

    await page.getByRole('link', { name: /^Étape 4/ }).click();
    await expect(page).toHaveURL('/fr/ch1/adn/4');
    await expect(page.locator('.layer.on .v3d canvas')).toHaveCount(1);

    await page.locator('nav.lessons a', { hasText: 'Atomes et liaisons' }).click();
    await page.getByRole('link', { name: /^Étape 3/ }).click();
    await expect(page).toHaveURL('/fr/ch1/atomes/3');
    await expect(page.locator('.layer.on .v3d canvas')).toHaveCount(1);
  }

  // Only the canvases of the current lesson remain in the page.
  await expect(page.locator('canvas')).toHaveCount(1);
  expect(warnings).toEqual([]);
});

test('no WCAG A/AA violation found by axe on any step', async ({ page }, testInfo) => {
  // Once is enough: the page structure is the same at both widths.
  test.skip(testInfo.project.name !== 'desktop', 'run on desktop only');
  const problems: string[] = [];

  for (const lessonPath of await lessonPaths(page)) {
    await page.goto(lessonPath);
    const stepCount = Math.max(await page.locator('.dots a').count(), 1);
    for (let step = 1; step <= stepCount; step++) {
      const path = lessonPath.replace(/\/\d+$/, `/${step}`);
      await page.goto(path);
      await page.waitForTimeout(SETTLE_MS);
      const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
      for (const violation of results.violations) {
        problems.push(`${path}: ${violation.id} (${violation.nodes.length})`);
      }
    }
  }

  expect(problems).toEqual([]);
});

test('scene elements that use the arrow keys do not change step', async ({ page }) => {
  // Codon wheel: arrows move between codons, Enter translates.
  await page.goto('/fr/ch1/code/4');
  const firstCodon = page.locator('.layer.on .codon-slice[tabindex="0"]');
  await firstCodon.focus();
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL('/fr/ch1/code/4');
  await expect(page.locator('.layer.on .codon-slice[aria-pressed="true"]')).toHaveAttribute('aria-label', 'UUA');

  // 3D view: arrows turn the model.
  await page.goto('/fr/ch1/atomes/3');
  // The 3D scene loads lazily: wait until it has drawn, not the empty placeholder.
  await expect(page.locator('.layer.on .v3d canvas')).toHaveCount(1);
  await page.locator('.layer.on .v3d').focus();
  await page.keyboard.press('ArrowLeft');
  await expect(page).toHaveURL('/fr/ch1/atomes/3');

  // Elsewhere, arrows still change step.
  await page.locator('h3.step-title').click();
  await page.keyboard.press('ArrowRight');
  await expect(page).toHaveURL('/fr/ch1/atomes/4');
});
