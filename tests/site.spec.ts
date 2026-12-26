import { expect, test, type Page } from '@playwright/test';

const PAGES = ['/', '/cihazlar', '/kontrol-paneli', '/iletisim', '/en', '/en/devices', '/en/dashboard', '/en/contact', '/yok-boyle-bir-sayfa'];

function trackErrors(page: Page) {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    // On a real host the 404 page is served with status 404, which Chrome logs for the document itself.
    const ownDocument404 = m.text().includes('status of 404') && m.location().url === page.url();
    if (!ownDocument404) errors.push(m.text());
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
  test.setTimeout(120_000);
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  const stage = page.locator('.hero-stage');
  await expect(stage).toHaveClass(/is-ready/, { timeout: 30_000 });
  await expect(page.locator('.hero-stage canvas')).toHaveCount(1);
  await page.waitForTimeout(3500);
  const clip = (await page.locator('.hero-stage canvas').boundingBox())!;
  const before = await page.screenshot({ clip });
  await page.getByRole('radio', { name: 'Kapalı' }).click();
  await expect(page.getByRole('radio', { name: 'Kapalı' })).toHaveAttribute('aria-checked', 'true');
  await expect(page.locator('.hero__mode-desc')).toContainText('Tüm aydınlatma kapalı');
  await page.waitForTimeout(2500);
  const after = await page.screenshot({ clip });
  expect(Buffer.compare(before, after)).not.toBe(0);
  // the still alternative is always present for assistive tech and no-WebGL devices
  await expect(page.locator('.hero-stage__poster img')).toHaveAttribute('alt', /modern villa/);
});

test('404 page shows only the active language, localised rooms and the imaginary room', async ({ page }) => {
  await page.goto('/en/missing-room');
  await expect(page.locator('h1')).toHaveText('The room you are looking for could not be found.');
  await expect(page.getByText('Aradığınız oda bulunamadı.')).toHaveCount(0);
  const labels = page.locator('.floorplan__label');
  await expect(labels).toHaveCount(6);
  await expect(labels.filter({ hasText: 'Bathroom' })).toHaveCount(1);
  await expect(labels.filter({ hasText: 'Banyo' })).toHaveCount(0);
  await expect(page.locator('.ghost-plan__room')).toBeVisible();
  await expect(page.locator('.ghost-plan__room')).toHaveText('?');
  await page.getByRole('link', { name: 'Back to homepage' }).click();
  await expect(page).toHaveURL(/\/en$/);
});

test('/test404 opens the Turkish 404 page', async ({ page }) => {
  await page.goto('/test404');
  await expect(page.locator('h1')).toHaveText('Aradığınız oda bulunamadı.');
  await expect(page.getByText('The room you are looking for could not be found.')).toHaveCount(0);
  await expect(page.locator('.floorplan__label').filter({ hasText: 'Banyo' })).toHaveCount(1);
  await expect(page.locator('.ghost-plan__room')).toBeVisible();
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

test.describe('revision 2 interactions', () => {
  test('thermostat dial: drag, tap on the ring and keyboard', async ({ page }) => {
    await page.goto('/');
    const dial = page.locator('.dial__svg');
    await dial.scrollIntoViewIfNeeded();
    await expect(dial).toBeVisible();
    const slider = page.getByRole('slider', { name: 'Hedef sıcaklık' });
    await expect(slider).toHaveAttribute('aria-valuenow', '22');
    const box = (await dial.boundingBox())!;
    const at = (deg: number, r = 0.4) => ({
      x: box.x + box.width / 2 + Math.cos((deg * Math.PI) / 180) * box.width * r,
      y: box.y + box.height / 2 + Math.sin((deg * Math.PI) / 180) * box.height * r,
    });
    // tap on the ring near the start of the arc → minimum
    const start = at(152);
    await page.mouse.click(start.x, start.y);
    await expect(slider).toHaveAttribute('aria-valuenow', '16');
    // drag along the ring to the top (270° = middle of the arc → 22 °C)
    await page.mouse.move(start.x, start.y);
    await page.mouse.down();
    for (const deg of [180, 210, 240, 270]) {
      const p = at(deg);
      await page.mouse.move(p.x, p.y, { steps: 3 });
    }
    await page.mouse.up();
    await expect(slider).toHaveAttribute('aria-valuenow', '22');
    // keyboard
    await slider.focus();
    await page.keyboard.press('ArrowUp');
    await expect(slider).toHaveAttribute('aria-valuenow', '22.5');
    await page.keyboard.press('PageUp');
    await expect(slider).toHaveAttribute('aria-valuenow', '24.5');
    await page.keyboard.press('End');
    await expect(slider).toHaveAttribute('aria-valuenow', '28');
    await page.keyboard.press('Home');
    await expect(slider).toHaveAttribute('aria-valuenow', '16');
    // the +/- buttons still work
    await page.getByRole('button', { name: 'Sıcaklığı artır' }).click();
    await expect(slider).toHaveAttribute('aria-valuenow', '16.5');
  });

  test('lighting brightness changes the rendered room light', async ({ page }) => {
    await page.goto('/');
    const range = page.getByLabel('Salon parlaklığı');
    await range.scrollIntoViewIfNeeded();
    const lit = page.locator('.instrument__lit');
    await range.fill('100');
    await expect(lit).toHaveCSS('opacity', '1');
    await range.fill('0');
    await expect(lit).toHaveCSS('opacity', '0');
    await range.fill('40');
    await expect(lit).toHaveCSS('opacity', '0.4');
  });

  test('control panel shows device effects on the plan and modes sync them', async ({ page }) => {
    await page.goto('/kontrol-paneli');
    await page.evaluate(() => localStorage.removeItem('tenjiku.dashboard.v1'));
    await page.reload();
    // home preset: unlocked, alarm off, blinds open, purifier and plug on
    await expect(page.locator('.fx-lock')).not.toHaveClass(/is-locked/);
    await expect(page.locator('.fx-alarm')).not.toHaveClass(/is-on/);
    await expect(page.locator('.fx-blinds')).not.toHaveClass(/is-closed/);
    await expect(page.locator('.fx-purifier')).toHaveClass(/is-on/);
    await expect(page.locator('.fx-lamp')).toHaveClass(/is-on/);

    await page.getByRole('switch', { name: 'Ön kapı kilidi' }).click();
    await expect(page.locator('.fx-lock')).toHaveClass(/is-locked/);
    await page.getByRole('switch', { name: 'Güvenlik alarmı' }).click();
    await expect(page.locator('.fx-alarm')).toHaveClass(/is-on/);
    await page.getByRole('switch', { name: 'Salon perdeleri' }).click();
    await expect(page.locator('.fx-blinds')).toHaveClass(/is-closed/);
    await page.getByRole('switch', { name: 'Hava temizleyici' }).click();
    await expect(page.locator('.fx-purifier')).not.toHaveClass(/is-on/);
    await page.getByRole('switch', { name: 'Çalışma masası prizi' }).click();
    await expect(page.locator('.fx-lamp')).not.toHaveClass(/is-on/);

    // heating and cooling airflow
    await page.getByRole('radio', { name: 'Isıtma' }).check();
    for (let i = 0; i < 3; i++) await page.getByRole('button', { name: 'Hedef sıcaklığı 0,5 °C artır' }).click();
    await expect(page.locator('.fx-vent').first()).toHaveClass(/is-heat/);
    await page.getByRole('radio', { name: 'Soğutma' }).check();
    for (let i = 0; i < 10; i++) await page.getByRole('button', { name: 'Hedef sıcaklığı 0,5 °C azalt' }).click();
    await expect(page.locator('.fx-vent').first()).toHaveClass(/is-cool/);
    await page.getByRole('radio', { name: 'Kapalı' }).check();
    await expect(page.locator('.fx-vent').first()).not.toHaveClass(/is-(heat|cool)/);

    // a mode updates devices and their visuals together
    await page.getByRole('button', { name: 'Ev', exact: true }).click();
    await expect(page.locator('.fx-alarm')).not.toHaveClass(/is-on/);
    await page.getByRole('button', { name: 'Gece', exact: true }).click();
    await expect(page.locator('.fx-alarm')).toHaveClass(/is-on/);
    await expect(page.locator('.fx-lock')).toHaveClass(/is-locked/);
    await expect(page.locator('.fx-blinds')).toHaveClass(/is-closed/);
    await expect(page.getByRole('switch', { name: 'Güvenlik alarmı' })).toHaveAttribute('aria-checked', 'true');

    // brightness drives the room's lit layer
    await page.getByRole('button', { name: 'Ev', exact: true }).click();
    await page.getByLabel('Salon parlaklığı').fill('10');
    const living = page.locator('.floorplan__lit').first();
    await expect(living).toHaveCSS('opacity', '0.37');
  });

  test('device cards and the detail view share the same product render', async ({ page }) => {
    await page.goto('/cihazlar?device=core-thermostat');
    const card = page.locator('.device-card', { hasText: 'Core Termostat' }).locator('img');
    await expect(card).toHaveAttribute('src', '/images/devices/core-thermostat.webp');
    const loaded = await card.evaluate(async (img: HTMLImageElement) => {
      img.loading = 'eager';
      await img.decode().catch(() => undefined);
      return img.naturalWidth;
    });
    expect(loaded).toBeGreaterThan(0);
    if ((page.viewportSize()?.width ?? 0) >= 1200) {
      await expect(page.locator('#device-detail img')).toHaveAttribute('src', '/images/devices/core-thermostat.webp');
    }
  });

  test('footer has no language switcher and shows the copyright', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('.site-footer .lang-switch')).toHaveCount(0);
    await expect(page.locator('.site-footer')).toContainText('TENJIKU SOLUTION — Tüm hakları saklıdır.');
    await page.goto('/en');
    await expect(page.locator('.site-footer')).toContainText('TENJIKU SOLUTION — All rights reserved.');
    await expect(page.locator('.site-footer')).not.toContainText(/university|üniversite/i);
  });

  test('contact name and email fields share size and alignment', async ({ page }) => {
    await page.goto('/iletisim');
    const name = (await page.getByLabel(/^Ad soyad/).boundingBox())!;
    const email = (await page.getByLabel(/^E-posta/).boundingBox())!;
    expect(Math.abs(name.height - email.height)).toBeLessThan(1);
    if ((page.viewportSize()?.width ?? 0) >= 768) {
      expect(Math.abs(name.width - email.width)).toBeLessThan(1);
      expect(Math.abs(name.y - email.y)).toBeLessThan(1);
    }
    await page.getByRole('button', { name: 'Mesajı gönder' }).click();
    const n2 = (await page.getByLabel(/^Ad soyad/).boundingBox())!;
    const e2 = (await page.getByLabel(/^E-posta/).boundingBox())!;
    if ((page.viewportSize()?.width ?? 0) >= 768) expect(Math.abs(n2.y - e2.y)).toBeLessThan(1);
    await expect(page.getByText('Bu form mesajları bir sunucuya iletmez.')).toBeVisible();
  });
});

test.describe('device image motion', () => {
  test('detail view starts a slow turntable over the still render', async ({ page }) => {
    // the ?device= link opens the aside on desktop and the bottom sheet on smaller screens
    await page.goto('/cihazlar?device=smart-plug');
    const spin = page.locator('#device-detail canvas.device-detail__spin');
    await expect(spin).toHaveClass(/is-ready/, { timeout: 15_000 });
    await expect(page.locator('#device-detail img[src="/images/devices/smart-plug.webp"]')).toHaveAttribute('alt', 'Akıllı Priz');
    // the turntable keeps moving
    const a = await spin.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    await page.waitForTimeout(900);
    const b = await spin.evaluate((c: HTMLCanvasElement) => c.toDataURL());
    expect(a).not.toBe(b);
  });

  test('card image gains depth on hover (pointer devices)', async ({ page }) => {
    await page.goto('/cihazlar');
    const canHover = await page.evaluate(() => matchMedia('(hover: hover)').matches);
    test.skip(!canHover, 'hover effects only exist on pointer devices');
    const img = page.locator('.device-card').first().locator('img');
    await page.locator('.device-card').first().hover();
    await expect.poll(async () => img.evaluate((el) => getComputedStyle(el).transform)).not.toBe('none');
  });

  test.describe('with reduced motion', () => {
    test.use({ reducedMotion: 'reduce' });
    test('no turntable and no hover transform', async ({ page }) => {
      await page.goto('/cihazlar?device=smart-plug');
      await expect(page.locator('#device-detail img[src="/images/devices/smart-plug.webp"]')).toBeVisible();
      await expect(page.locator('#device-detail canvas')).toHaveCount(0);
    });
  });
});
