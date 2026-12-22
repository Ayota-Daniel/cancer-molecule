/*
 * Measures how big the SVG labels of every step really are on a phone.
 * Usage (dev server running on port 5173):
 *   node scripts/measure-labels.mjs [width] [output.json]
 * A scene's SVG is drawn in its own units (viewBox) and scaled to the screen width,
 * so a 13-unit label can end up 6 px tall on a 360 px phone.
 */
import { chromium } from '@playwright/test';
import { writeFileSync } from 'node:fs';

const width = Number(process.argv[2] ?? 360);
const output = process.argv[3];
const BASE = 'http://localhost:5173';

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, deviceScaleFactor: 2 });

await page.goto(`${BASE}/fr/ch1/cancer/1`);
const lessons = await page.locator('nav.lessons a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));

const results = [];
for (const lessonPath of lessons) {
  await page.goto(`${BASE}${lessonPath}`);
  const stepCount = await page.locator('.dots a').count();
  for (let step = 1; step <= stepCount; step++) {
    const path = lessonPath.replace(/\/\d+$/, `/${step}`);
    await page.goto(`${BASE}${path}`);
    await page.waitForTimeout(2500);
    const labels = await page.evaluate(() => {
      const found = [];
      for (const svg of document.querySelectorAll('.layer.on svg')) {
        const viewBox = svg.viewBox.baseVal;
        if (!viewBox || viewBox.width === 0) {
          continue;
        }
        const scale = svg.getBoundingClientRect().width / viewBox.width;
        for (const text of svg.querySelectorAll('text')) {
          const content = text.textContent.trim();
          const box = text.getBoundingClientRect();
          if (content === '' || box.width === 0) {
            continue;
          }
          const units = parseFloat(getComputedStyle(text).fontSize);
          found.push({ text: content.slice(0, 40), units, px: Math.round(units * scale * 10) / 10 });
        }
      }
      return found;
    });
    const small = labels.filter((label) => label.px < 11);
    const smallest = labels.reduce((min, label) => Math.min(min, label.px), Infinity);
    results.push({ path, labels: labels.length, small: small.length, smallest: Number.isFinite(smallest) ? smallest : null, examples: small.slice(0, 4) });
    console.log(`${path.padEnd(22)} labels ${String(labels.length).padStart(3)}  < 11 px: ${String(small.length).padStart(3)}  smallest ${smallest === Infinity ? '-' : smallest + ' px'}`);
  }
}
if (output) {
  writeFileSync(output, JSON.stringify(results, null, 2));
}
await browser.close();
