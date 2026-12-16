import { defineConfig, devices } from '@playwright/test';

// Not the port of `pnpm dev`, so that both can run at the same time
const PORT = 3100;
const baseURL = `http://localhost:${PORT}`;

const API_TESTS = /api\.spec\.ts/;
const RESPONSIVE_TESTS = /responsive\.spec\.ts/;

/**
 * See e2e/README.md for how the suite is set up, and
 * https://playwright.dev/docs/test-configuration for the options.
 */
export default defineConfig({
  testDir: './e2e',
  /* Every UI test creates its own customer, so they can all run in parallel */
  fullyParallel: true,
  /* Fail the build on CI if you accidentally left test.only in the source code. */
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL,
    /* Transfer dates are displayed in the time zone of the browser */
    timezoneId: 'UTC',
    trace: 'retain-on-failure',
  },

  projects: [
    /* Mock API tests: browserless. They reset the DB, so the UI tests wait for them */
    { name: 'api', testMatch: API_TESTS },
    {
      name: 'chromium',
      testIgnore: API_TESTS,
      dependencies: ['api'],
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testIgnore: [API_TESTS, RESPONSIVE_TESTS],
      dependencies: ['api'],
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      testIgnore: [API_TESTS, RESPONSIVE_TESTS],
      dependencies: ['api'],
      use: { ...devices['Desktop Safari'] },
    },
  ],

  /* Test a fresh production build, with its own DB file */
  webServer: {
    command: `pnpm exec next build && pnpm exec next start -p ${PORT}`,
    url: baseURL,
    env: { MOCK_DB_PATH: '.mock-db/e2e.json' },
    reuseExistingServer: false, // it could be an outdated build
    timeout: 120_000,
  },
});
