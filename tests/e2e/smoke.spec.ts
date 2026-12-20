import { expect, test, type Page } from '@playwright/test';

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
    }
  }

  expect(errors).toEqual([]);
});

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
