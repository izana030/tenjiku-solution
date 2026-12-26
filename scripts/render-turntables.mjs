// Renders a slow turntable (36 frames, -22° … +22°) for every device and packs each into a
// 6 × 6 WebP sprite used by the device detail view. Frames come from render-lab product models.
// Usage: npm run dev (port 5173), then: node scripts/render-turntables.mjs [deviceId]
import { mkdir } from 'node:fs/promises';
import sharp from 'sharp';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = await import('@playwright/test');

export const FRAMES = 36;
const COLS = 6;
const W = 560;
const H = 420;
const SWING = 22;
const ids = ['halo-pendant', 'ribbon-strip', 'scene-switch', 'core-thermostat', 'radiator-valve', 'flux-meter', 'smart-plug', 'solar-monitor', 'motion-sensor', 'contact-sensor', 'air-sensor', 'leak-sensor'].filter(
  (id) => !process.argv[2] || id === process.argv[2],
);

await mkdir('public/images/devices/spin', { recursive: true });
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
for (const id of ids) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  page.setDefaultTimeout(120000);
  await page.goto(`http://localhost:5173/render-lab/index.html?shot=product:${id}`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.__renderReady === true && typeof window.__setAngle === 'function');
  const tiles = [];
  for (let i = 0; i < FRAMES; i++) {
    const deg = -SWING + (2 * SWING * i) / (FRAMES - 1);
    await page.evaluate((d) => window.__setAngle(d), deg);
    await page.waitForFunction(() => window.__renderReady === true);
    const png = await page.locator('canvas').screenshot();
    tiles.push({ input: await sharp(png).resize(W, H).toBuffer(), left: (i % COLS) * W, top: Math.floor(i / COLS) * H });
  }
  await sharp({ create: { width: W * COLS, height: H * Math.ceil(FRAMES / COLS), channels: 3, background: '#0c1226' } })
    .composite(tiles)
    .webp({ quality: 74, effort: 6 })
    .toFile(`public/images/devices/spin/${id}.webp`);
  console.log('turntable', id);
  await page.close();
}
await browser.close();
