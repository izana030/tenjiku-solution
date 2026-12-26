// Runs Lighthouse (mobile preset by default) against the production preview and
// stores the raw reports plus a summary in docs/lighthouse/live/ or docs/lighthouse/local/.
// Usage: node scripts/lighthouse.mjs [baseUrl=http://localhost:4173] [--desktop]
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';

const base = process.argv[2] && !process.argv[2].startsWith('--') ? process.argv[2] : 'http://localhost:4173';
const desktop = process.argv.includes('--desktop');
// On a real host the 404 page returns status 404, which Lighthouse refuses to audit (ERRORED_DOCUMENT_REQUEST),
// so it is measured only against the local preview.
const live = !base.startsWith('http://localhost');
const pages = ['/', '/cihazlar', '/kontrol-paneli', '/iletisim', '/en', '/en/devices', '/en/dashboard', '/en/contact', ...(live ? [] : ['/bilinmeyen-sayfa'])];

// Use the Chromium that Playwright installed inside node_modules when no Chrome exists.
function findChrome() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  const root = 'node_modules/playwright-core/.local-browsers';
  if (!existsSync(root)) return undefined;
  const dir = readdirSync(root).find((d) => d.startsWith('chromium-'));
  return dir ? join(process.cwd(), root, dir, 'chrome-win64', 'chrome.exe') : undefined;
}

const outDir = join('docs', 'lighthouse', live ? 'live' : 'local');
await mkdir(outDir, { recursive: true });
const chrome = await chromeLauncher.launch({
  chromePath: findChrome(),
  chromeFlags: ['--headless=new', '--no-first-run', '--disable-gpu'],
});
const config = desktop ? (await import('lighthouse/core/config/desktop-config.js')).default : undefined;

const rows = [];
for (const p of pages) {
  const result = await lighthouse(base + p, { port: chrome.port, output: 'json', logLevel: 'error' }, config);
  const lhr = result.lhr;
  const score = (k) => Math.round((lhr.categories[k]?.score ?? 0) * 100);
  const row = {
    page: p,
    performance: score('performance'),
    accessibility: score('accessibility'),
    bestPractices: score('best-practices'),
    seo: score('seo'),
    lcp: lhr.audits['largest-contentful-paint']?.displayValue,
    tbt: lhr.audits['total-blocking-time']?.displayValue,
    cls: lhr.audits['cumulative-layout-shift']?.displayValue,
  };
  rows.push(row);
  const name = (p === '/' ? 'home' : p.slice(1).replace(/\//g, '-')) + (desktop ? '-desktop' : '-mobile');
  await writeFile(join(outDir, `${name}.json`), result.report);
  console.log(JSON.stringify(row));
  const failed = Object.values(lhr.audits)
    .filter((a) => a.score !== null && a.score < 0.9 && a.scoreDisplayMode !== 'informative' && a.scoreDisplayMode !== 'manual')
    .map((a) => `${a.id}(${a.score})`);
  if (failed.length) console.log('  below 0.9:', failed.slice(0, 14).join(', '));
}
await chrome.kill();
await writeFile(
  join(outDir, `summary-${desktop ? 'desktop' : 'mobile'}.json`),
  JSON.stringify({ date: new Date().toISOString(), lighthouse: (await import('lighthouse/package.json', { with: { type: 'json' } })).default.version, preset: desktop ? 'desktop' : 'mobile (default, simulated throttling)', base, rows }, null, 2),
);
