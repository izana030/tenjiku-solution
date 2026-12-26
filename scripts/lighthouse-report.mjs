// Turns the saved live Lighthouse JSON reports into HTML reports plus a screenshot of each score summary.
// Usage: node scripts/lighthouse-report.mjs [dir=docs/lighthouse/live]
import { readdir, readFile, writeFile, mkdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ReportGenerator } from 'lighthouse/report/generator/report-generator.js';
import { chromium } from '@playwright/test';

// run with PLAYWRIGHT_BROWSERS_PATH=0 (Chromium lives in node_modules)
const dir = process.argv[2] ?? join('docs', 'lighthouse', 'live');
const shots = join(dir, 'screenshots');
await mkdir(shots, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1000, height: 900 }, deviceScaleFactor: 1 });
for (const f of (await readdir(dir)).filter((n) => n.endsWith('.json') && !n.startsWith('summary'))) {
  const lhr = JSON.parse(await readFile(join(dir, f), 'utf8'));
  const html = join(dir, f.replace(/\.json$/, '.html'));
  await writeFile(html, ReportGenerator.generateReportHtml(lhr));
  await page.goto(pathToFileURL(resolve(html)).href);
  const summary = page.locator('.lh-scores-header').first();
  await summary.waitFor();
  // URL bar, the four category gauges and the metric list
  await page.waitForTimeout(600);
  const bottom = await page.locator('.lh-category').first().evaluate((e) => e.querySelector('.lh-metrics-container')?.getBoundingClientRect().bottom ?? 700);
  await page.screenshot({ path: join(shots, f.replace(/.json$/, '.png')), clip: { x: 0, y: 0, width: 1000, height: Math.ceil(bottom + 16) }, fullPage: true });
  console.log('ok', f);
}
await browser.close();
