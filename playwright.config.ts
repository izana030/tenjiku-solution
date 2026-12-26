import { defineConfig, devices } from '@playwright/test';

// Chromium is installed inside node_modules (PLAYWRIGHT_BROWSERS_PATH=0) to keep the project self-contained.
process.env.PLAYWRIGHT_BROWSERS_PATH ??= '0';

// BASE_URL=https://tenjikusolution.com runs the same suite against the live site (no local server).
const baseURL = process.env.BASE_URL ?? 'http://localhost:4173';
const local = baseURL.startsWith('http://localhost');

export default defineConfig({
  testDir: 'tests',
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  workers: 3,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    launchOptions: { args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] },
  },
  webServer: local
    ? { command: 'npm run preview', url: baseURL, reuseExistingServer: true, timeout: 60_000 }
    : undefined,
  projects: [
    { name: 'desktop-1440', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
    { name: 'tablet-768', use: { ...devices['Desktop Chrome'], viewport: { width: 768, height: 1024 }, hasTouch: true } },
    { name: 'mobile-390', use: { ...devices['Pixel 7'], viewport: { width: 390, height: 844 } } },
  ],
});
