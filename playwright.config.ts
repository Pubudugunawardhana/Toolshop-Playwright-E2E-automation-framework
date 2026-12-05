import { defineConfig, devices } from '@playwright/test';
import { env } from './utils/env';

/**
 * The shop is public and shared with everyone practising on it, so the suite keeps its load modest:
 * a few workers, and no test touches the published demo accounts' data.
 */
export default defineConfig({
  testDir: './tests',
  // A full checkout on the shared public site can take 40 s when it is busy.
  timeout: 90_000,
  expect: { timeout: 10_000 },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  reporter: [
    ['list'],
    ['html', { open: 'never' }],
    ['allure-playwright', { resultsDir: 'allure-results' }],
    // On CI: failures as annotations on the run, and a JSON file that scripts/ci-summary.mjs turns into the job summary.
    ...(process.env.CI ? ([['github'], ['json', { outputFile: 'results/results.json' }]] as const) : []),
  ],

  use: {
    baseURL: env.baseURL,
    // Every element worth testing carries a data-test attribute, so getByTestId() uses it.
    testIdAttribute: 'data-test',
    headless: true,
    locale: 'en-GB',
    screenshot: 'only-on-failure',
    // No video: the shop keeps re-rendering after an emptied cart ("cart_items" errors in a loop), and with video
    // on, closing such a page can hang past the test timeout. The trace keeps a screenshot film strip instead.
    video: 'off',
    trace: 'retain-on-failure',
  },

  projects: [
    // Browser specs. Each spec picks its session with test.use({ session }); see fixtures/pageFixtures.ts.
    // Desktop projects leave out @mobile-only tests (phone-only UI such as the menu button). Accessibility scans
    // (@a11y) run on Chromium only: axe checks the page markup, which does not depend on the browser engine.
    {
      name: 'chromium',
      testDir: './tests/ui',
      use: { ...devices['Desktop Chrome'] },
      grepInvert: /@mobile-only/,
    },
    {
      name: 'firefox',
      testDir: './tests/ui',
      use: { ...devices['Desktop Firefox'] },
      grepInvert: /@mobile-only|@a11y/,
    },
    {
      name: 'webkit',
      testDir: './tests/ui',
      use: { ...devices['Desktop Safari'] },
      grepInvert: /@mobile-only|@a11y/,
    },
    {
      name: 'mobile-chrome',
      testDir: './tests/ui',
      use: { ...devices['Pixel 7'] },
      grep: /@mobile|@smoke/,
    },

    // REST API specs against https://api.practicesoftwaretesting.com. No browser is started.
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.apiURL },
    },
  ],
});
