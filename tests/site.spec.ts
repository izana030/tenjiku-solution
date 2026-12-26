import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/cihazlar', '/kontrol-paneli', '/iletisim', '/en', '/en/devices', '/en/dashboard', '/en/contact', '/yok-boyle-bir-sayfa'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  return errors;
}

const isMobile = (page: Page) => (page.viewportSize()?.width ?? 1440) < 992;

test.describe('every page', () => {
  for (const path of PAGES) {
    test(`renders ${path} without errors or horizontal overflow`, async ({ page }) => {
      const errors = trackErrors(page);
      await page.goto(path);
      await expect(page.locator('h1')).toHaveCount(1);
      await expect(page.locator('h1')).toBeVisible();
      await expect(page.locator('a.skip-link')).toHaveAttribute('href', '#main');
      const title = await page.title();
      expect(title).toContain('TENJIKU SOLUTION');
      const description = await page.locator('meta[name="description"]').getAttribute('content');
      expect(description?.length).toBeGreaterThan(50);
      const lang = await page.locator('html').getAttribute('lang');
      expect(lang).toBe(path.startsWith('/en') ? 'en' : 'tr');
      // walk the page so lazy sections render, then measure overflow
      await page.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += 600) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 40));
        }
      });
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      expect(errors).toEqual([]);
    });
  }
});

test('each page has its own title', async ({ page }) => {
  const titles = new Set<string>();
  for (const path of ['/', '/cihazlar', '/kontrol-paneli', '/iletisim']) {
    await page.goto(path);
    await expect(page.locator('h1')).toBeVisible();
    titles.add(await page.title());
  }
  expect(titles.size).toBe(4);
});

test('navigation marks the active page', async ({ page }) => {
  await page.goto('/kontrol-paneli');
  if (isMobile(page)) await page.getByRole('button', { name: 'Menüyü aç' }).click();
  await expect(page.getByRole('link', { name: 'Kontrol Paneli', exact: true }).first()).toHaveAttribute('aria-current', 'page');
});

test('mobile menu opens, traps focus and closes with Esc', async ({ page }) => {
  test.skip(!isMobile(page), 'hamburger only below 992 px');
  await page.goto('/');
  const toggle = page.getByRole('button', { name: 'Menüyü aç' });
  await toggle.click();
  const dialog = page.getByRole('dialog', { name: 'Ana menü' });
  await expect(dialog).toBeVisible();
  await expect(page.getByRole('button', { name: 'Menüyü kapat' })).toHaveAttribute('aria-expanded', 'true');
  await expect(dialog.getByRole('link').first()).toBeFocused();
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
  const inside = await page.evaluate(() => !!document.activeElement?.closest('.site-header'));
  expect(inside).toBe(true);
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Menüyü aç' })).toBeFocused();
  // navigating from the menu closes it
  await page.getByRole('button', { name: 'Menüyü aç' }).click();
  await page.getByRole('dialog').getByRole('link', { name: 'İletişim' }).click();
  await expect(page).toHaveURL(/\/iletisim$/);
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('language switch keeps the page and is remembered', async ({ page }) => {
  await page.goto('/cihazlar?category=energy');
  if (isMobile(page)) await page.getByRole('button', { name: 'Menüyü aç' }).click();
  await page.locator('.lang-switch a[hreflang="en"]').first().click();
  await expect(page).toHaveURL(/\/en\/devices\?category=energy$/);
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
  await expect(page.locator('h1')).toHaveText('Smart Devices');
  expect(await page.evaluate(() => localStorage.getItem('tenjiku.lang'))).toBe('en');
  await page.goto('/');
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.locator('h1')).toHaveText('Smart Living. Redefined.');
});

test('contact form validates and shows an honest demo result', async ({ page }) => {
  await page.goto('/iletisim');
  await page.getByRole('button', { name: 'Mesajı gönder' }).click();
  const alert = page.getByRole('alert');
  await expect(alert).toContainText('Formda 4 hata var');
  await expect(page.getByLabel(/^Ad soyad/)).toHaveAttribute('aria-invalid', 'true');
  await page.getByLabel(/^Ad soyad/).fill('Deniz Yılmaz');
  await page.getByLabel(/^E-posta/).fill('deniz@');
  await page.getByLabel(/^E-posta/).blur();
  await expect(page.locator('.field__error', { hasText: 'Geçerli bir e-posta yazın' })).toBeVisible();
  await page.getByLabel(/^E-posta/).fill('deniz@ornek.com');
  await page.getByLabel(/^Konu/).selectOption('feedback');
  await page.getByLabel(/^Mesaj/).fill('Kısa');
  await page.getByRole('button', { name: 'Mesajı gönder' }).click();
  await expect(page.getByRole('alert')).toContainText('Formda 1 hata var');
  await page.getByLabel(/^Mesaj/).fill('Kontrol paneli simülasyonu anlaşılır olmuş, teşekkürler.');
  await page.getByRole('button', { name: 'Mesajı gönder' }).click();
  const status = page.getByRole('status').filter({ hasText: 'Bilgileriniz doğrulandı' });
  await expect(status).toBeVisible();
  await expect(status).toContainText('mesajınız gönderilmedi');
});

test('dashboard controls change and persist state', async ({ page }) => {
  await page.goto('/kontrol-paneli');
  await page.evaluate(() => localStorage.removeItem('tenjiku.dashboard.v1'));
  await page.reload();
  await expect(page.getByText('Panel gerçek cihazlara bağlı değildir')).toBeVisible();

  const bedroom = page.getByRole('button', { name: /^Yatak odası ışığı/ });
  await expect(bedroom).toHaveAttribute('aria-pressed', 'false');
  await bedroom.click();
  await expect(bedroom).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('switch', { name: 'Yatak odası' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.getByText('Özel', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'Hedef sıcaklığı 0,5 °C artır' }).click();
  await expect(page.locator('.thermo__value')).toHaveText('22,5 °C');

  await page.getByRole('switch', { name: 'Güvenlik alarmı' }).click();
  await expect(page.getByRole('switch', { name: 'Güvenlik alarmı' })).toHaveAttribute('aria-checked', 'true');

  await page.reload();
  await expect(page.getByRole('button', { name: /^Yatak odası ışığı/ })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.locator('.thermo__value')).toHaveText('22,5 °C');

  await page.getByRole('button', { name: 'Gece', exact: true }).click();
  await expect(page.getByRole('button', { name: 'Gece', exact: true })).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByRole('button', { name: /^Salon ışığı/ })).toHaveAttribute('aria-pressed', 'false');

  await page.getByRole('button', { name: 'Varsayılana döndür' }).click();
  await expect(page.getByRole('button', { name: 'Ev', exact: true })).toHaveAttribute('aria-pressed', 'true');
});

test('device filters and detail view work', async ({ page }) => {
  await page.goto('/cihazlar');
  await page.getByRole('button', { name: 'Sensörler', exact: true }).click();
  await expect(page).toHaveURL(/category=sensors/);
  await expect(page.locator('.device-card')).toHaveCount(4);
  await expect(page.getByRole('status').filter({ hasText: 'cihaz gösteriliyor' })).toHaveText('4 cihaz gösteriliyor');

  await page.getByRole('button', { name: /Su Kaçağı Sensörü/ }).click();
  if (isMobile(page) || (page.viewportSize()?.width ?? 0) < 1200) {
    const sheet = page.getByRole('dialog', { name: 'Su Kaçağı Sensörü' });
    await expect(sheet).toBeVisible();
    await expect(sheet).toContainText('IP67');
    await page.keyboard.press('Escape');
    await expect(sheet).toBeHidden();
    await expect(page.getByRole('button', { name: /Su Kaçağı Sensörü/ })).toBeFocused();
  } else {
    const aside = page.getByRole('complementary', { name: 'Cihaz detayı' });
    await expect(aside.getByRole('heading', { name: 'Su Kaçağı Sensörü' })).toBeVisible();
    await expect(aside).toContainText('IP67');
  }
});

test('3D scene loads and the mode switch changes the rendered image', async ({ page }) => {
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const stage = page.locator('.hero-stage');
  await expect(stage).toHaveClass(/is-ready/, { timeout: 30_000 });
  await expect(page.locator('.hero-stage canvas')).toHaveCount(1);
  await page.waitForTimeout(3500);
  const before = await page.locator('.hero-stage canvas').screenshot();
  await page.getByRole('radio', { name: 'Kapalı' }).click();
  await expect(page.getByRole('radio', { name: 'Kapalı' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.hero__mode-desc')).toContainText('Tüm aydınlatma kapalı');
  await page.waitForTimeout(2500);
  const after = await page.locator('.hero-stage canvas').screenshot();
  expect(Buffer.compare(before, after)).not.toBe(0);
  // the still alternative is always present for assistive tech and no-WebGL devices
  await expect(page.locator('.hero-stage__poster img')).toHaveAttribute('alt', /modern akıllı ev/);
});

test('404 page is bilingual and links home', async ({ page }) => {
  await page.goto('/en/missing-room');
  await expect(page.locator('h1')).toHaveText('The room you are looking for could not be found.');
  await expect(page.getByText('Aradığınız oda bulunamadı.')).toBeVisible();
  await page.getByRole('link', { name: 'Back to homepage' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('keyboard: skip link moves focus to main content', async ({ page }) => {
  test.skip(isMobile(page), 'keyboard path checked on desktop and tablet');
  await page.goto('/iletisim');
  await page.keyboard.press('Tab');
  await expect(page.locator('a.skip-link')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/#main$/);
});

test.describe('reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });
  test('home renders with reduced motion and no errors', async ({ page }) => {
    const errors = trackErrors(page);
    await page.goto('/');
    await expect(page.locator('.hero-stage')).toHaveClass(/is-ready/, { timeout: 30_000 });
    await page.getByRole('radio', { name: 'Gece' }).click();
    await expect(page.getByRole('radio', { name: 'Gece' })).toHaveAttribute('aria-checked', 'true');
    expect(errors).toEqual([]);
  });
});
