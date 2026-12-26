// Captures the reference screenshots in docs/screenshots from the production preview.
// Usage: npm run build && npm run preview  (in another terminal)  then  node scripts/screenshots.mjs
import { mkdir } from 'node:fs/promises';

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = await import('@playwright/test');
const base = process.argv[2] ?? 'http://localhost:4173';
const out = 'docs/screenshots';
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const DESKTOP = { viewport: { width: 1440, height: 900 } };
const MOBILE = { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 1 };

async function settle(page, full) {
  if (!full) {
    await page.waitForTimeout(700);
    return;
  }
  {
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 400) {
      await page.evaluate((t) => window.scrollTo(0, t), y);
      await page.waitForTimeout(90);
    }
    await page.evaluate(() => window.scrollTo(0, 0));
  }
  await page.waitForTimeout(900);
}

async function shot(name, ctxOpts, path, { full = false, wait = 0, action } = {}) {
  const ctx = await browser.newContext(ctxOpts);
  const page = await ctx.newPage();
  page.setDefaultTimeout(120000);
  await page.addInitScript(() => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.clear();
      sessionStorage.setItem('seeded', '1');
    }
  });
  await page.goto(base + path, { waitUntil: 'networkidle' });
  if (wait) await page.waitForTimeout(wait);
  if (action) await action(page);
  await settle(page, full);
  await page.screenshot({ path: `${out}/${name}.png`, fullPage: full });
  await ctx.close();
  console.log('saved', name);
}

const hero = (page) => page.waitForSelector('.hero-stage.is-ready', { timeout: 30000 }).then(() => page.waitForTimeout(6000));

await shot('01-desktop-home-fold', DESKTOP, '/', { action: hero });
await shot('02-desktop-home-full', DESKTOP, '/', { full: true, action: hero });
await shot('03-desktop-home-night-mode', DESKTOP, '/', {
  action: async (p) => {
    await hero(p);
    await p.getByRole('radio', { name: 'Gece' }).click();
    await p.waitForTimeout(2500);
  },
});
await shot('04-desktop-devices', DESKTOP, '/cihazlar', { full: true });
await shot('05-desktop-devices-filtered', DESKTOP, '/cihazlar?category=sensors&device=air-sensor');
await shot('06-desktop-dashboard', DESKTOP, '/kontrol-paneli', { full: true });
await shot('07-desktop-contact-errors', DESKTOP, '/iletisim', {
  full: true,
  action: async (p) => {
    await p.getByRole('button', { name: 'Mesajı gönder' }).click();
    await p.waitForTimeout(400);
  },
});
await shot('08-desktop-contact-success', DESKTOP, '/iletisim', {
  action: async (p) => {
    await p.getByLabel(/^Ad soyad/).fill('Deniz Yılmaz');
    await p.getByLabel(/^E-posta/).fill('deniz@ornek.com');
    await p.getByLabel(/^Konu/).selectOption('feedback');
    await p.getByLabel(/^Mesaj/).fill('Kontrol paneli simülasyonu anlaşılır olmuş, teşekkürler.');
    await p.getByRole('button', { name: 'Mesajı gönder' }).click();
    await p.waitForTimeout(1200);
  },
});
await shot('09-desktop-404', DESKTOP, '/test404');
await shot('10-desktop-home-en', DESKTOP, '/en', { action: hero });
await shot('11-mobile-home', MOBILE, '/', { full: true, action: hero });
await shot('12-mobile-menu-open', MOBILE, '/', {
  action: async (p) => {
    await p.getByRole('button', { name: 'Menüyü aç' }).click();
    await p.waitForTimeout(700);
  },
});
await shot('13-mobile-devices', MOBILE, '/cihazlar', { full: true });
await shot('14-mobile-device-detail', MOBILE, '/cihazlar', {
  action: async (p) => {
    await p.getByRole('button', { name: /Core Termostat/ }).click();
    await p.waitForTimeout(700);
  },
});
await shot('15-mobile-dashboard', MOBILE, '/kontrol-paneli', { full: true });
await shot('16-mobile-contact', MOBILE, '/iletisim', { full: true });
await shot('17-mobile-404', MOBILE, '/en/test404', { full: true });
await shot('18-tablet-home', { viewport: { width: 768, height: 1024 }, hasTouch: true }, '/', { full: true, action: hero });

await shot('19-desktop-dashboard-night-effects', DESKTOP, '/kontrol-paneli', {
  action: async (p) => {
    await p.getByRole('button', { name: 'Gece', exact: true }).click();
    await p.getByRole('button', { name: /Çalışma odası ışığı/ }).click();
    await p.getByRole('switch', { name: 'Çalışma masası prizi' }).click();
    for (let i = 0; i < 4; i++) await p.getByRole('button', { name: 'Hedef sıcaklığı 0,5 °C artır' }).click();
    await p.waitForTimeout(1200);
    await p.locator('.floorplan').scrollIntoViewIfNeeded();
  },
});
await shot('20-desktop-home-thermostat', DESKTOP, '/', {
  action: async (p) => {
    await p.locator('.dial').scrollIntoViewIfNeeded();
    await p.waitForTimeout(1000);
  },
});
await shot('21-mobile-dashboard-plan', MOBILE, '/kontrol-paneli', {
  action: async (p) => {
    await p.locator('.floorplan').scrollIntoViewIfNeeded();
    await p.waitForTimeout(800);
  },
});

await shot('22-desktop-devices-hover-detail', DESKTOP, '/cihazlar?device=core-thermostat', {
  action: async (p) => {
    await p.locator('.device-card').nth(1).hover();
    await p.waitForTimeout(2500); // hover transition settles, turntable running in the detail panel
  },
});

await browser.close();
