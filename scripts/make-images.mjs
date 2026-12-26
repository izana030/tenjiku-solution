// Generates icons, the hero poster (WebP) and Open Graph images from the running site.
// Usage: node scripts/make-images.mjs [baseUrl=http://localhost:5173]
// Provenance: every raster is rendered from this project's own code (procedural 3D scene and pages).
import { mkdir, readFile } from 'node:fs/promises';
import sharp from 'sharp';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = await import('@playwright/test');
const base = process.argv[2] ?? 'http://localhost:5173';
await mkdir('public/images', { recursive: true });
await mkdir('public/og', { recursive: true });

// ---- icons from the SVG favicon
const svg = await readFile('public/favicon.svg');
for (const [name, size] of [['favicon-32.png', 32], ['apple-touch-icon.png', 180], ['icon-192.png', 192], ['icon-512.png', 512]]) {
  await sharp(svg, { density: 400 }).resize(size, size).png().toFile(`public/${name}`);
}

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });

// ---- hero poster: the 3D scene alone, in Home mode
{
  const page = await browser.newPage({ viewport: { width: 2000, height: 1250 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => localStorage.clear());
  await page.goto(base + '/', { waitUntil: 'networkidle' });
  await page.waitForSelector('.hero-stage.is-ready', { timeout: 30000 });
  await page.addStyleTag({ content: '.site-header,.hero__content,.hero__scrim,.hero-stage__poster{display:none!important}' });
  await page.waitForTimeout(9000); // camera intro and light fades settle
  const png = await page.locator('.hero-stage').screenshot();
  for (const w of [2000, 1440, 800]) {
    await sharp(png).resize(w).webp({ quality: 74, effort: 6 }).toFile(`public/images/hero-house-${w}.webp`);
  }
  await page.close();
}

// ---- Open Graph images, 1200×630
const og = [
  ['og-home', '/', 9000],
  ['og-devices', '/cihazlar', 1200],
  ['og-dashboard', '/kontrol-paneli', 1200],
  ['og-contact', '/iletisim', 1200],
];
for (const [name, path, wait] of og) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 }, deviceScaleFactor: 1 });
  await page.addInitScript(() => localStorage.clear());
  await page.goto(base + path, { waitUntil: 'networkidle' });
  await page.waitForTimeout(wait);
  const png = await page.screenshot();
  await sharp(png).jpeg({ quality: 80, mozjpeg: true }).toFile(`public/og/${name}.jpg`);
  await page.close();
}
await browser.close();
console.log('images generated');
