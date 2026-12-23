import { defineConfig, devices } from '@playwright/test'

/**
 * Tests run against the production build (`npm run build` first), served by `vite preview`.
 *
 *   unit      pure logic: hours and slots, menu search, the booking rules, structured data (no browser)
 *   desktop   the site at 1440 x 900
 *   mobile    the site on a Pixel 7 (touch, 412 x 839)
 *   reduced   the site with "reduce motion" switched on
 *
 * Browsers: the installed Google Chrome is used (`channel: 'chrome'`), so nothing is downloaded.
 * The café clock is India Standard Time, as in site.config.ts.
 */
const PORT = 4173
const E2E = './tests/e2e'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    channel: 'chrome',
    locale: 'en-IN',
    timezoneId: 'Asia/Kolkata',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'unit', testDir: './tests/unit' },
    {
      name: 'desktop',
      testDir: E2E,
      testIgnore: /reduced-motion/,
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'mobile',
      testDir: E2E,
      testIgnore: /reduced-motion|layout/,
      use: { ...devices['Pixel 7'], channel: 'chrome' },
    },
    {
      name: 'reduced',
      testDir: E2E,
      testMatch: /reduced-motion/,
      use: { viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' },
    },
  ],
  webServer: {
    command: `npx vite preview --host 127.0.0.1 --port ${PORT} --strictPort`,
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
})
