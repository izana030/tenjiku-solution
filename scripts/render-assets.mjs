// Renders product, feature and floor-plan images from render-lab/ and writes WebP files.
// Usage: npm run dev (port 5173), then: node scripts/render-assets.mjs [filter]
// Provenance: every image is rendered from this project's own procedural Three.js scenes.
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = await import('@playwright/test');
const base = 'http://localhost:5173/render-lab/index.html';
const filter = process.argv[2] ?? '';

const products = ['halo-pendant', 'ribbon-strip', 'scene-switch', 'core-thermostat', 'radiator-valve', 'flux-meter', 'smart-plug', 'solar-monitor', 'motion-sensor', 'contact-sensor', 'air-sensor', 'leak-sensor'];
const jobs = [
  ...products.map((id) => ({ shot: `product:${id}`, w: 800, h: 600, out: [[`public/images/devices/${id}.webp`, 800]] })),
  { shot: 'scene:lighting-off', w: 1200, h: 900, out: [['public/images/features/lighting-off.webp', 1200], ['public/images/features/lighting-off-800.webp', 800]] },
  { shot: 'scene:lighting-on', w: 1200, h: 900, out: [['public/images/features/lighting-on.webp', 1200], ['public/images/features/lighting-on-800.webp', 800]] },
  { shot: 'scene:climate', w: 1200, h: 900, out: [['public/images/features/climate.webp', 1200], ['public/images/features/climate-800.webp', 800]] },
  { shot: 'scene:energy', w: 1200, h: 675, out: [['public/images/features/energy.webp', 1200], ['public/images/features/energy-800.webp', 800]] },
  { shot: 'scene:security', w: 1200, h: 900, out: [['public/images/features/security.webp', 1200], ['public/images/features/security-800.webp', 800]] },
  { shot: 'plan:base', w: 1600, h: 1040, out: [['public/images/plan/plan-base.webp', 1600], ['public/images/plan/plan-base-960.webp', 960]] },
  { shot: 'plan:lit', w: 1600, h: 1040, out: [['public/images/plan/plan-lit.webp', 1600], ['public/images/plan/plan-lit-960.webp', 960]] },
].filter((j) => j.shot.includes(filter));

await mkdir('public/images/devices', { recursive: true });
await mkdir('public/images/features', { recursive: true });
await mkdir('public/images/plan', { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const job of jobs) {
  const page = await browser.newPage({ viewport: { width: job.w, height: job.h }, deviceScaleFactor: 1 });
  page.on('pageerror', (e) => console.error(job.shot, e.message));
  await page.goto(`${base}?shot=${job.shot}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__renderReady === true, null, { timeout: 120000 });
  await page.waitForTimeout(400);
  const png = await page.locator('canvas').screenshot();
  for (const [file, width] of job.out) {
    await sharp(png).resize(width).webp({ quality: 80, effort: 6 }).toFile(file);
  }
  console.log('rendered', job.shot);
  await page.close();
}
await browser.close();
