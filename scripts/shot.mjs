// Screenshot helper for visual review and docs.
// Usage: node scripts/shot.mjs <url> <out.png> [width=1440] [height=900] [--full] [--click=<selector>] [--wait=<ms>] [--reduce]
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const { chromium } = await import('@playwright/test');

process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';
const [url, out, w = '1440', h = '900', ...flags] = process.argv.slice(2);
const opt = (name) => flags.find((f) => f.startsWith(`--${name}`));
const value = (name) => opt(name)?.split('=').slice(1).join('=');

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage({
  viewport: { width: Number(w), height: Number(h) },
  deviceScaleFactor: 1,
  reducedMotion: opt('reduce') ? 'reduce' : 'no-preference',
  hasTouch: Number(w) < 800,
  isMobile: Number(w) < 800,
});
const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(e.message));
await page.goto(url, { waitUntil: 'networkidle' });
await page.waitForTimeout(Number(value('wait') ?? 1200));
if (opt('full')) {
  // Walk the page so scroll reveals settle before a full-page capture.
  const height = await page.evaluate(() => document.body.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(120);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);
}
for (const f of flags.filter((x) => x.startsWith('--click='))) {
  await page.click(f.slice(8));
  await page.waitForTimeout(700);
}
await page.screenshot({ path: out, fullPage: !!opt('full') });
const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
console.log(JSON.stringify({ out, overflowX: overflow, errors }));
await browser.close();
