/*
 * Screenshots of the stage (the left panel) of every step at a given width,
 * plus a contact sheet. Used for the phone-readability before/after comparison.
 * Usage (dev server running on port 5173):
 *   node scripts/stage-shots.mjs <outDir> [width] [wait-ms]
 */
import { chromium } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const [out, widthArg, waitArg] = process.argv.slice(2);
const width = Number(widthArg ?? 360);
const wait = Number(waitArg ?? 3000);
const BASE = 'http://localhost:5173';
mkdirSync(out, { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width, height: 800 }, isMobile: true, deviceScaleFactor: 2 });

await page.goto(`${BASE}/fr/ch1/cancer/1`);
const lessons = await page.locator('nav.lessons a').evaluateAll((links) => links.map((link) => link.getAttribute('href')));

const shots = [];
for (const lessonPath of lessons) {
  await page.goto(`${BASE}${lessonPath}`);
  const stepCount = await page.locator('.dots a').count();
  for (let step = 1; step <= stepCount; step++) {
    const path = lessonPath.replace(/\/\d+$/, `/${step}`);
    await page.goto(`${BASE}${path}`);
    await page.waitForTimeout(wait);
    const name = `${path.split('/').slice(3).join('-')}.png`;
    await page.locator('.stage').screenshot({ path: `${out}/${name}` });
    shots.push([path, name]);
  }
}

const figures = shots
  .map(([path, name]) => `<figure><img src="${name}"><figcaption>${path}</figcaption></figure>`)
  .join('');
writeFileSync(
  `${out}/index.html`,
  `<!DOCTYPE html><meta charset="utf-8"><style>body{font:12px system-ui;margin:10px;display:grid;grid-template-columns:repeat(6,1fr);gap:8px}img{width:100%;border:1px solid #ccc}figure{margin:0}</style>${figures}`,
);
await browser.close();
console.log(`${shots.length} screenshots in ${out}`);
